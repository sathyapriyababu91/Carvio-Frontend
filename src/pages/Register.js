import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  StyleSheet,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";

import { API_URL } from "../utils/config";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register({ setActiveTab }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  // UI only states
  const [focused, setFocused] = useState("");
  const [message, setMessage] = useState(null);

  // Stops "go to login" firing if the screen is closed during the delay.
  const redirectTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  // Alert does not work on web, so messages are shown inside the screen
  const showError = (text) => setMessage({ type: "error", text });
  const showSuccess = (text) => setMessage({ type: "success", text });
  const clearMessage = () => {
    if (message) setMessage(null);
  };

  // ================= REGISTER =================

  const handleRegister = async () => {
    setMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !phone) {
      showError("Please fill all required fields");
      return;
    }

    if (phone.length !== 10) {
      showError("Please enter a valid 10-digit phone number");
      return;
    }

    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      showError("Please enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      if (__DEV__) {
        console.log("REGISTER DATA SENT:", {
          name: trimmedName,
          email: trimmedEmail,
          phone,
        });
      }

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          // empty email is not sent at all
          email: trimmedEmail || undefined,
          phone: phone,
        }),
      });

      const data = await response.json();

      if (__DEV__) console.log("REGISTER RESPONSE:", data);

      if (!response.ok || !data.success) {
        showError(
          data.message || data.error || "Unable to register"
        );
        return;
      }

      setRegistered(true);
      showSuccess("Account created! Taking you to login...");

      redirectTimer.current = setTimeout(() => {
        setActiveTab("LOGIN");
      }, 1500);
    } catch (error) {
      console.log("REGISTER ERROR:", error);

      showError("Unable to connect to the CARVIO server.");
    } finally {
      setLoading(false);
    }
  };

  // ================= UI =================

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={rs.container}
        contentContainerStyle={rs.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        <View style={rs.card}>

          {/* ---------- Header (logo left, name right) ---------- */}
          <View style={rs.header}>
            <View style={rs.logoCircle}>
              <Image
                source={require("../assets/logo.png")}
                style={rs.logoImage}
                resizeMode="contain"
              />
            </View>

            <View style={rs.headerText}>
              <Text style={rs.logo}>CARVIO</Text>
              <Text style={rs.tagline}>PREMIUM AUTO MARKET</Text>
            </View>
          </View>

          <View style={rs.divider} />

          <Text style={rs.title}>Create Account</Text>

          <Text style={rs.subtitle}>
            Register to start buying & selling on CARVIO
          </Text>

          {/* ---------- Full Name ---------- */}
          <View style={rs.field}>
            <Text style={rs.label}>Full Name</Text>

            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                clearMessage();
              }}
              placeholder="Enter your full name"
              placeholderTextColor="#98A2B3"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onFocus={() => setFocused("name")}
              onBlur={() => setFocused("")}
              style={[rs.input, focused === "name" && rs.inputFocused]}
            />
          </View>

          {/* ---------- Email ---------- */}
          <View style={rs.field}>
            <Text style={rs.label}>
              Email <Text style={rs.optional}>(Optional)</Text>
            </Text>

            <TextInput
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                clearMessage();
              }}
              placeholder="Enter your email"
              placeholderTextColor="#98A2B3"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused("")}
              style={[rs.input, focused === "email" && rs.inputFocused]}
            />
          </View>

          {/* ---------- Phone ---------- */}
          <View style={rs.field}>
            <Text style={rs.label}>Phone Number</Text>

            <View
              style={[rs.phoneRow, focused === "phone" && rs.inputFocused]}
            >
              <View style={rs.countryCode}>
                <Text style={rs.countryCodeText}>+91</Text>
              </View>

              <TextInput
                value={phone}
                onChangeText={(t) => {
                  setPhone(t.replace(/[^0-9]/g, ""));
                  clearMessage();
                }}
                placeholder="Enter mobile number"
                placeholderTextColor="#98A2B3"
                keyboardType="phone-pad"
                maxLength={10}
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                onFocus={() => setFocused("phone")}
                onBlur={() => setFocused("")}
                style={rs.phoneInput}
              />
            </View>

            <Text style={rs.hint}>
              📱 You will use this number to login with OTP
            </Text>
          </View>

          {/* ---------- Message (error / success) ---------- */}
          {message ? (
            <View
              style={[
                rs.messageBox,
                message.type === "error"
                  ? rs.messageError
                  : rs.messageSuccess,
              ]}
            >
              <Text style={rs.messageIcon}>
                {message.type === "error" ? "⚠️" : "✅"}
              </Text>
              <Text
                style={[
                  rs.messageText,
                  message.type === "error"
                    ? rs.messageTextError
                    : rs.messageTextSuccess,
                ]}
              >
                {message.text}
              </Text>
            </View>
          ) : null}

          {/* ---------- Register Button ---------- */}
          <TouchableOpacity
            onPress={handleRegister}
            style={[rs.button, (loading || registered) && rs.buttonDisabled]}
            activeOpacity={0.85}
            disabled={loading || registered}
          >
            {loading ? (
              <View style={rs.loadingRow}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={[rs.buttonText, { marginLeft: 10 }]}>
                  Creating Account...
                </Text>
              </View>
            ) : (
              <Text style={rs.buttonText}>Register</Text>
            )}
          </TouchableOpacity>

          {/* ---------- Login link ---------- */}
          <TouchableOpacity
            onPress={() => setActiveTab("LOGIN")}
            style={rs.loginLink}
            activeOpacity={0.7}
          >
            <Text style={rs.loginLinkText}>
              Already have an account?{" "}
              <Text style={rs.loginLinkBold}>Login</Text>
            </Text>
          </TouchableOpacity>

          <View style={rs.secureBox}>
            <Text style={rs.secureText}>
              🔒 Your details are secure with CARVIO
            </Text>
          </View>

          <Text style={rs.termsText}>
            By registering, you agree to CARVIO's Terms of Service and
            Privacy Policy.
          </Text>

        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ================= STYLES (Register page-ku mattum) =================

