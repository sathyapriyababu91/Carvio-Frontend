import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const web = (value) => (isWeb ? value : {});

const NAVY = '#2E1A47';
const BLUE = '#8E4FC0';
const WHITE = '#FFFFFF';
const MUTED = '#71809A';
const BORDER = '#EADCF8';

export const styles = StyleSheet.create({
  section: {
    width: '100%',
    marginTop: 30,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },

  headingTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  heading: {
    color: NAVY,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.6,
  },

  headingCount: {
    color: MUTED,
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 5,
  },

  viewAll: {
    color: BLUE,
    fontSize: 13.5,
    fontWeight: '900',
  },

  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    alignItems: 'stretch',
  },

  card: {
    minWidth: 0,
    backgroundColor: '#F4EBFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DFC8F3',
    overflow: 'hidden',

    ...(isWeb
      ? null
      : {
          elevation: 3,
          shadowColor: NAVY,
          shadowOffset: {
            width: 0,
            height: 5,
          },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        }),

    ...web({
      boxShadow: '0 10px 30px rgba(91,42,134,0.07)',
      cursor: 'default',
      backgroundImage:
        'linear-gradient(165deg,#FFF0F6 0%,#F4EBFC 55%,#E4F1FF 100%)',
    }),
  },

  /* ---------- Loading skeleton ---------- */
  skeletonBlock: {
    backgroundColor: '#EADCF8',
    borderRadius: 8,
  },

  imageWrap: {
    width: '100%',
    aspectRatio: 1.55,
    backgroundColor: '#EEF7FF',
    position: 'relative',
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  // Whole picture area is tappable (opens the vehicle).
  imagePress: {
    width: '100%',
    height: '100%',
    ...web({
      cursor: 'pointer',
    }),
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4EBFC',
  },

  placeholderIcon: {
    fontSize: 48,
  },

  placeholderText: {
    marginTop: 8,
    fontSize: 12,
    color: MUTED,
    fontWeight: '600',
  },

  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 0,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#FFD166',
  },

  featuredBadgeText: {
    color: NAVY,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  likeButton: {
    position: 'absolute',
    top: 11,
    right: 11,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,

    ...web({
      cursor: 'pointer',
      boxShadow: '0 3px 12px rgba(0,0,0,0.15)',
    }),
  },

  likeIcon: {
    color: NAVY,
    fontSize: 24,
    lineHeight: 28,
  },

  likeIconActive: {
    color: '#E54862',
  },

  photoCount: {
    position: 'absolute',
    right: 11,
    bottom: 11,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(91,42,134,0.82)',
  },

  photoCountText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: '800',
  },

  cardBody: {
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 10,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 7,
  },

  price: {
    color: NAVY,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  posted: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '600',
  },

  // Small pill for the "Posted" label (wide screens).
  postedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF7FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  postedPillIcon: {
    fontSize: 11,
    marginRight: 4,
  },

  postedPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: BLUE,
  },

  title: {
    color: '#182746',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 9,
  },

  meta: {
    color: MUTED,
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 7,
    lineHeight: 17,
  },

  location: {
    color: '#53627C',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 15,
  },

  chatButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',

    ...web({
      cursor: 'pointer',
      transition: 'background-color .2s ease',
    }),
  },

  chatButtonText: {
    color: BLUE,
    fontSize: 13.5,
    fontWeight: '900',
  },

  callButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',

    ...(isWeb
      ? null
      : {
          elevation: 3,
          shadowColor: BLUE,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.25,
          shadowRadius: 6,
        }),

    ...web({
      cursor: 'pointer',
      boxShadow: '0 4px 10px rgba(142,79,192,0.18)',
    }),
  },

  callButtonText: {
    color: WHITE,
    fontSize: 13.5,
    fontWeight: '900',
  },

  /* ---------- MOBILE (OLX style: 2 cards per row, picture on top) ---------- */
  gridMobile: {
    gap: 10,
  },

  cardMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    padding: 0,
    borderRadius: 14,
  },

  imageWrapMobile: {
    width: '100%',
    aspectRatio: 1.33,
    borderRadius: 0,
  },

  detailsPressMobile: {
    minWidth: 0,
  },

  cardBodyMobile: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 0,
  },

  priceMobile: {
    fontSize: 17,
    letterSpacing: -0.3,
  },

  titleMobile: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#3F4E6B',
    marginTop: 3,
  },

  metaMobile: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },

  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 7,
  },

  chip: {
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#EEF7FF',
  },

  chipText: {
    color: '#3F4E6B',
    fontSize: 10,
    fontWeight: '700',
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 8,
  },

  locationMobile: {
    flex: 1,
    minWidth: 0,
    color: '#53627C',
    fontSize: 10.5,
    fontWeight: '600',
  },

  postedMobile: {
    color: MUTED,
    fontSize: 9.5,
    fontWeight: '600',
    flexShrink: 0,
  },

  likeButtonMobile: {
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
  },

  likeIconMobile: {
    fontSize: 17,
    lineHeight: 21,
  },

  featuredBadgeMobile: {
    top: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  photoCountMobile: {
    right: 6,
    bottom: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },

  actionRowMobile: {
    width: '100%',
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },

  actionButtonMobile: {
    minHeight: 38,
    borderRadius: 10,
  },

  actionTextMobile: {
    fontSize: 12.5,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  moreButton: {
    minHeight: 52,
    marginTop: 22,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',

    ...web({
      cursor: 'pointer',
      transition: 'background-color .2s ease',
    }),
  },

  moreButtonText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '900',
  },

  stateBox: {
    width: '100%',
    paddingVertical: 42,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stateIcon: {
    fontSize: 42,
    marginBottom: 10,
  },

  stateTitle: {
    color: NAVY,
    fontSize: 17,
    fontWeight: '900',
  },

  stateText: {
    color: MUTED,
    fontSize: 12.5,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  stateButton: {
    minHeight: 46,
    marginTop: 18,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',

    ...web({
      cursor: 'pointer',
    }),
  },

  stateButtonText: {
    color: WHITE,
    fontSize: 13.5,
    fontWeight: '900',
  },
});