import { supabase } from '@/lib/supabase';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface Place {
  id: string;
  name: string;
  description?: string;
  category: string;
  tags?: string[];
  latitude: number;
  longitude: number;
  address?: string;
  image_url?: string;
  user_id: string;
  created_at: string;
  status?: 'active' | 'pending_deletion';
  avg_rating?: number;
  review_count?: number;
}

export function usePlaces() {
  return useQuery({
    queryKey: ['places'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('places_with_ratings')
        .select('*')
        .or('status.eq.active,status.is.null')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching places:', error);
        return [];
      }
      return data as Place[];
    },
  });
}

export function useUserPlaces(userId: string | undefined) {
  return useQuery({
    queryKey: ['places', 'user', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('places')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching user places:', error);
        return [];
      }
      return data as Place[];
    },
  });
}

export function useAddPlace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newPlace: Partial<Place>) => {
      const { data, error } = await supabase
        .from('places')
        .insert(newPlace)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['places'] });
    },
  });
}

export function useRequestDeletion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ placeId, userId }: { placeId: string; userId: string }) => {
      const { error } = await supabase
        .from('places')
        .update({ status: 'pending_deletion' })
        .eq('id', placeId)
        .eq('user_id', userId);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['places'] });
      queryClient.invalidateQueries({ queryKey: ['places', 'user', variables.userId] });
    },
  });
}

export function useSavedPlaces(userId: string | undefined) {
  return useQuery({
    queryKey: ['saved_places', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('saved_places')
        .select('*, places(*)')
        .eq('user_id', userId);
      
      if (error) {
        console.error('Error fetching saved places:', error);
        return [];
      }
      return data.map(item => item.places) as Place[];
    },
  });
}

export function useIsPlaceSaved(placeId: string, userId: string | undefined) {
    return useQuery({
        queryKey: ['is_saved', placeId, userId],
        enabled: !!userId && !!placeId,
        queryFn: async () => {
            const { data, error } = await supabase
                .from('saved_places')
                .select('id')
                .eq('user_id', userId)
                .eq('place_id', placeId)
                .single();
            
            if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
                console.error('Error checking if place is saved:', error);
                return false;
            }
            return !!data;
        }
    });
}

export function useToggleSave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ placeId, userId, isSaved }: { placeId: string, userId: string, isSaved: boolean }) => {
      if (isSaved) {
        // Unsave
        const { error } = await supabase
          .from('saved_places')
          .delete()
          .eq('user_id', userId)
          .eq('place_id', placeId);
        if (error) throw error;
      } else {
        // Save
        const { error } = await supabase
          .from('saved_places')
          .insert({ user_id: userId, place_id: placeId });
        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['saved_places', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['is_saved', variables.placeId, variables.userId] });
    },
  });
}
