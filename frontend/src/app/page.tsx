import Link from 'next/link'
import {
  CloudSun,
  Clock,
  CalendarDays,
  Wind,
  Map,
  Bell,
  ArrowRight,
  ChevronRight,
  Thermometer,
  Shield,
  Globe,
} from 'lucide-react'

const features = [
  {
    icon: CloudSun,
    title: 'Real-time Weather',
    description: 'Live weather data with hyperlocal precision, updated every minute from thousands of stations worldwide.',
  },
  {
    icon: Clock,
    title: 'Hourly Forecasts',
    description: 'Detailed hour-by-hour predictions for the next 48 hours, helping you plan your day with confidence.',
  },
  {
    icon: CalendarDays,
    title: 'Weekly Planning',
    description: '7-day outlook with temperature ranges, precipitation chances, and severe weather warnings.',
  },
  {
    icon: Wind,
    title: 'AQI Monitoring',
    description: 'Comprehensive air quality tracking with pollutant breakdowns and health recommendations.',
  },
  {
    icon: Map,
    title: 'Weather Maps',
    description: 'Interactive weather maps with temperature, precipitation, wind, and cloud cover overlays.',
  },
  {
    icon: Bell,
    title: 'Smart Alerts',
    description: 'Intelligent severe weather notifications tailored to your location with advanced warning times.',
  },
]

const stats = [
  { icon: Thermometer, value: '50M+', label: 'Data Points' },
  { icon: Shield, value: '99.9%', label: 'Uptime' },
  { icon: Globe, value: '200+', label: 'Countries' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <CloudSun className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">
              Weather<span className="text-blue-500">Sphere</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 text-sm font-medium text-white shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/5 to-background" />
        <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-500/20 blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/20 blur-[128px]" />
        <div className="container relative mx-auto px-4 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-400 mb-8">
            <CloudSun className="h-4 w-4" />
            <span>Enterprise-grade weather intelligence</span>
          </div>
          <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Weather Intelligence for{' '}
            <span className="bg-gradient-to-r from-blue-500 via-blue-400 to-purple-600 bg-clip-text text-transparent">
              Modern Living
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Real-time weather data, accurate forecasts, air quality monitoring, and severe weather alerts — all in one powerful platform.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 text-base font-medium text-white shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-8 text-base font-medium text-foreground hover:bg-white/10 transition-all duration-200"
            >
              Live Demo
              <ChevronRight className="ml-1 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything you need for{' '}
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                weather intelligence
              </span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Comprehensive weather tools for individuals, businesses, and organizations.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/30 hover:bg-white/10 hover:shadow-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                      <Icon className="h-6 w-6 text-blue-500" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 sm:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                    <Icon className="h-8 w-8 text-blue-500" />
                  </div>
                  <p className="mt-4 text-4xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-background" />
        <div className="container relative mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to transform your{' '}
            <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              weather experience
            </span>
            ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Join thousands of users who rely on WeatherSphere for accurate weather intelligence.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 text-base font-medium text-white shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
          >
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-12">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                  <CloudSun className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold">
                  Weather<span className="text-blue-500">Sphere</span>
                </span>
              </Link>
              <p className="mt-3 text-sm text-muted-foreground">
                Enterprise-grade weather intelligence platform.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
                <li><Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-white/10 pt-8 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} WeatherSphere. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
