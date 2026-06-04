'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  type TooltipItem,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';

import type { DailyForecast, WeatherUnit } from '@/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip);

interface WeeklyChartProps {
  data: DailyForecast[];
  unit: WeatherUnit;
}

export function WeeklyChart({ data, unit }: WeeklyChartProps) {
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const labels = data.map((d, i) => {
    if (i === 0) return 'Today';
    if (i === 1) return 'Tomorrow';
    const date = new Date(d.dt * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  });

  const highs = data.map((d) => d.temperature.max);
  const lows = data.map((d) => d.temperature.min);

  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">Weekly Temperature Range</h3>
      <div style={{ height: 250 }}>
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
                    const datasetLabel = context.dataset.label || '';
                    return `${datasetLabel}: ${context.parsed.y}°${unit === 'metric' ? 'C' : 'F'}`;
                  },
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: textColor },
              },
              y: {
                grid: { color: gridColor, drawBorder: false },
                ticks: {
                  color: textColor,
                  callback: (tickValue: string | number) => `${tickValue}°`,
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
                label: 'High',
                data: highs,
                backgroundColor: 'rgba(239, 68, 68, 0.6)',
                borderColor: 'rgba(239, 68, 68, 0.8)',
                borderWidth: 1,
                borderRadius: 4,
                barPercentage: 0.4,
              },
              {
                label: 'Low',
                data: lows,
                backgroundColor: 'rgba(59, 130, 246, 0.6)',
                borderColor: 'rgba(59, 130, 246, 0.8)',
                borderWidth: 1,
                borderRadius: 4,
                barPercentage: 0.4,
              },
            ],
          }}
        />
      </div>
    </motion.div>
  );
}
