import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { INDIA_LOCATIONS, POPULAR_CITIES, searchLocations } from './indiaLocations';
import { BRAND_CATEGORIES, getBrandColor } from '../utils/brands';

const isWeb = Platform.OS === 'web';

const PINK = '#FFD6E8';
const PINK_SOFT = '#FFF0F6';
const SKY = '#CDE7FF';
const SKY_SOFT = '#EEF7FF';
const VIOLET = '#B57EDC';
const VIOLET_DARK = '#5B2A86';
const VIOLET_SOFT = '#F1E8FC';
const WHITE = '#FFFFFF';
const TEXT = '#2E1A47';
const MUTED = '#7A6A8F';

// Alert.alert does nothing on react-native-web, so use window.alert there.
const notify = (title, message) => {
  if (isWeb) {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const FILTER_KEYS = {
  minPrice: 'minPrice',
  maxPrice: 'maxPrice',
  fuel: 'fuelType',
  vehicleType: 'vehicleType',
  city: 'city',
};

// Union Territories (listed right after Tamil Nadu).
const UT_NAMES = [
  'Puducherry',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Chandigarh',
  'Andaman and Nicobar Islands',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Lakshadweep',
];

// Tamil Nadu first, then the Union Territories, then all other states.
// Every state / UT with its districts and cities comes from indiaLocations.js.
const STATE_CITIES = (() => {
  const groups = INDIA_LOCATIONS.map((st) => ({
    state: st.name,
    ut: UT_NAMES.includes(st.name),
    cities: Array.from(new Set(st.cities)),
  }));

  return [
    ...groups.filter((group) => group.state === 'Tamil Nadu'),
    ...groups.filter((group) => group.ut),
    ...groups.filter((group) => !group.ut && group.state !== 'Tamil Nadu'),
  ];
})();

const ALL_CITIES = Array.from(
  new Set(STATE_CITIES.flatMap((group) => group.cities))
);

const BUDGETS = [
  { label: 'Under ₹4L', min: 0, max: 400000, image: require('../assets/budget1.png') },
  { label: '₹4L – 9L', min: 400000, max: 900000, image: require('../assets/budget2.png') },
  { label: '₹9L – 15L', min: 900000, max: 1500000, image: require('../assets/budget3.png') },
  { label: '₹15 Lakhs+', min: 1500000, max: null, image: require('../assets/budget4.png') },
];

const FUELS = [
  {
    label: 'Petrol',
    value: 'Petrol',
    icon: '⛽',
  },
  {
    label: 'Diesel',
    value: 'Diesel',
    icon: '🛢️',
  },
  {
    label: 'CNG',
    value: 'CNG',
    icon: '🌿',
  },
];

const SLIDES = [
  {
    name: 'Cars',
    value: 'Car',
    line: 'Find your next drive',
    image: require('../assets/carimg.png'),
    ratio: 0.8,
    focusY: 0.75,
  },
  {
    name: 'Two Wheelers',
    value: 'Two Wheeler',
    line: 'Ride your freedom',
    image: require('../assets/towwheeler.png'),
    ratio: 0.8,
    focusY: 0.12,
  },
  {
    name: 'Commercial',
    value: 'Commercial Vehicle',
    line: 'Move your business',
    image: require('../assets/commercial.png'),
    ratio: 1.5,
    focusY: 0.5,
  },
];

function BrandSection({ onSelect }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  // Which vehicle type is open (null = all closed).
  const [openType, setOpenType] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const category = BRAND_CATEGORIES.find((item) => item.value === openType);
  const limit = isMobile ? 9 : 12;
  const visible = category
    ? showAll
      ? category.brands
      : category.brands.slice(0, limit)
    : [];

  const toggle = (value) => {
    setOpenType((current) => (current === value ? null : value));
    setShowAll(false);
  };

  return (
    <View style={bs.section}>
      <Text style={bs.title}>Select Your Brand</Text>
      <Text style={bs.subtitle}>Choose a vehicle type to see its brands</Text>

      <View style={bs.typeRow}>
        {BRAND_CATEGORIES.map((item) => {
          const active = item.value === openType;

          return (
            <Pressable
              key={item.value}
              onPress={() => toggle(item.value)}
              style={({ pressed }) => [
                bs.type,
                active && bs.typeActive,
                pressed && bs.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ expanded: active }}
              accessibilityLabel={`${item.label} brands`}
            >
              <Text style={bs.typeIcon}>{item.icon}</Text>
              <Text
                style={[bs.typeLabel, active && bs.typeTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {item.label}
              </Text>
              <Text style={[bs.typeMeta, active && bs.typeTextActive]}>
                {item.brands.length} brands {active ? '▴' : '▾'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {category ? (
        <View style={bs.panel}>
          <View style={bs.grid}>
            {visible.map((brand, index) => {
              const color = getBrandColor(index);

              return (
              <View key={brand.value} style={[bs.cell, !isMobile && bs.cellWide]}>
                <Pressable
                  onPress={() =>
                    onSelect({ brand: brand.value }, category.value)
                  }
                  style={({ pressed }) => [
                    bs.card,
                    { backgroundColor: color.soft, borderColor: color.main + '55' },
                    pressed && bs.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${brand.label} ${category.noun}s`}
                >
                  <View
                    style={[
                      bs.circle,
                      { backgroundColor: color.main },
                      brand.logo && bs.circleLogo,
                    ]}
                  >
                    {brand.logo ? (
                      <Image
                        source={brand.logo}
                        style={bs.logo}
                        resizeMode="contain"
                      />
                    ) : (
                      <Text style={bs.short}>{brand.short}</Text>
                    )}
                  </View>
                  <Text style={[bs.label, { color: color.main }]} numberOfLines={2}>
                    {brand.label}
                  </Text>
                </Pressable>
              </View>
              );
            })}
          </View>

          {category.brands.length > limit ? (
            <Pressable
              onPress={() => setShowAll((current) => !current)}
              style={({ pressed }) => [bs.more, pressed && bs.pressed]}
              accessibilityRole="button"
            >
              <Text style={bs.moreText}>
                {showAll
                  ? 'Show less ▴'
                  : `View all ${category.brands.length} brands ▾`}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Photo({ item }) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  const width = Math.max(box.width, box.height * item.ratio);
  const height = width / item.ratio;

  return (
    <View
      style={s.photoBox}
      onLayout={(event) => {
        const { width: w, height: h } = event.nativeEvent.layout;
        setBox({ width: w, height: h });
      }}
    >
      {box.width > 0 ? (
        <Image
          source={item.image}
          style={{
            position: 'absolute',
            width,
            height,
            left: (box.width - width) / 2,
            top: (box.height - height) * item.focusY,
          }}
          resizeMode="cover"
        />
      ) : null}
    </View>
  );
}

const SLIDE_MS = 3000;
const useNative = Platform.OS !== 'web';

function PhotoSlider({ wide }) {
  const [slide, setSlide] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fade.setValue(0);

    const animation = Animated.timing(fade, {
      toValue: 1,
      duration: 600,
      useNativeDriver: useNative,
    });

    animation.start();

    const timer = setTimeout(
      () => setSlide((current) => (current + 1) % SLIDES.length),
      SLIDE_MS
    );

    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [fade, slide]);

  const current = SLIDES[slide];

  const scale = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [1.06, 1],
  });

  return (
    <View style={[s.scene, wide && s.sceneWide]}>
      <Animated.View
        style={[s.slide, { opacity: fade, transform: [{ scale }] }]}
      >
        <Photo item={current} />
      </Animated.View>

      <View style={s.slideLabel}>
        <Text style={s.slideLabelText}>{current.name}</Text>
        <Text style={s.slideLine}>{current.line}</Text>
      </View>

      <View style={s.dotRow}>
        {SLIDES.map((item, index) => (
          <Pressable
            key={item.name}
            onPress={() => setSlide(index)}
            hitSlop={8}
            style={[s.dot, index === slide && s.dotActive]}
            accessibilityRole="button"
            accessibilityLabel={`Show ${item.name}`}
          />
        ))}
      </View>
    </View>
  );
}

export default function PremiumHero({
  setActiveTab,
  userName,
  onSearch,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isWideHero = width >= 900;

  const [cityPickerVisible, setCityPickerVisible] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  // The city chosen in the "Select city" page ('' = all cities).
  const [selectedCity, setSelectedCity] = useState('');
  const [detecting, setDetecting] = useState(false);
  // States that are expanded in the "Browse by state" list.
  const [openStates, setOpenStates] = useState({});

  const query = cityQuery.trim();

  // Typing a state name (English / Tamil / short form, e.g. "Andhra Pradesh",
  // "AP") lists every city of that state. Typing a city name lists the
  // matching cities.
  const searchResult = query
    ? searchLocations(query)
    : { states: [], cities: [] };

  const matchedStateNames = searchResult.states;

  const matchedGroups = query
    ? STATE_CITIES.map((group) => ({
        state: group.state,
        ut: group.ut,
        cities: searchResult.cities
          .filter((item) => item.state === group.state)
          .map((item) => item.name),
      })).filter((group) => group.cities.length > 0)
    : [];

  const matchedCities = matchedGroups.flatMap((group) => group.cities);

  const isStateName = matchedStateNames.length > 0;

  const hasExactMatch = ALL_CITIES.some(
    (city) => city.toLowerCase() === query.toLowerCase()
  );

  const toggleState = (state) =>
    setOpenStates((prev) => ({ ...prev, [state]: !prev[state] }));

  const renderCityRow = (state, city) => {
    const active = selectedCity === city;

    return (
      <Pressable
        key={`${state}-${city}`}
        onPress={() => selectCity(city)}
        style={({ pressed }) => [
          s.cityRow,
          active && s.cityRowActive,
          pressed && s.rowPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${city}, ${state}`}
      >
        <Text
          style={[
            s.cityRowText,
            active && s.cityRowTextActive,
          ]}
        >
          {city}
        </Text>

        {active ? <Text style={s.cityRowCheck}>✓</Text> : null}
      </Pressable>
    );
  };

  const closeCityPicker = () => {
    setCityPickerVisible(false);
    setCityQuery('');
  };

  // The chosen city is added to every search from this page.
  const searchWith = (filters) => {
    const merged = {
      ...(selectedCity ? { [FILTER_KEYS.city]: selectedCity } : {}),
      ...filters,
    };

    if (typeof onSearch === 'function') {
      onSearch(merged);
    } else if (typeof setActiveTab === 'function') {
      setActiveTab('BUY CARS');
    }
  };

  // Choosing a city only changes the city shown on the home page.
  // "Buy Cars" (and every other search) then uses it.
  const selectCity = (city) => {
    setSelectedCity(city);
    closeCityPicker();
  };

  // "Detect": ask the phone / browser for the location, find the place name
  // and match it with one of our cities.
  const detectCity = () => {
    if (detecting) return;

    const geo =
      typeof navigator !== 'undefined' ? navigator.geolocation : null;

    if (!geo) {
      notify(
        'Location not available',
        'Please choose your city from the list.'
      );
      return;
    }

    setDetecting(true);

    geo.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=en&lat=${latitude}&lon=${longitude}`
          );

          const data = await response.json();
          const address = data?.address || {};

          const names = [
            address.city,
            address.state_district,
            address.county,
            address.town,
            address.suburb,
            address.village,
            address.city_district,
          ]
            .filter(Boolean)
            .map((name) =>
              String(name).toLowerCase().replace(/ district$/, '').trim()
            );

          // Exact name first; otherwise a whole-word match (longest city
          // name first) so short names like "Una" or "Mau" don't match
          // inside other words.
          const escapeRegex = (text) =>
            text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

          let found = null;

          for (const name of names) {
            found = ALL_CITIES.find((city) => city.toLowerCase() === name);
            if (found) break;
          }

          if (!found) {
            const bySize = [...ALL_CITIES].sort((a, b) => b.length - a.length);

            for (const name of names) {
              found = bySize.find((city) =>
                new RegExp(`\\b${escapeRegex(city.toLowerCase())}\\b`).test(name)
              );
              if (found) break;
            }
          }

          if (found) {
            selectCity(found);
          } else {
            notify(
              'City not found',
              'We could not match your location. Please choose your city from the list.'
            );
          }
        } catch (err) {
          console.log('DETECT CITY ERROR:', err);
          notify(
            'Unable to detect',
            'Please choose your city from the list.'
          );
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetecting(false);
        notify(
          'Location permission needed',
          'Please allow location access, or choose your city from the list.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const searchBudget = (budget) => {
    searchWith({
      [FILTER_KEYS.vehicleType]: 'Car',
      budget: {
        min: budget.min,
        max: budget.max,
      },
    });
  };

  const submitSearch = () => {
    Keyboard.dismiss();
    searchWith({ searchText: searchText.trim() });
  };

  const budgetCards = BUDGETS.map((budget) => (
    <Pressable
      key={budget.label}
      onPress={() => searchBudget(budget)}
      style={({ pressed }) => [
        s.budgetCard,
        isMobile ? s.budgetCardMobile : s.budgetCardWide,
        pressed && s.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Cars ${budget.label}`}
    >
      <Text style={s.budgetLabel}>{budget.label}</Text>

      <View style={s.budgetCarArea}>
        <Image
          source={budget.image}
          resizeMode="cover"
          style={s.budgetCarImage}
        />
      </View>
    </Pressable>
  ));

  return (
    <View style={s.page}>
      <View style={[s.content, !isMobile && s.contentWide]}>

        {/* HERO */}
        <View style={[s.hero, isWideHero && s.heroWide]}>
          <View style={isWideHero ? s.heroLeft : undefined}>
            {/* CITY SELECTOR */}
            <Pressable
              onPress={() => setCityPickerVisible(true)}
              style={({ pressed }) => [
                s.locationChip,
                pressed && s.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`City: ${selectedCity || 'not selected'}. Tap to change`}
            >
              <Text style={s.locationPin}>📍</Text>
              <Text style={s.locationText} numberOfLines={1}>
                {selectedCity || 'Select city'}
              </Text>
              <Text style={s.locationChevron}>▾</Text>
            </Pressable>

            <Text style={s.greeting} numberOfLines={1}>
              {userName ? `Hello, ${userName} 👋` : 'Welcome to CARVIO 👋'}
            </Text>

            {isWideHero ? (
              <>
                <Text style={s.headline}>
                  Buy & sell vehicles with ease
                </Text>

                <Text style={s.subline}>
                  Choose your city, see the listings and chat directly with the
                  seller.
                </Text>
              </>
            ) : null}

            <View style={s.switchBox}>
              <Pressable
                onPress={() => searchWith({})}
                style={({ pressed }) => [
                  s.switchButton,
                  s.buyButton,
                  pressed && s.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Buy Cars"
              >
                <Text style={s.switchIcon}>🚘</Text>
                <Text style={s.buyText}>Buy Cars</Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab?.('SELL CARS')}
                style={({ pressed }) => [
                  s.switchButton,
                  s.sellButton,
                  pressed && s.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Sell Cars. Post your vehicle"
              >
                <Text style={s.switchIcon}>🏷️</Text>
                <Text style={s.sellText}>Sell Cars</Text>
              </Pressable>
            </View>
          </View>

          <PhotoSlider wide={isWideHero} />
        </View>

        {/* MOBILE SEARCH */}
        {isMobile ? (
          <View style={s.heroSearch}>
            <Text style={s.heroSearchIcon}>⌕</Text>

            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={submitSearch}
              placeholder="Search cars, bikes, brands..."
              placeholderTextColor="#98A2B3"
              returnKeyType="search"
              style={s.heroSearchInput}
              accessibilityLabel="Search cars, bikes, brands or models"
            />

            {searchText.length > 0 ? (
              <Pressable
                onPress={() => setSearchText('')}
                hitSlop={8}
                style={s.heroSearchClear}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Text style={s.heroSearchClearText}>✕</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={submitSearch}
              style={({ pressed }) => [
                s.heroSearchGo,
                pressed && s.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Search"
            >
              <Text style={s.heroSearchGoText}>Search</Text>
            </Pressable>
          </View>
        ) : null}

        {/* VEHICLE CATEGORIES */}
        <View style={s.categoryRow}>
          {SLIDES.map((category) => (
            <Pressable
              key={category.value}
              onPress={() =>
                searchWith({
                  [FILTER_KEYS.vehicleType]: category.value,
                })
              }
              style={({ pressed }) => [
                s.categoryCard,
                !isMobile && s.categoryCardWide,
                pressed && s.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={category.name}
            >
              <View
                style={[
                  s.categoryPhoto,
                  !isMobile && s.categoryPhotoWide,
                ]}
              >
                <Photo item={category} />
              </View>

              <Text
                style={[
                  s.categoryText,
                  !isMobile && s.categoryTextWide,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {category.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* SHOP BY BUDGET */}
        <View style={s.budgetSection}>
          <View style={s.sectionHeading}>
            <Text style={s.sectionTitle}>Shop by Budget</Text>
            <Text style={s.sectionSubtitle}>
              Find cars that match your budget
            </Text>
          </View>

          {isMobile ? (
            <View style={s.budgetGrid}>
              {budgetCards}
            </View>
          ) : (
            <View style={s.budgetRowWide}>
              {budgetCards}
            </View>
          )}
        </View>

        {/* FUEL TYPE */}
        <View style={s.fuelSection}>
          <View style={s.sectionHeading}>
            <Text style={s.fuelTitle}>Preferred Fuel Type</Text>
            <Text style={s.fuelSubtitle}>
              Choose your preferred fuel
            </Text>
          </View>

          <View style={s.fuelRow}>
            {FUELS.map((fuel) => (
              <Pressable
                key={fuel.value}
                onPress={() =>
                  searchWith({
                    [FILTER_KEYS.fuel]: fuel.value,
                  })
                }
                style={({ pressed }) => [
                  s.fuelCard,
                  pressed && s.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${fuel.label} vehicles`}
              >
                <View style={s.fuelIconCircle}>
                  <Text style={s.fuelIcon}>{fuel.icon}</Text>
                </View>

                <Text style={s.fuelLabel}>{fuel.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* SELECT YOUR BRAND */}
        <BrandSection
          onSelect={(filters, vehicleType) =>
            searchWith({ ...filters, [FILTER_KEYS.vehicleType]: vehicleType })
          }
        />
      </View>

      {/* SELECT CITY PAGE */}
      <Modal
        visible={cityPickerVisible}
        animationType="slide"
        onRequestClose={closeCityPicker}
      >
        <KeyboardAvoidingView
          style={s.pickerScreen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[s.pickerInner, !isMobile && s.pickerInnerWide]}>
            <View style={s.pickerHeader}>
              <Text style={s.pickerTitle}>Select city</Text>

              <Pressable
                onPress={closeCityPicker}
                style={s.closeButton}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Text style={s.closeText}>✕</Text>
              </Pressable>
            </View>

            <View style={s.pickerSearchRow}>
              <View style={s.searchBox}>
                <TextInput
                  value={cityQuery}
                  onChangeText={setCityQuery}
                  placeholder="Search city or state"
                  placeholderTextColor="#9A8FA8"
                  style={s.searchInput}
                  returnKeyType="search"
                  onSubmitEditing={() => {
                    if (!query) return;

                    const exact = matchedCities.find(
                      (city) => city.toLowerCase() === query.toLowerCase()
                    );

                    if (exact) {
                      selectCity(exact);
                    } else if (isStateName) {
                      // A state name lists its cities - the user picks one.
                      Keyboard.dismiss();
                    } else {
                      selectCity(matchedCities[0] || query);
                    }
                  }}
                />

                {cityQuery.length > 0 ? (
                  <Pressable
                    onPress={() => setCityQuery('')}
                    hitSlop={8}
                    style={s.clearQuery}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                  >
                    <Text style={s.clearQueryText}>✕</Text>
                  </Pressable>
                ) : (
                  <Text style={s.searchIcon}>🔍</Text>
                )}
              </View>

              <Pressable
                onPress={detectCity}
                style={({ pressed }) => [
                  s.detectButton,
                  pressed && s.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Detect my city"
              >
                <Text style={s.detectIcon}>◎</Text>
                <Text style={s.detectText}>
                  {detecting ? 'Detecting...' : 'Detect'}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              style={s.cityScroll}
              contentContainerStyle={s.cityWrap}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {!query ? (
                <>
                  <Pressable
                    onPress={() => selectCity('')}
                    style={({ pressed }) => [
                      s.allCities,
                      !selectedCity && s.allCitiesActive,
                      pressed && s.rowPressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text style={s.allCitiesText}>🌏 All Cities</Text>
                  </Pressable>

                  <Text style={s.sectionLabel}>POPULAR CITIES</Text>

                  <View style={s.popularGrid}>
                    {POPULAR_CITIES.map((city) => {
                      const active = selectedCity === city;

                      return (
                        <Pressable
                          key={city}
                          onPress={() => selectCity(city)}
                          style={({ pressed }) => [
                            s.popularCell,
                            active && s.popularCellActive,
                            pressed && s.rowPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={city}
                        >
                          <View
                            style={[
                              s.popularIcon,
                              active && s.popularIconActive,
                            ]}
                          >
                            <Text style={s.popularEmoji}>🏙️</Text>
                          </View>

                          <Text
                            style={[
                              s.popularText,
                              active && s.popularTextActive,
                            ]}
                            numberOfLines={1}
                          >
                            {city}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={s.sectionLabel}>BROWSE BY STATE</Text>
                </>
              ) : null}

              {query ? (
                <>
                  <Text style={s.resultInfo}>
                    {isStateName
                      ? `${matchedStateNames.join(', ')} · ${matchedCities.length} cities`
                      : `${matchedCities.length} result${matchedCities.length === 1 ? '' : 's'}`}
                  </Text>

                  {matchedGroups.map((group) => (
                    <View key={group.state} style={s.groupBlock}>
                      <Text style={s.stateTitle}>
                        {group.state}
                        {group.ut ? '  ·  Union Territory' : ''}
                      </Text>

                      {group.cities.map((city) =>
                        renderCityRow(group.state, city)
                      )}
                    </View>
                  ))}
                </>
              ) : (
                STATE_CITIES.map((group) => {
                  const open = !!openStates[group.state];

                  return (
                    <View key={group.state} style={s.groupBlock}>
                      <Pressable
                        onPress={() => toggleState(group.state)}
                        style={({ pressed }) => [
                          s.stateHeader,
                          open && s.stateHeaderOpen,
                          pressed && s.rowPressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: open }}
                        accessibilityLabel={`${group.state}, ${group.cities.length} cities`}
                      >
                        <View style={s.stateAvatar}>
                          <Text style={s.stateAvatarText}>
                            {group.state.charAt(0)}
                          </Text>
                        </View>

                        <View style={s.stateHeaderInfo}>
                          <Text style={s.stateHeaderName} numberOfLines={1}>
                            {group.state}
                          </Text>
                          <Text style={s.stateHeaderMeta}>
                            {group.ut ? 'Union Territory · ' : ''}
                            {group.cities.length} cities
                          </Text>
                        </View>

                        <Text style={s.stateChevron}>{open ? '▴' : '▾'}</Text>
                      </Pressable>

                      {open
                        ? group.cities.map((city) =>
                            renderCityRow(group.state, city)
                          )
                        : null}
                    </View>
                  );
                })
              )}

              {query && !hasExactMatch && !isStateName ? (
                <Pressable
                  onPress={() => selectCity(query)}
                  style={({ pressed }) => [
                    s.allCities,
                    pressed && s.rowPressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={s.allCitiesText}>
                    Use “{query}”
                  </Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const shadow = isWeb
  ? {
      boxShadow: '0 10px 24px rgba(91,42,134,0.12)',
    }
  : {
      elevation: 4,
      shadowColor: VIOLET_DARK,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
    };

const softShadow = isWeb
  ? {
      boxShadow: '0 4px 10px rgba(91,42,134,0.10)',
    }
  : {
      elevation: 2,
      shadowColor: VIOLET_DARK,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 5,
    };

const s = StyleSheet.create({
  page: {
    width: '100%',
    backgroundColor: '#FDF9FF',
  },

  content: {
    width: '100%',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 96,
  },

  contentWide: {
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingTop: 24,
  },

  /* HERO */

  hero: {
    width: '100%',
    padding: 12,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: VIOLET_SOFT,
    borderWidth: 1,
    borderColor: '#EADCF8',
    ...(isWeb
      ? {
          backgroundImage:
            'linear-gradient(135deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)',
        }
      : {}),
  },

  heroWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    padding: 24,
    borderRadius: 30,
  },

  heroLeft: {
    flex: 1,
    minWidth: 0,
  },

  headline: {
    color: TEXT,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '900',
  },

  subline: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 20,
  },

  greeting: {
    color: VIOLET_DARK,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
    marginLeft: 4,
  },

  /* CITY SELECTOR CHIP */

  locationChip: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginBottom: 10,
    borderRadius: 18,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: '#EADCF8',
    ...softShadow,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  locationPin: {
    fontSize: 13,
  },

  locationText: {
    flexShrink: 1,
    color: VIOLET_DARK,
    fontSize: 13,
    fontWeight: '900',
  },

  locationChevron: {
    color: VIOLET_DARK,
    fontSize: 12,
    fontWeight: '900',
  },

  switchBox: {
    flexDirection: 'row',
    gap: 6,
    padding: 6,
    borderRadius: 20,
    backgroundColor: WHITE,
    ...shadow,
  },

  switchButton: {
    flex: 1,
    minWidth: 0,
    height: 50,
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  buyButton: {
    backgroundColor: VIOLET_DARK,
    ...(isWeb
      ? {
          backgroundImage:
            'linear-gradient(120deg,#6D36A0,#A566D3)',
        }
      : {}),
  },

  sellButton: {
    backgroundColor: PINK_SOFT,
    borderWidth: 1,
    borderColor: PINK,
  },

  switchIcon: {
    fontSize: 18,
  },

  buyText: {
    color: WHITE,
    fontSize: 15,
    fontWeight: '900',
  },

  sellText: {
    color: VIOLET_DARK,
    fontSize: 15,
    fontWeight: '900',
  },

  scene: {
    width: '100%',
    aspectRatio: 1.45,
    maxHeight: 420,
    marginTop: 10,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: SKY_SOFT,
  },

  sceneWide: {
    flex: 1,
    width: undefined,
    height: 340,
    aspectRatio: undefined,
    marginTop: 0,
    borderRadius: 24,
  },

  photoBox: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },

  slide: {
    ...StyleSheet.absoluteFillObject,
  },

  slideLine: {
    color: MUTED,
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 1,
  },

  dotRow: {
    position: 'absolute',
    right: 10,
    top: 10,
    flexDirection: 'row',
    gap: 6,
    padding: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(46,26,71,0.45)',
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },

  dotActive: {
    width: 18,
    backgroundColor: WHITE,
  },

  slideLabel: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.93)',
  },

  slideLabelText: {
    color: VIOLET_DARK,
    fontSize: 10,
    fontWeight: '900',
  },

  /* MOBILE SEARCH */

  heroSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    marginTop: 12,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 18,
    backgroundColor: WHITE,
    borderWidth: 1.5,
    borderColor: '#EADCF8',
    ...softShadow,
  },

  heroSearchIcon: {
    color: VIOLET_DARK,
    fontSize: 20,
    fontWeight: '900',
  },

  heroSearchInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    color: TEXT,
    fontSize: 14,
    ...(isWeb ? { outlineStyle: 'none' } : {}),
  },

  heroSearchClear: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: VIOLET_SOFT,
  },

  heroSearchClearText: {
    color: VIOLET_DARK,
    fontSize: 11,
    fontWeight: '900',
  },

  heroSearchGo: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: VIOLET_DARK,
    ...(isWeb
      ? {
          cursor: 'pointer',
          backgroundImage:
            'linear-gradient(120deg,#6D36A0,#A566D3)',
        }
      : {}),
  },

  heroSearchGoText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },

  /* VEHICLE CATEGORIES */

  categoryRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
  },

  categoryCard: {
    flex: 1,
    minWidth: 0,
    padding: 5,
    paddingBottom: 9,
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#EADCF8',
    backgroundColor: WHITE,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  categoryCardWide: {
    flexDirection: 'row',
    gap: 16,
    paddingBottom: 5,
  },

  categoryTextWide: {
    fontSize: 15,
    marginTop: 0,
  },

  categoryPhoto: {
    width: '100%',
    aspectRatio: 1.1,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: SKY_SOFT,
  },

  categoryPhotoWide: {
    width: 116,
    aspectRatio: 1.15,
  },

  categoryText: {
    color: TEXT,
    fontSize: 10.5,
    fontWeight: '900',
    marginTop: 7,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },

  rowPressed: {
    opacity: 0.7,
  },

  /* BUDGET SECTION - VIOLET */

  budgetSection: {
    width: '100%',
    marginTop: 20,
    padding: 14,
    borderRadius: 22,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: '#E3D3F3',
    ...shadow,
  },

  sectionHeading: {
    marginBottom: 13,
  },

  sectionTitle: {
    color: VIOLET_DARK,
    fontSize: 17,
    fontWeight: '900',
  },

  sectionSubtitle: {
    color: '#806A99',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },

  budgetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },

  budgetRowWide: {
    flexDirection: 'row',
    gap: 12,
  },

  budgetCard: {
    height: 112,
    padding: 10,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#CDB2EA',
    backgroundColor: VIOLET_SOFT,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...softShadow,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  budgetCardMobile: {
    width: '48.5%',
  },

  budgetCardWide: {
    flex: 1,
    minWidth: 0,
  },

  budgetLabel: {
    color: VIOLET_DARK,
    fontSize: 13,
    fontWeight: '900',
  },

  budgetCarArea: {
    height: 65,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },

  budgetCarImage: {
    width: '100%',
    height: 62,
    borderRadius: 11,
  },

  /* FUEL SECTION - PINK */

  fuelSection: {
    width: '100%',
    marginTop: 18,
    padding: 14,
    borderRadius: 22,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: '#E3D3F3',
    ...shadow,
  },

  fuelRow: {
    flexDirection: 'row',
    gap: 9,
  },

  fuelCard: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 17,
    borderWidth: 1.3,
    borderColor: '#CDB2EA',
    backgroundColor: VIOLET_SOFT,
    ...softShadow,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  fuelIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: '#E3D3F3',
  },

  fuelIcon: {
    fontSize: 22,
  },

  fuelTitle: {
    color: VIOLET_DARK,
    fontSize: 17,
    fontWeight: '900',
  },

  fuelSubtitle: {
    color: '#806A99',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },

  fuelLabel: {
    color: VIOLET_DARK,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 8,
  },

  /* SELECT CITY PAGE */

  pickerScreen: {
    flex: 1,
    backgroundColor: WHITE,
    paddingTop:
      Platform.OS === 'ios'
        ? 50
        : Platform.OS === 'android'
          ? (StatusBar.currentHeight || 0) + 8
          : 0,
  },

  pickerInner: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  pickerInnerWide: {
    maxWidth: 560,
    alignSelf: 'center',
  },

  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  pickerTitle: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '900',
  },

  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: VIOLET_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  closeText: {
    color: VIOLET_DARK,
    fontSize: 15,
    fontWeight: '900',
  },

  pickerSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },

  searchBox: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#F2F2F5',
  },

  searchIcon: {
    fontSize: 14,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    color: TEXT,
    fontSize: 14,
    ...(isWeb ? { outlineStyle: 'none' } : {}),
  },

  detectButton: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 12,
    backgroundColor: VIOLET_DARK,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  detectIcon: {
    color: WHITE,
    fontSize: 18,
    fontWeight: '900',
  },

  detectText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },

  cityScroll: {
    flex: 1,
  },

  cityWrap: {
    paddingBottom: 30,
  },

  allCities: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: PINK_SOFT,
    borderWidth: 1,
    borderColor: PINK,
    marginBottom: 6,
  },

  allCitiesActive: {
    backgroundColor: PINK,
  },

  allCitiesText: {
    color: VIOLET_DARK,
    fontSize: 14,
    fontWeight: '900',
  },

  sectionLabel: {
    color: '#9A8FA8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 10,
  },

  popularGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#EEE8F5',
  },

  popularCell: {
    width: '33.333%',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEE8F5',
    backgroundColor: WHITE,
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  popularCellActive: {
    backgroundColor: VIOLET_SOFT,
  },

  popularIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F3FB',
    borderWidth: 1,
    borderColor: '#E3D3F3',
  },

  popularIconActive: {
    backgroundColor: WHITE,
    borderColor: VIOLET_DARK,
  },

  popularEmoji: {
    fontSize: 22,
  },

  popularText: {
    color: TEXT,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 8,
  },

  popularTextActive: {
    color: VIOLET_DARK,
    fontWeight: '900',
  },

  groupBlock: {
    width: '100%',
  },

  stateTitle: {
    width: '100%',
    marginTop: 14,
    marginBottom: 4,
    color: VIOLET_DARK,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  cityRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBF5',
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  cityRowActive: {
    backgroundColor: VIOLET_SOFT,
    borderLeftColor: VIOLET_DARK,
  },

  cityRowText: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '600',
  },

  cityRowTextActive: {
    color: VIOLET_DARK,
    fontWeight: '900',
  },

  cityRowCheck: {
    color: VIOLET_DARK,
    fontSize: 16,
    fontWeight: '900',
  },

  clearQuery: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DDD5E8',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  clearQueryText: {
    color: VIOLET_DARK,
    fontSize: 10,
    fontWeight: '900',
  },

  resultInfo: {
    color: MUTED,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 2,
  },

  stateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: '#F7F3FB',
    borderWidth: 1,
    borderColor: '#EEE8F5',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },

  stateHeaderOpen: {
    backgroundColor: VIOLET_SOFT,
    borderColor: '#CDB2EA',
  },

  stateAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: VIOLET_DARK,
  },

  stateAvatarText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: '900',
  },

  stateHeaderInfo: {
    flex: 1,
    minWidth: 0,
  },

  stateHeaderName: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '900',
  },

  stateHeaderMeta: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },

  stateChevron: {
    color: VIOLET_DARK,
    fontSize: 14,
    fontWeight: '900',
  },
});

/* BRAND SECTION */

const bs = StyleSheet.create({
  section: {
    width: '100%',
    marginTop: 18,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D3F3',
  },
  title: { color: '#5B2A86', fontSize: 17, fontWeight: '900' },
  subtitle: { color: '#806A99', fontSize: 11, fontWeight: '600', marginTop: 4, marginBottom: 11 },
  typeRow: { flexDirection: 'row', gap: 8 },
  type: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 2,
    borderRadius: 16,
    backgroundColor: '#FFF0F6',
    borderWidth: 1.5,
    borderColor: '#FFD6E8',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },
  typeActive: {
    backgroundColor: '#5B2A86',
    borderColor: '#5B2A86',
    ...(isWeb
      ? { backgroundImage: 'linear-gradient(135deg,#5B2A86,#A566D3)' }
      : {}),
  },
  typeIcon: { fontSize: 24 },
  typeLabel: { color: '#5B2A86', fontSize: 11, fontWeight: '900', marginTop: 6 },
  typeMeta: { color: '#806A99', fontSize: 10, fontWeight: '700', marginTop: 2 },
  typeTextActive: { color: '#FFFFFF' },
  panel: { marginTop: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  cell: { width: '33.333%', padding: 4 },
  cellWide: { width: '16.666%' },
  card: {
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#F1E8FC',
    borderWidth: 1,
    borderColor: '#CDB2EA',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5B2A86',
  },
  circleLogo: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3D3F3' },
  logo: { width: 32, height: 32 },
  more: {
    marginTop: 6,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CDB2EA',
    ...(isWeb ? { cursor: 'pointer' } : {}),
  },
  moreText: { color: '#5B2A86', fontSize: 12, fontWeight: '900' },
  short: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  label: {
    height: 28,
    color: '#5B2A86',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    textAlign: 'center',
    textAlignVertical: 'center',
    marginTop: 7,
  },
});