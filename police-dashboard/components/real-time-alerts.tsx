"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Bell, RefreshCw, AlertTriangle } from "lucide-react"
import { EmergencyAlertCard } from "./emergency-alert-card"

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

export function RealTimeAlerts() {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [newAlertCount, setNewAlertCount] = useState(0)

  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch("/api/alerts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch alerts")
      }

      const data = await response.json()
      const previousCount = alerts.length
      setAlerts(data.alerts)

      // Check for new alerts
      if (data.alerts.length > previousCount && previousCount > 0) {
        setNewAlertCount(data.alerts.length - previousCount)
        // Play notification sound (in production)
        console.log("New emergency alerts received!")
      }

      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch alerts")
    } finally {
      setIsLoading(false)
    }
  }

  const updateAlertStatus = async (alertId: string, status: string) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch(`/api/alerts/${alertId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("Failed to update alert")
      }

      // Refresh alerts
      fetchAlerts()
    } catch (err) {
      console.error("Error updating alert:", err)
    }
  }

  useEffect(() => {
    fetchAlerts()

    // Set up polling for real-time updates (every 10 seconds)
    const interval = setInterval(fetchAlerts, 10000)

    return () => clearInterval(interval)
  }, [])

  const activeAlerts = alerts.filter((alert) => alert.status === "active")
  const criticalAlerts = alerts.filter((alert) => alert.severity === "critical")

  return (
    <div className="space-y-4">
      {/* New Alert Notification */}
      {newAlertCount > 0 && (
        <Alert className="border-warning bg-warning/10">
          <Bell className="h-4 w-4" />
          <AlertDescription className="font-medium">
            {newAlertCount} new emergency alert{newAlertCount > 1 ? "s" : ""} received!
            <Button variant="link" className="p-0 h-auto ml-2 text-warning" onClick={() => setNewAlertCount(0)}>
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Critical Alerts Banner */}
      {criticalAlerts.length > 0 && (
        <Alert variant="destructive" className="border-destructive bg-destructive/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="font-medium">
            {criticalAlerts.length} critical emergency alert{criticalAlerts.length > 1 ? "s" : ""} requiring immediate
            attention
          </AlertDescription>
        </Alert>
      )}

      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Live Emergency Alerts
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                {activeAlerts.length} Active
              </Badge>
              <Button variant="outline" size="sm" onClick={fetchAlerts} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isLoading && alerts.length === 0 ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Loading alerts...</p>
            </div>
          ) : activeAlerts.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-card-foreground mb-2">All Clear</h3>
              <p className="text-muted-foreground">No active emergency alerts at this time</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className="relative">
                  <EmergencyAlertCard alert={alert} />
                  <div className="absolute top-4 right-4 flex space-x-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateAlertStatus(alert.id, "responding")}
                      className="text-xs"
                    >
                      Respond
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateAlertStatus(alert.id, "resolved")}
                      className="text-xs"
                    >
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
