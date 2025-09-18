import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { useGeo } from '../context/GeoContext';
import * as Location from 'expo-location';

export default function LocationMap() {
  const { userLocation, riskyAreas } = useGeo();
  const [address, setAddress] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const lastGeocodedLocation = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371000; // meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Reverse Geocode user location to a human-readable address
  useEffect(() => {
    const fetchAddress = async () => {
      if (!userLocation) return;

      const { latitude, longitude } = userLocation;
      const lastLoc = lastGeocodedLocation.current;

      if (
        !lastLoc ||
        calculateDistance(
          latitude,
          longitude,
          lastLoc.latitude,
          lastLoc.longitude
        ) > 50
      ) {
        setLoadingAddress(true);
        const res = await Location.reverseGeocodeAsync({ latitude, longitude });

        if (res.length > 0) {
          const place = res[0];
          const formattedAddress = `${place.name || ''} ${
            place.street || ''
          }, ${place.city || ''}, ${place.region || ''}`.trim();
          setAddress(formattedAddress);
        } else {
          setAddress('Unknown Location');
        }

        lastGeocodedLocation.current = { latitude, longitude };
        setLoadingAddress(false);
      }
    };

    fetchAddress();
  }, [userLocation]);

  if (!userLocation) return null;

  return (
    <View style={styles.container}>
      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Your Location</Text>
        {loadingAddress ? (
          <ActivityIndicator size="small" color="#FF7F00" />
        ) : (
          <Text style={styles.infoText}>
            {address ||
              `${userLocation.latitude.toFixed(
                6
              )}, ${userLocation.longitude.toFixed(6)}`}
          </Text>
        )}
        <Text style={styles.infoText}>
          Risky Areas Nearby: {riskyAreas.length}
        </Text>
      </View>

      {/* Map */}
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {riskyAreas.map((area, index) => (
          <Marker
            key={index}
            coordinate={{ latitude: area.latitude, longitude: area.longitude }}
            title={area.name || 'Risky Area'}
            description={area.description || 'Stay away from this area'}
            pinColor="red"
          />
        ))}

        {riskyAreas.map((area, index) => (
          <Circle
            key={`circle-${index}`}
            center={{ latitude: area.latitude, longitude: area.longitude }}
            radius={100}
            strokeColor="rgba(255,0,0,0.5)"
            fillColor="rgba(255,0,0,0.2)"
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  infoCard: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 10,
  },

  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },

  infoText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },

  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
