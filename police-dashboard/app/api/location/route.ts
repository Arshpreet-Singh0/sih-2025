import { type NextRequest, NextResponse } from "next/server"

// Mock database for location tracking - in production, use a real database
const locationData: any[] = []

// POST - Update tourist location
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { touristId, touristName, location, timestamp, deviceId } = body

    if (!touristId || !location || !location.lat || !location.lng) {
      return NextResponse.json({ error: "Missing required location data" }, { status: 400 })
    }

    const locationUpdate = {
      id: `loc-${Date.now()}`,
      touristId,
      touristName: touristName || `Tourist ${touristId}`,
      location: {
        lat: Number.parseFloat(location.lat),
        lng: Number.parseFloat(location.lng),
        address: location.address || `${location.lat}, ${location.lng}`,
        accuracy: location.accuracy || null,
      },
      timestamp: timestamp || new Date().toISOString(),
      deviceId: deviceId || null,
      status: "active",
    }

    // Remove old location data for this tourist (keep only latest)
    const existingIndex = locationData.findIndex((loc) => loc.touristId === touristId)
    if (existingIndex !== -1) {
      locationData[existingIndex] = locationUpdate
    } else {
      locationData.push(locationUpdate)
    }

    // In production, broadcast this to connected WebSocket clients
    console.log("Location updated for tourist:", touristId)

    return NextResponse.json({
      success: true,
      message: "Location updated successfully",
      location: locationUpdate,
    })
  } catch (error) {
    console.error("Location update error:", error)
    return NextResponse.json({ error: "Failed to update location" }, { status: 500 })
  }
}

// GET - Fetch all tourist locations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const touristId = searchParams.get("touristId")

    if (touristId) {
      const location = locationData.find((loc) => loc.touristId === touristId)
      return NextResponse.json({ location: location || null })
    }

    // Return all active locations (filter out old ones)
    const activeLocations = locationData.filter((loc) => {
      const locationTime = new Date(loc.timestamp)
      const now = new Date()
      const diffInMinutes = (now.getTime() - locationTime.getTime()) / (1000 * 60)
      return diffInMinutes <= 30 // Only show locations updated within last 30 minutes
    })

    return NextResponse.json({ locations: activeLocations })
  } catch (error) {
    console.error("Location fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch locations" }, { status: 500 })
  }
}
