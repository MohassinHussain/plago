import AddPlaceModal from '@/Modals/AddPlaceModal';
import PlaceDetailsModal from '@/Modals/PlaceDetailsModal';
import CategoryFilters from '@/components/navigator-screen/CategoryFilters';
import MapComponent, { MapComponentRef } from '@/components/navigator-screen/MapComponent';
import ResultList from '@/components/navigator-screen/ResultList';
import SearchBar from '@/components/navigator-screen/SearchBar';
import { CustomTheme } from '@/constants/theme';
import { useLocation } from '@/hooks/use-location';
import { Place, usePlaces } from '@/hooks/use-places';
import { calculateDistance, formatDistance } from '@/utils/geo-utils';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as ExpoLocation from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NavigatorScreen() {
  const params = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isMapCollapsed, setIsMapCollapsed] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);

  // Map Actions State
  const [isActionsVisible, setIsActionsVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [pendingCoordinate, setPendingCoordinate] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isCopyingAddress, setIsCopyingAddress] = useState(false);

  const mapRef = useRef<MapComponentRef>(null);

  // Hooks
  const { location: userLocation, loading: locationLoading } = useLocation();
  const { data: rawPlaces = [], isLoading: placesLoading, refetch, isRefetching } = usePlaces();

  // Effect to handle incoming params from Search
  useEffect(() => {
    if (params.lat && params.lng && !placesLoading) {
      setTimeout(() => {
        mapRef.current?.zoomToLocation(Number(params.lat), Number(params.lng));

        // If there's an ID, show details
        if (params.id) {
          const place = rawPlaces.find(p => p.id === params.id);
          if (place) {
            setSelectedPlace(place);
            setIsDetailsVisible(true);
          }
        }
      }, 500);
    }
  }, [params.lat, params.lng, params.id, placesLoading]);

  // Process places with distance
  const placesWithDistance = React.useMemo(() => {
    if (!userLocation || !rawPlaces) return [];

    return rawPlaces.map((place: Place) => {
      const dist = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        Number(place.latitude),
        Number(place.longitude)
      );
      return {
        ...place,
        distanceMeters: dist,
        distanceString: formatDistance(dist),
      };
    }).sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [rawPlaces, userLocation]);

  // Filtered results based on search and category
  const filteredPlaces = React.useMemo(() => {
    let filtered = placesWithDistance;

    // 1. Filter by Category / Tag
    if (selectedCategory && selectedCategory !== 'all') {
      const cat = selectedCategory.toLowerCase();
      filtered = filtered.filter(p => {
        const pCat = p.category?.toLowerCase() || '';
        const pTags = p.tags?.map(t => t.toLowerCase()) || [];

        // Match if it's the primary category OR exists in tags
        // Also handle semantic matches (e.g. 'silent' matches 'quiet')
        const isSilentMatch = (cat === 'silent' && (pCat.includes('quiet') || pTags.some(t => t.includes('quiet'))));

        return pCat.includes(cat) || pTags.includes(cat) || isSilentMatch;
      });
    }

    // 2. Filter by Search Query (Deep Search)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      const keywords = query.split(/\s+/).filter(w => w.length >= 2);

      filtered = filtered.filter(p => {
        const name = p.name.toLowerCase();
        const desc = p.description?.toLowerCase() || '';
        const tags = p.tags?.map(t => t.toLowerCase()) || [];

        // Exact full-query match (highest priority)
        if (name.includes(query) || desc.includes(query)) return true;

        // Keyword match across all fields
        return keywords.some(kw =>
          name.includes(kw) ||
          desc.includes(kw) ||
          tags.some(t => t.includes(kw))
        );
      });
    }

    return filtered;
  }, [placesWithDistance, selectedCategory, searchQuery]);

  // Filter list results (e.g. within 1km or just top 20)
  const filteredListResults = React.useMemo(() => {
    // If searching or filtering by category, show all matches.
    if (searchQuery.trim() !== '' || selectedCategory !== 'all') return filteredPlaces;
    // Otherwise show nearby ones (within 5km)
    return filteredPlaces.filter(p => p.distanceMeters <= 5000).slice(0, 50);
  }, [filteredPlaces, searchQuery, selectedCategory]);

  const handlePlaceSelect = (place: any) => {
    setSelectedPlace(place);
    setIsDetailsVisible(true);
  };

  const handleMapLongPress = (coordinate: { latitude: number; longitude: number }) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPendingCoordinate(coordinate);
    setIsActionsVisible(true);
  };

  const copyCoordinates = async () => {
    if (!pendingCoordinate) return;
    const text = `${pendingCoordinate.latitude.toFixed(6)}, ${pendingCoordinate.longitude.toFixed(6)}`;
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsActionsVisible(false);
  };

  const copyAddress = async () => {
    if (!pendingCoordinate) return;
    setIsCopyingAddress(true);
    try {
      const geo = await ExpoLocation.reverseGeocodeAsync(pendingCoordinate);
      if (geo.length > 0) {
        const first = geo[0];
        const addr = `${first.name ? first.name + ', ' : ''}${first.city || first.subregion || ''}`;
        await Clipboard.setStringAsync(addr);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCopyingAddress(false);
      setIsActionsVisible(false);
    }
  };

  const handleAddSpot = () => {
    setIsActionsVisible(false);
    setIsAddModalVisible(true);
  };

  const handleShowOnMap = (latitude: number, longitude: number) => {
    setIsDetailsVisible(false);
    // Smooth delay for modal close animation
    setTimeout(() => {
      mapRef.current?.zoomToLocation(Number(latitude), Number(longitude));
    }, 400);
  };

  if (locationLoading || placesLoading) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color={CustomTheme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black" edges={['top']}>
      {/* Header / Search Area */}
      <View className="z-50 bg-black">
        <SearchBar
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
        />
        <CategoryFilters
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </View>

      {/* Main Content: Map and List */}
      <View className="flex-1 overflow-hidden">
        <MapComponent
          ref={mapRef}
          places={filteredPlaces}
          userLocation={userLocation}
          onPlaceSelect={handlePlaceSelect}
          onMapLongPress={handleMapLongPress}
          isCollapsed={false}
        />

        {/* Results List (Bottom portion) */}
        <ResultList
          results={filteredListResults}
          onItemPress={handlePlaceSelect}
          isMapCollapsed={isMapCollapsed}
          refreshing={isRefetching}
          onRefresh={refetch}
        />
      </View>

      {/* Map Actions Menu */}
      <Modal
        visible={isActionsVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsActionsVisible(false)}
      >
        <TouchableOpacity
          style={styles.actionsOverlay}
          activeOpacity={1}
          onPress={() => setIsActionsVisible(false)}
        >
          <View style={styles.actionsContainer}>
            <View style={styles.actionsHandle} />
            <View className="px-6 py-4">
              <Text className="text-white text-xl font-bold mb-1">Point Actions</Text>
              <Text className="text-[#64748B] text-xs mb-6">Choose an action for this location</Text>

              <TouchableOpacity
                onPress={copyCoordinates}
                className="flex-row items-center bg-[#1E293B] p-4 rounded-2xl mb-3 border border-[#334155]"
              >
                <MaterialCommunityIcons name="content-copy" size={20} color="#13A4EC" />
                <Text className="text-white font-bold ml-3 flex-1">Copy Lat & Long</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={copyAddress}
                disabled={isCopyingAddress}
                className="flex-row items-center bg-[#1E293B] p-4 rounded-2xl mb-3 border border-[#334155]"
              >
                {isCopyingAddress ? (
                  <ActivityIndicator size="small" color="#13A4EC" />
                ) : (
                  <MaterialCommunityIcons name="map-marker-outline" size={20} color="#13A4EC" />
                )}
                <Text className="text-white font-bold ml-3 flex-1">Copy Address</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleAddSpot}
                className="flex-row items-center bg-[#13A4EC] p-4 rounded-2xl mt-2"
              >
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color="white" />
                <Text className="text-white font-black ml-3 flex-1 text-lg">Add this place</Text>
              </TouchableOpacity>
            </View>
            <SafeAreaView edges={['bottom']} />
          </View>
        </TouchableOpacity>
      </Modal>

      <PlaceDetailsModal
        visible={isDetailsVisible}
        onClose={() => setIsDetailsVisible(false)}
        place={selectedPlace}
        isPremium={false}
        onShowOnMap={handleShowOnMap}
      />

      <AddPlaceModal
        visible={isAddModalVisible}
        onClose={() => {
          setIsAddModalVisible(false);
          setPendingCoordinate(null);
        }}
        coordinate={pendingCoordinate}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  actionsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  actionsContainer: {
    backgroundColor: '#070B14',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingBottom: 20,
  },
  actionsHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#1E293B',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
  },
});
