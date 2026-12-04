import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
  Linking,
  Dimensions,
} from 'react-native';

import { API_URL, SUPPORT_EMAIL } from '../utils/config';

// Same server address as the rest of the app (utils/config).
// (Before, this screen always sent feedback to the live server, even
// while you were testing on localhost.)
const API = `${API_URL}/feedbacks`;

// outlineStyle is a web-only style; keep it away from native platforms.
const WEB_NO_OUTLINE =
  Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

// Web uses boxShadow (the old shadow* props are deprecated there).
// rgb is a string like "15,28,69".
const shadow = (rgb, y, blur, opacity, elevation) =>
  Platform.OS === 'web'
    ? { boxShadow: `0 ${y}px ${blur}px rgba(${rgb},${opacity})` }
    : {
        shadowColor: `rgb(${rgb})`,
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: blur / 2,
        elevation,
      };

// Phones get smaller text and spacing; tablet / laptop stay as before.
const IS_PHONE = Dimensions.get('window').width < 600;
const size = (phone, wide) => (IS_PHONE ? phone : wide);

// Questions people ask most. Each one answers from how the app works.
const FAQS = [
  {
    question: 'How do I list my vehicle for sale?',
    answer:
      'Tap the blue + Sell button at the bottom of the screen, fill in the vehicle details, add clear photos and submit.',
  },
  {
    question: 'How do I contact a seller?',
    answer:
      'Open any vehicle and tap "Chat with Seller". Your conversation is saved, so you can come back to it later.',
  },
  {
    question: 'How do I save a vehicle I like?',
    answer:
      'Tap the heart icon on the vehicle. Saved vehicles stay in your favourites.',
  },
  {
    question: 'I have a problem with a listing. What should I do?',
    answer:
      'Use the form above and choose "Car Listing Issue". Add the vehicle name and what went wrong so we can look into it quickly.',
  },
  {
    question: 'How do I delete my account?',
    answer:
      'Go to Account and tap "Delete Account", or use the link at the bottom of this page. Your profile, listings, favourites and chats will be deleted permanently.',
  },
];

// Links at the bottom of the page.
const LEGAL_LINKS = [
  { icon: '🛡️', title: 'Privacy Policy', tab: 'PRIVACY POLICY' },
  { icon: '📄', title: 'Terms of Service', tab: 'TERMS' },
  { icon: '🗑️', title: 'Delete Account', tab: 'DELETE ACCOUNT', danger: true },
];

// TextInput with a blue focus highlight (UI only)
const FormInput = ({ style, onFocus, onBlur, ...props }) => {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      style={[styles.input, style, focused && styles.inputFocused]}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
    />
  );
};

export default function HelpSupport({ setActiveTab }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('General Support');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);

  const categories = [
    'General Support',
    'Payment Issue',
    'Car Listing Issue',
    'Account Issue',
    'Other',
  ];

  const showMessage = (title, text) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${text}`);
    } else {
      Alert.alert(title, text);
    }
  };

 
const handleSubmit = async () => {
  if (loading) return;

  if (!name.trim() || !phone.trim() || !message.trim()) {
    showMessage(
      'Missing Details',
      'Please enter your name, phone number and feedback message.'
    );
    return;
  }

  if (!/^[6-9]\d{9}$/.test(phone.trim())) {
    showMessage(
      'Invalid Phone Number',
      'Please enter a valid 10-digit Indian mobile number.'
    );
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: name.trim(),
        phone: phone.trim(),
        category: category.trim(),
        message: message.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to submit feedback.');
    }

    showMessage(
      'Thank You!',
      data.emailSent
        ? 'Your feedback was submitted successfully. Our support team received an email notification.'
        : 'Your feedback was saved successfully, but the email notification could not be sent.'
    );

    setName('');
    setPhone('');
    setCategory('General Support');
    setMessage('');
  } catch (error) {
    console.error('FEEDBACK SUBMISSION ERROR:', error);

    showMessage(
      'Submission Failed',
      error.message || 'Please check your internet connection and try again.'
    );
  } finally {
    setLoading(false);
  }
};
 
const handleEmailSupport = async () => {
  const email = String(SUPPORT_EMAIL || '').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMessage(
      'Email Not Available',
      'CARVIO support email address is not configured correctly.'
    );
    return;
  }

  const subject = encodeURIComponent('CARVIO Support Request');

  const body = encodeURIComponent(
    `Hello CARVIO Support Team,

I need help with CARVIO.

Name: ${name.trim() || 'Not provided'}
Phone: ${phone.trim() || 'Not provided'}

Please help me with my request.

