import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Mock database - same as in route.ts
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
]

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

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

// GET - Fetch specific alert
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const user = verifyToken(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const alert = alerts.find((a) => a.id === params.id)
  if (!alert) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 })
  }

  return NextResponse.json({ alert })
}

// PATCH - Update alert status
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const user = verifyToken(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { status, notes } = body

    const alertIndex = alerts.findIndex((a) => a.id === params.id)
    if (alertIndex === -1) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 })
    }

    // Update alert
    alerts[alertIndex] = {
      ...alerts[alertIndex],
      status: status || alerts[alertIndex].status,
      notes: notes || alerts[alertIndex].notes,
      updatedAt: new Date().toISOString(),
      updatedBy: (user as any).badgeNumber,
    }

    return NextResponse.json({ alert: alerts[alertIndex], message: "Alert updated successfully" })
  } catch (error) {
    console.error("Error updating alert:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
