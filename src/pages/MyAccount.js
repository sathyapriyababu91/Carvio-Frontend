import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";

import { getUser, getToken, clearAuth } from "../utils/authStorage";
import { API_URL } from "../utils/config";

// Same server address as the rest of the app (utils/config).
const API_BASE_URL = `${API_URL}/auth`;

// Shown at the bottom of the page. Change it when you publish a new build.
const APP_VERSION = "1.0.0";

const profileItems = [
  {
    icon: "👤",
    title: "My Profile",
    subtitle: "View your personal details",
    tab: "MY PROFILE",
    tint: "#F1E8FC",
  },
  {
    icon: "✏️",
    title: "Edit Profile",
    subtitle: "Update your name, phone and address",
    tab: "EDIT PROFILE",
    tint: "#FFE4F0",
  },
];

const activityItems = [
  {
    icon: "🚗",
    title: "My Listings",
    subtitle: "Vehicles you have listed for sale",
    tab: "MY LISTINGS",
    tint: "#E3F0FF",
  },
  {
    icon: "❤️",
    title: "Favourites",
    subtitle: "Vehicles you have saved",
    tab: "FAVOURITES",
    tint: "#FFE4F0",
  },
  {
    icon: "💳",
    title: "Payment History",
    subtitle: "View your listing payments",
    tab: "PAYMENT HISTORY",
    tint: "#F1E8FC",
  },
];

