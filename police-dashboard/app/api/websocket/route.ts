import type { NextRequest } from "next/server"

// Simple WebSocket simulation using Server-Sent Events (SSE)
// In production, use a proper WebSocket implementation

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type") || "alerts"

  // Create a readable stream for Server-Sent Events
  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      controller.enqueue(`data: ${JSON.stringify({ type: "connected", message: "Real-time updates connected" })}\n\n`)

      // Simulate real-time updates every 10 seconds
      const interval = setInterval(() => {
        const mockUpdate = {
          type: type,
          timestamp: new Date().toISOString(),
          data: {
            message: "System heartbeat - monitoring active",
            activeAlerts: Math.floor(Math.random() * 5),
            activeLocations: Math.floor(Math.random() * 20) + 10,
          },
        }

        controller.enqueue(`data: ${JSON.stringify(mockUpdate)}\n\n`)
      }, 10000)

      // Clean up on close
      request.signal.addEventListener("abort", () => {
        clearInterval(interval)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Cache-Control",
    },
  })
}
