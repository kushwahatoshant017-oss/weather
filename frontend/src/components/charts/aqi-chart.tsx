'use client';

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { motion } from 'framer-motion';

import type { AQIData } from '@/types';

ChartJS.register(ArcElement, Tooltip);

interface AQIChartProps {
  data: AQIData;
}

const pollutantColors = {
  pm25: { bg: 'rgba(59, 130, 246, 0.7)', border: 'rgba(59, 130, 246, 1)' },
  pm10: { bg: 'rgba(239, 68, 68, 0.7)', border: 'rgba(239, 68, 68, 1)' },
  o3: { bg: 'rgba(168, 85, 247, 0.7)', border: 'rgba(168, 85, 247, 1)' },
  no2: { bg: 'rgba(234, 179, 8, 0.7)', border: 'rgba(234, 179, 8, 1)' },
  so2: { bg: 'rgba(34, 197, 94, 0.7)', border: 'rgba(34, 197, 94, 1)' },
  co: { bg: 'rgba(249, 115, 22, 0.7)', border: 'rgba(249, 115, 22, 1)' },
};

function getAQIBarColor(aqi: number): string {
  if (aqi <= 50) return 'bg-green-500';
  if (aqi <= 100) return 'bg-yellow-500';
  if (aqi <= 150) return 'bg-orange-500';
  if (aqi <= 200) return 'bg-red-500';
  if (aqi <= 300) return 'bg-purple-600';
  return 'bg-rose-900';
}

function getAQIBarWidth(aqi: number): string {
  return `${Math.min((aqi / 500) * 100, 100)}%`;
}

export function AQIChart({ data }: AQIChartProps) {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark');

  const labels = ['PM2.5', 'PM10', 'O₃', 'NO₂', 'SO₂', 'CO'];
  const values = [data.pm25, data.pm10, data.o3, data.no2, data.so2, data.co];

  const bgColors = Object.values(pollutantColors).map((c) => c.bg);
  const borderColors = Object.values(pollutantColors).map((c) => c.border);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold mb-4">AQI Breakdown</h3>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="w-48 h-48 flex-shrink-0">
          <Doughnut
            options={{
              responsive: true,
              maintainAspectRatio: true,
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
                },
                cutout: '65%',
              },
            }}
            data={{
              labels,
              datasets: [
                {
                  data: values,
                  backgroundColor: bgColors,
                  borderColor: borderColors,
                  borderWidth: 2,
                },
              ],
            }}
          />
        </div>

        <div className="flex-1 w-full">
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">AQI Level</span>
              <span className="font-semibold">{data.aqi}</span>
            </div>
            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: getAQIBarWidth(data.aqi) }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className={`h-full rounded-full ${getAQIBarColor(data.aqi)}`}
              />
            </div>
          </div>

          <div className="space-y-2">
            {labels.map((label, index) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: borderColors[index] }}
                />
                <span className="text-sm text-muted-foreground flex-1">{label}</span>
                <span className="text-sm font-medium">{values[index].toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
