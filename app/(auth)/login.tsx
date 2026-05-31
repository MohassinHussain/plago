import { CustomTheme } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  async function signInWithEmail() {
    if (!email || !password) {
      setError('Please enter both email and password');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            entering={FadeInUp.duration(1000).springify()}
            className="items-center mb-12"
          >
            <LinearGradient
              colors={['#1E293B', '#0F172A']}
              className="w-[100px] h-[100px] rounded-[30px] items-center justify-center mb-6 border border-[#13A4EC30] shadow-xl"
            >
              <MaterialCommunityIcons name="shield-lock" size={54} color={CustomTheme.primary} />
            </LinearGradient>
            <Text className="text-white text-4xl font-bold text-center tracking-tight">PlaGO</Text>
            <Text className="text-[#94A3B8] text-center mt-2 text-base">Your gateway to peaceful moments</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200).duration(1000).springify()}
            className="gap-5"
          >
            {error && (
              <Animated.View
                entering={FadeInDown}
                layout={Layout.springify()}
                className="flex-row items-center bg-red-500/10 p-4 rounded-2xl gap-3 border border-red-500/20"
              >
                <MaterialCommunityIcons name="alert-octagon" size={22} color="#EF4444" />
                <Text className="text-red-500 text-sm font-medium flex-1">{error}</Text>
              </Animated.View>
            )}

            <View>
              <TextInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                // className="bg-[#0F172A]"
                outlineColor="#1E293B"
                activeOutlineColor={CustomTheme.primary}
                textColor="white"
                left={<TextInput.Icon icon="email-outline" color={CustomTheme.softGray} />}
              />
            </View>

            <View>
              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry={!showPassword}
                // className="bg-[#0F172A]"
                outlineColor="#1E293B"
                activeOutlineColor={CustomTheme.primary}
                textColor="white"
                left={<TextInput.Icon icon="lock-outline" color={CustomTheme.softGray} />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off" : "eye"}
                    color={CustomTheme.softGray}
                    onPress={() => {
                      setShowPassword(!showPassword);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  />
                }
              />
              <TouchableOpacity
                onPress={() => router.push('/(auth)/forgot-password')}
                className="mt-3 self-end"
              >
                <Text className="text-[#13A4EC] text-sm font-semibold">Reset Password?</Text>
              </TouchableOpacity>
            </View>

            <View className="mt-4">
              <Button
                mode="contained"
                onPress={signInWithEmail}
                loading={loading}
                disabled={loading}
                className="rounded-2xl bg-[#13A4EC] shadow-lg shadow-blue-500/50"
                contentStyle={{ height: 58 }}
                labelStyle={{ fontSize: 18, fontWeight: 'bold', color: 'white' }}
              >
                {loading ? '' : 'Sign In'}
              </Button>
            </View>

            <View className="flex-row justify-center mt-8 p-4">
              <Text className="text-[#94A3B8] text-base">New here? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                <Text className="text-[#13A4EC] font-bold text-base">Create Account</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
