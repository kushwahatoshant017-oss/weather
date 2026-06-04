'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  type TooltipItem,
  type ScriptableLineSegmentContext,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

interface TemperatureChartProps {
  labels: string[];
  data: number[];
  title?: string;
  unit?: 'metric' | 'imperial';
  height?: number;
}

export function TemperatureChart({
  labels,
  data: chartData,
  title = 'Temperature',
  unit = 'metric',
  height = 300,
}: TemperatureChartProps) {
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const gradientColor = isDark
    ? { start: 'rgba(59, 130, 246, 0.3)', end: 'rgba(59, 130, 246, 0)' }
    : { start: 'rgba(59, 130, 246, 0.2)', end: 'rgba(59, 130, 246, 0)' };

  const borderColor = isDark ? 'rgba(96, 165, 250, 0.8)' : 'rgba(59, 130, 246, 0.8)';
  const pointColor = isDark ? 'rgba(96, 165, 250, 1)' : 'rgba(59, 130, 246, 1)';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6"
    >
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div style={{ height }}>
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
                  label: (context: TooltipItem<'line'>) =>
                    `${context.parsed.y}°${unit === 'metric' ? 'C' : 'F'}`,
                },
              },
            },
            scales: {
              x: {
                grid: { color: gridColor, drawBorder: false },
                ticks: { color: textColor, maxTicksLimit: 8 },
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
                data: chartData,
                borderColor,
                backgroundColor: (ctx: ScriptableLineSegmentContext) => {
                  if (!ctx.chart.chartArea) return gradientColor.start;
                  const canvasCtx = ctx.chart.ctx;
                  const { chartArea } = ctx.chart;
                  const gradient = canvasCtx.createLinearGradient(
                    0,
                    chartArea.top,
                    0,
                    chartArea.bottom
                  );
                  gradient.addColorStop(0, gradientColor.start);
                  gradient.addColorStop(1, gradientColor.end);
                  return gradient;
                },
                fill: true,
                tension: 0.4,
                pointBackgroundColor: pointColor,
                pointBorderColor: 'transparent',
                pointHoverBackgroundColor: pointColor,
                pointHoverBorderColor: isDark ? '#1e293b' : '#fff',
                pointHoverBorderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 6,
                borderWidth: 2,
              },
            ],
          }}
        />
      </div>
    </motion.div>
  );
}
