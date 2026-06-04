import {
  LayoutDashboard,
  CloudSun,
  Clock,
  CalendarDays,
  Wind,
  Heart,
  Bell,
  User,
  Settings,
  Shield,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  roles?: string[]
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Current Weather",
    href: "/dashboard/current-weather",
    icon: CloudSun,
  },
  {
    label: "Hourly Forecast",
    href: "/dashboard/hourly-forecast",
    icon: Clock,
  },
  {
    label: "Weekly Forecast",
    href: "/dashboard/weekly-forecast",
    icon: CalendarDays,
  },
  {
    label: "Air Quality",
    href: "/dashboard/air-quality",
    icon: Wind,
  },
  {
    label: "Favorites",
    href: "/dashboard/favorites",
    icon: Heart,
  },
  {
    label: "Alerts",
    href: "/dashboard/alerts",
    icon: Bell,
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
  {
    label: "Admin",
    href: "/admin",
    icon: Shield,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
]
