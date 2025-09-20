"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Shield, RefreshCw, LogOut, Bell } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

interface DashboardHeaderProps {
  user: {
    name: string
    badgeNumber: string
    department: string
  }
  onLogout: () => void
  onRefresh: () => void
}

export function DashboardHeader({ user, onLogout, onRefresh }: DashboardHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-card-foreground">Emergency Command Center</h1>
                <p className="text-sm text-muted-foreground">Real-time Tourist Safety Monitoring</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              {/* <p className="text-sm font-medium text-card-foreground">{user.name}</p> */}
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="text-xs">
                  {/* Badge #{user.badgeNumber} */}
                </Badge>
                {/* <span className="text-xs text-muted-foreground">{user.department}</span> */}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
