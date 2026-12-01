import React, { useCallback, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';

import { API_URL } from '../utils/config';

const API = API_URL;

// Backend: GET <API>/registration/search?code=TN41   or   ?city=Pollachi
const RTO_SEARCH_URL = `${API}/registration/search`;

// A state name lists many offices, so they are shown 30 at a time.
const PAGE_SIZE = 30;

// "TN41" -> "TN 41", "TN1" -> "TN 01", "HP08AA" -> "HP 08 AA"
const formatPlate = (code) => {
  const match = String(code || '')
    .toUpperCase()
    .match(/^([A-Z]{2})(\d{1,3})([A-Z]{0,2})$/);

  if (!match) return String(code || '');

  const [, state, number, letters] = match;
  const num = state === 'DL' ? number : number.padStart(2, '0');

  return `${state} ${num}${letters ? ` ${letters}` : ''}`;
};

const PlateBadge = ({ code }) => (
  <View style={styles.plate}>
    <View style={styles.plateStrip}>
      <Text style={styles.plateStripText}>IND</Text>
    </View>

    <Text style={styles.plateText}>{formatPlate(code)}</Text>
  </View>
);

const ResultCard = ({ item }) => {
  const codes = Array.isArray(item.registrationCodes)
    ? item.registrationCodes
    : [];

  const showOffice =
    item.officeName &&
    String(item.officeName).toLowerCase() !==
      String(item.city || '').toLowerCase();

  return (
    <View style={styles.resultCard}>
      <View style={styles.plateColumn}>
        {codes.slice(0, 3).map((code) => (
          <PlateBadge key={code} code={code} />
        ))}
      </View>

      <View style={styles.resultInfo}>
        <Text style={styles.resultCity} numberOfLines={2}>
          {item.city || item.officeName}
        </Text>

        {showOffice ? (
          <Text style={styles.resultOffice} numberOfLines={2}>
            {item.officeName}
          </Text>
        ) : null}

        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              📍 {item.stateName}
              {item.stateCode ? ` (${item.stateCode})` : ''}
            </Text>
          </View>

          {item.district ? (
            <View style={[styles.pill, styles.pillSoft]}>
              <Text style={styles.pillText}>{item.district}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
};

// One labelled search field with its own button.
const SearchField = ({
  label,
  value,
  onChangeText,
  onSubmit,
  placeholder,
  autoCapitalize,
  loading,
}) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>

    <View style={styles.fieldRow}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#98A2B3"
        autoCorrect={false}
        autoCapitalize={autoCapitalize}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        accessibilityLabel={label}
      />

      <TouchableOpacity
        style={styles.searchButton}
        onPress={onSubmit}
        activeOpacity={0.85}
        disabled={loading}
        accessibilityLabel={`Search by ${label}`}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.searchButtonText}>Search</Text>
        )}
      </TouchableOpacity>
    </View>
  </View>
);

