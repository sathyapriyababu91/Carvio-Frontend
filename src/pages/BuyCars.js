import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Share,
  Platform,
  BackHandler,
  Animated,
  RefreshControl,
  useWindowDimensions,
  TextInput,
} from 'react-native';

import { styles } from '../styles/BuyCars.styles';
import { getToken } from '../utils/authStorage';
import { API_URL } from '../utils/config';
import { BRAND_CATEGORIES } from '../utils/brands';
import CarDetails from './CarDetails';
import FilterSidebar from './FilterSidebar';

const API = API_URL;

// Alert.alert does nothing on react-native-web, so use window.alert there.
const notify = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const priceOptions = {
  Car: [
    { label: '₹15,000 - ₹1,00,000', min: 15000, max: 100000 },
    { label: '₹1,00,000 - ₹2,00,000', min: 100000, max: 200000 },
    { label: '₹2,00,000 - ₹4,00,000', min: 200000, max: 400000 },
    { label: '₹4,00,000 - ₹6,00,000', min: 400000, max: 600000 },
    { label: '₹6,00,000 - ₹10,00,000', min: 600000, max: 1000000 },
    { label: '₹10,00,000 - ₹20,00,000', min: 1000000, max: 2000000 },
    { label: '₹20,00,000 - ₹40,00,000', min: 2000000, max: 4000000 },
    { label: '₹40 - ₹60 Lakh', min: 4000000, max: 6000000 },
    { label: '₹60 - ₹80 Lakh', min: 6000000, max: 8000000 },
    { label: '₹80 Lakh - ₹1 Crore', min: 8000000, max: 10000000 },
    { label: '₹1 - ₹1.5 Crore', min: 10000000, max: 15000000 },
    { label: '₹1.5 - ₹2 Crore', min: 15000000, max: 20000000 },
    { label: '₹2 Crore+', min: 20000000, max: Infinity },
  ],

  'Two Wheeler': [
    { label: '₹5,000 - ₹25,000', min: 5000, max: 25000 },
    { label: '₹25,000 - ₹50,000', min: 25000, max: 50000 },
    { label: '₹50,000 - ₹1,00,000', min: 50000, max: 100000 },
    { label: '₹1,00,000 - ₹1,50,000', min: 100000, max: 150000 },
    { label: '₹1,50,000 - ₹2,00,000', min: 150000, max: 200000 },
    { label: '₹2,00,000 - ₹3,00,000', min: 200000, max: 300000 },
  ],

  'Commercial Vehicle': [
    { label: '₹25,000 - ₹2,00,000', min: 25000, max: 200000 },
    { label: '₹2,00,000 - ₹4,00,000', min: 200000, max: 400000 },
    { label: '₹4,00,000 - ₹6,00,000', min: 400000, max: 600000 },
    { label: '₹6,00,000 - ₹10,00,000', min: 600000, max: 1000000 },
    { label: '₹10,00,000 - ₹20,00,000', min: 1000000, max: 2000000 },
    { label: '₹20,00,000+', min: 2000000, max: Infinity },
  ],
};

// Pink, sky blue and violet tab, in the same order as vehicleCategories.
const typeTints = ['typeTabPink', 'typeTabSky', 'typeTabViolet'];

const vehicleCategories = [
  { label: 'Cars', value: 'Car', icon: '🚗' },
  { label: 'Two Wheelers', value: 'Two Wheeler', icon: '🏍️' },
  { label: 'Commercial Vehicles', value: 'Commercial Vehicle', icon: '🚚' },
];

// Brand names come from utils/brands.js, the same list the Sell page uses.
const categoryBrandOptions = Object.fromEntries(
  BRAND_CATEGORIES.map((category) => [
    category.value,
    [...category.brands.map((item) => item.label), 'Multi-Brand'],
  ])
);

const fuelOptions = [
  'Petrol',
  'Diesel',
  'CNG',
  'Electric',
  'Hybrid',
  'PHEV',
];

const transmissionOptions = ['Manual', 'Automatic'];

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'priceLow', label: 'Price: Low to High' },
  
  { value: 'yearNew', label: 'Model Year: Newest' },
  { value: 'kmsLow', label: 'Kms Driven: Lowest' },
];

// Empty values for the new range filters (web sidebar).
const emptyRange = {
  priceMin: '',
  priceMax: '',
  yearMin: '',
  yearMax: '',
  kmsMin: '',
  kmsMax: '',
};

const emptyPicks = {
  // FilterSidebar still reads picks.colors, so this stays as an empty list.
  colors: [],
  seats: [],
  features: [],
  cities: [],
};

// Brands counted as "Luxury" (normalised: lower case, no punctuation).
const LUXURY_BRANDS_NORMALIZED = [
  'bmw',
  'mercedes benz',
  'audi',
  'bentley',
  'ferrari',
  'jaguar',
  'lamborghini',
  'land rover',
  'lexus',
  'maserati',
  'porsche',
  'volvo',
];

const formatNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString('en-IN') : '0';
};

// The location can be a city name, a { city } object, or raw "lat,lng"
// coordinates. Only a readable place name is shown to people.
const getLocationText = (location) => {
  if (!location) return '';

  if (typeof location === 'object') {
    return location.city || location.address || '';
  }

  const text = String(location).trim();
  const parts = text.split(',');

  const looksLikeCoordinates =
    parts.length === 2 &&
    parts.every(
      (part) =>
        part.trim() !== '' && !Number.isNaN(Number(part.trim()))
    );

  return looksLikeCoordinates ? '' : text;
};

// Lower-case and replace punctuation with spaces, so that
// "Maruti-Suzuki", "maruti suzuki" and "MARUTI SUZUKI" all look the same.
const normalizeText = (value) =>
  String(value === undefined || value === null ? '' : value)
    .toLowerCase()
    .replace(/[^a-z0-9\u0080-\uFFFF]+/g, ' ')
    .trim();

// Older ads may carry another spelling of the same brand ("Ola", "Maruti",
// "SML Isuzu"), so both sides are turned into one common name first.
const BRAND_ALIASES = { 'sml isuzu': 'sml mahindra' };

BRAND_CATEGORIES.forEach((category) =>
  category.brands.forEach((item) => {
    BRAND_ALIASES[normalizeText(item.value)] = normalizeText(item.label);
  })
);

const brandKey = (name) => {
  const text = normalizeText(name);
  return BRAND_ALIASES[text] || text;
};

// Fields that must never be searched (ids, links, dates, long text).
const SEARCH_SKIP_KEYS = new Set([
  '_id',
  'id',
  '__v',
  'seller',
  'images',
  'videos',
  'description',
  'color',
  'status',
  'boostStatus',
  'boostEndDate',
  'expiresAt',
  'createdAt',
  'updatedAt',
]);

