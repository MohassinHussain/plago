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

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  async function signUpWithEmail() {
    if (!email || !password || !confirmPassword) {
      setError('Please fill in all details');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      setError('Registration successful! Please check your email.');
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  const isPasswordMatch = password.length > 0 && password === confirmPassword;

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
            className="items-center mb-10 relative"
          >
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute left-0 top-0 w-12 h-12 rounded-2xl bg-[#1E293B] items-center justify-center border border-[#13A4EC20]"
            >
              <MaterialCommunityIcons name="chevron-left" size={28} color="white" />
            </TouchableOpacity>

            <LinearGradient
              colors={['#1E293B', '#0F172A']}
              className="w-[90px] h-[90px] rounded-[28px] items-center justify-center mb-6 border border-[#13A4EC30] shadow-xl"
            >
              <MaterialCommunityIcons name="account-plus-outline" size={48} color={CustomTheme.primary} />
            </LinearGradient>
            <Text className="text-white text-3xl font-bold text-center">Join PlaGO</Text>
            <Text className="text-[#94A3B8] text-center mt-2 text-base">Find and share the quiet corners of the world</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200).duration(1000).springify()}
            className="gap-4"
          >
            {error && (
              <Animated.View
                entering={FadeInDown}
                layout={Layout.springify()}
                className={`flex-row items-center p-4 rounded-2xl gap-3 border ${error.includes('successful')
                  ? 'bg-blue-500/10 border-blue-500/20'
                  : 'bg-red-500/10 border-red-500/20'
                  }`}
              >
                <MaterialCommunityIcons
                  name={error.includes('successful') ? "check-circle-outline" : "alert-circle-outline"}
                  size={22}
                  color={error.includes('successful') ? CustomTheme.primary : "#EF4444"}
                />
                <Text className={`text-sm font-medium flex-1 ${error.includes('successful') ? 'text-[#13A4EC]' : 'text-red-500'
                  }`}>{error}</Text>
              </Animated.View>
            )}

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              outlineColor="#1E293B"
              activeOutlineColor={CustomTheme.primary}
              textColor="white"
              left={<TextInput.Icon icon="email-outline" color={CustomTheme.softGray} />}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={!showPassword}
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

            <View>
              <TextInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                secureTextEntry={!showPassword}
                outlineColor={isPasswordMatch ? CustomTheme.primary + '50' : "#1E293B"}
                activeOutlineColor={CustomTheme.primary}
                textColor="white"
                left={<TextInput.Icon icon="lock-check-outline" color={CustomTheme.softGray} />}
                right={
                  isPasswordMatch ? (
                    <TextInput.Icon icon="check-circle" color={CustomTheme.primary} />
                  ) : undefined
                }
              />
              {password.length > 0 && confirmPassword.length > 0 && !isPasswordMatch && (
                <Text className="text-red-500/70 text-xs mt-1 ml-1">Passwords don't match yet</Text>
              )}
            </View>

            <Button
              mode="contained"
              onPress={signUpWithEmail}
              loading={loading}
              disabled={loading}
              className="mt-6 rounded-2xl bg-[#13A4EC] shadow-lg shadow-blue-500/50"
              contentStyle={{ height: 58 }}
              labelStyle={{ fontSize: 18, fontWeight: 'bold', color: 'white' }}
            >
              Get Started
            </Button>

            <View className="flex-row justify-center mt-8 p-4">
              <Text className="text-[#94A3B8] text-base">Already a member? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text className="text-[#13A4EC] font-bold text-base">Sign In</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