// Web uses boxShadow (the old shadow* props are deprecated there).
// rgb is a string like "16,24,40".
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

// Gradients show on the web; Android / iOS show the solid colour.
const gradient = (value) =>
  Platform.OS === "web" ? { backgroundImage: value } : {};

const brandGradient = gradient("linear-gradient(120deg,#6D36A0,#A566D3)");
const softGradient = gradient(
  "linear-gradient(135deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)"
);

const rs = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7EEFC",
    ...softGradient,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: "#E3D3F3",
    ...shadow("16,24,40", 8, 48, 0.08, 6),
  },

  // ----- header (logo left, name + tagline right) -----
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    marginLeft: 12,
  },

  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#CDB2EA",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  logoImage: {
    width: 36,
    height: 36,
  },

  logo: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 2.5,
    color: "#5B2A86",
  },

  tagline: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.6,
    color: "#8E4FC0",
    marginTop: 2,
  },

  divider: {
    height: 1,
    backgroundColor: "#EFE5F9",
    marginTop: 12,
    marginBottom: 12,
  },

  // ----- titles -----
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#5B2A86",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: "#7A6A8F",
    marginBottom: 14,
  },

  // ----- fields -----
  field: {
    marginBottom: 11,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2E1A47",
    marginBottom: 6,
  },

  optional: {
    fontWeight: "500",
    color: "#98A2B3",
  },

  hint: {
    fontSize: 11.5,
    color: "#7A6A8F",
    marginTop: 5,
    marginLeft: 2,
  },

  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: "#E3D3F3",
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#2E1A47",
    backgroundColor: "#FBF7FF",
    ...Platform.select({
      web: { outlineStyle: "none" },
      default: {},
    }),
  },

  inputFocused: {
    borderColor: "#8E4FC0",
    backgroundColor: "#FFFFFF",
  },

  // ----- phone -----
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderWidth: 1.5,
    borderColor: "#E3D3F3",
    borderRadius: 14,
    backgroundColor: "#FBF7FF",
    overflow: "hidden",
  },

  countryCode: {
    height: "100%",
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F1E8FC",
    borderRightWidth: 1.5,
    borderRightColor: "#E3D3F3",
  },

  countryCodeText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8E4FC0",
  },

  phoneInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#2E1A47",
    borderWidth: 0,
    ...Platform.select({
      web: { outlineStyle: "none" },
      default: {},
    }),
  },

  // ----- message box -----
  messageBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 4,
  },

  messageError: {
    backgroundColor: "#FEF3F2",
    borderColor: "#FECDCA",
  },

  messageSuccess: {
    backgroundColor: "#ECFDF3",
    borderColor: "#ABEFC6",
  },

  messageIcon: {
    fontSize: 14,
    marginRight: 8,
  },

  messageText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },

  messageTextError: {
    color: "#B42318",
  },

  messageTextSuccess: {
    color: "#067647",
  },

  // ----- button -----
  button: {
    height: 50,
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: "#5B2A86",
    ...brandGradient,
    alignItems: "center",
    justifyContent: "center",
    ...shadow("91,42,134", 6, 24, 0.3, 5),
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  // ----- footer -----
  loginLink: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 4,
  },

  loginLinkText: {
    fontSize: 14,
    color: "#7A6A8F",
  },

  loginLinkBold: {
    color: "#8E4FC0",
    fontWeight: "700",
  },

  secureBox: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#F2F7F4",
    alignItems: "center",
  },

  secureText: {
    fontSize: 12,
    color: "#027A48",
    fontWeight: "600",
  },

  termsText: {
    marginTop: 10,
    fontSize: 11,
    lineHeight: 16,
    color: "#98A2B3",
    textAlign: "center",
  },
});