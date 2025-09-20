"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Phone, Navigation } from "lucide-react"
import { useRouter } from "next/navigation"

interface EmergencyAlert {
  id: string
  touristName: string
  location: {
    lat: number
    lng: number
    address?: string // ✅ optional now
  }
  alertType: "medical" | "security" | "lost" | "accident"
  severity: "low" | "medium" | "high" | "critical"
  timestamp: string
  status: "active" | "responding" | "resolved"
  description: string
  phone?: string
}

interface EmergencyAlertCardProps {
  alert: EmergencyAlert
}

export function EmergencyAlertCard({ alert }: EmergencyAlertCardProps) {
  const router = useRouter()

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive text-destructive-foreground"
      case "high":
        return "bg-warning text-warning-foreground"
      case "medium":
        return "bg-chart-3 text-background"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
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

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const alertTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - alertTime.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    const hours = Math.floor(diffInMinutes / 60)
    return `${hours}h ${diffInMinutes % 60}m ago`
  }

  const handleViewLocation = (id: string) => {
    router.push(`/map/${id}`)
  }

  const handleCallTourist = () => {
    if (alert.phone) {
      window.open(`tel:${alert.phone}`)
    }
  }

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${alert.location.lat},${alert.location.lng}`
    window.open(url, "_blank")
  }

  return (
    <Card className="border-border bg-card hover:bg-accent/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{getAlertTypeIcon(alert.alertType)}</div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-card-foreground">{alert.touristName}</h3>
                <Badge className={getSeverityColor(alert.severity)} variant="secondary">
                  {alert.severity.toUpperCase()}
                </Badge>
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatTimeAgo(alert.timestamp)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate max-w-[200px]">
                    {alert.location.address ?? `${alert.location.lat}, ${alert.location.lng}`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Badge
            variant={alert.status === "active" ? "destructive" : "secondary"}
            className={
              alert.status === "active"
                ? "bg-destructive text-destructive-foreground"
                : "bg-chart-3 text-background"
            }
          >
            {alert.status.toUpperCase()}
          </Badge>
        </div>

        <p className="text-sm text-card-foreground mb-4 leading-relaxed">{alert.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={() => handleViewLocation(alert.id)}
              className="bg-primary hover:bg-primary/90"
            >
              <MapPin className="h-3 w-3 mr-1" />
              View on Map
            </Button>
            <Button size="sm" variant="outline" onClick={handleGetDirections}>
              <Navigation className="h-3 w-3 mr-1" />
              Directions
            </Button>
            {alert.phone && (
              <Button size="sm" variant="outline" onClick={handleCallTourist}>
                <Phone className="h-3 w-3 mr-1" />
                Call
              </Button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline">
              Respond
            </Button>
            <Button size="sm" variant="outline">
              Resolve
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
