import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

interface HeaderProps {
    isPremium?: boolean;
    onOpenNotifications?: () => void;
    onOpenMessages?: () => void;
}

export default function Header({ isPremium = false, onOpenNotifications, onOpenMessages }: HeaderProps) {
    return (
        <View className="flex-row justify-between items-center px-2 py-2 bg-black">
            {/* Left side: App Icon and Text */}
            <View className="flex-row items-center gap-2">
                <View>
                    <Text className="text-[#64748B] text-xs font-bold uppercase tracking-[2px] mb-1">Find Your Focus</Text>
                    <Text className="text-white text-3xl font-extrabold tracking-tight">PlaGo</Text>
                </View>
            </View>

            {/* Right side: Notifications and Messages Icons */}
            <View className="flex-row items-center gap-4">
                <TouchableOpacity
                    onPress={onOpenNotifications}
                    className="w-10 h-10 rounded-full bg-[#0F172A] items-center justify-center"
                >
                    <MaterialCommunityIcons name="bell-outline" size={22} color="#F1F5F9" />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={onOpenMessages}
                    className="w-10 h-10 rounded-full bg-[#0F172A] items-center justify-center relative"
                >
                    <MaterialCommunityIcons name="message-outline" size={22} color="#F1F5F9" />

                    {/* Lock indicator if not premium */}
                    {!isPremium && (
                        <View className="absolute -top-1 -right-1 bg-black rounded-full p-[2px]">
                            <MaterialCommunityIcons name="lock" size={14} color="#13A4EC" />
                        </View>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

