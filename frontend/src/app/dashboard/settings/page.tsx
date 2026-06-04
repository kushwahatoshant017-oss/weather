'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Settings,
  Bell,
  Moon,
  Sun,
  Thermometer,
  Wind,
  Clock,
  Palette,
  Save,
  Loader2,
  Mail,
  Smartphone,
  AlertTriangle,
  CalendarDays,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

export default function SettingsPage() {
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState({
    temperatureUnit: 'celsius',
    windUnit: 'kmh',
    timeFormat: '24h',
    emailAlerts: true,
    pushNotifications: true,
    severeWeatherAlerts: true,
    dailyForecast: false,
    darkMode: false,
    themeColor: 'blue',
  })

  function handleToggle(key: keyof typeof settings) {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleUnitChange(key: 'temperatureUnit' | 'windUnit' | 'timeFormat', value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function handleThemeColor(color: string) {
    setSettings((prev) => ({ ...prev, themeColor: color }))
  }

  async function handleSave() {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 1000))
    setSaving(false)
  }

  const themeColors = [
    { name: 'blue', value: '#3b82f6', class: 'bg-blue-500' },
    { name: 'purple', value: '#8b5cf6', class: 'bg-purple-500' },
    { name: 'green', value: '#22c55e', class: 'bg-green-500' },
    { name: 'red', value: '#ef4444', class: 'bg-red-500' },
    { name: 'orange', value: '#f97316', class: 'bg-orange-500' },
    { name: 'pink', value: '#ec4899', class: 'bg-pink-500' },
  ]

  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title="Settings"
          description="Customize your WeatherSphere experience"
        />
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="general" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Thermometer className="h-5 w-5 text-blue-500" />
                    Units
                  </CardTitle>
                  <CardDescription>Configure your preferred measurement units</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label>Temperature Unit</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleUnitChange('temperatureUnit', 'celsius')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.temperatureUnit === 'celsius'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        Celsius (°C)
                      </button>
                      <button
                        onClick={() => handleUnitChange('temperatureUnit', 'fahrenheit')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.temperatureUnit === 'fahrenheit'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        Fahrenheit (°F)
                      </button>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-3">
                    <Label>Wind Speed Unit</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleUnitChange('windUnit', 'kmh')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.windUnit === 'kmh'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        km/h
                      </button>
                      <button
                        onClick={() => handleUnitChange('windUnit', 'mph')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.windUnit === 'mph'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        mph
                      </button>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-3">
                    <Label>Time Format</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleUnitChange('timeFormat', '24h')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.timeFormat === '24h'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        24-Hour Format
                      </button>
                      <button
                        onClick={() => handleUnitChange('timeFormat', '12h')}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          settings.timeFormat === '12h'
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                        }`}
                      >
                        12-Hour Format
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-blue-500" />
                    Notification Preferences
                  </CardTitle>
                  <CardDescription>Choose which alerts and updates you want to receive</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <Label className="font-medium">Email Alerts</Label>
                        <p className="text-sm text-muted-foreground">Receive weather alerts via email</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.emailAlerts}
                      onCheckedChange={() => handleToggle('emailAlerts')}
                    />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3">
                      <Smartphone className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <Label className="font-medium">Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive push notifications on your device</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.pushNotifications}
                      onCheckedChange={() => handleToggle('pushNotifications')}
                    />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <Label className="font-medium">Severe Weather Alerts</Label>
                        <p className="text-sm text-muted-foreground">Get notified about severe weather in your area</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.severeWeatherAlerts}
                      onCheckedChange={() => handleToggle('severeWeatherAlerts')}
                    />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3">
                      <CalendarDays className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <Label className="font-medium">Daily Forecast</Label>
                        <p className="text-sm text-muted-foreground">Receive daily weather forecast summary</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.dailyForecast}
                      onCheckedChange={() => handleToggle('dailyForecast')}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Palette className="h-5 w-5 text-blue-500" />
                    Appearance
                  </CardTitle>
                  <CardDescription>Customize the look and feel of your dashboard</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3">
                      {settings.darkMode ? (
                        <Moon className="h-5 w-5 text-muted-foreground mt-0.5" />
                      ) : (
                        <Sun className="h-5 w-5 text-muted-foreground mt-0.5" />
                      )}
                      <div>
                        <Label className="font-medium">Dark Mode</Label>
                        <p className="text-sm text-muted-foreground">Toggle dark mode theme</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.darkMode}
                      onCheckedChange={() => handleToggle('darkMode')}
                    />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-3">
                    <Label>Theme Color</Label>
                    <div className="flex gap-3">
                      {themeColors.map((color) => (
                        <button
                          key={color.name}
                          onClick={() => handleThemeColor(color.name)}
                          className={`h-10 w-10 rounded-xl ${color.class} transition-all ${
                            settings.themeColor === color.name
                              ? 'ring-2 ring-offset-2 ring-offset-background ring-blue-500 scale-110'
                              : 'hover:scale-110'
                          }`}
                        >
                          <span className="sr-only">{color.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </div>
      </Tabs>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex justify-end"
      >
        <Button
          onClick={handleSave}
          disabled={saving}
          size="lg"
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Settings
        </Button>
      </motion.div>
    </div>
  )
}
