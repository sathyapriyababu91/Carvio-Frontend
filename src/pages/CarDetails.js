import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Alert,
  Linking,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import { styles, getResponsiveStyles } from "../styles/CarDetails.styles";
import { getToken, getUserId } from "../utils/authStorage";
import { API_URL, WEB_URL } from "../utils/config";

const ICON_COLOR = "#5B2A86";
const NAVY = "#5B2A86";
const BLUE = "#8E4FC0";

const formatPrice = (value) => {
  const number = Number(value);

  if (!value || Number.isNaN(number)) {
    return "Price on request";
  }

  return `₹${number.toLocaleString("en-IN")}`;
};

const formatKm = (value) => {
  const number = Number(value);

  if (value === "" || value === undefined || value === null) {
    return "—";
  }

  if (Number.isNaN(number)) {
    return String(value);
  }

  return `${number.toLocaleString("en-IN")} km`;
};

const notify = (title, message) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    return;
  }

  Alert.alert(title, message);
};

const toIntlPhone = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");

  if (digits.length === 10) return `91${digits}`;

  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }

  return digits;
};

/* SHARE ICON */

const ShareIcon = ({ size = 20, color = ICON_COLOR }) => {
  const dot = Math.round(size * 0.3);
  const line = 2;
  const run = size - dot;
  const length = run * Math.sqrt(1.25);
  const angle = Math.atan(0.5) * (180 / Math.PI);

  const dotStyle = (left, top) => ({
    position: "absolute",
    left,
    top,
    width: dot,
    height: dot,
    borderRadius: dot / 2,
    backgroundColor: color,
  });

  const lineStyle = (centerY, rotate) => ({
    position: "absolute",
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

/* BACK ICON */

const BackIcon = ({ size = 20, color = ICON_COLOR }) => {
  const stroke = 2.6;
  const head = size * 0.5;

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          position: "absolute",
          left: 1,
          right: 1,
          top: size / 2 - stroke / 2,
          height: stroke,
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 1 + head * 0.2071,
          top: size / 2 - head / 2,
          width: head,
          height: head,
          borderLeftWidth: stroke,
          borderBottomWidth: stroke,
          borderColor: color,
          transform: [{ rotate: "45deg" }],
        }}
      />
    </View>
  );
};

/* BUYER PROTECTION & RTO CARD */

const PostSaleAssuranceCard = ({ cardStyle }) => {
  return (
    <View style={cardStyle}>
      <Text style={styles.sectionTitle}>
        CARVIO Buyer Protection & RTO
      </Text>

      <View style={extra_.protectionItem}>
        <Text style={extra_.protectionIcon}>📄</Text>

        <View style={{ flex: 1 }}>
          <Text style={extra_.protectionTitle}>
            Hassle-Free RC Transfer
          </Text>

          <Text style={extra_.protectionSub}>
            Digital Form 29 & 30 paperwork with live RTO tracking in your account.
          </Text>
        </View>
      </View>

      <View style={extra_.protectionItem}>
        <Text style={extra_.protectionIcon}>🛡️</Text>

        <View style={{ flex: 1 }}>
          <Text style={extra_.protectionTitle}>
            1-Year Engine & Gearbox Warranty
          </Text>

          <Text style={extra_.protectionSub}>
            Optional coverage + 24x7 Roadside Assistance (RSA) available at checkout.
          </Text>
        </View>
      </View>
    </View>
  );
};

/* SELLER'S VEHICLE VIDEO */

const ExpoVideoModule =
  Platform.OS !== "web" ? require("expo-video") : null;

const videoStyle = {
  width: "100%",
  height: 220,
  backgroundColor: "#000",
  borderRadius: 12,
  marginTop: 10,
};

function NativeVideo({ uri }) {
  const player = ExpoVideoModule.useVideoPlayer(uri);

  return (
    <ExpoVideoModule.VideoView
      player={player}
      style={videoStyle}
      nativeControls
      contentFit="contain"
    />
  );
}

