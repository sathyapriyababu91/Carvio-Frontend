import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { styles } from '../styles/PremiumHero.styles';
import { extra } from '../styles/PremiumHero.extra.styles';
import HomeListings from './HomeListings';

// MAIN BANNER PICTURE (single image, text is already inside the picture)
const BANNER_IMAGE = require('../assets/baner.jpeg');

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

const TRUST_POINTS = [
  { icon: '✅', text: 'Verified Listings' },
  { icon: '💬', text: 'Chat with Sellers' },
  { icon: '🤝', text: 'Trusted Marketplace' },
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
  // Below 900px the picture and the text panel sit one under the other.
  const isStacked = width < 900;

  const [selectedType, setSelectedType] = useState('');
  const [failedImages, setFailedImages] = useState({});

  // Picture size is worked out from the picture's own shape (1200 x 896),
  // so the whole picture is always visible and never cropped or zoomed.
  const contentWidth = Math.min(width - 64, 1180);

  const bannerWidth = isMobile
    ? Math.max(width - 24, 240)
    : isStacked
    ? Math.min(640, Math.max(width - 64, 320))
    : Math.round(Math.min(560, contentWidth * 0.5));

  const bannerHeight = Math.round(bannerWidth * (896 / 1200));

  // Four cards share one row on a phone, so the card names get smaller on
  // very narrow screens (they must never break in the middle of a word).
  const phoneTitleSize = width < 340 ? 9 : width < 380 ? 10 : 10.5;

  // RTO card: opens the RTO page directly.
  const openRTO = () => {
    setActiveTab('RTO');
  };

  return (
    <View
      style={[
        styles.heroContainer,
        isMobile && styles.heroMobile,
      ]}
    >
      {/* MAIN HERO: PICTURE + SEARCH PANEL */}

      <View
        style={[
          styles.bannerWrap,
          isMobile && styles.bannerWrapMobile,
        ]}
      >
        <View
          style={[
            extra.heroRow,
            isStacked && extra.heroRowStacked,
          ]}
        >
          <Pressable
            onPress={() => setActiveTab('BUY CARS')}
            style={({ pressed }) => [
              styles.bannerImageCard,
              isMobile && styles.bannerImageCardMobile,
              extra.bannerCardFix,
              { width: bannerWidth, height: bannerHeight },
              pressed && styles.cardPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="CARVIO, India's smarter auto marketplace. Explore listings"
          >
            <Image
              source={BANNER_IMAGE}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </Pressable>

          <View
            style={[
              extra.panel,
              isStacked && extra.panelStacked,
              isStacked && { width: bannerWidth },
            ]}
          >
            <Text style={extra.greeting}>
              {userName
                ? `Welcome back, ${userName} 👋`
                : 'Welcome to CARVIO 👋'}
            </Text>

            <Text
              style={[
                extra.panelTitle,
                isMobile && extra.panelTitleMobile,
              ]}
            >
              Find it. Chat.{' '}
              <Text style={extra.panelTitleAccent}>
                Drive it home.
              </Text>
            </Text>

            <Text
              style={[
                extra.panelSub,
                isMobile && extra.panelSubMobile,
              ]}
            >
              Browse verified cars, bikes and commercial vehicles,
              and chat directly with the seller.
            </Text>

            {/* TRUST */}

            <View
              style={[
                extra.trustWrap,
                isMobile && extra.trustWrapMobile,
              ]}
            >
              {TRUST_POINTS.map((point) => (
                <View
                  key={point.text}
                  style={[
                    extra.trustPill,
                    isMobile && extra.trustPillMobile,
                  ]}
                >
                  <Text
                    style={[
                      extra.trustPillIcon,
                      isMobile && extra.trustPillIconMobile,
                    ]}
                  >
                    {point.icon}
                  </Text>

                  <Text
                    style={[
                      extra.trustPillText,
                      isMobile && extra.trustPillTextMobile,
                    ]}
                  >
                    {point.text}
                  </Text>
                </View>
              ))}
            </View>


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
              // flex: 0 becomes "0 1 0%" on the web and squashes the row to
              // zero height; an automatic size keeps the cards in the layout.
              isMobile && rto.rowFix,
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
                          isMobile && rto.textWrapPhone,
                        ]}
                      >
                        <Text
                          numberOfLines={isMobile ? 2 : 1}
                          style={[
                            styles.categoryTitle,
                            isMobile &&
                              styles.categoryTitleMobile,
                            isMobile && rto.titlePhone,
                            isMobile && { fontSize: phoneTitleSize },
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

            {/* RTO CARD: fourth card in the row, same size as the others.
                Charcoal + amber colours match the silver car, the dusk
                bike and the sunset truck pictures. */}

            <Pressable
              onPress={openRTO}
              style={({ pressed }) => [
                styles.categoryCard,
                isMobile && styles.categoryCardMobile,
                rto.tile,
                pressed && styles.cardPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="RTO code finder. Plate code to city, or city to code"
            >
              <View style={rto.glow} />
              <View style={rto.glowSoft} />

              <View style={rto.center}>
                <Text
                  style={[
                    rto.bigText,
                    isMobile && rto.bigTextPhone,
                    isMobile && width < 340 && rto.bigTextTiny,
                  ]}
                >
                  RTO
                </Text>

                <View style={[rto.bar, isMobile && rto.barPhone]} />
              </View>

              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>→</Text>
              </View>
            </Pressable>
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

       

        {/* WHY CARVIO SECTION */}

        <View style={[rto.whySection, isMobile && rto.whySectionMobile]}>
          <Text style={rto.whyEyebrow}>THE CARVIO ADVANTAGE</Text>
          <Text style={rto.whyTitle}>Why CARVIO?</Text>
          <Text style={rto.whySubtitle}>A smarter way to find your next vehicle.</Text>

          <View style={rto.whyCards}>
            <View style={rto.whyItem}>
              <View style={rto.whyIconWrap}>
                <Text style={rto.whyIcon}>🔎</Text>
              </View>
              <View style={rto.whyItemText}>
                <Text style={rto.whyCardTitle}>Easy Vehicle Discovery</Text>
                <Text style={rto.whyCardText}>Find cars, bikes and commercial vehicles in one place.</Text>
              </View>
            </View>

            <View style={rto.whyDivider} />

            <View style={rto.whyItem}>
              <View style={rto.whyIconWrap}>
                <Text style={rto.whyIcon}>💬</Text>
              </View>
              <View style={rto.whyItemText}>
                <Text style={rto.whyCardTitle}>Direct Seller Connection</Text>
                <Text style={rto.whyCardText}>Chat directly with sellers and get the details you need.</Text>
              </View>
            </View>

            <View style={rto.whyDivider} />

            <View style={rto.whyItem}>
              <View style={rto.whyIconWrap}>
                <Text style={rto.whyIcon}>♥</Text>
              </View>
              <View style={rto.whyItemText}>
                <Text style={rto.whyCardTitle}>Save Your Favourites</Text>
                <Text style={rto.whyCardText}>Keep the vehicles you like together for easy access.</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

// RTO card styles. They are kept here so PremiumHero.styles.js stays as it is.
const rto = StyleSheet.create({
  // Charcoal slate: goes with the silver car, the dusk bike and the
  // sunset truck pictures.
  tile: {
    backgroundColor: '#1F2937',
    borderColor: 'rgba(255,255,255,0.10)',
  },

  // Amber glow (sunset colour from the bike and truck pictures).
  glow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(245,158,11,0.32)',
  },

  // Soft silver glow (colour of the car picture).
  glowSoft: {
    position: 'absolute',
    bottom: -70,
    left: -50,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(148,163,184,0.22)',
  },

  // The word RTO sits in the middle of the card.
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bigText: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 5,
    color: '#FFFFFF',
  },

  bigTextPhone: {
    fontSize: 17,
    letterSpacing: 1.5,
  },

  bigTextTiny: {
    fontSize: 14,
    letterSpacing: 1,
  },

  bar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginTop: 8,
    backgroundColor: '#F59E0B',
  },

  barPhone: {
    width: 22,
    height: 3,
    marginTop: 5,
  },

  // Phone: four cards in one row, so the text is smaller.
  rowFix: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    gap: 6,
  },

  textWrapPhone: {
    paddingHorizontal: 6,
    paddingBottom: 9,
  },

  titlePhone: {
    fontSize: 10.5,
    lineHeight: 12,
    letterSpacing: 0,
  },

  // Compact CARVIO benefits section below the home listings.
  whySection: {
    width: '100%',
    marginTop: 28,
    marginBottom: 24,
    padding: 22,
    borderRadius: 20,
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: '#E7ECF5',
  },

  whySectionMobile: {
    marginTop: 22,
    padding: 14,
    borderRadius: 16,
  },

  whyEyebrow: {
    color: '#2F6FED',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  whyTitle: {
    color: '#12224F',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 5,
  },

  whySubtitle: {
    color: '#71809A',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 5,
    marginBottom: 16,
  },

  // One compact card containing all three benefits.
  whyCards: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7ECF5',
  },

  whyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },

  whyItemText: {
    flex: 1,
    minWidth: 0,
  },

  whyDivider: {
    height: 1,
    backgroundColor: '#E7ECF5',
    marginLeft: 50,
  },

  whyIconWrap: {
    width: 38,
    height: 38,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: '#EEF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  whyIcon: {
    fontSize: 19,
  },

  whyCardTitle: {
    color: '#12224F',
    fontSize: 13,
    fontWeight: '900',
  },

  whyCardText: {
    color: '#71809A',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
});