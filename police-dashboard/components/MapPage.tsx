"use client"
import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { EmergencyAlertCard } from "@/components/emergency-alert-card"
import { useEmergencyAlerts, EmergencyAlert } from "@/hooks/useEmergencyAlerts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin } from "lucide-react"
import { GoogleMapComponent } from "./GoogleMapComponent"
import { Badge } from "./ui/badge"

interface MapPageProps {
  email: string // Email to filter alerts
}

export function MapPage({ email }: MapPageProps) {
  const { alerts } = useEmergencyAlerts();
  
  const [selectedAlert, setSelectedAlert] = useState<EmergencyAlert | null>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      window.location.href = "/login"
      return
    }
    setUser({ fullName: "Officer John Smith", badgeNumber: "12345", department: "Metropolitan Police" })
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    window.location.href = "/login"
  }

  // Filter alerts for the given email only
  //@ts-ignore
  console.log(alerts) // all alerts
  const cleanEmail = decodeURIComponent(email).trim().toLowerCase()
const userAlerts = alerts.filter((a) => a.id.trim().toLowerCase() === cleanEmail)

const criticalAlerts = userAlerts.filter((a) => a.severity === "critical")
console.log("Critical Alerts:", criticalAlerts)

  

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} onLogout={handleLogout} onRefresh={() => {}} />

      <main className="container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GoogleMapComponent alerts={userAlerts} selectedAlert={selectedAlert} onAlertSelect={setSelectedAlert} />
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Alert Details</h2>
          <Badge variant="secondary">{userAlerts.length} Active</Badge>

          {selectedAlert ? (
            <Card>
              <CardHeader>
                <CardTitle>Selected Alert</CardTitle>
              </CardHeader>
              <CardContent>
                <EmergencyAlertCard alert={selectedAlert} />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p>Select a marker on the map to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
