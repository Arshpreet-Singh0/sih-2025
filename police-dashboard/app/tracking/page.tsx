"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { RealTimeLocationTracker } from "@/components/real-time-location-tracker"
import { MapboxMap } from "@/components/mapbox-map"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Users, Clock, RefreshCw, AlertTriangle, Navigation } from "lucide-react"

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

export default function TrackingPage() {
  const [locations, setLocations] = useState<TouristLocation[]>([])
  const [selectedLocation, setSelectedLocation] = useState<TouristLocation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [user, setUser] = useState<any>(null)

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/location")
      if (!response.ok) {
        throw new Error("Failed to fetch locations")
      }

      const data = await response.json()
      setLocations(data.locations || [])
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch locations")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("token")
    if (!token) {
      window.location.href = "/login"
      return
    }

    // Mock user data
    setUser({
      fullName: "Officer John Smith",
      badgeNumber: "12345",
      department: "Metropolitan Police",
    })

    fetchLocations()

    // Set up polling for real-time updates
    const interval = setInterval(fetchLocations, 15000) // Every 15 seconds

    return () => clearInterval(interval)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    window.location.href = "/login"
  }

  const handleRefresh = () => {
    setIsLoading(true)
    fetchLocations()
  }

  const handleLocationSelect = (location: TouristLocation) => {
    setSelectedLocation(location)
  }

  // Convert locations to alert format for map display
  const locationAlerts = locations.map((loc) => ({
    id: loc.id,
    touristName: loc.touristName,
    location: loc.location,
    alertType: "lost" as const,
    severity: "low" as const,
    timestamp: loc.timestamp,
    status: "active" as const,
    description: `Tourist location tracking - Last seen at ${loc.location.address}`,
  }))

  const liveLocations = locations.filter((loc) => {
    const now = new Date()
    const locationTime = new Date(loc.timestamp)
    const diffInMinutes = (now.getTime() - locationTime.getTime()) / (1000 * 60)
    return diffInMinutes <= 5
  })

  if (isLoading && locations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          <span className="text-foreground">Loading tracking data...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} onLogout={handleLogout} onRefresh={handleRefresh} />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Tracked</p>
                  <p className="text-2xl font-bold text-card-foreground">{locations.length}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Live Locations</p>
                  <p className="text-2xl font-bold text-success">{liveLocations.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Update Time</p>
                  <p className="text-2xl font-bold text-card-foreground">2.3m</p>
                </div>
                <Clock className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Coverage Area</p>
                  <p className="text-2xl font-bold text-card-foreground">15km²</p>
                </div>
                <Navigation className="h-8 w-8 text-chart-3" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map View */}
          <div className="lg:col-span-2">
            <MapboxMap
              alerts={locationAlerts}
              selectedAlert={
                selectedLocation
                  ? {
                      id: selectedLocation.id,
                      touristName: selectedLocation.touristName,
                      location: selectedLocation.location,
                      alertType: "lost",
                      severity: "low",
                      timestamp: selectedLocation.timestamp,
                      status: "active",
                      description: `Tourist location tracking - Last seen at ${selectedLocation.location.address}`,
                    }
                  : null
              }
              onAlertSelect={(alert) => {
                const location = locations.find((loc) => loc.id === alert.id)
                if (location) setSelectedLocation(location)
              }}
            />
          </div>

          {/* Location Tracker Panel */}
          <div className="space-y-4">
            <RealTimeLocationTracker />

            {selectedLocation && (
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-card-foreground flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Selected Tourist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-card-foreground">{selectedLocation.touristName}</h3>
                      <p className="text-sm text-muted-foreground">ID: {selectedLocation.touristId}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-card-foreground mb-1">Current Location</p>
                      <p className="text-sm text-muted-foreground">{selectedLocation.location.address}</p>
                      <p className="text-xs text-muted-foreground">
                        {selectedLocation.location.lat.toFixed(6)}, {selectedLocation.location.lng.toFixed(6)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-card-foreground mb-1">Last Update</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(selectedLocation.timestamp).toLocaleString()}
                      </p>
                    </div>

                    {selectedLocation.location.accuracy && (
                      <div>
                        <p className="text-sm font-medium text-card-foreground mb-1">Accuracy</p>
                        <p className="text-sm text-muted-foreground">
                          ±{Math.round(selectedLocation.location.accuracy)} meters
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          const url = `https://www.google.com/maps?q=${selectedLocation.location.lat},${selectedLocation.location.lng}`
                          window.open(url, "_blank")
                        }}
                      >
                        <MapPin className="h-3 w-3 mr-1" />
                        View on Maps
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setSelectedLocation(null)}>
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
