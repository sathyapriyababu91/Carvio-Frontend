import { StyleSheet, Platform, StatusBar } from 'react-native';

const NAVY = '#12224F';
const BLUE = '#2F6FED';
const BLUE_SOFT = '#EEF4FF';
const WHITE = '#FFFFFF';
const TEXT = '#101828';
const LABEL = '#344054';
const MUTED = '#667085';
const BORDER = '#E4E9F2';
const FIELD_BORDER = '#D6DCE8';
const BG = '#F4F6FB';
const GREEN = '#12B76A';
const RED = '#D92D20';

const webOnly = (style) => (Platform.OS === 'web' ? style : {});

const cardShadow = Platform.select({
  android: { elevation: 2 },
  ios: {
    shadowColor: '#101B36',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  web: { boxShadow: '0px 3px 12px rgba(16, 27, 54, 0.07)' },
  default: {},
});

// Blue glow under the main action buttons.
const blueShadow = Platform.select({
  android: { elevation: 4 },
  ios: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  web: { boxShadow: '0px 4px 12px rgba(47, 111, 237, 0.3)' },
  default: {},
});

export const styles = StyleSheet.create({
  /* ---------- Page ---------- */
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  // Bottom space keeps the last card clear of the floating Sell button.
  contentContainer: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 40,
  },

  /* ---------- Header + progress ---------- */
  header: {
    marginBottom: 12,
  },

  title: {
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '800',
    color: NAVY,
    marginBottom: 3,
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: MUTED,
  },

  progressCard: {
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    ...cardShadow,
  },

  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  progressLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: LABEL,
  },

  progressPercent: {
    fontSize: 13,
    fontWeight: '800',
    color: BLUE,
  },

  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E8EEFB',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: BLUE,
  },

  /* ---------- Cards / sections ---------- */
  card: {
    width: '100%',
    backgroundColor: WHITE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    ...cardShadow,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F8',
  },

  sectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: BLUE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  sectionIcon: {
    fontSize: 17,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: NAVY,
  },

  /* ---------- Fields ---------- */
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: LABEL,
    marginBottom: 7,
    marginTop: 14,
  },

  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: TEXT,
    backgroundColor: '#FBFCFE',
    ...webOnly({ outlineStyle: 'none' }),
  },

  inputFocused: {
    borderColor: BLUE,
    backgroundColor: WHITE,
    ...webOnly({ boxShadow: '0 0 0 3px rgba(47,111,237,0.12)' }),
  },

  inputRow: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FBFCFE',
    flexDirection: 'row',
    alignItems: 'center',
  },

  inputAffix: {
    fontSize: 15,
    fontWeight: '700',
    color: MUTED,
  },

  inputInner: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    paddingHorizontal: 8,
    fontSize: 15,
    color: TEXT,
    ...webOnly({ outlineStyle: 'none', backgroundColor: 'transparent' }),
  },

  helperText: {
    fontSize: 12,
    lineHeight: 16,
    color: MUTED,
    marginTop: 8,
  },

  pricePreview: {
    fontSize: 13,
    fontWeight: '800',
    color: GREEN,
    marginTop: 7,
  },

  textArea: {
    width: '100%',
    minHeight: 110,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    lineHeight: 21,
    color: TEXT,
    backgroundColor: '#FBFCFE',
    textAlignVertical: 'top',
    ...webOnly({ outlineStyle: 'none' }),
  },

  characterCount: {
    textAlign: 'right',
    color: MUTED,
    fontSize: 11.5,
    marginTop: 6,
  },

  /* ---------- Select field (brand / model / location) ---------- */
  dropdownInput: {
    width: '100%',
    minHeight: 48,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FBFCFE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...webOnly({ cursor: 'pointer' }),
  },

  dropdownText: {
    flex: 1,
    fontSize: 15,
    color: TEXT,
  },

  dropdownPlaceholder: {
    color: '#98A2B3',
  },

  dropdownArrow: {
    fontSize: 12,
    color: MUTED,
    marginLeft: 10,
  },

  /* ---------- Chips ---------- */
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    ...webOnly({ cursor: 'pointer' }),
  },

  chipSelected: {
    borderColor: BLUE,
    backgroundColor: BLUE_SOFT,
  },

  chipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#475467',
  },

  chipTextSelected: {
    color: BLUE,
    fontWeight: '800',
  },

  /* ---------- Location summary ---------- */
  locationSummary: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F0FBF5',
    borderWidth: 1,
    borderColor: '#C9EFD9',
  },

  locationSummaryTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: NAVY,
  },

  locationSummarySub: {
    fontSize: 12.5,
    color: MUTED,
    marginTop: 3,
  },

  /* ---------- Bottom sheet (brand / model picker) ---------- */
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16,24,40,0.5)',
    justifyContent: 'flex-end',
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  dropdownModal: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    maxHeight: '78%',
    backgroundColor: WHITE,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },

  sheetHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D0D5DD',
    alignSelf: 'center',
    marginTop: 8,
  },

  dropdownHeader: {
    minHeight: 54,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#EAECF0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dropdownTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: NAVY,
  },

  dropdownClose: {
    fontSize: 26,
    color: MUTED,
    lineHeight: 30,
    paddingLeft: 15,
  },

  dropdownOptions: {
    paddingVertical: 4,
  },

  dropdownOption: {
    minHeight: 52,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...webOnly({ cursor: 'pointer' }),
  },

  dropdownOptionSelected: {
    backgroundColor: BLUE_SOFT,
  },

  dropdownOptionText: {
    flex: 1,
    fontSize: 14.5,
    color: LABEL,
  },

  dropdownOptionTextSelected: {
    color: BLUE,
    fontWeight: '800',
  },

  checkMark: {
    fontSize: 17,
    color: BLUE,
    fontWeight: '800',
    marginLeft: 10,
  },

  /* ---------- Photos ---------- */
  photoDescription: {
    fontSize: 12.5,
    color: MUTED,
    lineHeight: 18,
    marginBottom: 14,
  },

  photoUploadButton: {
    width: '100%',
    minHeight: 130,
    borderWidth: 1.5,
    borderColor: BLUE,
    borderStyle: 'dashed',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F9FF',
    ...webOnly({ cursor: 'pointer' }),
  },

  photoUploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BLUE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  photoUploadIcon: {
    fontSize: 26,
    color: BLUE,
    fontWeight: '400',
    lineHeight: 30,
  },

  photoUploadText: {
    fontSize: 13.5,
    color: BLUE,
    fontWeight: '800',
  },

  photosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  photoItem: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#EEF2F7',
  },

  carPhoto: {
    width: '100%',
    height: '100%',
  },

  addPhotoTile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BLUE,
    borderStyle: 'dashed',
    backgroundColor: '#F7F9FF',
    alignItems: 'center',
    justifyContent: 'center',
    ...webOnly({ cursor: 'pointer' }),
  },

  addPhotoTileIcon: {
    fontSize: 26,
    color: BLUE,
    lineHeight: 30,
  },

  addPhotoTileText: {
    fontSize: 11,
    fontWeight: '800',
    color: BLUE,
    marginTop: 2,
  },

  mainPhotoBadge: {
    position: 'absolute',
    left: 5,
    bottom: 5,
    backgroundColor: NAVY,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },

  mainPhotoText: {
    color: WHITE,
    fontSize: 9.5,
    fontWeight: '800',
  },

  removePhotoButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
    ...webOnly({ cursor: 'pointer' }),
  },

  removePhotoText: {
    color: RED,
    fontSize: 19,
    lineHeight: 21,
    fontWeight: '700',
  },

  photoCount: {
    fontSize: 12.5,
    color: MUTED,
    marginTop: 10,
    fontWeight: '600',
  },

  /* ---------- Payment ---------- */
  paymentContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  paymentOption: {
    width: '48.5%',
    minHeight: 96,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    borderRadius: 14,
    marginBottom: 10,
    paddingHorizontal: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: WHITE,
    position: 'relative',
    ...webOnly({ cursor: 'pointer' }),
  },

  paymentOptionSelected: {
    borderColor: BLUE,
    borderWidth: 1.5,
    backgroundColor: BLUE_SOFT,
  },

  paymentLogoBox: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },

  paymentLogo: {
    width: 38,
    height: 38,
  },

  paymentText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#101B36',
    textAlign: 'center',
  },

  paymentTextSelected: {
    fontWeight: '800',
    color: NAVY,
  },

  paymentCheckBadge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  paymentCheck: {
    fontSize: 12,
    fontWeight: '800',
    color: WHITE,
  },

  /* ---------- Back link ---------- */
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 4,
    padding: 10,
  },

  backButtonText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '700',
  },

  /* ---------- Sticky bottom bar ---------- */
  footer: {
    width: '100%',
    backgroundColor: WHITE,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    ...Platform.select({
      web: { boxShadow: '0px -4px 16px rgba(16, 27, 54, 0.06)' },
      android: { elevation: 10 },
      default: {},
    }),
  },

  // The prices sit in one row and the Post button gets its own full-width
  // row below them, so nothing is squeezed on a small phone.
  footerInner: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 12,
    rowGap: 8,
  },

  footerPriceBox: {
    flexGrow: 1,
    flexBasis: '40%',
    minWidth: 0,
  },

  footerPriceLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: MUTED,
    letterSpacing: 0.4,
  },

  footerPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: NAVY,
    marginTop: 1,
  },

  submitButton: {
    width: '100%',
    flexBasis: '100%',
    minHeight: 48,
    backgroundColor: BLUE,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...blueShadow,
    ...webOnly({ cursor: 'pointer' }),
  },

  submitButtonDisabled: {
    opacity: 0.65,
  },

  submitButtonText: {
    color: WHITE,
    fontSize: 15.5,
    fontWeight: '800',
  },

  submitArrow: {
    color: WHITE,
    fontSize: 20,
    fontWeight: '700',
  },

  /* ---------- Map modal ---------- */
  mapScreen: {
    flex: 1,
    backgroundColor: WHITE,
  },

  mapHeader: {
    minHeight: 64,
    paddingHorizontal: 18,
    paddingTop: Platform.select({
      ios: 48,
      android: (StatusBar.currentHeight || 24) + 6,
      default: 0,
    }),
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WHITE,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },

  mapHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: NAVY,
  },

  mapHeaderSub: {
    fontSize: 12,
    color: MUTED,
    marginTop: 2,
  },

  mapClose: {
    fontSize: 28,
    color: MUTED,
    paddingLeft: 14,
  },

  webMapFallback: {
    flex: 1,
    backgroundColor: BLUE_SOFT,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },

  webMapPin: {
    fontSize: 44,
    marginBottom: 14,
  },

  webMapTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: NAVY,
    textAlign: 'center',
    marginBottom: 8,
  },

  webMapText: {
    fontSize: 14,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
  },

  mapPrimaryButton: {
    minHeight: 52,
    backgroundColor: BLUE,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    ...blueShadow,
    ...webOnly({ cursor: 'pointer' }),
  },

  mapPrimaryButtonText: {
    color: WHITE,
    fontSize: 15,
    fontWeight: '800',
  },

  mapFooter: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: Platform.OS === 'ios' ? 28 : 18,
  },

  mapSelectedCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: WHITE,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDER,
    ...cardShadow,
  },

  mapSelectedTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: NAVY,
  },

  mapSelectedSub: {
    fontSize: 12.5,
    color: MUTED,
    marginTop: 2,
  },

  mapSecondaryButton: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    ...webOnly({ cursor: 'pointer' }),
  },

  mapSecondaryButtonText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '800',
  },
});