export default function RTOSearch() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [plate, setPlate] = useState('');
  const [city, setCity] = useState('');

  // Which field was searched last: 'code' | 'city' | null
  const [activeField, setActiveField] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [fallback, setFallback] = useState(null);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Only the newest request may update the screen.
  const requestId = useRef(0);

  const runSearch = useCallback(async (field, raw) => {
    const text = String(raw || '').trim();

    if (text.length < 2) {
      setError(
        field === 'code'
          ? 'Enter a plate code, for example TN 41.'
          : 'Enter at least 2 letters of the city or state name.'
      );
      setResults([]);
      setFallback(null);
      setSearched(null);
      setActiveField(field);
      return;
    }

    const id = requestId.current + 1;
    requestId.current = id;

    try {
      setActiveField(field);
      setLoading(true);
      setError('');

      const url = `${RTO_SEARCH_URL}?${field}=${encodeURIComponent(text)}`;
      const response = await fetch(url);

      // A wrong address gives an HTML page, not JSON. Read it as text first
      // so the person sees a clear message and not a parsing error.
      const raw = await response.text();
      let data = null;

      try {
        data = JSON.parse(raw);
      } catch (parseError) {
        data = null;
      }

      if (id !== requestId.current) return;

      if (!data) {
        console.log('RTO SEARCH: not JSON from', url, response.status);

        throw new Error(
          response.status === 404
            ? 'RTO search is not available on the server (404). Please check the server.'
            : `Server error (${response.status}). Please try again.`
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to search RTO');
      }

      setResults(Array.isArray(data.results) ? data.results : []);
      setFallback(data.stateFallback || null);
      setSearched({ text, field });
      setVisible(PAGE_SIZE);
    } catch (err) {
      if (id !== requestId.current) return;

      console.log('RTO SEARCH ERROR:', err);

      setResults([]);
      setFallback(null);
      setSearched(null);
      setError(
        err instanceof TypeError
          ? 'Unable to connect to CARVIO server.'
          : err.message || 'Unable to search RTO'
      );
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  // Typing in one field clears the other, so it is always clear
  // which field the result belongs to.
  const onPlateChange = (text) => {
    setPlate(text);
    if (text && city) setCity('');
  };

  const onCityChange = (text) => {
    setCity(text);
    if (text && plate) setPlate('');
  };

  const renderResult = () => {
    if (!activeField) return null;

    if (error) {
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateIcon}>⚠️</Text>
          <Text style={styles.stateText}>{error}</Text>
        </View>
      );
    }

    if (!searched) return null;

    if (results.length > 0) {
      return (
        <View>
          <Text style={styles.resultsCount}>
            {results.length} RTO {results.length === 1 ? 'office' : 'offices'}{' '}
            found for “{searched.text}”
          </Text>

          <View style={styles.resultsList}>
            {results.slice(0, visible).map((item, index) => (
              <ResultCard
                key={item._id || `${item.stateCode}-${index}`}
                item={item}
              />
            ))}
          </View>

          {results.length > visible ? (
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => setVisible((previous) => previous + PAGE_SIZE)}
              activeOpacity={0.85}
            >
              <Text style={styles.moreButtonText}>
                Show more ({results.length - visible} left)
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      );
    }

    if (fallback) {
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateIcon}>ℹ️</Text>

          <Text style={styles.stateTitle}>
            {fallback.stateName} ({fallback.stateCode})
          </Text>

          <Text style={styles.stateText}>
            This code belongs to {fallback.stateName}, but we do not have the
            office details for it yet.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateIcon}>🔎</Text>
        <Text style={styles.stateTitle}>No RTO found</Text>
        <Text style={styles.stateText}>
          Check the {searched.field === 'code' ? 'plate code' : 'city or state name'}{' '}
          and try again.
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.fields, isMobile && styles.fieldsMobile]}>
        <SearchField
          label="Plate code"
          value={plate}
          onChangeText={onPlateChange}
          onSubmit={() => runSearch('code', plate)}
          placeholder="TN 41"
          autoCapitalize="characters"
          loading={loading && activeField === 'code'}
        />

        <SearchField
          label="City or state name"
          value={city}
          onChangeText={onCityChange}
          onSubmit={() => runSearch('city', city)}
          placeholder="Pollachi / Odisha"
          autoCapitalize="words"
          loading={loading && activeField === 'city'}
        />
      </View>

      {renderResult()}

      {searched ? (
        <Text style={styles.credit}>Data: Wikipedia (CC BY-SA) · VAHAN</Text>
      ) : null}
    </View>
  );
}

const NAVY = '#0F1C45';
const NAVY_SOFT = '#12224F';
const BLUE = '#2F6FED';
const BORDER = '#E4EAF4';

const noOutline = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },

  /* Two search fields */
  fields: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
  },
  fieldsMobile: { flexDirection: 'column', gap: 12 },

  fieldWrap: {
    flex: 1,
    minWidth: 0,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: NAVY_SOFT,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    minWidth: 0,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C9D4EE',
    backgroundColor: '#F8FAFD',
    fontSize: 15,
    fontWeight: '600',
    color: '#1B2A4E',
    ...noOutline,
  },
  searchButton: {
    height: 48,
    minWidth: 84,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: NAVY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },

  /* Results */
  resultsCount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7A99',
    marginBottom: 12,
  },
  resultsList: { gap: 12 },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  plateColumn: { gap: 6, alignItems: 'center' },
  resultInfo: { flex: 1, minWidth: 0 },
  resultCity: { fontSize: 17, fontWeight: '800', color: NAVY_SOFT },
  resultOffice: {
    marginTop: 3,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#667085',
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#F1F5FF',
  },
  pillSoft: { backgroundColor: '#F4F6FB' },
  pillText: { fontSize: 12, fontWeight: '600', color: '#34466D' },

  /* Number plate badge */
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: NAVY_SOFT,
    backgroundColor: '#FFFFFF',
  },
  plateStrip: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingHorizontal: 4,
    backgroundColor: '#1F4FBF',
  },
  plateStripText: { color: '#FFFFFF', fontSize: 7, fontWeight: '800' },
  plateText: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#111827',
  },

  moreButton: {
    alignSelf: 'center',
    minHeight: 46,
    justifyContent: 'center',
    marginTop: 16,
    paddingHorizontal: 28,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: NAVY_SOFT,
    backgroundColor: '#FFFFFF',
  },
  moreButtonText: { color: NAVY_SOFT, fontSize: 14, fontWeight: '800' },

  /* States */
  stateBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  stateIcon: { fontSize: 38, marginBottom: 8 },
  stateTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: NAVY_SOFT,
    marginTop: 4,
    textAlign: 'center',
  },
  stateText: {
    fontSize: 13.5,
    color: '#667085',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    maxWidth: 340,
  },

  credit: {
    marginTop: 18,
    fontSize: 11,
    color: '#98A2B3',
    textAlign: 'center',
  },
});