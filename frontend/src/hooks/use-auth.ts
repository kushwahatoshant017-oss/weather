'use client'

import { useEffect, useCallback } from 'react'
import { useAppSelector, useAppDispatch } from '@/store'
import { loginUser, registerUser, logoutUser, fetchProfile, setCredentials } from '@/store/slices/auth-slice'

interface LoginParams {
  email: string
  password: string
}

interface RegisterParams {
  firstName: string
  lastName: string
  email: string
  password: string
}

export function useAuth() {
  const dispatch = useAppDispatch()
  const { user, isAuthenticated, loading, error } = useAppSelector((state) => state.auth)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && !isAuthenticated && !user) {
      dispatch(fetchProfile())
    }
  }, [dispatch, isAuthenticated, user])

  const login = useCallback(
    async (params: LoginParams) => {
      const result = await dispatch(loginUser(params))
      return loginUser.fulfilled.match(result)
    },
    [dispatch]
  )

  const register = useCallback(
    async (params: RegisterParams) => {
      const result = await dispatch(registerUser(params))
      return registerUser.fulfilled.match(result)
    },
    [dispatch]
  )

  const logout = useCallback(async () => {
    await dispatch(logoutUser())
  }, [dispatch])

  return {
    user,
    isAuthenticated,
    isLoading: loading,
    error,
    login,
    register,
    logout,
  }
}
