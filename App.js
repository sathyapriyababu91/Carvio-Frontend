import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  BackHandler,
  AppState,
  Platform,
  View,
  ScrollView,
  Text,
  Pressable,
} from 'react-native';

import Navbar from './src/components/Navbar';
import FloatingAIButton from './src/components/FloatingAIButton';

import Home from './src/pages/Home';

import BuyCars from './src/pages/BuyCars';
import RTOSearch from './src/pages/RTOSearch';

import SellVehicleCategory from './src/pages/SellVehicleCategory';
import SellCars from './src/pages/SellCars';
import SellTwoWheeler from './src/pages/SellTwoWheeler';
import SellCommercialVehicle from './src/pages/SellCommercialVehicle';

import PaymentPage from './src/pages/PaymentPage';
import PaymentHistory from './src/pages/PaymentHistory';

import Login from './src/pages/Login';
import Register from './src/pages/Register';

import MyAccount from './src/pages/MyAccount';
import MyProfile from './src/pages/MyProfile';
import EditProfile from './src/pages/EditProfile';
import MyListings from './src/pages/MyListings';
import EditCar from './src/pages/EditCar';

import Favourites from './src/pages/Favourites';

import MessagesScreen from './src/pages/MessagesScreen';
import ChatScreen from './src/pages/ChatScreen';
import AIChatScreen from './src/pages/AIChatScreen';

import CarDetails from './src/pages/CarDetails';

import HelpSupport from './src/pages/HelpSupport';
import SellCarFeedbackModal from './src/components/SellCarFeedbackModal';
import { isLoggedIn, getToken, clearAuth } from './src/utils/authStorage';
import { API_URL } from './src/utils/config';

// FIX: localhost-ku badhila config.js la ulla API_URL use aagum
// (Vercel / release build la Render backend, local la localhost).
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || `${API_URL}/auth`;

const AUTH_TABS = ['LOGIN', 'REGISTER'];

const NO_HISTORY_TABS = ['LOGIN', 'REGISTER', 'CHAT', 'PAYMENT'];

// Pages where the floating AI button should NOT show.
const HIDE_AI_BUTTON_TABS = [
  'LOGIN',
  'REGISTER',
  'CHAT',
  'AI CHAT',
  'PAYMENT',
  // These forms have a full-width button at the bottom; do not cover it.
  'SELL CAR',
  'SELL TWO WHEELER',
  'SELL COMMERCIAL',
];

// Pages without the back bar (AI CHAT and CHAT have their own back button).
const HIDE_BACK_BAR_TABS = ['HOME', 'LOGIN', 'CHAT', 'AI CHAT'];

const MAX_HISTORY = 20;

const nextHistory = (stack, current, next) => {
  if (AUTH_TABS.includes(next)) {
    return [];
  }

  const index = stack.lastIndexOf(next);

  if (index !== -1) {
    return stack.slice(0, index);
  }

  if (current && !NO_HISTORY_TABS.includes(current)) {
    return [...stack, current].slice(-MAX_HISTORY);
  }

  return stack;
};

const EMPTY_FILTERS = {
  bodyType: '',
  brand: '',
  budget: null,
};

