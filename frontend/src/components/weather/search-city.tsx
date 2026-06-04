'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';
import { Input } from '@/components/ui/input';
import type { CityResult } from '@/types';

interface SearchCityProps {
  onCitySelect: (city: CityResult) => void;
  className?: string;
}

export function SearchCity({ onCitySelect, className }: SearchCityProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    async function searchCities() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(debouncedQuery)}&count=8&language=en&format=json`
        );
        if (!response.ok) throw new Error('Failed to search cities');
        const data = await response.json();
        const cities: CityResult[] = (data.results || []).map(
          (item: { id?: number; name: string; country: string; country_code: string; admin1?: string; latitude: number; longitude: number }) => ({
            id: String(item.id || Math.random()),
            name: item.name,
            country: item.country,
            countryCode: item.country_code,
            state: item.admin1,
            latitude: item.latitude,
            longitude: item.longitude,
          })
        );
        setResults(cities);
        setIsOpen(cities.length > 0);
      } catch {
        setError('Failed to search cities');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }

    searchCities();
  }, [debouncedQuery]);

  function handleSelect(city: CityResult) {
    onCitySelect(city);
    setQuery(`${city.name}, ${city.countryCode}`);
    setIsOpen(false);
    setResults([]);
  }

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          placeholder="Search city..."
          className="pl-10 pr-10 bg-white/10 border-white/20 focus:border-blue-500/50 rounded-xl h-11"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-2 bg-background/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-xl overflow-hidden"
          >
            {error ? (
              <div className="p-4 text-sm text-red-400 text-center">{error}</div>
            ) : (
              <ul>
                {results.map((city) => (
                  <li key={city.id}>
                    <button
                      onClick={() => handleSelect(city)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left"
                    >
                      <MapPin className="h-4 w-4 text-blue-400 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">
                          {city.name}
                          {city.state ? `, ${city.state}` : ''}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {city.country}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