Thank you,
CARVIO User`
  );

  const mailtoUrl = `mailto:${email}?subject=${subject}&body=${body}`;

  try {
    if (Platform.OS === 'web') {
      window.location.href = mailtoUrl;
    } else {
      const supported = await Linking.canOpenURL(mailtoUrl);

      if (!supported) {
        throw new Error('No email application is available.');
      }

      await Linking.openURL(mailtoUrl);
    }
  } catch (error) {
    console.error('EMAIL OPEN ERROR:', error);

    showMessage(
      'Unable to Open Email',
      `Please send your email manually to ${email}`
    );
  }
};
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.heroGlow} />

        <Text style={styles.tag}>
          CARVIO SUPPORT CENTER
        </Text>

        <Text style={styles.title}>
          Help & Support
        </Text>

        <Text style={styles.subtitle}>
          Need help with CARVIO? Tell us your issue or share your feedback.
        </Text>

        <View style={styles.heroChips}>
          <View style={styles.heroChip}>
            <Text style={styles.heroChipText}>✓ Quick answers</Text>
          </View>

          <View style={styles.heroChip}>
            <Text style={styles.heroChipText}>✓ Email support</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Send Your Feedback
        </Text>

        <Text style={styles.description}>
          Fill in the details below so our support team can understand your concern.
        </Text>

        <Text style={styles.label}>Full Name *</Text>

        <FormInput
          placeholder="Enter your name"
          placeholderTextColor="#8A94A6"
          value={name}
          onChangeText={setName}
          maxLength={100}
        />

        <Text style={styles.label}>Your Mobile Number *</Text>

        <FormInput
          placeholder="Enter 10-digit mobile number"
          placeholderTextColor="#8A94A6"
          value={phone}
          onChangeText={(value) =>
            setPhone(value.replace(/\D/g, '').slice(0, 10))
          }
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Text style={styles.label}>
          Feedback Category *
        </Text>

        <View style={styles.categoryList}>
          {categories.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                category === item && styles.categorySelected,
              ]}
              onPress={() => setCategory(item)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item &&
                    styles.categoryTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>
          Describe Your Issue *
        </Text>

        <FormInput
          style={styles.messageInput}
          placeholder="Tell us how we can help..."
          placeholderTextColor="#8A94A6"
          value={message}
          onChangeText={setMessage}
          multiline
          textAlignVertical="top"
          maxLength={2000}
        />

        <Text style={styles.counter}>
          {message.length}/2000 characters
        </Text>

        <TouchableOpacity
          style={[
            styles.submitButton,
            loading && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              Submit Feedback
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.note}>
          * Required fields
        </Text>
      </View>

      <View style={styles.contactCard}>
        <View style={styles.contactHeader}>
          <View style={styles.contactHeaderText}>
            <Text style={styles.contactTag}>WE ARE HERE TO HELP</Text>
            <Text style={styles.contactTitle}>Email Us</Text>
            <Text style={styles.contactSubtitle}>
              Prefer to write to us directly? Send us an email and our
              support team will get back to you.
            </Text>
          </View>

          <View style={styles.contactIconCircle}>
            <Text style={styles.contactIcon}>✉️</Text>
          </View>
        </View>

        <View style={styles.contactEmailBox}>
          <Text style={styles.contactEmailLabel}>SUPPORT EMAIL</Text>
          <Text style={styles.contactEmail} selectable>
            {SUPPORT_EMAIL}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.emailButton}
          onPress={handleEmailSupport}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Send an email to CARVIO support"
        >
          <Text style={styles.emailButtonText}>Send Email</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.faqCard}>
        <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
        <Text style={styles.faqSubtitle}>
          Quick answers to the most common questions.
        </Text>

        {FAQS.map((item, index) => {
          const open = openFaq === index;

          return (
            <View
              key={item.question}
              style={[
                styles.faqItem,
                index === FAQS.length - 1 && styles.faqItemLast,
              ]}
            >
              <TouchableOpacity
                style={styles.faqRow}
                onPress={() => setOpenFaq(open ? -1 : index)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
              >
                <Text style={styles.faqQuestion}>{item.question}</Text>

                <View style={[styles.faqToggle, open && styles.faqToggleOpen]}>
                  <Text
                    style={[
                      styles.faqToggleText,
                      open && styles.faqToggleTextOpen,
                    ]}
                  >
                    {open ? '−' : '+'}
                  </Text>
                </View>
              </TouchableOpacity>

              {open ? (
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              ) : null}
            </View>
          );
        })}
      </View>

      

      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.7}
        onPress={() => setActiveTab('HOME')}
      >
        <Text style={styles.backButtonText}>
          ← Back to Home
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FC',
  },
  content: {
    paddingHorizontal: size(12, 20),
    paddingTop: size(14, 28),
    paddingBottom: 40,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  hero: {
    backgroundColor: '#0F1C45',
    borderRadius: size(18, 24),
    padding: size(18, 28),
    marginBottom: size(14, 22),
    overflow: 'hidden',
    ...shadow('15,28,69', 10, 36, 0.18, 4),
  },
  // pointerEvents is given in the style (the prop is deprecated).
  heroGlow: {
    position: 'absolute',
    top: -100,
    right: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(47,111,237,0.28)',
    pointerEvents: 'none',
  },
  tag: {
    color: '#76A8FF',
    fontSize: size(10, 12),
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: size(22, 30),
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: size(6, 10),
  },
  subtitle: {
    color: '#C9D4EE',
    fontSize: size(13, 15),
    lineHeight: size(19, 23),
  },
  heroChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: size(12, 18),
  },
  heroChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  heroChipText: {
    color: '#E4EDFF',
    fontSize: size(11, 12),
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: size(16, 24),
    borderWidth: 1,
    borderColor: '#E4EAF4',
    marginBottom: 20,
    ...shadow('15,28,69', 8, 32, 0.05, 2),
  },
  cardTitle: {
    color: '#12224F',
    fontSize: size(17, 22),
    fontWeight: '800',
    marginBottom: 8,
  },
  description: {
    color: '#667085',
    fontSize: size(12.5, 14),
    lineHeight: size(18, 21),
    marginBottom: size(8, 22),
  },
  label: {
    color: '#25345A',
    fontSize: size(12.5, 14),
    fontWeight: '700',
    marginBottom: 8,
    marginTop: size(12, 14),
  },
  input: {
    width: '100%',
    minHeight: size(44, 52),
    borderWidth: 1.5,
    borderColor: '#D6DCE8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: size(13.5, 15),
    color: '#12224F',
    backgroundColor: '#FAFBFE',
    ...WEB_NO_OUTLINE,
  },
  inputFocused: {
    borderColor: '#2F6FED',
    backgroundColor: '#FFFFFF',
  },
  messageInput: {
    minHeight: size(100, 130),
    paddingTop: 14,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    borderWidth: 1.5,
    borderColor: '#D6DCE8',
    borderRadius: 24,
    paddingVertical: size(7, 10),
    paddingHorizontal: size(12, 16),
    backgroundColor: '#FFFFFF',
  },
  categorySelected: {
    backgroundColor: '#EAF1FF',
    borderColor: '#2F6FED',
  },
  categoryText: {
    color: '#526079',
    fontSize: size(12, 13.5),
    fontWeight: '700',
  },
  categoryTextSelected: {
    color: '#2459C5',
  },
  counter: {
    color: '#7A8498',
    textAlign: 'right',
    fontSize: 12,
    marginTop: 6,
  },
  submitButton: {
    backgroundColor: '#2F6FED',
    height: size(46, 54),
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    ...shadow('47,111,237', 6, 20, 0.28, 3),
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: size(14, 15.5),
    fontWeight: '800',
  },
  note: {
    color: '#7A8498',
    fontSize: 12,
    marginTop: 12,
  },

  /* ---------- Email card ---------- */
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: size(16, 22),
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E1E8F5',
    ...shadow('18,34,79', 7, 30, 0.07, 3),
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  contactHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  contactTag: {
    color: '#2F6FED',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  contactTitle: {
    color: '#12224F',
    fontSize: size(18, 23),
    fontWeight: '800',
    marginBottom: 7,
  },
  contactSubtitle: {
    color: '#68758D',
    fontSize: size(12, 13),
    lineHeight: 20,
    maxWidth: 480,
  },
  contactIconCircle: {
    width: size(42, 54),
    height: size(42, 54),
    borderRadius: 27,
    backgroundColor: '#EEF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  contactIcon: {
    fontSize: size(19, 25),
  },
  contactEmailBox: {
    backgroundColor: '#F4F7FF',
    borderRadius: 15,
    padding: size(12, 18),
    borderWidth: 1,
    borderColor: '#E2EAFF',
    marginBottom: 16,
  },
  contactEmailLabel: {
    color: '#75829B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 9,
  },
  contactEmail: {
    color: '#12224F',
    fontSize: size(14, 19),
    fontWeight: '800',
  },
  emailButton: {
    height: size(44, 49),
    borderRadius: 12,
    backgroundColor: '#2F6FED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  /* ---------- FAQ ---------- */
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: size(16, 22),
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E4EAF4',
  },
  faqTitle: {
    color: '#12224F',
    fontSize: size(16, 19),
    fontWeight: '800',
  },
  faqSubtitle: {
    color: '#68758D',
    fontSize: 13,
    marginTop: 5,
    marginBottom: 8,
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F8',
    paddingVertical: 4,
  },
  faqItemLast: {
    borderBottomWidth: 0,
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 50,
    paddingVertical: 8,
  },
  faqQuestion: {
    flex: 1,
    color: '#25345A',
    fontSize: size(13, 14.5),
    fontWeight: '700',
    lineHeight: 21,
  },
  faqToggle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EEF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faqToggleOpen: {
    backgroundColor: '#2F6FED',
  },
  faqToggleText: {
    color: '#2F6FED',
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '800',
  },
  faqToggleTextOpen: {
    color: '#FFFFFF',
  },
  faqAnswer: {
    color: '#526079',
    fontSize: size(12.5, 13.5),
    lineHeight: 21,
    paddingBottom: 12,
    paddingRight: 38,
  },


  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backButtonText: {
    color: '#2F6FED',
    fontSize: 14,
    fontWeight: '700',
  },
});