import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { styles } from '../styles/PremiumHero.styles';
import HomeListings from './HomeListings';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

// VEHICLE IMAGES
const CAR_IMAGE =
  'https://motozite.com/_next/image?url=https%3A%2F%2Fmotoziteprodstorage.blob.core.windows.net%2Fweb-media%2Fpre_images%2F1_1787828927356_cjpxe.jpg&w=1920&q=75';

const BIKE_IMAGE =
  'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1600&q=90';

const COMMERCIAL_IMAGE = require('../assets/carvio-commercial-truck.png');

// MAIN HERO SLIDES
const VEHICLE_SLIDES = [
  {
    title: 'Find Your Perfect Ride.',
    subtitle: 'Explore premium cars from trusted sellers.',
    image: CAR_IMAGE,
    label: 'PREMIUM CARS',
  },
  {
    title: 'Ride Your Way.',
    subtitle: 'Discover premium two-wheelers for every journey.',
    image: BIKE_IMAGE,
    label: 'TWO WHEELERS',
  },
  {
    title: 'Move More. Go Further.',
    subtitle: 'Find reliable commercial vehicles for your business.',
    image: COMMERCIAL_IMAGE,
    label: 'COMMERCIAL VEHICLES',
  },
];

// CATEGORY CARDS

const VEHICLE_CATEGORIES = [
  {
    title: 'Cars',
    value: 'Car',
    description: 'Find your next car',
    image:
      'https://motozite.com/_next/image?url=https%3A%2F%2Fmotoziteprodstorage.blob.core.windows.net%2Fweb-media%2Fpre_images%2F1_1787828927356_cjpxe.jpg&w=1920&q=75',
  },
  {
    title: 'Two Wheelers',
    value: 'Two Wheeler',
    description: 'Explore premium bikes',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=700&h=500&q=85',
  },
  {
    title: 'Commercial',
    value: 'Commercial Vehicle',
    description: 'Vehicles for business',
    image: require('../assets/carvio-commercial-truck.png'),
  },
];


const SELL_FEATURES = [
  'Fast Listing',
  'Trusted Buyers',
  'Better Price',
];

