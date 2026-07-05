"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import type { User } from "@/types/user"
import * as authService from "@/services/auth"

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => void
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const router = useRouter()

  React.useEffect(() => {
    const stored = window.localStorage.getItem("user")
    const token = window.localStorage.getItem("access_token")
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        window.localStorage.removeItem("user")
        window.localStorage.removeItem("access_token")
      }
    }
    setIsLoading(false)
  }, [])

  const persist = React.useCallback((accessToken: string, nextUser: User) => {
    window.localStorage.setItem("access_token", accessToken)
    window.localStorage.setItem("user", JSON.stringify(nextUser))
    setUser(nextUser)
  }, [])

  const login = React.useCallback(
    async (email: string, password: string) => {
      const { access_token, user: loggedInUser } = await authService.login(email, password)
      persist(access_token, loggedInUser)
      return loggedInUser
    },
    [persist]
  )

  const register = React.useCallback(
    async (name: string, email: string, password: string) => {
      const { access_token, user: newUser } = await authService.register(name, email, password)
      persist(access_token, newUser)
      return newUser
    },
    [persist]
  )

  const logout = React.useCallback(() => {
    window.localStorage.removeItem("access_token")
    window.localStorage.removeItem("user")
    setUser(null)
    router.push("/auth/login")
  }, [router])

  const value = React.useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
