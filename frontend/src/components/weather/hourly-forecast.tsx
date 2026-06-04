'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';

import { cn, formatTemperature } from '@/lib/utils';
import { WeatherIcon } from './weather-icon';
import type { HourlyForecast, WeatherUnit } from '@/types';

interface HourlyForecastProps {
  data?: HourlyForecast[] | null;
  unit: WeatherUnit;
  loading?: boolean;
}

function LoadingSkeleton() {
  return (
    <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="h-5 w-32 bg-white/10 rounded mb-4" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 w-24 h-32 bg-white/10 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function HourlyForecast({ data, unit, loading }: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (loading || !data) {
    return <LoadingSkeleton />;
  }

  const currentHour = new Date().getHours();

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 200;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Hourly Forecast</h3>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {data.map((hour, index) => {
          const hourDate = new Date(hour.dt * 1000);
          const hourValue = hourDate.getHours();
          const isCurrentHour = hourValue === currentHour;
          const isMorning = hourValue < 12;
          const displayTime = isMorning
            ? hourValue === 0
              ? '12 AM'
              : `${hourValue} AM`
            : hourValue === 12
              ? '12 PM'
              : `${hourValue - 12} PM`;

          return (
            <motion.div
              key={hour.dt}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={cn(
                'flex-shrink-0 w-24 snap-start rounded-xl p-3 flex flex-col items-center gap-2 transition-all duration-200',
                isCurrentHour
                  ? 'bg-gradient-to-b from-blue-500/20 to-purple-500/20 border border-blue-500/30 shadow-lg shadow-blue-500/10'
                  : 'bg-white/5 border border-white/10 hover:bg-white/10'
              )}
            >
              <span
                className={cn(
                  'text-xs font-medium',
                  isCurrentHour ? 'text-blue-400' : 'text-muted-foreground'
                )}
              >
                {isCurrentHour ? 'Now' : displayTime}
              </span>
              <WeatherIcon code={hour.code} size={28} />
              <span className="text-sm font-semibold">
                {formatTemperature(hour.temperature, unit)}
              </span>
              {hour.precipitation > 0 && (
                <div className="flex items-center gap-1 text-xs text-blue-400">
                  <Droplets className="h-3 w-3" />
                  <span>{Math.round(hour.precipitation)}%</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
