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
import { requestRTOTab } from '../utils/rtoIntent';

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

const SELL_FEATURES = [
  'Fast Listing',
  'Trusted Buyers',
  'Better Price',
];

const TRUST_POINTS = [
  { icon: '✅', text: 'Verified Listings' },
  { icon: '💬', text: 'Chat with Sellers' },
  { icon: '🤝', text: 'Trusted Marketplace' },
];



// Small number-plate badge used on the RTO card.
const PlateChip = ({ text, small, tiny }) => (
  <View style={[rto.plate, small && rto.plateSmall]}>
    <View style={rto.plateStrip}>
      <Text style={[rto.plateStripText, tiny && rto.plateStripTextTiny]}>
        IND
      </Text>
    </View>

    <Text
      style={[
        rto.plateText,
        small && rto.plateTextSmall,
        tiny && rto.plateTextTiny,
      ]}
    >
      {text}
    </Text>
  </View>
);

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

  // RTO card: opens the Buy page on its RTO tab.
  const openRTO = () => {
    requestRTOTab();
    setActiveTab('BUY CARS');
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

            {/* BUTTONS */}

            <View style={extra.ctaRow}>
              <Pressable
                onPress={() => setActiveTab('BUY CARS')}
                style={({ pressed }) => [
                  extra.ctaPrimary,
                  isMobile && extra.ctaMobile,
                  pressed && styles.cardPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Explore listings"
              >
                <Text style={extra.ctaPrimaryText}>
                  Explore Listings →
                </Text>
              </Pressable>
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

            {/* RTO CARD: fourth card in the row, same size as the others */}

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

              <View style={[rto.plateWrap, isMobile && rto.plateWrapPhone]}>
                <PlateChip text="TN 41" small={isMobile} tiny={width < 340} />
              </View>

              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>→</Text>
              </View>

              <View
                style={[
                  styles.categoryTextWrap,
                  isMobile && styles.categoryTextWrapMobile,
                  isMobile && rto.textWrapPhone,
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.categoryTitle,
                    isMobile && styles.categoryTitleMobile,
                    isMobile && rto.titlePhone,
                            isMobile && { fontSize: phoneTitleSize },
                  ]}
                >
                  RTO
                </Text>

                {!isMobile ? (
                  <Text numberOfLines={1} style={styles.categoryDesc}>
                    Find any RTO code
                  </Text>
                ) : null}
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

// RTO card styles. They are kept here so PremiumHero.styles.js stays as it is.
const rto = StyleSheet.create({
  tile: {
    backgroundColor: '#12224F',
    borderColor: 'rgba(255,255,255,0.08)',
  },

  glow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(47,111,237,0.30)',
  },

  plateWrap: {
    position: 'absolute',
    top: 18,
    left: 15,
  },

  plate: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
  },

  plateSmall: {
    borderRadius: 6,
    borderWidth: 1.5,
  },

  plateStrip: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingHorizontal: 4,
    backgroundColor: '#1F4FBF',
  },

  plateStripText: {
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '800',
  },

  plateText: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#111827',
  },

  plateStripTextTiny: {
    fontSize: 5.5,
  },

  plateTextTiny: {
    paddingHorizontal: 3,
    fontSize: 9,
    letterSpacing: 0.2,
  },

  plateTextSmall: {
    paddingHorizontal: 4,
    paddingVertical: 3,
    fontSize: 10.5,
    letterSpacing: 0.4,
  },

  // Phone: four cards in one row, so the text and the plate are smaller.
  rowFix: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    gap: 6,
  },

  plateWrapPhone: {
    top: 46,
    left: 0,
    right: 0,
    alignItems: 'center',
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
});