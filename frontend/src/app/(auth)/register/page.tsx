'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { CloudSun, Info } from 'lucide-react'
import { AuthForm } from '@/components/auth/auth-form'
import { useAppDispatch, useAppSelector } from '@/store'
import { registerUser } from '@/store/slices/auth-slice'

export default function RegisterPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(data: { email: string; password: string } | { firstName: string; lastName: string; email: string; password: string; confirmPassword: string }) {
    setSubmitError(null)
    const registerPayload = 'firstName' in data
      ? { firstName: data.firstName, lastName: data.lastName, email: data.email, password: data.password }
      : { firstName: '', lastName: '', email: data.email, password: data.password }
    const result = await dispatch(registerUser(registerPayload))
    if (registerUser.fulfilled.match(result)) {
      router.push('/dashboard')
    } else {
      setSubmitError(result.payload as string || 'Registration failed')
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
          mode="register"
          onSubmit={handleSubmit}
          isLoading={loading}
          error={submitError || error}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 flex items-start gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3"
        >
          <Info className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-yellow-500/80">
            Password must be at least 8 characters, contain uppercase, lowercase, and a number.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
