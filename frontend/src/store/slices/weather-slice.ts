import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axiosInstance from '@/services/axios-instance';
import type {
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  AQIData,
  WeatherState,
} from '@/types';
import { DEFAULT_LOCATION } from '@/lib/constants';

const initialState: WeatherState = {
  current: null,
  hourly: [],
  daily: [],
  aqi: null,
  loading: false,
  error: null,
  selectedLocation: {
    lat: DEFAULT_LOCATION.lat,
    lon: DEFAULT_LOCATION.lon,
    name: DEFAULT_LOCATION.name,
  },
};

export const fetchCurrentWeather = createAsyncThunk(
  'weather/fetchCurrent',
  async (
    params: { lat: number; lon: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.get('/weather/current', {
        params: { lat: params.lat, lon: params.lon },
      });
      return response.data.data as CurrentWeather;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(
          axiosError.response?.data?.message || 'Failed to fetch current weather'
        );
      }
      return rejectWithValue('Failed to fetch current weather');
    }
  }
);

export const fetchHourlyForecast = createAsyncThunk(
  'weather/fetchHourly',
  async (
    params: { lat: number; lon: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.get('/weather/hourly', {
        params: { lat: params.lat, lon: params.lon },
      });
      return response.data.data as HourlyForecast[];
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(
          axiosError.response?.data?.message || 'Failed to fetch hourly forecast'
        );
      }
      return rejectWithValue('Failed to fetch hourly forecast');
    }
  }
);

export const fetchDailyForecast = createAsyncThunk(
  'weather/fetchDaily',
  async (
    params: { lat: number; lon: number; days?: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.get('/weather/daily', {
        params: { lat: params.lat, lon: params.lon, days: params.days || 7 },
      });
      return response.data.data as DailyForecast[];
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(
          axiosError.response?.data?.message || 'Failed to fetch daily forecast'
        );
      }
      return rejectWithValue('Failed to fetch daily forecast');
    }
  }
);

export const fetchAQI = createAsyncThunk(
  'weather/fetchAQI',
  async (
    params: { lat: number; lon: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.get('/aqi/current', {
        params: { lat: params.lat, lon: params.lon },
      });
      return response.data.data as AQIData;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        return rejectWithValue(
          axiosError.response?.data?.message || 'Failed to fetch air quality data'
        );
      }
      return rejectWithValue('Failed to fetch air quality data');
    }
  }
);

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setSelectedLocation(
      state,
      action: PayloadAction<{ lat: number; lon: number; name?: string }>
    ) {
      state.selectedLocation = action.payload;
    },
    clearWeather(state) {
      state.current = null;
      state.hourly = [];
      state.daily = [];
      state.aqi = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Current Weather
    builder.addCase(fetchCurrentWeather.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCurrentWeather.fulfilled, (state, action) => {
      state.loading = false;
      state.current = action.payload;
    });
    builder.addCase(fetchCurrentWeather.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || 'Failed to fetch current weather';
    });

    // Hourly Forecast
    builder.addCase(fetchHourlyForecast.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchHourlyForecast.fulfilled, (state, action) => {
      state.loading = false;
      state.hourly = action.payload;
    });
    builder.addCase(fetchHourlyForecast.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || 'Failed to fetch hourly forecast';
    });

    // Daily Forecast
    builder.addCase(fetchDailyForecast.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchDailyForecast.fulfilled, (state, action) => {
      state.loading = false;
      state.daily = action.payload;
    });
    builder.addCase(fetchDailyForecast.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || 'Failed to fetch daily forecast';
    });

    // AQI
    builder.addCase(fetchAQI.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAQI.fulfilled, (state, action) => {
      state.loading = false;
      state.aqi = action.payload;
    });
    builder.addCase(fetchAQI.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || 'Failed to fetch air quality data';
    });
  },
});

export const { setSelectedLocation, clearWeather } = weatherSlice.actions;

export default weatherSlice.reducer;
