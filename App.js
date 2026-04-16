import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import styles from './styles';

const API_URL = 'https://lupus-advisor-service.onrender.com/recommendation';

// Collapsible day card 
function DayCard({ day }) {
  const [open, setOpen] = useState(false);
  const label = `${day.emoji ?? '⚠️'} ${day.date ?? ''}`.trim();
  const tmin = day.temp_min_f;
  const tmax = day.temp_max_f;
  let tempLine = null;
  if (tmin && tmax) tempLine = `🌡️  Low: ${tmin}  |  High: ${tmax}`;
  else if (tmax)    tempLine = `🌡️  High: ${tmax}`;
  else if (tmin)    tempLine = `🌡️  Low: ${tmin}`;

  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen(o => !o)} style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{label}</Text>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open && (
        <View style={styles.cardBody}>
          {day.risk      ? <Text style={styles.cardRow}><Text style={styles.bold}>Risk: </Text>{day.risk}</Text> : null}
          {tempLine      ? <Text style={styles.cardRow}>{tempLine}</Text> : null}
          {day.uv_index  ? <Text style={styles.cardRow}>☀️  Max UV Index: {day.uv_index}</Text> : null}
          {day.recommendation ? <Text style={styles.cardRow}><Text style={styles.bold}>💡 </Text>{day.recommendation}</Text> : null}
        </View>
      )}
    </View>
  );
}

// Main app 
export default function App() {
  const [locationText, setLocationText] = useState(null);
  const [coords, setCoords]             = useState(null);
  const [report, setReport]             = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  // Request location permission on mount and resolve coords
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied. Please enable it in Settings.');
        return;
      }
      try {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });

        // Reverse geocode for human readable label
        const places = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (places.length > 0) {
          const p = places[0];
          setLocationText([p.city, p.region, p.country].filter(Boolean).join(', '));
        } else {
          setLocationText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }
      } catch (e) {
        setError('Could not determine location. Please try again.');
      }
    })();
  }, []);

  async function handleFetch() {
    if (!coords) {
      Alert.alert('Location unavailable', 'Waiting for location. Please try again in a moment.');
      return;
    }
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }),
      });
      if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
      const data = await resp.json();
      if (!data.ai_analysis) throw new Error('Unexpected response format.');
      setReport({
        location: locationText,
        ai_analysis: data.ai_analysis,
      });
    } catch (e) {
      setError(e.message ?? 'Failed to fetch advice. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const analysis = report?.ai_analysis ?? {};

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <Text style={styles.title}>Lupus Weather Assistant 🌤️</Text>

          {/* Location */}
          {locationText && (
            <Text style={styles.locationText}>📍 {locationText}</Text>
          )}

          {/* Weather button */}
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleFetch}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Get My Lupus Weather Advice</Text>
          </Pressable>

          {/* Loading */}
          {loading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color="#5b8dd9" />
              <Text style={styles.loadingText}>Fetching advice… one moment please</Text>
            </View>
          )}

          {/* Error */}
          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Report */}
          {report && (
            <>
              <Text style={styles.sectionTitle}>7 Days Weather Summary for Lupus Care</Text>
              <Text style={styles.summary}>{analysis.weekly_summary}</Text>

              {analysis.daily_insights?.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Days Needing Extra Care</Text>
                  {analysis.daily_insights.map((day, i) => (
                    <DayCard key={i} day={day} />
                  ))}
                </>
              )}

              {analysis.general_tips?.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>General Tips</Text>
                  {analysis.general_tips.map((tip, i) => (
                    <Text key={i} style={styles.tip}>✅  {tip}</Text>
                  ))}
                </>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

