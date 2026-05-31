import { CustomTheme } from '@/constants/theme';
import { usePlaces } from '@/hooks/use-places';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Searchbar } from 'react-native-paper';

type SearchCategory = 'places' | 'work_types' | 'features' | 'settings' | 'messages';

const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
        case 'cafe':
            return 'coffee';
        case 'library':
            return 'book-open-outline';
        case 'park':
            return 'pine-tree';
        case 'quiet':
            return 'volume-off';
        default:
            return 'map-marker-outline';
    }
};

export default function GlobalSearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const { data: places = [] } = usePlaces();
    const router = useRouter();

    const filteredData = React.useMemo(() => {
        if (searchQuery.trim() === '') return [];

        const query = searchQuery.toLowerCase();
        const words = query.split(/\s+/).filter(w => w.length > 2);

        return places.filter(place => {
            const nameMatch = place.name.toLowerCase().includes(query);
            const descMatch = place.description?.toLowerCase().includes(query);
            const categoryMatch = place.category.toLowerCase().includes(query);
            
            // Tag matching - check if any word in query matches a tag or category
            const tagMatch = place.tags?.some(tag => 
                tag.toLowerCase().includes(query) || 
                words.some(word => tag.toLowerCase().includes(word))
            );

            // Also check if any word in the query matches the category
            const wordCategoryMatch = words.some(word => 
                place.category.toLowerCase().includes(word)
            );

            return nameMatch || descMatch || categoryMatch || tagMatch || wordCategoryMatch;
        }).slice(0, 5); // Limit to top 5 results for preview
    }, [searchQuery, places]);

    const handleSelect = (item: any) => {
        setSearchQuery('');
        router.push({
            pathname: '/navigator',
            params: {
                lat: item.latitude,
                lng: item.longitude,
                id: item.id
            }
        });
    };

    return (
        <View className="z-50">
            <Searchbar
                placeholder="Search for a quiet sanctuary..."
                onChangeText={setSearchQuery}
                value={searchQuery}
                style={{
                    backgroundColor: '#0F172A',
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: '#1E293B',
                }}
                inputStyle={{
                    color: '#F1F5F9',
                }}
                placeholderTextColor="#64748B"
                iconColor="#94A3B8"
            />

            {/* Search Results Dropdown Preview */}
            {searchQuery.length > 0 && (
                <View className="absolute top-16 left-0 right-0 bg-[#0F172A] rounded-2xl overflow-hidden border border-[#1E293B] z-[1000] shadow-2xl elevation-10">
                    {filteredData.length > 0 ? (
                        <FlatList
                            data={filteredData}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    className="flex-row items-center p-4 border-b border-[#1E293B]"
                                    onPress={() => handleSelect(item)}
                                >
                                    <View className="w-10 h-10 rounded-full bg-[#1E293B] items-center justify-center mr-4">
                                        <MaterialCommunityIcons
                                            name={getCategoryIcon(item.category) as any}
                                            size={20}
                                            color={CustomTheme.primary}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-[#F1F5F9] font-bold text-base">{item.name}</Text>
                                        <View className="flex-row items-center mt-0.5">
                                            <Text className="text-[#94A3B8] text-sm capitalize">{item.category}</Text>
                                            {item.tags && item.tags.length > 0 && (
                                                <>
                                                    <Text className="text-[#475569] mx-2">•</Text>
                                                    <Text className="text-[#64748B] text-xs" numberOfLines={1}>
                                                        {item.tags.join(', ')}
                                                    </Text>
                                                </>
                                            )}
                                        </View>
                                    </View>
                                    <MaterialCommunityIcons name="chevron-right" size={20} color="#64748B" />
                                </TouchableOpacity>
                            )}
                        />
                    ) : (
                        <View className="p-6 items-center">
                            <MaterialCommunityIcons name="magnify-close" size={32} color="#64748B" />
                            <Text className="text-[#94A3B8] mt-2">No results found for "{searchQuery}"</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
}