export default function App() {
  const [activeTab, setActiveTabState] = useState(null);
  const [sellCarFormMounted, setSellCarFormMounted] = useState(false);
  const activeTabRef = useRef(null);
  const historyRef = useRef([]);

  const [paymentData, setPaymentData] = useState({
    purpose: 'VEHICLE_LISTING',
    vehicleType: '',
    paymentMethod: '',
    carId: null,
    boostType: null,
    backTab: 'SELL CARS',
  });

  const [chatData, setChatData] = useState({
    car: null,
    sellerId: null,
  });

  const [editCar, setEditCar] = useState(null);

  // Vehicle opened from a Home page card.
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  // True while Buy Cars shows one vehicle (it has its own back button).
  const [buyDetailsOpen, setBuyDetailsOpen] = useState(false);
  const [searchFilters, setSearchFilters] = useState(EMPTY_FILTERS);

  const [sellCarFeedbackVisible, setSellCarFeedbackVisible] =
    useState(false);

  // Floating AI button (bottom-right). Hidden on login/chat/AI/payment pages.
  const showAIButton =
    activeTab !== null &&
    !HIDE_AI_BUTTON_TABS.includes(activeTab) &&
    // Vehicle details has a Chat button at the bottom right; do not cover it.
    activeTab !== 'VEHICLE DETAILS' &&
    !(activeTab === 'BUY CARS' && buyDetailsOpen);

  const showTab = useCallback((tab) => {
    activeTabRef.current = tab;
    setActiveTabState(tab);
  }, []);

  const forceLogoutToLogin = useCallback(async () => {
    try {
      await clearAuth();
    } catch (err) {
      console.log('FORCE LOGOUT CLEAR ERROR:', err);
    }
    historyRef.current = [];
    setChatData({ car: null, sellerId: null });
    showTab('LOGIN');
  }, [showTab]);

  // Backend-ல் session இன்னும் valid-ஆ இருக்கா எனச் சரிபார்க்கும் helper
  const verifySessionWithServer = useCallback(async () => {
    const current = activeTabRef.current;
    if (current && AUTH_TABS.includes(current)) {
      return true;
    }

    const token = await getToken();
    if (!token) {
      await forceLogoutToLogin();
      return false;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        await forceLogoutToLogin();
        return false;
      }

      return true;
    } catch {
      // நெட்வொர்க் தற்காலிகமாக offline இருந்தால் உள்ளூர் login status-ஐப் பயன்படுத்தும்
      return isLoggedIn();
    }
  }, [forceLogoutToLogin]);

  const navigate = useCallback(
    (next) => {
      const current = activeTabRef.current;

      if (!next || next === current) return;

      historyRef.current = nextHistory(
        historyRef.current,
        current,
        next
      );

      if (next === 'SELL CAR') {
        setSellCarFormMounted(true);
      }

      showTab(next);

      if (!AUTH_TABS.includes(next)) {
        verifySessionWithServer();
      }
    },
    [showTab, verifySessionWithServer]
  );

  const closeChat = useCallback(() => {
    setChatData({
      car: null,
      sellerId: null,
    });

    navigate('MESSAGES');
  }, [navigate]);

  const goBack = useCallback(() => {
    const current = activeTabRef.current;
    const stack = historyRef.current;

    if (current === 'CHAT') {
      closeChat();
      return true;
    }

    if (stack.length > 0) {
      historyRef.current = stack.slice(0, -1);
      showTab(stack[stack.length - 1]);
      return true;
    }

    if (current === 'REGISTER') {
      showTab('LOGIN');
      return true;
    }

    if (current && current !== 'HOME' && current !== 'LOGIN') {
      showTab('HOME');
      return true;
    }

    return false;
  }, [closeChat, showTab]);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      goBack
    );

    return () => subscription.remove();
  }, [goBack]);

  useEffect(() => {
    let active = true;

    const checkLoginStatus = async () => {
      try {
        const loggedIn = await isLoggedIn();

        console.log('APP LOGIN STATUS:', loggedIn);

        if (active) {
          showTab(loggedIn ? 'HOME' : 'LOGIN');
        }
      } catch (error) {
        console.log('LOGIN STATUS ERROR:', error);

        if (active) {
          showTab('LOGIN');
        }
      }
    };

    checkLoginStatus();

    return () => {
      active = false;
    };
  }, [showTab]);

  // போன் / டேப் மீண்டும் active ஆகும்போது session valid-ஆ எனச் சரிபார்க்கும்
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        verifySessionWithServer();
      }
    });

    return () => sub.remove();
  }, [verifySessionWithServer]);

  // Existing vehicle listing payment
  const goToPayment = ({
    vehicleType,
    paymentMethod,
    carId = null,
  }) => {
    setPaymentData({
      purpose: 'VEHICLE_LISTING',
      vehicleType,
      paymentMethod,
      carId,
      boostType: null,
      backTab: 'SELL CAR',
    });

    navigate('PAYMENT');
  };

  // New booster pack payment
  const goToBoosterPayment = ({
    carId,
    vehicleType,
    boostType,
  }) => {
    if (!carId || !boostType) {
      console.log('BOOSTER PAYMENT ERROR: Missing carId or boostType');
      return;
    }

    setPaymentData({
      purpose: 'BOOSTER_PACK',
      vehicleType: vehicleType || '',
      paymentMethod: '',
      carId,
      boostType,
      backTab: 'MY LISTINGS',
    });

    navigate('PAYMENT');
  };

  const openChat = ({ car, sellerId }) => {
    setChatData({
      car,
      sellerId,
    });

    navigate('CHAT');
  };

  const openVehicleDetails = (vehicle) => {
    setSelectedVehicle(vehicle);
    navigate('VEHICLE DETAILS');
  };

  const openEditCar = (listing) => {
    setEditCar(listing);
    navigate('EDIT CAR');
  };

  const openSellFeedback = () => {
    setSellCarFeedbackVisible(true);
  };

  const handleSearchSubmit = (query) => {
    setSearchQuery(query || '');
    setSearchFilters(EMPTY_FILTERS);
    navigate('BUY CARS');
  };

  const handleHeroSearch = (filters) => {
    setSearchFilters({ ...EMPTY_FILTERS, ...filters });
    setSearchQuery(filters?.searchText || '');
    navigate('BUY CARS');
  };

  if (activeTab === null) {
    return (
      <SafeAreaView style={[styles.container, styles.splash]}>
        <ActivityIndicator size="large" color="#2F6FED" />
      </SafeAreaView>
    );
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'HOME':
        return (
          <Home
            setActiveTab={navigate}
            onSearch={handleHeroSearch}
            openChat={openChat}
            onOpenVehicle={openVehicleDetails}
          />
        );

      case 'VEHICLE DETAILS':
        return (
          <CarDetails
            key={selectedVehicle?.id}
            car={selectedVehicle}
            onBack={goBack}
            openChat={openChat}
          />
        );

      case 'BUY CARS':
        return (
          <BuyCars
            setActiveTab={navigate}
            openChat={openChat}
            onDetailsChange={setBuyDetailsOpen}
            searchQuery={searchQuery}
            searchFilters={searchFilters}
            onClearSearchFilters={() => {
              setSearchFilters(EMPTY_FILTERS);
              setSearchQuery('');
            }}
          />
        );

      case 'RTO':
        return (
          <ScrollView
            style={styles.rtoScroll}
            contentContainerStyle={styles.rtoContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.rtoTitle}>RTO Code Finder</Text>
            <Text style={styles.rtoSub}>
              Find any RTO by plate code, city or state.
            </Text>

            <RTOSearch setActiveTab={navigate} />
          </ScrollView>
        );

      case 'SELL CARS':
        return <SellVehicleCategory setActiveTab={navigate} />;

      case 'SELL CAR':
        return null;

      case 'SELL TWO WHEELER':
        return (
          <SellTwoWheeler
            setActiveTab={navigate}
            goToPayment={goToPayment}
            onFeedbackRequired={openSellFeedback}
          />
        );

      case 'SELL COMMERCIAL':
        return (
          <SellCommercialVehicle
            setActiveTab={navigate}
            goToPayment={goToPayment}
            onFeedbackRequired={openSellFeedback}
          />
        );

      case 'PAYMENT':
        return (
          <PaymentPage
            setActiveTab={navigate}
            purpose={paymentData.purpose}
            vehicleType={paymentData.vehicleType}
            paymentMethod={paymentData.paymentMethod}
            carId={paymentData.carId}
            boostType={paymentData.boostType}
            backTab={paymentData.backTab}
            onPaymentSuccess={(result) => {
              console.log('PAYMENT SUCCESS:', result);

              if (paymentData.purpose === 'BOOSTER_PACK') {
                navigate('MY LISTINGS');
                return;
              }

              setSellCarFeedbackVisible(true);
            }}
          />
        );

      case 'HELP & SUPPORT':
        return <HelpSupport setActiveTab={navigate} />;

      case 'MESSAGES':
        return (
          <MessagesScreen
            setActiveTab={navigate}
            openChat={openChat}
          />
        );

      case 'CHAT':
        return (
          <ChatScreen
            car={chatData.car}
            sellerId={chatData.sellerId}
            onBack={closeChat}
          />
        );

      case 'AI CHAT':
        return <AIChatScreen setActiveTab={navigate} />;

      case 'MY ACCOUNT':
        return <MyAccount setActiveTab={navigate} />;

      case 'MY PROFILE':
        return <MyProfile setActiveTab={navigate} />;

      case 'EDIT PROFILE':
        return <EditProfile setActiveTab={navigate} />;

      case 'CHANGE PASSWORD':
        return <ChangePassword setActiveTab={navigate} />;

      case 'FAVOURITES':
        return <Favourites setActiveTab={navigate} />;

      case 'PAYMENT HISTORY':
        return <PaymentHistory setActiveTab={navigate} />;

      case 'EDIT CAR':
        return (
          <EditCar
            car={editCar}
            setActiveTab={navigate}
          />
        );

      case 'MY LISTINGS':
        return (
          <MyListings
            setActiveTab={navigate}
            openEditCar={openEditCar}
            onBoostPress={goToBoosterPayment}
          />
        );

      case 'LOGIN':
        return <Login setActiveTab={navigate} />;

      case 'REGISTER':
        return <Register setActiveTab={navigate} />;

      default:
        return <Login setActiveTab={navigate} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {activeTab !== 'CHAT' && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={navigate}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
        />
      )}

      {!HIDE_BACK_BAR_TABS.includes(activeTab) &&
        !(activeTab === 'BUY CARS' && buyDetailsOpen) && (
          <View style={styles.backBar}>
            <Pressable
              onPress={goBack}
              hitSlop={8}
              style={({ pressed }) => [
                styles.backButton,
                pressed && { opacity: 0.7 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          </View>
        )}

      <View style={styles.screen}>
        {sellCarFormMounted && (
          <View
            style={{
              flex: 1,
              // FIX: the Sell form stays mounted (so nothing typed is lost) but is
              // hidden on the payment page, so "Continue to payment" shows at the
              // top and not far below the form.
              display: activeTab === 'SELL CAR' ? 'flex' : 'none',
            }}
          >
            <SellCars
              setActiveTab={navigate}
              goToPayment={goToPayment}
              onFeedbackRequired={openSellFeedback}
            />
          </View>
        )}
        {renderScreen()}
      </View>

      {/* Floating AI button: bottom-right corner. */}
      {showAIButton && (
        <FloatingAIButton onPress={() => navigate('AI CHAT')} />
      )}

      <SellCarFeedbackModal
        visible={sellCarFeedbackVisible}
        onClose={() => setSellCarFeedbackVisible(false)}
        setActiveTab={navigate}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },

  splash: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  screen: {
    flex: 1,
  },

  backBar: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FDF9FF',
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#F1E8FC',
  },

  backText: {
    color: '#5B2A86',
    fontSize: 13,
    fontWeight: '800',
  },

  // RTO page: scrollable, with room at the bottom so the results are not
  // hidden behind the floating AI button.
  rtoScroll: {
    flex: 1,
  },

  rtoContent: {
    padding: 16,
    paddingBottom: 140,
  },

  rtoTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#12224F',
    textAlign: 'center',
    marginBottom: 4,
  },

  rtoSub: {
    fontSize: 13,
    color: '#6B7A99',
    textAlign: 'center',
    marginBottom: 16,
  },
});