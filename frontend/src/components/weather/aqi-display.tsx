'use client';

import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import type { AQIData } from '@/types';

interface AQIDisplayProps {
  data?: AQIData | null;
  loading?: boolean;
}

interface PollutantInfo {
  key: keyof AQIData;
  label: string;
  unit: string;
}

const pollutants: PollutantInfo[] = [
  { key: 'pm25', label: 'PM2.5', unit: 'µg/m³' },
  { key: 'pm10', label: 'PM10', unit: 'µg/m³' },
  { key: 'o3', label: 'O₃', unit: 'µg/m³' },
  { key: 'no2', label: 'NO₂', unit: 'µg/m³' },
  { key: 'so2', label: 'SO₂', unit: 'µg/m³' },
  { key: 'co', label: 'CO', unit: 'µg/m³' },
];

function getAQIColor(aqi: number): string {
  if (aqi <= 50) return 'bg-green-500';
  if (aqi <= 100) return 'bg-yellow-500';
  if (aqi <= 150) return 'bg-orange-500';
  if (aqi <= 200) return 'bg-red-500';
  if (aqi <= 300) return 'bg-purple-600';
  return 'bg-rose-900';
}

function getAQIBgClass(aqi: number): string {
  if (aqi <= 50) return 'bg-green-500/20 border-green-500/30 text-green-400';
  if (aqi <= 100) return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400';
  if (aqi <= 150) return 'bg-orange-500/20 border-orange-500/30 text-orange-400';
  if (aqi <= 200) return 'bg-red-500/20 border-red-500/30 text-red-400';
  if (aqi <= 300) return 'bg-purple-600/20 border-purple-600/30 text-purple-400';
  return 'bg-rose-900/20 border-rose-900/30 text-rose-400';
}

function getAQILabel(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

function getAQIDescription(aqi: number): string {
  if (aqi <= 50) return 'Air quality is satisfactory, and air pollution poses little or no risk.';
  if (aqi <= 100) return 'Air quality is acceptable. However, there may be a risk for some people.';
  if (aqi <= 150) return 'Members of sensitive groups may experience health effects.';
  if (aqi <= 200) return 'Everyone may begin to experience health effects.';
  if (aqi <= 300) return 'Health alert: everyone may experience more serious health effects.';
  return 'Health warning of emergency conditions.';
}

function getPollutantRating(value: number, key: string): string {
  switch (key) {
    case 'pm25':
      if (value <= 12) return 'bg-green-500';
      if (value <= 35.4) return 'bg-yellow-500';
      if (value <= 55.4) return 'bg-orange-500';
      if (value <= 150.4) return 'bg-red-500';
      if (value <= 250.4) return 'bg-purple-600';
      return 'bg-rose-900';
    case 'pm10':
      if (value <= 54) return 'bg-green-500';
      if (value <= 154) return 'bg-yellow-500';
      if (value <= 254) return 'bg-orange-500';
      if (value <= 354) return 'bg-red-500';
      if (value <= 424) return 'bg-purple-600';
      return 'bg-rose-900';
    default:
      if (value <= 50) return 'bg-green-500';
      if (value <= 100) return 'bg-yellow-500';
      if (value <= 150) return 'bg-orange-500';
      if (value <= 200) return 'bg-red-500';
      if (value <= 300) return 'bg-purple-600';
      return 'bg-rose-900';
  }
}

function LoadingSkeleton() {
  return (
    <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="h-5 w-24 bg-white/10 rounded mb-6" />
      <div className="flex flex-col items-center mb-6">
        <div className="h-20 w-20 bg-white/10 rounded-full mb-2" />
        <div className="h-4 w-32 bg-white/10 rounded" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 bg-white/10 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function AQIDisplay({ data, loading }: AQIDisplayProps) {
  if (loading || !data) {
    return <LoadingSkeleton />;
  }

  const aqiValue = data.aqi;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">Air Quality Index</h3>

      <div className="flex flex-col items-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className={cn(
            'w-24 h-24 rounded-full flex items-center justify-center border-2 mb-3',
            getAQIBgClass(aqiValue)
          )}
        >
          <span className="text-3xl font-bold">{aqiValue}</span>
        </motion.div>
        <p className="text-lg font-semibold">{getAQILabel(aqiValue)}</p>
        <p className="text-sm text-muted-foreground text-center max-w-xs mt-1">
          {getAQIDescription(aqiValue)}
        </p>
      </div>

      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min((aqiValue / 500) * 100, 100)}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={cn('h-full rounded-full', getAQIColor(aqiValue))}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {pollutants.map((pollutant) => {
          const value = data[pollutant.key] as number;
          return (
            <div
              key={pollutant.key}
              className="bg-white/5 border border-white/10 rounded-xl p-3"
            >
              <p className="text-xs text-muted-foreground mb-1">{pollutant.label}</p>
              <p className="text-lg font-semibold">
                {value.toFixed(1)}
                <span className="text-xs text-muted-foreground ml-1">
                  {pollutant.unit}
                </span>
              </p>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div
                  className={cn('h-full rounded-full', getPollutantRating(value, pollutant.key))}
                  style={{ width: `${Math.min((value / 500) * 100, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
