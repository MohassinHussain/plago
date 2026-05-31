import { CustomTheme } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, Text } from 'react-native-paper';

interface Discovery {
    id: string;
    name: string;
    description: string;
    rating: string;
    category: string;
    image: string;
}

const recentDiscoveries: Discovery[] = [
    {
        id: '1',
        name: 'Hushed Beans Cafe',
        description: 'Study-friendly • Opens 8 AM',
        rating: '4.9',
        category: 'Cafe',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=400&auto=format&fit=crop',
    },
    {
        id: '2',
        name: 'Whisper Garden',
        description: 'Outdoor Zen • Closes 6 PM',
        rating: '4.7',
        category: 'Park',
        image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=400&auto=format&fit=crop',
    },
    {
        id: '3',
        name: 'The Silent Lofts',
        description: 'Professional workspace • 24/7',
        rating: '4.8',
        category: 'Office',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=400&auto=format&fit=crop',
    },
];

export default function RecentActivity() {
    return (
        <View className="px-4 my-4">
            {/* Section Title */}
            <View className="mb-4">
                <View className="flex-row items-center justify-between gap-2">
                    <Text variant="headlineSmall" className="text-2xl font-bold">Recent Activity</Text>
                    <MaterialCommunityIcons name="clock-outline" size={24} color={CustomTheme.primary} />
                </View>
            </View>

            {/* Vertical List of Cards */}
            <View className="gap-3 mb-4">
                {recentDiscoveries.map((item) => (
                    <Card key={item.id} className="bg-[#0F172A] rounded-2xl border border-[#1E293B]" mode="elevated">
                        <View className="flex-row p-3 items-center">
                            {/* Left Side: Thumbnail */}
                            <Avatar.Image
                                size={80}
                                source={{ uri: item.image }}
                                className="bg-[#1E293B]"
                            />

                            {/* Right Side: Info */}
                            <View className="flex-1 ml-4">
                                <View className="flex-row justify-between items-center mb-1">
                                    <Text variant="titleMedium" className="text-[#F1F5F9] font-bold flex-1">{item.name}</Text>
                                    <View className="bg-[#13A4EC20] px-2 py-0.5 rounded-lg ml-2">
                                        <Text className="text-[#13A4EC] text-[10px] font-bold">{item.category}</Text>
                                    </View>
                                </View>

                                <Text variant="bodySmall" className="text-[#94A3B8] mb-2 text-xs">{item.description}</Text>

                                <View className="flex-row items-center gap-1">
                                    <MaterialCommunityIcons name="star" size={16} color="#F59E0B" />
                                    <Text variant="labelMedium" className="text-[#F1F5F9] font-bold text-xs">{item.rating}</Text>
                                </View>
                            </View>
                        </View>
                    </Card>
                ))}
            </View>

            {/* Show More Button */}
            <Button
                mode="outlined"
                onPress={() => { }}
                className="border-[#1E293B] rounded-xl mt-2"
                textColor={CustomTheme.primary}
                contentStyle={{ paddingVertical: 4 }}
            >
                Show More
            </Button>
        </View>
    );
}
