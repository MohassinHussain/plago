import { CustomTheme } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useSavedPlaces } from '@/hooks/use-places';
import { getAutoAvatar, useProfile } from '@/hooks/use-profile';
import EditProfileModal from '@/Modals/EditProfileModal';
import MyPlacesModal from '@/Modals/MyPlacesModal';
import PlaceDetailsModal from '@/Modals/PlaceDetailsModal';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ActivityIndicator, Dimensions, RefreshControl, ScrollView, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Avatar, Switch } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { data: profile, isLoading, refetch: refetchProfile, isFetching: isProfileFetching } = useProfile();
  const { data: savedPlaces = [], isLoading: isSavedLoading, refetch: refetchSaved, isFetching: isSavedFetching } = useSavedPlaces(user?.id);

  const isRefreshing = isProfileFetching || isSavedFetching;

  const onRefresh = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Promise.all([refetchProfile(), refetchSaved()]);
  };

  const [activeTab, setActiveTab] = useState<'You' | 'saved'>('You');
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isMyPlacesVisible, setIsMyPlacesVisible] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);

  const [hideRecentActivity, setHideRecentActivity] = useState(true);
  const [disableMapView, setDisableMapView] = useState(false);

  const handlePlaceSelect = (place: any) => {
    setSelectedPlace(place);
    setIsDetailsVisible(true);
  };

  const handleLogout = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={CustomTheme.primary} />
      </View>
    );
  }

  const avatarUrl = profile?.avatar_url || getAutoAvatar(profile?.display_name, user?.email);

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={true}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={CustomTheme.primary}
            colors={[CustomTheme.primary]}
          />
        }
      >
        {/* Top Banner & Header */}
        <View style={{ position: 'relative' }}>
          <LinearGradient
            colors={[CustomTheme.primary, '#0ea5e9', '#38bdf8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ height: 260 }}
          />

          <SafeAreaView edges={['top']} style={styles.header}>
            <Text style={styles.headerTitle}>My profile</Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsEditModalVisible(true);
              }}
              style={styles.editBtn}
            >
              <MaterialCommunityIcons name="pencil-outline" size={24} color="white" />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        {/* Floating Profile Card */}
        <View style={styles.profileCard}>
          {/* Main Info Section */}
          <View style={styles.infoSection}>
            <View style={styles.avatarContainer}>
              <Avatar.Image
                size={110}
                source={{ uri: avatarUrl }}
                style={{ borderRadius: 34, backgroundColor: '#0F172A' }}
              />
            </View>
            <View style={styles.nameSection}>
              <Text style={styles.displayName}>
                {profile?.display_name || user?.email?.split('@')[0] || 'User'}
              </Text>
              {profile?.location && (
                <View style={styles.locationRow}>
                  <MaterialCommunityIcons name="map-marker-outline" size={16} color={CustomTheme.primary} />
                  <Text style={styles.locationText}>{profile.location}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Toggle Tabs */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveTab('You');
              }}
              style={[styles.tab, activeTab === 'You' && styles.activeTab]}
            >
              <MaterialCommunityIcons
                name="star-box-outline"
                size={20}
                color={activeTab === 'You' ? CustomTheme.primary : '#64748B'}
              />
              <Text style={[styles.tabText, activeTab === 'You' ? styles.activeTabText : styles.inactiveTabText]}>
                You
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveTab('saved');
              }}
              style={[styles.tab, activeTab === 'saved' && styles.activeTab]}
            >
              <MaterialCommunityIcons
                name="bookmark-outline"
                size={20}
                color={activeTab === 'saved' ? CustomTheme.primary : '#64748B'}
              />
              <Text style={[styles.tabText, activeTab === 'saved' ? styles.activeTabText : styles.inactiveTabText]}>
                Saved
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          {activeTab === 'You' ? (
            <View>
              {/* About Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.sectionBody}>
                  {profile?.bio || 'No bio yet. Tell others about your favorite quiet spots and exploration vibes.'}
                </Text>
              </View>

              {/* Activity Section / Sig Vibe */}
              {profile?.favorite_vibe && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Signature Vibe</Text>
                  <View style={styles.vibeCard}>
                    <View style={styles.vibeIcon}>
                      <MaterialCommunityIcons name="star-four-points-outline" size={24} color={CustomTheme.primary} />
                    </View>
                    <View style={{ marginLeft: 16, flex: 1 }}>
                      <Text style={styles.vibeTitle}>{profile.favorite_vibe}</Text>
                      <Text style={styles.vibeSubtitle}>Preferred Atmosphere</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* You Added Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Personal Contributions</Text>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setIsMyPlacesVisible(true);
                  }}
                  style={styles.contributionCard as ViewStyle}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.contributionIcon}>
                      <MaterialCommunityIcons name="map-marker-plus-outline" size={24} color={CustomTheme.primary} />
                    </View>
                    <View style={{ marginLeft: 16 }}>
                      <Text style={styles.contributionTitle}>You added</Text>
                      <Text style={styles.contributionSubtitle}>History of shared focus spots</Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Saved Escapes</Text>
              {isSavedLoading ? (
                <ActivityIndicator color={CustomTheme.primary} />
              ) : savedPlaces.length === 0 ? (
                <View style={styles.emptyState}>
                  <MaterialCommunityIcons name="bookmark-outline" size={48} color="#1E293B" />
                  <Text style={styles.emptyText}>No saved places yet. Explore the map to find your first sanctuary.</Text>
                </View>
              ) : (
                savedPlaces.map((place) => (
                  <TouchableOpacity
                    key={place.id}
                    style={styles.placeCard}
                    onPress={() => handlePlaceSelect(place)}
                  >
                    <Image
                      source={{ uri: place.image_url || 'https://images.unsplash.com/photo-1544928147-7972fc46599e?q=80&w=400&auto=format&fit=crop' }}
                      style={styles.placeImage}
                      contentFit="cover"
                    />
                    <View style={{ flex: 1, marginLeft: 16 }}>
                      <Text style={styles.placeName}>{place.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <MaterialCommunityIcons name="map-marker-outline" size={12} color={CustomTheme.primary} />
                        <Text style={styles.placeCategory} numberOfLines={1}>{place.category || 'Focus Spot'}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                        <MaterialCommunityIcons name="star" size={12} color="#F59E0B" />
                        <Text style={styles.placeRating}>4.9</Text>
                      </View>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#1E293B" />
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {/* Preferences Divider */}
          <View style={styles.divider} />

          {/* Privacy & Settings */}
          <View style={styles.section}>
            <Text style={styles.preferenceLabel}>App Preferences</Text>

            <View style={styles.preferenceContainer}>
              <View style={styles.preferenceRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.prefIconContainer}>
                    <MaterialCommunityIcons name="eye-off-outline" size={20} color={CustomTheme.primary} />
                  </View>
                  <View>
                    <Text style={styles.prefTitle}>Hide recent activity</Text>
                    <Text style={styles.prefSubtitle}>Only you can see history</Text>
                  </View>
                </View>
                <Switch value={hideRecentActivity} onValueChange={setHideRecentActivity} color={CustomTheme.primary} />
              </View>
              <View style={styles.innerDivider} />
              <View style={styles.preferenceRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.prefIconContainer}>
                    <MaterialCommunityIcons name="map-outline" size={20} color={CustomTheme.primary} />
                  </View>
                  <View>
                    <Text style={styles.prefTitle}>Disable map view</Text>
                    <Text style={styles.prefSubtitle}>Use list view primarily</Text>
                  </View>
                </View>
                <Switch value={disableMapView} onValueChange={setDisableMapView} color={CustomTheme.primary} />
              </View>
            </View>
          </View>

          {/* Account Actions */}
          <View style={{ marginBottom: 80 }}>
            <TouchableOpacity
              onPress={handleLogout}
              style={styles.logoutBtn as ViewStyle}
            >
              <MaterialCommunityIcons name="logout" size={22} color="#EF4444" />
              <Text style={styles.logoutText as TextStyle}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={isEditModalVisible}
        onClose={() => setIsEditModalVisible(false)}
        profile={profile || null}
      />

      <MyPlacesModal
        visible={isMyPlacesVisible}
        onClose={() => setIsMyPlacesVisible(false)}
        userId={user?.id}
        onPlaceSelect={handlePlaceSelect}
      />

      <PlaceDetailsModal
        visible={isDetailsVisible}
        onClose={() => setIsDetailsVisible(false)}
        place={selectedPlace}
        isPremium={false}
        onShowOnMap={(lat, lng) => {
          setIsDetailsVisible(false);
          setIsMyPlacesVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  center: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  editBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profileCard: {
    flex: 1,
    backgroundColor: '#070B14',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    marginTop: -80,
    paddingHorizontal: 24,
    paddingTop: 40,
    minHeight: 600,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    padding: 4,
    borderRadius: 38,
    backgroundColor: '#1E293B',
  },
  nameSection: {
    marginLeft: 24,
    flex: 1,
  },
  displayName: {
    color: 'white',
    fontSize: 30,
    fontWeight: '900',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationText: {
    color: '#64748B',
    marginLeft: 4,
    fontWeight: '500',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    padding: 6,
    borderRadius: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  activeTab: {
    backgroundColor: '#1E293B',
  },
  tabText: {
    marginLeft: 8,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: 'white',
  },
  inactiveTabText: {
    color: '#64748B',
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionBody: {
    color: '#94A3B8',
    lineHeight: 24,
    fontSize: 16,
  },
  vibeCard: {
    backgroundColor: 'rgba(19,164,236,0.1)',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(19,164,236,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  vibeIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vibeTitle: {
    color: '#F1F5F9',
    fontWeight: 'bold',
    fontSize: 18,
  },
  vibeSubtitle: {
    color: '#64748B',
    fontSize: 12,
  },
  contributionCard: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contributionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(19,164,236,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contributionTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  contributionSubtitle: {
    color: '#64748B',
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    width: '100%',
    marginBottom: 40,
  },
  preferenceLabel: {
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 3,
    fontWeight: '900',
    fontSize: 11,
    marginBottom: 24,
  },
  preferenceContainer: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  prefIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  prefTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  prefSubtitle: {
    color: '#64748B',
    fontSize: 12,
  },
  innerDivider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239,68,68,0.1)',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
  },
  logoutText: {
    color: '#EF4444',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 18,
  },
  emptyState: {
    backgroundColor: '#0F172A',
    padding: 40,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderStyle: 'dashed',
  },
  emptyText: {
    color: '#64748B',
    marginTop: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 16,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  placeImage: {
    width: 80,
    height: 80,
    borderRadius: 18,
  },
  placeName: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  placeCategory: {
    color: '#64748B',
    fontSize: 12,
    marginLeft: 4,
  },
  placeRating: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
});
