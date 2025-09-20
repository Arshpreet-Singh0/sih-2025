"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Navigation, CheckCircle, AlertTriangle, Wifi } from "lucide-react"

export default function TouristTrackerPage() {
  const [touristData, setTouristData] = useState({
    touristId: "",
    touristName: "",
  })
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string; accuracy?: number } | null>(
    null,
  )
  const [isTracking, setIsTracking] = useState(false)
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [watchId, setWatchId] = useState<number | null>(null)

  const getCurrentLocation = () => {
    setIsGettingLocation(true)
    setError("")

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser")
      setIsGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords

        try {
          // In production, you would use a real geocoding service
          const mockAddress = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`

          setLocation({
            lat: latitude,
            lng: longitude,
            address: mockAddress,
            accuracy: accuracy || undefined,
          })

          setSuccess("Location captured successfully!")
        } catch (err) {
          console.error("Geocoding error:", err)
          setLocation({
            lat: latitude,
            lng: longitude,
            address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            accuracy: accuracy || undefined,
          })
        }

        setIsGettingLocation(false)
      },
      (error) => {
        console.error("Geolocation error:", error)
        setError("Unable to get your location. Please enable location services.")
        setIsGettingLocation(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    )
  }

  const startTracking = async () => {
    if (!touristData.touristId || !touristData.touristName) {
      setError("Please enter your tourist ID and name")
      return
    }

    if (!location) {
      setError("Please get your current location first")
      return
    }

    setIsTracking(true)
    setError("")

    try {
      // Send initial location
      await sendLocationUpdate()

      // Start continuous tracking
      if (navigator.geolocation) {
        const id = navigator.geolocation.watchPosition(
          async (position) => {
            const { latitude, longitude, accuracy } = position.coords

            const newLocation = {
              lat: latitude,
              lng: longitude,
              address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              accuracy: accuracy || undefined,
            }

            setLocation(newLocation)
            await sendLocationUpdate(newLocation)
          },
          (error) => {
            console.error("Tracking error:", error)
            setError("Location tracking error. Please check your settings.")
          },
          {
            enableHighAccuracy: true,
            timeout: 30000,
            maximumAge: 10000,
          },
        )

        setWatchId(id)
        setSuccess("Location tracking started! Your location is being shared with emergency services.")
      }
    } catch (err) {
      setError("Failed to start location tracking")
      setIsTracking(false)
    }
  }

  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
    }
    setIsTracking(false)
    setSuccess("Location tracking stopped")
  }

  const sendLocationUpdate = async (locationData?: any) => {
    try {
      const locationToSend = locationData || location
      if (!locationToSend) return

      const response = await fetch("/api/location", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          touristId: touristData.touristId,
          touristName: touristData.touristName,
          location: locationToSend,
          timestamp: new Date().toISOString(),
          deviceId: navigator.userAgent,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update location")
      }

      console.log("Location updated successfully")
    } catch (err) {
      console.error("Location update error:", err)
      throw err
    }
  }

  const handleChange = (field: string, value: string) => {
    setTouristData((prev) => ({ ...prev, [field]: value }))
  }

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [watchId])

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Tourist Location Tracker</h1>
          <p className="text-muted-foreground">Share your location with emergency services for your safety</p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Location Tracking Setup
            </CardTitle>
            <CardDescription>Enter your details and enable location sharing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-success bg-success/10">
                <CheckCircle className="h-4 w-4 text-success" />
                <AlertDescription className="text-success">{success}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="touristId">Tourist ID *</Label>
                <Input
                  id="touristId"
                  value={touristData.touristId}
                  onChange={(e) => handleChange("touristId", e.target.value)}
                  placeholder="Enter your tourist ID"
                  disabled={isTracking}
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="touristName">Your Name *</Label>
                <Input
                  id="touristName"
                  value={touristData.touristName}
                  onChange={(e) => handleChange("touristName", e.target.value)}
                  placeholder="Enter your full name"
                  disabled={isTracking}
                  className="bg-input border-border"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Your Location *</Label>
              {location ? (
                <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="h-4 w-4 text-success" />
                    <span className="font-medium text-success">
                      {isTracking ? "Location Tracking Active" : "Location Captured"}
                    </span>
                    {isTracking && <Wifi className="h-4 w-4 text-success animate-pulse" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{location.address}</p>
                  <p className="text-xs text-muted-foreground">
                    Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                  </p>
                  {location.accuracy && (
                    <p className="text-xs text-muted-foreground">Accuracy: ±{Math.round(location.accuracy)} meters</p>
                  )}
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation || isTracking}
                  className="w-full bg-transparent"
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  {isGettingLocation ? "Getting Location..." : "Get Current Location"}
                </Button>
              )}
            </div>

            <div className="flex space-x-3">
              {!isTracking ? (
                <Button
                  onClick={startTracking}
                  disabled={!location || !touristData.touristId || !touristData.touristName}
                  className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Start Location Tracking
                </Button>
              ) : (
                <Button onClick={stopTracking} variant="destructive" className="flex-1">
                  <Wifi className="h-4 w-4 mr-2" />
                  Stop Tracking
                </Button>
              )}

              <Button variant="outline" onClick={getCurrentLocation} disabled={isGettingLocation || isTracking}>
                <MapPin className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center space-x-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Navigation className="h-6 w-6 text-success" />
                  </div>
                  <p className="text-sm font-medium text-card-foreground">Real-time Tracking</p>
                  <p className="text-xs text-muted-foreground">Continuous location updates</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-card-foreground">Emergency Ready</p>
                  <p className="text-xs text-muted-foreground">Instant location sharing</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-warning/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Wifi className="h-6 w-6 text-warning" />
                  </div>
                  <p className="text-sm font-medium text-card-foreground">Secure Connection</p>
                  <p className="text-xs text-muted-foreground">Encrypted data transmission</p>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <h3 className="font-semibold text-card-foreground mb-2">How it works:</h3>
                <ul className="text-sm text-muted-foreground space-y-1 text-left">
                  <li>• Your location is shared securely with emergency services</li>
                  <li>• Updates are sent automatically every few seconds</li>
                  <li>• Police can see your real-time location on their dashboard</li>
                  <li>• You can stop tracking at any time</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
