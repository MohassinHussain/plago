import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
export default function MessagesModal({ visible, onClose, isPremium = false }: { visible: boolean, onClose: () => void, isPremium?: boolean }) {
  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 bg-black">
        <View className="flex-1 bg-black p-6 pt-12">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-[#F1F5F9]">Messages</Text>
            {/* <TouchableOpacity onPress={onClose} className="p-2">
              <MaterialCommunityIcons name="close" size={24} color="#F1F5F9" />
            </TouchableOpacity> */}
          </View>

          {!isPremium ? (
            <View className="flex-1 items-center justify-center">
              <MaterialCommunityIcons name="lock-outline" size={64} color="#13A4EC" />
              <Text className="text-2xl font-bold text-[#F1F5F9] mt-4">Premium Feature</Text>
              <Text className="text-[#94A3B8] mt-2 text-center px-4">
                Messaging is only available for premium members. Upgrade your account to unlock this feature.
              </Text>
              <TouchableOpacity className="bg-[#13A4EC] py-3 px-8 rounded-full mt-8">
                <Text className="text-black font-bold text-lg">Upgrade Now</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <MaterialCommunityIcons name="message-outline" size={64} color="#64748B" />
              <Text className="text-[#94A3B8] mt-4 text-center">No messages yet.</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
