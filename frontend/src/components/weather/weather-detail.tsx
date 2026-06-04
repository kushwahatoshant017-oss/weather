import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WeatherDetailProps {
  icon: LucideIcon;
  label: string;
  value: string;
  subValue?: string;
  className?: string;
}

export function WeatherDetail({
  icon: Icon,
  label,
  value,
  subValue,
  className,
}: WeatherDetailProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors',
        className
      )}
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
        <Icon className="h-5 w-5 text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
        {subValue && (
          <p className="text-xs text-muted-foreground truncate">{subValue}</p>
        )}
      </div>
    </div>
  );
}
