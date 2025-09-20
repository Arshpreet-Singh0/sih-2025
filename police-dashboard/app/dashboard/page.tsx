"use client"
import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { EmergencyAlertCard } from "@/components/emergency-alert-card"
import { StatsCard } from "@/components/stats-card"
import { ActivityChart } from "@/components/activity-chart"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Shield, AlertTriangle, MapPin, Clock, Users, Activity, Bell, RefreshCw, Phone } from "lucide-react"
import Link from "next/link"
import { useEmergencyAlerts, type EmergencyAlert } from "@/hooks/useEmergencyAlerts"

export default function DashboardPage() {
  const { alerts } = useEmergencyAlerts()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      window.location.href = "/login"
      return
    }

    // Mock user info from localStorage / API
    const user = localStorage.getItem("user");

    if(!user){
      window.location.href = "/login"
      return
    }

    setUser(JSON.parse(user));

    setIsLoading(false)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    window.location.href = "/login"
  }

  const handleRefresh = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 500)
  }

  const activeAlerts = alerts.filter((a) => a.status === "active")
  const criticalAlerts = alerts.filter((a) => a.severity === "critical")

  if (isLoading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex items-center space-x-2">
        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
        <span className="text-foreground">Loading dashboard...</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} onLogout={handleLogout} onRefresh={handleRefresh} />

      <main className="container mx-auto px-4 py-6 space-y-6 w-[80%] mx-auto">
        {criticalAlerts.length > 0 && (
          <Alert variant="destructive" className="border-destructive bg-destructive/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="font-medium">
              {criticalAlerts.length} critical emergency alert{criticalAlerts.length > 1 ? "s" : ""} requiring immediate attention
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Active Alerts" value={activeAlerts.length.toString()} description="Emergency situations" icon={<AlertTriangle className="h-4 w-4" />} trend={activeAlerts.length > 0 ? "up" : "neutral"} />
          <StatsCard title="Critical Cases" value={criticalAlerts.length.toString()} description="Immediate attention" icon={<Shield className="h-4 w-4" />} trend={criticalAlerts.length > 0 ? "up" : "neutral"} />
          <StatsCard title="Response Time" value="3.2 min" description="Average response" icon={<Clock className="h-4 w-4" />} trend="down" />
          <StatsCard title="Tourists Monitored" value="1,247" description="Currently in system" icon={<Users className="h-4 w-4" />} trend="up" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Emergency Alerts</h2>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  {activeAlerts.length} Active
                </Badge>
                <Link href="/map">
                  <button className="btn btn-outline btn-sm flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> View Map
                  </button>
                </Link>
              </div>
            </div>

            {activeAlerts.length === 0 ? (
              <Card className="border-border bg-card">
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-card-foreground mb-2">All Clear</h3>
                    <p className="text-muted-foreground">No active emergency alerts at this time</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {activeAlerts.map((alert) => (
                  <EmergencyAlertCard key={alert.id} alert={alert}/>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">System Activity</h2>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4" /> Alert Activity
                </CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityChart />
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <button className="btn btn-outline w-full justify-start">
                  <Bell className="h-4 w-4 mr-2" /> Send System Alert
                </button>
                <Link href="/map">
                  <button className="btn btn-outline w-full justify-start">
                    <MapPin className="h-4 w-4 mr-2" /> View All Locations
                  </button>
                </Link>
                <button className="btn btn-outline w-full justify-start">
                  <Phone className="h-4 w-4 mr-2" /> Emergency Contacts
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
