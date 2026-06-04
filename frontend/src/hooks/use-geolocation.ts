'use client'

import { useState, useCallback } from 'react'
import { DEFAULT_LOCATION } from '@/lib/constants'

interface GeolocationState {
  latitude: number
  longitude: number
  error: string | null
  loading: boolean
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: DEFAULT_LOCATION.lat,
    longitude: DEFAULT_LOCATION.lon,
    error: null,
    loading: false,
  })

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser',
        latitude: DEFAULT_LOCATION.lat,
        longitude: DEFAULT_LOCATION.lon,
      }))
      return
    }

    setState((prev) => ({ ...prev, loading: true, error: null }))

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        })
      },
      (error) => {
        let message: string
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location permission denied. Using default location.'
            break
          case error.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable. Using default location.'
            break
          case error.TIMEOUT:
            message = 'Location request timed out. Using default location.'
            break
          default:
            message = 'An unknown error occurred. Using default location.'
        }
        setState({
          latitude: DEFAULT_LOCATION.lat,
          longitude: DEFAULT_LOCATION.lon,
          error: message,
          loading: false,
        })
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    )
  }, [])

  return {
    ...state,
    getCurrentPosition,
  }
}
