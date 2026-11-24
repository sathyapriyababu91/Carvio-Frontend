import React, { useEffect, useState } from "react";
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


const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:8080/auth";

// Shown at the bottom of the page. Change it when you publish a new build.
const APP_VERSION = "1.0.0";

const profileItems = [
  {
    icon: "👤",
    title: "My Profile",
    subtitle: "View your personal details",
    tab: "MY PROFILE",
    tint: "#EAF1FF",
  },
  {
    icon: "✏️",
    title: "Edit Profile",
    subtitle: "Update your name, phone and address",
    tab: "EDIT PROFILE",
    tint: "#FFF1E6",
  },
  {
    icon: "🔐",
    title: "Change Password",
    subtitle: "Update your account password",
    tab: "CHANGE PASSWORD",
    tint: "#EAFBF1",
  },
];

const activityItems = [
  {
    icon: "🚗",
    title: "My Listings",
    subtitle: "View vehicles you have listed for sale",
    tab: "MY LISTINGS",
    tint: "#EAF1FF",
  },
  {
    icon: "❤️",
    title: "Favourites",
    subtitle: "Vehicles you have saved",
    tab: "FAVOURITES",
    tint: "#FFECEF",
  },
  {
    icon: "💳",
    title: "Payment History",
    subtitle: "View your listing payments",
    tab: "PAYMENT HISTORY",
    tint: "#F1EBFF",
  },
];

const supportItems = [
  {
    icon: "❔",
    title: "Help & Support",
    subtitle: "Get help with your account",
    tab: "HELP & SUPPORT",
    tint: "#FFF7E0",
  },
];

const MenuGroup = ({ title, items, onSelect }) => (
  <View style={styles.card}>
    {title ? <Text style={styles.cardTitle}>{title}</Text> : null}

    {items.map((item, index) => (
      <TouchableOpacity
        key={item.tab}
        style={[
          styles.menuItem,
          index === items.length - 1 && styles.menuItemLast,
        ]}
        onPress={() => onSelect(item.tab)}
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
          <Text style={styles.menuTitle}>{item.title}</Text>
          <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
        </View>

        <View style={styles.arrowBox}>
          <Text style={styles.arrow}>›</Text>
        </View>
      </TouchableOpacity>
    ))}
  </View>
);

const MyAccount = ({ setActiveTab }) => {
  const { width } = useWindowDimensions();

  const [user, setUser] = useState(null);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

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
      setLoggingOutAll(false);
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

  const initial = user?.name
    ? user.name.trim().charAt(0).toUpperCase()
    : "";

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.content,
          isMobile && {
            paddingHorizontal: isSmall ? 14 : 16,
            paddingTop: 16,
            paddingBottom: 120,
          },
        ]}
      >
        {/* HEADER BANNER */}
        <View style={[styles.banner, isMobile && styles.bannerMobile]}>
          <View style={styles.bannerGlow} />
          <View style={styles.bannerGlowSmall} />

          <View style={styles.profileIcon}>
            <Text style={styles.profileIconText}>
              {initial || "👤"}
            </Text>
          </View>

          <View style={styles.bannerText}>
            <Text style={styles.bannerLabel}>CARVIO ACCOUNT</Text>

            <Text
              style={[styles.title, isMobile && styles.titleMobile]}
              numberOfLines={1}
            >
              {user?.name || "My Account"}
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
          <View style={styles.groupCol}>
            <MenuGroup title="Profile" items={profileItems} onSelect={go} />
          </View>

          <View style={styles.groupCol}>
            <MenuGroup title="My Activity" items={activityItems} onSelect={go} />
          </View>
        </View>

        <View style={styles.supportGroup}>
          <MenuGroup items={supportItems} onSelect={go} />
        </View>

        {/* LOGOUT ACTIONS — BOTTOM LEFT (BLUE / NAVY THEME) */}
        <View
          style={[
            styles.logoutActionsRow,
            isMobile && styles.logoutActionsRowMobile,
          ]}
        >
          <TouchableOpacity
            style={[
              styles.logoutButton,
              isMobile && styles.logoutButtonMobile,
            ]}
            onPress={confirmLogout}
            disabled={loggingOutAll}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Logout"
          >
            <Text style={styles.logoutIcon}>🚪</Text>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.logoutAllButton,
              isMobile && styles.logoutButtonMobile,
              loggingOutAll && styles.buttonDisabled,
            ]}
            onPress={confirmLogoutAllDevices}
            disabled={loggingOutAll}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Logout All Devices"
          >
            {loggingOutAll ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.logoutIcon}>📱</Text>
                <Text style={styles.logoutAllText}>Logout All Devices</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* APP VERSION */}
        <Text style={styles.versionText}>
          CARVIO • Version {APP_VERSION}
        </Text>
      </View>
    </ScrollView>
  );
};

const NAVY = "#0F1C45";
const NAVY_SOFT = "#12224F";
const BLUE = "#2F6FED";
const BORDER = "#E4EAF4";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FB",
  },

  content: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    paddingHorizontal: 32,
    paddingTop: 28,
    paddingBottom: 60,
  },

  /* Banner */
  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 32,
    borderRadius: 26,
    backgroundColor: NAVY,
    overflow: "hidden",
    marginBottom: 22,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 5,
  },
  bannerMobile: {
    padding: 20,
    borderRadius: 22,
  },
  bannerGlow: {
    position: "absolute",
    top: -100,
    right: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(47,111,237,0.28)",
    pointerEvents: "none",
  },
  bannerGlowSmall: {
    position: "absolute",
    bottom: -70,
    left: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(118,168,255,0.12)",
    pointerEvents: "none",
  },
  profileIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: BLUE,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  profileIconText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  bannerText: {
    flex: 1,
    minWidth: 0,
  },
  bannerLabel: {
    color: "#76A8FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  titleMobile: {
    fontSize: 26,
  },
  subtitle: {
    fontSize: 14.5,
    color: "#C9D4EE",
    marginTop: 4,
  },

  /* Menu groups */
  groupsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
  },
  groupsRowMobile: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 16,
  },
  groupCol: {
    flex: 1,
    minWidth: 0,
  },
  supportGroup: {
    marginTop: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 6,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: NAVY_SOFT,
    marginBottom: 6,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F8",
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#EAF1FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  menuIcon: {
    fontSize: 21,
  },
  menuTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  menuTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    color: "#101B36",
  },
  menuSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: "#6B7A99",
    marginTop: 3,
  },
  arrowBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F2F5FA",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  arrow: {
    fontSize: 22,
    lineHeight: 26,
    color: "#7A869F",
  },

  /* Logout — Bottom Left (Blue & Navy) */
  logoutActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 22,
  },
  logoutActionsRowMobile: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 12,
  },
  logoutButton: {
    minWidth: 170,
    height: 54,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#BFD4FF",
    backgroundColor: "#EAF1FF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutAllButton: {
    minWidth: 210,
    height: 54,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: BLUE,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 3,
  },
  logoutButtonMobile: {
    alignSelf: "stretch",
    minWidth: 0,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  logoutIcon: {
    fontSize: 19,
    marginRight: 8,
  },
  logoutText: {
    fontSize: 15.5,
    fontWeight: "800",
    color: NAVY,
  },
  logoutAllText: {
    fontSize: 15.5,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  /* App version */
  versionText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 12,
    fontWeight: "600",
    color: "#98A2B3",
  },
});

export default MyAccount;