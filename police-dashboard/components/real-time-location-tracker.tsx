"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Users, Clock, RefreshCw, Wifi, WifiOff } from "lucide-react"

interface TouristLocation {
  id: string
  touristId: string
  touristName: string
  location: {
    lat: number
    lng: number
    address: string
    accuracy?: number
  }
  timestamp: string
  deviceId?: string
  status: "active" | "inactive"
}

export function RealTimeLocationTracker() {
  const [locations, setLocations] = useState<TouristLocation[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/location")
      if (!response.ok) {
        throw new Error("Failed to fetch locations")
      }

      const data = await response.json()
      setLocations(data.locations || [])
      setLastUpdate(new Date())
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch locations")
    } finally {
      setIsLoading(false)
    }
  }

  const connectToRealTimeUpdates = () => {
    try {
      const eventSource = new EventSource("/api/websocket?type=locations")

      eventSource.onopen = () => {
        setIsConnected(true)
        setError("")
      }

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === "locations") {
            // Refresh location data when we get updates
            fetchLocations()
          }
          setLastUpdate(new Date())
        } catch (err) {
          console.error("Error parsing SSE data:", err)
        }
      }

      eventSource.onerror = () => {
        setIsConnected(false)
        setError("Real-time connection lost. Retrying...")
        eventSource.close()

        // Retry connection after 5 seconds
        setTimeout(connectToRealTimeUpdates, 5000)
      }

      return () => {
        eventSource.close()
        setIsConnected(false)
      }
    } catch (err) {
      setError("Failed to establish real-time connection")
      setIsConnected(false)
    }
  }

  useEffect(() => {
    fetchLocations()
    const cleanup = connectToRealTimeUpdates()

    // Set up polling as fallback (every 30 seconds)
    const interval = setInterval(fetchLocations, 30000)

    return () => {
      if (cleanup) cleanup()
      clearInterval(interval)
    }
  }, [])

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const locationTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - locationTime.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    const hours = Math.floor(diffInMinutes / 60)
    return `${hours}h ${diffInMinutes % 60}m ago`
  }

  const getLocationStatus = (timestamp: string) => {
    const now = new Date()
    const locationTime = new Date(timestamp)
    const diffInMinutes = (now.getTime() - locationTime.getTime()) / (1000 * 60)

    if (diffInMinutes <= 5) return { status: "live", color: "bg-success text-success-foreground" }
    if (diffInMinutes <= 15) return { status: "recent", color: "bg-warning text-warning-foreground" }
    return { status: "stale", color: "bg-muted text-muted-foreground" }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-card-foreground flex items-center gap-2">
            <Users className="h-5 w-5" />
            Real-time Location Tracking
          </CardTitle>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-success" />
              ) : (
                <WifiOff className="h-4 w-4 text-destructive" />
              )}
              <span className={`text-xs ${isConnected ? "text-success" : "text-destructive"}`}>
                {isConnected ? "Live" : "Offline"}
              </span>
            </div>
            <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
              {locations.length} Tracked
            </Badge>
            <Button variant="outline" size="sm" onClick={fetchLocations} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
        {lastUpdate && <p className="text-xs text-muted-foreground">Last updated: {lastUpdate.toLocaleTimeString()}</p>}
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <WifiOff className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading && locations.length === 0 ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">Loading location data...</p>
          </div>
        ) : locations.length === 0 ? (
          <div className="text-center py-8">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">No Active Locations</h3>
            <p className="text-muted-foreground">No tourists are currently being tracked</p>
          </div>
        ) : (
          <div className="space-y-3">
            {locations.map((location) => {
              const locationStatus = getLocationStatus(location.timestamp)
              return (
                <div
                  key={location.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex flex-col items-center">
                      <MapPin className="h-5 w-5 text-primary" />
                      <Badge className={`${locationStatus.color} text-xs mt-1`} variant="secondary">
                        {locationStatus.status}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="font-medium text-card-foreground">{location.touristName}</h4>
                      <p className="text-sm text-muted-foreground truncate max-w-[250px]">
                        {location.location.address}
                      </p>
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground mt-1">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatTimeAgo(location.timestamp)}</span>
                        </div>
                        {location.location.accuracy && <span>±{Math.round(location.location.accuracy)}m</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const url = `https://www.google.com/maps?q=${location.location.lat},${location.location.lng}`
                        window.open(url, "_blank")
                      }}
                    >
                      <MapPin className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Connection Status */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-success" : "bg-destructive"}`}></div>
              <span className="text-muted-foreground">
                Real-time tracking: {isConnected ? "Active" : "Disconnected"}
              </span>
            </div>
            <div className="text-muted-foreground">
              {locations.filter((loc) => getLocationStatus(loc.timestamp).status === "live").length} live locations
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