// One row in a card. A row either opens a tab (item.tab) or runs its own
// action (item.onPress), like the two logout rows.
const MenuGroup = ({ title, items, onSelect }) => (
  <View style={styles.card}>
    {title ? <Text style={styles.cardTitle}>{title}</Text> : null}

    {items.map((item, index) => (
      <TouchableOpacity
        key={item.tab || item.title}
        style={[
          styles.menuItem,
          index === items.length - 1 && styles.menuItemLast,
          item.disabled && styles.menuItemDisabled,
        ]}
        onPress={() => (item.onPress ? item.onPress() : onSelect(item.tab))}
        disabled={item.disabled}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={item.title}
      >
        <View
          style={[
            styles.menuIconBox,
            item.tint ? { backgroundColor: item.tint } : null,
          ]}
        >
          <Text style={styles.menuIcon}>{item.icon}</Text>
        </View>

        <View style={styles.menuTextContainer}>
          <Text
            style={[styles.menuTitle, item.danger && styles.menuTitleDanger]}
          >
            {item.title}
          </Text>
          <Text style={styles.menuSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        </View>

        <View
          style={[styles.arrowBox, item.danger && styles.arrowBoxDanger]}
        >
          {item.loading ? (
            <ActivityIndicator
              size="small"
              color={item.danger ? "#D92D20" : "#8E4FC0"}
            />
          ) : (
            <Text
              style={[styles.arrow, item.danger && styles.arrowDanger]}
            >
              ›
            </Text>
          )}
        </View>
      </TouchableOpacity>
    ))}
  </View>
);

const MyAccount = ({ setActiveTab }) => {
  const { width } = useWindowDimensions();

  const [user, setUser] = useState(null);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  // Stops "state update after the screen closed" when we go to LOGIN.
  const mountedRef = useRef(true);

  const isMobile = width < 768;
  const isSmall = width < 390;

  const go = (tab) => setActiveTab?.(tab);

  const handleLogout = async () => {
    try {
      await clearAuth();
    } catch (error) {
      console.log("LOGOUT ERROR:", error);
    } finally {
      go("LOGIN");
    }
  };

  const handleLogoutAllDevices = async () => {
    setLoggingOutAll(true);
    try {
      const token = await getToken();

      if (token) {
        const res = await fetch(`${API_BASE_URL}/logout-all`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok && res.status !== 401) {
          throw new Error(data.message || "Failed to logout from all devices");
        }
      }

      await clearAuth();
      go("LOGIN");
    } catch (error) {
      console.log("LOGOUT ALL DEVICES ERROR:", error);
      const errMsg =
        error?.message || "Could not logout from all devices. Please try again.";
      if (Platform.OS === "web") {
        window.alert(errMsg);
      } else {
        Alert.alert("Error", errMsg);
      }
    } finally {
      if (mountedRef.current) {
        setLoggingOutAll(false);
      }
    }
  };

  const confirmLogout = () => {
    const question = "Are you sure you want to logout?";

    if (Platform.OS === "web") {
      if (window.confirm(question)) {
        handleLogout();
      }
      return;
    }

    Alert.alert("Logout", question, [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: handleLogout },
    ]);
  };

  const confirmLogoutAllDevices = () => {
    const question =
      "This will sign you out from all devices (web and mobile). Do you want to continue?";

    if (Platform.OS === "web") {
      if (window.confirm(question)) {
        handleLogoutAllDevices();
      }
      return;
    }

    Alert.alert("Logout All Devices", question, [
      { text: "Cancel", style: "cancel" },
      { text: "Logout All Devices", onPress: handleLogoutAllDevices },
    ]);
  };

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const savedUser = await getUser();
        if (active) {
          setUser(savedUser || null);
        }
      } catch (error) {
        console.log("MY ACCOUNT USER ERROR:", error);
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const userName =
    typeof user?.name === "string" ? user.name.trim() : "";

  const initial = userName ? userName.charAt(0).toUpperCase() : "";

  // The two logout actions are shown as rows in a "Session" card.
  const sessionItems = [
    {
      icon: "🚪",
      title: "Logout",
      subtitle: "Sign out from this device",
      tint: "#FEF3F2",
      danger: true,
      disabled: loggingOutAll,
      onPress: confirmLogout,
    },
    {
      icon: "📱",
      title: "Logout All Devices",
      subtitle: "Sign out from web and mobile",
      tint: "#FEF3F2",
      danger: true,
      disabled: loggingOutAll,
      loading: loggingOutAll,
      onPress: confirmLogoutAllDevices,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.content,
          isMobile && {
            paddingHorizontal: isSmall ? 10 : 14,
            paddingTop: 12,
            paddingBottom: 110,
          },
        ]}
      >
        {/* HEADER BANNER */}
        <View style={[styles.banner, isMobile && styles.bannerMobile]}>
          <View style={styles.bannerGlow} />
          <View style={styles.bannerGlowSmall} />

          <View
            style={[styles.profileIcon, isMobile && styles.profileIconMobile]}
          >
            <Text
              style={[
                styles.profileIconText,
                isMobile && styles.profileIconTextMobile,
              ]}
            >
              {initial || "👤"}
            </Text>
          </View>

          <View style={styles.bannerText}>
            <Text style={styles.bannerLabel}>CARVIO ACCOUNT</Text>

            <Text
              style={[styles.title, isMobile && styles.titleMobile]}
              numberOfLines={1}
            >
              {userName || "My Account"}
            </Text>

            <Text style={styles.subtitle} numberOfLines={1}>
              {user?.email ||
                user?.phone ||
                "Manage your account and listings"}
            </Text>
          </View>
        </View>

        {/* MENU GROUPS */}
        <View style={[styles.groupsRow, isMobile && styles.groupsRowMobile]}>
          <View style={[styles.groupCol, isMobile && styles.groupColMobile]}>
            <MenuGroup title="Profile" items={profileItems} onSelect={go} />
          </View>

          <View style={[styles.groupCol, isMobile && styles.groupColMobile]}>
            <MenuGroup title="My Activity" items={activityItems} onSelect={go} />
          </View>
        </View>

        <View
          style={[
            styles.groupsRow,
            styles.secondRow,
            isMobile && styles.groupsRowMobile,
            isMobile && styles.secondRowMobile,
          ]}
        >
          <View style={[styles.groupCol, isMobile && styles.groupColMobile]}>
            <MenuGroup title="Session" items={sessionItems} onSelect={go} />
          </View>
        </View>

        {/* APP VERSION */}
        <Text style={styles.versionText}>
          CARVIO • Version {APP_VERSION}
        </Text>
      </View>
    </ScrollView>
  );
};

