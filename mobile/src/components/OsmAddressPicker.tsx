import React, { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { MapPin, Navigation } from 'lucide-react-native';
import { useAppTheme } from '../context/ThemeContext';

interface OsmAddressPickerProps {
  latitude: number;
  longitude: number;
  onSelectLocation: (lat: number, lng: number, resolvedAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }) => void;
}

export function OsmAddressPicker({
  latitude,
  longitude,
  onSelectLocation,
}: OsmAddressPickerProps) {
  const { theme } = useAppTheme();
  const [locating, setLocating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const leafletHtml = useMemo(
    () => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map').setView([${latitude}, ${longitude}], 14);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
          }).addTo(map);
          let marker = L.marker([${latitude}, ${longitude}], { draggable: true }).addTo(map);
          function emit(lat, lng) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ lat, lng }));
            }
          }
          map.on('click', function(e) {
            marker.setLatLng(e.latlng);
            emit(e.latlng.lat, e.latlng.lng);
          });
          marker.on('dragend', function() {
            const p = marker.getLatLng();
            emit(p.lat, p.lng);
          });
        </script>
      </body>
      </html>
    `,
    [latitude, longitude]
  );

  const reverseGeocodeNominatim = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        { headers: { 'User-Agent': 'AquaPureEcommerceApp/1.0' } }
      );
      if (!res.ok) return undefined;
      const data = await res.json();
      const addr = data.address ?? {};
      return {
        line1: [addr.house_number, addr.road, addr.suburb || addr.neighbourhood]
          .filter(Boolean)
          .join(', '),
        city: addr.city || addr.town || addr.village || addr.county || '',
        state: addr.state || '',
        pincode: addr.postcode || '',
      };
    } catch {
      return undefined;
    }
  };

  const handleUseGps = async () => {
    setLocating(true);
    setStatusMsg(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setStatusMsg('Location permission denied. Tap map or type address.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const resolved = await reverseGeocodeNominatim(lat, lng);
      onSelectLocation(lat, lng, resolved);
      setStatusMsg('GPS location pinned on OpenStreetMap.');
    } catch {
      setStatusMsg('Could not read GPS. Tap map or enter address manually.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={[styles.container, { borderColor: theme.border, backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <MapPin size={16} color={theme.primary} />
          <Text style={[styles.title, { color: theme.text }]}>
            OpenStreetMap Pin ({latitude.toFixed(4)}, {longitude.toFixed(4)})
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleUseGps}
          disabled={locating}
          style={[styles.gpsBtn, { backgroundColor: theme.aquaSoft }]}
        >
          <Navigation size={13} color={theme.primaryDark} />
          <Text style={[styles.gpsText, { color: theme.primaryDark }]}>
            {locating ? 'Locating...' : 'Use GPS'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.mapBox}>
        {Platform.OS === 'web' ? (
          <iframe
            title="AquaPure OpenStreetMap"
            style={{ width: '100%', height: '100%', border: 'none' }}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.02}%2C${
              latitude - 0.02
            }%2C${longitude + 0.02}%2C${latitude + 0.02}&layer=mapnik&marker=${latitude}%2C${longitude}`}
          />
        ) : (
          <WebView
            originWhitelist={['*']}
            source={{ html: leafletHtml }}
            style={{ flex: 1 }}
            onMessage={async (event) => {
              try {
                const { lat, lng } = JSON.parse(event.nativeEvent.data);
                const resolved = await reverseGeocodeNominatim(lat, lng);
                onSelectLocation(lat, lng, resolved);
              } catch {
                // ignore malformed message
              }
            }}
          />
        )}
      </View>
      {statusMsg && (
        <Text style={[styles.note, { color: theme.textMuted }]}>{statusMsg}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  gpsText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mapBox: {
    height: 190,
    width: '100%',
    backgroundColor: '#E2E8F0',
  },
  note: {
    fontSize: 11,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
