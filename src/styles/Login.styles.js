import { StyleSheet, Platform } from "react-native";

const NAVY = "#5B2A86";
const NAVY_SOFT = "#5B2A86";
const BLUE = "#8E4FC0";
const BORDER = "#E3D3F3";

// "outlineStyle" only exists on the web; it is invalid on Android / iOS.
const noOutline = Platform.OS === "web" ? { outlineStyle: "none" } : {};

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

// Removes the shadow of the card on the wide layout.
const noShadow =
  Platform.OS === "web"
    ? { boxShadow: "none" }
    : { shadowOpacity: 0, elevation: 0 };

// Gradients show on the web; Android / iOS show the solid colour.
const gradient = (value) =>
  Platform.OS === "web" ? { backgroundImage: value } : {};

const brandGradient = gradient("linear-gradient(120deg,#6D36A0,#A566D3)");
const softGradient = gradient(
  "linear-gradient(135deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)"
);

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7EEFC",
    ...softGradient,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },

  shell: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },

  /* ---------- Brand panel (desktop) ---------- */
  brandPanel: {
    flex: 1,
    backgroundColor: NAVY,
    ...brandGradient,
    padding: 44,
    overflow: "hidden",
    justifyContent: "center",
  },
  brandGlowOne: {
    position: "absolute",
    top: -120,
    right: -90,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "rgba(255,214,232,0.28)",
  },
  brandGlowTwo: {
    position: "absolute",
    bottom: -140,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(205,231,255,0.18)",
  },
  brandLogoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  brandLogoImage: {
    width: 62,
    height: 62,
  },
  brandName: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: 3,
  },
  brandTagline: {
    color: "#FFD6E8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2.5,
    marginTop: 6,
  },
  brandHeading: {
    color: "#FFFFFF",
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "800",
    marginTop: 34,
    marginBottom: 20,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  benefitDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,214,232,0.22)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  benefitDotText: {
    color: "#FFD6E8",
    fontSize: 13,
    fontWeight: "800",
  },
  benefitText: {
    flex: 1,
    color: "#F1E8FC",
    fontSize: 14.5,
    lineHeight: 21,
  },

  /* ---------- Form card ---------- */
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: BORDER,
    ...shadow("91,42,134", 10, 24, 0.08, 5),
  },

  /* Compact brand header inside the card (mobile / tablet):
     logo on the left, name + tagline on the right */
  mobileBrand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  mobileBrandText: {
    marginLeft: 12,
  },
  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#CDB2EA",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  logoImage: {
    width: 36,
    height: 36,
  },
  logo: {
    fontSize: 22,
    fontWeight: "800",
    color: NAVY_SOFT,
    letterSpacing: 2.5,
  },
  tagline: {
    fontSize: 10,
    fontWeight: "700",
    color: BLUE,
    letterSpacing: 1.6,
    marginTop: 2,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2E1A47",
    marginBottom: 4,
    letterSpacing: -0.3,
  },

  subtitle: {
    fontSize: 13.5,
    color: "#7A6A8F",
    lineHeight: 19,
    marginBottom: 16,
  },

  /* Message banner */
  messageBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  messageError: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCCACA",
  },
  messageSuccess: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF0CC",
  },
  messageIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  messageText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  messageTextError: {
    color: "#B42318",
  },
  messageTextSuccess: {
    color: "#15803D",
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2E1A47",
    marginBottom: 6,
  },

  phoneRow: {
    flexDirection: "row",
    height: 48,
    borderWidth: 1.5,
    borderColor: "#CDB2EA",
    borderRadius: 14,
    backgroundColor: "#FBF7FF",
    marginBottom: 14,
    overflow: "hidden",
  },
  phoneRowFocused: {
    borderColor: BLUE,
    backgroundColor: "#FFFFFF",
  },
  phoneRowLocked: {
    backgroundColor: "#F1E8FC",
  },

  countryCode: {
    width: 58,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E3D3F3",
    backgroundColor: "#F1E8FC",
  },
  countryCodeText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2E1A47",
  },

  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#2E1A47",
    ...noOutline,
  },

  changeNumber: {
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  changeNumberText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: "800",
  },

  otpInput: {
    height: 52,
    borderWidth: 1.5,
    borderColor: "#CDB2EA",
    borderRadius: 14,
    backgroundColor: "#FBF7FF",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 10,
    // balances the extra letter spacing after the last digit,
    // so the digits sit exactly in the centre
    paddingLeft: 10,
    color: "#2E1A47",
    marginBottom: 8,
    ...noOutline,
  },
  otpInputFocused: {
    borderColor: BLUE,
    backgroundColor: "#FFFFFF",
  },

  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  resendMuted: {
    fontSize: 13,
    color: "#7A6A8F",
    paddingVertical: 4,
  },
  resendLink: {
    fontSize: 13,
    fontWeight: "800",
    color: BLUE,
    // bigger touch area for the small link on phones
    paddingVertical: 4,
  },

  button: {
    height: 50,
    backgroundColor: NAVY,
    ...brandGradient,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
    ...shadow("142,79,192", 6, 12, 0.3, 4),
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  secureText: {
    fontSize: 12,
    color: "#7A6A8F",
    textAlign: "center",
    marginTop: 12,
  },

  registerRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EFE5F9",
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  registerMuted: {
    fontSize: 14,
    color: "#7A6A8F",
  },
  registerLink: {
    fontSize: 14,
    fontWeight: "800",
    color: BLUE,
  },

  termsText: {
    fontSize: 11,
    lineHeight: 16,
    color: "#7A8699",
    textAlign: "center",
    marginTop: 10,
  },
});

/**
 * wide   : >= 900  -> brand panel + form side by side
 * narrow : <  900  -> single centered card
 */
export function getResponsiveStyles(width) {
  if (width >= 900) {
    return {
      scrollContent: { paddingHorizontal: 20, paddingVertical: 32 },
      shell: {
        maxWidth: 980,
        flexDirection: "row",
        alignItems: "stretch",
        borderRadius: 28,
        overflow: "hidden",
        ...shadow("91,42,134", 16, 36, 0.12, 8),
      },
      card: {
        flex: 1,
        borderRadius: 0,
        borderWidth: 0,
        ...noShadow,
        paddingHorizontal: 44,
        paddingVertical: 48,
        justifyContent: "center",
      },
      title: { fontSize: 27, marginBottom: 7 },
    };
  }

  if (width < 390) {
    return {
      scrollContent: { paddingHorizontal: 10, paddingVertical: 10 },
      card: { paddingHorizontal: 16, paddingVertical: 16, borderRadius: 18 },
      title: { fontSize: 20 },
    };
  }

  return {};
}