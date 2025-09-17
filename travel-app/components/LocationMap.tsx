import React from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { useGeo } from '../context/GeoContext';

export default function LocationMap() {
  const { userLocation, riskyAreas } = useGeo();

  if (!userLocation) return null;

  return (
    <MapView
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      region={{
        ...userLocation,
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
          title={area.name}
          description={area.description}
          pinColor="red"
        />
      ))}

      {riskyAreas.map((area, index) => (
        <Circle
          key={`circle-${index}`}
          center={{ latitude: area.latitude, longitude: area.longitude }}
          radius={100} // geofence radius
          strokeColor="rgba(255,0,0,0.5)"
          fillColor="rgba(255,0,0,0.2)"
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, width: '100%', height: '100%' },
});
