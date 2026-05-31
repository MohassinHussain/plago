import { CustomTheme } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

const CATEGORIES = [
  { id: 'quiet', label: 'Quiet', icon: 'volume-off', color: '#13A4EC' },
  { id: 'cafe', label: 'Cafe', icon: 'coffee', color: '#F59E0B' },
  { id: 'library', label: 'Library', icon: 'book-open-outline', color: '#8B5CF6' },
  { id: 'park', label: 'Park', icon: 'pine-tree', color: '#10B981' },
  { id: 'wifi', label: 'WiFi', icon: 'wifi', color: '#EC4899' },
  { id: 'power', label: 'Power', icon: 'power-plug', color: '#EF4444' },
];

export default function QuickCategories() {
  return (
    <View className="mt-4 mb-8">
      <View className="px-4 mb-6">
        <Text variant="titleMedium" className="font-bold text-white uppercase tracking-[2px] opacity-70">Browse Categories</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 20 }}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity 
            key={cat.id} 
            activeOpacity={0.7}
            className="items-center"
          >
            <View 
              className="w-16 h-16 rounded-[24px] items-center justify-center mb-3 shadow-lg"
              style={{ 
                backgroundColor: `${cat.color}15`,
                borderWidth: 1.5,
                borderColor: `${cat.color}30`
              }}
            >
              <MaterialCommunityIcons name={cat.icon as any} size={28} color={cat.color} />
            </View>
            <Text className="text-white font-bold text-xs">{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
