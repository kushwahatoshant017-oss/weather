'use client'

import { useEffect, useCallback } from 'react'
import { useAppSelector, useAppDispatch } from '@/store'
import {
  fetchCurrentWeather,
  fetchHourlyForecast,
  fetchDailyForecast,
  fetchAQI,
} from '@/store/slices/weather-slice'
import type { WeatherUnit } from '@/types'

interface UseWeatherParams {
  lat: number
  lon: number
  unit?: WeatherUnit
}

export function useWeather({ lat, lon, unit = 'metric' }: UseWeatherParams) {
  const dispatch = useAppDispatch()
  const { current, hourly, daily, aqi, loading, error } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchCurrentWeather({ lat, lon }))
    dispatch(fetchHourlyForecast({ lat, lon }))
    dispatch(fetchDailyForecast({ lat, lon }))
    dispatch(fetchAQI({ lat, lon }))
  }, [dispatch, lat, lon])

  const refetch = useCallback(() => {
    dispatch(fetchCurrentWeather({ lat, lon }))
    dispatch(fetchHourlyForecast({ lat, lon }))
    dispatch(fetchDailyForecast({ lat, lon }))
    dispatch(fetchAQI({ lat, lon }))
  }, [dispatch, lat, lon])

  return {
    currentWeather: current,
    hourlyForecast: hourly,
    dailyForecast: daily,
    aqi,
    isLoading: loading,
    error,
    refetch,
    unit,
  }
}
