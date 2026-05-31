import { supabase } from '@/lib/supabase';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface Review {
  id: string;
  place_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles?: {
    display_name: string;
    avatar_url: string;
  };
}

export function usePlaceReviews(placeId: string) {
  return useQuery({
    queryKey: ['reviews', placeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:user_id (
            display_name,
            avatar_url
          )
        `)
        .eq('place_id', placeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Review[];
    },
    enabled: !!placeId,
  });
}

export function useAddReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      placeId,
      userId,
      rating,
      comment,
    }: {
      placeId: string;
      userId: string;
      rating: number;
      comment: string;
    }) => {
      const { data, error } = await supabase
        .from('reviews')
        .insert([{ place_id: placeId, user_id: userId, rating, comment }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.placeId] });
      queryClient.invalidateQueries({ queryKey: ['places'] }); // Refresh average ratings on list screens
    },
  });
}

/**
 * Utility to calculate average rating and count from a list of reviews
 */
export function calculateRatingStats(reviews: Review[] = []) {
  if (reviews.length === 0) return { average: 0, count: 0 };
  
  const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
  return {
    average: parseFloat((sum / reviews.length).toFixed(1)),
    count: reviews.length,
  };
}
