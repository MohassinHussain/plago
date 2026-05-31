import { Place, useRequestDeletion, useUserPlaces } from '@/hooks/use-places';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import React, { useMemo } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { IconButton, Text } from 'react-native-paper';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MyPlacesModalProps {
    visible: boolean;
    onClose: () => void;
    userId: string | undefined;
    onPlaceSelect: (place: Place) => void;
}

export default function MyPlacesModal({ visible, onClose, userId, onPlaceSelect }: MyPlacesModalProps) {
    const { data: places = [], isLoading, refetch, isFetching } = useUserPlaces(userId);
    const requestDeletion = useRequestDeletion();

    const { activePlaces, pendingPlaces } = useMemo(() => {
        return {
            activePlaces: places.filter(p => p.status === 'active' || !p.status),
            pendingPlaces: places.filter(p => p.status === 'pending_deletion')
        };
    }, [places]);

    const handleDeletePress = (placeId: string) => {
        Alert.alert(
            "Request Deletion",
            "This spot will be hidden from all users immediately while our team verifies the request. Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Request Removal",
                    style: "destructive",
                    onPress: async () => {
                        if (userId) {
                            await requestDeletion.mutateAsync({ placeId, userId });
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: Place }) => {
        const isPending = item.status === 'pending_deletion';

        return (
            <TouchableOpacity
                style={[styles.placeCard, isPending && styles.pendingCard]}
                onPress={() => !isPending && onPlaceSelect(item)}
                activeOpacity={isPending ? 1 : 0.7}
            >
                <Image
                    source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1544928147-7972fc46599e?q=80&w=400&auto=format&fit=crop' }}
                    style={[styles.placeImage, isPending && { opacity: 0.5 }]}
                />
                <View style={styles.placeInfo}>
                    <Text style={[styles.placeName, isPending && styles.pendingText]}>{item.name}</Text>
                    <View style={styles.dateRow}>
                        <MaterialCommunityIcons name="calendar-clock" size={14} color="#64748B" />
                        <Text style={styles.dateText}>
                            Added {format(new Date(item.created_at), 'MMMM d, yyyy')}
                        </Text>
                    </View>
                    <View style={[styles.categoryBadge, isPending && styles.pendingBadge]}>
                        <Text style={[styles.categoryText, isPending && styles.pendingBadgeText]}>
                            {isPending ? 'Deletion Pending' : item.category}
                        </Text>
                    </View>
                </View>

                {isPending ? (
                    <MaterialCommunityIcons name="timer-sand" size={20} color="#64748B" />
                ) : (
                    <TouchableOpacity
                        onPress={() => handleDeletePress(item.id)}
                        style={styles.deleteBtn}
                    >
                        <MaterialCommunityIcons name="trash-can-outline" size={20} color="#EF4444" />
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        );
    };

    const listData = useMemo(() => {
        const data = [];
        if (activePlaces.length > 0) {
            data.push({ type: 'header', title: 'Active Contributions' });
            data.push(...activePlaces.map(p => ({ ...p, type: 'item' })));
        }
        if (pendingPlaces.length > 0) {
            data.push({ type: 'header', title: 'Deletion Under Process' });
            data.push(...pendingPlaces.map(p => ({ ...p, type: 'item' })));
        }
        return data;
    }, [activePlaces, pendingPlaces]);

    return (
        <Modal visible={visible} animationType="slide" transparent={true} statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.headerTitle}>You added</Text>
                            <Text style={styles.headerSubtitle}>{activePlaces.length} active focus spots</Text>
                        </View>
                        <IconButton
                            icon="close"
                            size={24}
                            iconColor="#64748B"
                            onPress={onClose}
                            style={styles.closeBtn}
                        />
                    </View>

                    {isLoading ? (
                        <View style={styles.centerContainer}>
                            <ActivityIndicator size="large" color="#13A4EC" />
                        </View>
                    ) : places.length === 0 ? (
                        <View style={styles.centerContainer}>
                            <MaterialCommunityIcons name="map-marker-plus-outline" size={64} color="#1E293B" />
                            <Text style={styles.emptyTitle}>No spots shared yet</Text>
                            <Text style={styles.emptySubtitle}>Your contributions will appear here</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={listData}
                            renderItem={({ item }: any) => {
                                if (item.type === 'header') {
                                    return (
                                        <View style={styles.sectionHeader}>
                                            <Text style={styles.sectionHeaderText}>{item.title}</Text>
                                        </View>
                                    );
                                }
                                return renderItem({ item });
                            }}
                            keyExtractor={(item, index) => item?.id || `header-${index}`}
                            contentContainerStyle={styles.listContent}
                            refreshControl={
                                <RefreshControl
                                    refreshing={isFetching}
                                    onRefresh={refetch}
                                    tintColor="#13A4EC"
                                    colors={["#13A4EC"]}
                                />
                            }
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'flex-end',
    },
    container: {
        height: SCREEN_HEIGHT * 0.75,
        backgroundColor: '#070B14',
        borderTopLeftRadius: 42,
        borderTopRightRadius: 42,
        borderWidth: 1,
        borderColor: '#1E293B',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 28,
        paddingVertical: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B',
    },
    headerTitle: {
        color: 'white',
        fontSize: 28,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        color: '#64748B',
        fontSize: 13,
        fontWeight: '500',
        marginTop: 2,
    },
    closeBtn: {
        backgroundColor: '#1E293B',
        margin: 0,
    },
    listContent: {
        padding: 24,
        paddingBottom: 60,
    },
    placeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F172A',
        borderRadius: 24,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#1E293B',
    },
    placeImage: {
        width: 70,
        height: 70,
        borderRadius: 16,
        backgroundColor: '#1E293B',
    },
    placeInfo: {
        flex: 1,
        marginLeft: 16,
    },
    placeName: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    dateText: {
        color: '#64748B',
        fontSize: 11,
        marginLeft: 4,
        fontWeight: '500',
    },
    categoryBadge: {
        backgroundColor: '#13A4EC15',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#13A4EC30',
    },
    categoryText: {
        color: '#13A4EC',
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    sectionHeader: {
        marginTop: 24,
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    sectionHeaderText: {
        color: '#94A3B8',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    pendingCard: {
        opacity: 0.7,
        borderStyle: 'dashed',
        borderColor: '#334155',
    },
    pendingText: {
        opacity: 0.6,
    },
    pendingBadge: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
    },
    pendingBadgeText: {
        color: '#64748B',
    },
    deleteBtn: {
        padding: 8,
        backgroundColor: '#EF444410',
        borderRadius: 12,
    },
    emptyTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubtitle: {
        color: '#64748B',
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
});
