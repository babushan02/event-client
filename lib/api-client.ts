import axios from "axios"

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000"

export const apiClient = axios.create({
  baseURL: API_URL,
})

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("access_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})
