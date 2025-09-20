"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin } from "lucide-react"
import { useTheme } from "next-themes"

interface EmergencyAlert {
  id: string
  touristName: string
  location: {
    lat: number
    lng: number
    address: string
  }
  alertType: "medical" | "security" | "lost" | "accident"
  severity: "low" | "medium" | "high" | "critical"
  timestamp: string
  status: "active" | "responding" | "resolved"
  description: string
  phone?: string
}

interface MapboxMapProps {
  alerts: EmergencyAlert[]
  selectedAlert?: EmergencyAlert | null
  onAlertSelect?: (alert: EmergencyAlert) => void
}

export function MapboxMap({ alerts, selectedAlert, onAlertSelect }: MapboxMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState("")
  const { theme } = useTheme()

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "#dc2626" // red
      case "high":
        return "#ea580c" // orange
      case "medium":
        return "#ca8a04" // yellow
      case "low":
        return "#16a34a" // green
      default:
        return "#6b7280" // gray
    }
  }

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case "medical":
        return "🏥"
      case "security":
        return "🚨"
      case "lost":
        return "🗺️"
      case "accident":
        return "⚠️"
      default:
        return "📍"
    }
  }

  const initializeCustomMap = () => {
    if (!mapContainer.current) return

    try {
      // Create custom map visualization using Canvas
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      canvas.width = mapContainer.current.offsetWidth
      canvas.height = mapContainer.current.offsetHeight
      canvas.style.width = "100%"
      canvas.style.height = "100%"
      canvas.style.borderRadius = "0.5rem"

      // Clear any existing content
      mapContainer.current.innerHTML = ""
      mapContainer.current.appendChild(canvas)

      // Draw background
      ctx.fillStyle = theme === "dark" ? "#1a1a1a" : "#f8f9fa"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw grid lines
      ctx.strokeStyle = theme === "dark" ? "#333" : "#e9ecef"
      ctx.lineWidth = 1

      for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, canvas.height)
        ctx.stroke()
      }

      for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
        ctx.stroke()
      }

      // Draw alerts as markers
      const activeAlerts = alerts.filter((alert) => alert.status !== "resolved")

      activeAlerts.forEach((alert, index) => {
        // Calculate position based on lat/lng (simplified projection)
        const x = ((alert.location.lng + 180) / 360) * canvas.width
        const y = ((90 - alert.location.lat) / 180) * canvas.height

        // Draw marker
        ctx.fillStyle = getSeverityColor(alert.severity)
        ctx.beginPath()
        ctx.arc(x, y, 8, 0, 2 * Math.PI)
        ctx.fill()

        // Draw border
        ctx.strokeStyle = "#ffffff"
        ctx.lineWidth = 2
        ctx.stroke()

        // Draw label
        ctx.fillStyle = theme === "dark" ? "#ffffff" : "#000000"
        ctx.font = "12px system-ui"
        ctx.fillText(alert.touristName, x + 12, y + 4)
      })

      // Add click handler
      canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect()
        const clickX = e.clientX - rect.left
        const clickY = e.clientY - rect.top

        // Find clicked alert
        activeAlerts.forEach((alert) => {
          const x = ((alert.location.lng + 180) / 360) * canvas.width
          const y = ((90 - alert.location.lat) / 180) * canvas.height

          const distance = Math.sqrt((clickX - x) ** 2 + (clickY - y) ** 2)
          if (distance <= 12 && onAlertSelect) {
            onAlertSelect(alert)
          }
        })
      })

      setIsLoaded(true)
    } catch (err) {
      console.error("Error initializing custom map:", err)
      setError("Failed to initialize map visualization")
      setIsLoaded(true)
    }
  }

  useEffect(() => {
    initializeCustomMap()
  }, [theme])

  useEffect(() => {
    if (isLoaded) {
      initializeCustomMap()
    }
  }, [alerts, isLoaded, theme])

  // Focus on selected alert
  useEffect(() => {
    if (selectedAlert && mapContainer.current) {
      // Highlight selected alert (could be enhanced)
      initializeCustomMap()
    }
  }, [selectedAlert])

  if (error) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Emergency Locations Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] bg-muted rounded-lg flex items-center justify-center">
            <div className="text-center space-y-2">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground">Map temporarily unavailable</p>
              <p className="text-sm text-muted-foreground">Using fallback location display</p>
            </div>
          </div>
          {/* Fallback list view */}
          <div className="mt-4 space-y-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-card-foreground">{alert.touristName}</p>
                    <p className="text-sm text-muted-foreground">{alert.location.address}</p>
                  </div>
                  <Badge style={{ backgroundColor: getSeverityColor(alert.severity), color: "white" }}>
                    {alert.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-card-foreground flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Emergency Locations Map
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
              {alerts.filter((a) => a.status !== "resolved").length} Active
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Map Legend */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-destructive"></div>
              <span className="text-muted-foreground">Critical</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-warning"></div>
              <span className="text-muted-foreground">High</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-chart-3"></div>
              <span className="text-muted-foreground">Medium</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-success"></div>
              <span className="text-muted-foreground">Low</span>
            </div>
          </div>

          {/* Map Container */}
          <div className="relative">
            <div ref={mapContainer} className="h-[500px] w-full rounded-lg bg-muted border border-border" />
            {!isLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg">
                <div className="text-center space-y-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="text-muted-foreground">Loading map...</p>
                </div>
              </div>
            )}
          </div>

          {/* Map Instructions */}
          <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
            <p className="font-medium mb-1">Map Instructions:</p>
            <ul className="space-y-1 text-xs">
              <li>• Click on markers to view detailed alert information</li>
              <li>• Different colors indicate severity levels</li>
              <li>• Custom visualization shows relative positions</li>
              <li>• Map updates automatically with new alerts</li>
            </ul>
          </div>

          {/* Alert List for better accessibility */}
          <div className="space-y-2">
            <h4 className="font-medium text-card-foreground">Active Alerts</h4>
            {alerts
              .filter((alert) => alert.status !== "resolved")
              .map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                  onClick={() => onAlertSelect?.(alert)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full border-2 border-white"
                        style={{ backgroundColor: getSeverityColor(alert.severity) }}
                      />
                      <div>
                        <p className="font-medium text-card-foreground">{alert.touristName}</p>
                        <p className="text-sm text-muted-foreground">{alert.location.address}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        style={{ backgroundColor: getSeverityColor(alert.severity), color: "white" }}
                        className="text-xs"
                      >
                        {alert.severity}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {getAlertIcon(alert.alertType)} {alert.alertType}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