// Collects every text field of the car (brand, model, variant, title, body
// type, ...). This way a search by ANY name works, whatever the
// field is called in the database.
const buildSearchText = (car) => {
  const parts = [];

  Object.keys(car || {}).forEach((key) => {
    if (SEARCH_SKIP_KEYS.has(key)) return;

    const value = car[key];

    if (key === 'location') {
      parts.push(getLocationText(value));
    } else if (typeof value === 'string') {
      if (/^https?:\/\//i.test(value.trim())) return;
      parts.push(value);
    } else if (key === 'year' && value) {
      parts.push(String(value));
    }
  });

  return normalizeText(parts.join(' '));
};

const CheckRow = ({ label, active, onPress }) => (
  <TouchableOpacity
    style={styles.sheetCheckRow}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text
      style={[styles.sheetCheckLabel, active && styles.sheetCheckLabelActive]}
    >
      {label}
    </Text>

    <View style={[styles.sheetCheckbox, active && styles.sheetCheckboxActive]}>
      {active ? <Text style={styles.sheetCheckMark}>✓</Text> : null}
    </View>
  </TouchableOpacity>
);

const Accordion = ({ title, open, onToggle, children }) => (
  <View style={styles.accordion}>
    <TouchableOpacity
      style={styles.accordionHeader}
      onPress={onToggle}
      activeOpacity={0.9}
    >
      <Text style={styles.accordionTitle}>{title}</Text>
      <Text style={styles.accordionChevron}>{open ? '︿' : '﹀'}</Text>
    </TouchableOpacity>

    {open ? (
      <View style={styles.accordionBody}>{children}</View>
    ) : null}
  </View>
);

const getValidImageUrl = (image) => {
  if (!image || typeof image !== 'string') return null;

  const clean = image.trim();

  if (
    !clean ||
    clean.startsWith('blob:') ||
    clean.startsWith('data:')
  ) {
    return null;
  }

  return clean;
};

// Grey pulsing placeholder card, shown while the vehicles are loading.
const SkeletonCard = ({ isMobile, cardStyle }) => {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );

    loop.start();

    return () => loop.stop();
  }, [pulse]);

  const block = (extraStyle) => (
    <Animated.View
      style={[styles.skeletonBlock, extraStyle, { opacity: pulse }]}
    />
  );

  if (isMobile) {
    return (
      <View
        style={[
          styles.vehicleCard,
          styles.vehicleCardMobile,
          cardStyle,
        ]}
      >
        {block(styles.skeletonImageMobile)}

        <View style={styles.mobileInfo}>
          {block({ width: '55%', height: 16 })}
          {block({ width: '90%', height: 12, marginTop: 8 })}
          {block({ width: '70%', height: 10, marginTop: 8 })}
          {block({ width: '50%', height: 10, marginTop: 10 })}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.vehicleCard, cardStyle]}>
      {block({ width: '100%', aspectRatio: 1.6, borderRadius: 0 })}

      <View style={styles.vehicleDetails}>
        {block({ width: '70%', height: 18 })}
        {block({ width: '40%', height: 14, marginTop: 10 })}
        {block({ width: '50%', height: 22, marginTop: 14 })}
        {block({ width: '100%', height: 50, marginTop: 16, borderRadius: 14 })}
      </View>
    </View>
  );
};

// Real "share" icon (three connected dots), drawn with plain Views so it
// looks the same on the web, Android and iOS (no icon library needed).
const ShareIcon = ({ size = 14, color = '#FFFFFF' }) => {
  const dot = Math.round(size * 0.3);
  const line = 1.6;
  const run = size - dot;
  const length = run * Math.sqrt(1.25);
  const angle = Math.atan(0.5) * (180 / Math.PI);

  const dotStyle = (left, top) => ({
    position: 'absolute',
    left,
    top,
    width: dot,
    height: dot,
    borderRadius: dot / 2,
    backgroundColor: color,
  });

  const lineStyle = (centerY, rotate) => ({
    position: 'absolute',
    left: size / 2 - length / 2,
    top: centerY - line / 2,
    width: length,
    height: line,
    backgroundColor: color,
    transform: [{ rotate }],
  });

  return (
    <View style={{ width: size, height: size }}>
      <View style={lineStyle(size / 4 + dot / 4, `-${angle}deg`)} />
      <View style={lineStyle((3 * size) / 4 - dot / 4, `${angle}deg`)} />
      <View style={dotStyle(0, size / 2 - dot / 2)} />
      <View style={dotStyle(size - dot, 0)} />
      <View style={dotStyle(size - dot, size - dot)} />
    </View>
  );
};

