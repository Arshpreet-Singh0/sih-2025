"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, AlertTriangle, Phone, CheckCircle } from "lucide-react"

export default function TouristAppPage() {
  const [formData, setFormData] = useState({
    touristName: "",
    phone: "",
    alertType: "",
    severity: "",
    description: "",
  })
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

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
        const { latitude, longitude } = position.coords

        try {
          // In production, you would use a real geocoding service
          const mockAddress = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`

          setLocation({
            lat: latitude,
            lng: longitude,
            address: mockAddress,
          })
        } catch (err) {
          console.error("Geocoding error:", err)
          setLocation({
            lat: latitude,
            lng: longitude,
            address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!location) {
      setError("Please get your current location first")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/tourist-alert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          location,
          deviceId: navigator.userAgent, // Simple device identification
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to send alert")
      }

      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send emergency alert")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border bg-card">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-success mx-auto" />
              <h2 className="text-2xl font-bold text-card-foreground">Emergency Alert Sent!</h2>
              <p className="text-muted-foreground">
                Your emergency alert has been sent to local police. Help is on the way. Please stay in your current
                location if safe to do so.
              </p>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Emergency Services Contact:</p>
                <p className="font-semibold text-card-foreground">📞 Emergency: 911</p>
                <p className="font-semibold text-card-foreground">📞 Tourist Helpline: 1-800-TOURIST</p>
              </div>
              <Button
                onClick={() => {
                  setSuccess(false)
                  setFormData({
                    touristName: "",
                    phone: "",
                    alertType: "",
                    severity: "",
                    description: "",
                  })
                  setLocation(null)
                }}
                className="w-full"
              >
                Send Another Alert
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Tourist Emergency Alert</h1>
          <p className="text-muted-foreground">Send an emergency alert to local police with your location</p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Emergency Alert Form
            </CardTitle>
            <CardDescription>Fill out this form to send an emergency alert to local authorities</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="touristName">Your Name *</Label>
                <Input
                  id="touristName"
                  value={formData.touristName}
                  onChange={(e) => handleChange("touristName", e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="+1-555-0123"
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label>Emergency Type *</Label>
                <Select value={formData.alertType} onValueChange={(value) => handleChange("alertType", value)}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Select emergency type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medical">🏥 Medical Emergency</SelectItem>
                    <SelectItem value="security">🚨 Security/Safety Issue</SelectItem>
                    <SelectItem value="lost">🗺️ Lost/Need Directions</SelectItem>
                    <SelectItem value="accident">⚠️ Accident</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Urgency Level *</Label>
                <Select value={formData.severity} onValueChange={(value) => handleChange("severity", value)}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Select urgency level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">🔴 Critical - Life threatening</SelectItem>
                    <SelectItem value="high">🟠 High - Urgent assistance needed</SelectItem>
                    <SelectItem value="medium">🟡 Medium - Need help soon</SelectItem>
                    <SelectItem value="low">🟢 Low - Non-urgent assistance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Describe your emergency situation in detail..."
                  required
                  className="bg-input border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-3">
                <Label>Your Location *</Label>
                {location ? (
                  <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="h-4 w-4 text-success" />
                      <span className="font-medium text-success">Location Captured</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{location.address}</p>
                    <p className="text-xs text-muted-foreground">
                      Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                    </p>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                    className="w-full bg-transparent"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    {isGettingLocation ? "Getting Location..." : "Get Current Location"}
                  </Button>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                disabled={isLoading || !location}
              >
                {isLoading ? "Sending Alert..." : "🚨 Send Emergency Alert"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <Phone className="h-8 w-8 text-muted-foreground mx-auto" />
              <h3 className="font-semibold text-card-foreground">Emergency Contacts</h3>
              <div className="space-y-1 text-sm">
                <p className="text-muted-foreground">Emergency Services: 911</p>
                <p className="text-muted-foreground">Tourist Helpline: 1-800-TOURIST</p>
                <p className="text-muted-foreground">Police Non-Emergency: 311</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
