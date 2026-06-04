'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Heart,
  MapPin,
  X,
  Plus,
  Sun,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  type LucideIcon,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { SearchCity } from '@/components/weather/search-city'
import type { CityResult } from '@/types'

interface FavoriteCity {
  id: string
  name: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  temperature: number
  condition: string
  high: number
  low: number
  icon: string
}

const mockFavorites: FavoriteCity[] = [
  {
    id: '1',
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    latitude: 40.7128,
    longitude: -74.006,
    temperature: 22,
    condition: 'Partly Cloudy',
    high: 25,
    low: 18,
    icon: 'CloudSun',
  },
  {
    id: '2',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    latitude: 35.6762,
    longitude: 139.6503,
    temperature: 18,
    condition: 'Light Rain',
    high: 21,
    low: 15,
    icon: 'CloudRain',
  },
  {
    id: '3',
    name: 'Paris',
    country: 'France',
    countryCode: 'FR',
    latitude: 48.8566,
    longitude: 2.3522,
    temperature: 20,
    condition: 'Sunny',
    high: 23,
    low: 17,
    icon: 'Sun',
  },
  {
    id: '4',
    name: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    latitude: -33.8688,
    longitude: 151.2093,
    temperature: 26,
    condition: 'Sunny',
    high: 30,
    low: 22,
    icon: 'Sun',
  },
]

const iconMap: Record<string, LucideIcon> = {
  Sun,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
}

function getWeatherIcon(icon: string): LucideIcon {
  return iconMap[icon] || CloudSun
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteCity[]>(mockFavorites)
  const [addSheetOpen, setAddSheetOpen] = useState(false)

  function handleRemove(id: string) {
    setFavorites((prev) => prev.filter((city) => city.id !== id))
  }

  function handleAddCity(city: CityResult) {
    const newCity: FavoriteCity = {
      id: city.id,
      name: city.name,
      country: city.country,
      countryCode: city.countryCode,
      latitude: city.latitude,
      longitude: city.longitude,
      temperature: Math.round(Math.random() * 20 + 10),
      condition: 'Clear',
      high: Math.round(Math.random() * 10 + 20),
      low: Math.round(Math.random() * 10 + 10),
      icon: 'Sun',
    }
    setFavorites((prev) => [...prev, newCity])
    setAddSheetOpen(false)
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title="Favorite Cities"
          description="Quick access to weather for your favorite locations"
        >
          <Button
            onClick={() => setAddSheetOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add City
          </Button>
        </PageHeader>
      </motion.div>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite cities yet"
          description="Add cities to quickly access their weather information."
          actionLabel="Add a City"
          onAction={() => setAddSheetOpen(true)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((city) => {
            const WeatherIcon = getWeatherIcon(city.icon)
            return (
              <motion.div
                key={city.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                layout
                className="group relative overflow-hidden rounded-xl bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 p-5 hover:border-blue-500/30 transition-all duration-300"
              >
                <button
                  onClick={() => handleRemove(city.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 hover:border-red-500/30"
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-red-400" />
                </button>

                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-blue-500" />
                      <h3 className="font-semibold">{city.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 ml-5">
                      {city.country}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-3xl font-bold">{city.temperature}°</span>
                    <p className="text-xs text-muted-foreground mt-0.5">{city.condition}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                    <WeatherIcon className="h-6 w-6 text-yellow-500" />
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
                  <span className="text-red-500 font-medium">H: {city.high}°</span>
                  <span className="text-blue-500 font-medium">L: {city.low}°</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <Sheet open={addSheetOpen} onOpenChange={setAddSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md bg-background/95 backdrop-blur-xl border-l border-white/20">
          <SheetHeader>
            <SheetTitle>Add a City</SheetTitle>
            <SheetDescription>
              Search for a city to add to your favorites
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <SearchCity onCitySelect={handleAddCity} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