const VehicleCard = ({
  vehicle,
  isLiked,
  onLike,
  onShare,
  onView,
  cardStyle,
  imageStyle,
  isMobile,
}) => {
  // When the picture link is broken, show the icon placeholder instead of
  // a blank grey box.
  const [imageFailed, setImageFailed] = useState(false);

  const vehicleImage =
    !imageFailed &&
    Array.isArray(vehicle.images) &&
    vehicle.images.length > 0
      ? getValidImageUrl(vehicle.images[0])
      : null;

  const handleImageError = () => {
    console.log('Unable to load vehicle image:', vehicleImage);
    setImageFailed(true);
  };

  if (isMobile) {
    const location = vehicle.locationText || 'Location not available';
    const posted = vehicle.createdAt
      ? new Date(vehicle.createdAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
        })
      : '';

    // One short line under the title: "2012 · 82,000 km · Petrol"
    const meta = [
      vehicle.year ? String(vehicle.year) : '',
      vehicle.kmsDriven ? `${formatNumber(vehicle.kmsDriven)} km` : '',
      vehicle.fuelType || '',
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <View
        style={[
          styles.vehicleCard,
          styles.vehicleCardMobile,
          cardStyle,
        ]}
      >
        <View style={styles.mobileImageWrap}>
          <TouchableOpacity
            style={styles.vehicleImageMobile}
            onPress={() => onView(vehicle)}
            activeOpacity={0.9}
            accessibilityLabel={`View details of ${vehicle.title}`}
          >
            {vehicleImage ? (
              <Image
                source={{ uri: vehicleImage }}
                style={styles.vehicleImage}
                resizeMode="cover"
                onError={handleImageError}
              />
            ) : (
              <View style={styles.vehicleImagePlaceholder}>
                <Text style={styles.vehicleIconMobile}>{vehicle.icon}</Text>
              </View>
            )}

            <View style={styles.preOwnedBadgeMobile}>
              <Text style={styles.preOwnedBadgeTextMobile}>Pre-owned</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mobileHeart}
            onPress={() => onLike(vehicle.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={
              isLiked ? 'Remove from favourites' : 'Add to favourites'
            }
          >
            <Text
              style={[
                styles.mobileHeartText,
                isLiked && styles.mobileHeartActive,
              ]}
            >
              {isLiked ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mobileShare}
            onPress={() => onShare(vehicle)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Share vehicle"
          >
            <ShareIcon size={12} color="#5B2A86" />
          </TouchableOpacity>
        </View>

        <View style={styles.mobileInfo}>
          <TouchableOpacity
            onPress={() => onView(vehicle)}
            activeOpacity={0.8}
          >
            <Text style={styles.mobilePrice} numberOfLines={1}>
              ₹{formatNumber(vehicle.price)}
            </Text>

            <Text style={styles.mobileTitle} numberOfLines={1}>
              {vehicle.title || 'Used Vehicle'}
            </Text>

            {meta ? (
              <Text style={styles.mobileMeta} numberOfLines={1}>
                {meta}
              </Text>
            ) : null}

            <View style={styles.mobileFooterRow}>
              <Text style={styles.mobileLocation} numberOfLines={1}>
                📍 {location}
              </Text>

              {posted ? (
                <Text style={styles.mobilePosted} numberOfLines={1}>
                  {posted}
                </Text>
              ) : null}
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.vehicleCard, cardStyle]}>
      <View style={[styles.vehicleImageContainer, imageStyle]}>
        {vehicleImage ? (
          <Image
            source={{ uri: vehicleImage }}
            style={styles.vehicleImage}
            resizeMode="cover"
            onError={handleImageError}
          />
        ) : (
          <View style={styles.vehicleImagePlaceholder}>
            <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
            <Text style={styles.vehicleImageText}>
              No Image Available
            </Text>
          </View>
        )}

        <View style={styles.preOwnedBadge}>
          <Text style={styles.preOwnedBadgeText}>Pre-owned</Text>
        </View>
      </View>

      <View style={styles.vehicleDetails}>
        <View style={styles.titleShareRow}>
          <Text style={styles.vehicleTitle} numberOfLines={2}>
            {vehicle.title || 'Used Vehicle'}
          </Text>

          <View style={styles.iconRow}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => onLike(vehicle.id)}
              accessibilityLabel={
                isLiked ? 'Remove from favourites' : 'Add to favourites'
              }
            >
              <Text style={styles.iconText}>
                {isLiked ? '❤️' : '♡'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => onShare(vehicle)}
              accessibilityLabel="Share vehicle"
            >
              <ShareIcon size={18} color="#5B2A86" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.vehicleSubTitle} numberOfLines={1}>
          {[vehicle.fuelType, vehicle.transmission]
            .filter(Boolean)
            .join(' • ')}
        </Text>

        {vehicle.createdAt ? (
          <Text style={styles.vehicleSubTitle}>
            Posted:{' '}
            {new Date(vehicle.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
            })}
          </Text>
        ) : null}

        <View style={styles.priceContainer}>
          <Text style={styles.vehiclePrice}>
            ₹{formatNumber(vehicle.price)}*
          </Text>

          <View style={styles.otherChargesRow}>
            <Text style={styles.otherChargesText}>Other Charges</Text>
            <View style={styles.infoDot}>
              <Text style={styles.infoDotText}>i</Text>
            </View>
          </View>
        </View>

        <View style={styles.motoSpecsRow}>
          <View style={styles.specItem}>
            <Text style={styles.specIcon}>📅</Text>
            <Text style={styles.specText}>
              {vehicle.year || '-'}
            </Text>
          </View>

          <View style={styles.specItem}>
            <Text style={styles.specIcon}>👤</Text>
            <Text style={styles.specText}>
              {vehicle.ownerType || '-'}
            </Text>
          </View>

          <View style={styles.specItem}>
            <Text style={styles.specIcon}>⛽</Text>
            <Text style={styles.specText}>
              {vehicle.fuelType || '-'}
            </Text>
          </View>

          <View style={styles.specItem}>
            <Text style={styles.specIcon}>⏱️</Text>
            <Text style={styles.specText}>
              {formatNumber(vehicle.kmsDriven)} kms
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.buyNowButton}
          onPress={() => onView(vehicle)}
          activeOpacity={0.85}
        >
          <Text style={styles.buyNowButtonText}>Buy Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Phone: the filter names shown in the left rail.
const mobileFilterTabs = [
  { key: 'price', label: 'Price', icon: '💰' },
  { key: 'brand', label: 'Brand', icon: '🏷️' },
  { key: 'fuel', label: 'Fuel', icon: '⛽' },
  { key: 'transmission', label: 'Gear', icon: '⚙️' },
  { key: 'year', label: 'Year', icon: '📅' },
  { key: 'kms', label: 'Kms', icon: '⏱️' },
  { key: 'owner', label: 'Owner', icon: '👤' },
  { key: 'bodyType', label: 'Body', icon: '🚘' },
  { key: 'seats', label: 'Seats', icon: '💺' },
  { key: 'features', label: 'Features', icon: '✨' },
  { key: 'cities', label: 'City', icon: '📍' },
];

// Min / Max number boxes (price, year, kms).
const RangeInputs = ({ minKey, maxKey, range, setRange }) => (
  <View>
    {[
      [minKey, 'Minimum'],
      [maxKey, 'Maximum'],
    ].map(([key, label]) => (
      <View key={key}>
        <Text style={styles.sheetRangeLabel}>{label}</Text>
        <TextInput
          style={styles.sheetRangeInput}
          value={range[key]}
          onChangeText={(text) =>
            setRange((previous) => ({
              ...previous,
              [key]: text.replace(/[^0-9]/g, ''),
            }))
          }
          keyboardType="number-pad"
          placeholder={label}
          placeholderTextColor="#98A2B3"
          accessibilityLabel={`${label} ${minKey.replace('Min', '')}`}
        />
      </View>
    ))}
  </View>
);

