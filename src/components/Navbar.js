import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  Pressable,
  View,
  Image,
  TextInput,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';

import { styles } from '../styles/Navbar.styles';
import { getToken, getUser } from '../utils/authStorage';
import { API_URL } from '../utils/config';

const NAV_ITEMS = [
  { label: 'HOME', icon: '⌂' },
  { label: 'BUY CARS', icon: '🚘' },
  { label: 'SELL CARS', icon: '＋' },

  { label: 'MESSAGES', icon: '✉' },
  { label: 'MY ACCOUNT', icon: '♙' },
  { label: 'HELP & SUPPORT', icon: '❔' },
];

// Items inside the three-dot menu.
// action 'EMI' opens the calculator; 'SOON' has no page yet.
const MENU_ITEMS = [
  { label: 'AI CHAT', title: 'CARVIO AI', icon: '✨' },
  { label: 'SELL CARS', title: 'SELL YOUR VEHICLE', icon: '＋' },
  { label: 'MY LISTINGS', title: 'MY ADS', icon: '▤' },
  { label: 'EMI CALCULATOR', icon: '🧮', action: 'EMI' },
  { label: 'RTO', title: 'RTO CHECK', icon: '🪪' },
  { label: 'MY ACCOUNT', icon: '👤' },
  { label: 'MESSAGES', title: 'MY MESSAGES', icon: '✉' },
  { label: 'CUSTOMER REVIEWS', icon: '⭐', action: 'SOON' },
  { label: 'HELP & SUPPORT', icon: '❔' },
];

// Refresh quickly so the badge clears soon after a chat is read.
const UNREAD_REFRESH_MS = 5000;

const toPaise = (value) => Math.round(value * 100) / 100;

