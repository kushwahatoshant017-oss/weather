'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  MapPin,
  Clock,
  Bell,
  CheckCheck,
  X,
  Tornado,
  CloudLightning,
  Droplets,
  Thermometer,
  Snowflake,
  CloudFog,
  Wind,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'

interface Alert {
  id: string
  severity: 'critical' | 'severe' | 'moderate' | 'minor'
  type: string
  title: string
  message: string
  location: string
  time: string
  expires: string
  read: boolean
}

const mockAlerts: Alert[] = [
  {
    id: '1',
    severity: 'critical',
    type: 'thunderstorm',
    title: 'Severe Thunderstorm Warning',
    message: 'A severe thunderstorm with damaging winds, large hail, and frequent lightning is moving through your area. Seek shelter immediately in a sturdy building.',
    location: 'London, GB',
    time: '2024-01-15T10:30:00Z',
    expires: '2024-01-15T14:30:00Z',
    read: false,
  },
  {
    id: '2',
    severity: 'severe',
    type: 'flood',
    title: 'Flash Flood Warning',
    message: 'Heavy rainfall is causing flash flooding in low-lying areas. Do not attempt to drive through flooded roads. Move to higher ground if necessary.',
    location: 'Manchester, GB',
    time: '2024-01-14T08:00:00Z',
    expires: '2024-01-14T16:00:00Z',
    read: false,
  },
  {
    id: '3',
    severity: 'moderate',
    type: 'heatwave',
    title: 'Heat Advisory',
    message: 'Temperatures expected to reach 35°C with high humidity. Stay hydrated, avoid prolonged sun exposure, and check on vulnerable neighbors.',
    location: 'London, GB',
    time: '2024-01-13T06:00:00Z',
    expires: '2024-01-15T21:00:00Z',
    read: true,
  },
  {
    id: '4',
    severity: 'minor',
    type: 'fog',
    title: 'Fog Advisory',
    message: 'Areas of dense fog reducing visibility to less than 100 meters. Drive with caution, use low beam headlights, and reduce speed.',
    location: 'Birmingham, GB',
    time: '2024-01-12T22:00:00Z',
    expires: '2024-01-13T09:00:00Z',
    read: true,
  },
  {
    id: '5',
    severity: 'severe',
    type: 'snow',
    title: 'Blizzard Warning',
    message: 'Heavy snowfall with wind gusts up to 80 km/h expected. Whiteout conditions likely. Avoid travel until conditions improve.',
    location: 'Edinburgh, GB',
    time: '2024-01-11T14:00:00Z',
    expires: '2024-01-12T18:00:00Z',
    read: true,
  },
]

const severityStyles: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-500 border-red-500/30',
  severe: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
  moderate: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  minor: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
}

const typeIcons: Record<string, typeof AlertTriangle> = {
  thunderstorm: CloudLightning,
  flood: Droplets,
  heatwave: Thermometer,
  coldwave: Snowflake,
  hurricane: Wind,
  tornado: Tornado,
  blizzard: Snowflake,
  fog: CloudFog,
  airquality: Wind,
  other: AlertTriangle,
}

function getTypeIcon(type: string) {
  return typeIcons[type] || AlertTriangle
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [activeTab, setActiveTab] = useState('active')

  const activeAlerts = alerts.filter((a) => !a.read)
  const historyAlerts = alerts.filter((a) => a.read)

  const displayedAlerts = activeTab === 'active' ? activeAlerts : historyAlerts

  function handleMarkRead(id: string) {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    )
  }

  function handleMarkAllRead() {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title="Weather Alerts"
          description="Severe weather warnings and advisories for your area"
        >
          {activeAlerts.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              className="border-white/10 bg-white/5 hover:bg-white/10"
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </PageHeader>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10">
          <TabsTrigger value="active" className="relative">
            Active
            {activeAlerts.length > 0 && (
              <Badge className="ml-2 bg-red-500/20 text-red-500 border-red-500/30 text-[10px] px-1.5">
                {activeAlerts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-3">
          {displayedAlerts.length === 0 ? (
            <EmptyState
              icon={Bell}
              title={activeTab === 'active' ? 'No active alerts' : 'No alert history'}
              description={
                activeTab === 'active'
                  ? 'There are no active weather alerts for your area.'
                  : 'Your alert history will appear here.'
              }
            />
          ) : (
            displayedAlerts.map((alert) => {
              const TypeIcon = getTypeIcon(alert.type)
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`rounded-xl border p-4 transition-all duration-200 ${
                    !alert.read
                      ? 'bg-card/50 backdrop-blur-xl border-white/20 dark:border-white/10'
                      : 'bg-card/30 backdrop-blur-xl border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      alert.severity === 'critical' ? 'bg-red-500/20' :
                      alert.severity === 'severe' ? 'bg-orange-500/20' :
                      alert.severity === 'moderate' ? 'bg-yellow-500/20' : 'bg-blue-500/20'
                    }`}>
                      <TypeIcon className={`h-5 w-5 ${
                        alert.severity === 'critical' ? 'text-red-500' :
                        alert.severity === 'severe' ? 'text-orange-500' :
                        alert.severity === 'moderate' ? 'text-yellow-500' : 'text-blue-500'
                      }`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold">{alert.title}</h3>
                            <Badge className={`text-[10px] px-1.5 py-0 ${severityStyles[alert.severity]}`}>
                              {alert.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {alert.message}
                          </p>
                        </div>
                        {!alert.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkRead(alert.id)}
                            className="flex-shrink-0 h-8 w-8 p-0"
                          >
                            <CheckCheck className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {alert.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(alert.time)}
                        </span>
                        <span className="flex items-center gap-1">
                          <X className="h-3 w-3" />
                          Expires {new Date(alert.expires).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
