import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const ExpoSecureStoreAdapter = {
  getItem: async (key: string) => {
    const value = await SecureStore.getItemAsync(key);
    if (value) return value;

    // Check for chunked data
    const chunks = [];
    let i = 0;
    while (true) {
      const chunkKey = `${key}.${i}`;
      const chunk = await SecureStore.getItemAsync(chunkKey);
      if (!chunk) break;
      chunks.push(chunk);
      i++;
    }

    if (chunks.length > 0) {
      return chunks.join('');
    }

    return null;
  },
  setItem: async (key: string, value: string) => {
    const CHUNK_SIZE = 2000; // Safe limit below 2048 bytes
    
    if (value.length > CHUNK_SIZE) {
      // Remove any existing single-value entry
      await SecureStore.deleteItemAsync(key);
      
      // Store in chunks
      let i = 0;
      for (let offset = 0; offset < value.length; offset += CHUNK_SIZE) {
        const chunk = value.slice(offset, offset + CHUNK_SIZE);
        await SecureStore.setItemAsync(`${key}.${i}`, chunk);
        i++;
      }
      
      // Clean up any old chunks beyond the current count
      while (true) {
        const nextChunkKey = `${key}.${i}`;
        const exists = await SecureStore.getItemAsync(nextChunkKey);
        if (!exists) break;
        await SecureStore.deleteItemAsync(nextChunkKey);
        i++;
      }
    } else {
      // Store normally
      await SecureStore.setItemAsync(key, value);
      
      // Clean up any old chunks
      let i = 0;
      while (true) {
        const chunkKey = `${key}.${i}`;
        const exists = await SecureStore.getItemAsync(chunkKey);
        if (!exists) break;
        await SecureStore.deleteItemAsync(chunkKey);
        i++;
      }
    }
  },
  removeItem: async (key: string) => {
    await SecureStore.deleteItemAsync(key);
    
    // Also clean up any chunks
    let i = 0;
    while (true) {
      const chunkKey = `${key}.${i}`;
      const exists = await SecureStore.getItemAsync(chunkKey);
      if (!exists) break;
      await SecureStore.deleteItemAsync(chunkKey);
      i++;
    }
  },
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