export default function PremiumHero({
  setActiveTab,
  userName,
  onSearch,
  openChat,
  onOpenVehicle,
}) {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const isSmallMobile = width < 380;

  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedType, setSelectedType] = useState('');
  const [failedImages, setFailedImages] = useState({});

  const imageOpacity = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentMove = useRef(new Animated.Value(18)).current;

  const activeSlide = VEHICLE_SLIDES[slideIndex];

  const imageFailed = Boolean(failedImages[activeSlide.image]);

  const titleWords = activeSlide.title.split(' ');
  const titleLast = titleWords.pop();
  const titleStart = titleWords.join(' ');

  // CONTENT ANIMATION
  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(contentMove, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [contentOpacity, contentMove]);

  // AUTO SLIDER
  useEffect(() => {
    let active = true;

    const timer = setInterval(() => {
      Animated.timing(imageOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(({ finished }) => {
        if (finished && active) {
          setSlideIndex((current) =>
            (current + 1) % VEHICLE_SLIDES.length
          );

          imageOpacity.setValue(0);

          Animated.timing(imageOpacity, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: USE_NATIVE_DRIVER,
          }).start();
        }
      });
    }, 5000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [imageOpacity]);

  // MANUAL SLIDER
  const goToSlide = (index) => {
    imageOpacity.stopAnimation();
    imageOpacity.setValue(0);

    setSlideIndex(index);

    Animated.timing(imageOpacity, {
      toValue: 1,
      duration: 600,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  // MAIN BANNER IMAGE
  // On a phone the picture sits in its own box on top (the text is below
  // it), so the whole vehicle is visible and not zoomed in.
  const imageLayer = (
    <Animated.View
      style={[
        styles.imageFill,
        isMobile && styles.imageFillMobile,
        isMobile && isSmallMobile && styles.imageFillSmall,
        { opacity: imageOpacity },
      ]}
    >
      {imageFailed ? (
        <View style={styles.imageFallback}>
          <Text style={styles.imageFallbackText}>
            CARVIO
          </Text>
        </View>
      ) : (
        <Image
          key={activeSlide.label}
          source={
            typeof activeSlide.image === 'string'
              ? { uri: activeSlide.image }
              : activeSlide.image
          }
          style={styles.heroImage}
          resizeMode="cover"
          onError={() =>
            setFailedImages((previous) => ({
              ...previous,
              [activeSlide.image]: true,
            }))
          }
        />
      )}

      <View
        style={[
          styles.imageFade,
          isMobile && styles.imageFadeMobile,
        ]}
      />
    </Animated.View>
  );

  return (
    <View
      style={[
        styles.heroContainer,
        isMobile && styles.heroMobile,
      ]}
    >
      {/* MAIN HERO BANNER */}

      <View
        style={[
          styles.bannerWrap,
          isMobile && styles.bannerWrapMobile,
        ]}
      >
        <View
          style={[
            styles.banner,
            isMobile && styles.bannerMobile,
            isMobile &&
              isSmallMobile &&
              styles.bannerSmall,
          ]}
        >
          {imageLayer}

          {isMobile ? (
            <View style={styles.mobileBadge}>
              <View style={styles.badgeDot} />

              <Text style={styles.mobileBadgeText}>
                INDIA'S SMARTER AUTO MARKETPLACE
              </Text>
            </View>
          ) : null}

          <Animated.View
            style={[
              styles.contentContainer,
              isMobile && styles.contentMobile,
              isSmallMobile && styles.contentSmall,
              {
                opacity: contentOpacity,
                transform: [
                  { translateY: contentMove },
                ],
              },
            ]}
          >
            {!isMobile ? (
              <View style={styles.topBadge}>
                <View style={styles.badgeDot} />

                <Text style={styles.topBadgeText}>
                  INDIA'S SMARTER AUTO MARKETPLACE
                </Text>
              </View>
            ) : null}

            <Text
              style={[
                styles.heroTitle,
                isMobile && styles.heroTitleMobile,
                isSmallMobile && styles.heroTitleSmall,
              ]}
            >
              {titleStart}{' '}

              <Text
                style={[
                  styles.heroTitleAccent,
                  isMobile &&
                    styles.heroTitleAccentMobile,
                ]}
              >
                {titleLast}
              </Text>
            </Text>

            {!isMobile || userName ? (
              <Text
                style={[
                  styles.welcomeText,
                  isMobile && styles.welcomeTextMobile,
                ]}
              >
                {userName
                  ? `Welcome back, ${userName} 👋`
                  : 'Buy smarter. Sell faster.'}
              </Text>
            ) : null}

            <Text
              numberOfLines={isMobile ? 1 : undefined}
              style={[
                styles.heroSubtitle,
                isMobile && styles.heroSubtitleMobile,
              ]}
            >
              {activeSlide.subtitle}

              {!isMobile
                ? ' Buy or sell with confidence on CARVIO.'
                : ''}
            </Text>

            {!isMobile ? (
              <View style={styles.trustRow}>
                <View style={styles.trustItem}>
                  <View style={styles.trustIcon}>
                    <Text style={styles.trustIconText}>
                      ✓
                    </Text>
                  </View>

                  <Text style={styles.trustText}>
                    Verified Listings
                  </Text>
                </View>

                <View style={styles.trustItem}>
                  <View style={styles.trustIcon}>
                    <Text style={styles.trustIconText}>
                      ✓
                    </Text>
                  </View>

                  <Text style={styles.trustText}>
                    Trusted Marketplace
                  </Text>
                </View>
              </View>
            ) : null}

            <Pressable
              onPress={() => setActiveTab('BUY CARS')}
              style={({ pressed }) => [
                styles.exploreButton,
                isMobile &&
                  styles.exploreButtonMobile,
                pressed && styles.cardPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Explore listings"
            >
              <Text style={styles.exploreButtonText}>
                Explore Listings →
              </Text>
            </Pressable>
          </Animated.View>

          {/* PREVIOUS BUTTON */}

          <Pressable
            onPress={() =>
              goToSlide(
                (slideIndex -
                  1 +
                  VEHICLE_SLIDES.length) %
                  VEHICLE_SLIDES.length
              )
            }
            hitSlop={8}
            style={[
              styles.arrowButton,
              styles.arrowLeft,
              isMobile && styles.arrowMobile,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Previous slide"
          >
            <Text style={styles.arrowText}>‹</Text>
          </Pressable>

          {/* NEXT BUTTON */}

          <Pressable
            onPress={() =>
              goToSlide(
                (slideIndex + 1) %
                  VEHICLE_SLIDES.length
              )
            }
            hitSlop={8}
            style={[
              styles.arrowButton,
              styles.arrowRight,
              isMobile && styles.arrowMobile,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Next slide"
          >
            <Text style={styles.arrowText}>›</Text>
          </Pressable>

          {/* SLIDER DOTS */}

          <View
            style={[
              styles.slideIndicators,
              isMobile &&
                styles.slideIndicatorsMobile,
              isMobile &&
                isSmallMobile &&
                styles.slideIndicatorsSmall,
            ]}
          >
            {VEHICLE_SLIDES.map((slide, index) => (
              <Pressable
                key={slide.label}
                hitSlop={8}
                onPress={() => goToSlide(index)}
                style={[
                  styles.slideIndicator,
                  index === slideIndex &&
                    styles.slideIndicatorActive,
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      {/* VEHICLE CATEGORIES */}

      <View
        style={[
          styles.categorySection,
          isMobile && styles.categorySectionMobile,
        ]}
      >
        <View
          style={[
            styles.categoryBlock,
            isMobile && styles.categoryBlockMobile,
          ]}
        >
          <View
            style={[
              styles.categoryHeading,
              isMobile &&
                styles.categoryHeadingMobile,
            ]}
          >
            <View>
              <Text style={styles.sectionEyebrow}>
                EXPLORE CARVIO
              </Text>

              <Text style={styles.sectionTitle}>
                Find the right vehicle
              </Text>

              <Text style={styles.sectionSub}>
                Browse from our categories
              </Text>
            </View>

            <Pressable
              onPress={() => {
                setSelectedType('');
                setActiveTab('BUY CARS');
              }}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.viewAllText,
                  isMobile &&
                    styles.viewAllTextMobile,
                ]}
              >
                View all →
              </Text>
            </Pressable>
          </View>

          {/* THREE CATEGORY IMAGES */}

          <View
            style={[
              styles.categoryRow,
              isMobile && styles.categoryRowMobile,
            ]}
          >
            {VEHICLE_CATEGORIES.map((category) => {
              const isSelected =
                selectedType === category.value;

              const categoryImageOk =
                !failedImages[category.image];

              return (
                <Pressable
                  key={category.title}
                  onPress={() =>
                    setSelectedType(
                      isSelected ? '' : category.value
                    )
                  }
                  style={({ pressed }) => [
                    styles.categoryCard,
                    isMobile &&
                      styles.categoryCardMobile,
                    isSelected &&
                      styles.categoryCardActive,
                    pressed && styles.cardPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: isSelected,
                  }}
                  accessibilityLabel={`${category.title}. ${category.description}`}
                >
                  {({ hovered }) => (
                    <>
                      {categoryImageOk ? (
                        <Image
                          source={
                            typeof category.image === 'string'
                              ? { uri: category.image }
                              : category.image
                          }
                          style={[
                            styles.categoryImage,
                            hovered &&
                              styles.categoryImageHover,
                          ]}
                          resizeMode="cover"
                          onError={() =>
                            setFailedImages((previous) => ({
                              ...previous,
                              [category.image]: true,
                            }))
                          }
                        />
                      ) : (
                        <View
                          style={
                            styles.categoryImageFallback
                          }
                        />
                      )}

                      <View style={styles.categoryShade} />

                      <View
                        style={[
                          styles.categoryBadge,
                          isSelected &&
                            styles.categoryBadgeActive,
                        ]}
                      >
                        <Text style={styles.categoryBadgeText}>
                          {isSelected ? '✓' : '→'}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.categoryTextWrap,
                          isMobile &&
                            styles.categoryTextWrapMobile,
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.categoryTitle,
                            isMobile &&
                              styles.categoryTitleMobile,
                          ]}
                        >
                          {category.title}
                        </Text>

                        {!isMobile ? (
                          <Text
                            numberOfLines={1}
                            style={styles.categoryDesc}
                          >
                            {category.description}
                          </Text>
                        ) : null}
                      </View>
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.listingsSpace} />

        {/* FILTERED HOME LISTINGS */}

        <HomeListings
          vehicleType={selectedType}
          setActiveTab={setActiveTab}
          openChat={openChat}
          onOpenVehicle={onOpenVehicle}
        />

        {/* SELL VEHICLE BANNER */}

        <Pressable
          onPress={() => setActiveTab('SELL CARS')}
          style={({ pressed }) => [
            styles.sellBanner,
            isMobile &&
              styles.sellBannerMobile,
            pressed && styles.cardPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Sell your vehicle"
        >
          <View style={styles.sellBannerGlow} />

          <View style={styles.sellBannerTextWrap}>
            <Text style={styles.sellBannerEyebrow}>
              READY TO SELL?
            </Text>

            <Text style={styles.sellBannerTitle}>
              Your vehicle deserves the right buyer.
            </Text>

            <Text style={styles.sellBannerSubtitle}>
              List your vehicle on CARVIO.
            </Text>

            <View style={styles.sellFeatureRow}>
              {SELL_FEATURES.map((feature) => (
                <View
                  key={feature}
                  style={styles.sellFeatureChip}
                >
                  <Text style={styles.sellFeatureText}>
                    ✓ {feature}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sellBannerButton}>
            <Text style={styles.sellBannerButtonText}>
              Sell Vehicle →
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}