import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import polyline from '@mapbox/polyline';
import { SHOP_INFO } from '../../../utils/constants';

const MapPreview = ({ destination }) => {
  const [routeCoords, setRouteCoords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!destination || !destination.latitude || !destination.longitude) {
      setRouteCoords([]);
      return;
    }
    fetchRoute(destination.latitude, destination.longitude);
  }, [destination]);

  const fetchRoute = async (destLat, destLon) => {
    setLoading(true);
    setError(null);
    try {
      const osrmUrl = `http://router.project-osrm.org/route/v1/driving/${SHOP_INFO.coords.longitude},${SHOP_INFO.coords.latitude};${destLon},${destLat}?overview=full&geometries=polyline`;
      const osrmRes = await fetch(osrmUrl);
      const osrmData = await osrmRes.json();

      if (osrmData.routes && osrmData.routes.length > 0) {
        const encodedPolyline = osrmData.routes[0].geometry;
        const decoded = polyline.decode(encodedPolyline);
        const coords = decoded.map(point => ({ latitude: point[0], longitude: point[1] }));
        setRouteCoords(coords);
      } else {
        throw new Error('Không thể tìm thấy tuyến đường');
      }
    } catch (e) {
      console.log('Map Error:', e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
            body { padding: 0; margin: 0; }
            #map { width: 100%; height: 100vh; }
        </style>
    </head>
    <body>
        <div id="map"></div>
        <script>
            var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([${SHOP_INFO.coords.latitude}, ${SHOP_INFO.coords.longitude}], 14);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
            
            var shopIcon = L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
            });
            var destIcon = L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
            });

            var shopMarker = L.marker([${SHOP_INFO.coords.latitude}, ${SHOP_INFO.coords.longitude}], {icon: shopIcon}).addTo(map);
            
            ${destination ? `
            var destMarker = L.marker([${destination.latitude}, ${destination.longitude}], {icon: destIcon}).addTo(map);
            ` : ''}

            ${routeCoords.length > 0 ? `
            var latlngs = ${JSON.stringify(routeCoords.map(c => [c.latitude, c.longitude]))};
            var polyline = L.polyline(latlngs, {color: '#0EA5E9', weight: 4}).addTo(map);
            map.fitBounds(polyline.getBounds(), { padding: [30, 30] });
            ` : ''}
        </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="small" color="#059669" />
          <Text style={styles.overlayText}>Đang vẽ tuyến đường...</Text>
        </View>
      )}
      {error && !loading && (
        <View style={styles.overlayError}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      <WebView
        source={{ html: htmlContent }}
        style={styles.map}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 200,
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center', alignItems: 'center', zIndex: 10
  },
  overlayText: { marginTop: 8, fontSize: 13, color: '#1E293B', fontWeight: '600' },
  overlayError: {
    position: 'absolute', top: 0, left: 0, right: 0,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    padding: 8, zIndex: 10, alignItems: 'center'
  },
  errorText: { color: '#FFF', fontSize: 12, fontWeight: '600' }
});

export default MapPreview;
