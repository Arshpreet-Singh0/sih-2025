import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Mock database for alerts - in production, use a real database
const alerts: any[] = [
  {
    id: "alert-001",
    touristName: "Sarah Johnson",
    location: {
      lat: 40.7128,
      lng: -74.006,
      address: "Times Square, New York, NY",
    },
    alertType: "medical",
    severity: "critical",
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    status: "active",
    description: "Tourist experiencing chest pain, needs immediate medical attention",
    phone: "+1-555-0123",
  },
  {
    id: "alert-002",
    touristName: "Mike Chen",
    location: {
      lat: 40.7589,
      lng: -73.9851,
      address: "Central Park, New York, NY",
    },
    alertType: "lost",
    severity: "medium",
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: "active",
    description: "Tourist lost in Central Park, unable to find way back to hotel",
    phone: "+1-555-0456",
  },
]

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Verify JWT token
function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

// GET - Fetch all alerts
export async function GET(request: NextRequest) {
  const user = verifyToken(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const severity = searchParams.get("severity")

  let filteredAlerts = alerts

  if (status) {
    filteredAlerts = filteredAlerts.filter((alert) => alert.status === status)
  }

  if (severity) {
    filteredAlerts = filteredAlerts.filter((alert) => alert.severity === severity)
  }

  return NextResponse.json({ alerts: filteredAlerts })
}

// POST - Create new alert (from tourist app)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { touristName, location, alertType, severity, description, phone } = body

    if (!touristName || !location || !alertType || !severity || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const newAlert = {
      id: `alert-${Date.now()}`,
      touristName,
      location,
      alertType,
      severity,
      timestamp: new Date().toISOString(),
      status: "active",
      description,
      phone: phone || null,
    }

    alerts.unshift(newAlert)

    // In production, you would broadcast this to connected WebSocket clients
    console.log("New emergency alert created:", newAlert.id)

    return NextResponse.json({ alert: newAlert, message: "Alert created successfully" }, { status: 201 })
  } catch (error) {
    console.error("Error creating alert:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
