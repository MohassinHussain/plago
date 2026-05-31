import ContributionModal from '@/Modals/ContributionModal';
import MessagesModal from '@/Modals/MessagesModal';
import NotificationsModal from '@/Modals/NotificationsModal';
import AddPlaceButton from '@/components/home-screen/AddPlaceButton';
import Featured from '@/components/home-screen/Featured';
import GlobalSearch from '@/components/home-screen/GlobalSearch';
import Header from '@/components/home-screen/Header';
import NearYou from '@/components/home-screen/NearYou';
import QuickCategories from '@/components/home-screen/QuickCategories';
import { CustomTheme } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlaces } from '@/hooks/use-places';

export default function HomeScreen() {
  const [isNotifVisible, setIsNotifVisible] = useState(false);
  const [isMessagesVisible, setIsMessagesVisible] = useState(false);
  const [isAddPlaceVisible, setIsAddPlaceVisible] = useState(false);
  const { isFetching, refetch } = usePlaces();
  const isPremium = false;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        isPremium={isPremium}
        onOpenNotifications={() => setIsNotifVisible(true)}
        onOpenMessages={() => setIsMessagesVisible(true)}
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        keyboardShouldPersistTaps="handled"
        className='px-2'
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isFetching} 
            onRefresh={refetch} 
            tintColor="#13A4EC"
            colors={["#13A4EC"]}
          />
        }
      >
        <GlobalSearch />

        <Featured />

        <QuickCategories />

        <NearYou />

        {/* Community Updates Section */}
        <View className="px-4 mb-4">
          <Text variant="titleMedium" className="font-bold text-white uppercase tracking-[2px] opacity-70 mb-4">Community Insights</Text>
          <View className="bg-[#13A4EC10] p-6 rounded-[32px] border border-[#13A4EC20]">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 rounded-2xl bg-[#13A4EC20] items-center justify-center mr-4">
                <MaterialCommunityIcons name="lightbulb-on-outline" size={24} color="#13A4EC" />
              </View>
              <View>
                <Text className="text-white font-black text-lg">Pro Tip</Text>
                <Text className="text-[#94A3B8] text-xs">For maximum productivity</Text>
              </View>
            </View>
            <Text className="text-[#CBD5E1] text-sm leading-6">
              "Early mornings at the <Text className="text-[#13A4EC] font-bold">Central Library</Text> are the quietest. If you need deep focus, try the 3rd floor west wing."
            </Text>
          </View>
        </View>
      </ScrollView>

      <AddPlaceButton onPress={() => setIsAddPlaceVisible(true)} />

      <NotificationsModal
        visible={isNotifVisible}
        onClose={() => setIsNotifVisible(false)}
      />
      <MessagesModal
        visible={isMessagesVisible}
        onClose={() => setIsMessagesVisible(false)}
        isPremium={isPremium}
      />
      <ContributionModal
        visible={isAddPlaceVisible}
        onClose={() => setIsAddPlaceVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CustomTheme.background,
  },
  scrollContent: {
    paddingTop: 16,
    // paddingHorizontal: 4,
  },
});
