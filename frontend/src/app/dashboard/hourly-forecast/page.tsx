'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Thermometer, Droplets, Wind, Gauge } from 'lucide-react'
import { useAppSelector, useAppDispatch } from '@/store'
import { fetchHourlyForecast } from '@/store/slices/weather-slice'
import { HourlyForecast } from '@/components/weather/hourly-forecast'
import { HourlyChart } from '@/components/charts/hourly-chart'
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

export default function HourlyForecastPage() {
  const dispatch = useAppDispatch()
  const { hourly, loading, error, selectedLocation } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchHourlyForecast({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
  }, [dispatch, selectedLocation])

  if (error) {
    return <ErrorState message={error} onRetry={() => {
      dispatch(fetchHourlyForecast({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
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
          title="Hourly Forecast"
          description="48-hour detailed weather forecast hour by hour"
        />
      </motion.div>

      {loading && !hourly.length ? (
        <LoadingPage message="Loading hourly forecast..." />
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <HourlyForecast data={hourly} unit="metric" loading={loading} />
          </motion.div>

          {hourly.length > 0 && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <HourlyChart data={hourly} unit="metric" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl overflow-hidden"
              >
                <div className="p-4 border-b border-white/10">
                  <h3 className="text-lg font-semibold">Hourly Details</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Thermometer className="h-3 w-3" /> Temp
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Thermometer className="h-3 w-3" /> Feels Like
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3 w-3" /> Precip
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Wind className="h-3 w-3" /> Wind
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3 w-3" /> Humidity
                          </span>
                        </TableHead>
                        <TableHead>
                          <span className="flex items-center gap-1">
                            <Gauge className="h-3 w-3" /> Pressure
                          </span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hourly.map((hour) => {
                        const time = new Date(hour.dt * 1000).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                        return (
                          <TableRow key={hour.dt}>
                            <TableCell className="font-medium">{time}</TableCell>
                            <TableCell>{Math.round(hour.temperature)}°C</TableCell>
                            <TableCell>{Math.round(hour.feelsLike)}°C</TableCell>
                            <TableCell>{hour.precipitation}%</TableCell>
                            <TableCell>{Math.round(hour.windSpeed)} km/h</TableCell>
                            <TableCell>{hour.humidity}%</TableCell>
                            <TableCell>{hour.pressure} hPa</TableCell>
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
