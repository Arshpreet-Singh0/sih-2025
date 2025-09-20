import { type NextRequest, NextResponse } from "next/server"

// This endpoint simulates the tourist app sending emergency alerts
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { touristName, location, alertType, severity, description, phone, deviceId } = body

    // Validate required fields
    if (!touristName || !location || !alertType || !severity || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate location data
    if (!location.lat || !location.lng) {
      return NextResponse.json({ error: "Invalid location data" }, { status: 400 })
    }

    // Create alert object
    const alertData = {
      touristName,
      location: {
        lat: Number.parseFloat(location.lat),
        lng: Number.parseFloat(location.lng),
        address: location.address || `${location.lat}, ${location.lng}`,
      },
      alertType,
      severity,
      description,
      phone: phone || null,
      deviceId: deviceId || null,
    }

    // Forward to main alerts API
    const alertResponse = await fetch(`${request.nextUrl.origin}/api/alerts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(alertData),
    })

    if (!alertResponse.ok) {
      throw new Error("Failed to create alert")
    }

    const result = await alertResponse.json()

    return NextResponse.json({
      success: true,
      alertId: result.alert.id,
      message: "Emergency alert sent successfully. Help is on the way!",
    })
  } catch (error) {
    console.error("Tourist alert error:", error)
    return NextResponse.json({ error: "Failed to send emergency alert" }, { status: 500 })
  }
}
