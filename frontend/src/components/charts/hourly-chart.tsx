'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  type TooltipItem,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

import type { HourlyForecast, WeatherUnit } from '@/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Filler);

interface HourlyChartProps {
  data: HourlyForecast[];
  unit: WeatherUnit;
}

export function HourlyChart({ data, unit }: HourlyChartProps) {
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const labels = data.map((h) => {
    const date = new Date(h.dt * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit' });
  });

  const temps = data.map((h) => h.temperature);
  const precip = data.map((h) => h.precipitation);

  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">Hourly Details</h3>
      <div style={{ height: 300, position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Bar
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
                    label: (context: TooltipItem<'bar'>) => {
                      if (context.datasetIndex === 0) return `Precip: ${context.parsed.y}%`;
                      return '';
                    },
                  },
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                  ticks: { color: textColor, maxTicksLimit: 12 },
                },
                y: {
                  position: 'right',
                  min: 0,
                  max: 100,
                  grid: { color: gridColor, drawBorder: false },
                  ticks: {
                    color: textColor,
                    callback: (tickValue: string | number) => `${tickValue}%`,
                  },
                  title: {
                    display: true,
                    text: 'Precipitation %',
                    color: textColor,
                  },
                },
              },
            }}
            data={{
              labels,
              datasets: [
                {
                  label: 'Precipitation',
                  data: precip,
                  backgroundColor: 'rgba(59, 130, 246, 0.3)',
                  borderColor: 'rgba(59, 130, 246, 0.5)',
                  borderWidth: 1,
                  borderRadius: 4,
                  order: 2,
                },
              ],
            }}
          />
        </div>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Line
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
                    label: (context: TooltipItem<'line'>) => {
                      if (context.datasetIndex === 0)
                        return `${context.parsed.y}°${unit === 'metric' ? 'C' : 'F'}`;
                      return '';
                    },
                  },
                },
              },
              scales: {
                x: { display: false },
                y: {
                  position: 'left',
                  grid: { display: false },
                  ticks: {
                    color: textColor,
                    callback: (tickValue: string | number) => `${tickValue}°`,
                  },
                  title: {
                    display: true,
                    text: `Temperature (°${unit === 'metric' ? 'C' : 'F'})`,
                    color: textColor,
                  },
                },
              },
              interaction: {
                intersect: false,
                mode: 'index',
              },
            }}
            data={{
              labels,
              datasets: [
                {
                  label: 'Temperature',
                  data: temps,
                  borderColor: 'rgba(239, 68, 68, 0.8)',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  fill: true,
                  tension: 0.4,
                  pointBackgroundColor: 'rgba(239, 68, 68, 1)',
                  pointBorderColor: 'transparent',
                  pointHoverBackgroundColor: 'rgba(239, 68, 68, 1)',
                  pointHoverBorderColor: isDark ? '#1e293b' : '#fff',
                  pointHoverBorderWidth: 2,
                  pointRadius: 2,
                  pointHoverRadius: 5,
                  borderWidth: 2,
                  order: 1,
                },
              ],
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
