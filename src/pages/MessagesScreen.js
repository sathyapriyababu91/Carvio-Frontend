import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Platform,
  RefreshControl,
  StyleSheet,
} from 'react-native';

import {
  getToken,
} from '../utils/authStorage';

// Same server address the other screens use (BuyCars etc.).
import { API_URL } from '../utils/config';

const isWeb = Platform.OS === 'web';

// "10:30 AM" for today, "Yesterday", otherwise "12 Dec".
const formatChatTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
};

export default function MessagesScreen({
  setActiveTab,
  openChat,
}) {

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  // True when the first load takes long (the server may be starting up).
  const [slowLoad, setSlowLoad] = useState(false);

  const busy = useRef(false);
  const mounted = useRef(true);

  // Load once, then refresh every 5 seconds so the unread count
  // always matches the server (it drops after a chat is read).
  useEffect(() => {
    if (!setActiveTab) return undefined;

    mounted.current = true;

    loadChats(false);

    const intervalId = setInterval(() => {
      loadChats(true);
    }, 5000);

    return () => {
      mounted.current = false;
      clearInterval(intervalId);
    };
  }, []);

  // After 8 seconds without an answer, tell the person why it is slow.
  useEffect(() => {
    if (!loading) {
      setSlowLoad(false);
      return undefined;
    }

    const timer = setTimeout(() => setSlowLoad(true), 8000);

    return () => clearTimeout(timer);
  }, [loading]);

  const loadChats = async (silent = false) => {
    // A slow server must not get a new request every 5 seconds on top of
    // the one that is still waiting.
    if (busy.current) return;

    busy.current = true;

    try {
      const token = await getToken();

      if (!token) {
        setActiveTab('LOGIN');
        return;
      }

      const response = await fetch(
        `${API_URL}/chat/my-chats`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!mounted.current) return;

      if (!response.ok || !data.success) {
        if (!silent) {
          setError(data.message || 'Unable to load messages');
        }
        return;
      }

      setError('');
      setChats(data.chats || []);

    } catch (err) {
      console.log(
        'LOAD CHATS ERROR:',
        err
      );

      if (!silent && mounted.current) {
        setError('Unable to connect to CARVIO server');
      }

    } finally {
      busy.current = false;

      if (mounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadChats(false);
  };

  const retry = () => {
    setError('');
    setLoading(true);
    loadChats(false);
  };

  const handleChatPress = (chat) => {
    if (!chat?.car?._id || !chat?.user?._id) {
      return;
    }

    // Opening the chat means it is read: clear its unread badge right away.
    setChats((previous) =>
      previous.map((item) =>
        item.car?._id === chat.car._id && item.user?._id === chat.user._id
          ? { ...item, unreadCount: 0 }
          : item
      )
    );

    openChat({
      car: chat.car,
      sellerId: chat.user._id,
    });
  };

  const renderChat = ({ item }) => {

    const userName =
      item.user?.name || 'CARVIO User';

    const vehicleName =
      item.car?.title ||
      `${item.car?.brand || ''} ${item.car?.modelName || ''}`.trim() ||
      'Vehicle';

    const hasUnread = item.unreadCount > 0;

    return (
      <TouchableOpacity
        style={[styles.chatItem, hasUnread && styles.chatItemUnread]}
        activeOpacity={0.8}
        onPress={() => handleChatPress(item)}
        accessibilityLabel={`Chat with ${userName} about ${vehicleName}`}
      >

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.chatContent}>

          <View style={styles.topRow}>

            <Text
              style={[styles.userName, hasUnread && styles.userNameUnread]}
              numberOfLines={1}
            >
              {userName}
            </Text>

            {item.lastMessageAt ? (
              <Text style={[styles.time, hasUnread && styles.timeUnread]}>
                {formatChatTime(item.lastMessageAt)}
              </Text>
            ) : null}

          </View>

          <Text
            style={styles.vehicleName}
            numberOfLines={1}
          >
            {vehicleName}
          </Text>

          <View style={styles.messageRow}>

            <Text
              style={[styles.lastMessage, hasUnread && styles.lastMessageUnread]}
              numberOfLines={1}
            >
              {item.lastMessage}
            </Text>

            {hasUnread ? (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>
                  {item.unreadCount}
                </Text>
              </View>
            ) : null}

          </View>

        </View>

      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#5B2A86" />

        <Text style={styles.loadingText}>
          Loading messages...
        </Text>

        {slowLoad ? (
          <Text style={styles.slowText}>
            The server is taking longer than usual (it may be starting up).
            Please wait a moment.
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <View style={styles.header}>

        <Text style={styles.title}>
          Messages
        </Text>

        <Text style={styles.subtitle}>
          Your vehicle enquiries and conversations
        </Text>

      </View>

      {chats.length === 0 && error ? (

        <View style={styles.emptyContainer}>

          <Text style={styles.emptyIcon}>
            ⚠️
          </Text>

          <Text style={styles.emptyTitle}>
            Unable to load messages
          </Text>

          <Text style={styles.emptyText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={retry}
            activeOpacity={0.85}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>

        </View>

      ) : chats.length === 0 ? (

        <View style={styles.emptyContainer}>

          <Text style={styles.emptyIcon}>
            💬
          </Text>

          <Text style={styles.emptyTitle}>
            No messages yet
          </Text>

          <Text style={styles.emptyText}>
            When someone contacts you about your vehicle,
            the conversation will appear here.
          </Text>

        </View>

      ) : (

        <FlatList
          data={chats}
          keyExtractor={(item, index) =>
            `${item.car?._id}_${item.user?._id}_${index}`
          }
          renderItem={renderChat}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#5B2A86']}
              tintColor="#5B2A86"
            />
          }
        />

      )}

    </View>
  );
}

// The web uses boxShadow (shadow* props are deprecated there).
const cardShadow = isWeb
  ? { boxShadow: '0 2px 8px rgba(91,42,134,0.08)' }
  : {
      shadowColor: '#5B2A86',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF9FF',
  },

  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E3D3F3',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#5B2A86',
    letterSpacing: -0.3,
  },

  subtitle: {
    marginTop: 3,
    fontSize: 13,
    color: '#806A99',
  },

  list: {
    padding: 12,
    paddingBottom: 110,
  },

  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFE5F9',
    ...cardShadow,
  },

  chatItemUnread: {
    borderColor: '#CDB2EA',
    backgroundColor: '#FBF6FF',
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1E8FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  avatarText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#5B2A86',
  },

  chatContent: {
    flex: 1,
    minWidth: 0,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  userName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#2E1A47',
    marginRight: 8,
  },

  userNameUnread: {
    fontWeight: '800',
  },

  time: {
    fontSize: 11,
    color: '#8A93A5',
  },

  timeUnread: {
    color: '#5B2A86',
    fontWeight: '700',
  },

  vehicleName: {
    marginTop: 2,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#8E4FC0',
  },

  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  lastMessage: {
    flex: 1,
    fontSize: 13,
    color: '#7A6A8F',
    marginRight: 8,
  },

  lastMessageUnread: {
    color: '#2E1A47',
    fontWeight: '700',
  },

  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#5B2A86',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },

  unreadText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    backgroundColor: '#FDF9FF',
  },

  loadingText: {
    marginTop: 10,
    color: '#7A6A8F',
  },

  slowText: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: '#806A99',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },

  emptyIcon: {
    fontSize: 44,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#5B2A86',
  },

  emptyText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    color: '#7A6A8F',
  },

  retryButton: {
    marginTop: 16,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 26,
    borderRadius: 12,
    backgroundColor: '#5B2A86',
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});