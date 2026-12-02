import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';

import { getToken } from '../utils/authStorage';

const API_URL = 'https://carvio-backend.onrender.com';



const BOOSTER_PACKS = {
  '15_DAYS': {
    title: '15 Days Booster',
    duration: '15 Days',
  },
  '30_DAYS': {
    title: '30 Days Booster',
    duration: '30 Days',
  },
};

const notify = (title, message, onOk) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);

    if (typeof onOk === 'function') {
      onOk();
    }
  } else {
    Alert.alert(
      title,
      message,
      onOk ? [{ text: 'OK', onPress: onOk }] : undefined
    );
  }
};

const getVehicleIcon = (vehicleType) => {
  if (vehicleType === 'Car') return '🚗';
  if (vehicleType === 'Two Wheeler') return '🏍️';
  if (vehicleType === 'Commercial Vehicle') return '🚚';

  return '🚘';
};

export default function PaymentPage({
  setActiveTab,
  vehicleType,
  paymentMethod,
  carId = null,
  onPaymentSuccess,

  // VEHICLE_LISTING or BOOSTER_PACK
  purpose = 'VEHICLE_LISTING',

  // Required for BOOSTER_PACK
  boostType = null,

  // Optional navigation destination
  backTab = 'SELL CARS',
}) {
  const { width } = useWindowDimensions();

  // On a phone the page is made compact, so the payment button is
  // visible without scrolling.
  const isMobile = width < 768;

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [amount, setAmount] = useState(null);

  const isBoosterPayment = purpose === 'BOOSTER_PACK';

  const selectedBooster = boostType
    ? BOOSTER_PACKS[boostType]
    : null;

  const loadCashfree = () => {
    return new Promise((resolve) => {
      if (window.Cashfree) {
        resolve(true);
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://sdk.cashfree.com/js/v3/cashfree.js"]'
      );

      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(true));
        existingScript.addEventListener('error', () => resolve(false));
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.async = true;

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (loading || verifying) return;

    if (Platform.OS !== 'web') {
      notify(
        'Payment Unavailable',
        'Online payment is currently available only on the web version of CARVIO.'
      );
      return;
    }

    if (!carId) {
      notify(
        'Payment Error',
        'Vehicle information is missing.'
      );
      return;
    }

    if (
      isBoosterPayment &&
      !BOOSTER_PACKS[boostType]
    ) {
      notify(
        'Payment Error',
        'Please select a valid Booster Pack.'
      );
      return;
    }

    if (
      purpose !== 'VEHICLE_LISTING' &&
      purpose !== 'BOOSTER_PACK'
    ) {
      notify(
        'Payment Error',
        'Invalid payment purpose.'
      );
      return;
    }

    try {
      setLoading(true);
      setAmount(null);

      const token = await getToken();

      if (!token) {
        notify(
          'Login Required',
          'Your session has expired. Please login again.'
        );

        setActiveTab('LOGIN');
        return;
      }

      const cashfreeLoaded = await loadCashfree();

      if (!cashfreeLoaded || !window.Cashfree) {
        notify(
          'Payment Error',
          'Cashfree SDK could not be loaded. Please try again.'
        );
        return;
      }

      // CREATE ORDER
      const orderPayload = {
        purpose,
        carId,
      };

      if (isBoosterPayment) {
        orderPayload.boostType = boostType;
      } else {
        orderPayload.vehicleType = vehicleType;
      }

      const response = await fetch(
        `${API_URL}/payment/create-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(orderPayload),
        }
      );

      const data = await response.json();

      console.log('CREATE ORDER RESPONSE:', data);

      if (!response.ok || !data.success) {
        notify(
          'Payment Error',
          data.message || 'Unable to create payment order.'
        );
        return;
      }

      const backendAmount = Number(data.amount);
      const createdOrderId = data.orderId || data.order?.order_id;
      const paymentSessionId =
        data.paymentSessionId || data.order?.payment_session_id;

      if (
        !backendAmount ||
        backendAmount <= 0 ||
        !createdOrderId ||
        !paymentSessionId
      ) {
        notify(
          'Payment Error',
          'Invalid payment details received from server.'
        );
        return;
      }

      setAmount(backendAmount);

      const cfMode =
        String(data.environment || 'SANDBOX').toUpperCase() === 'PRODUCTION'
          ? 'production'
          : 'sandbox';

      const cashfree = window.Cashfree({
        mode: cfMode,
      });

      const checkoutResult = await cashfree.checkout({
        paymentSessionId,
        redirectTarget: '_modal',
      });

      if (checkoutResult?.error) {
        console.log('CASHFREE CHECKOUT ERROR / CLOSED:', checkoutResult.error);
        setLoading(false);
        setVerifying(false);
        return;
      }

      setVerifying(true);

      try {
        // VERIFY PAYMENT WITH BACKEND
        const verifyResponse = await fetch(
          `${API_URL}/payment/verify`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderId: createdOrderId,
            }),
          }
        );

        const verifyData = await verifyResponse.json();

        console.log('VERIFY STATUS:', verifyResponse.status);
        console.log('VERIFY RESPONSE:', verifyData);

        if (!verifyResponse.ok || !verifyData.success) {
          notify(
            'Verification Failed',
            verifyData.message ||
              'Payment verification failed. Please check your payment status.'
          );
          return;
        }

        console.log('PAYMENT VERIFIED SUCCESSFULLY');

        if (typeof onPaymentSuccess === 'function') {
          onPaymentSuccess({
            purpose,
            vehicleType,
            carId,
            boostType,
            amount: backendAmount,
            paymentResponse: checkoutResult,
            verifyData,
          });
        } else {
          notify(
            'Payment Successful',
            `₹${backendAmount.toLocaleString('en-IN')} payment verified successfully.`,
            () => {
              setActiveTab(
                isBoosterPayment
                  ? 'MY ADS'
                  : 'MY LISTINGS'
              );
            }
          );
        }
      } catch (error) {
        console.error('VERIFY PAYMENT ERROR:', error);

        notify(
          'Verification Error',
          'Payment was completed, but verification could not be confirmed. Please check your payment status before trying again.'
        );
      } finally {
        setVerifying(false);
      }
    } catch (error) {
      console.error('PAYMENT ERROR:', error);

      notify(
        'Payment Error',
        'Something went wrong while starting payment.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getPaymentButtonText = () => {
    if (verifying) return 'VERIFYING PAYMENT...';
    if (loading) return 'PROCESSING...';

    if (amount !== null) {
      return `PAY ₹${amount.toLocaleString('en-IN')}`;
    }

    return 'CONTINUE TO PAYMENT';
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.container,
        isMobile && styles.containerMobile,
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Banner */}
      <View style={[styles.banner, isMobile && styles.bannerMobile]}>
        <View
          pointerEvents="none"
          style={styles.bannerGlow}
        />

        {!isMobile ? (
          <Text style={styles.bannerLabel}>
            SECURE CHECKOUT
          </Text>
        ) : null}

        <Text style={[styles.title, isMobile && styles.titleMobile]}>
          CARVIO Payment
        </Text>

        <Text
          style={[styles.subtitle, isMobile && styles.subtitleMobile]}
          numberOfLines={isMobile ? 1 : undefined}
        >
          {isBoosterPayment
            ? 'Boost your vehicle listing and get more visibility'
            : 'Pay the listing fee to publish your vehicle'}
        </Text>
      </View>

      <View style={[styles.card, isMobile && styles.cardMobile]}>
        {!isMobile ? (
          <Text style={styles.sectionTitle}>
            Order Summary
          </Text>
        ) : null}

        <View style={isMobile ? styles.infoGroupMobile : null}>
          <View style={[styles.infoRow, isMobile && styles.infoRowMobile]}>
            <View style={[styles.infoIconBox, isMobile && styles.infoIconBoxMobile]}>
              <Text style={[styles.infoIcon, isMobile && styles.infoIconMobile]}>
                {getVehicleIcon(vehicleType)}
              </Text>
            </View>

            <View style={styles.infoTextBox}>
              <Text style={[styles.label, isMobile && styles.labelMobile]}>
                Vehicle Type
              </Text>

              <Text
                style={[styles.value, isMobile && styles.valueMobile]}
                numberOfLines={1}
              >
                {vehicleType || 'Vehicle'}
              </Text>
            </View>
          </View>

          {isBoosterPayment ? (
            <View style={[styles.infoRow, isMobile && styles.infoRowMobile]}>
              <View style={[styles.infoIconBox, isMobile && styles.infoIconBoxMobile]}>
                <Text style={[styles.infoIcon, isMobile && styles.infoIconMobile]}>🚀</Text>
              </View>

              <View style={styles.infoTextBox}>
                <Text style={[styles.label, isMobile && styles.labelMobile]}>
                  Booster Pack
                </Text>

                <Text
                  style={[styles.value, isMobile && styles.valueMobile]}
                  numberOfLines={1}
                >
                  {selectedBooster?.title || 'Not selected'}
                </Text>

                <Text style={styles.duration}>
                  {selectedBooster?.duration || ''}
                </Text>
              </View>
            </View>
          ) : (
            <View style={[styles.infoRow, isMobile && styles.infoRowMobile]}>
              <View style={[styles.infoIconBox, isMobile && styles.infoIconBoxMobile]}>
                <Text style={[styles.infoIcon, isMobile && styles.infoIconMobile]}>💳</Text>
              </View>

              <View style={styles.infoTextBox}>
                <Text style={[styles.label, isMobile && styles.labelMobile]}>
                  Payment Method
                </Text>

                <Text
                  style={[styles.value, isMobile && styles.valueMobile]}
                  numberOfLines={1}
                >
                  {paymentMethod || 'Online Payment'}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={[styles.divider, isMobile && styles.dividerMobile]} />

        <View style={[styles.amountBox, isMobile && styles.amountBoxMobile]}>
          <Text style={[styles.amountLabel, isMobile && styles.amountLabelMobile]}>
            {isBoosterPayment
              ? 'Booster Pack Fee'
              : 'Listing Fee'}
          </Text>

          {amount === null ? (
            <Text
              style={[styles.calculating, isMobile && styles.calculatingMobile]}
            >
              Amount will be confirmed by CARVIO
            </Text>
          ) : (
            <Text style={[styles.amount, isMobile && styles.amountMobile]}>
              ₹{amount.toLocaleString('en-IN')}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.payButton,
            isMobile && styles.payButtonMobile,
            (loading || verifying) &&
              styles.payButtonDisabled,
          ]}
          onPress={handlePayment}
          activeOpacity={0.85}
          disabled={loading || verifying}
        >
          {loading || verifying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payButtonText}>
              {getPaymentButtonText()}
            </Text>
          )}
        </TouchableOpacity>

        {verifying ? (
          <Text style={styles.verifyNote}>
            Please do not close or refresh this page
            while we confirm your payment.
          </Text>
        ) : (
          <Text style={[styles.secureNote, isMobile && styles.secureNoteMobile]}>
            🔒 Secure payment powered by Cashfree
          </Text>
        )}

        <TouchableOpacity
          style={[styles.backButton, isMobile && styles.backButtonMobile]}
          activeOpacity={0.7}
          onPress={() => {
            if (!loading && !verifying) {
              setActiveTab(backTab);
            }
          }}
          disabled={loading || verifying}
        >
          <Text style={styles.backButtonText}>
            ← Back
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const NAVY = '#0F1C45';
const NAVY_SOFT = '#12224F';
const BLUE = '#2F6FED';
const BORDER = '#E4EAF4';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F8FC',
  },

  container: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: 20,
    paddingTop: 24,
    paddingBottom: 50,
  },

  banner: {
    padding: 26,
    borderRadius: 24,
    backgroundColor: NAVY,
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 4,
  },

  bannerGlow: {
    position: 'absolute',
    top: -100,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(47,111,237,0.28)',
  },

  bannerLabel: {
    color: '#76A8FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 6,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 14,
    color: '#C9D4EE',
    marginTop: 5,
  },

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: NAVY_SOFT,
    marginBottom: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  infoIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  infoIcon: {
    fontSize: 21,
  },

  infoTextBox: {
    flex: 1,
    minWidth: 0,
  },

  label: {
    fontSize: 12.5,
    color: '#6B7A99',
    fontWeight: '600',
    marginBottom: 3,
  },

  value: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#101B36',
  },

  duration: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2F6FED',
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: '#EEF2F8',
    marginVertical: 10,
  },

  amountBox: {
    backgroundColor: '#EEF4FF',
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
    alignItems: 'center',
  },

  amountLabel: {
    textAlign: 'center',
    fontSize: 13.5,
    fontWeight: '700',
    color: '#526079',
  },

  calculating: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#667085',
    marginTop: 8,
  },

  amount: {
    textAlign: 'center',
    fontSize: 38,
    fontWeight: '800',
    color: BLUE,
    marginTop: 4,
  },

  payButton: {
    backgroundColor: BLUE,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 3,
  },

  payButtonDisabled: {
    opacity: 0.7,
  },

  payButtonText: {
    color: '#fff',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  secureNote: {
    textAlign: 'center',
    fontSize: 12.5,
    color: '#667085',
    marginTop: 14,
  },

  verifyNote: {
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '600',
    color: '#B54708',
    marginTop: 14,
    lineHeight: 18,
  },

  backButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },

  backButtonText: {
    color: BLUE,
    fontSize: 14.5,
    fontWeight: '700',
  },

  /* ---------- Phone: compact layout (no long scrolling) ---------- */

  containerMobile: {
    padding: 12,
    paddingTop: 12,
    paddingBottom: 100,
  },

  bannerMobile: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
  },

  titleMobile: {
    fontSize: 20,
    letterSpacing: -0.3,
  },

  subtitleMobile: {
    fontSize: 12,
    marginTop: 2,
  },

  cardMobile: {
    padding: 14,
    borderRadius: 16,
  },

  // Vehicle type and payment method sit side by side.
  infoGroupMobile: {
    flexDirection: 'row',
    gap: 10,
  },

  infoRowMobile: {
    flex: 1,
    minWidth: 0,
    marginBottom: 0,
  },

  infoIconBoxMobile: {
    width: 34,
    height: 34,
    borderRadius: 10,
    marginRight: 8,
  },

  infoIconMobile: {
    fontSize: 16,
  },

  labelMobile: {
    fontSize: 11,
    marginBottom: 1,
  },

  valueMobile: {
    fontSize: 14,
  },

  dividerMobile: {
    marginVertical: 10,
  },

  // Fee label on the left, amount on the right, in one line.
  amountBoxMobile: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginTop: 0,
    marginBottom: 12,
  },

  amountLabelMobile: {
    textAlign: 'left',
    fontSize: 13,
  },

  calculatingMobile: {
    flex: 1,
    marginTop: 0,
    marginLeft: 10,
    fontSize: 12,
    textAlign: 'right',
  },

  amountMobile: {
    marginTop: 0,
    fontSize: 24,
  },

  payButtonMobile: {
    paddingVertical: 12,
    minHeight: 48,
    borderRadius: 12,
  },

  secureNoteMobile: {
    marginTop: 8,
    fontSize: 12,
  },

  backButtonMobile: {
    marginTop: 2,
    paddingVertical: 8,
  },
});