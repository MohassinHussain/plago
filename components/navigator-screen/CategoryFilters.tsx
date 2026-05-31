import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

interface CategoryFiltersProps {
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
}

const categories = [
    { id: 'all', label: 'All Spots', icon: 'apps' },
    { id: 'silent', label: 'Quiet Zones', icon: 'volume-off' },
    { id: 'park', label: 'Parks', icon: 'pine-tree' },
    { id: 'library', label: 'Libraries', icon: 'library-outline' },
    { id: 'cafe', label: 'Cafes', icon: 'coffee-outline' },
];

export default function CategoryFilters({ selectedCategory, onSelectCategory }: CategoryFiltersProps) {
    return (
        <View className="py-2">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
            >
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        onPress={() => onSelectCategory(cat.id)}
                        className={`flex-row items-center px-4 py-2 rounded-full mr-3 border ${selectedCategory === cat.id
                            ? 'bg-[#13A4EC] border-[#13A4EC]'
                            : 'bg-[#1E293B] border-[#1E293B]'
                            }`}
                    >
                        <MaterialCommunityIcons
                            name={cat.icon as any}
                            size={18}
                            color={selectedCategory === cat.id ? 'white' : '#94A3B8'}
                            style={{ marginRight: 6 }}
                        />
                        <Text
                            variant="labelLarge"
                            style={{
                                color: selectedCategory === cat.id ? 'white' : '#F1F5F9',
                                fontWeight: 'bold'
                            }}
                        >
                            {cat.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}
