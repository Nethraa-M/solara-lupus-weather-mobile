import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import styles from './styles';

const API_URL = 'https://lupus-advisor-service.onrender.com/recommendation';


// Tab button component
function TabButton({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tabButton, active && styles.tabButtonActive]}
    >
      <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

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


// Personal Weather Settings Card
function SettingsCard({ uvSensitivity, setUvSensitivity, coldThreshold, setColdThreshold, heatThreshold, setHeatThreshold, onReset, onUpdate, updating, fetchSuccessful }) {
  const [open, setOpen] = useState(false);
  
  const handleToggle = () => {
    setOpen(o => !o);
  };

  const handleUpdateWithCollapse = () => {
    setOpen(false);
    onUpdate();
  };
  
  return (
    <View style={styles.card}>
      <Pressable onPress={handleToggle} style={styles.cardHeader}>
        <Text style={styles.cardTitle}>My Weather Preferences</Text>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {!open && (
        <View style={styles.cardBody}>
          <Text style={styles.cardRow}>
            UV {uvSensitivity} • Cold below {coldThreshold}°F • Heat above {heatThreshold}°F
          </Text>
        </View>
      )}
      <View style={{ maxHeight: open ? 500 : 0, overflow: 'hidden' }}>
        <View style={styles.settingsCardBody}>
          <View style={styles.sliderContainer}>
            <View style={styles.sliderLabelRow}>
              <Text style={styles.settingLabel}>Alert me when UV reaches:</Text>
              <Text style={styles.sliderValue}>{uvSensitivity}</Text>
            </View>
            <View style={styles.sliderRowWithRange}>
              <Text style={styles.sliderRangeText}>1</Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={uvSensitivity}
                onValueChange={(value) => setUvSensitivity(Math.round(value))}
                minimumTrackTintColor="#9f7aea"
                maximumTrackTintColor="#e0e0e0"
                thumbTintColor="#9f7aea"
              />
              <Text style={styles.sliderRangeText}>10</Text>
            </View>
          </View>
          <View style={styles.sliderContainer}>
            <View style={styles.sliderLabelRow}>
              <Text style={styles.settingLabel}>Alert me when temperature falls below:</Text>
              <Text style={styles.sliderValue}>{coldThreshold}°F</Text>
            </View>
            <View style={styles.sliderRowWithRange}>
              <Text style={styles.sliderRangeText}>0°F</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={50}
                step={1}
                value={coldThreshold}
                onValueChange={(value) => setColdThreshold(Math.round(value))}
                minimumTrackTintColor="#9f7aea"
                maximumTrackTintColor="#e0e0e0"
                thumbTintColor="#9f7aea"
              />
              <Text style={styles.sliderRangeText}>50°F</Text>
            </View>
          </View>
          <View style={styles.sliderContainer}>
            <View style={styles.sliderLabelRow}>
              <Text style={styles.settingLabel}>Alert me when temperature reaches:</Text>
              <Text style={styles.sliderValue}>{heatThreshold}°F</Text>
            </View>
            <View style={styles.sliderRowWithRange}>
              <Text style={styles.sliderRangeText}>70°F</Text>
              <Slider
                style={styles.slider}
                minimumValue={70}
                maximumValue={120}
                step={1}
                value={heatThreshold}
                onValueChange={(value) => setHeatThreshold(Math.round(value))}
                minimumTrackTintColor="#9f7aea"
                maximumTrackTintColor="#e0e0e0"
                thumbTintColor="#9f7aea"
              />
              <Text style={styles.sliderRangeText}>120°F</Text>
            </View>
          </View>
          <View style={styles.settingsInfoBox}>
            <Text style={styles.settingsInfoText}>
              Only days that exceed your selected thresholds will appear below.
            </Text>
          </View>
          <View style={styles.settingsButtonRow}>
            <Pressable onPress={onReset} style={styles.settingsResetButton}>
              <Text style={styles.settingsResetButtonText}>Reset</Text>
            </Pressable>
            <Pressable 
              onPress={handleUpdateWithCollapse} 
              style={[styles.updateButton, updating && styles.buttonDisabled]}
              disabled={updating}
            >
              <Text style={styles.updateButtonText}>
                {updating ? 'Updating...' : 'Update Forecast'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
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
  const [researchPapers, setResearchPapers] = useState(null);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState(null);
  const [activeTab, setActiveTab] = useState('weather');
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [uvSensitivity, setUvSensitivity] = useState(4);
  const [coldThreshold, setColdThreshold] = useState(32);
  const [heatThreshold, setHeatThreshold] = useState(85);
  const [lastScrollTrigger, setLastScrollTrigger] = useState(0);
  const [loadingText, setLoadingText] = useState('Checking your weather risks...');

  // Update loading message after 3 seconds
  useEffect(() => {
    if (!loading) return;
    setLoadingText('Checking your weather risks...');
    const timer = setTimeout(() => {
      setLoadingText('Preparing your recommendations...');
    }, 3000);
    return () => clearTimeout(timer);
  }, [loading]);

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

        // Reverse geocode for human readable format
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

  // load research papers when Research tab is opened
  useEffect(() => {
    if (activeTab === 'research' && !researchPapers && !researchLoading && !researchError) {
      setCurrentPage(1);
      handleResearchInsights(1);
    }
  }, [activeTab]);

  // load weather when Weather tab is opened and location is available
  useEffect(() => {
    if (activeTab === 'weather' && coords && !report && !loading) {
      handleFetch();
    }
  }, [activeTab, coords]);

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
        body: JSON.stringify({ 
          latitude: coords.latitude, 
          longitude: coords.longitude,
          uv_sensitivity: uvSensitivity,
          cold_threshold: coldThreshold,
          heat_threshold: heatThreshold,
        }),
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

  async function handleResearchInsights(page = currentPage, search = activeSearch) {
    const isFirstPage = page === 1;
    if (isFirstPage) {
      setResearchLoading(true);
      setResearchError(null);
      setResearchPapers(null);
    } else {
      setLoadingMore(true);
    }

    try {
      let url = `https://lupus-advisor-service.onrender.com/research-papers?page=${page}`;
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      const resp = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });
      if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
      const data = await resp.json();
      if (!data.papers || !Array.isArray(data.papers)) throw new Error('Unexpected response format.');
      
      if (isFirstPage) {
        // first page
        const limitedPapers = data.papers.slice(0, 10);
        setResearchPapers(limitedPapers);
      } else {
        // next pages
        setResearchPapers(prev => [...prev, ...data.papers.slice(0, 10)]);
      }
      setCurrentPage(page);
    } catch (e) {
      if (isFirstPage) {
        setResearchError(e.message ?? 'Failed to fetch research papers. Please try again.');
      }
    } finally {
      if (isFirstPage) {
        setResearchLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  }

  const handleScroll = (event) => {
    if (!researchPapers || researchPapers.length === 0 || loadingMore || researchLoading) {
      return;
    }

    const now = Date.now();
    if (now - lastScrollTrigger < 2000) {
      return;
    }

    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;

    if (distanceFromBottom < 100) {
      setLastScrollTrigger(now);
      handleResearchInsights(currentPage + 1, activeSearch);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      setActiveSearch(searchTerm.trim());
      setCurrentPage(1);
      setResearchLoading(true);
      setResearchError(null);
      setResearchPapers(null);
      
      try {
        const url = `https://lupus-advisor-service.onrender.com/research-papers?page=1&search=${encodeURIComponent(searchTerm.trim())}`;
        const resp = await fetch(url, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        });
        if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
        const data = await resp.json();
        if (!data.papers || !Array.isArray(data.papers)) throw new Error('Unexpected response format.');
        
        const limitedPapers = data.papers.slice(0, 10);
        setResearchPapers(limitedPapers);
      } catch (e) {
        setResearchError(e.message ?? 'Failed to fetch research papers. Please try again.');
      } finally {
        setResearchLoading(false);
      }
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setActiveSearch('');
    setCurrentPage(1);
    setResearchLoading(true);
    setResearchError(null);
    setResearchPapers(null);
    handleResearchInsights(1, '');
  };

  const handleResetSettings = () => {
    setUvSensitivity(4);
    setColdThreshold(32);
    setHeatThreshold(85);
  };

  const handleUpdateForecast = () => {
    handleFetch();
  };

  const analysis = report?.ai_analysis ?? {};

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <ScrollView 
          contentContainerStyle={styles.container}
          onScroll={handleScroll}
          scrollEventThrottle={1000}
        >
          {/* Header */}
          <Text style={styles.title}>Your Lupus Assistant</Text>

          {/* Location */}
          {locationText && (
            <Text style={styles.locationText}>📍 {locationText}</Text>
          )}

          {/* Tabs */}
          <View style={styles.tabContainer}>
            <TabButton
              label="Weather"
              active={activeTab === 'weather'}
              onPress={() => setActiveTab('weather')}
            />
            <TabButton
              label="Research"
              active={activeTab === 'research'}
              onPress={() => setActiveTab('research')}
            />
          </View>

          {/* Weather Tab */}
          {activeTab === 'weather' && (
            <>
              {loading && (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#9f7aea" />
                  <Text style={styles.loadingText}>{loadingText}</Text>
                </View>
              )}

              {error && <Text style={styles.errorText}>{error}</Text>}

              <SettingsCard
                uvSensitivity={uvSensitivity}
                setUvSensitivity={setUvSensitivity}
                coldThreshold={coldThreshold}
                setColdThreshold={setColdThreshold}
                heatThreshold={heatThreshold}
                setHeatThreshold={setHeatThreshold}
                onReset={handleResetSettings}
                onUpdate={handleUpdateForecast}
                updating={loading}
              />

              {report && (
                <>
                  <Text style={styles.sectionTitle}>7-Day Weather Summary for Lupus Care</Text>
                  {analysis.daily_insights?.length > 0 ? (
                    <>
                      <Text style={styles.summary}>{analysis.weekly_summary}</Text>
                      <Text style={styles.sectionTitle}>Days Needing Extra Care</Text>
                      {analysis.daily_insights.map((day, i) => (
                        <DayCard key={i} day={day} />
                      ))}
                    </>
                  ) : (
                    <View style={styles.noAlertsCard}>
                      <Text style={styles.noAlertsTitle}>No weather alerts this week</Text>
                      <Text style={styles.noAlertsText}>{analysis.weekly_summary}</Text>
                    </View>
                  )}
                </>
              )}
            </>
          )}

          {/* Research Tab */}
          {activeTab === 'research' && (
            <>
              {!selectedPaper ? (
                <>
                  {/* Search Box */}
                  <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                      <TextInput
                        style={styles.searchInput}
                        placeholder="Search papers..."
                        placeholderTextColor="#999"
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                      />
                      {searchTerm ? (
                        <Pressable
                          onPress={() => setSearchTerm('')}
                          style={styles.clearButton}
                        >
                          <Text style={styles.clearButtonText}>✕</Text>
                        </Pressable>
                      ) : (
                        <Pressable
                          onPress={handleSearch}
                          style={styles.searchButton}
                        >
                          <Text style={styles.searchButtonIcon}></Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {activeSearch && (
                    <View style={styles.activeSearchContainer}>
                      <Text style={styles.activeSearchText}>
                        Searching for: <Text style={styles.bold}>"{activeSearch}"</Text>
                      </Text>
                      <Pressable onPress={handleClearSearch} style={styles.resetButton}>
                        <Text style={styles.resetButtonText}>Clear Search</Text>
                      </Pressable>
                    </View>
                  )}

                  {researchLoading && (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator size="small" color="#9f7aea" />
                      <Text style={styles.loadingText}>Fetching research papers…</Text>
                    </View>
                  )}

                  {researchError && <Text style={styles.errorText}>{researchError}</Text>}

                  {researchPapers && researchPapers.length > 0 && (
                    <>
                      <Text style={styles.sectionTitle}>Research Papers</Text>
                      {researchPapers.map((paper, i) => (
                        <Pressable key={i} onPress={() => setSelectedPaper(paper)}>
                          <View style={styles.paperCard}>
                            {/* <Text style={styles.paperNumber}>{i + 1}.</Text> */}
                            <Text style={styles.paperTitle}>{paper.title}</Text>
                            {paper.publication_date && (
                              <Text style={styles.paperMeta}>🗓️ {paper.publication_date}</Text>
                            )}
                            {/* {paper.venue && (
                              <Text style={styles.paperMeta} {paper.venue}</Text>
                            )} */}
                            <Text style={styles.viewDetailsLink}>View Details →</Text>
                          </View>
                        </Pressable>
                      ))}
                      
                      {loadingMore && (
                        <View style={styles.bottomLoadingRow}>
                          <ActivityIndicator size="small" color="#9f7aea" />
                          <Text style={styles.loadingText}>Loading more papers…</Text>
                        </View>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  <Pressable
                    onPress={() => setSelectedPaper(null)}
                    style={styles.backButton}
                  >
                    <Text style={styles.backButtonText}>← Back</Text>
                  </Pressable>

                  <Text style={styles.detailTitle}>{selectedPaper.title}</Text>

                  {selectedPaper.venue && (
                    <Text style={styles.detailVenue}>{selectedPaper.venue}</Text>
                  )}
                  {selectedPaper.publication_date && (
                    <Text style={styles.detailDate}>{selectedPaper.publication_date}</Text>
                  )}

                  <View style={styles.divider} />

                  {selectedPaper.ai_summary && (
                    <>
                      <Text style={styles.detailSectionTitle}>Summary</Text>
                      <Text style={styles.detailText}>{selectedPaper.ai_summary}</Text>
                      <View style={styles.divider} />
                    </>
                  )}

                  {selectedPaper.key_findings && selectedPaper.key_findings.length > 0 && (
                    <>
                      <Text style={styles.detailSectionTitle}>Key Findings</Text>
                      {selectedPaper.key_findings.map((finding, i) => (
                        <Text key={i} style={styles.findingItem}>• {finding}</Text>
                      ))}
                      <View style={styles.divider} />
                    </>
                  )}

                  {selectedPaper.tags && selectedPaper.tags.length > 0 && (
                    <>
                      <Text style={styles.detailSectionTitle}>Topics</Text>
                      <View style={styles.tagsContainer}>
                        {selectedPaper.tags.map((tag, i) => (
                          <Text key={i} style={styles.tag}>#{tag}</Text>
                        ))}
                      </View>
                      <View style={styles.divider} />
                    </>
                  )}

                  {selectedPaper.url && (
                    <Pressable
                      onPress={() => {
                        Linking.openURL(selectedPaper.url);
                      }}
                      style={styles.readButton}
                    >
                      <Text style={styles.readButtonText}>Read Full Paper</Text>
                    </Pressable>
                  )}
                </>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