const money2 = (value) =>
  `₹${(Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Same as money2 but without the rupee sign. The table header says
// "Amount in ₹", so the narrow phone columns have room for the full figure.
const num2 = (value) =>
  (Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const buildSchedule = (principal, monthlyRate, tenure, emi) => {
  const rows = [];
  let balance = principal;

  for (let month = 1; month <= tenure; month += 1) {
    const interest = toPaise(balance * monthlyRate);
    const paid =
      month === tenure
        ? balance
        : Math.min(toPaise(emi - interest), balance);

    balance = toPaise(balance - paid);
    rows.push({ month, interest, paid, balance });
  }

  return rows;
};

const emiTableStyles = StyleSheet.create({
  // pointerEvents as a style (the prop is deprecated)
  noPointer: {
    pointerEvents: 'none',
  },

  // lets the result list scroll inside the EMI card
  modalScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },

  scrollArea: {
    marginTop: 12,
    width: '100%',
  },
  resultHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F1C45',
    textAlign: 'center',
    marginBottom: 10,
  },

  // top EMI highlight
  heroCard: {
    width: '100%',
    backgroundColor: '#0F1C45',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#9FB4E8',
  },
  heroValue: {
    marginTop: 3,
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroSub: {
    marginTop: 5,
    fontSize: 10.5,
    lineHeight: 15,
    color: '#C7D4F5',
    textAlign: 'center',
  },

  calcCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  calcTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F1C45',
    textAlign: 'center',
  },
  tableSub: {
    fontSize: 10,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 7,
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  yearBar: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F3D98B',
  },
  yearText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '900',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  rowShaded: {
    backgroundColor: '#F4F7FB',
  },
  headerRow: {
    borderTopWidth: 0,
    backgroundColor: '#0F1C45',
  },
  cellBox: {
    paddingVertical: 9,
    paddingHorizontal: 3,
    justifyContent: 'center',
  },
  // Fixed width. The old "flex: 0" made this column 0 wide on the web,
  // which is why the month numbers never showed.
  monthCol: {
    width: 40,
    minWidth: 40,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 40,
  },
  numCol: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  cellBorder: {
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
  },
  cellBorderHeader: {
    borderColor: 'rgba(255,255,255,0.18)',
  },
  cellText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0F172A',
  },
  cellCenter: {
    textAlign: 'center',
  },
  cellRight: {
    textAlign: 'right',
  },
  headerText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 12,
  },

  // totals at the bottom of the table
  totalsCard: {
    width: '100%',
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  totalsTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#0F1C45',
    paddingVertical: 9,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E8EDF5',
  },
  totalLabel: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
  },
  totalValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F1C45',
    textAlign: 'right',
  },
  totalLabelStrong: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: '#0F1C45',
  },
  totalValueStrong: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#16A34A',
    textAlign: 'right',
  },
});

function ScheduleTable({ rows }) {
  const years = [];
  for (let i = 0; i < rows.length; i += 12) {
    years.push(rows.slice(i, i + 12));
  }

  const heads = ['Month', 'Interest\nPaid', 'Principal\nPaid', 'Balance\nLeft'];

  return (
    <View style={emiTableStyles.calcCard}>
      <Text style={emiTableStyles.calcTitle}>EMI Calculation</Text>
      <Text style={emiTableStyles.tableSub}>Amount in ₹ • month by month</Text>

      <View style={emiTableStyles.table}>
        <View style={[emiTableStyles.row, emiTableStyles.headerRow]}>
          {heads.map((head, idx) => (
            <View
              key={head}
              style={[
                emiTableStyles.cellBox,
                idx === 0 ? emiTableStyles.monthCol : emiTableStyles.numCol,
                idx < 3 && emiTableStyles.cellBorder,
                emiTableStyles.cellBorderHeader,
              ]}
            >
              <Text style={emiTableStyles.headerText}>{head}</Text>
            </View>
          ))}
        </View>

        {years.map((yearRows, yearIndex) => (
          <View key={yearIndex}>
            <View style={emiTableStyles.yearBar}>
              <Text style={emiTableStyles.yearText}>
                Year {yearIndex + 1} ({yearRows.length}{' '}
                {yearRows.length === 1 ? 'Term' : 'Terms'})
              </Text>
            </View>

            {yearRows.map((row, index) => {
              const cells = [
                row.month - yearIndex * 12,
                num2(row.interest),
                num2(row.paid),
                num2(row.balance),
              ];

              return (
                <View
                  key={row.month}
                  style={[
                    emiTableStyles.row,
                    index % 2 === 1 && emiTableStyles.rowShaded,
                  ]}
                >
                  {cells.map((cell, cIdx) => (
                    <View
                      key={cIdx}
                      style={[
                        emiTableStyles.cellBox,
                        cIdx === 0
                          ? emiTableStyles.monthCol
                          : emiTableStyles.numCol,
                        cIdx < 3 && emiTableStyles.cellBorder,
                      ]}
                    >
                      <Text
                        style={[
                          emiTableStyles.cellText,
                          cIdx === 0
                            ? emiTableStyles.cellCenter
                            : emiTableStyles.cellRight,
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.8}
                      >
                        {cell}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function EmiCalculator({ visible, onClose }) {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [months, setMonths] = useState('');

  const { height: windowHeight } = useWindowDimensions();

  const principal = Number(amount);
  const annualRate = Number(rate);
  const monthlyRate = annualRate / 1200;
  const tenure = Math.floor(Number(months));

  const ready =
    principal > 0 &&
    rate !== '' &&
    annualRate >= 0 &&
    annualRate <= 100 &&
    tenure > 0 &&
    tenure <= 360;

  const calc = useMemo(() => {
    if (!ready) return null;

    const growth = Math.pow(1 + monthlyRate, tenure);
    const exactEmi =
      monthlyRate === 0
        ? principal / tenure
        : (principal * monthlyRate * growth) / (growth - 1);

    const emi = toPaise(exactEmi);
    const schedule = buildSchedule(principal, monthlyRate, tenure, emi);
    const totalInterest = toPaise(
      schedule.reduce((sum, item) => sum + item.interest, 0)
    );

    return { emi, totalInterest, schedule };
  }, [ready, principal, monthlyRate, tenure]);

  const fields = [
    ['Loan amount (₹)', amount, setAmount, '500000'],
    ['Interest rate (% per year)', rate, setRate, '10.5'],
    ['Tenure (months)', months, setMonths, '60'],
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.emiOverlay}>
        {/* maxHeight gives the ScrollView a limit, so the long result
            scrolls inside the card and the totals can be reached */}
        <View style={[styles.emiCard, { maxHeight: windowHeight * 0.9 }]}>
          <View style={styles.menuHeaderRow}>
            <Text style={styles.mobileMenuTitle}>EMI Calculator</Text>

            <TouchableOpacity
              onPress={onClose}
              style={styles.menuClose}
              accessibilityRole="button"
              accessibilityLabel="Close EMI calculator"
            >
              <Text style={styles.menuCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={emiTableStyles.modalScroll}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
          >
            {fields.map(([label, value, setValue, hint]) => (
              <View key={label}>
                <Text style={styles.emiLabel}>{label}</Text>
                <TextInput
                  value={value}
                  onChangeText={(text) =>
                    setValue(text.replace(/[^0-9.]/g, ''))
                  }
                  keyboardType="numeric"
                  placeholder={`e.g. ${hint}`}
                  placeholderTextColor="#A597B8"
                  style={styles.emiInput}
                />
              </View>
            ))}

            {calc ? (
              <View style={emiTableStyles.scrollArea}>
                <Text style={emiTableStyles.resultHeading}>Result</Text>

                {/* quick answer on top: no scrolling needed to see the EMI */}
                <View style={emiTableStyles.heroCard}>
                  <Text style={emiTableStyles.heroLabel}>MONTHLY EMI</Text>
                  <Text style={emiTableStyles.heroValue}>
                    {money2(calc.emi)}
                  </Text>
                  <Text style={emiTableStyles.heroSub}>
                    for {tenure} {tenure === 1 ? 'month' : 'months'}
                    {'  •  '}Total payable{' '}
                    {money2(principal + calc.totalInterest)}
                  </Text>
                </View>

                <ScheduleTable rows={calc.schedule} />

                {/* totals at the bottom of the table */}
                <View style={emiTableStyles.totalsCard}>
                  <Text style={emiTableStyles.totalsTitle}>LOAN SUMMARY</Text>

                  {[
                    ['Monthly EMI Amount', money2(calc.emi), true],
                    ['Loan Amount', money2(principal), false],
                    ['Total Interest', money2(calc.totalInterest), false],
                    [
                      'Total Payment',
                      money2(toPaise(principal + calc.totalInterest)),
                      true,
                    ],
                  ].map(([label, val, strong]) => (
                    <View key={label} style={emiTableStyles.totalRow}>
                      <Text
                        style={
                          strong
                            ? emiTableStyles.totalLabelStrong
                            : emiTableStyles.totalLabel
                        }
                      >
                        {label}
                      </Text>
                      <Text
                        style={
                          strong
                            ? emiTableStyles.totalValueStrong
                            : emiTableStyles.totalValue
                        }
                      >
                        {val}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <View style={styles.emiResult}>
                <Text style={styles.emiLabel}>Monthly EMI</Text>
                <Text style={styles.emiValue}>—</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function Navbar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
}) {
  const [user, setUser] = useState(null);
  const [userLoaded, setUserLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [localQuery, setLocalQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const [emiOpen, setEmiOpen] = useState(false);

  const { width, height } = useWindowDimensions();

  const isMobile = width < 768;
  const isCompactMobile = width < 390;
  const isWide = width >= 1340;

  const menuAnimation = useRef(new Animated.Value(0)).current;
  const enterAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(0)).current;

  const navLayouts = useRef({}).current;
  const indLeft = useRef(new Animated.Value(0)).current;
  const indWidth = useRef(new Animated.Value(0)).current;
  const indOpacity = useRef(new Animated.Value(0)).current;

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isAuthPage =
    activeTab === 'LOGIN' || activeTab === 'REGISTER';

  const showSearch = !isAuthPage;

  // On phones the announcement strip only shows on Home, so the other
  // pages get more room.
  const showAnnBar = !isMobile || activeTab === 'HOME';

  // Works with the parent's search state, or on its own if none is passed.
  const query = searchQuery !== undefined ? searchQuery : localQuery;
  const updateQuery = setSearchQuery || setLocalQuery;

  const isLoggedIn = Boolean(user);

  // Close the menu whenever the screen changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    let isMounted = true;

    const refreshUser = async () => {
      try {
        const loggedInUser = await getUser();

        if (isMounted) {
          setUser(loggedInUser || null);
        }
      } catch (error) {
        console.log('NAVBAR USER ERROR:', error);

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setUserLoaded(true);
        }
      }
    };

    refreshUser();

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  // Unread message count for the badge (summed from the chat list).
  const loadUnread = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) {
        if (mountedRef.current) setUnreadCount(0);
        return;
      }

      const response = await fetch(`${API_URL}/chat/my-chats`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();

      const total = (data.chats || []).reduce(
        (sum, chat) => sum + (chat.unreadCount || 0),
        0
      );

      if (mountedRef.current) setUnreadCount(total);
    } catch (error) {
      // Badge is optional; ignore network errors.
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setUnreadCount(0);
      return undefined;
    }

    loadUnread();

    const intervalId = setInterval(loadUnread, UNREAD_REFRESH_MS);

    return () => clearInterval(intervalId);
  }, [isLoggedIn, activeTab, loadUnread]);

  useEffect(() => {
    const animation = Animated.timing(enterAnimation, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [enterAnimation]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulseAnimation, {
        toValue: 1,
        duration: 1600,
        useNativeDriver: true,
      })
    );

    loop.start();

    return () => loop.stop();
  }, [pulseAnimation]);

  // Open: mount the menu, then spring it in.
  // Close: fade it out, then unmount it.
  useEffect(() => {
    if (menuOpen) {
      setMenuVisible(true);

      Animated.spring(menuAnimation, {
        toValue: 1,
        friction: 8,
        tension: 75,
        useNativeDriver: true,
      }).start();

      return;
    }

    Animated.timing(menuAnimation, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && mountedRef.current) {
        setMenuVisible(false);
      }
    });
  }, [menuOpen, menuAnimation]);

  useEffect(() => {
    if (!isMobile && !isAuthPage) {
      moveIndicator(activeTab, true);
    } else {
      indOpacity.setValue(0);
    }
  }, [activeTab, isWide, isMobile, isAuthPage]);

  const moveIndicator = (label, animate = true) => {
    const layout = navLayouts[label];

    if (!layout) {
      Animated.timing(indOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }).start();

      return;
    }

    if (animate) {
      Animated.parallel([
        Animated.spring(indLeft, {
          toValue: layout.x,
          friction: 9,
          tension: 90,
          useNativeDriver: false,
        }),
        Animated.spring(indWidth, {
          toValue: layout.width,
          friction: 9,
          tension: 90,
          useNativeDriver: false,
        }),
        Animated.timing(indOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      indLeft.setValue(layout.x);
      indWidth.setValue(layout.width);
      indOpacity.setValue(1);
    }
  };

  const handleNavigation = (item) => {
    if (item.action === 'SOON') return;

    if (item.action === 'EMI') {
      setMenuOpen(false);
      setEmiOpen(true);
      return;
    }

    const requiresLogin =
      item.label === 'MY ACCOUNT' ||
      item.label === 'MESSAGES' ||
      item.label === 'MY LISTINGS';

    if (requiresLogin && !user) {
      setActiveTab('LOGIN');
    } else {
      setActiveTab(item.label);
    }

    setMenuOpen(false);
  };

  const handleBrandPress = () => {
    setActiveTab('HOME');
    setMenuOpen(false);
  };

  const handleLoginPress = () => {
    setActiveTab('LOGIN');
    setMenuOpen(false);
  };

  const handleSearchSubmit = () => {
    Keyboard.dismiss();

    const trimmed = (query || '').trim();

    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      setActiveTab('BUY CARS');
    }

    setMenuOpen(false);
  };

  const pulseRingStyle = (from, to) => ({
    opacity: pulseAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.55, 0],
    }),
    transform: [
      {
        scale: pulseAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [from, to],
        }),
      },
    ],
  });

  const unreadLabel = unreadCount > 9 ? '9+' : String(unreadCount);

  const renderNavItem = (item) => {
    const isActive = activeTab === item.label;

    return (
      <Pressable
        key={item.label}
        onLayout={(event) => {
          const { x, width: itemWidth } = event.nativeEvent.layout;

          navLayouts[item.label] = {
            x,
            width: itemWidth,
          };

          if (item.label === activeTab) {
            moveIndicator(item.label, false);
          }
        }}
        style={({ hovered, pressed }) => [
          styles.navItem,
          isMobile && styles.mobileNavItem,
          hovered && !isActive && styles.navItemHover,
          pressed && { opacity: 0.8 },
        ]}
        onPress={() => handleNavigation(item)}
      >
        <View
          style={[
            styles.navItemInner,
            isWide && styles.navItemInnerWide,
            isActive && styles.navItemInnerActive,
          ]}
        >
          {!isWide && (
            <Text
              style={[
                styles.navIcon,
                isActive && styles.navIconActive,
              ]}
            >
              {item.icon}
            </Text>
          )}

          <Text
            style={[
              styles.navText,
              isActive && styles.activeNavText,
            ]}
          >
            {item.label}
          </Text>
        </View>

        {item.label === 'MESSAGES' && isLoggedIn && unreadCount > 0 && (
          <View
            style={[styles.navBadge, emiTableStyles.noPointer]}
          >
            <Text style={styles.navBadgeText}>{unreadLabel}</Text>
          </View>
        )}
      </Pressable>
    );
  };

  const renderNavLinks = () => (
    <View style={styles.navTrack}>
      <Animated.View
        style={[
          styles.navIndicator,
          emiTableStyles.noPointer,
          {
            left: indLeft,
            width: indWidth,
            opacity: indOpacity,
          },
        ]}
      />

      {NAV_ITEMS.map(renderNavItem)}
    </View>
  );

  const renderMobileMenuItem = (item, index) => {
    const isActive = activeTab === item.label;

    const start = Math.min(index * 0.07, 0.5);
    const end = Math.min(start + 0.5, 1);

    const itemStyle = {
      opacity: menuAnimation.interpolate({
        inputRange: [start, end],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          translateX: menuAnimation.interpolate({
            inputRange: [start, end],
            outputRange: [-18, 0],
            extrapolate: 'clamp',
          }),
        },
      ],
    };

    return (
      <Animated.View
        key={item.label}
        style={itemStyle}
      >
        <TouchableOpacity
          onPress={() => handleNavigation(item)}
          disabled={item.action === 'SOON'}
          activeOpacity={0.7}
          style={[
            styles.mobileItem,
            isActive && styles.mobileItemActive,
          ]}
        >
          <View
            style={[
              styles.mobileItemIconBox,
              isActive && styles.mobileItemIconBoxActive,
            ]}
          >
            <Text
              style={[
                styles.mobileItemIcon,
                isActive && { color: '#8E4FC0' },
              ]}
            >
              {item.icon}
            </Text>
          </View>

          <Text
            style={[
              styles.mobileItemLabel,
              isActive && styles.mobileItemLabelActive,
            ]}
          >
            {item.title || item.label}
          </Text>

          {item.action === 'SOON' && (
            <Text style={styles.soonTag}>SOON</Text>
          )}

          {item.label === 'MESSAGES' &&
            isLoggedIn &&
            unreadCount > 0 && (
              <View style={styles.mobileItemBadge}>
                <Text style={styles.mobileItemBadgeText}>
                  {unreadLabel}
                </Text>
              </View>
            )}

          {isActive && (
            <Text style={styles.mobileItemArrow}>
              ›
            </Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const menuTranslateY = menuAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 0],
  });

  const enterTranslateY = enterAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 0],
  });

  const renderSearch = (compact = false) => (
    <View
      style={[
        styles.searchContainer,
        isMobile && styles.mobileSearchContainer,
        isWide && styles.searchContainerWide,
        searchFocused && styles.searchContainerFocused,
        compact && styles.compactSearch,
      ]}
    >
      <Text style={styles.searchIcon}>⌕</Text>

      <TextInput
        style={styles.searchInput}
        placeholder={
          isMobile
            ? 'Search cars...'
            : isWide
              ? 'Search cars, brands...'
              : 'Search cars, bikes, brands or models'
        }
        placeholderTextColor="#98A2B3"
        value={query}
        onChangeText={updateQuery}
        onSubmitEditing={handleSearchSubmit}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        returnKeyType="search"
        accessibilityLabel="Search cars, bikes, brands or models"
      />

      {query.length > 0 && (
        <TouchableOpacity
          onPress={() => updateQuery('')}
          style={styles.clearButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Text style={styles.clearButtonText}>✕</Text>
        </TouchableOpacity>
      )}

      {!isMobile && !isWide && query.length === 0 && (
        <View style={styles.searchShortcut}>
          <Text style={styles.searchShortcutText}>
            SEARCH
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <>
      <Animated.View
        style={[
          styles.mainContainer,
          isMobile && styles.mobileMainContainer,
          {
            zIndex: 100,
            opacity: enterAnimation,
            transform: [{ translateY: enterTranslateY }],
          },
        ]}
      >
        {showAnnBar && (
          <View style={styles.annBar}>
            <View
              style={[
                styles.annInner,
                isMobile && styles.annInnerMobile,
              ]}
            >
              <View style={styles.annLeft}>
                <View style={styles.annDotWrap}>
                  <Animated.View
                    style={[
                      styles.annDotRing,
                      pulseRingStyle(1, 2.4),
                    ]}
                  />

                  <View style={styles.annDot} />
                </View>

                <Text
                  style={styles.annText}
                  numberOfLines={1}
                >
                  <Text style={styles.annTextStrong}>
                    Buy smarter. Sell faster.
                  </Text>

                  {!isMobile
                    ? "  ·  India's premium auto marketplace"
                    : ''}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View
          style={[
            styles.topBar,
            isMobile && styles.mobileTopBar,
            isWide && styles.topBarWide,
            isCompactMobile && {
              flexWrap: 'nowrap',
            },
          ]}
        >
          <View
            style={[
              styles.brandSection,
              isMobile && styles.mobileBrandSection,
              isCompactMobile && {
                flexShrink: 0,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.brandRow}
              onPress={handleBrandPress}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="CARVIO home"
            >
              <View
                style={[
                  styles.logoWrap,
                  isMobile && styles.mobileLogoWrap,
                ]}
              >
                <Image
                  source={require('../assets/logo.png')}
                  style={[
                    styles.logoImage,
                    isMobile && styles.mobileLogoImage,
                  ]}
                  resizeMode="contain"
                />
              </View>

              <View>
                <Text
                  style={[
                    styles.logo,
                    isMobile && styles.mobileLogo,
                  ]}
                >
                  CARVIO
                </Text>

                {!isMobile && (
                  <Text style={styles.logoTagline}>
                    PREMIUM AUTO MARKET
                  </Text>
                )}
              </View>
            </TouchableOpacity>

            {!isMobile && !isWide && (
              <View style={styles.locationBadge}>
                <Text style={styles.locationPin}>📍</Text>

                <View>
                  <Text style={styles.locationSmallText}>
                    LOCATION
                  </Text>

                  <Text style={styles.locationText}>
                    India
                  </Text>
                </View>

                <Text style={styles.locationArrow}>▾</Text>
              </View>
            )}
          </View>

          {isWide && !isAuthPage && (
            <View style={styles.navCenter}>
              {renderNavLinks()}
            </View>
          )}

          {isWide && isAuthPage && (
            <View style={{ flex: 1 }} />
          )}

          {showSearch && !isMobile && renderSearch()}

          <View
            style={[
              styles.accountSection,
              isCompactMobile && {
                flexShrink: 0,
                gap: 6,
              },
            ]}
          >
            {userLoaded && user && !isMobile ? (
              <TouchableOpacity
                style={[
                  styles.accountButton,
                  isMobile && styles.mobileAccountButton,
                ]}
                onPress={() => {
                  setActiveTab('MY ACCOUNT');
                  setMenuOpen(false);
                }}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="My account"
              >
                <View
                  style={[
                    styles.accountIconCircle,
                    isMobile && styles.mobileAccountIconCircle,
                  ]}
                >
                  <Text style={styles.accountIcon}>
                    👤
                  </Text>
                </View>

                {!isMobile && (
                  <View style={styles.accountTextContainer}>
                    <Text style={styles.accountSmallText}>
                      WELCOME
                    </Text>

                    <Text
                      style={styles.accountName}
                      numberOfLines={1}
                    >
                      {user.name || 'My Account'}
                    </Text>
                  </View>
                )}

                {!isMobile && (
                  <Text style={styles.accountArrow}>
                    ▾
                  </Text>
                )}
              </TouchableOpacity>
            ) : (
              userLoaded && !user && !isCompactMobile && (
                <TouchableOpacity
                  style={[
                    styles.loginButton,
                    isMobile && styles.mobileLoginButton,
                  ]}
                  onPress={handleLoginPress}
                  activeOpacity={0.8}
                >
                  <Text style={styles.loginIcon}>♙</Text>

                  <Text style={styles.loginButtonText}>
                    {isMobile ? 'Login' : 'Login / Register'}
                  </Text>
                </TouchableOpacity>
              )
            )}

            {!isAuthPage && (
              <TouchableOpacity
                onPress={() => handleNavigation({ label: 'HELP & SUPPORT' })}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Contact us"
                style={styles.contactButton}
              >
                <Text style={styles.contactText}>📞 Contact</Text>
              </TouchableOpacity>
            )}

            {!isAuthPage && (
              <TouchableOpacity
                onPress={() => setMenuOpen((previous) => !previous)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'}
                style={styles.hamburger}
              >
                <View style={styles.dots}>
                  {[0, 1, 2].map((dot) => (
                    <View key={dot} style={styles.dot} />
                  ))}
                </View>

                {isLoggedIn && unreadCount > 0 && (
                  <View style={styles.hamburgerDot} />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>

        {!isAuthPage && !isMobile && !isWide && (
          <View style={styles.navigationBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.navLinksContainer}
            >
              {renderNavLinks()}
            </ScrollView>
          </View>
        )}

        {/* The phone menu is a Modal (full overlay with a dimmed backdrop).
            An absolutely positioned menu hanging outside the header does not
            receive touches on Android, so every item would be untappable. */}
        {!isAuthPage && (
          <Modal
            visible={menuVisible}
            transparent
            animationType="none"
            onRequestClose={() => setMenuOpen(false)}
          >
            <View style={styles.menuOverlay}>
              <Animated.View
                style={[
                  styles.menuBackdrop,
                  { opacity: menuAnimation },
                ]}
              >
                <Pressable
                  style={styles.menuBackdropPress}
                  onPress={() => setMenuOpen(false)}
                  accessibilityLabel="Close navigation menu"
                />
              </Animated.View>

              <Animated.View
                style={[
                  styles.mobileMenu,
                  !isMobile && styles.desktopMenu,
                  {
                    maxHeight: height * 0.92,
                    opacity: menuAnimation,
                    transform: [{ translateY: menuTranslateY }],
                  },
                ]}
              >
                <SafeAreaView>
                  <View style={styles.mobileMenuHeader}>
                    <View style={styles.menuHeaderRow}>
                      <View style={styles.menuHeaderText}>
                        <Text style={styles.mobileMenuEyebrow}>
                          CARVIO NAVIGATION
                        </Text>

                        <Text style={styles.mobileMenuTitle}>
                          Find your next drive.
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => setMenuOpen(false)}
                        style={styles.menuClose}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel="Close navigation menu"
                      >
                        <Text style={styles.menuCloseText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <ScrollView
                    style={{ flexGrow: 0 }}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                  >
                    {MENU_ITEMS.map(renderMobileMenuItem)}

                    <View style={styles.mobileMenuFooter}>
                      <Text style={styles.mobileMenuFooterSmall}>
                        PREMIUM AUTO MARKET
                      </Text>

                      <Text style={styles.mobileMenuFooterText}>
                        Your next journey starts here.
                      </Text>
                    </View>
                  </ScrollView>
                </SafeAreaView>
              </Animated.View>
            </View>
          </Modal>
        )}
      </Animated.View>

      <EmiCalculator visible={emiOpen} onClose={() => setEmiOpen(false)} />
    </>
  );
}