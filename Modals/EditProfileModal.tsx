import { CustomTheme } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { Profile, getAutoAvatar, useUpdateProfile } from '@/hooks/use-profile';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { Avatar, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  profile: Profile | null;
}

interface EditableRowProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  isEditing: boolean;
  onEdit: () => void;
  onDone: () => void;
  multiline?: boolean;
}

const EditableRow = ({ label, value, onChangeText, isEditing, onEdit, onDone, multiline }: EditableRowProps) => (
  <View className="py-4 border-b border-[#1E293B]">
    <View className="flex-row justify-between items-start">
      <View className="flex-1 mr-4">
        <Text className="text-[#94A3B8] text-sm font-semibold mb-1">{label}</Text>
        {isEditing ? (
          <TextInput
            value={value}
            onChangeText={onChangeText}
            mode="flat"
            dense
            autoFocus
            multiline={multiline}
            textColor="white"
            className="bg-transparent p-0 h-10"
            contentStyle={{ paddingHorizontal: 0 }}
            underlineColor="transparent"
            activeUnderlineColor={CustomTheme.primary}
          />
        ) : (
          <Text className="text-white text-base font-medium">{value || `Add ${label.toLowerCase()}`}</Text>
        )}
      </View>
      <TouchableOpacity
        onPress={isEditing ? onDone : onEdit}
        className="py-1 px-3 bg-[#13A4EC15] rounded-lg"
      >
        <Text className="text-[#13A4EC] font-bold text-sm">
          {isEditing ? 'Done' : 'Edit'}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default function EditProfileModal({ visible, onClose, profile }: EditProfileModalProps) {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [favoriteVibe, setFavoriteVibe] = useState('');

  const [editingField, setEditingField] = useState<string | null>(null);

  const updateProfile = useUpdateProfile();

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setFavoriteVibe(profile.favorite_vibe || '');
    }
  }, [profile, visible]);

  const handleSave = async () => {
    if (displayName.length < 3) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    try {
      await updateProfile.mutateAsync({
        display_name: displayName,
        bio: bio,
        location: location,
        favorite_vibe: favoriteVibe,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEditingField(null);
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      console.error('Update profile error:', error);
    }
  };

  const avatarUrl = profile?.avatar_url || getAutoAvatar(profile?.display_name, user?.email);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1">
          {/* Header */}
          <View className="px-6 py-4 flex-row justify-between items-center relative border-b border-[#1E293B]">
            <Text className="text-white text-lg font-bold">Edit profile</Text>
            <TouchableOpacity
              onPress={onClose}
            // className=""
            >
              <MaterialCommunityIcons name="close" size={24} color={CustomTheme.softGray} />
            </TouchableOpacity>
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1"
          >
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <View className="px-6 py-8">

                {/* Photo Section */}
                <View className="flex-row items-center mb-10 mt-4">
                  <Avatar.Image size={80} source={{ uri: avatarUrl }} />
                  <View className="flex-row ml-6 gap-3">
                    <TouchableOpacity
                      className="bg-[#13A4EC] px-5 py-2.5 rounded-full"
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                    >
                      <Text className="text-white font-bold p-3">Edit photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="bg-[#EF444415] px-5 py-2.5 rounded-full"
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                    >
                      <Text className="text-[#EF4444] font-bold p-3">Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Personal Details Section */}
                <View className="mb-8">
                  <Text className="text-[#94A3B8] text-xs font-bold tracking-widest uppercase mb-4">Personal Details</Text>

                  <EditableRow
                    label="Full name"
                    value={displayName}
                    onChangeText={setDisplayName}
                    isEditing={editingField === 'name'}
                    onEdit={() => setEditingField('name')}
                    onDone={handleSave}
                  />

                  <EditableRow
                    label="Bio"
                    value={bio}
                    onChangeText={setBio}
                    isEditing={editingField === 'bio'}
                    onEdit={() => setEditingField('bio')}
                    onDone={handleSave}
                    multiline
                  />

                  <EditableRow
                    label="Location"
                    value={location}
                    onChangeText={setLocation}
                    isEditing={editingField === 'location'}
                    onEdit={() => setEditingField('location')}
                    onDone={handleSave}
                  />

                  <EditableRow
                    label="Signature Vibe"
                    value={favoriteVibe}
                    onChangeText={setFavoriteVibe}
                    isEditing={editingField === 'vibe'}
                    onEdit={() => setEditingField('vibe')}
                    onDone={handleSave}
                  />

                  {/* Read only email */}
                  <View className="py-4 border-b border-[#1E293B]">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-1">
                        <Text className="text-[#94A3B8] text-sm font-semibold mb-1">Email address</Text>
                        <Text className="text-[#64748B] text-base font-medium">{user?.email}</Text>
                      </View>
                      <MaterialCommunityIcons name="lock" size={16} color="#64748B" />
                    </View>
                  </View>
                </View>

                {/* Other Section */}
                <View className="">
                  <Text className="text-[#94A3B8] text-xs font-bold tracking-widest uppercase mb-4">Other</Text>

                  <TouchableOpacity className="flex-row justify-between items-center py-4">
                    <Text className="text-white text-base font-medium">Delete account</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#64748B" />
                  </TouchableOpacity>
                </View>

              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
