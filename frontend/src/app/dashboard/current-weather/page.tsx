'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import {
  Droplets,
  Wind,
  Gauge,
  Sun,
  Eye,
  Cloud,
  Sunrise,
  Sunset,
  Umbrella,
  Thermometer,
} from 'lucide-react'
import { useAppSelector, useAppDispatch } from '@/store'
import { fetchCurrentWeather, setSelectedLocation } from '@/store/slices/weather-slice'
import { CurrentWeatherCard } from '@/components/weather/current-weather-card'
import { WeatherRadarChart } from '@/components/charts/weather-radar-chart'
import { SearchCity } from '@/components/weather/search-city'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingPage } from '@/components/shared/loading'
import { ErrorState } from '@/components/shared/error-state'
import type { CityResult } from '@/types'

const WeatherMap = dynamic(
  () => import('@/components/maps/weather-map').then((m) => m.WeatherMap),
  { ssr: false }
)

const details = [
  { icon: Thermometer, label: 'Feels Like', key: 'feelsLike' as const, suffix: '°C' },
  { icon: Droplets, label: 'Humidity', key: 'humidity' as const, suffix: '%' },
  { icon: Wind, label: 'Wind Speed', key: 'windSpeed' as const, suffix: ' km/h' },
  { icon: Gauge, label: 'Pressure', key: 'pressure' as const, suffix: ' hPa' },
  { icon: Sun, label: 'UV Index', key: 'uvIndex' as const, suffix: '' },
  { icon: Eye, label: 'Visibility', key: 'visibility' as const, suffix: ' km' },
  { icon: Cloud, label: 'Cloud Cover', key: 'clouds' as const, suffix: '%' },
  { icon: Umbrella, label: 'Precipitation', key: 'precipitation' as const, suffix: '%' },
  { icon: Sunrise, label: 'Sunrise', key: 'sunrise' as const, suffix: '' },
  { icon: Sunset, label: 'Sunset', key: 'sunset' as const, suffix: '' },
]

export default function CurrentWeatherPage() {
  const dispatch = useAppDispatch()
  const { current, loading, error, selectedLocation } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchCurrentWeather({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
  }, [dispatch, selectedLocation])

  function handleCitySelect(city: CityResult) {
    dispatch(setSelectedLocation({ lat: city.latitude, lon: city.longitude, name: city.name }))
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => {
      dispatch(fetchCurrentWeather({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
    }} />
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title="Current Weather"
          description="Real-time weather conditions for your location"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-md"
      >
        <SearchCity onCitySelect={handleCitySelect} />
      </motion.div>

      {loading && !current ? (
        <LoadingPage message="Fetching current weather data..." />
      ) : (
        <>
          {current && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <CurrentWeatherCard data={current} unit="metric" />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {current && details.map((detail) => {
                const Icon = detail.icon
                let value: string | number = '--'
                if (detail.key === 'sunrise' || detail.key === 'sunset') {
                  const ts = current[detail.key]
                  value = new Date(ts * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                } else if (detail.key === 'visibility') {
                  value = `${(current.visibility / 1000).toFixed(1)} km`
                } else if (detail.key === 'feelsLike') {
                  value = `${Math.round(current.feelsLike)}${detail.suffix}`
                } else if (detail.key === 'windSpeed') {
                  value = `${Math.round(current.windSpeed)} km/h`
                } else {
                  value = `${current[detail.key]}${detail.suffix}`
                }

                return (
                  <Card key={detail.key} className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-4 w-4 text-blue-500" />
                        <span className="text-xs text-muted-foreground">{detail.label}</span>
                      </div>
                      <p className="text-lg font-bold">{value}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </motion.div>

          {current && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <WeatherRadarChart data={current} unit="metric" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <WeatherMap
                  center={[current.lat, current.lon]}
                  markers={[{
                    lat: current.lat,
                    lng: current.lon,
                    name: current.location,
                    temp: current.temperature,
                  }]}
                  zoom={10}
                />
              </motion.div>
            </>
          )}
        </>
      )}
    </div>
  )
}
