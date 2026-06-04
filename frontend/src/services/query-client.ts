import { QueryClient } from '@tanstack/react-query';
import { WEATHER_CACHE_TIME } from '@/lib/constants';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: WEATHER_CACHE_TIME,
      gcTime: WEATHER_CACHE_TIME * 2,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: 1,
    },
  },
});
