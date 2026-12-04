import React, { useState, useEffect, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";

import { getToken } from "../utils/authStorage";
import { API_URL } from "../utils/config";

// outlineStyle is a web-only style; keep it away from native platforms.
const WEB_NO_OUTLINE =
  Platform.OS === "web" ? { outlineStyle: "none" } : {};

const getStrength = (password) => {
  if (!password) {
    return { score: 0, label: "", color: "#E5E7EB" };
  }

  // Anything under 6 characters is always "Too short", even when it mixes
  // capital letters and numbers.
  if (password.length < 6) {
    return { score: 1, label: "Too short", color: "#EF4444" };
  }

  let score = 0;

  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { label: "Too short", color: "#EF4444" },
    { label: "Weak", color: "#EF4444" },
    { label: "Fair", color: "#F59E0B" },
    { label: "Good", color: "#3B82F6" },
    { label: "Strong", color: "#16A34A" },
  ];

  return { score, ...levels[score] };
};

const PasswordField = ({
  label,
  value,
  onChangeText,
  placeholder,
  visible,
  onToggle,
  helper,
}) => {
  // Blue border while the person is typing in this field (UI only).
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.passwordContainer,
          focused && styles.passwordContainerFocused,
        ]}
      >
        <Text style={styles.fieldIcon}>🔑</Text>

        <TextInput
          style={styles.passwordInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />

        <TouchableOpacity
          onPress={onToggle}
          activeOpacity={0.7}
          style={styles.eyeButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={visible ? "Hide password" : "Show password"}
        >
          <Text style={styles.eye}>{visible ? "🙈" : "👁️"}</Text>
        </TouchableOpacity>
      </View>

      {helper}
    </View>
  );
};

const Checklist = ({ items, dark }) => (
  <View style={styles.checklist}>
    {items.map((item) => (
      <View key={item.label} style={styles.checkRow}>
        <View
          style={[
            styles.checkDot,
            dark && styles.checkDotDark,
            item.ok && styles.checkDotOk,
          ]}
        >
          <Text style={styles.checkDotText}>{item.ok ? "✓" : ""}</Text>
        </View>

        <Text
          style={[
            styles.checkLabel,
            dark && styles.checkLabelDark,
            item.ok && (dark ? styles.checkLabelOkDark : styles.checkLabelOk),
          ]}
        >
          {item.label}
        </Text>
      </View>
    ))}
  </View>
);