function VehicleVideo({ uri }) {
  if (Platform.OS === "web") {
    return React.createElement("video", {
      src: uri,
      controls: true,
      playsInline: true,
      preload: "metadata",
      style: videoStyle,
    });
  }

  return <NativeVideo uri={uri} />;
}

/* MAIN CAR DETAILS */

export default function CarDetails({ car, onBack, openChat }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavourite, setIsFavourite] = useState(false);

  const { width } = useWindowDimensions();

  const r = getResponsiveStyles(width);

  const carId = car?.id || car?._id;

  // Show the heart already filled if this vehicle is a saved favourite.
  useEffect(() => {
    let active = true;

    const loadFavourite = async () => {
      try {
        const token = await getToken();
        if (!token || !carId) return;

        const response = await fetch(`${API_URL}/user/favourites`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (active && response.ok && data.success) {
          setIsFavourite(
            (data.favourites || []).some(
              (item) =>
                (typeof item === "string" ? item : item?._id) === carId
            )
          );
        }
      } catch (error) {
        console.log("LOAD FAVOURITE ERROR:", error);
      }
    };

    loadFavourite();

    return () => {
      active = false;
    };
  }, [carId]);

  const isDesktop = width >= 1024;
  const isMobile = width < 768;

  if (!car) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🚗</Text>

        <Text style={styles.emptyTitle}>
          Car details not found
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.85}
        >
          <Text style={styles.backButtonText}>
            ← Back to Cars
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sellerId =
    typeof car.seller === "object"
      ? car.seller?._id
      : car.seller;

  const sellerPhone =
    (typeof car.seller === "object" &&
      (car.seller?.phone || car.seller?.mobile)) ||
    car.sellerPhone ||
    car.phone ||
    car.contactNumber ||
    "";

  const carImages = car.images?.length
    ? car.images
    : car.image
    ? [car.image]
    : [];

  const carName = car.name || car.title || "Vehicle";
  const carVariant = car.variant || car.modelName || "";
  const carYear = car.year || "";
  const carFuel = car.fuel || car.fuelType || "";
  const carTransmission = car.transmission || "";
  const carKm = car.km || car.kmsDriven || "";
  const carOwner = car.owners || car.ownerType || "";
  const carPrice = car.price || "";
  // location can be a text or a { city, address } object.
  const carLocation =
    car.location && typeof car.location === "object"
      ? car.location.city || car.location.address || ""
      : car.location || "";

  const videoUrl =
    typeof car.video === "string" ? car.video : car.video?.url || "";

  const features = Array.isArray(car.features) ? car.features : [];

  /* IMAGE NAVIGATION */

  const showPrevImage = () => {
    setSelectedImage(
      (selectedImage - 1 + carImages.length) % carImages.length
    );
  };

  const showNextImage = () => {
    setSelectedImage(
      (selectedImage + 1) % carImages.length
    );
  };

  /* FAVOURITE: saved on the server, same as the Buy Cars list */

  const toggleFavourite = async () => {
    try {
      const token = await getToken();

      if (!token) {
        notify("Login Required", "Please login to add favourites.");
        return;
      }

      const response = await fetch(`${API_URL}/user/favourite/${carId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update favourite");
      }

      setIsFavourite(Boolean(data.isFavourite));
    } catch (error) {
      console.log("FAVOURITE ERROR:", error);
      notify("Error", error.message || "Unable to update favourite");
    }
  };

  /* SHARE VEHICLE */

  const shareCar = async () => {
    const message =
      `🚗 ${carName} ${carVariant}`.trim() +
      `\n\n` +
      `💰 Price: ${formatPrice(carPrice)}\n` +
      `📅 Year: ${carYear}\n` +
      `⛽ Fuel: ${carFuel}\n` +
      `⚙️ Transmission: ${carTransmission}\n` +
      `🛣️ KM: ${carKm}\n` +
      `👤 ${carOwner}\n` +
      `📍 Location: ${carLocation}\n\n` +
      `View this vehicle on CARVIO - PREMIUM AUTO MARKET` +
      (WEB_URL ? `\n${WEB_URL}` : "");

    try {
      if (Platform.OS === "web") {
        if (
          typeof navigator !== "undefined" &&
          navigator.share
        ) {
          await navigator.share({ text: message });
        } else {
          await Linking.openURL(
            `https://wa.me/?text=${encodeURIComponent(message)}`
          );
        }

        return;
      }

      await Share.share({ message });
    } catch (error) {
      console.log("SHARE ERROR:", error);
    }
  };

  /* SELLER VALIDATION */

  const canContactSeller = async () => {
    const token = await getToken();
    const userId = await getUserId();

    if (!token || !userId) {
      notify(
        "Login Required",
        "Please login to contact the seller."
      );

      return false;
    }

    if (
      sellerId &&
      String(userId) === String(sellerId)
    ) {
      notify(
        "Your Listing",
        "This is your own listing."
      );

      return false;
    }

    return true;
  };

  /* CALL SELLER */

  const handleCallSeller = async () => {
    try {
      if (!(await canContactSeller())) return;

      const phone = toIntlPhone(sellerPhone);

      if (phone.length < 12) {
        notify(
          "Invalid Phone Number",
          "Seller phone number is not valid."
        );

        return;
      }

      await Linking.openURL(`tel:+${phone}`);
    } catch (error) {
      console.log("CALL ERROR:", error);

      notify(
        "Unable to call",
        "Please try again."
      );
    }
  };

  /* WHATSAPP SELLER */

  const handleWhatsAppSeller = async () => {
    try {
      if (!(await canContactSeller())) return;

      const phone = toIntlPhone(sellerPhone);

      if (phone.length !== 12 || !phone.startsWith("91")) {
        notify(
          "Invalid Phone Number",
          "Seller phone number is not valid."
        );

        return;
      }

      const message =
        `Hi, I'm interested in your ${carName} ${carVariant}`.trim() +
        ` (${formatPrice(carPrice)}) listed on CARVIO.`;

      await Linking.openURL(
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      );
    } catch (error) {
      console.log("WHATSAPP ERROR:", error);

      notify(
        "Unable to open WhatsApp",
        "Please try again."
      );
    }
  };

  /* CHAT WITH SELLER */

  const handleChatWithSeller = async () => {
    try {
      const token = await getToken();
      const userId = await getUserId();

      if (!token || !userId) {
        notify(
          "Login Required",
          "Please login to chat with the seller."
        );

        return;
      }

      if (!sellerId) {
        notify(
          "Seller unavailable",
          "Seller information is not available for this vehicle."
        );

        return;
      }

      if (String(userId) === String(sellerId)) {
        notify(
          "Your Listing",
          "You cannot chat with yourself about your own listing."
        );

        return;
      }

      if (typeof openChat === "function") {
        openChat({
          car,
          sellerId,
        });
      } else {
        notify(
          "Chat unavailable",
          "Unable to open chat. Please try again."
        );
      }
    } catch (error) {
      console.log("CHAT BUTTON ERROR:", error);
    }
  };

  /* QUICK SPECIFICATIONS */

  const quickChips = [
    carYear,
    carFuel,
    carTransmission,
    carKm ? formatKm(carKm) : "",
  ].filter(Boolean);

  /* GALLERY */

  const gallery = (
    <View>
      <View style={[styles.gallery, r.gallery]}>
        {carImages.length > 0 ? (
          <>
            <Image
              source={{ uri: carImages[selectedImage] }}
              style={styles.mainImage}
              resizeMode="cover"
            />

            <View style={styles.usedBadge}>
              <Text style={styles.usedBadgeText}>
                USED VEHICLE
              </Text>
            </View>

            {carImages.length > 1 && (
              <>
                <TouchableOpacity
                  style={[
                    styles.arrowButton,
                    styles.arrowLeft,
                    r.arrowButton,
                  ]}
                  onPress={showPrevImage}
                  activeOpacity={0.85}
                >
                  <Text style={styles.arrowText}>‹</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.arrowButton,
                    styles.arrowRight,
                    r.arrowButton,
                  ]}
                  onPress={showNextImage}
                  activeOpacity={0.85}
                >
                  <Text style={styles.arrowText}>›</Text>
                </TouchableOpacity>
              </>
            )}

            <View style={styles.imageCounter}>
              <Text style={styles.imageCounterText}>
                {selectedImage + 1} / {carImages.length}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>🚗</Text>

            <Text style={styles.placeholderText}>
              No Image Available
            </Text>
          </View>
        )}
      </View>

      {carImages.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbnailContainer}
          style={{ marginTop: 12 }}
        >
          {carImages.map((image, index) => (
            <TouchableOpacity
              key={`${image}-${index}`}
              style={[
                styles.thumbnailButton,
                r.thumbnailButton,
                selectedImage === index &&
                  styles.thumbnailButtonActive,
              ]}
              onPress={() => setSelectedImage(index)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: image }}
                style={styles.thumbnailImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  /* VEHICLE SUMMARY */

  const summary = (
    <View style={[styles.card, r.card]}>
      <Text style={[styles.carTitle, r.carTitle]}>
        {carName}
      </Text>

      {carVariant ? (
        <Text style={styles.variant}>
          {carVariant}
        </Text>
      ) : null}

      <Text style={[styles.price, r.price]}>
        {formatPrice(carPrice)}
      </Text>

      {quickChips.length > 0 && (
        <View style={styles.chipRow}>
          {quickChips.map((chip, index) => (
            <View
              key={`${chip}-${index}`}
              style={styles.specChip}
            >
              <Text style={styles.specChipText}>
                {chip}
              </Text>
            </View>
          ))}
        </View>
      )}

      {carLocation ? (
        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>

          <Text style={styles.locationText}>
            {carLocation}
          </Text>
        </View>
      ) : null}

      {!isMobile && (
        <>
          <TouchableOpacity
            style={styles.chatButton}
            activeOpacity={0.85}
            onPress={handleChatWithSeller}
          >
            <Text style={styles.chatButtonText}>
              💬 Chat with Seller
            </Text>
          </TouchableOpacity>

          <Text style={styles.chatHint}>
            Interested in this vehicle? Chat with the seller for more
            information.
          </Text>
        </>
      )}

      {sellerPhone ? (
        <View style={contact_.row}>
          <TouchableOpacity
            style={[
              contact_.button,
              contact_.callButton,
            ]}
            activeOpacity={0.85}
            onPress={handleCallSeller}
            accessibilityLabel="Call seller"
          >
            <Text style={contact_.callText}>
              📞 Call
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              contact_.button,
              contact_.whatsappButton,
            ]}
            activeOpacity={0.85}
            onPress={handleWhatsAppSeller}
            accessibilityLabel="WhatsApp seller"
          >
            <Text style={contact_.whatsappText}>
              WhatsApp
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );

  /* BUYER PROTECTION */

  const postSaleCard = (
    <PostSaleAssuranceCard
      cardStyle={[styles.card, r.card]}
    />
  );

  /* SELLER INFORMATION */

  const seller = (
    <View style={[styles.card, r.card]}>
      <Text style={styles.sectionTitle}>
        Seller Information
      </Text>

      <View style={styles.sellerRow}>
        <View style={styles.sellerAvatar}>
          <Text style={styles.sellerAvatarText}>
            👤
          </Text>
        </View>

        <View style={styles.sellerInfo}>
          <Text style={styles.sellerName}>
            CARVIO Seller
          </Text>

          {carLocation ? (
            <Text style={styles.sellerLocation}>
              📍 {carLocation}
            </Text>
          ) : null}

          <Text style={styles.verifiedText}>
            ✓ Verified Seller
          </Text>
        </View>
      </View>
    </View>
  );

  /* ABOUT VEHICLE */

  const about = (
    <View style={[styles.card, r.card]}>
      <Text style={styles.sectionTitle}>
        About This Vehicle
      </Text>

      <Text style={styles.description}>
        {car.description ||
          `This ${carName} is available for sale on CARVIO. Check the vehicle details, pricing, location and seller information before contacting the seller.`}
      </Text>
    </View>
  );

  /* VIDEO AND FEATURES (only when the seller added them) */

  const video = videoUrl ? (
    <View style={[styles.card, r.card]}>
      <Text style={styles.sectionTitle}>Vehicle Video</Text>
      <VehicleVideo key={videoUrl} uri={videoUrl} />
    </View>
  ) : null;

  const featureCard =
    features.length > 0 ? (
      <View style={[styles.card, r.card]}>
        <Text style={styles.sectionTitle}>Features</Text>

        <View style={styles.chipRow}>
          {features.map((feature) => (
            <View key={feature} style={styles.specChip}>
              <Text style={styles.specChipText}>✓ {feature}</Text>
            </View>
          ))}
        </View>
      </View>
    ) : null;

  /* MAIN RETURN */

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          r.contentContainer,
        ]}
      >
        <View style={[styles.inner, r.inner]}>
          {/* TOP BAR */}

          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backIconButton}
              onPress={onBack}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <BackIcon
                size={20}
                color={ICON_COLOR}
              />
            </TouchableOpacity>

            <Text style={styles.topBarTitle}>
              Vehicle Details
            </Text>

            <View style={styles.topActions}>
              <TouchableOpacity
                style={styles.topActionButton}
                onPress={toggleFavourite}
                activeOpacity={0.8}
                accessibilityLabel="Add to favourites"
              >
                <Text
                  style={[
                    styles.topActionIcon,
                    {
                      fontSize: 24,
                      lineHeight: 28,
                      color: ICON_COLOR,
                    },
                    isFavourite &&
                      styles.topActionIconActive,
                  ]}
                >
                  {isFavourite ? "♥" : "♡"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.topActionButton}
                onPress={shareCar}
                activeOpacity={0.8}
                accessibilityLabel="Share vehicle"
              >
                <ShareIcon
                  size={20}
                  color={ICON_COLOR}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* DESKTOP LAYOUT */}

          {isDesktop ? (
            <View style={[styles.mainRow, r.mainRow]}>
              <View style={[styles.leftCol, r.leftCol]}>
                {gallery}
                {video}
                {about}
                {featureCard}
                {seller}
              </View>

              <View style={[styles.rightCol, r.rightCol]}>
                {summary}
                {postSaleCard}
              </View>
            </View>
          ) : (
            /* MOBILE AND TABLET LAYOUT */

            <View style={[styles.mainRow, r.mainRow]}>
              <View style={[styles.leftCol, r.leftCol]}>
                {gallery}
                {summary}
                {video}
                {featureCard}
                {postSaleCard}
                {seller}
                {about}
              </View>
            </View>
          )}

          {/* BACK BUTTON */}

          <TouchableOpacity
            style={styles.bottomBackButton}
            onPress={onBack}
            activeOpacity={0.85}
          >
            <Text style={styles.bottomBackButtonText}>
              ← Back to Cars
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* MOBILE STICKY PRICE AND CHAT BAR */}

      {isMobile && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomBarPriceLabel}>
              Price
            </Text>

            <Text style={styles.bottomBarPrice}>
              {formatPrice(carPrice)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.bottomBarButton}
            activeOpacity={0.85}
            onPress={handleChatWithSeller}
          >
            <Text style={styles.bottomBarButtonText}>
              💬 Chat with Seller
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

/* EXTRA STYLES */

const extra_ = StyleSheet.create({
  

  protectionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EFE5F9",
  },

  protectionIcon: {
    fontSize: 20,
    marginTop: 2,
  },

  protectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: NAVY,
  },

  protectionSub: {
    fontSize: 12.5,
    color: "#7A6A8F",
    marginTop: 2,
    lineHeight: 18,
  },
});

/* CONTACT STYLES */

const contact_ = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },

  button: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  callButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: BLUE,
  },

  callText: {
    color: BLUE,
    fontSize: 15,
    fontWeight: "800",
  },

  whatsappButton: {
    backgroundColor: "#25D366",
  },

  whatsappText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});