// CARVIO purple theme (same colours as Login / Register)
const PURPLE = "#5B2A86";
const PURPLE_LIGHT = "#8E4FC0";
const TEXT = "#2E1A47";
const MUTED = "#7A6A8F";
const BORDER = "#E3D3F3";
const DANGER = "#D92D20";

// Web uses boxShadow (the old shadow* props are deprecated there).
const shadow = (y, blur, opacity, elevation) =>
  Platform.OS === "web"
    ? { boxShadow: `0 ${y}px ${blur}px rgba(91,42,134,${opacity})` }
    : {
        shadowColor: PURPLE,
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: blur / 2,
        elevation,
      };

// Gradients show on the web; Android / iOS show the solid colour.
const gradient = (value) =>
  Platform.OS === "web" ? { backgroundImage: value } : {};

const brandGradient = gradient("linear-gradient(120deg,#6D36A0,#A566D3)");
const softGradient = gradient(
  "linear-gradient(135deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)"
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7EEFC",
    ...softGradient,
  },

  content: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 50,
  },

  /* Banner */
  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
    borderRadius: 22,
    backgroundColor: PURPLE,
    ...brandGradient,
    overflow: "hidden",
    marginBottom: 16,
    ...shadow(8, 28, 0.25, 5),
  },
  bannerMobile: {
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
  },
  bannerGlow: {
    position: "absolute",
    top: -100,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255,214,232,0.28)",
    pointerEvents: "none",
  },
  bannerGlowSmall: {
    position: "absolute",
    bottom: -70,
    left: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(205,231,255,0.18)",
    pointerEvents: "none",
  },
  profileIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2.5,
    borderColor: "rgba(255,255,255,0.45)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  profileIconMobile: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  profileIconText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  profileIconTextMobile: {
    fontSize: 22,
  },
  bannerText: {
    flex: 1,
    minWidth: 0,
  },
  bannerLabel: {
    color: "#FFD6E8",
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.4,
  },
  titleMobile: {
    fontSize: 21,
  },
  subtitle: {
    fontSize: 13.5,
    color: "#F1E8FC",
    marginTop: 2,
  },

  /* Menu groups */
  groupsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  groupsRowMobile: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 12,
  },
  secondRow: {
    marginTop: 16,
  },
  secondRowMobile: {
    marginTop: 12,
  },
  groupCol: {
    flex: 1,
    minWidth: 0,
  },
  // In the phone layout the cards sit in a column. "flex: 1" there made
  // each card's box collapse to 0 height, so the cards overlapped each other
  // and the version text. Auto height fixes that.
  groupColMobile: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 2,
    borderWidth: 1,
    borderColor: BORDER,
    ...shadow(6, 24, 0.07, 3),
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: PURPLE,
    marginBottom: 2,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: "#EFE5F9",
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemDisabled: {
    opacity: 0.6,
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F1E8FC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuIcon: {
    fontSize: 18,
  },
  menuTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    color: TEXT,
  },
  menuTitleDanger: {
    color: DANGER,
  },
  menuSubtitle: {
    fontSize: 12,
    color: MUTED,
    marginTop: 1,
  },
  arrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F1E8FC",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  arrowBoxDanger: {
    backgroundColor: "#FEF3F2",
  },
  arrow: {
    fontSize: 20,
    lineHeight: 24,
    color: PURPLE_LIGHT,
  },
  arrowDanger: {
    color: DANGER,
  },

  /* App version */
  versionText: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 11.5,
    fontWeight: "600",
    color: MUTED,
  },
});

export default MyAccount;