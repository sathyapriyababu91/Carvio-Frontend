import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  Alert,
  Animated,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { styles } from '../styles/HomeListings.styles';
import { getToken } from '../utils/authStorage';
import { API_URL } from '../utils/config';

const notify = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const formatNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString('en-IN') : '0';
};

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
        part.trim() !== '' &&
        !Number.isNaN(Number(part.trim()))
    );

  return looksLikeCoordinates ? '' : text;
};

// Cards show only "Area, City"; the full address stays on the details page.
const getShortLocation = (location) =>
  getLocationText(location)
    .split(',')
    .slice(0, 2)
    .join(',')
    .trim();

const getPhone = (car) => {
  const seller =
    typeof car.seller === 'object' ? car.seller || {} : {};

  const value =
    car.phone ||
    car.mobile ||
    car.contactNumber ||
    car.sellerPhone ||
    seller.phone ||
    seller.mobile ||
    seller.phoneNumber ||
    '';

  return String(value).replace(/[^\d+]/g, '');
};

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

const isBoostActive = (vehicle) =>
  vehicle.status !== 'SOLD' &&
  vehicle.boostStatus === 'ACTIVE' &&
  vehicle.boostEndDate &&
  new Date(vehicle.boostEndDate).getTime() > Date.now();

const formatPosted = (date) => {
  if (!date) return '';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  return `Posted ${parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  })}`;
};

const SkeletonBlock = ({ style }) => {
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

  return (
    <Animated.View
      style={[styles.skeletonBlock, style, { opacity: pulse }]}
    />
  );
};

