import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polygon, Callout } from 'react-native-maps';
import { useGeo } from '../context/GeoContext';
import * as Location from 'expo-location';
import * as Notifications from "expo-notifications";
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function LocationMap() {
  const { t } = useTranslation(); // Initialize t function for translations
  const hasNotifiedRef = useRef(false);
  const { userLocation } = useGeo();
  const [address, setAddress] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [selectedArea, setSelectedArea] = useState<any | null>(null);
  

  const lastGeocodedLocation = useRef<{ latitude: number; longitude: number } | null>(null);
  const insideAreaRef = useRef(false); 

  function isPointInPolygon(point: { latitude: number; longitude: number }, polygon: { latitude: number; longitude: number }[]) {
    let inside = false;
    const x = point.latitude;
    const y = point.longitude;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].latitude, yi = polygon[i].longitude;
      const xj = polygon[j].latitude, yj = polygon[j].longitude;

      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // ✅ Reverse Geocode
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000; // meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  useEffect(() => {
    const fetchAddress = async () => {
      if (!userLocation) return;

      const { latitude, longitude } = userLocation;
      const lastLoc = lastGeocodedLocation.current;

      if (!lastLoc || calculateDistance(latitude, longitude, lastLoc.latitude, lastLoc.longitude) > 50) {
        setLoadingAddress(true);
        const res = await Location.reverseGeocodeAsync({ latitude, longitude });

        if (res.length > 0) {
          const place = res[0];
          const formattedAddress = `${place.name || ''} ${place.street || ''}, ${place.city || ''}, ${place.region || ''}`.trim();
          setAddress(formattedAddress);
        } else {
          setAddress(t('locationMap.unknownLocation')); // Translated string
        }

        lastGeocodedLocation.current = { latitude, longitude };
        setLoadingAddress(false);
      }
    };

    fetchAddress();
  }, [userLocation]);

  // ✅ Detect if user enters risky area
  useEffect(() => {
    if (!userLocation) return;

    let isInsideAny = false;
    let currentArea: any = null;

    for (const area of riskyAreas) {
      if (isPointInPolygon(userLocation, area.coordinates)) {
        isInsideAny = true;
        currentArea = area;
        break;
      }
    }

    if (isInsideAny && !insideAreaRef.current) {
      // First time entering → show alert once
      insideAreaRef.current = true;
      setSelectedArea(currentArea);
      hasNotifiedRef.current = true;
      Notifications.scheduleNotificationAsync({
      content: {
        title: t('warning'), // Translated string
        body: t('riskyAreaAlert'), // Translated string
      },
      trigger: null, // Fire immediately
    });
    } else if (!isInsideAny) {
      // Reset when outside all areas
      insideAreaRef.current = false;
      setSelectedArea(null);
    }
  }, [userLocation]);

  if (!userLocation) return null;

  return (
    <View style={styles.container}>
      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>{t('locationMap.yourLocation')}</Text> // Translated string
        {loadingAddress ? (
          <ActivityIndicator size="small" color="#FF7F00" />
        ) : (
          <Text style={styles.infoText}>
            {address || `${userLocation.latitude.toFixed(6)}, ${userLocation.longitude.toFixed(6)}`}
          </Text>
        )}
        <Text style={styles.infoText}>{t('locationMap.riskyAreasNearby', { count: riskyAreas.length })}</Text> // Translated string
        {selectedArea && (
          <Text style={{ marginTop: 6, color: 'red', fontWeight: 'bold' }}>
            ⚠ {t('inside')}: {selectedArea.name} - {selectedArea.description} // Translated string
          </Text>
        )}
      </View>

      {/* Map */}
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {riskyAreas.map((area, index) => (
          <React.Fragment key={`area-${index}`}>
            <Polygon
              coordinates={area.coordinates}
              strokeColor="rgba(255,0,0,0.7)"
              fillColor="rgba(255,0,0,0.3)"
              strokeWidth={2}
            />
            {area.coordinates.map((point, idx) => (
              <Marker key={`marker-${index}-${idx}`} coordinate={point} pinColor="red">
                <Callout>
                  <View style={{ padding: 4 }}>
                    <Text style={{ fontWeight: 'bold' }}>{area.name}</Text>
                    <Text>{area.description}</Text>
                  </View>
                </Callout>
              </Marker>
            ))}
          </React.Fragment>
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
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  infoText: { fontSize: 14, color: '#555', marginBottom: 4 },
  map: { flex: 1, width: '100%', height: '100%' },
});

// Sample riskyAreas with polygon coordinates
const riskyAreas = [
  {
    name: 'Risky Zone 2',
    description: 'Restricted entry',
    coordinates: [
      { latitude: 30.77, longitude: 76.5765 },
      { latitude: 30.7708, longitude: 76.5785 },
      { latitude: 30.7695, longitude: 76.5792 },
      { latitude: 30.7688, longitude: 76.5772 },
    ],
  },
  {
    name: 'Risky Zone 3',
    description: 'Crowded region',
    coordinates: [
      { latitude: 30.7735, longitude: 76.58 },
      { latitude: 30.7742, longitude: 76.5815 },
      { latitude: 30.7725, longitude: 76.582 },
      { latitude: 30.7715, longitude: 76.5805 },
    ],
  },
  {
    name: 'Risky Zone 4',
    description: 'Construction site',
    coordinates: [
      { latitude: 30.775, longitude: 76.575 },
      { latitude: 30.7758, longitude: 76.5765 },
      { latitude: 30.7742, longitude: 76.5772 },
      { latitude: 30.7735, longitude: 76.5758 },
    ],
  },
  {
    name: 'Risky Zone 5',
    description: 'Flood-prone area',
    coordinates: [
      { latitude: 30.7705, longitude: 76.5745 },
      { latitude: 30.7712, longitude: 76.5758 },
      { latitude: 30.7698, longitude: 76.5765 },
      { latitude: 30.769, longitude: 76.5752 },
    ],
  },
  {
    name: 'Risky Zone - Custom',
    description: 'Sensitive location, avoid this area',
    coordinates: [
      { latitude: 30.7705, longitude: 76.5693 },
      { latitude: 30.7715, longitude: 76.5693 },
      { latitude: 30.7715, longitude: 76.5704 },
      { latitude: 30.77105, longitude: 76.569911 },
    ],
  },
];

// import React, { useEffect, useRef, useState } from 'react';
// import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
// import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
// import { useGeo } from '../context/GeoContext';
// import * as Location from 'expo-location';

// export default function LocationMap() {
//   const { userLocation, riskyAreas } = useGeo();
//   const [address, setAddress] = useState<string | null>(null);
//   const [loadingAddress, setLoadingAddress] = useState(false);
//   const lastGeocodedLocation = useRef<{
//     latitude: number;
//     longitude: number;
//   } | null>(null);
//   const calculateDistance = (
//     lat1: number,
//     lon1: number,
//     lat2: number,
//     lon2: number
//   ) => {
//     const R = 6371000; // meters
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;
//     const a =
//       Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) *
//         Math.sin(dLon / 2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   // Reverse Geocode user location to a human-readable address
//   useEffect(() => {
//     const fetchAddress = async () => {
//       if (!userLocation) return;

//       const { latitude, longitude } = userLocation;
//       const lastLoc = lastGeocodedLocation.current;

//       if (
//         !lastLoc ||
//         calculateDistance(
//           latitude,
//           longitude,
//           lastLoc.latitude,
//           lastLoc.longitude
//         ) > 50
//       ) {
//         setLoadingAddress(true);
//         const res = await Location.reverseGeocodeAsync({ latitude, longitude });

//         if (res.length > 0) {
//           const place = res[0];
//           const formattedAddress = `${place.name || ''} ${
//             place.street || ''
//           }, ${place.city || ''}, ${place.region || ''}`.trim();
//           setAddress(formattedAddress);
//         } else {
//           setAddress('Unknown Location');
//         }

//         lastGeocodedLocation.current = { latitude, longitude };
//         setLoadingAddress(false);
//       }
//     };

//     fetchAddress();
//   }, [userLocation]);

//   if (!userLocation) return null;

//   return (
//     <View style={styles.container}>
//       {/* Info Card */}
//       <View style={styles.infoCard}>
//         <Text style={styles.infoTitle}>Your Location</Text>
//         {loadingAddress ? (
//           <ActivityIndicator size="small" color="#FF7F00" />
//         ) : (
//           <Text style={styles.infoText}>
//             {address ||
//               `${userLocation.latitude.toFixed(
//                 6
//               )}, ${userLocation.longitude.toFixed(6)}`}
//           </Text>
//         )}
//         <Text style={styles.infoText}>
//           Risky Areas Nearby: {riskyAreas.length}
//         </Text>
//       </View>

//       {/* Map */}
//       <MapView
//         style={styles.map}
//         provider={PROVIDER_GOOGLE}
//         region={{
//           latitude: userLocation.latitude,
//           longitude: userLocation.longitude,
//           latitudeDelta: 0.01,
//           longitudeDelta: 0.01,
//         }}
//         showsUserLocation={true}
//         showsMyLocationButton={true}
//       >
//         {riskyAreas.map((area, index) => (
//           <Marker
//             key={index}
//             coordinate={{ latitude: area.latitude, longitude: area.longitude }}
//             title={area.name || 'Risky Area'}
//             description={area.description || 'Stay away from this area'}
//             pinColor="red"
//           />
//         ))}

//         {riskyAreas.map((area, index) => (
//           <Circle
//             key={`circle-${index}`}
//             center={{ latitude: area.latitude, longitude: area.longitude }}
//             radius={100}
//             strokeColor="rgba(255,0,0,0.5)"
//             fillColor="rgba(255,0,0,0.2)"
//           />
//         ))}
//       </MapView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },

//   infoCard: {
//     position: 'absolute',
//     top: 16,
//     left: 16,
//     right: 16,
//     backgroundColor: '#fff',
//     padding: 16,
//     borderRadius: 12,
//     elevation: 4,
//     shadowColor: '#000',
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     shadowOffset: { width: 0, height: 2 },
//     zIndex: 10,
//   },

//   infoTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 8,
//   },

//   infoText: {
//     fontSize: 14,
//     color: '#555',
//     marginBottom: 4,
//   },

//   map: {
//     flex: 1,
//     width: '100%',
//     height: '100%',
//   },
// });
