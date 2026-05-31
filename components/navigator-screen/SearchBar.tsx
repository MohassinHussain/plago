import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import { Searchbar } from 'react-native-paper';

interface SearchBarProps {
    searchQuery: string;
    onChangeSearch: (query: string) => void;
}

export default function SearchBar({ searchQuery, onChangeSearch }: SearchBarProps) {
    return (
        <View className="px-4 py-2">
            <Searchbar
                placeholder="Search quiet zones, parks..."
                onChangeText={onChangeSearch}
                value={searchQuery}
                style={{
                    backgroundColor: '#1E293B',
                    borderRadius: 16,
                    height: 50,
                    alignItems: 'center',
                }}
                inputStyle={{
                    color: '#F1F5F9',
                    paddingTop: 2,
                }}
                placeholderTextColor="#64748B"
                iconColor="#94A3B8"
                right={() => (
                    <MaterialCommunityIcons name="microphone-outline" size={24} color="#64748B" style={{ marginRight: 12 }} />
                )}
            />
        </View>
    );
}
