import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function NotificationsModal({ visible, onClose }: { visible: boolean, onClose: () => void }) {
  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 bg-black">
        <View className="flex-1 bg-black p-6 pt-12">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-[#F1F5F9]">Notifications</Text>
            <TouchableOpacity onPress={onClose} className="p-2">
              <MaterialCommunityIcons name="close" size={24} color="#F1F5F9" />
            </TouchableOpacity>
          </View>
          <View className="flex-1 items-center justify-center">
            <MaterialCommunityIcons name="bell-sleep-outline" size={64} color="#64748B" />
            <Text className="text-[#94A3B8] mt-4 text-center">You have no new notifications.</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
