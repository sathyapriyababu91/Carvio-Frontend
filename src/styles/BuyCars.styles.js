import { StyleSheet, Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// "outlineStyle" only exists on the web; it is invalid on Android / iOS.
const noOutline = isWeb ? { outlineStyle: 'none' } : {};

// Gradients show on the web; Android / iOS show the solid colour.
const brandGradient = isWeb
  ? { backgroundImage: 'linear-gradient(120deg,#6D36A0,#A566D3)' }
  : {};
const softGradient = isWeb
  ? {
      backgroundImage:
        'linear-gradient(135deg,#FFD6E8 0%,#E6D3F8 50%,#CDE7FF 100%)',
    }
  : {};

// "#RRGGBB" -> "rgba(r,g,b,a)" (used for the web boxShadow).
const withAlpha = (hex, alpha) => {
  let value = String(hex).replace('#', '');

  if (value.length === 3) {
    value = value.split('').map((char) => char + char).join('');
  }

  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  return `rgba(${r},${g},${b},${alpha})`;
};

// The web uses boxShadow (shadow* props are deprecated there); Android / iOS
// keep the normal shadow / elevation props.
const makeShadow = (color, offsetY, opacity, radius, elevation) =>
  isWeb
    ? { boxShadow: `0 ${offsetY}px ${radius}px ${withAlpha(color, opacity)}` }
    : {
        shadowColor: color,
        shadowOffset: { width: 0, height: offsetY },
        shadowOpacity: opacity,
        shadowRadius: radius,
        elevation,
      };

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF9FF' },

  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
    maxWidth: 1320,
    alignSelf: 'center',
    width: '100%',
  },

  /* ---------- Vehicle details: back bar (phone) ---------- */
  detailsWrapper: { flex: 1, backgroundColor: '#FDF9FF' },
  detailsTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: '#F1E8FC',
  },
  backButtonIcon: {
    fontSize: 20,
    fontWeight: '800',
    color: '#5B2A86',
    lineHeight: 22,
  },
  backButtonText: { fontSize: 14, fontWeight: '700', color: '#5B2A86' },

  /* ---------- Vehicle type tabs ---------- */
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  // Phone: one swipeable row, so the tabs never wrap onto two lines.
  typeScroll: { flexGrow: 0, flexShrink: 0, marginBottom: 14 },
  typeScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 12,
    paddingVertical: 2,
  },
  typeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#CDB2EA',
    backgroundColor: '#FFFFFF',
  },
  // One soft colour for each vehicle type: pink, sky blue, violet.
  typeTabPink: { backgroundColor: '#FFE3EF', borderColor: '#F7B6D2' },
  typeTabSky: { backgroundColor: '#DFF0FF', borderColor: '#A9D2F7' },
  typeTabViolet: { backgroundColor: '#EDE0FB', borderColor: '#CDB2EA' },
  typeTabActive: {
    backgroundColor: '#5B2A86',
    borderColor: '#5B2A86',
    ...makeShadow('#5B2A86', 4, 0.25, 8, 4),
    ...brandGradient,
  },
  typeTabText: { fontSize: 13, fontWeight: '700', color: '#5B2A86' },
  typeTabTextActive: { color: '#FFFFFF' },

  /* ---------- Top bar: fuel badges | sort ---------- */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 12,
    flexWrap: 'wrap',
    zIndex: 20,
  },

  searchPill: {
    width: '100%',
    maxWidth: 320,
    minWidth: 0,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E3D3F3',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...makeShadow('#000', 2, 0.05, 8, 2),
  },
  searchIcon: { fontSize: 18, marginRight: 10, color: '#6B7280' },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#222',
    ...noOutline,
  },

  fuelCenter: { alignItems: 'center', flex: 1, minWidth: 0 },
  discoverText: { fontSize: 15, color: '#6B7280', marginBottom: 8 },
  discoverTextMobile: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5B2A86',
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
  fuelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  // Phone: one swipeable row of fuel badges.
  fuelScroll: { width: '100%', flexGrow: 0, flexShrink: 0 },
  fuelScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
    paddingRight: 12,
  },
  fuelAll: {
    fontSize: 20,
    fontWeight: '800',
    color: '#5B2A86',
    marginRight: 6,
    paddingHorizontal: 4,
  },
  fuelAllInactive: { opacity: 0.55, fontWeight: '600' },
  fuelBadge: {
    minHeight: 40,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#5B2A86',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 18,
    backgroundColor: '#FFFFFF',
  },
  fuelBadgeActive: { backgroundColor: '#5B2A86' },
  fuelBadgeText: { fontSize: 14, color: '#5B2A86', fontWeight: '600' },
  fuelBadgeTextActive: { color: '#FFFFFF' },

  sortWrap: { width: 185, zIndex: 30 },
  sortBox: {
    height: 46,
    borderWidth: 1,
    borderColor: '#CDB2EA',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  sortLabelSmall: {
    position: 'absolute',
    top: -8,
    left: 10,
    fontSize: 11,
    color: '#6B7280',
    backgroundColor: '#FDF9FF',
    paddingHorizontal: 4,
    zIndex: 2,
  },
  sortValue: { fontSize: 15, color: '#5B2A86', fontWeight: '600' },

  // On a wide web screen the menu floats over the content below it. On a
  // phone (and on Android / iOS) it is part of the normal layout, so it
  // pushes the content down and never covers anything.
  sortMenu: {
    position: isWeb ? 'absolute' : 'relative',
    ...(isWeb ? { top: 50, left: 0, right: 0 } : { marginTop: 6 }),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D3F3',
    borderRadius: 12,
    paddingVertical: 4,
    ...makeShadow('#000', 4, 0.12, 10, 6),
    zIndex: 50,
  },
  sortMenuInline: {
    position: 'relative',
    top: 0,
    left: 0,
    right: 0,
    marginTop: 6,
  },
  sortItem: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  sortItemActive: { backgroundColor: '#F1E8FC' },
  sortItemText: { fontSize: 13, color: '#5B2A86' },
  sortItemTextActive: { fontWeight: '800', color: '#8E4FC0' },

  /* ---------- Layout ---------- */
  marketplaceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
    width: '100%',
  },

  /* ---------- Left filter panel ---------- */
  filterPanel: { width: 270 },

  filterHeaderDark: {
    backgroundColor: '#5B2A86',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    minHeight: 56,
    marginBottom: 14,
    ...makeShadow('#5B2A86', 4, 0.18, 10, 3),
    ...brandGradient,
  },
  filterTitleRow: { flexDirection: 'row', alignItems: 'center' },
  filterTitleDark: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  filterBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    marginLeft: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: { fontSize: 11, fontWeight: '800', color: '#5B2A86' },
  clearAllDark: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },

  accordion: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3D3F3',
    overflow: 'hidden',
    marginBottom: 14,
  },
  accordionHeader: {
    backgroundColor: '#5B2A86',
    paddingHorizontal: 18,
    paddingVertical: 16,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...brandGradient,
  },
  accordionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  accordionChevron: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  accordionBody: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12 },

  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EFE5F9',
  },
  checkLabel: { flex: 1, paddingRight: 8, fontSize: 13, color: '#333B4D' },
  checkLabelActive: { color: '#5B2A86', fontWeight: '700' },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: '#98A2B3',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: { backgroundColor: '#5B2A86', borderColor: '#5B2A86' },
  checkMark: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', lineHeight: 14 },

  clearSmallButton: {
    alignSelf: 'center',
    marginTop: 10,
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#5B2A86',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 40,
    backgroundColor: '#FFFFFF',
  },
  clearSmallText: { fontSize: 13, color: '#5B2A86', fontWeight: '700' },

  filterHint: {
    backgroundColor: '#F1E8FC',
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  filterHintIcon: { fontSize: 14, marginRight: 6 },
  filterHintText: { flex: 1, fontSize: 11.5, lineHeight: 16, color: '#667085' },

  /* ---------- Listings ---------- */
  listingsContainer: { flex: 1, minWidth: 0, width: '100%' },

  resultsHeader: { marginBottom: 14 },
  resultsTitle: { fontSize: 20, fontWeight: '800', color: '#5B2A86' },
  resultsCount: { marginTop: 3, fontSize: 12.5, color: '#6B7A99' },

  // Space between cards comes from "gap" only (no extra card margin).
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },

  vehicleCard: {
    width: '100%',
    minWidth: 0,
    flexGrow: 0,
    flexShrink: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE5F9',
    ...makeShadow('#5B2A86', 4, 0.07, 12, 3),
  },

  // A fixed picture shape keeps the whole vehicle visible on every screen
  // (a fixed height crops it differently on a phone and on a laptop).
  vehicleImageContainer: {
    width: '100%',
    aspectRatio: 1.6,
    backgroundColor: '#EEF7FF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  // The resize mode is given as a prop on <Image> (style.resizeMode is
  // deprecated), so it is not repeated here.
  vehicleImage: { width: '100%', height: '100%' },
  vehicleImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1E8FC',
  },
  vehicleIcon: { fontSize: 50 },
  vehicleImageText: { marginTop: 7, fontSize: 12, color: '#7A8496' },

  preOwnedBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: '#5B2A86',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    ...brandGradient,
  },
  preOwnedBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  vehicleDetails: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16 },

  titleShareRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  vehicleTitle: { fontSize: 18, fontWeight: '800', color: '#5B2A86', flex: 1 },
  iconRow: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 20, color: '#5B2A86' },

  vehicleSubTitle: {
    marginTop: 3,
    fontSize: 14,
    color: '#7C86A8',
    fontWeight: '500',
  },

  priceContainer: { marginTop: 10, minHeight: 44 },
  vehiclePrice: { fontSize: 22, fontWeight: '800', color: '#5B2A86' },
  otherChargesRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  otherChargesText: { fontSize: 11.5, color: '#6B7280' },
  infoDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#5B2A86',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoDotText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },

  motoSpecsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: '#FBF7FF',
  },
  specItem: { alignItems: 'center', flex: 1 },
  specIcon: { fontSize: 20, marginBottom: 6 },
  specText: { fontSize: 11.5, fontWeight: '700', color: '#5B2A86', textAlign: 'center' },

  buyNowButton: {
    marginTop: 8,
    minHeight: 50,
    backgroundColor: '#5B2A86',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...makeShadow('#5B2A86', 4, 0.25, 8, 3),
    ...brandGradient,
  },
  buyNowButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },

  /* ---------- MOBILE listing card (OLX style, 2 per row) ---------- */
  vehicleCardMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    padding: 0,
    borderRadius: 14,
    borderColor: '#E3D3F3',
    ...makeShadow('#5B2A86', 4, 0.06, 8, 2),
  },
  // Picture on top; heart and share buttons sit over it.
  mobileImageWrap: {
    width: '100%',
    aspectRatio: 1.33,
    position: 'relative',
    backgroundColor: '#EEF7FF',
  },
  vehicleImageMobile: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#EEF7FF',
  },
  vehicleIconMobile: { fontSize: 34 },
  preOwnedBadgeMobile: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: 'rgba(91,42,134,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    ...brandGradient,
  },
  preOwnedBadgeTextMobile: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  mobileInfo: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
  },
  mobilePrice: {
    fontSize: 17,
    fontWeight: '900',
    color: '#5B2A86',
    letterSpacing: -0.3,
  },
  mobileTitle: {
    marginTop: 3,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#3F4E6B',
  },
  mobileMeta: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '600',
    color: '#7C86A8',
  },
  mobileFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 8,
  },
  mobileLocation: {
    flex: 1,
    minWidth: 0,
    fontSize: 10.5,
    fontWeight: '600',
    color: '#53627C',
  },
  mobilePosted: { fontSize: 9.5, fontWeight: '600', color: '#7C86A8', flexShrink: 0 },
  mobileHeart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...makeShadow('#000', 1, 0.15, 3, 2),
  },
  mobileHeartText: { fontSize: 17, lineHeight: 21, color: '#5B2A86' },
  mobileHeartActive: { color: '#E54862' },
  mobileShare: {
    position: 'absolute',
    bottom: 6,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    ...makeShadow('#000', 1, 0.25, 3, 3),
  },
  mobileShareText: { fontSize: 14, lineHeight: 17, color: '#5B2A86', fontWeight: '800' },

  /* ---------- Loading skeleton ---------- */
  skeletonBlock: { backgroundColor: '#E3D3F3', borderRadius: 8 },
  skeletonImageMobile: {
    width: '100%',
    aspectRatio: 1.33,
    borderRadius: 0,
  },

  /* ---------- Empty / error ---------- */
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E3D3F3',
    paddingVertical: 50,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  emptyIcon: { fontSize: 42, marginBottom: 10 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: '#5B2A86' },
  emptyText: {
    marginTop: 7,
    color: '#6B7A99',
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyClearButton: {
    marginTop: 17,
    minHeight: 46,
    justifyContent: 'center',
    backgroundColor: '#5B2A86',
    paddingVertical: 10,
    paddingHorizontal: 26,
    borderRadius: 12,
    ...brandGradient,
  },
  emptyClearText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },

  /* ---------- Phone: filter rail (left) + vehicles (right) ---------- */
  mobileScreen: { flex: 1, minHeight: 0, backgroundColor: '#FDF9FF' },
  mobileTopArea: {
    backgroundColor: '#F1E8FC',
    ...softGradient,
    paddingTop: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
    zIndex: 40,
  },
  mobileToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
    zIndex: 40,
  },
  // Three equal tabs, so every name is fully visible on a small phone.
  typeRowMobile: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  typeTabMobile: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 2,
    minHeight: 52,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 14,
  },
  typeTabTextMobile: { fontSize: 11, lineHeight: 14, textAlign: 'center' },
  mobileToolbarText: { flex: 1, minWidth: 0 },
  mobileToolbarTitle: { fontSize: 15, fontWeight: '800', color: '#5B2A86' },
  sortWrapMobile: { width: 112 },
  sortBoxMobile: { height: 38, paddingHorizontal: 10 },
  sortValueMobile: { flex: 1, fontSize: 12 },
  sortMenuMobile: {
    position: 'absolute',
    top: 42,
    right: 0,
    left: 'auto',
    width: 190,
    marginTop: 0,
  },
  mobileBody: { flex: 1, flexDirection: 'row', minHeight: 0 },
  rail: {
    width: 72,
    backgroundColor: '#F1E8FC',
    borderRightWidth: 1,
    borderRightColor: '#E3D3F3',
  },
  // Bottom space clears the tab bar and the floating Sell button.
  railContent: { paddingBottom: 120 },
  railItem: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
    paddingRight: 4,
  },
  railItemActive: { backgroundColor: '#FFD6E8', borderLeftColor: '#8E4FC0' },
  railIcon: { fontSize: 16, marginBottom: 2 },
  railText: { fontSize: 10.5, fontWeight: '600', color: '#5B2A86' },
  railTextActive: { color: '#5B2A86', fontWeight: '800' },
  railBadge: {
    position: 'absolute',
    top: 6,
    right: 8,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: '#8E4FC0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  railBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  railClear: {
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5B2A86',
    ...brandGradient,
  },
  railClearText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  mobileContent: { flex: 1, minWidth: 0, position: 'relative' },
  mobileListContent: { padding: 10, paddingBottom: 120 },

  /* Options panel that opens next to the rail */
  filterSheet: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
    // Keeps the footer button above the bottom tab bar / Sell button.
    paddingBottom: 48,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
  },
  filterSheetTitle: { flex: 1, minWidth: 0, fontSize: 14, fontWeight: '800', color: '#5B2A86' },
  filterSheetClose: {
    width: 38,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterSheetCloseText: { fontSize: 14, fontWeight: '800', color: '#53627C' },
  filterSheetScroll: { flex: 1 },
  filterSheetBody: { paddingHorizontal: 12, paddingBottom: 12 },
  filterSheetFooter: {
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#E3D3F3',
  },
  filterShowButton: {
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: '#5B2A86',
    alignItems: 'center',
    justifyContent: 'center',
    ...brandGradient,
  },
  filterShowText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  rangeLabel: {
    marginTop: 10,
    marginBottom: 4,
    fontSize: 12,
    fontWeight: '700',
    color: '#53627C',
  },
  rangeInput: {
    height: 44,
    width: '100%',
    borderWidth: 1,
    borderColor: '#CDB2EA',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#5B2A86',
    ...noOutline,
  },
  noOptionText: {
    marginTop: 10,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#6B7A99',
  },

  /* Phone filter sheet: compact rows, boxes and search */
  sheetCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 38,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EFE5F9',
  },
  sheetCheckLabel: { flex: 1, paddingRight: 8, fontSize: 12.5, color: '#333B4D' },
  sheetCheckLabelActive: { color: '#5B2A86', fontWeight: '700' },
  sheetCheckbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: '#98A2B3',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  sheetCheckboxActive: { backgroundColor: '#5B2A86', borderColor: '#5B2A86' },
  sheetCheckMark: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', lineHeight: 13 },
  sheetRangeLabel: {
    marginTop: 8,
    marginBottom: 3,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#53627C',
  },
  sheetRangeInput: {
    height: 38,
    width: '100%',
    borderWidth: 1,
    borderColor: '#CDB2EA',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#5B2A86',
    ...noOutline,
  },
  sheetSearch: {
    height: 36,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E3D3F3',
    backgroundColor: '#F6F0FC',
    fontSize: 13,
    color: '#3F2A57',
    ...noOutline,
  },
  filterSheetReset: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  filterSheetResetText: { fontSize: 12, fontWeight: '800', color: '#8E4FC0' },

  /* Chips for the filters chosen on the Home page */
  homeChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  homeChip: {
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#F1E8FC',
    borderWidth: 1,
    borderColor: '#CDB2EA',
  },
  homeChipText: { fontSize: 11.5, fontWeight: '700', color: '#5B2A86' },
  homeChipClear: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#5B2A86',
  },
  homeChipClearText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
});