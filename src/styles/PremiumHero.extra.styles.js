import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

const INK = '#111827';
const BLUE = '#2F6FED';
const WHITE = '#FFFFFF';
const MUTED = '#5B6785';
const BORDER = '#E5E7EB';

const web = (styles) => (isWeb ? styles : {});

const softShadow = (opacity = 0.06, radius = 12, y = 4) =>
  isWeb
    ? {}
    : {
        elevation: 3,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: radius,
      };

// Extra styles for the new home hero (search panel, chips, steps).
// The main PremiumHero.styles.js file is not changed.
export const extra = StyleSheet.create({
  /* ---------- HERO ROW ---------- */
  heroRow: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 36,
  },

  heroRowStacked: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },

  bannerCardFix: {
    alignSelf: 'center',
    flexShrink: 0,
  },

  panel: {
    flex: 1,
    minWidth: 0,
  },

  panelStacked: {
    flex: 0,
  },

  greeting: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },

  panelTitle: {
    color: INK,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '900',
    letterSpacing: -1.2,
  },

  panelTitleMobile: {
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
  },

  panelTitleAccent: {
    color: BLUE,
  },

  panelSub: {
    color: '#4B5563',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    maxWidth: 480,
  },

  panelSubMobile: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },

  /* ---------- SEARCH ---------- */
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingLeft: 14,
    paddingRight: 6,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    ...softShadow(0.08, 14, 5),
    ...web({
      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
    }),
  },

  searchCardMobile: {
    marginTop: 12,
    minHeight: 50,
    borderRadius: 14,
  },

  searchIcon: {
    fontSize: 15,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    color: INK,
    fontSize: 14,
    paddingVertical: 10,
    ...web({
      outlineStyle: 'none',
    }),
  },

  searchButton: {
    minHeight: 42,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    ...web({
      cursor: 'pointer',
    }),
  },

  searchButtonText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },

  /* ---------- POPULAR CHIPS ---------- */
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },

  chipsLabel: {
    color: MUTED,
    fontSize: 12,
    fontWeight: '800',
    marginRight: 2,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    ...web({
      cursor: 'pointer',
    }),
  },

  chipText: {
    color: INK,
    fontSize: 12,
    fontWeight: '700',
  },

  /* ---------- TRUST ---------- */
  trustWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },

  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#EAF1FF',
  },

  trustPillIcon: {
    fontSize: 12,
    marginRight: 6,
  },

  trustPillText: {
    color: '#1E3A8A',
    fontSize: 11.5,
    fontWeight: '800',
  },

  trustWrapMobile: {
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    gap: 6,
    marginTop: 10,
  },

  trustPillMobile: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D6E4FF',
  },

  trustPillIconMobile: {
    marginRight: 0,
    marginBottom: 2,
    fontSize: 14,
  },

  trustPillTextMobile: {
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
  },

  /* ---------- BUTTONS ---------- */
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },

  ctaPrimary: {
    minHeight: 48,
    paddingHorizontal: 26,
    borderRadius: 14,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    ...web({
      cursor: 'pointer',
      boxShadow: '0 10px 22px rgba(47,111,237,0.28)',
    }),
  },

  ctaPrimaryText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: '900',
  },

  ctaSecondary: {
    minHeight: 48,
    paddingHorizontal: 26,
    borderRadius: 14,
    backgroundColor: WHITE,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    ...web({
      cursor: 'pointer',
    }),
  },

  ctaSecondaryText: {
    color: INK,
    fontSize: 14,
    fontWeight: '900',
  },

  ctaMobile: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 10,
  },

  /* ---------- HOW IT WORKS ---------- */
  howSection: {
    width: '100%',
    marginTop: 34,
  },

  howSectionMobile: {
    marginTop: 26,
  },

  howHeader: {
    marginBottom: 14,
  },

  howRow: {
    flexDirection: 'row',
    gap: 14,
  },

  howRowMobile: {
    flexDirection: 'column',
    gap: 10,
  },

  howCard: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 18,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    ...softShadow(0.05, 10, 3),
    ...web({
      boxShadow: '0 6px 18px rgba(15,23,42,0.06)',
    }),
  },

  howNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    flexShrink: 0,
  },

  howNumberText: {
    color: BLUE,
    fontSize: 15,
    fontWeight: '900',
  },

  howTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  howTitle: {
    color: INK,
    fontSize: 15,
    fontWeight: '900',
  },

  howDesc: {
    color: MUTED,
    fontSize: 12.5,
    lineHeight: 19,
    marginTop: 3,
  },
});