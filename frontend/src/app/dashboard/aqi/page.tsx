'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { Wind, AlertTriangle, Info } from 'lucide-react'
import { useAppSelector, useAppDispatch } from '@/store'
import { fetchAQI } from '@/store/slices/weather-slice'
import { AQIDisplay } from '@/components/weather/aqi-display'
import { AQIChart } from '@/components/charts/aqi-chart'
import { PageHeader } from '@/components/shared/page-header'
import { LoadingPage } from '@/components/shared/loading'
import { ErrorState } from '@/components/shared/error-state'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const WeatherMap = dynamic(
  () => import('@/components/maps/weather-map').then((m) => m.WeatherMap),
  { ssr: false }
)

const pollutantInfo = [
  { key: 'pm25', label: 'PM2.5', name: 'Fine Particulate Matter', source: 'Vehicle emissions, industrial processes, wildfires', health: 'Can penetrate deep into lungs and enter bloodstream' },
  { key: 'pm10', label: 'PM10', name: 'Coarse Particulate Matter', source: 'Dust, pollen, mold, construction', health: 'Can irritate eyes, nose, and throat' },
  { key: 'o3', label: 'O₃', name: 'Ozone', source: 'Chemical reactions between NOx and VOCs', health: 'Can cause breathing problems and aggravate asthma' },
  { key: 'no2', label: 'NO₂', name: 'Nitrogen Dioxide', source: 'Vehicle emissions, power plants', health: 'Can irritate airways and worsen respiratory diseases' },
  { key: 'so2', label: 'SO₂', name: 'Sulfur Dioxide', source: 'Industrial processes, burning fossil fuels', health: 'Can cause respiratory irritation and breathing difficulty' },
  { key: 'co', label: 'CO', name: 'Carbon Monoxide', source: 'Incomplete combustion of fuels', health: 'Can reduce oxygen delivery to body organs' },
]

function getHealthRecommendation(aqi: number): { title: string; tips: string[]; color: string } {
  if (aqi <= 50) {
    return {
      title: 'Air quality is good',
      color: 'text-green-500',
      tips: [
        'Enjoy outdoor activities',
        'No health restrictions',
        'Ventilate your home',
      ],
    }
  }
  if (aqi <= 100) {
    return {
      title: 'Air quality is moderate',
      color: 'text-yellow-500',
      tips: [
        'Unusually sensitive people should reduce prolonged outdoor exertion',
        'Keep windows closed during peak traffic hours',
        'Consider air purifiers if you have respiratory conditions',
      ],
    }
  }
  if (aqi <= 150) {
    return {
      title: 'Unhealthy for sensitive groups',
      color: 'text-orange-500',
      tips: [
        'People with respiratory or heart conditions should limit outdoor activity',
        'Children and elderly should avoid prolonged exertion',
        'Use N95 masks when outdoors',
        'Keep windows closed',
      ],
    }
  }
  if (aqi <= 200) {
    return {
      title: 'Unhealthy',
      color: 'text-red-500',
      tips: [
        'Everyone should limit prolonged outdoor exertion',
        'Avoid outdoor activities',
        'Use air purifiers indoors',
        'Wear N95 masks if you must go outside',
      ],
    }
  }
  return {
    title: 'Very unhealthy or hazardous',
    color: 'text-purple-500',
    tips: [
      'Avoid all outdoor activities',
      'Stay indoors with windows and doors closed',
      'Use high-quality air purifiers',
      'Wear N95 masks at all times when outside',
      'Follow local authority guidance',
    ],
  }
}

export default function AQIPage() {
  const dispatch = useAppDispatch()
  const { aqi, loading, error, selectedLocation } = useAppSelector((state) => state.weather)

  useEffect(() => {
    dispatch(fetchAQI({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
  }, [dispatch, selectedLocation])

  if (error) {
    return <ErrorState message={error} onRetry={() => {
      dispatch(fetchAQI({ lat: selectedLocation.lat, lon: selectedLocation.lon }))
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
          title="Air Quality Index"
          description="Real-time air quality monitoring and pollutant analysis"
        />
      </motion.div>

      {loading && !aqi ? (
        <LoadingPage message="Fetching air quality data..." />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <AQIDisplay data={aqi} loading={loading} />
            </motion.div>
            {aqi && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <AQIChart data={aqi} />
              </motion.div>
            )}
          </div>

          {aqi && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Info className="h-5 w-5 text-blue-500" />
                      <CardTitle className="text-lg">Health Recommendations</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={`h-5 w-5 ${getHealthRecommendation(aqi.aqi).color}`} />
                        <span className={`font-semibold ${getHealthRecommendation(aqi.aqi).color}`}>
                          {getHealthRecommendation(aqi.aqi).title}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {getHealthRecommendation(aqi.aqi).tips.map((tip) => (
                          <li key={tip} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl overflow-hidden"
              >
                <div className="p-4 border-b border-white/10">
                  <h3 className="text-lg font-semibold">Pollutant Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pollutant</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead className="hidden md:table-cell">Sources</TableHead>
                        <TableHead className="hidden lg:table-cell">Health Effects</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pollutantInfo.map((p) => {
                        const value = aqi[p.key as keyof typeof aqi] as number
                        return (
                          <TableRow key={p.key}>
                            <TableCell>
                              <Badge variant="outline" className="font-mono">{p.label}</Badge>
                            </TableCell>
                            <TableCell className="text-sm">{p.name}</TableCell>
                            <TableCell className="font-medium">{value.toFixed(1)} µg/m³</TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-xs truncate">{p.source}</TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-xs truncate">{p.health}</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <WeatherMap
                  center={[selectedLocation.lat, selectedLocation.lon]}
                  markers={[{
                    lat: selectedLocation.lat,
                    lng: selectedLocation.lon,
                    name: selectedLocation.name || 'Current Location',
                    temp: 0,
                  }]}
                  zoom={8}
                />
              </motion.div>
            </>
          )}
        </>
      )}
    </div>
  )
}