export default function BuyCars({
  setActiveTab,
  searchQuery: externalSearchQuery = '',
  searchFilters = {},
  onClearSearchFilters,
  openChat,
  onDetailsChange,
}) {
  const [vehicleType, setVehicleType] = useState('');
  const [localSearchQuery, setLocalSearchQuery] = useState('');

  // The search is typed only in the top bar. Whatever is typed there (or
  // sent from the Home page) is copied here and used to filter the list.
  useEffect(() => {
    if (typeof externalSearchQuery === 'string') {
      setLocalSearchQuery(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  // Home page quick search: a model / variant name such as "VXI".
  useEffect(() => {
    const word = searchFilters?.keyword || searchFilters?.searchText;

    if (word) {
      setLocalSearchQuery(String(word));
    }
  }, [searchFilters?.keyword, searchFilters?.searchText]);

  const searchText = localSearchQuery;

  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedFuel, setSelectedFuel] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');

  // New filters used by the web sidebar.
  const [range, setRange] = useState(emptyRange);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState([]);
  const [selectedOwners, setSelectedOwners] = useState([]);
  const [picks, setPicks] = useState(emptyPicks);

  const [sortBy, setSortBy] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);

  const [likedVehicles, setLikedVehicles] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  // Phone: which left-rail filter is open ('' = none).
  const [activeFilterTab, setActiveFilterTab] = useState('');
  // Phone: the search text typed inside a long filter list (brand, city ...).
  const [sheetQuery, setSheetQuery] = useState('');

  useEffect(() => {
    setSheetQuery('');
  }, [activeFilterTab]);

  const { width: screenWidth } = useWindowDimensions();

  // Home page: vehicle type and fuel choices are selected here too.
  useEffect(() => {
    if (searchFilters?.vehicleType) {
      setVehicleType(searchFilters.vehicleType);
    }

    if (searchFilters?.fuelType) {
      setSelectedFuel(searchFilters.fuelType);
    }
  }, [searchFilters?.vehicleType, searchFilters?.fuelType]);

  const isMobile = screenWidth < 768;
  const isTablet = screenWidth >= 768 && screenWidth < 1100;

  // Phone: one card per row beside the filter rail. Tablet / laptop: cards sit side
  // by side (2 per row, 3 per row on very wide screens). Percentages work
  // on the web and on Android / iOS alike.
  const cardStyle = isMobile
    ? { width: '100%', minWidth: 0 }
    : isTablet
      ? { width: '48%', minWidth: 0 }
      : screenWidth >= 1500
        ? { width: '31%', minWidth: 0 }
        : { width: '48%', minWidth: 0 };

  // On wider cards the picture keeps a fixed shape, so the whole car stays
  // visible instead of being cropped.
  const imageStyle = isMobile
    ? null
    : { height: 'auto', aspectRatio: 1.6 };

  // Two wheelers have no filters: only their photos, two per row on a phone.
  const hideFilters = vehicleType === 'Two Wheeler';

  if (isMobile && hideFilters) {
    cardStyle.width = '48%';
  }

  const gridStyle = isMobile
    ? { gap: 10 }
    : {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 16,
        rowGap: 16,
      };

  // isRefresh === true means pull-to-refresh: the old list stays on the
  // screen (no skeleton flash) while the new data loads.
  const fetchVehicles = async (isRefresh = false) => {
    const silent = isRefresh === true;

    try {
      if (!silent) setLoading(true);
      setError('');

      const response = await fetch(`${API}/car/all`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load vehicles');
      }

      if (!data.success) {
        setVehicles([]);
        setError(data.message || 'No vehicles found');
        return;
      }

      const formatted = (data.cars || [])
        .filter((car) => !car.status || car.status === 'ACTIVE')
        .map((car) => ({
          id: car._id,
          seller:
            typeof car.seller === 'object'
              ? car.seller?._id
              : car.seller,
          type: car.vehicleType,
          bodyType: car.bodyType || car.bodyTypeName || car.carType || '',
          icon:
            car.vehicleType === 'Car'
              ? '🚗'
              : car.vehicleType === 'Two Wheeler'
                ? '🏍️'
                : '🚚',
          title:
            car.title ||
            `${car.brand || ''} ${car.modelName || car.model || ''}`.trim() ||
            'Used Vehicle',
          brand: car.brand || '',
          model: car.modelName || car.model || '',
          variant: car.variant || '',
          year: car.year,
          fuelType: car.fuelType || '',
          transmission: car.transmission || '',
          kmsDriven: Number(car.kmsDriven) || 0,
          price: Number(car.price) || 0,
          location: car.location || 'Location not available',
          locationText: getLocationText(car.location),
          images: Array.isArray(car.images)
            ? car.images.filter(Boolean)
            : [],
          condition: car.condition || 'Used Vehicle',
          ownerType: car.ownerType || '1st Owner',
          seats: Number(car.seats) || 0,
          features: Array.isArray(car.features) ? car.features : [],
          description: car.description || '',
          video: car.video || null,
          expiresAt: car.expiresAt,
          createdAt: car.createdAt,
          status: car.status,
          boostStatus: car.boostStatus || 'NONE',
          boostEndDate: car.boostEndDate || null,
          // Every text field of the car, used by the search box.
          searchText: buildSearchText(car),
        }));

      setVehicles(formatted);
    } catch (err) {
      console.error('FETCH VEHICLES ERROR:', err);
      setVehicles([]);
      setError('Unable to connect to CARVIO server.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const loadFavourites = async () => {
    try {
      const token = await getToken();

      if (!token) return;

      const response = await fetch(`${API}/user/favourites`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();

      if (data.success) {
        setLikedVehicles(
          (data.favourites || [])
            .map((item) =>
              typeof item === 'string' ? item : item?._id
            )
            .filter(Boolean)
        );
      }
    } catch (err) {
      console.log('LOAD FAVOURITES ERROR:', err);
    }
  };

  // Pull down on the list to reload vehicles and favourites.
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchVehicles(true), loadFavourites()]);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchVehicles();
    loadFavourites();
  }, []);

  // Phone back button (Android) and browser back button (web): while a
  // vehicle is open they return to the list instead of leaving the app.
  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return undefined;

      const onPopState = () => setSelectedVehicle(null);

      window.addEventListener('popstate', onPopState);

      return () => window.removeEventListener('popstate', onPopState);
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (selectedVehicle) {
          setSelectedVehicle(null);
          return true;
        }

        if (activeFilterTab) {
          setActiveFilterTab('');
          return true;
        }

        return false;
      }
    );

    return () => subscription.remove();
  }, [selectedVehicle, activeFilterTab]);

  // Tell App whether one vehicle is open, so it can hide its back bar.
  useEffect(() => {
    onDetailsChange?.(Boolean(selectedVehicle));

    return () => onDetailsChange?.(false);
  }, [selectedVehicle, onDetailsChange]);

  const openVehicle = (vehicle) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        // One extra history entry, so the browser back button closes the
        // vehicle page and does not leave the site.
        window.history.pushState({ carvioVehicle: true }, '');
      } catch (err) {
        console.log('HISTORY ERROR:', err);
      }
    }

    setSelectedVehicle(vehicle);
  };

  const goBackToList = () => {
    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      window.history.state &&
      window.history.state.carvioVehicle
    ) {
      window.history.back();
      return;
    }

    setSelectedVehicle(null);
  };

  const clearFilters = () => {
    setVehicleType('');
    setLocalSearchQuery('');
    setSelectedPrice('');
    setSelectedBrands([]);
    setSelectedFuel('');
    setSelectedTransmission('');
    setRange(emptyRange);
    setSelectedBodyTypes([]);
    setSelectedOwners([]);
    setPicks(emptyPicks);
    setSortBy('default');
    setSortOpen(false);

    if (typeof onClearSearchFilters === 'function') {
      onClearSearchFilters();
    }
  };

  const handleLike = async (vehicleId) => {
    try {
      const token = await getToken();

      if (!token) {
        notify(
          'Login Required',
          'Please login to add vehicles to favourites.'
        );

        if (typeof setActiveTab === 'function') {
          setActiveTab('LOGIN');
        }

        return;
      }

      const response = await fetch(
        `${API}/user/favourite/${vehicleId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update favourite'
        );
      }

      setLikedVehicles((previous) => {
        if (data.isFavourite) {
          return previous.includes(vehicleId)
            ? previous
            : [...previous, vehicleId];
        }

        return previous.filter((id) => id !== vehicleId);
      });
    } catch (err) {
      console.log('FAVOURITE ERROR:', err);
      notify(
        'Error',
        err.message || 'Unable to update favourite'
      );
    }
  };

  const handleShare = async (vehicle) => {
    const shareMessage =
      `${vehicle.title}\n` +
      `₹${formatNumber(vehicle.price)}\n` +
      `${vehicle.year || '-'} • ${vehicle.fuelType || '-'} • ${vehicle.transmission || '-'}\n` +
      `${formatNumber(vehicle.kmsDriven)} km\n` +
      `${vehicle.locationText || 'India'}\n\n` +
      'Listed on CARVIO';

    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        if (typeof navigator.share === 'function') {
          await navigator.share({
            title: vehicle.title,
            text: shareMessage,
          });

          return;
        }

        // Browsers without the share sheet: copy the details instead.
        try {
          await navigator.clipboard.writeText(shareMessage);
          window.alert('Vehicle details copied to clipboard.');
        } catch (clipboardError) {
          window.alert(shareMessage);
        }

        return;
      }

      await Share.share({ message: shareMessage });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.log('SHARE ERROR:', err);
      }
    }
  };

  const toggleBrand = (brand) => {
    setSelectedBrands((previous) =>
      previous.includes(brand)
        ? previous.filter((item) => item !== brand)
        : [...previous, brand]
    );
  };

  const toggleBodyType = (item) => {
    setSelectedBodyTypes((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  };

  const toggleOwner = (item) => {
    setSelectedOwners((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  };

  // Seats / features / city (web sidebar).
  const togglePick = (group, item) => {
    setPicks((previous) => ({
      ...previous,
      [group]: previous[group].includes(item)
        ? previous[group].filter((value) => value !== item)
        : [...previous[group], item],
    }));
  };

  const currentPriceOptions = vehicleType
    ? priceOptions[vehicleType] || []
    : [];

  // Two-wheelers use Petrol or Electric only.
  const currentFuelOptions = vehicleType === 'Two Wheeler'
    ? ['Petrol', 'Electric']
    : fuelOptions;

  const currentBrandOptions = vehicleType
    ? categoryBrandOptions[vehicleType] || []
    : [
        ...new Set(
          Object.values(categoryBrandOptions).flat()
        ),
      ];

  // Search words
  const searchTerms = normalizeText(searchText)
    .split(' ')
    .filter(Boolean);

  const filteredVehicles = vehicles
    .filter((vehicle) => {
      if (vehicleType && vehicle.type !== vehicleType) {
        return false;
      }

      // Home page: Brand filter
      const heroBrand = normalizeText(searchFilters.brand || '');
      const vehicleBrand = normalizeText(vehicle.brand || '');

      if (heroBrand && !vehicleBrand.includes(heroBrand)) {
        return false;
      }

      // Home page: City filter
      const heroCity = normalizeText(searchFilters.city || '');

      if (heroCity && !normalizeText(vehicle.locationText).includes(heroCity)) {
        return false;
      }

      // Home page: Budget filter
      const heroBudget = searchFilters.budget;

      if (heroBudget && typeof heroBudget === 'object') {
        const min = Number(heroBudget.min);
        const max = heroBudget.max;

        if (Number.isFinite(min) && vehicle.price < min) {
          return false;
        }

        if (
          max !== null &&
          max !== undefined &&
          Number.isFinite(Number(max)) &&
          vehicle.price >= Number(max)
        ) {
          return false;
        }
      }

      // Home page: Body Type filter
      const heroBodyType = String(searchFilters.bodyType || '')
        .trim()
        .toLowerCase();

      if (heroBodyType) {
        const bodyType = String(vehicle.bodyType || '')
          .trim()
          .toLowerCase();

        const fuelType = String(vehicle.fuelType || '')
          .trim()
          .toLowerCase();

        if (heroBodyType === 'electric') {
          if (fuelType !== 'electric') {
            return false;
          }
        } else if (heroBodyType === 'luxury') {
          const luxuryBrands = [
            'bmw',
            'mercedes-benz',
            'audi',
            'bentley',
            'ferrari',
            'jaguar',
            'lamborghini',
            'land rover',
            'lexus',
            'maserati',
            'porsche',
            'volvo',
          ];

          const brand = String(vehicle.brand || '').toLowerCase();

          if (
            !luxuryBrands.includes(brand) &&
            bodyType !== 'luxury'
          ) {
            return false;
          }
        } else if (bodyType !== heroBodyType) {
          return false;
        }
      }

      // Search box: brand, model, variant, title, fuel, city ... anything.
      if (searchTerms.length > 0) {
        const haystack = normalizeText(
          [
            vehicle.searchText,
            vehicle.title,
            vehicle.brand,
            vehicle.model,
            vehicle.variant,
            vehicle.type,
            vehicle.fuelType,
            vehicle.transmission,
            vehicle.locationText,
            vehicle.year,
          ]
            .filter(Boolean)
            .join(' ')
        );

        // Also match when the person types the words without a space
        // (for example "marutisuzuki").
        const compact = haystack.replace(/ /g, '');

        const matchesAll = searchTerms.every(
          (term) => haystack.includes(term) || compact.includes(term)
        );

        if (!matchesAll) {
          return false;
        }
      }

      if (
        selectedBrands.length > 0 &&
        !selectedBrands.some(
          (brand) =>
            brandKey(brand) === brandKey(vehicle.brand)
        )
      ) {
        return false;
      }

      if (selectedFuel && vehicle.fuelType !== selectedFuel) {
        return false;
      }

      if (
        selectedTransmission &&
        vehicle.transmission !== selectedTransmission
      ) {
        return false;
      }

      if (selectedPrice) {
        const selected = currentPriceOptions.find(
          (option) => option.label === selectedPrice
        );

        if (selected) {
          // Lower boundary included; upper boundary excluded.
          // This prevents vehicles appearing in two adjacent ranges.
          if (vehicle.price < selected.min) return false;

          if (
            selected.max !== Infinity &&
            vehicle.price >= selected.max
          ) {
            return false;
          }
        }
      }

      // ---- Web sidebar filters ----

      // Budget (min / max boxes)
      if (range.priceMin !== '' && vehicle.price < Number(range.priceMin)) {
        return false;
      }

      if (range.priceMax !== '' && vehicle.price > Number(range.priceMax)) {
        return false;
      }

      // Model year
      const vehicleYear = Number(vehicle.year) || 0;

      if (range.yearMin !== '' && vehicleYear < Number(range.yearMin)) {
        return false;
      }

      if (range.yearMax !== '' && vehicleYear > Number(range.yearMax)) {
        return false;
      }

      // Kms driven
      if (range.kmsMin !== '' && vehicle.kmsDriven < Number(range.kmsMin)) {
        return false;
      }

      if (range.kmsMax !== '' && vehicle.kmsDriven > Number(range.kmsMax)) {
        return false;
      }

      // Body type (Luxury also matches the luxury brands)
      if (selectedBodyTypes.length > 0) {
        const vehicleBodyType = normalizeText(vehicle.bodyType);

        const bodyTypeMatches = selectedBodyTypes.some((selected) => {
          const wanted = normalizeText(selected);

          if (wanted === 'luxury') {
            return (
              vehicleBodyType === 'luxury' ||
              LUXURY_BRANDS_NORMALIZED.includes(
                normalizeText(vehicle.brand)
              )
            );
          }

          return vehicleBodyType === wanted;
        });

        if (!bodyTypeMatches) {
          return false;
        }
      }

      // Owner
      if (
        selectedOwners.length > 0 &&
        !selectedOwners.includes(vehicle.ownerType)
      ) {
        return false;
      }

      // Seats
      if (picks.seats.length > 0 && !picks.seats.includes(vehicle.seats)) {
        return false;
      }

      // Features: the car must have ALL the ticked features
      if (
        picks.features.length > 0 &&
        !picks.features.every((feature) =>
          vehicle.features.some(
            (item) => normalizeText(item) === normalizeText(feature)
          )
        )
      ) {
        return false;
      }

      // City
      if (picks.cities.length > 0 && !picks.cities.includes(vehicle.locationText)) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const now = new Date();

      const aBoostActive =
        a.boostStatus === 'ACTIVE' &&
        a.boostEndDate &&
        new Date(a.boostEndDate) > now;

      const bBoostActive =
        b.boostStatus === 'ACTIVE' &&
        b.boostEndDate &&
        new Date(b.boostEndDate) > now;

      if (aBoostActive && !bBoostActive) return -1;
      if (!aBoostActive && bBoostActive) return 1;

      switch (sortBy) {
        case 'priceLow':
          return a.price - b.price;

        case 'priceHigh':
          return b.price - a.price;

        case 'yearNew':
          return (Number(b.year) || 0) - (Number(a.year) || 0);

        case 'kmsLow':
          return a.kmsDriven - b.kmsDriven;

        default:
          return 0;
      }
    });

  if (selectedVehicle) {
    return (
      <View style={styles.detailsWrapper}>
        {isMobile ? (
          <View style={styles.detailsTopBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={goBackToList}
              activeOpacity={0.8}
              accessibilityLabel="Back to listings"
            >
              <Text style={styles.backButtonIcon}>←</Text>
              <Text style={styles.backButtonText}>Back to listings</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={{ flex: 1 }}>
          <CarDetails
            key={selectedVehicle.id}
            car={selectedVehicle}
            onBack={goBackToList}
            openChat={openChat}
          />
        </View>
      </View>
    );
  }

  const sortLabel =
    sortOptions.find((option) => option.value === sortBy)?.label ||
    'Default';

  // How many choices are on in each filter (dots / badge on the phone).
  const filterCounts = {
    price:
      (selectedPrice ? 1 : 0) +
      (range.priceMin !== '' || range.priceMax !== '' ? 1 : 0),
    brand: selectedBrands.length,
    fuel: selectedFuel ? 1 : 0,
    transmission: selectedTransmission ? 1 : 0,
    year: range.yearMin !== '' || range.yearMax !== '' ? 1 : 0,
    kms: range.kmsMin !== '' || range.kmsMax !== '' ? 1 : 0,
    owner: selectedOwners.length,
    bodyType: selectedBodyTypes.length,
    seats: picks.seats.length,
    features: picks.features.length,
    cities: picks.cities.length,
  };

  const activeFilterCount = Object.values(filterCounts).reduce(
    (total, count) => total + count,
    0
  );

  const vehicleCountText = `${filteredVehicles.length} ${
    filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'
  } available`;

  const typeTabs = vehicleCategories.map((item, index) => {
    const active = vehicleType === item.value;

    return (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.typeTab,
          isMobile && styles.typeTabMobile,
          styles[typeTints[index]],
          active && styles.typeTabActive,
        ]}
        activeOpacity={0.85}
        onPress={() => {
          setVehicleType(active ? '' : item.value);
          setSelectedPrice('');
          setSelectedBrands([]);
          setSelectedFuel('');
          setSelectedTransmission('');
          setRange(emptyRange);
          setSelectedBodyTypes([]);
          setSelectedOwners([]);
          setPicks(emptyPicks);
          setActiveFilterTab('');
        }}
      >
        <Text>{item.icon}</Text>

        <Text
          style={[
            styles.typeTabText,
            isMobile && styles.typeTabTextMobile,
            active && styles.typeTabTextActive,
          ]}
          numberOfLines={2}
        >
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  });

  // "All" + fuel badges. On a phone they sit in one swipeable row, so they
  // never wrap or hide behind the Sort box.
  const fuelChips = (
    <>
      <TouchableOpacity onPress={() => setSelectedFuel('')}>
        <Text
          style={[
            styles.fuelAll,
            selectedFuel !== '' && styles.fuelAllInactive,
          ]}
        >
          All
        </Text>
      </TouchableOpacity>

      {currentFuelOptions.map((fuel) => {
        const active = selectedFuel === fuel;

        return (
          <TouchableOpacity
            key={fuel}
            style={[
              styles.fuelBadge,
              active && styles.fuelBadgeActive,
            ]}
            onPress={() => setSelectedFuel(active ? '' : fuel)}
          >
            <Text
              style={[
                styles.fuelBadgeText,
                active && styles.fuelBadgeTextActive,
              ]}
            >
              {fuel}
            </Text>
          </TouchableOpacity>
        );
      })}
    </>
  );

  // The listing area (heading + skeleton / error / cards / empty), shared by
  // the phone and the wide layouts.
  // The Home page choices (city, brand, budget ...) filter the list too, so
  // they are shown here; otherwise the list looks "empty" for no reason.
  const lakhText = (amount) => {
    const number = Number(amount);

    if (number >= 10000000) return `${number / 10000000} Cr`;
    if (number >= 100000) return `${number / 100000}L`;

    return formatNumber(number);
  };

  const homeChips = [];

  if (searchFilters?.city) {
    homeChips.push(`📍 ${searchFilters.city}`);
  }

  if (searchFilters?.brand) {
    homeChips.push(String(searchFilters.brand));
  }

  if (searchFilters?.bodyType) {
    homeChips.push(String(searchFilters.bodyType));
  }

  if (searchFilters?.budget && typeof searchFilters.budget === 'object') {
    const { min, max } = searchFilters.budget;

    homeChips.push(
      max === null || max === undefined
        ? `₹${lakhText(min)}+`
        : Number(min) > 0
          ? `₹${lakhText(min)} - ${lakhText(max)}`
          : `Under ₹${lakhText(max)}`
    );
  }

  const homeChipsView =
    homeChips.length > 0 ? (
      <View style={styles.homeChipsRow}>
        {homeChips.map((label) => (
          <View key={label} style={styles.homeChip}>
            <Text style={styles.homeChipText} numberOfLines={1}>
              {label}
            </Text>
          </View>
        ))}

        {typeof onClearSearchFilters === 'function' ? (
          <TouchableOpacity
            style={styles.homeChipClear}
            onPress={onClearSearchFilters}
            accessibilityLabel="Clear home page filters"
          >
            <Text style={styles.homeChipClearText}>✕ Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    ) : null;

  // "No two wheelers yet" only when nothing is narrowing the list.
  const noBikesYet = hideFilters && !searchText && homeChips.length === 0;

  const listings = (
    <>
          {homeChipsView}

          {isMobile ? null : (
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              {vehicleType
                ? `${vehicleType} Listings`
                : 'Latest Listings'}
            </Text>

            <Text style={styles.resultsCount}>
              {loading ? 'Loading vehicles...' : vehicleCountText}
            </Text>
          </View>
          )}

          {loading ? (
            <View style={[styles.cardsGrid, gridStyle]}>
              {[1, 2, 3, 4].map((item) => (
                <SkeletonCard
                  key={item}
                  isMobile={isMobile}
                  cardStyle={cardStyle}
                />
              ))}
            </View>
          ) : error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>⚠️</Text>

              <Text style={styles.emptyTitle}>
                Unable to load vehicles
              </Text>

              <Text style={styles.emptyText}>{error}</Text>

              <TouchableOpacity
                style={styles.emptyClearButton}
                onPress={() => fetchVehicles()}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyClearText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : filteredVehicles.length > 0 ? (
            <View style={[styles.cardsGrid, gridStyle]}>
              {filteredVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  isLiked={likedVehicles.includes(vehicle.id)}
                  onLike={handleLike}
                  onShare={handleShare}
                  onView={openVehicle}
                  cardStyle={cardStyle}
                  imageStyle={imageStyle}
                  isMobile={isMobile}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🚘</Text>

              <Text style={styles.emptyTitle}>
                {noBikesYet ? 'No two wheelers yet' : 'No vehicles found'}
              </Text>

              <Text style={styles.emptyText}>
                {noBikesYet
                  ? 'Two wheeler ads will appear here.'
                  : 'Try changing your filters or search.'}
              </Text>

              <TouchableOpacity
                style={styles.emptyClearButton}
                onPress={clearFilters}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyClearText}>
                  {noBikesYet ? 'View All Vehicles' : 'Clear Filters'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
    </>
  );

  // ---------- Phone: options for the filter opened from the left rail ----------
  // Choices that come from the vehicles themselves (only values that exist).
  const typedVehicles = vehicles.filter(
    (vehicle) => !vehicleType || vehicle.type === vehicleType
  );

  const uniqueValues = (values, selected) =>
    [...new Set([...values, ...selected].filter(Boolean))].sort((a, b) =>
      String(a).localeCompare(String(b), 'en', { numeric: true })
    );

  const renderChecks = (
    options,
    isActive,
    onToggle,
    suffix = '',
    searchable = false
  ) => {
    const needle = normalizeText(sheetQuery);

    const shown =
      searchable && needle
        ? options.filter((option) =>
            normalizeText(option).includes(needle)
          )
        : options;

    return (
      <>
        {searchable && options.length > 8 ? (
          <TextInput
            key="sheet-search"
            style={styles.sheetSearch}
            value={sheetQuery}
            onChangeText={setSheetQuery}
            placeholder="Search..."
            placeholderTextColor="#98A2B3"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Search in this filter"
          />
        ) : null}

        {shown.length > 0 ? (
          shown.map((option) => (
            <CheckRow
              key={option}
              label={`${option}${suffix}`}
              active={isActive(option)}
              onPress={() => onToggle(option)}
            />
          ))
        ) : (
          <Text style={styles.noOptionText}>
            {options.length > 0
              ? 'No match found.'
              : 'No options available yet.'}
          </Text>
        )}
      </>
    );
  };

  const renderFilterOptions = () => {
    switch (activeFilterTab) {
      case 'price':
        return (
          <>
            {currentPriceOptions.map((option) => (
              <CheckRow
                key={option.label}
                label={option.label}
                active={selectedPrice === option.label}
                onPress={() =>
                  setSelectedPrice(
                    selectedPrice === option.label ? '' : option.label
                  )
                }
              />
            ))}
            {!vehicleType ? (
              <Text style={styles.noOptionText}>
                Select a vehicle type to see price ranges, or type below.
              </Text>
            ) : null}
            <RangeInputs minKey="priceMin" maxKey="priceMax" range={range} setRange={setRange} />
          </>
        );
      case 'brand':
        return renderChecks(currentBrandOptions, (item) => selectedBrands.includes(item), toggleBrand, '', true);
      case 'fuel':
        return renderChecks(
          currentFuelOptions,
          (item) => selectedFuel === item,
          (item) => setSelectedFuel(selectedFuel === item ? '' : item)
        );
      case 'transmission':
        return renderChecks(
          transmissionOptions,
          (item) => selectedTransmission === item,
          (item) => setSelectedTransmission(selectedTransmission === item ? '' : item)
        );
      case 'year':
        return <RangeInputs minKey="yearMin" maxKey="yearMax" range={range} setRange={setRange} />;
      case 'kms':
        return <RangeInputs minKey="kmsMin" maxKey="kmsMax" range={range} setRange={setRange} />;
      case 'owner':
        return renderChecks(
          uniqueValues(typedVehicles.map((v) => v.ownerType), selectedOwners),
          (item) => selectedOwners.includes(item),
          toggleOwner
        );
      case 'bodyType':
        return renderChecks(
          uniqueValues(typedVehicles.map((v) => v.bodyType), selectedBodyTypes),
          (item) => selectedBodyTypes.includes(item),
          toggleBodyType
        );
      case 'seats':
      case 'features':
      case 'cities': {
        const group = activeFilterTab;
        const values = typedVehicles.flatMap((v) =>
          group === 'seats'
              ? [v.seats]
              : group === 'features'
                ? v.features
                : [v.locationText]
        );

        return renderChecks(
          uniqueValues(values, picks[group]),
          (item) => picks[group].includes(item),
          (item) => togglePick(group, item),
          group === 'seats' ? ' Seats' : '',
          group !== 'seats'
        );
      }
      default:
        return null;
    }
  };

  // "Reset" inside the open filter clears only that filter.
  const resetActiveFilter = () => {
    switch (activeFilterTab) {
      case 'price':
        setSelectedPrice('');
        setRange((previous) => ({ ...previous, priceMin: '', priceMax: '' }));
        break;
      case 'brand':
        setSelectedBrands([]);
        break;
      case 'fuel':
        setSelectedFuel('');
        break;
      case 'transmission':
        setSelectedTransmission('');
        break;
      case 'year':
        setRange((previous) => ({ ...previous, yearMin: '', yearMax: '' }));
        break;
      case 'kms':
        setRange((previous) => ({ ...previous, kmsMin: '', kmsMax: '' }));
        break;
      case 'owner':
        setSelectedOwners([]);
        break;
      case 'bodyType':
        setSelectedBodyTypes([]);
        break;
      case 'seats':
      case 'features':
      case 'cities':
        setPicks((previous) => ({ ...previous, [activeFilterTab]: [] }));
        break;
      default:
        break;
    }
  };

  const sortControl = (
    <View style={[styles.sortWrap, isMobile && styles.sortWrapMobile]}>
      {isMobile ? null : <Text style={styles.sortLabelSmall}>Sort By</Text>}

      <TouchableOpacity
        style={[styles.sortBox, isMobile && styles.sortBoxMobile]}
        onPress={() => setSortOpen((previous) => !previous)}
        activeOpacity={0.8}
        accessibilityLabel="Sort vehicles"
      >
        <Text style={[styles.sortValue, isMobile && styles.sortValueMobile]} numberOfLines={1}>
          {isMobile && sortBy === 'default' ? 'Sort' : sortLabel}
        </Text>

        <Text style={styles.sortValue}>▾</Text>
      </TouchableOpacity>

      {sortOpen ? (
        <View style={[styles.sortMenu, isMobile && styles.sortMenuMobile]}>
          {sortOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.sortItem,
                sortBy === option.value && styles.sortItemActive,
              ]}
              onPress={() => {
                setSortBy(option.value);
                setSortOpen(false);
              }}
            >
              <Text
                style={[
                  styles.sortItemText,
                  sortBy === option.value && styles.sortItemTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={['#5B2A86']}
      tintColor="#5B2A86"
    />
  );

  // ---------- Phone: filter rail on the left, vehicles on the right ----------
  if (isMobile) {
    const openTab = mobileFilterTabs.find((tab) => tab.key === activeFilterTab);
    const railTabs = mobileFilterTabs;

    return (
      <View style={styles.mobileScreen}>
        {openTab ? null : (
        <View style={styles.mobileTopArea}>
          <View style={styles.typeRowMobile}>{typeTabs}</View>

          <View style={styles.mobileToolbar}>
            <View style={styles.mobileToolbarText}>
              <Text style={styles.mobileToolbarTitle} numberOfLines={1}>
                {vehicleType ? `${vehicleType} Listings` : 'Latest Listings'}
              </Text>
              <Text style={styles.resultsCount} numberOfLines={1}>
                {loading ? 'Loading...' : vehicleCountText}
              </Text>
            </View>
            {sortControl}
          </View>
        </View>
        )}

        <View style={styles.mobileBody}>
          {hideFilters ? null : (
          <View style={styles.rail}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.railContent}
            >
              {activeFilterCount > 0 ? (
                <TouchableOpacity
                  style={styles.railClear}
                  onPress={() => {
                    clearFilters();
                    setActiveFilterTab('');
                  }}
                >
                  <Text style={styles.railClearText}>Clear ({activeFilterCount})</Text>
                </TouchableOpacity>
              ) : null}

              {railTabs.map((tab) => {
                const open = activeFilterTab === tab.key;

                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[styles.railItem, open && styles.railItemActive]}
                    onPress={() => {
                      setSortOpen(false);
                      setActiveFilterTab(open ? '' : tab.key);
                    }}
                    accessibilityLabel={`${tab.label} filter`}
                  >
                    <Text style={styles.railIcon}>{tab.icon}</Text>
                    <Text style={[styles.railText, open && styles.railTextActive]}>
                      {tab.label}
                    </Text>
                    {filterCounts[tab.key] > 0 ? (
                      <View style={styles.railBadge}>
                        <Text style={styles.railBadgeText}>{filterCounts[tab.key]}</Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
          )}

          <View style={styles.mobileContent}>
            <ScrollView
              key={vehicleType}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.mobileListContent}
              refreshControl={refreshControl}
            >
              {listings}
            </ScrollView>

            {openTab ? (
              <View style={styles.filterSheet}>
                <View style={styles.filterSheetHeader}>
                  <Text style={styles.filterSheetTitle} numberOfLines={1}>
                    {openTab.label}
                    {filterCounts[openTab.key] > 0
                      ? ` (${filterCounts[openTab.key]})`
                      : ''}
                  </Text>

                  {filterCounts[openTab.key] > 0 ? (
                    <TouchableOpacity
                      style={styles.filterSheetReset}
                      onPress={resetActiveFilter}
                      accessibilityLabel="Reset this filter"
                    >
                      <Text style={styles.filterSheetResetText}>Reset</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={styles.filterSheetClose}
                    onPress={() => setActiveFilterTab('')}
                    accessibilityLabel="Close filter"
                  >
                    <Text style={styles.filterSheetCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  key={openTab.key}
                  style={styles.filterSheetScroll}
                  contentContainerStyle={styles.filterSheetBody}
                  keyboardShouldPersistTaps="handled"
                >
                  {renderFilterOptions()}
                </ScrollView>

                <View style={styles.filterSheetFooter}>
                  <TouchableOpacity
                    style={styles.filterShowButton}
                    onPress={() => setActiveFilterTab('')}
                  >
                    <Text style={styles.filterShowText}>
                      Show {filteredVehicles.length} results
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      <View style={styles.typeRow}>{typeTabs}</View>

      <View style={styles.topBar}>
        <View style={styles.fuelCenter}>
          {hideFilters ? null : (
            <>
              <Text style={styles.discoverText}>Discover Preowned Car by</Text>
              <View style={styles.fuelRow}>{fuelChips}</View>
            </>
          )}
        </View>

        {sortControl}
      </View>

      <View style={styles.marketplaceContainer}>
        {/* Web / tablet / laptop: the Cars24-style sidebar. */}
        {hideFilters ? null : (
        <FilterSidebar
          vehicleType={vehicleType}
          vehicles={vehicles}
          brandOptions={currentBrandOptions}
          fuelOptions={currentFuelOptions}
          range={range}
          setRange={setRange}
          selectedBrands={selectedBrands}
          toggleBrand={toggleBrand}
          selectedFuel={selectedFuel}
          setSelectedFuel={setSelectedFuel}
          selectedTransmission={selectedTransmission}
          setSelectedTransmission={setSelectedTransmission}
          selectedBodyTypes={selectedBodyTypes}
          toggleBodyType={toggleBodyType}
          selectedOwners={selectedOwners}
          toggleOwner={toggleOwner}
          picks={picks}
          togglePick={togglePick}
          onClear={clearFilters}
        />
        )}

        <View style={styles.listingsContainer}>
          {listings}
        </View>
      </View>
    </ScrollView>
  );
}