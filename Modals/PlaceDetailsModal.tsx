import { CustomTheme } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useIsPlaceSaved, useToggleSave } from '@/hooks/use-places';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as ExpoLocation from 'expo-location';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Modal,
    ScrollView,
    TouchableOpacity,
    View
} from 'react-native';
import { Button, Text } from 'react-native-paper';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PlaceDetailsModalProps {
    visible: boolean;
    onClose: () => void;
    place: any;
    isPremium: boolean;
    onShowOnMap: (latitude: number, longitude: number) => void;
}

import { useAddReview, usePlaceReviews } from '@/hooks/use-reviews';
import { format, formatDistanceToNow } from 'date-fns';
import { TextInput } from 'react-native-paper';

export default function PlaceDetailsModal({ visible, onClose, place, isPremium, onShowOnMap }: PlaceDetailsModalProps) {
    const { user } = useAuth();
    const { data: reviews = [], isLoading: reviewsLoading, refetch: refetchReviews } = usePlaceReviews(place?.id);
    const addReview = useAddReview();

    console.log(`[DEBUG] Looking for reviews for Place ID: "${place?.id}"`);
    console.log(`[DEBUG] Found ${reviews.length} reviews:`, JSON.stringify(reviews, null, 2));
    const { data: isSaved } = useIsPlaceSaved(place?.id, user?.id);
    const toggleSave = useToggleSave();

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [dynamicAddress, setDynamicAddress] = useState('Fetching location...');
    const [isReviewing, setIsReviewing] = useState(false);
    const [newRating, setNewRating] = useState(0);
    const [newComment, setNewComment] = useState('');

    const stats = useMemo(() => {
        return {
            excellent: reviews.filter(r => r.rating === 5).length,
            good: reviews.filter(r => r.rating === 4).length,
            average: reviews.filter(r => r.rating === 3).length,
            poor: reviews.filter(r => r.rating === 2).length,
            terrible: reviews.filter(r => r.rating === 1).length,
            total: reviews.length || 1
        };
    }, [reviews]);

    const hasUserReviewed = useMemo(() => {
        if (!user?.id || !reviews || reviews.length === 0) return false;
        return reviews.some(r => r.user_id === user.id);
    }, [reviews, user?.id]);

    useEffect(() => {
        if (visible && place?.latitude && place?.longitude) {
            fetchAddress();
        }
    }, [visible, place?.latitude, place?.longitude]);

    const fetchAddress = async () => {
        try {
            const geo = await ExpoLocation.reverseGeocodeAsync({
                latitude: Number(place.latitude),
                longitude: Number(place.longitude),
            });

            if (geo.length > 0) {
                const first = geo[0];
                const addr = `${first.name ? first.name + ', ' : ''}${first.city || first.subregion || ''}`;
                setDynamicAddress(addr.trim());
            } else {
                setDynamicAddress('Unknown Location');
            }
        } catch (err) {
            console.error(err);
            setDynamicAddress('Location unavailable');
        }
    };

    const handleToggleSave = () => {
        if (!user || !place) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        toggleSave.mutate({ placeId: place.id, userId: user.id, isSaved: !!isSaved });
    };

    const handleLeaveReview = async () => {
        if (!user || newRating === 0) return;
        console.log('Submitting Review:', { placeId: place.id, rating: newRating, comment: newComment });
        try {
            await addReview.mutateAsync({
                placeId: place.id,
                userId: user.id,
                rating: newRating,
                comment: newComment.trim()
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setIsReviewing(false);
            setNewRating(0);
            setNewComment('');
        } catch (err) {
            console.error('Review Error:', err);
        }
    };

    const InfoTile = ({ icon, label, value, color = "#64748B" }: any) => (
        <View className="bg-[#0F172A] p-4 rounded-3xl border border-[#1E293B] w-[48%] mb-4">
            <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name={icon} size={16} color={color} />
                <Text className="text-[#64748B] text-[10px] font-bold uppercase ml-1.5 tracking-wider">{label}</Text>
            </View>
            <Text className="text-white text-xs font-bold" numberOfLines={1}>{value}</Text>
        </View>
    );

    const ReviewBar = ({ label, percentage, count }: any) => (
        <View className="flex-row items-center mb-2">
            <Text className="text-[#64748B] text-[10px] font-bold w-16">{label}</Text>
            <View className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden mr-3">
                <View style={{ width: `${percentage}%` }} className="h-full bg-orange-500 rounded-full" />
            </View>
            <Text className="text-[#64748B] text-[10px] font-bold w-8 text-right">{count}</Text>
        </View>
    );

    if (!place) return null;

    const formattedDate = place.created_at ? format(new Date(place.created_at), 'MMMM d, yyyy') : null;

    const images = [
        place.image_url || 'https://images.unsplash.com/photo-1544928147-7972fc46599e?q=80&w=800&auto=format&fit=crop',
    ];

    return (
        <Modal animationType="slide" transparent={false} visible={visible} onRequestClose={onClose}>
            <View className="flex-1 bg-black">
                <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>
                    {/* Header with Float Buttons */}
                    <View className="absolute top-0 left-0 right-0 z-50 flex-row justify-between px-6 py-12 pointer-events-none">
                        <TouchableOpacity
                            onPress={onClose}
                            className="w-10 h-10 bg-black/40 rounded-full items-center justify-center border border-white/20 pointer-events-auto"
                        >
                            <MaterialCommunityIcons name="chevron-left" size={24} color="white" />
                        </TouchableOpacity>
                        <View className="flex-row gap-3 pointer-events-auto">
                            <TouchableOpacity className="w-10 h-10 bg-black/40 rounded-full items-center justify-center border border-white/20">
                                <MaterialCommunityIcons name="share-variant-outline" size={20} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleToggleSave}
                                className="w-10 h-10 bg-black/40 rounded-full items-center justify-center border border-white/20"
                            >
                                <MaterialCommunityIcons
                                    name={isSaved ? "bookmark" : "bookmark-outline"}
                                    size={20}
                                    color={isSaved ? CustomTheme.primary : "white"}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Image Gallery */}
                    <View className="h-[450] relative">
                        <FlatList
                            data={images}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(e) => setActiveImageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))}
                            renderItem={({ item }) => (
                                <Image source={{ uri: item }} style={{ width: SCREEN_WIDTH, height: 450 }} contentFit="cover" />
                            )}
                        />
                        <View className="absolute bottom-10 left-6 bg-black/50 px-3 py-1.5 rounded-full border border-white/10">
                            <Text className="text-white text-[10px] font-black">{activeImageIndex + 1} of {images.length}</Text>
                        </View>
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.8)', 'black']}
                            className="absolute bottom-0 left-0 right-0 h-32"
                        />
                    </View>

                    {/* Content Section */}
                    <View className="px-6 mt-8">
                        <Text className="text-white text-4xl font-black tracking-tight mb-2">{place.name}</Text>

                        <View className="flex-row items-center mb-4">
                            <MaterialCommunityIcons name="map-marker-outline" size={14} color={CustomTheme.primary} />
                            <Text className="text-[#64748B] text-xs font-medium ml-1">{dynamicAddress}</Text>
                        </View>

                        {formattedDate && (
                            <View className="flex-row items-center mb-6 bg-[#0F172A] self-start py-1.5 px-3 rounded-full border border-[#1E293B]">
                                <MaterialCommunityIcons name="clock-outline" size={12} color="#64748B" />
                                <Text className="text-[#64748B] text-[10px] font-bold ml-1.5 uppercase tracking-wider">
                                    Added on {formattedDate}
                                </Text>
                            </View>
                        )}

                        <Text className="text-[#94A3B8] text-sm leading-6 mb-8">
                            {place.description || "No description provided for this sanctuary."}
                        </Text>

                        {/* Info Grid */}
                        <View className="flex-row flex-wrap justify-between mb-8">
                            <InfoTile icon="star" label="Avg Rating" value={place.avg_rating ? place.avg_rating.toFixed(1) : 'New'} color="#F59E0B" />
                            <InfoTile icon="message-text-outline" label="Total Reviews" value={place.review_count || '0'} />
                            <InfoTile icon="wifi" label="Internet" value="Available" />
                            <InfoTile icon="volume-off" label="Atmosphere" value={place.category || 'Quiet'} />
                        </View>

                        {/* Show on Map Button */}
                        <TouchableOpacity
                            onPress={() => onShowOnMap(place.latitude, place.longitude)}
                            className="mb-10 bg-[#13A4EC10] p-4 rounded-[32px] border border-[#13A4EC] items-center justify-center flex-row"
                        >
                            <MaterialCommunityIcons name="map-search-outline" size={20} color="#13A4EC" />
                            <Text className="text-[#13A4EC] font-black text-lg ml-3">Show on map</Text>
                        </TouchableOpacity>

                        {/* Reviews Section */}
                        <View className="flex-row justify-between items-end mb-6">
                            <View>
                                <Text className="text-white text-2xl font-black">Community Reviews</Text>
                                <Text className="text-[#64748B] text-xs font-medium">Real feedback from explorers</Text>
                            </View>
                        </View>

                        <View className="bg-[#0F172A] p-6 rounded-[32px] border border-[#1E293B] mb-8">
                            <View className="flex-row items-center mb-6">
                                <Text className="text-white text-4xl font-black mr-4">{place.avg_rating ? place.avg_rating.toFixed(1) : '0'}</Text>
                                <View>
                                    <View className="flex-row mb-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <MaterialCommunityIcons key={i} name="star" size={12} color={i <= Math.round(place.avg_rating || 0) ? "#F59E0B" : "#334155"} />
                                        ))}
                                    </View>
                                    <Text className="text-[#64748B] text-[10px] font-bold">{place.review_count || 0} Ratings</Text>
                                </View>
                            </View>

                            {/* <ReviewBar label="Excellent" percentage={(stats.excellent / total) * 100} count={stats.excellent} />
                            <ReviewBar label="Very Good" percentage={(stats.good / total) * 100} count={stats.good} />
                            <ReviewBar label="Average" percentage={(stats.average / total) * 100} count={stats.average} />
                            <ReviewBar label="Poor" percentage={(stats.poor / total) * 100} count={stats.poor} />
                            <ReviewBar label="Terrible" percentage={(stats.terrible / total) * 100} count={stats.terrible} /> */}

                            {isReviewing ? (
                                <View className="mt-6 bg-black/40 p-4 rounded-2xl border border-[#1E293B]">
                                    <Text className="text-white font-bold mb-3 text-center">How was your visit?</Text>
                                    <View className="flex-row justify-center mb-4 gap-2">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <TouchableOpacity key={i} onPress={() => setNewRating(i)}>
                                                <MaterialCommunityIcons name={i <= newRating ? "star" : "star-outline"} size={32} color="#F59E0B" />
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                    <TextInput
                                        placeholder="Write your thoughts..."
                                        placeholderTextColor="#64748B"
                                        value={newComment}
                                        onChangeText={setNewComment}
                                        multiline
                                        mode="flat"
                                        style={{ backgroundColor: '#0F172A', color: 'white', borderRadius: 12, marginTop: 8 }}
                                        textColor="white"
                                        activeUnderlineColor="#13A4EC"
                                    />
                                    <View className="flex-row gap-3 mt-4">
                                        <Button mode="outlined" onPress={() => setIsReviewing(false)} className="flex-1 rounded-xl" textColor="#94A3B8">Cancel</Button>
                                        <Button mode="contained" onPress={handleLeaveReview} loading={addReview.isPending} className="flex-1 rounded-xl bg-[#13A4EC]">Post</Button>
                                    </View>
                                </View>
                            ) : hasUserReviewed ? (
                                <View className="mt-6 bg-[#13A4EC10] p-4 rounded-2xl border border-[#13A4EC30] items-center">
                                    <MaterialCommunityIcons name="check-circle" size={24} color="#13A4EC" />
                                    <Text className="text-[#13A4EC] font-bold mt-2 text-xs">You've shared your feedback!</Text>
                                </View>
                            ) : (
                                <Button
                                    mode="contained"
                                    onPress={() => setIsReviewing(true)}
                                    className="mt-6 bg-orange-500 rounded-2xl py-1 shadow-lg"
                                    labelStyle={{ fontWeight: '900', textTransform: 'none' }}
                                >
                                    Leave Review
                                </Button>
                            )}
                        </View>

                        {/* Horizontal Reviews List */}
                        {reviews.length === 0 ? (
                            <></>
                        ) : (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-10">
                                {reviews.map(item => (
                                    <View key={item.id} className="bg-[#0F172A] p-5 rounded-[28px] border border-[#1E293B] w-[280] mr-4">
                                        <View className="flex-row justify-between mb-3">
                                            <View className="flex-row items-center">
                                                <Image source={{ uri: item.profiles?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100' }} style={{ width: 24, height: 24, borderRadius: 12 }} />
                                                <Text className="text-white font-bold ml-2 text-xs">{item.profiles?.display_name || 'Explorer'}</Text>
                                            </View>
                                            <Text className="text-[#64748B] text-[10px] font-medium">
                                                {formatDistanceToNow(new Date(item.created_at))} ago
                                            </Text>
                                        </View>
                                        <View className="flex-row mb-3">
                                            {[1, 2, 3, 4, 5].map(i => <MaterialCommunityIcons key={i} name="star" size={10} color={i <= item.rating ? "#F59E0B" : "#1E293B"} />)}
                                        </View>
                                        <Text className="text-[#94A3B8] text-xs leading-5">
                                            {item.comment || "Rated without a comment"}
                                        </Text>
                                    </View>
                                ))}
                            </ScrollView>
                        )}

                        {/* Explore Area Images */}
                        <View className="mb-6">
                            <Text className="text-white text-xl font-black mb-4">Explore More</Text>
                            <View className="flex-row flex-wrap justify-between">
                                {[1, 2, 3, 4].map(i => (
                                    <Image
                                        key={i}
                                        source={{ uri: `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&w=400&h=400` }}
                                        style={{ width: '48%', height: 150, borderRadius: 20, marginBottom: 12 }}
                                        contentFit="cover"
                                    />
                                ))}
                            </View>
                        </View>

                        <View className="h-20" />
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
}
