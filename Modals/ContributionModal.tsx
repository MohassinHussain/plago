import { useAddPlace } from '@/hooks/use-places';
import { uploadPlaceImage } from '@/utils/storage-utils';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '@/context/auth';
import { Button, IconButton, Text, TextInput } from 'react-native-paper';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ContributionModalProps {
  visible: boolean;
  onClose: () => void;
}

const TAGS = ['Silent', 'Power Outlets', 'WiFi', 'Cafe', 'Library', 'Outdoor', 'A/C'];

export default function ContributionModal({ visible, onClose }: ContributionModalProps) {
  const [images, setImages] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [address, setAddress] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showProfile, setShowProfile] = useState(true);
  const [detecting, setDetecting] = useState(false);

  const { user } = useAuth();
  const addPlace = useAddPlace();

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map(a => a.uri)]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const autoDetectLocation = async () => {
    setDetecting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const loc = await Location.getCurrentPositionAsync({});
      setLatitude(loc.coords.latitude.toString());
      setLongitude(loc.coords.longitude.toString());

      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geo.length > 0) {
        const first = geo[0];
        const addr = `${first.name ? first.name + ', ' : ''}${first.street || ''} ${first.city || ''}`;
        setAddress(addr.trim());
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      console.error(err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setDetecting(false);
    }
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleShare = async () => {
    if (!name || !latitude || !longitude) return;

    try {
      // Default premium placeholder
      let publicImageUrl = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1000'; 
      
      if (images.length > 0) {
        publicImageUrl = await uploadPlaceImage(images[0]);
      }

      await addPlace.mutateAsync({
        name,
        description,
        category: selectedTags[0] || 'other',
        tags: selectedTags,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        image_url: publicImageUrl,
        user_id: user?.id,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (err) {
      console.error(err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Add Spot</Text>
              <Text style={styles.headerSubtitle}>Share a new focus sanctuary</Text>
            </View>
            <IconButton icon="close" size={24} iconColor="#64748B" onPress={onClose} style={styles.closeBtn} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

              {/* Image Section */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Place Images</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageTray}>
                  <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
                    <MaterialCommunityIcons name="camera-plus-outline" size={32} color="#13A4EC" />
                    <Text style={styles.addImageText}>Add</Text>
                  </TouchableOpacity>
                  {images.map((uri, idx) => (
                    <View key={idx} style={styles.imageWrapper}>
                      <Image source={{ uri }} style={styles.previewImage} contentFit="cover" />
                      <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(idx)}>
                        <MaterialCommunityIcons name="close-circle" size={20} color="white" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Basic Info */}
              <View style={styles.section}>
                <TextInput
                  label="Name of the place"
                  value={name}
                  onChangeText={setName}
                  mode="flat"
                  textColor="white"
                  style={styles.input}
                  placeholder="e.g. Central Library Study Zone"
                  underlineColor="transparent"
                  activeUnderlineColor="#13A4EC"
                />
                <TextInput
                  label="Description"
                  value={description}
                  onChangeText={setDescription}
                  mode="flat"
                  textColor="white"
                  multiline
                  numberOfLines={3}
                  style={[styles.input, { height: 100 }]}
                  placeholder="Tell us what makes it focus-worthy..."
                  underlineColor="transparent"
                  activeUnderlineColor="#13A4EC"
                />
              </View>

              {/* Location Section */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Location Details</Text>
                <View style={styles.locationControls}>
                  <Button
                    mode="contained"
                    icon="crosshairs-gps"
                    loading={detecting}
                    onPress={autoDetectLocation}
                    className="flex-1 rounded-xl bg-[#13A4EC20]"
                    buttonColor="transparent"
                    textColor="#13A4EC"
                    labelStyle={{ fontWeight: 'bold' }}
                  >
                    Auto Detect
                  </Button>
                </View>
                {address !== '' && (
                  <View style={styles.addressBox}>
                    <MaterialCommunityIcons name="map-marker-outline" size={16} color="#64748B" />
                    <Text style={styles.addressText} numberOfLines={2}>{address}</Text>
                  </View>
                )}
                <View style={styles.coordinateRow}>
                  <TextInput
                    label="Latitude"
                    value={latitude}
                    onChangeText={setLatitude}
                    mode="flat"
                    keyboardType="numeric"
                    style={[styles.input, { flex: 1, marginRight: 8 }]}
                    underlineColor="transparent"
                    activeUnderlineColor="#13A4EC"
                  />
                  <TextInput
                    label="Longitude"
                    value={longitude}
                    onChangeText={setLongitude}
                    mode="flat"
                    keyboardType="numeric"
                    style={[styles.input, { flex: 1 }]}
                    underlineColor="transparent"
                    activeUnderlineColor="#13A4EC"
                  />
                </View>
              </View>

              {/* Tags Section */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Suitable For</Text>
                <View style={styles.tagGrid}>
                  {TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]}
                      onPress={() => toggleTag(tag)}
                    >
                      <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextActive]}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Profile Toggle */}
              <View style={styles.toggleRow}>
                <View>
                  <Text style={styles.toggleTitle}>Display Profile</Text>
                  <Text style={styles.toggleSubtitle}>Let others see you shared this spot</Text>
                </View>
                <Switch
                  value={showProfile}
                  onValueChange={setShowProfile}
                  trackColor={{ false: '#1E293B', true: '#13A4EC' }}
                  thumbColor={showProfile ? 'white' : '#64748B'}
                />
              </View>

              {/* Share Button */}
              <Button
                mode="contained"
                onPress={handleShare}
                loading={addPlace.isPending}
                className="py-2 mt-6 rounded-2xl"
                buttonColor="#13A4EC"
                labelStyle={{ fontWeight: '900', fontSize: 18 }}
              >
                Add Spot
              </Button>

            </KeyboardAvoidingView>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: SCREEN_HEIGHT * 0.88,
    backgroundColor: '#070B14',
    borderTopLeftRadius: 42,
    borderTopRightRadius: 42,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  closeBtn: {
    backgroundColor: '#1E293B',
    margin: 0,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 60,
  },
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    marginLeft: 4,
  },
  imageTray: {
    flexDirection: 'row',
  },
  addImageBtn: {
    width: 100,
    height: 120,
    backgroundColor: '#13A4EC10',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#13A4EC',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  addImageText: {
    color: '#13A4EC',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  imageWrapper: {
    width: 100,
    height: 120,
    marginRight: 12,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  removeImageBtn: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
    borderRadius: 10,
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    marginBottom: 16,
    fontSize: 15,
  },
  locationControls: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  coordinateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addressBox: {
    backgroundColor: '#0F172A',
    padding: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B'
  },
  addressText: {
    color: '#94A3B8',
    fontSize: 12,
    marginLeft: 8,
    flex: 1
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  tagActive: {
    backgroundColor: '#13A4EC',
    borderColor: '#13A4EC',
  },
  tagText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  tagTextActive: {
    color: 'white',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 20,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#1E293B'
  },
  toggleTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
  toggleSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
});