const ChangePassword = ({ setActiveTab }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const redirectTimer = useRef(null);
  const scrollRef = useRef(null);

  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const isMobile = width < 768;

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  // The error / success message sits at the top of the card. Scroll up so
  // the person always sees it, even after pressing the button at the bottom.
  useEffect(() => {
    if (error || success) {
      scrollRef.current?.scrollTo?.({ y: 0, animated: true });
    }
  }, [error, success]);

  const strength = getStrength(newPassword);

  const checklistItems = [
    {
      label: "At least 6 characters",
      ok: newPassword.length >= 6,
    },
    {
      label: "Different from current password",
      ok: newPassword.length > 0 && newPassword !== currentPassword,
    },
    {
      label: "Matches confirm password",
      ok: confirmPassword.length > 0 && newPassword === confirmPassword,
    },
  ];

  // Alert.alert does not show on web, so messages are shown inside the screen.
  const handleChangePassword = async () => {
    setError("");
    setSuccess("");

    if (!currentPassword.trim()) {
      setError("Please enter your current password.");
      return;
    }

    if (!newPassword.trim()) {
      setError("Please enter your new password.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (!confirmPassword.trim()) {
      setError("Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        setError("Please login again.");
        setActiveTab("LOGIN");
        return;
      }

      // Same server address as the rest of the app (utils/config).
      const response = await fetch(
        `${API_URL}/auth/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to change password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password changed successfully! Redirecting...");

      redirectTimer.current = setTimeout(() => {
        setActiveTab("MY ACCOUNT");
      }, 1500);
    } catch (err) {
      console.log("CHANGE PASSWORD ERROR:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const onType = (setter) => (text) => {
    setter(text);
    if (error) setError("");
  };

  // On phones the header is a slim row (icon on the left, text on the right)
  // so the password fields are visible without scrolling.
  const compact = !isWide;

  const infoPanel = (
    <View
      style={[
        styles.infoPanel,
        isWide ? styles.infoPanelWide : styles.infoPanelNarrow,
      ]}
    >
      <View style={styles.infoGlow} />

      <View style={compact ? styles.compactRow : null}>
        <View style={[styles.iconCircle, compact && styles.iconCircleCompact]}>
          <Text style={[styles.lockIcon, compact && styles.lockIconCompact]}>
            🔒
          </Text>
        </View>

        <View style={compact ? styles.compactText : null}>
          <Text
            style={[styles.infoLabel, compact && styles.infoLabelCompact]}
          >
            ACCOUNT SECURITY
          </Text>

          <Text style={[styles.title, isMobile && styles.titleMobile]}>
            Change Password
          </Text>

          <Text style={[styles.subtitle, compact && styles.subtitleCompact]}>
            Keep your account secure
          </Text>
        </View>
      </View>

      {isWide && (
        <View style={styles.infoChecklist}>
          <Text style={styles.infoChecklistTitle}>Password checklist</Text>
          <Checklist items={checklistItems} dark />
        </View>
      )}
    </View>
  );

  const formCard = (
    <View style={[styles.card, isMobile && styles.cardMobile]}>
      {error ? (
        <View style={[styles.banner, styles.bannerError]}>
          <Text style={styles.bannerIcon}>⚠️</Text>
          <Text style={[styles.bannerText, styles.bannerTextError]}>
            {error}
          </Text>
        </View>
      ) : null}

      {success ? (
        <View style={[styles.banner, styles.bannerSuccess]}>
          <Text style={styles.bannerIcon}>✅</Text>
          <Text style={[styles.bannerText, styles.bannerTextSuccess]}>
            {success}
          </Text>
        </View>
      ) : null}

      <PasswordField
        label="Current Password"
        value={currentPassword}
        onChangeText={onType(setCurrentPassword)}
        placeholder="Enter current password"
        visible={showCurrent}
        onToggle={() => setShowCurrent(!showCurrent)}
      />

      <PasswordField
        label="New Password"
        value={newPassword}
        onChangeText={onType(setNewPassword)}
        placeholder="Enter new password"
        visible={showNew}
        onToggle={() => setShowNew(!showNew)}
        helper={
          newPassword ? (
            <View style={styles.strengthWrap}>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map((step) => (
                  <View
                    key={step}
                    style={[
                      styles.strengthBar,
                      strength.score >= step && {
                        backgroundColor: strength.color,
                      },
                    ]}
                  />
                ))}
              </View>

              <Text style={[styles.strengthLabel, { color: strength.color }]}>
                {strength.label}
              </Text>
            </View>
          ) : (
            <Text style={styles.helperText}>
              Password must contain at least 6 characters.
            </Text>
          )
        }
      />

      <PasswordField
        label="Confirm New Password"
        value={confirmPassword}
        onChangeText={onType(setConfirmPassword)}
        placeholder="Confirm new password"
        visible={showConfirm}
        onToggle={() => setShowConfirm(!showConfirm)}
      />

      {!isWide && <Checklist items={checklistItems} />}

      <TouchableOpacity
        style={[
          styles.changeButton,
          (loading || !!success) && styles.disabledButton,
        ]}
        activeOpacity={0.85}
        onPress={handleChangePassword}
        disabled={loading || !!success}
      >
        {loading ? (
          <>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text style={styles.loadingText}>Updating...</Text>
          </>
        ) : (
          <>
            <Text style={styles.buttonText}>Change Password</Text>
            <Text style={styles.arrow}>→</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        activeOpacity={0.85}
        onPress={() => setActiveTab("MY ACCOUNT")}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    // Lifts the form above the keyboard on iPhones.
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.content,
            isWide && styles.contentWide,
            isMobile && styles.contentMobile,
          ]}
        >
          {infoPanel}
          <View style={isWide ? styles.formCol : styles.formColStack}>
            {formCard}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const NAVY = "#0F1C45";
const NAVY_SOFT = "#12224F";
const BLUE = "#2F6FED";
const BORDER = "#E4EAF4";

// Web uses boxShadow (the old shadow* props are deprecated there).
// rgb is a string like "15,28,69".
const shadow = (rgb, y, blur, opacity, elevation) =>
  Platform.OS === "web"
    ? { boxShadow: `0 ${y}px ${blur}px rgba(${rgb},${opacity})` }
    : {
        shadowColor: `rgb(${rgb})`,
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: blur / 2,
        elevation,
      };

const NAVY_RGB = "15,28,69";
const BLUE_RGB = "47,111,237";

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F4F6FB",
  },

  container: {
    flex: 1,
  },

  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 24,
    paddingBottom: 60,
    gap: 18,
  },
  contentWide: {
    maxWidth: 1000,
    flexDirection: "row",
    alignItems: "stretch",
    gap: 24,
    paddingTop: 40,
  },
  // Bottom space keeps the buttons clear of the bottom tab bar and the
  // floating Sell button.
  contentMobile: {
    padding: 14,
    paddingTop: 16,
    paddingBottom: 120,
    gap: 14,
  },

  /* Info / header panel */
  infoPanel: {
    backgroundColor: NAVY,
    borderRadius: 26,
    overflow: "hidden",
    padding: 28,
    ...shadow(NAVY_RGB, 10, 36, 0.22, 5),
  },
  infoPanelWide: {
    width: 340,
    padding: 32,
  },
  // Slim header for phones / tablets.
  infoPanelNarrow: {
    width: "100%",
    padding: 16,
    borderRadius: 20,
  },
  compactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  compactText: {
    flex: 1,
    minWidth: 0,
  },
  // pointerEvents is given in the style (the prop is deprecated).
  infoGlow: {
    position: "absolute",
    top: -90,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(47,111,237,0.28)",
    pointerEvents: "none",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.28)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  iconCircleCompact: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginBottom: 0,
    marginRight: 14,
  },
  lockIcon: {
    fontSize: 28,
  },
  lockIconCompact: {
    fontSize: 24,
  },
  infoLabel: {
    color: "#76A8FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },
  infoLabelCompact: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  titleMobile: {
    fontSize: 22,
  },
  subtitle: {
    fontSize: 14.5,
    color: "#C9D4EE",
    marginTop: 5,
  },
  subtitleCompact: {
    fontSize: 13,
    marginTop: 2,
  },
  infoChecklist: {
    marginTop: 30,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
  },
  infoChecklistTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 14,
  },

  /* Form */
  formCol: {
    flex: 1,
    minWidth: 0,
  },
  formColStack: {
    width: "100%",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: BORDER,
    ...shadow(NAVY_RGB, 8, 32, 0.06, 3),
  },
  cardMobile: {
    padding: 18,
    borderRadius: 20,
  },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
  },
  bannerError: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCCACA",
  },
  bannerSuccess: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF0CC",
  },
  bannerIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  bannerText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "600",
    lineHeight: 19,
  },
  bannerTextError: {
    color: "#B42318",
  },
  bannerTextSuccess: {
    color: "#15803D",
  },

  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#101B36",
    marginBottom: 8,
  },
  passwordContainer: {
    height: 52,
    borderWidth: 1.5,
    borderColor: "#D6DCE8",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 8,
    backgroundColor: "#FAFBFE",
  },
  passwordContainerFocused: {
    borderColor: BLUE,
    backgroundColor: "#FFFFFF",
  },
  fieldIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: "#101B36",
    ...WEB_NO_OUTLINE,
  },
  eyeButton: {
    minWidth: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  eye: {
    fontSize: 19,
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 7,
  },

  strengthWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 12,
  },
  strengthBars: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
  },
  strengthBar: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#E5E7EB",
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: "800",
    minWidth: 58,
    textAlign: "right",
  },

  /* Checklist */
  checklist: {
    gap: 10,
    marginBottom: 4,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#CBD5E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkDotDark: {
    borderColor: "rgba(255,255,255,0.35)",
  },
  checkDotOk: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  checkDotText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    lineHeight: 13,
  },
  checkLabel: {
    flex: 1,
    fontSize: 13,
    color: "#6B7A99",
  },
  checkLabelDark: {
    color: "#C9D4EE",
  },
  checkLabelOk: {
    color: "#15803D",
    fontWeight: "600",
  },
  checkLabelOkDark: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  /* Buttons */
  changeButton: {
    height: 56,
    borderRadius: 14,
    backgroundColor: BLUE,
    marginTop: 18,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    ...shadow(BLUE_RGB, 6, 20, 0.3, 4),
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  loadingText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  arrow: {
    fontSize: 22,
    color: "#FFFFFF",
  },
  cancelButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#D6DCE8",
    marginTop: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15.5,
    fontWeight: "700",
    color: NAVY_SOFT,
  },
});

export default ChangePassword;