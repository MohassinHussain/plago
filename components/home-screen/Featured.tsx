import { CustomTheme } from '@/constants/theme';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, ScrollView, TouchableOpacity, View, Image } from 'react-native';
import { Text } from 'react-native-paper';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.75;
const CARD_HEIGHT = 400;

interface FeaturedItem {
    id: string;
    name: string;
    subtitle: string;
    tag: 'Top Rated' | 'Outdoor' | 'Popular';
    image: any;
}

const featuredItems: FeaturedItem[] = [
    {
        id: '1',
        name: 'Modern Study Hub',
        subtitle: 'High-speed internet, ergonomic chairs, and artisan coffee.',
        tag: 'Top Rated',
        image: Image.resolveAssetSource(require('@/assets/images/faded_gallery-GuB2CI8-8JM-unsplash.jpg')).uri,
    },
    {
        id: '2',
        name: 'The Reading Room',
        subtitle: 'A silent, book-lined sanctuary for deep concentration.',
        tag: 'Popular',
        image: Image.resolveAssetSource(require('@/assets/images/philip-oroni-KbusKKAZ968-unsplash.jpg')).uri,
    },
    {
        id: '3',
        name: 'Alpine Zen Garden',
        subtitle: 'Mountain view workspace for creative thinking.',
        tag: 'Outdoor',
        image: Image.resolveAssetSource(require('@/assets/images/veli-batuhan-aytac-4IPDDrl_sxo-unsplash.jpg')).uri,
    },
    {
        id: '4',
        name: 'Cyberpunk Hub',
        subtitle: 'High-tech focused area with neon aesthetics.',
        tag: 'Popular',
        image: Image.resolveAssetSource(require('@/assets/images/pawel-czerwinski-MIXZflFpQXk-unsplash.jpg')).uri,
    },
];

const TagBadge = ({ tag }: { tag: FeaturedItem['tag'] }) => {
    let bgColor = '#13A4EC20';
    let textColor = '#13A4EC';

    if (tag === 'Outdoor') {
        bgColor = '#22C55E20';
        textColor = '#22C55E';
    } else if (tag === 'Popular') {
        bgColor = '#F59E0B20';
        textColor = '#F59E0B';
    }

    return (
        <View
            className="px-3 py-1 rounded-full self-start"
            style={{ backgroundColor: bgColor }}
        >
            <Text className="text-[10px] font-bold" style={{ color: textColor }}>{tag}</Text>
        </View>
    );
};

export default function Featured() {
    return (
        <View className="mt-8 mb-6">
            {/* Title Row */}
            <View className="flex-row justify-between items-center px-4 mb-4">
                <Text variant="headlineSmall" className="text-2xl font-bold">Featured Escapes</Text>
                <TouchableOpacity>
                    <Text className="text-[#13A4EC] font-semibold" variant="bodyMedium" style={{ color: CustomTheme.primary }}>View All</Text>
                </TouchableOpacity>
            </View>

            {/* Horizontal Carousel */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
                snapToInterval={CARD_WIDTH + 16}
                decelerationRate="fast"
            >
                {featuredItems.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.9}
                        style={{
                            width: CARD_WIDTH,
                            height: CARD_HEIGHT,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 10 },
                            shadowOpacity: 0.3,
                            shadowRadius: 15,
                            elevation: 10,
                        }}
                        className="rounded-3xl overflow-hidden"
                    >
                        {/* Background Image */}
                        <ExpoImage
                            source={{ uri: item.image }}
                            style={{ width: '100%', height: '100%', position: 'absolute' }}
                            contentFit="cover"
                            transition={1000}
                        />

                        {/* Gradient Overlay */}
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.8)']}
                            style={{ width: '100%', height: '100%', position: 'absolute' }}
                            start={{ x: 0.5, y: 0.4 }}
                            end={{ x: 0.5, y: 1 }}
                        />

                        {/* Content */}
                        <View className="flex-1 justify-between p-5">
                            <TagBadge tag={item.tag} />

                            <View>
                                <Text variant="titleLarge" className="font-bold text-white mb-1">{item.name}</Text>
                                <Text variant="bodySmall" className="text-gray-300 font-medium">{item.subtitle}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}
