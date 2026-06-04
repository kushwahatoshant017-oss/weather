'use client'

import { motion } from 'framer-motion'
import {
  Shield,
  Users,
  Activity,
  Bell,
  BarChart3,
  Server,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MoreHorizontal,
  Search,
} from 'lucide-react'
import { useAppSelector } from '@/store'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface SystemHealth {
  service: string
  status: 'healthy' | 'degraded' | 'down'
  uptime: string
  latency: string
}

interface UserEntry {
  id: string
  name: string
  email: string
  role: string
  status: 'active' | 'inactive' | 'suspended'
  lastActive: string
}

interface ActivityEntry {
  id: string
  user: string
  action: string
  target: string
  time: string
}

const mockUsers: UserEntry[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'ADMIN', status: 'active', lastActive: '2 min ago' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'USER', status: 'active', lastActive: '15 min ago' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', role: 'USER', status: 'active', lastActive: '1 hour ago' },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', role: 'USER', status: 'inactive', lastActive: '2 days ago' },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', role: 'SUPER_ADMIN', status: 'active', lastActive: '5 min ago' },
]

const mockActivity: ActivityEntry[] = [
  { id: '1', user: 'John Doe', action: 'Created', target: 'Weather Alert', time: '5 min ago' },
  { id: '2', user: 'Jane Smith', action: 'Logged in', target: 'Account', time: '15 min ago' },
  { id: '3', user: 'Bob Johnson', action: 'Updated', target: 'Profile Settings', time: '1 hour ago' },
  { id: '4', user: 'Alice Williams', action: 'Deleted', target: 'Favorite City', time: '2 hours ago' },
  { id: '5', user: 'Charlie Brown', action: 'Generated', target: 'API Key', time: '3 hours ago' },
  { id: '6', user: 'John Doe', action: 'Updated', target: 'System Configuration', time: '4 hours ago' },
  { id: '7', user: 'System', action: 'Completed', target: 'Database Backup', time: '5 hours ago' },
]

const systemHealth: SystemHealth[] = [
  { service: 'API Server', status: 'healthy', uptime: '99.99%', latency: '45ms' },
  { service: 'Database', status: 'healthy', uptime: '99.99%', latency: '12ms' },
  { service: 'Redis Cache', status: 'healthy', uptime: '99.97%', latency: '3ms' },
  { service: 'Weather API', status: 'degraded', uptime: '99.50%', latency: '320ms' },
  { service: 'WebSocket', status: 'healthy', uptime: '99.99%', latency: '8ms' },
]

const roleColors: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-500/20 text-purple-500 border-purple-500/30',
  ADMIN: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
  USER: 'bg-green-500/20 text-green-500 border-green-500/30',
}

const statusColors: Record<string, string> = {
  active: 'bg-green-500/20 text-green-500 border-green-500/30',
  inactive: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  suspended: 'bg-red-500/20 text-red-500 border-red-500/30',
}

export default function AdminPage() {
  const { user } = useAppSelector((state) => state.auth)
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-500/20">
            <Shield className="h-10 w-10 text-red-500" />
          </div>
          <h2 className="mt-6 text-2xl font-bold">Access Denied</h2>
          <p className="mt-2 text-muted-foreground">
            You do not have permission to access this page. Administrator privileges required.
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title="Admin Dashboard"
          description="System administration and monitoring"
        >
          <Badge className="bg-purple-500/20 text-purple-500 border-purple-500/30">
            <Shield className="h-3 w-3 mr-1" />
            {user?.role}
          </Badge>
        </PageHeader>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard icon={Users} label="Total Users" value="12,847" trend={{ direction: 'up', value: '12%' }} />
        <StatCard icon={Activity} label="Active Users" value="3,291" trend={{ direction: 'up', value: '5%' }} />
        <StatCard icon={Bell} label="Total Alerts" value="847" trend={{ direction: 'down', value: '8%' }} />
        <StatCard icon={BarChart3} label="API Calls Today" value="284,193" trend={{ direction: 'up', value: '23%' }} />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  User Management
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search users..." className="pl-9 h-8 w-48 bg-white/5 border-white/10 text-sm" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockUsers.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="font-medium">{entry.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{entry.email}</TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] px-1.5 py-0 ${roleColors[entry.role]}`}>
                            {entry.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] px-1.5 py-0 ${statusColors[entry.status]}`}>
                            {entry.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{entry.lastActive}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-500" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockActivity.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                    <Activity className="h-4 w-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{entry.user}</span>
                      {' '}{entry.action.toLowerCase()}{' '}
                      <span className="text-muted-foreground">{entry.target}</span>
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{entry.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Server className="h-5 w-5 text-blue-500" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {systemHealth.map((s) => (
                <div
                  key={s.service}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">{s.service}</span>
                    {s.status === 'healthy' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : s.status === 'degraded' ? (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Uptime</span>
                      <span className="font-medium text-foreground">{s.uptime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency</span>
                      <span className="font-medium text-foreground">{s.latency}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
