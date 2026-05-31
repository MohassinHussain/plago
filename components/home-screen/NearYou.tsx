import { CustomTheme } from '@/constants/theme';
import { usePlaces } from '@/hooks/use-places';
import { useLocation } from '@/hooks/use-location';
import { calculateDistance } from '@/utils/geo-utils';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function NearYou() {
  const { data: places = [] } = usePlaces();
  const { location: userLocation } = useLocation();
  const router = useRouter();

  const nearByPlaces = React.useMemo(() => {
    if (!userLocation || !places) return [];

    return places
      .filter((place) => {
        const dist = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          Number(place.latitude),
          Number(place.longitude)
        );
        return dist <= 5000; // Within 5km
      })
      .slice(0, 10); // Show top 10 matches
  }, [places, userLocation]);

  if (nearByPlaces.length === 0) return null;

  return (
    <View className="mb-8">
      <View className="flex-row justify-between items-center px-4 mb-6">
        <Text variant="titleMedium" className="font-bold text-white uppercase tracking-[2px] opacity-70">Near Your Location</Text>
        <TouchableOpacity>
          <Text style={{ color: CustomTheme.primary }} className="font-bold text-sm">See Map</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      >
        {nearByPlaces.map((place) => (
          <TouchableOpacity 
            key={place.id}
            activeOpacity={0.8}
            onPress={() => router.push({
                pathname: '/navigator',
                params: { lat: place.latitude, lng: place.longitude, id: place.id }
            })}
            className="w-64 bg-[#0F172A] rounded-3xl overflow-hidden border border-[#1E293B]"
          >
            <Image 
              source={{ uri: place.image_url || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=400&auto=format&fit=crop' }} 
              style={{ width: '100%', height: 140 }}
              contentFit="cover"
            />
            <View className="p-4">
              <View className="flex-row justify-between items-start mb-1">
                <Text className="text-white font-bold text-lg flex-1 mr-2" numberOfLines={1}>{place.name}</Text>
                <View className="flex-row items-center bg-[#13A4EC15] px-2 py-0.5 rounded-lg">
                  <MaterialCommunityIcons name="star" size={12} color="#13A4EC" />
                  <Text className="text-[#13A4EC] text-[10px] font-black ml-1">
                    {place.avg_rating && place.avg_rating > 0 ? place.avg_rating.toFixed(1) : 'New'}
                  </Text>
                </View>
              </View>
              
              <View className="flex-row items-center opacity-60">
                <MaterialCommunityIcons name="map-marker-outline" size={14} color="#94A3B8" />
                <Text className="text-[#94A3B8] text-xs ml-1" numberOfLines={1}>
                  {place.address || 'Downtown Area'}
                </Text>
              </View>

              <View className="flex-row mt-3 gap-2">
                {place.tags?.slice(0, 2).map(tag => (
                   <View key={tag} className="bg-[#1E293B] px-2 py-1 rounded-md">
                     <Text className="text-[#94A3B8] text-[9px] font-bold uppercase">{tag}</Text>
                   </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
