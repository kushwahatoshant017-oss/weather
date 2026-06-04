'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarDays,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Sun,
  Sunrise,
  Sunset,
  Cloud,
} from 'lucide-react'
import { useAppSelector, useAppDispatch } from '@/store'
import { fetchDailyForecast } from '@/store/slices/weather-slice'
import { WeeklyForecast } from '@/components/weather/weekly-forecast'
import { WeeklyChart } from '@/components/charts/weekly-chart'
import { PageHeader } from '@/components/shared/page-header'
import { LoadingPage } from '@/components/shared/loading'
import { ErrorState } from '@/components/shared/error-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function WeeklyForecastPage() {
  const dispatch = useAppDispatch()
  const { daily, loading, error, selectedLocation } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchDailyForecast({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
  }, [dispatch, selectedLocation])

  if (error) {
    return <ErrorState message={error} onRetry={() => {
      dispatch(fetchDailyForecast({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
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
          title="Weekly Forecast"
          description="7-day weather forecast with detailed daily breakdowns"
        />
      </motion.div>

      {loading && !daily.length ? (
        <LoadingPage message="Loading weekly forecast..." />
      ) : (
        <>
          {daily.length > 0 && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <WeeklyForecast data={daily} unit="metric" loading={loading} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <WeeklyChart data={daily} unit="metric" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl overflow-hidden"
              >
                <div className="p-4 border-b border-white/10">
                  <h3 className="text-lg font-semibold">Day by Day Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Thermometer className="h-3 w-3" /> High
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Thermometer className="h-3 w-3" /> Low
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3 w-3" /> Precip
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3 w-3" /> Humidity
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Wind className="h-3 w-3" /> Wind
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Gauge className="h-3 w-3" /> Pressure
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Sun className="h-3 w-3" /> UV
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Sunrise className="h-3 w-3" /> Sunrise
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Sunset className="h-3 w-3" /> Sunset
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Cloud className="h-3 w-3" /> Clouds
                          </span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {daily.map((day, index) => {
                        const date = new Date(day.dt * 1000)
                        const dayName = index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'long' })
                        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        return (
                          <TableRow key={day.dt}>
                            <TableCell className="font-medium">{dayName}</TableCell>
                            <TableCell className="text-muted-foreground">{dateStr}</TableCell>
                            <TableCell className="text-red-500 font-medium">{Math.round(day.temperature.max)}°C</TableCell>
                            <TableCell className="text-blue-500 font-medium">{Math.round(day.temperature.min)}°C</TableCell>
                            <TableCell>{day.precipitation}%</TableCell>
                            <TableCell>{day.humidity}%</TableCell>
                            <TableCell>{Math.round(day.windSpeed)} km/h</TableCell>
                            <TableCell>{day.pressure} hPa</TableCell>
                            <TableCell>{day.uvIndex}</TableCell>
                            <TableCell>{new Date(day.sunrise * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</TableCell>
                            <TableCell>{new Date(day.sunset * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</TableCell>
                            <TableCell>{day.clouds}%</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </motion.div>
            </>
          )}
        </>
      )}
    </div>
  )
}
