import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const web = (styles) => (isWeb ? styles : {});

const NAVY = '#2E1A47';
const BLUE = '#8E4FC0';
const BLUE_DARK = '#733AA3';
const BLUE_SOFT = '#F4EBFC';
const WHITE = '#FFFFFF';
const TEXT = '#101B36';
const MUTED = '#667085';
const BORDER = '#EADCF8';
const BG = '#FDF9FF';
const RED = '#F04438';

export const styles = StyleSheet.create({
  mainContainer: {
    width: '100%',
    backgroundColor: '#F6E6F8',
    zIndex: 100,
    elevation: 8,
    ...web({
      backgroundImage:
        'linear-gradient(120deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)',
      position: 'relative',
      boxShadow: '0 5px 24px rgba(91,42,134,0.08)',
      borderBottomWidth: 1,
      borderBottomColor: BORDER,
      borderBottomStyle: 'solid',
    }),
  },

  mobileMainContainer: {
    width: '100%',
  },

  // Top announcement strip: dark neutral instead of heavy blue.
  annBar: {
    width: '100%',
    minHeight: 35,
    backgroundColor: '#5B2A86',
    ...web({
      backgroundImage:
        'linear-gradient(100deg,#5B2A86 0%,#8E4FC0 55%,#B57EDC 100%)',
    }),
  },

  annInner: {
    minHeight: 35,
    paddingHorizontal: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...web({
      maxWidth: 1600,
      width: '100%',
      alignSelf: 'center',
    }),
  },

  annInnerMobile: {
    paddingHorizontal: 14,
    justifyContent: 'center',
  },

  annLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
    minWidth: 0,
  },

  annDotWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  annDotRing: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
  },

  annDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },

  annText: {
    color: '#E5E7EB',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.3,
    flexShrink: 1,
  },

  annTextStrong: {
    color: WHITE,
    fontWeight: '800',
  },

  annLink: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...web({
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
    }),
  },

  annLinkText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: '800',
  },

  topBar: {
    minHeight: 84,
    paddingHorizontal: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 18,
    backgroundColor: 'transparent',
    ...web({
      maxWidth: 1600,
      width: '100%',
      alignSelf: 'center',
    }),
  },

  mobileTopBar: {
    minHeight: 70,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    flexWrap: 'nowrap',
  },

  topBarWide: {
    paddingHorizontal: 44,
    gap: 22,
  },

  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    flexShrink: 0,
  },

  mobileBrandSection: {
    gap: 0,
    flexShrink: 0,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...web({ cursor: 'pointer' }),
  },

  logoWrap: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...web({
      boxShadow: '0 3px 12px rgba(91,42,134,0.10)',
    }),
  },

  mobileLogoWrap: {
    width: 50,
    height: 50,
    borderRadius: 15,
  },

  // Phone: the name is hidden next to the logo and shown centred instead.
  mobileBrandTextHidden: {
    display: 'none',
  },

  mobileBrandCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mobileCenterName: {
    color: NAVY,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 1.2,
    lineHeight: 26,
  },

  logoImage: {
    width: '100%',
    height: '100%',
  },

  mobileLogoImage: {
    width: '100%',
    height: '100%',
  },

  logo: {
    color: NAVY,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 1.4,
    lineHeight: 29,
  },

  mobileLogo: {
    fontSize: 17,
    letterSpacing: 0.5,
    lineHeight: 23,
  },

  logoTagline: {
    color: MUTED,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 2,
  },

  locationBadge: {
    minHeight: 43,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    backgroundColor: BG,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
    ...web({ transition: 'border-color 0.2s ease' }),
  },

  locationPin: {
    fontSize: 17,
  },

  locationSmallText: {
    color: MUTED,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },

  locationText: {
    color: NAVY,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 1,
  },

  locationArrow: {
    color: MUTED,
    fontSize: 13,
    marginLeft: 2,
  },

  navCenter: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchContainer: {
    height: 44,
    flex: 1,
    maxWidth: 420,
    minWidth: 100,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...web({
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    }),
  },

  mobileSearchContainer: {
    height: 40,
    minWidth: 0,
    maxWidth: '100%',
    paddingHorizontal: 11,
    borderRadius: 11,
    flex: 1,
  },

  // Full-width search bar under the header on screens narrower than 390px.
  // Using flex: 0 here collapses the bar to height 0 on web (that was the
  // thin line in the screenshot), so every flex value is set explicitly.
  compactSearch: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    alignSelf: 'stretch',
    width: 'auto',
    height: 42,
    minHeight: 42,
    marginHorizontal: 14,
    marginTop: 2,
    marginBottom: 12,
  },

  searchContainerWide: {
    maxWidth: 310,
    flex: 1,
  },

  searchContainerFocused: {
    borderColor: BLUE,
    backgroundColor: WHITE,
    ...web({
      boxShadow: '0 0 0 3px rgba(142,79,192,0.10)',
    }),
  },

  searchIcon: {
    color: BLUE,
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 28,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    color: TEXT,
    fontSize: 12,
    ...web({
      outlineStyle: 'none',
      backgroundColor: 'transparent',
      borderWidth: 0,
    }),
  },

  clearButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E4E9F2',
    alignItems: 'center',
    justifyContent: 'center',
    ...web({ cursor: 'pointer' }),
  },

  clearButtonText: {
    color: '#5B6577',
    fontSize: 10,
    fontWeight: '900',
  },

  searchShortcut: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: BLUE_SOFT,
  },

  searchShortcutText: {
    color: BLUE,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  accountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    flexShrink: 0,
  },

  accountButton: {
    minHeight: 45,
    maxWidth: 190,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    backgroundColor: WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...web({
      cursor: 'pointer',
      transition: 'border-color 0.2s ease, background-color 0.2s ease',
    }),
  },

  mobileAccountButton: {
    minHeight: 38,
    width: 38,
    height: 38,
    paddingHorizontal: 0,
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: BLUE_SOFT,
    borderColor: BLUE_SOFT,
  },

  accountIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: BLUE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mobileAccountIconCircle: {
    width: 29,
    height: 29,
    backgroundColor: 'transparent',
  },

  accountIcon: {
    fontSize: 15,
  },

  accountTextContainer: {
    flexShrink: 1,
    minWidth: 0,
  },

  accountSmallText: {
    color: MUTED,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },

  accountName: {
    color: NAVY,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },

  accountArrow: {
    color: MUTED,
    fontSize: 13,
    marginLeft: 2,
  },

  loginButton: {
    minHeight: 43,
    paddingHorizontal: 17,
    borderRadius: 12,
    backgroundColor: BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
    ...web({
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(142,79,192,0.20)',
      transition: 'background-color 0.2s ease',
    }),
  },

  mobileLoginButton: {
    minHeight: 38,
    paddingHorizontal: 10,
    borderRadius: 10,
    gap: 4,
  },

  loginIcon: {
    color: WHITE,
    fontSize: 15,
    fontWeight: '700',
  },

  loginButtonText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: '800',
  },

  hamburger: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...web({
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
    }),
  },

  hamburgerLines: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  // Red dot on the hamburger when there are unread messages.
  hamburgerDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: RED,
    borderWidth: 1.5,
    borderColor: BLUE_SOFT,
  },

  navigationBar: {
    width: '100%',
    backgroundColor: WHITE,
    borderTopWidth: 1,
    borderTopColor: '#F4EBFC',
    ...web({
      boxShadow: '0 4px 10px rgba(91,42,134,0.03)',
    }),
  },

  navLinksContainer: {
    minHeight: 54,
    paddingHorizontal: 38,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 27,
    ...web({ minWidth: '100%' }),
  },

  navTrack: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    gap: 25,
  },

  navIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: BLUE,
    zIndex: 1,
  },

  navItem: {
    minHeight: 54,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...web({
      cursor: 'pointer',
      transition: 'color 0.2s ease',
    }),
  },

  mobileNavItem: {
    paddingHorizontal: 3,
  },

  navItemHover: {
    opacity: 0.75,
  },

  navItemInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  navItemInnerWide: {
    gap: 0,
  },

  navItemInnerActive: {
    backgroundColor: 'transparent',
  },

  navIcon: {
    color: '#7C879B',
    fontSize: 13,
    fontWeight: '700',
  },

  navIconActive: {
    color: BLUE,
  },

  navText: {
    color: '#526078',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.65,
  },

  activeNavText: {
    color: BLUE,
    fontWeight: '900',
  },

  // Unread count badge on the MESSAGES item (desktop / tablet nav).
  navBadge: {
    position: 'absolute',
    top: 8,
    right: -10,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: RED,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navBadgeText: {
    color: WHITE,
    fontSize: 9,
    fontWeight: '900',
  },

  // ---------- Phone bottom tab bar (OLX style) ----------
  // On the web it is fixed to the bottom of the screen. On Android/iOS it
  // is pinned to the bottom of the screen container that holds the Navbar.
  bottomBar: {
    position: isWeb ? 'fixed' : 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 66,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: WHITE,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    zIndex: 200,
    elevation: 16,
    ...(isWeb
      ? { boxShadow: '0 -4px 18px rgba(91,42,134,0.08)' }
      : {
          shadowColor: NAVY,
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        }),
  },

  bottomTab: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    ...web({ cursor: 'pointer' }),
  },

  bottomIconWrap: {
    width: 46,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },

  bottomIconWrapActive: {
    backgroundColor: BLUE_SOFT,
  },

  bottomIcon: {
    color: '#7C879B',
    fontSize: 18,
  },

  bottomIconActive: {
    color: BLUE,
  },

  bottomLabel: {
    color: '#7C879B',
    fontSize: 10,
    fontWeight: '700',
  },

  bottomLabelActive: {
    color: BLUE,
    fontWeight: '900',
  },

  // Unread count badge on the Chat tab.
  bottomBadge: {
    position: 'absolute',
    top: -3,
    right: 2,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: RED,
    borderWidth: 1.5,
    borderColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomBadgeText: {
    color: WHITE,
    fontSize: 9,
    fontWeight: '900',
  },

  // Centre "Sell" slot with the raised round + button.
  bottomTabCenter: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  bottomSellButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginTop: -24,
    marginBottom: 3,
    backgroundColor: BLUE,
    borderWidth: 4,
    borderColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    ...(isWeb
      ? {
          cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(142,79,192,0.40)',
        }
      : {
          shadowColor: BLUE,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
        }),
  },

  bottomSellPlus: {
    color: WHITE,
    fontSize: 30,
    fontWeight: '500',
    lineHeight: 34,
    marginTop: -2,
  },

  bottomSellLabel: {
    marginBottom: 2,
  },

  // ---------- Phone menu (rendered inside a Modal) ----------
  menuOverlay: {
    flex: 1,
  },

  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,17,40,0.45)',
  },

  menuBackdropPress: {
    flex: 1,
  },

  mobileMenu: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: WHITE,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    ...web({
      boxShadow: '0 14px 28px rgba(91,42,134,0.18)',
    }),
  },

  mobileMenuHeader: {
    paddingHorizontal: 5,
    paddingTop: 8,
    paddingBottom: 12,
  },

  menuHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  menuHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  menuClose: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: BLUE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    ...web({ cursor: 'pointer' }),
  },

  menuCloseText: {
    color: NAVY,
    fontSize: 16,
    fontWeight: '800',
  },

  mobileMenuEyebrow: {
    color: BLUE,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.6,
  },

  mobileMenuTitle: {
    color: NAVY,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 6,
  },

  mobileItem: {
    minHeight: 48,
    paddingHorizontal: 11,
    marginBottom: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: WHITE,
    ...web({
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
    }),
  },

  mobileItemActive: {
    backgroundColor: BLUE_SOFT,
  },

  mobileItemIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF0F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  mobileItemIconBoxActive: {
    backgroundColor: '#E8D5F8',
  },

  mobileItemIcon: {
    color: NAVY,
    fontSize: 16,
    fontWeight: '700',
  },

  mobileItemLabel: {
    flex: 1,
    color: '#526078',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  mobileItemLabelActive: {
    color: BLUE,
    fontWeight: '900',
  },

  mobileItemBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: RED,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mobileItemBadgeText: {
    color: WHITE,
    fontSize: 10,
    fontWeight: '900',
  },

  mobileItemArrow: {
    color: BLUE,
    fontSize: 23,
    fontWeight: '500',
  },

  mobileMenuFooter: {
    marginTop: 10,
    paddingTop: 15,
    paddingHorizontal: 5,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },

  mobileMenuFooterSmall: {
    color: MUTED,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  mobileMenuFooterText: {
    color: NAVY,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
  },

  // ---------- Contact button and three dots ----------
  contactButton: {
    height: 38,
    paddingHorizontal: 11,
    borderRadius: 19,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    ...web({ cursor: 'pointer' }),
  },

  contactText: {
    color: '#5B2A86',
    fontSize: 11,
    fontWeight: '900',
  },

  dots: {
    alignItems: 'center',
    gap: 3,
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#5B2A86',
  },

  desktopMenu: {
    maxWidth: 360,
    alignSelf: 'flex-end',
  },

  soonTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#FFD6E8',
    color: '#5B2A86',
    fontSize: 9,
    fontWeight: '900',
  },

  // ---------- EMI calculator ----------
  emiOverlay: {
    flex: 1,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(46,26,71,0.5)',
  },

  emiCard: {
    width: '100%',
    maxWidth: 380,
    padding: 18,
    borderRadius: 24,
    backgroundColor: WHITE,
  },

  emiLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 5,
  },

  emiInput: {
    height: 44,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#FDF9FF',
    color: TEXT,
    fontSize: 14,
  },

  emiResult: {
    marginTop: 16,
    paddingBottom: 14,
    borderRadius: 18,
    alignItems: 'center',
    backgroundColor: BLUE_SOFT,
  },

  emiValue: {
    color: '#5B2A86',
    fontSize: 28,
    fontWeight: '900',
  },

  emiNote: {
    color: MUTED,
    fontSize: 12,
    marginTop: 4,
  },

});