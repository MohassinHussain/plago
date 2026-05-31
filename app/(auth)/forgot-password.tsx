import { CustomTheme } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const router = useRouter();

  async function resetPassword() {
    if (!email) {
      setError('Please enter your email');
      return;
    }

    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'soqplace://reset-password',
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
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
        >
          <View className="items-center mb-12 relative">
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute left-0 top-0 w-11 h-11 rounded-full bg-[#1E293B] items-center justify-center"
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>

            <View className="w-[100px] h-[100px] bg-[#0F172A] rounded-[30px] items-center justify-center mb-6 border border-[#1E293B]">
              <MaterialCommunityIcons name="lock-reset" size={60} color={CustomTheme.primary} />
            </View>
            <Text className="text-white text-3xl font-bold text-center">Reset Password</Text>
            <Text className="text-[#94A3B8] text-center mt-2">Enter your email to receive a reset link</Text>
          </View>

          <View className="gap-4">
            {error && (
              <View className="flex-row items-center bg-red-500/10 p-3 rounded-xl gap-2 border border-red-500/20">
                <MaterialCommunityIcons name="alert-circle" size={20} color="#EF4444" />
                <Text className="text-red-500 text-sm flex-1">{error}</Text>
              </View>
            )}

            {success ? (
              <View className="items-center p-6 bg-[#0F172A] rounded-3xl border border-[#1E293B]">
                <MaterialCommunityIcons name="check-circle" size={40} color={CustomTheme.primary} />
                <Text className="text-white text-xl font-bold mt-4">Check your email</Text>
                <Text className="text-[#94A3B8] text-center mt-2 mb-6">
                  We've sent a password reset link to {email}
                </Text>
                <Button
                  mode="outlined"
                  onPress={() => router.push('/(auth)/login')}
                  className="w-full border-[#13A4EC]"
                  textColor={CustomTheme.primary}
                >
                  Back to Login
                </Button>
              </View>
            ) : (
              <>
                <TextInput
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  outlineColor={CustomTheme.secondaryDark}
                  activeOutlineColor={CustomTheme.primary}
                  textColor="white"
                  left={<TextInput.Icon icon="email-outline" color={CustomTheme.softGray} />}
                />

                <Button
                  mode="contained"
                  onPress={resetPassword}
                  loading={loading}
                  disabled={loading}
                  className="mt-2 rounded-xl bg-[#13A4EC]"
                  contentStyle={{ height: 54 }}
                  labelStyle={{ fontSize: 16, fontWeight: 'bold', color: 'white' }}
                >
                  Send Reset Link
                </Button>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
