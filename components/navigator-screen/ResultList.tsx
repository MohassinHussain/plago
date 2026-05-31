import { CustomTheme } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Text } from 'react-native-paper';
import Animated, {
    Extrapolate,
    interpolate,
    runOnJS,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { useAuth } from '@/context/auth';
import { useIsPlaceSaved, useToggleSave } from '@/hooks/use-places';
import { formatDistanceToNow } from 'date-fns';

interface ResultListProps {
    results: any[];
    onItemPress: (item: any) => void;
    isMapCollapsed: boolean;
    refreshing?: boolean;
    onRefresh?: () => void;
}

const SaveButton = ({ placeId }: { placeId: string }) => {
    const { user } = useAuth();
    const { data: isSaved } = useIsPlaceSaved(placeId, user?.id);
    const toggleSave = useToggleSave();

    const handleToggle = (e: any) => {
        e.stopPropagation();
        if (!user) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        toggleSave.mutate({ placeId, userId: user.id, isSaved: !!isSaved });
    };

    return (
        <TouchableOpacity onPress={handleToggle} className="p-2 -mr-2">
            <MaterialCommunityIcons 
                name={isSaved ? "bookmark" : "bookmark-outline"} 
                size={22} 
                color={isSaved ? CustomTheme.primary : "#1E293B"} 
            />
        </TouchableOpacity>
    );
};

export default function ResultList({ results, onItemPress, isMapCollapsed, refreshing = false, onRefresh }: ResultListProps) {
    const { height: screenHeight } = useWindowDimensions();
    const [scrollEnabled, setScrollEnabled] = useState(false);

    // Stage Heights
    const EXPANDED_HEIGHT = screenHeight - 250;
    const PARTIAL_HEIGHT = 320;
    const MINIMIZED_HEIGHT = 50; // Visible part at the very bottom

    // Snap Points (Relative to expanded top)
    const SNAP_OPEN = 0;
    const SNAP_PARTIAL = EXPANDED_HEIGHT - PARTIAL_HEIGHT;
    const SNAP_MINIMIZED = EXPANDED_HEIGHT - MINIMIZED_HEIGHT;

    const translateY = useSharedValue(SNAP_PARTIAL); // Start at partial
    const context = useSharedValue({ y: 0 });

    useAnimatedReaction(
        () => translateY.value <= SNAP_OPEN + 1,
        (isFullOpen) => {
            if (isFullOpen !== scrollEnabled) {
                runOnJS(setScrollEnabled)(isFullOpen);
            }
        },
        [scrollEnabled]
    );

    useEffect(() => {
        if (isMapCollapsed) {
            translateY.value = withSpring(SNAP_OPEN);
        } else {
            translateY.value = withSpring(SNAP_PARTIAL);
        }
    }, [isMapCollapsed]);

    const panGesture = Gesture.Pan()
        .onStart(() => {
            context.value = { y: translateY.value };
        })
        .onUpdate((event) => {
            translateY.value = event.translationY + context.value.y;
            // Bound checking
            translateY.value = Math.max(translateY.value, SNAP_OPEN);
            translateY.value = Math.min(translateY.value, SNAP_MINIMIZED);
        })
        .onEnd((event) => {
            const velocity = event.velocityY;
            const currentPos = translateY.value;

            // Decision logic based on velocity and position
            if (velocity < -500) {
                // Flicked Up
                if (currentPos > SNAP_PARTIAL) {
                    translateY.value = withSpring(SNAP_PARTIAL);
                } else {
                    translateY.value = withSpring(SNAP_OPEN);
                }
            } else if (velocity > 500) {
                // Flicked Down
                if (currentPos < SNAP_PARTIAL) {
                    translateY.value = withSpring(SNAP_PARTIAL);
                } else {
                    translateY.value = withSpring(SNAP_MINIMIZED);
                }
            } else {
                // Slow drag - snap to closest
                const distToOpen = Math.abs(currentPos - SNAP_OPEN);
                const distToPartial = Math.abs(currentPos - SNAP_PARTIAL);
                const distToMinimized = Math.abs(currentPos - SNAP_MINIMIZED);

                const minDist = Math.min(distToOpen, distToPartial, distToMinimized);

                if (minDist === distToOpen) translateY.value = withSpring(SNAP_OPEN);
                else if (minDist === distToPartial) translateY.value = withSpring(SNAP_PARTIAL);
                else translateY.value = withSpring(SNAP_MINIMIZED);
            }
        });

    const tapGesture = Gesture.Tap()
        .onEnd(() => {
            if (translateY.value > SNAP_PARTIAL + 50) {
                runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
                translateY.value = withSpring(SNAP_OPEN);
            }
        });

    const combinedGesture = Gesture.Simultaneous(panGesture, tapGesture);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
            height: EXPANDED_HEIGHT,
        };
    });

    const handleStyle = useAnimatedStyle(() => {
        const width = interpolate(
            translateY.value,
            [SNAP_OPEN, SNAP_MINIMIZED],
            [64, 40],
            Extrapolate.CLAMP
        );
        const opacity = interpolate(
            translateY.value,
            [SNAP_PARTIAL, SNAP_MINIMIZED],
            [1, 0.5],
            Extrapolate.CLAMP
        );
        return { width, opacity };
    });

    const contentStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            translateY.value,
            [SNAP_PARTIAL, SNAP_MINIMIZED],
            [1, 0],
            Extrapolate.CLAMP
        );
        return { opacity };
    });

    const canScroll = useSharedValue(false);
    useAnimatedStyle(() => {
        canScroll.value = translateY.value <= SNAP_OPEN + 1;
        return {};
    });

    return (
        <Animated.View
            style={[
                animatedStyle,
                {
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 100
                }
            ]}
            className="bg-[#070B14] rounded-t-[40px] shadow-2xl border-t border-[#1E293B]"
        >
            <GestureDetector gesture={combinedGesture}>
                <View className="bg-[#070B14] rounded-t-[40px]">
                    {/* Drag Handle Area */}
                    <View className="items-center py-4">
                        <Animated.View
                            style={handleStyle}
                            className="h-1.5 bg-[#1E293B] rounded-full"
                        />
                    </View>

                    <Animated.View style={contentStyle} className="flex-row justify-between items-center px-6 pb-4">
                        <View>
                            <Text variant="titleMedium" className="text-white font-bold">Recommended for you</Text>
                            <Text className="text-[#64748B] text-xs font-medium">Peaceful spots nearby</Text>
                        </View>
                        <TouchableOpacity>
                            <Text className="text-[#13A4EC] font-bold">See all</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </GestureDetector>

            <Animated.View style={[{ flex: 1 }, contentStyle]}>
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 150 }}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={scrollEnabled} // Use the reactive state to avoid render warning
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={CustomTheme.primary}
                            colors={[CustomTheme.primary]}
                            progressBackgroundColor="#1E293B"
                        />
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            onPress={() => onItemPress(item)}
                            className="flex-row items-center bg-[#0F172A] p-4 rounded-[24px] mb-4 border border-[#1E293B]"
                        >
                            <Image
                                source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=400&auto=format&fit=crop' }}
                                style={{ width: 90, height: 90, borderRadius: 16 }}
                                contentFit="cover"
                            />
                            <View className="flex-1 ml-4 justify-center">
                                <Text variant="titleMedium" className="text-white font-bold">{item.name}</Text>
                                <View className="flex-row items-center mt-1">
                                    <View className="bg-[#13A4EC10] px-2 py-0.5 rounded-lg flex-row items-center border border-[#13A4EC20]">
                                        <MaterialCommunityIcons name="star" size={12} color="#13A4EC" />
                                        <Text className="text-[#13A4EC] text-xs ml-1 font-bold">
                                            {item.avg_rating && item.avg_rating > 0 ? item.avg_rating.toFixed(1) : 'New'}
                                        </Text>
                                    </View>
                                    <Text className="text-[#64748B] text-xs ml-2">({item.review_count || 0} reviews)</Text>
                                </View>
                                <Text className="text-[#94A3B8] text-xs mt-2 font-medium">
                                    {item.distanceString} away • {item.created_at ? formatDistanceToNow(new Date(item.created_at), { addSuffix: true }) : 'Recently'}
                                </Text>
                            </View>
                            <View className="flex-row items-center">
                                <SaveButton placeId={item.id} />
                                <MaterialCommunityIcons name="chevron-right" size={24} color="#1E293B" />
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </Animated.View>
        </Animated.View>
    );
}
