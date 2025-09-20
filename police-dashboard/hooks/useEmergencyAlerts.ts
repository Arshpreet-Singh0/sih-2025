"use client"

import { useState, useEffect, useRef } from "react"

export interface EmergencyAlert {
  id: string
  touristName: string
  location: {
    lat: number
    lng: number
    address?: string
  }
  alertType: "medical" | "security" | "lost" | "accident"
  severity: "low" | "medium" | "high" | "critical"
  timestamp: string
  status: "active" | "responding" | "resolved"
  description: string
  phone?: string
}

const LOCAL_STORAGE_KEY = "emergency_alerts"

export function useEmergencyAlerts() {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          console.error("Invalid saved alerts in localStorage")
        }
      }
    }
    return []
  })

  const wsRef = useRef<WebSocket | null>(null)

  // Always persist to localStorage when alerts change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(alerts))
  }, [alerts])

  // WebSocket setup
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) return

    const ws = new WebSocket(`wss://ws.promptiva.in?token=${token}`)
    wsRef.current = ws

    ws.onopen = () => console.log("WebSocket connected")

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === "emergency-alert") {
          const data = msg.data

          const alert: EmergencyAlert = {
            id: data.email,
            touristName: data.name,
            location: { lat: data.lat, lng: data.lng },
            alertType: "medical",
            severity: "critical",
            timestamp: data.time,
            status: "active",
            description: "Emergency alert from tourist",
          }

          setAlerts((prev) => {
            const index = prev.findIndex((a) => a.id === alert.id)
            if (index !== -1) {
              const updated = [...prev]
              updated[index] = { ...updated[index], ...alert }
              return updated
            }
            return [alert, ...prev]
          })
        }
      } catch (err) {
        console.error("Failed to parse WS message:", err)
      }
    }

    ws.onclose = () => console.log("WebSocket disconnected")
    ws.onerror = (err) => console.error("WebSocket error:", err)

    return () => ws.close()
  }, [])

  return { alerts, setAlerts }
}
