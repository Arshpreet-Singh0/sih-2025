"use client"
import { GoogleMap, Marker, useJsApiLoader, DirectionsRenderer } from "@react-google-maps/api"
import { useState, useEffect } from "react"
import { EmergencyAlert } from "@/hooks/useEmergencyAlerts"

interface GoogleMapProps {
  alerts: EmergencyAlert[]
  selectedAlert: EmergencyAlert | null
  onAlertSelect: (alert: EmergencyAlert) => void
}

const containerStyle = {
  width: "100%",
  height: "600px",
}

export function GoogleMapComponent({ alerts, selectedAlert, onAlertSelect }: GoogleMapProps) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  })

  const [mapCenter, setMapCenter] = useState({ lat: 20, lng: 77 }) // default India
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null)

  // Get officer's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          console.log(pos);
          
          setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
          setMapCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        (err) => console.error("Error getting location:", err)
      )
    }
  }, [])

  // Handle directions when alert is selected
  useEffect(() => {
    if (selectedAlert && currentLocation) {
      const directionsService = new google.maps.DirectionsService()
      directionsService.route(
        {
          origin: currentLocation,
          destination: selectedAlert.location,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            setDirections(result)
          } else {
            console.error("Directions request failed due to ", status)
          }
        }
      )
    } else {
      // ✅ Clear route when alert is deselected
      setDirections(null)
    }
  }, [selectedAlert, currentLocation])

  if (!isLoaded) return <div>Loading map...</div>

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={mapCenter} zoom={12}>
      {/* Officer's marker */}
      {currentLocation && <Marker position={currentLocation} label="You" />}

      {/* Tourist markers */}
      {alerts.map((alert) => (
        <Marker
          key={alert.id}
          position={alert.location}
          label={alert.touristName}
          onClick={() => onAlertSelect(alert)}
        />
      ))}

      {/* ✅ Only show route when directions exist */}
      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            polylineOptions: {
              strokeColor: "#FF0000",
              strokeWeight: 5,
            },
            suppressMarkers: false,
          }}
        />
      )}
    </GoogleMap>
  )
}
