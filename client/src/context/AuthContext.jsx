import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi, setToken, clearToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gp_user')) } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('gp_token')
    if (!token) { setLoading(false); return }
    authApi.me().then(res => {
      if (res.ok) setUser(res.data)
      else { clearToken(); setUser(null) }
    }).catch(() => { clearToken(); setUser(null) })
    .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password })
    if (res.ok) {
      setToken(res.data.accessToken)
      localStorage.setItem('gp_user', JSON.stringify(res.data.user))
      setUser(res.data.user)
    }
    return res
  }, [])

  const signup = useCallback(async (body) => {
    const res = await authApi.signup(body)
    if (res.ok) {
      setToken(res.data.accessToken)
      localStorage.setItem('gp_user', JSON.stringify(res.data.user))
      setUser(res.data.user)
    }
    return res
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
