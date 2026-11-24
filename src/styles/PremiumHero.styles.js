import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

const NAVY = '#12224F';
const BLUE = '#2F6FED';
const SKY = '#6EA8FF';
const WHITE = '#FFFFFF';
const MUTED = '#5B6785';
const LIGHT_BG = '#F3F6FC';

const web = (styles) => (isWeb ? styles : {});

const cardShadow = (opacity = 0.08, radius = 14, y = 6) =>
  isWeb
    ? {}
    : {
        elevation: 4,
        shadowColor: NAVY,
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: radius,
      };

export const styles = StyleSheet.create({
  heroContainer: {
    width: '100%',
    backgroundColor: LIGHT_BG,
    overflow: 'hidden',
  },

  heroMobile: {
    flexDirection: 'column',
  },

  /* ---------- BANNER ---------- */
  bannerWrap: {
    width: '100%',
    paddingHorizontal: 32,
    paddingTop: 22,
  },

  bannerWrapMobile: {
    paddingHorizontal: 12,
    paddingTop: 14,
  },

  banner: {
    width: '100%',
    minHeight: 340,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#DCE8FA',
    ...cardShadow(0.14, 22, 10),
    ...web({
      boxShadow: '0 18px 44px rgba(18,34,79,0.16)',
    }),
  },

  // Phone: the picture is on top and the text panel is below it, so the
  // banner grows to fit both (no fixed height, no cropping of the vehicle).
  bannerMobile: {
    minHeight: 0,
    height: 'auto',
    flexDirection: 'column',
    borderRadius: 20,
    backgroundColor: NAVY,
  },

  bannerSmall: {
    height: 'auto',
  },

  mobileBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    maxWidth: '72%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(9,21,47,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    zIndex: 4,
  },

  mobileBadgeText: {
    color: WHITE,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
    flexShrink: 1,
  },

  imageFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#DCE8FA',
  },

  // Phone picture box: normal layout (not absolute) with a fixed shape
  // close to the picture's own shape, so the whole car stays visible.
  imageFillMobile: {
    position: 'relative',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: 190,
    overflow: 'hidden',
  },

  imageFillSmall: {
    height: 170,
  },

  imageMobile: {
    width: '100%',
    height: 175,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#DCE8FA',
  },

  imageSmall: {
    height: 150,
  },

  heroImage: {
    width: '100%',
    height: '100%',
  },

  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCE8FA',
  },

  imageFallbackText: {
    color: NAVY,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 5,
  },

  // pointerEvents is given in the style (the prop is deprecated).
  imageFade: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    ...web({
      backgroundImage:
        'linear-gradient(90deg, rgba(243,248,255,0.97) 0%, rgba(243,248,255,0.88) 32%, rgba(243,248,255,0.25) 56%, rgba(243,248,255,0) 72%)',
    }),
  },

  imageFadeMobile: {
    ...web({
      backgroundImage:
        'linear-gradient(180deg, rgba(9,21,47,0.18) 0%, rgba(9,21,47,0) 26%)',
    }),
  },

  /* ---------- TEXT ---------- */
  contentContainer: {
    width: '52%',
    minWidth: 0,
    justifyContent: 'center',
    paddingHorizontal: 44,
    paddingVertical: 38,
  },

  // Phone: solid navy text panel under the picture.
  contentMobile: {
    position: 'relative',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: NAVY,
  },

  contentSmall: {
    paddingHorizontal: 16,
  },

  topBadge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginBottom: 16,
    borderRadius: 24,
    backgroundColor: '#E4EDFF',
    borderWidth: 1,
    borderColor: '#D3E1FB',
  },

  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: BLUE,
    marginRight: 9,
    flexShrink: 0,
  },

  topBadgeText: {
    color: NAVY,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    flexShrink: 1,
  },

  heroTitle: {
    color: NAVY,
    fontSize: 50,
    lineHeight: 54,
    fontWeight: '900',
    letterSpacing: -1.6,
    marginBottom: 12,
    maxWidth: 460,
  },

  heroTitleMobile: {
    color: WHITE,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.7,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  heroTitleAccentMobile: {
    color: SKY,
  },

  welcomeTextMobile: {
    color: SKY,
    fontSize: 12,
    marginBottom: 4,
  },

  heroTitleSmall: {
    fontSize: 23,
    lineHeight: 28,
  },

  heroSubtitleMobile: {
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    color: '#EEF3FF',
    fontSize: 13,
    lineHeight: 19,
  },

  topBadgeMobile: {
    marginBottom: 10,
    paddingVertical: 6,
  },

  trustRowMobile: {
    marginTop: 10,
    gap: 12,
  },

  exploreButtonMobile: {
    alignSelf: 'flex-start',
    marginTop: 12,
    minHeight: 44,
    paddingHorizontal: 22,
    backgroundColor: BLUE,
  },

  heroTitleAccent: {
    color: BLUE,
  },

  welcomeText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },

  heroSubtitle: {
    color: '#34415F',
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 430,
  },

  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 16,
    gap: 16,
  },

  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  trustIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  trustIconText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: '900',
  },

  trustText: {
    color: NAVY,
    fontSize: 12,
    fontWeight: '800',
  },

  exploreButton: {
    alignSelf: 'flex-start',
    minHeight: 46,
    marginTop: 20,
    paddingHorizontal: 26,
    borderRadius: 26,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    ...web({
      cursor: 'pointer',
      boxShadow: '0 10px 22px rgba(18,34,79,0.30)',
    }),
  },

  exploreButtonText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },

  /* ---------- ARROWS + DOTS ---------- */
  arrowButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(18,34,79,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    ...web({ cursor: 'pointer' }),
  },

  // Phone: arrows stay in the middle of the picture box (the box is
  // about 170 - 190 high), not in the middle of the whole banner.
  arrowMobile: {
    top: 74,
    marginTop: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
  },

  arrowLeft: {
    left: 14,
  },

  arrowRight: {
    right: 14,
  },

  arrowText: {
    color: WHITE,
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '700',
  },

  slideIndicators: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(18,34,79,0.45)',
    zIndex: 5,
  },

  slideIndicatorsMobile: {
    bottom: 'auto',
    top: 12,
    right: 12,
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  slideIndicatorsSmall: {
    top: 12,
  },

  slideIndicator: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },

  slideIndicatorActive: {
    width: 24,
    backgroundColor: WHITE,
  },

  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },

  /* ---------- CATEGORIES ---------- */
  categorySection: {
    width: '100%',
    paddingHorizontal: 32,
    paddingTop: 26,
    paddingBottom: 38,
    backgroundColor: LIGHT_BG,
  },

  categorySectionMobile: {
    paddingHorizontal: 12,
    paddingTop: 20,
    paddingBottom: 28,
  },

  categoryBlock: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },

  categoryBlockMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 14,
  },

  categoryHeading: {
    width: 190,
    flexShrink: 0,
  },

  categoryHeadingMobile: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  sectionEyebrow: {
    color: BLUE,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.8,
    marginBottom: 6,
  },

  sectionTitle: {
    color: NAVY,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },

  sectionSub: {
    color: MUTED,
    fontSize: 12,
    marginTop: 6,
  },

  viewAllText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 10,
  },

  viewAllTextMobile: {
    marginTop: 0,
  },

  categoryRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    gap: 14,
  },

  categoryRowMobile: {
    flexDirection: 'row',
    flex: 0,
    width: '100%',
    gap: 10,
  },

  // Photo tile: a real picture fills the whole card, the name sits at the
  // bottom on a dark layer.
  categoryCard: {
  flex: 1,
  minWidth: 0,
  height: 126,
  justifyContent: 'flex-end',
  borderRadius: 14,
  overflow: 'hidden',
  backgroundColor: NAVY,
  borderWidth: 1,
  borderColor: 'rgba(18,34,79,0.12)',
  ...cardShadow(0.08, 10, 4),
  ...web({
    boxShadow: '0 6px 18px rgba(18,34,79,0.10)',
    cursor: 'pointer',
    transition: 'transform .2s ease',
  }),
},
  categoryCardMobile: {
    height: 120,
    borderRadius: 12,
  },

  categoryCardActive: {
    borderColor: BLUE,
    ...web({
      boxShadow: '0 12px 30px rgba(47,111,237,0.35)',
    }),
  },

  categoryImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    ...web({
      transition: 'transform .5s ease',
    }),
  },

  categoryImageHover: {
    transform: [{ scale: 1.02 }],
  },

  // Shown when the picture link does not load.
  categoryImageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A2F66',
    ...web({
      backgroundImage:
        'linear-gradient(135deg, #0D1A3A 0%, #19366F 60%, #2856A5 100%)',
    }),
  },

  categoryShade: {
  ...StyleSheet.absoluteFillObject,
  pointerEvents: 'none',
  backgroundColor: 'rgba(9,21,47,0.18)',
  ...web({
    backgroundColor: 'transparent',
    backgroundImage:
      'linear-gradient(180deg, rgba(9,21,47,0.02) 20%, rgba(9,21,47,0.72) 100%)',
  }),
},

  // Round badge at the top right: an arrow, or a tick when selected.
  categoryBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryBadgeActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },

  categoryBadgeText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: '900',
  },

  categoryTextWrap: {
    paddingHorizontal: 15,
    paddingBottom: 14,
    minWidth: 0,
  },

  categoryTextWrapMobile: {
    paddingHorizontal: 10,
    paddingBottom: 11,
  },

  categoryTitle: {
    color: WHITE,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.2,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  categoryTitleMobile: {
    fontSize: 13.5,
  },

  categoryDesc: {
    color: '#D7E3FF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },

  listingsSpace: {
    height: 18,
  },

  /* ---------- SELL BANNER ---------- */
  sellBanner: {
    width: '100%',
    marginTop: 30,
    paddingHorizontal: 30,
    paddingVertical: 28,
    borderRadius: 24,
    backgroundColor: NAVY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 18,
    overflow: 'hidden',
    ...web({
      backgroundImage:
        'linear-gradient(110deg, #0D1A3A 0%, #19366F 58%, #2856A5 100%)',
      boxShadow: '0 12px 30px rgba(18,34,79,0.14)',
    }),
  },

  sellBannerMobile: {
    marginTop: 22,
    paddingHorizontal: 18,
    paddingVertical: 20,
    borderRadius: 20,
  },

  sellBannerGlow: {
    position: 'absolute',
    top: -75,
    right: -35,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(110,168,255,0.18)',
    pointerEvents: 'none',
  },

  sellBannerTextWrap: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 200,
    minWidth: 0,
  },

  sellBannerEyebrow: {
    color: SKY,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  sellBannerTitle: {
    color: WHITE,
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '900',
    marginBottom: 7,
  },

  sellBannerSubtitle: {
    color: '#D2DDF3',
    fontSize: 13,
    lineHeight: 20,
  },

  sellFeatureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },

  sellFeatureChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  sellFeatureText: {
    color: '#E4EDFF',
    fontSize: 11,
    fontWeight: '800',
  },

  sellBannerButton: {
    minHeight: 50,
    paddingHorizontal: 26,
    paddingVertical: 15,
    borderRadius: 26,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...web({
      boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
      cursor: 'pointer',
    }),
  },

  sellBannerButtonText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },
});