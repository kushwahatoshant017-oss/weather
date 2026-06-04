'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { CloudSun } from 'lucide-react'
import { AuthForm } from '@/components/auth/auth-form'
import { useAppDispatch, useAppSelector } from '@/store'
import { loginUser } from '@/store/slices/auth-slice'

export default function LoginPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(data: { email: string; password: string }) {
    setSubmitError(null)
    const result = await dispatch(loginUser(data))
    if (loginUser.fulfilled.match(result)) {
      router.push('/dashboard')
    } else {
      setSubmitError(result.payload as string || 'Login failed')
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/5 to-background" />
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-500/20 blur-[128px]" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/20 blur-[128px]" />

      <div className="relative w-full max-w-md px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
              <CloudSun className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold">
              Weather<span className="text-blue-500">Sphere</span>
            </span>
          </Link>
        </motion.div>

        <AuthForm
          mode="login"
          onSubmit={handleSubmit}
          isLoading={loading}
          error={submitError || error}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-center"
        >
          <Link
            href="/forgot-password"
            className="text-sm text-muted-foreground hover:text-blue-400 transition-colors"
          >
            Forgot password?
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4"
        >
          <p className="text-xs text-muted-foreground text-center">
            Demo credentials:{' '}
            <span className="font-mono text-blue-400">admin@weathersphere.com</span> /{' '}
            <span className="font-mono text-blue-400">Admin@123456</span>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
