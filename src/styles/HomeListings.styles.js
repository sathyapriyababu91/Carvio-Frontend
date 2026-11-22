import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const web = (value) => (isWeb ? value : {});

const NAVY = '#12224F';
const BLUE = '#2F6FED';
const SKY = '#6EA8FF';
const WHITE = '#FFFFFF';
const MUTED = '#71809A';
const BORDER = '#E7ECF5';
const BACKGROUND = '#F7F9FC';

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
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
  },

  viewAll: {
    color: BLUE,
    fontSize: 13,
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
    backgroundColor: WHITE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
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
      boxShadow: '0 10px 30px rgba(18,34,79,0.07)',
      cursor: 'default',
    }),
  },

  imageWrap: {
    width: '100%',
    aspectRatio: 1.55,
    backgroundColor: '#EAF0FA',
    position: 'relative',
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF4FF',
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
    backgroundColor: 'rgba(18,34,79,0.82)',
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

  title: {
    color: '#182746',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 9,
  },

  meta: {
    color: MUTED,
    fontSize: 11,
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
    minHeight: 45,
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
    fontSize: 13,
    fontWeight: '900',
  },

  callButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',

    ...web({
      cursor: 'pointer',
      boxShadow: '0 4px 10px rgba(47,111,237,0.18)',
    }),
  },

  callButtonText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '900',
  },

  /* ---------- MOBILE (OLX style: small image on the left) ---------- */
  gridMobile: {
    gap: 10,
  },

  cardMobile: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    padding: 10,
    borderRadius: 16,
  },

  imageWrapMobile: {
    width: 112,
    height: 112,
    aspectRatio: undefined,
    borderRadius: 12,
    flexShrink: 0,
  },

  detailsPressMobile: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },

  cardBodyMobile: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
  },

  priceMobile: {
    fontSize: 18,
    letterSpacing: -0.3,
  },

  titleMobile: {
    fontSize: 14,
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
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#F0F4FB',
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
    gap: 8,
    marginTop: 8,
  },

  locationMobile: {
    flex: 1,
    minWidth: 0,
    color: '#53627C',
    fontSize: 11,
    fontWeight: '600',
  },

  postedMobile: {
    color: MUTED,
    fontSize: 10,
    fontWeight: '600',
    flexShrink: 0,
  },

  likeButtonMobile: {
    top: 6,
    right: 6,
    width: 30,
    height: 30,
    borderRadius: 15,
  },

  likeIconMobile: {
    fontSize: 18,
    lineHeight: 22,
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
    paddingHorizontal: 0,
    paddingTop: 10,
    paddingBottom: 0,
  },

  actionButtonMobile: {
    minHeight: 38,
    borderRadius: 10,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  moreButton: {
    minHeight: 50,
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
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  stateButton: {
    minHeight: 44,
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
    fontSize: 13,
    fontWeight: '900',
  },
});