const SkeletonVehicleCard = ({ isMobile, cardWidth }) => {
  if (isMobile) {
    return (
      <View
        style={[styles.card, styles.cardMobile, { width: cardWidth }]}
      >
        <SkeletonBlock
          style={{ width: '100%', aspectRatio: 1.33, borderRadius: 0 }}
        />

        <View style={styles.cardBodyMobile}>
          <SkeletonBlock style={{ width: '55%', height: 16 }} />
          <SkeletonBlock
            style={{ width: '90%', height: 12, marginTop: 8 }}
          />
          <SkeletonBlock
            style={{ width: '70%', height: 10, marginTop: 8 }}
          />
          <SkeletonBlock
            style={{ width: '50%', height: 10, marginTop: 10 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <SkeletonBlock
        style={{ width: '100%', aspectRatio: 1.55, borderRadius: 0 }}
      />

      <View style={styles.cardBody}>
        <SkeletonBlock style={{ width: '40%', height: 21 }} />
        <SkeletonBlock
          style={{ width: '75%', height: 15, marginTop: 12 }}
        />
        <SkeletonBlock
          style={{ width: '60%', height: 11, marginTop: 10 }}
        />
      </View>

      <View style={styles.actionRow}>
        <SkeletonBlock
          style={{ flex: 1, height: 45, borderRadius: 12 }}
        />
        <SkeletonBlock
          style={{ flex: 1, height: 45, borderRadius: 12 }}
        />
      </View>
    </View>
  );
};

export default function HomeListings({
  vehicleType = '',
  setActiveTab,
  onOpenVehicle,
  openChat,
}) {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const columns = isMobile
    ? 2
    : width >= 1500
      ? 4
      : width >= 1000
        ? 3
        : 2;

  const cardWidth = isMobile
    ? '48%'
    : columns === 4
      ? '23.5%'
      : columns === 3
        ? '31.5%'
        : '48.5%';

  const homeLimit = columns === 2 ? 8 : columns * 2;

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [failedImages, setFailedImages] = useState({});
  const [likedVehicles, setLikedVehicles] = useState([]);

  // LOAD FAVOURITES

  const loadFavourites = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) return;

      const response = await fetch(`${API_URL}/user/favourites`, {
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
      console.log('HOME LOAD FAVOURITES ERROR:', err);
    }
  }, []);

  // FETCH ACTIVE AND SOLD VEHICLES

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/car/all`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        setVehicles([]);
        setError(data.message || 'Unable to load vehicles.');
        return;
      }

      const formatted = (data.cars || [])
        .filter(
          (car) =>
            !car.status ||
            car.status === 'ACTIVE' ||
            car.status === 'SOLD'
        )
        .map((car) => ({
          id: car._id,
          _id: car._id,

          seller:
            typeof car.seller === 'object'
              ? car.seller?._id
              : car.seller,

          phone: getPhone(car),
          type: car.vehicleType,

          bodyType:
            car.bodyType ||
            car.bodyTypeName ||
            car.carType ||
            '',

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
          locationText: getShortLocation(car.location),

          images: Array.isArray(car.images)
            ? car.images.filter(Boolean)
            : [],

          condition: car.condition || 'Used Vehicle',
          ownerType: car.ownerType || '1st Owner',
          description: car.description || '',
          expiresAt: car.expiresAt,
          status: car.status || 'ACTIVE',
          createdAt: car.createdAt || null,
          boostStatus: car.boostStatus || 'NONE',
          boostEndDate: car.boostEndDate || null,
        }));

      setVehicles(formatted);
    } catch (err) {
      console.log('HOME LISTINGS ERROR:', err);
      setVehicles([]);
      setError('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
    loadFavourites();
  }, [fetchVehicles, loadFavourites]);

  // ACTIVE FIRST, SOLD AFTER ACTIVE

  const visibleVehicles = vehicles
    .filter(
      (vehicle) => !vehicleType || vehicle.type === vehicleType
    )
    .sort((a, b) => {
      const aSold = a.status === 'SOLD';
      const bSold = b.status === 'SOLD';

      if (aSold && !bSold) return 1;
      if (!aSold && bSold) return -1;

      if (!aSold && !bSold) {
        const aBoost = isBoostActive(a);
        const bBoost = isBoostActive(b);

        if (aBoost && !bBoost) return -1;
        if (!aBoost && bBoost) return 1;
      }

      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });

  const shownVehicles = visibleVehicles.slice(0, homeLimit);

  // OPEN VEHICLE

  const openVehicle = (vehicle) => {
    if (typeof onOpenVehicle === 'function') {
      onOpenVehicle(vehicle);
    } else if (typeof setActiveTab === 'function') {
      setActiveTab('BUY CARS');
    }
  };

  // ADD OR REMOVE FAVOURITE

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
        `${API_URL}/user/favourite/${vehicleId}`,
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
        throw new Error(data.message || 'Unable to update favourite');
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
      console.log('HOME FAVOURITE ERROR:', err);
      notify('Error', err.message || 'Unable to update favourite');
    }
  };

  // CALL SELLER

  const handleCall = async (vehicle) => {
    if (!vehicle.phone) {
      notify(
        'Number not available',
        'The seller has not shared a phone number.'
      );
      return;
    }

    try {
      await Linking.openURL(`tel:${vehicle.phone}`);
    } catch (err) {
      console.log('HOME CALL ERROR:', err);
      notify('Call failed', 'Unable to open the phone dialer.');
    }
  };

  // CHAT WITH SELLER

  const handleChat = async (vehicle) => {
    const token = await getToken();

    if (!token) {
      notify('Login Required', 'Please login to chat with the seller.');

      if (typeof setActiveTab === 'function') {
        setActiveTab('LOGIN');
      }

      return;
    }

    if (!vehicle.seller) {
      notify('Error', 'Seller information is not available.');
      return;
    }

    if (typeof openChat === 'function') {
      openChat({
        car: vehicle,
        sellerId: vehicle.seller,
      });
    } else {
      notify('Chat Unavailable', 'Unable to open chat right now.');
    }
  };

  const heading =
    vehicleType === 'Car'
      ? 'Cars for you'
      : vehicleType === 'Two Wheeler'
        ? 'Two wheelers for you'
        : vehicleType === 'Commercial Vehicle'
          ? 'Commercial vehicles for you'
          : 'Fresh recommendations';

  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <View style={[styles.headingTextWrap, local.headingWrap]}>
          <Text
            style={[styles.heading, isMobile && local.headingMobile]}
            numberOfLines={2}
          >
            {heading}
          </Text>

          {!loading && !error ? (
            <Text style={styles.headingCount}>
              {visibleVehicles.length}{' '}
              {visibleVehicles.length === 1 ? 'vehicle' : 'vehicles'}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={() => setActiveTab && setActiveTab('BUY CARS')}
          hitSlop={12}
          accessibilityRole="button"
        >
          <Text style={styles.viewAll}>View all →</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={[styles.grid, isMobile && styles.gridMobile]}>
          {[1, 2, 3, 4].map((item) => (
            <SkeletonVehicleCard
              key={item}
              isMobile={isMobile}
              cardWidth={cardWidth}
            />
          ))}
        </View>
      ) : error ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateIcon}>⚠️</Text>
          <Text style={styles.stateTitle}>Something went wrong</Text>
          <Text style={styles.stateText}>{error}</Text>

          <Pressable
            style={styles.stateButton}
            onPress={() => fetchVehicles()}
          >
            <Text style={styles.stateButtonText}>Try Again</Text>
          </Pressable>
        </View>
      ) : shownVehicles.length === 0 ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateIcon}>🚘</Text>
          <Text style={styles.stateTitle}>No vehicles found</Text>
          <Text style={styles.stateText}>
            No listings in this category yet. Check back soon.
          </Text>
        </View>
      ) : (
        <View style={[styles.grid, isMobile && styles.gridMobile]}>
          {shownVehicles.map((vehicle) => {
            const image =
              !failedImages[vehicle.id] && vehicle.images.length > 0
                ? getValidImageUrl(vehicle.images[0])
                : null;

            const posted = formatPosted(vehicle.createdAt);
            const featured = isBoostActive(vehicle);
            const isLiked = likedVehicles.includes(vehicle.id);
            const isSold = vehicle.status === 'SOLD';

            return (
              <View
                key={vehicle.id}
                style={[
                  styles.card,
                  isMobile && styles.cardMobile,
                  { width: cardWidth },
                ]}
              >
                {/* IMAGE SECTION */}

                <View
                  style={[
                    styles.imageWrap,
                    isMobile && styles.imageWrapMobile,
                  ]}
                >
                  <Pressable
                    onPress={() => openVehicle(vehicle)}
                    style={styles.imagePress}
                    accessibilityRole="button"
                    accessibilityLabel={`View details of ${vehicle.title}`}
                  >
                    {image ? (
                      <Image
                        source={{ uri: image }}
                        style={styles.image}
                        resizeMode="cover"
                        onError={() =>
                          setFailedImages((previous) => ({
                            ...previous,
                            [vehicle.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderIcon}>
                          {vehicle.icon}
                        </Text>
                        <Text style={styles.placeholderText}>
                          No Image Available
                        </Text>
                      </View>
                    )}
                  </Pressable>

                  {/* SOLD OUT OVERLAY */}

                  {isSold ? (
                    <View
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.42)',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 5,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: '#D92332',
                          paddingHorizontal: 22,
                          paddingVertical: 10,
                          borderRadius: 6,
                          transform: [{ rotate: '-8deg' }],
                        }}
                      >
                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontSize: isMobile ? 17 : 22,
                            fontWeight: '900',
                            letterSpacing: 2,
                          }}
                        >
                          SOLD OUT
                        </Text>
                      </View>
                    </View>
                  ) : featured ? (
                    <View
                      style={[
                        styles.featuredBadge,
                        isMobile && styles.featuredBadgeMobile,
                      ]}
                    >
                      <Text style={styles.featuredBadgeText}>
                        FEATURED
                      </Text>
                    </View>
                  ) : null}

                  {/* FAVOURITE BUTTON */}

                  <Pressable
                    style={({ pressed }) => [
                      styles.likeButton,
                      isMobile && styles.likeButtonMobile,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleLike(vehicle.id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isLiked
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                  >
                    <Text
                      style={[
                        styles.likeIcon,
                        isMobile && styles.likeIconMobile,
                        isLiked && styles.likeIconActive,
                      ]}
                    >
                      {isLiked ? '♥' : '♡'}
                    </Text>
                  </Pressable>

                  {/* PHOTO COUNT */}

                  {vehicle.images.length > 1 ? (
                    <View
                      style={[
                        styles.photoCount,
                        isMobile && styles.photoCountMobile,
                      ]}
                    >
                      <Text style={styles.photoCountText}>
                        1/{vehicle.images.length}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* VEHICLE DETAILS */}

                <Pressable
                  onPress={() => openVehicle(vehicle)}
                  style={isMobile ? styles.detailsPressMobile : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={`View details of ${vehicle.title}`}
                >
                  <View
                    style={[
                      styles.cardBody,
                      isMobile && styles.cardBodyMobile,
                    ]}
                  >
                    <View style={styles.priceRow}>
                      <Text
                        style={[
                          styles.price,
                          isMobile && styles.priceMobile,
                        ]}
                      >
                        ₹ {formatNumber(vehicle.price)}
                      </Text>

                      {posted && !isMobile ? (
                        <View style={styles.postedPill}>
                          <Text style={styles.postedPillIcon}>🕒</Text>
                          <Text style={styles.postedPillText}>
                            {posted}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Text
                      style={[
                        styles.title,
                        isMobile && styles.titleMobile,
                      ]}
                      numberOfLines={1}
                    >
                      {vehicle.title}
                    </Text>

                    {isMobile ? (
                      <Text style={styles.metaMobile} numberOfLines={1}>
                        {[
                          vehicle.year ? String(vehicle.year) : '',
                          vehicle.kmsDriven
                            ? `${formatNumber(vehicle.kmsDriven)} km`
                            : '',
                          vehicle.fuelType,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                    ) : (
                      <Text style={styles.meta} numberOfLines={1}>
                        {[
                          vehicle.year,
                          vehicle.fuelType,
                          vehicle.kmsDriven
                            ? `${formatNumber(vehicle.kmsDriven)} km`
                            : '',
                          vehicle.transmission,
                        ]
                          .filter(Boolean)
                          .join('  •  ')}
                      </Text>
                    )}

                    {isMobile ? (
                      <View style={styles.footerRow}>
                        <Text
                          style={styles.locationMobile}
                          numberOfLines={1}
                        >
                          📍 {vehicle.locationText || 'Location not available'}
                        </Text>

                        {posted ? (
                          <Text
                            style={styles.postedMobile}
                            numberOfLines={1}
                          >
                            {posted.replace('Posted ', '')}
                          </Text>
                        ) : null}
                      </View>
                    ) : (
                      <Text style={styles.location} numberOfLines={1}>
                        📍 {vehicle.locationText || 'Location not available'}
                      </Text>
                    )}
                  </View>
                </Pressable>

                {/* CHAT AND CALL - ACTIVE VEHICLES ONLY */}

                {!isSold ? (
                  <View
                    style={[
                      styles.actionRow,
                      isMobile && styles.actionRowMobile,
                    ]}
                  >
                    <Pressable
                      style={({ pressed }) => [
                        styles.chatButton,
                        isMobile && styles.actionButtonMobile,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => handleChat(vehicle)}
                      accessibilityRole="button"
                      accessibilityLabel={`Chat with seller about ${vehicle.title}`}
                    >
                      <Text
                        style={[
                          styles.chatButtonText,
                          isMobile && styles.actionTextMobile,
                        ]}
                      >
                        Chat
                      </Text>
                    </Pressable>

                    {vehicle.phone ? (
                      <Pressable
                        style={({ pressed }) => [
                          styles.callButton,
                          isMobile && styles.actionButtonMobile,
                          pressed && styles.pressed,
                        ]}
                        onPress={() => handleCall(vehicle)}
                        accessibilityRole="button"
                        accessibilityLabel={`Call seller about ${vehicle.title}`}
                      >
                        <Text
                          style={[
                            styles.callButtonText,
                            isMobile && styles.actionTextMobile,
                          ]}
                        >
                          Call
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}

      {!loading &&
      !error &&
      visibleVehicles.length > homeLimit ? (
        <Pressable
          style={({ pressed }) => [
            styles.moreButton,
            pressed && styles.pressed,
          ]}
          onPress={() => setActiveTab && setActiveTab('BUY CARS')}
          accessibilityRole="button"
        >
          <Text style={styles.moreButtonText}>
            View all {visibleVehicles.length} vehicles →
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Keeps the heading clear of "View all" on small phones.
const local = StyleSheet.create({
  headingWrap: { flex: 1, minWidth: 0, paddingRight: 12 },
  headingMobile: { fontSize: 18, lineHeight: 23 },
});