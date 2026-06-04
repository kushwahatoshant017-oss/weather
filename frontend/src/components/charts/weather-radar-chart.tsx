'use client';

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  type TooltipItem,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { motion } from 'framer-motion';

import type { CurrentWeather, WeatherUnit } from '@/types';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

interface WeatherRadarChartProps {
  data: CurrentWeather;
  unit: WeatherUnit;
}

export function WeatherRadarChart({ data, unit }: WeatherRadarChartProps) {
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';

  const getMaxForIndex = (index: number): number => {
    switch (index) {
      case 0:
        return unit === 'metric' ? 50 : 31;
      case 1:
        return 100;
      case 2:
        return 1100;
      case 3:
        return 11;
      case 4:
        return 10000;
      case 5:
        return 100;
      default:
        return 100;
    }
  };

  const getUnitForIndex = (index: number): string => {
    switch (index) {
      case 0:
        return unit === 'metric' ? ' km/h' : ' mph';
      case 1:
        return '%';
      case 2:
        return ' hPa';
      case 3:
        return '';
      case 4:
        return ' m';
      case 5:
        return '%';
      default:
        return '';
    }
  };

  const maxWindSpeed = unit === 'metric' ? 50 : 31;
  const windSpeed = Math.min(data.windSpeed, maxWindSpeed);

  const labels = ['Wind Speed', 'Humidity', 'Pressure', 'UV Index', 'Visibility', 'Clouds'];

  const values = [
    (windSpeed / maxWindSpeed) * 100,
    data.humidity,
    Math.min((data.pressure / 1100) * 100, 100),
    Math.min((data.uvIndex / 11) * 100, 100),
    Math.min((data.visibility / 10000) * 100, 100),
    data.clouds,
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">Weather Overview</h3>
      <div style={{ height: 300 }} className="flex items-center justify-center">
        <Radar
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                titleColor: isDark ? '#fff' : '#000',
                bodyColor: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)',
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                borderWidth: 1,
                padding: 10,
                cornerRadius: 8,
                callbacks: {
                  label: (context: TooltipItem<'radar'>) => {
                    const originalValue =
                      (context.parsed.r / 100) * getMaxForIndex(context.dataIndex);
                    return `${context.label}: ${Math.round(originalValue)}${getUnitForIndex(context.dataIndex)}`;
                  },
                },
              },
            },
            scales: {
              r: {
                min: 0,
                max: 100,
                grid: { color: gridColor },
                angleLines: { color: gridColor },
                pointLabels: {
                  color: textColor,
                  font: { size: 11 },
                },
                ticks: {
                  display: false,
                },
              },
            },
          }}
          data={{
            labels,
            datasets: [
              {
                data: values,
                backgroundColor: 'rgba(59, 130, 246, 0.15)',
                borderColor: 'rgba(59, 130, 246, 0.6)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(59, 130, 246, 0.8)',
                pointBorderColor: 'rgba(59, 130, 246, 1)',
                pointHoverBackgroundColor: 'rgba(59, 130, 246, 1)',
                pointHoverBorderColor: isDark ? '#1e293b' : '#fff',
                pointRadius: 4,
                pointHoverRadius: 6,
              },
            ],
          }}
        />
      </div>
    </motion.div>
  );
}
