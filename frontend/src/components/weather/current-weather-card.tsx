'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
  MapPin,
} from 'lucide-react';

import { cn, formatTemperature, getWindDirection, getTimeFromTimestamp, getUVIndexLabel } from '@/lib/utils';
import { WeatherIcon } from './weather-icon';
import { WeatherDetail } from './weather-detail';
import type { CurrentWeather, WeatherUnit } from '@/types';

interface CurrentWeatherCardProps {
  data?: CurrentWeather | null;
  unit: WeatherUnit;
  loading?: boolean;
}

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const increment = (value - display) / steps;
    let current = display;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {display}{suffix}
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="flex items-start justify-between mb-6">
        <div className="space-y-3">
          <div className="h-5 w-32 bg-white/10 rounded" />
          <div className="h-4 w-24 bg-white/10 rounded" />
        </div>
        <div className="h-16 w-16 bg-white/10 rounded-full" />
      </div>
      <div className="h-16 w-40 bg-white/10 rounded mb-4" />
      <div className="h-4 w-28 bg-white/10 rounded mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 bg-white/10 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function CurrentWeatherCard({ data, unit, loading }: CurrentWeatherCardProps) {
  if (loading || !data) {
    return <LoadingSkeleton />;
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const uvLabel = getUVIndexLabel(data.uvIndex);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-blue-400" />
              <h2 className="text-lg font-semibold">{data.location}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {dateStr} | {timeStr}
            </p>
          </div>
          <div className="flex flex-col items-center">
            <WeatherIcon code={data.code} size={64} />
            <p className="text-sm capitalize text-muted-foreground mt-1">
              {data.description}
            </p>
          </div>
        </div>

        <div className="flex items-end gap-2 mb-1">
          <span className="text-7xl font-bold tracking-tighter bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            <AnimatedNumber value={Math.round(data.temperature)} suffix="" />
          </span>
          <span className="text-2xl text-muted-foreground mb-2">
            {unit === 'metric' ? '°C' : '°F'}
          </span>
        </div>

        <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
          <span>
            Feels like {formatTemperature(data.feelsLike, unit)}
          </span>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <span>
            H: {formatTemperature(data.tempMax, unit)}
          </span>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <span>
            L: {formatTemperature(data.tempMin, unit)}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WeatherDetail
            icon={Droplets}
            label="Humidity"
            value={`${data.humidity}%`}
          />
          <WeatherDetail
            icon={Wind}
            label="Wind"
            value={`${Math.round(data.windSpeed)} ${unit === 'metric' ? 'km/h' : 'mph'}`}
            subValue={getWindDirection(data.windDeg)}
          />
          <WeatherDetail
            icon={Gauge}
            label="Pressure"
            value={`${data.pressure} hPa`}
          />
          <WeatherDetail
            icon={Sun}
            label="UV Index"
            value={`${data.uvIndex}`}
            subValue={uvLabel.label}
            className={uvLabel.color}
          />
          <WeatherDetail
            icon={Eye}
            label="Visibility"
            value={`${(data.visibility / 1000).toFixed(1)} km`}
          />
          <WeatherDetail
            icon={Cloud}
            label="Clouds"
            value={`${data.clouds}%`}
          />
          <WeatherDetail
            icon={Sunrise}
            label="Sunrise"
            value={getTimeFromTimestamp(data.sunrise)}
          />
          <WeatherDetail
            icon={Sunset}
            label="Sunset"
            value={getTimeFromTimestamp(data.sunset)}
          />
          {data.precipitation !== undefined && (
            <WeatherDetail
              icon={Umbrella}
              label="Precipitation"
              value={`${data.precipitation}%`}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
