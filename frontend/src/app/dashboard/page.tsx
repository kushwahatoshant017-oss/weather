'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  MapPin,
  Bell,
  AlertTriangle,
  Heart,
} from 'lucide-react'
import Link from 'next/link'
import { useAppSelector, useAppDispatch } from '@/store'
import { fetchCurrentWeather, fetchHourlyForecast } from '@/store/slices/weather-slice'
import { StatCard } from '@/components/shared/stat-card'
import { CurrentWeatherCard } from '@/components/weather/current-weather-card'
import { TemperatureChart } from '@/components/charts/temperature-chart'
import { LoadingPage } from '@/components/shared/loading'
import { ErrorState } from '@/components/shared/error-state'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const mockAlerts = [
  {
    id: '1',
    severity: 'severe' as const,
    title: 'Thunderstorm Warning',
    message: 'Severe thunderstorm expected in your area. Seek shelter immediately.',
    time: '2 hours ago',
    location: 'London, GB',
  },
  {
    id: '2',
    severity: 'moderate' as const,
    title: 'Heat Advisory',
    message: 'Temperatures expected to reach 35°C. Stay hydrated and avoid prolonged sun exposure.',
    time: '5 hours ago',
    location: 'London, GB',
  },
  {
    id: '3',
    severity: 'minor' as const,
    title: 'Fog Advisory',
    message: 'Reduced visibility due to fog in the early morning hours.',
    time: '1 day ago',
    location: 'London, GB',
  },
]

const favoriteCities = [
  { name: 'New York', temp: 22, icon: 'CloudSun', country: 'US' },
  { name: 'Tokyo', temp: 18, icon: 'CloudRain', country: 'JP' },
  { name: 'Paris', temp: 20, icon: 'Sun', country: 'FR' },
  { name: 'Sydney', temp: 26, icon: 'Sun', country: 'AU' },
]

const severityColors: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-500 border-red-500/30',
  severe: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
  moderate: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  minor: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
}

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { current, hourly, loading, error } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchCurrentWeather({ lat: 51.5074, lon: -0.1278 }))
    dispatch(fetchHourlyForecast({ lat: 51.5074, lon: -0.1278 }))
  }, [dispatch])

  if (loading && !current) {
    return <LoadingPage message="Loading your weather data..." />
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => {
      dispatch(fetchCurrentWeather({ lat: 51.5074, lon: -0.1278 }))
    }} />
  }

  const temperatureData = hourly?.slice(0, 24).map((h) => h.temperature) || []
  const hourLabels = hourly?.slice(0, 24).map((h) => {
    const date = new Date(h.dt * 1000)
    return date.toLocaleTimeString('en-US', { hour: '2-digit' })
  }) || []

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back{user ? `, ${user.firstName || 'User'}` : ''}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here&apos;s your weather summary for today
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Thermometer}
          label="Current Temperature"
          value={current ? `${Math.round(current.temperature)}°C` : '--'}
          trend={{ direction: 'up', value: '2°' }}
        />
        <StatCard
          icon={Droplets}
          label="Humidity"
          value={current ? `${current.humidity}%` : '--'}
          trend={{ direction: 'down', value: '5%' }}
        />
        <StatCard
          icon={Wind}
          label="Wind Speed"
          value={current ? `${Math.round(current.windSpeed)} km/h` : '--'}
          trend={{ direction: 'up', value: '3 km/h' }}
        />
        <StatCard
          icon={Sun}
          label="UV Index"
          value={current ? `${current.uvIndex}` : '--'}
          description={current ? 'Moderate' : ''}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CurrentWeatherCard data={current} unit="metric" loading={loading} />
        <TemperatureChart
          labels={hourLabels}
          data={temperatureData}
          title="24-Hour Temperature"
          unit="metric"
          height={300}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-500" />
              Recent Alerts
            </CardTitle>
            <Link href="/dashboard/alerts">
              <Badge variant="outline" className="cursor-pointer hover:bg-white/10">
                View all
              </Badge>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3"
              >
                <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{alert.title}</span>
                    <Badge className={`text-[10px] px-1.5 py-0 ${severityColors[alert.severity]}`}>
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{alert.location}</span>
                    <span>·</span>
                    <span>{alert.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              Favorite Cities
            </CardTitle>
            <Link href="/dashboard/favorites">
              <Badge variant="outline" className="cursor-pointer hover:bg-white/10">
                Manage
              </Badge>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {favoriteCities.map((city) => (
                <div
                  key={city.name}
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                    <Sun className="h-5 w-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{city.name}</p>
                    <p className="text-xs text-muted-foreground">{city.country}</p>
                  </div>
                  <span className="ml-auto text-lg font-bold">{city.temp}°</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
