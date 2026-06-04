'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Droplets, Wind, Gauge, Sun } from 'lucide-react';

import { cn, formatTemperature } from '@/lib/utils';
import { WeatherIcon } from './weather-icon';
import { WeatherDetail } from './weather-detail';
import type { DailyForecast, WeatherUnit } from '@/types';

interface WeeklyForecastProps {
  data?: DailyForecast[] | null;
  unit: WeatherUnit;
  loading?: boolean;
}

function LoadingSkeleton() {
  return (
    <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="h-5 w-32 bg-white/10 rounded mb-4" />
      <div className="space-y-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-16 bg-white/10 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function getDayLabel(index: number, dt: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const date = new Date(dt * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function getDateLabel(dt: number): string {
  const date = new Date(dt * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function WeeklyForecast({ data, unit, loading }: WeeklyForecastProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (loading || !data) {
    return <LoadingSkeleton />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">7-Day Forecast</h3>

      <div className="space-y-2">
        {data.map((day, index) => {
          const isExpanded = expandedIndex === index;

          return (
            <div key={day.dt} className="rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 transition-all duration-200',
                  isExpanded
                    ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10'
                    : 'bg-white/5 hover:bg-white/10'
                )}
              >
                <div className="w-20 text-left">
                  <p className="text-sm font-medium">{getDayLabel(index, day.dt)}</p>
                  <p className="text-xs text-muted-foreground">{getDateLabel(day.dt)}</p>
                </div>

                <WeatherIcon code={day.code} size={32} />

                <div className="flex-1 text-center">
                  <span className="text-xs text-muted-foreground capitalize">
                    {day.description}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {day.precipitation > 0 && (
                    <div className="flex items-center gap-1 text-xs text-blue-400">
                      <Droplets className="h-3 w-3" />
                      <span>{Math.round(day.precipitation)}%</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm font-medium min-w-[80px] justify-end">
                  <span className="text-foreground">
                    {formatTemperature(day.temperature.max, unit)}
                  </span>
                  <span className="text-muted-foreground">
                    {formatTemperature(day.temperature.min, unit)}
                  </span>
                </div>

                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground transition-transform duration-200',
                    isExpanded && 'rotate-180'
                  )}
                />
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 pt-0">
                      <WeatherDetail
                        icon={Droplets}
                        label="Humidity"
                        value={`${day.humidity}%`}
                      />
                      <WeatherDetail
                        icon={Wind}
                        label="Wind"
                        value={`${Math.round(day.windSpeed)} ${unit === 'metric' ? 'km/h' : 'mph'}`}
                      />
                      <WeatherDetail
                        icon={Gauge}
                        label="Pressure"
                        value={`${day.pressure} hPa`}
                      />
                      <WeatherDetail
                        icon={Sun}
                        label="UV Index"
                        value={`${day.uvIndex}`}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
