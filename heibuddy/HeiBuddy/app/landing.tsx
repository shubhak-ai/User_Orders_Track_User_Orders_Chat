import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  Animated,
  Easing,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const { width: screenWidth } = Dimensions.get('window');

// Constants
const Colors = {
  primary: '#475CFF',
  background: '#F5F7FF',
  white: '#FFFFFF',
  textPrimary: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#888888',
  orange: '#F5A623',
};

const Spacing = {
  horizontalPadding: 24,
};

type ActiveSection = 'home' | 'about' | 'contact';

interface ActionCardProps {
  icon: string;
  text: string;
  position: 'left' | 'right';
  top: number;
  delay?: number;
  checkMarkDelay?: number;
}

const ActionCard: React.FC<ActionCardProps> = ({ icon, text, position, top, delay = 0, checkMarkDelay = 0 }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const [isLoading, setIsLoading] = useState(true);
  const [showCheckMark, setShowCheckMark] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  // Spinning animation for loader
  useEffect(() => {
    if (isLoading) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isLoading, spinValue]);

  // Sequential checkmark appearance
  useEffect(() => {
    const loaderTimeout = setTimeout(() => {
      setIsLoading(false);
      setShowCheckMark(true);
    }, checkMarkDelay + 1000); // 1 second loading after the delay

    return () => clearTimeout(loaderTimeout);
  }, [checkMarkDelay]);

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(translateY, {
              toValue: -8,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(translateX, {
              toValue: position === 'left' ? 4 : -4,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(translateY, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(translateX, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    };

    const timeout = setTimeout(startAnimation, delay);
    return () => clearTimeout(timeout);
  }, [translateY, translateX, position, delay]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.actionCard,
        position === 'left' ? styles.actionCardLeft : styles.actionCardRight,
        { top },
        {
          transform: [
            { translateY },
            { translateX },
          ],
        },
      ]}
    >
      <View style={styles.checkIcon}>
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : showCheckMark ? (
          <Text style={styles.checkMark}>✓</Text>
        ) : null}
      </View>
      <Text style={styles.actionCardText}>{text}</Text>
      <Text style={styles.actionCardIcon}>{icon}</Text>
    </Animated.View>
  );
};

interface OptionCardProps {
  icon: 'question' | 'help' | 'work' | 'curious';
  text: string;
  onPress: () => void;
}

const OptionCard: React.FC<OptionCardProps> = ({ icon, text, onPress }) => {
  const getIconContent = () => {
    switch (icon) {
      case 'question':
        return <Text style={styles.optionIconText}>?</Text>;
      case 'help':
        return <Text style={styles.optionIconText}>💬</Text>;
      case 'work':
        return <Text style={styles.optionIconText}>🤝</Text>;
      case 'curious':
        return <Text style={styles.optionIconText}>✨</Text>;
      default:
        return null;
    }
  };

  const getIconStyle = () => {
    switch (icon) {
      case 'help':
        return styles.optionIconHelp;
      case 'work':
        return styles.optionIconWork;
      case 'curious':
        return styles.optionIconCurious;
      default:
        return null;
    }
  };

  return (
    <TouchableOpacity style={styles.optionCard} onPress={onPress}>
      <View style={[styles.optionIconContainer, getIconStyle()]}>
        {getIconContent()}
      </View>
      <Text style={styles.optionText}>{text}</Text>
    </TouchableOpacity>
  );
};

interface ContactInfoCardProps {
  icon: 'email' | 'location' | 'business';
  title: string;
  value: string;
}

const ContactInfoCard: React.FC<ContactInfoCardProps> = ({ icon, title, value }) => {
  const getIconContent = () => {
    switch (icon) {
      case 'email':
        return <Text style={styles.contactInfoIcon}>✉️</Text>;
      case 'location':
        return <Text style={styles.contactInfoIcon}>📍</Text>;
      case 'business':
        return <Text style={styles.contactInfoIcon}>💼</Text>;
      default:
        return null;
    }
  };

  return (
    <View style={styles.contactInfoCard}>
      <View style={styles.contactInfoIconContainer}>
        {getIconContent()}
      </View>
      <Text style={styles.contactInfoTitle}>{title}</Text>
      <Text style={styles.contactInfoValue}>{value}</Text>
    </View>
  );
};

// Integration services data
const servicesRow1 = [
  { name: 'DoorDash', category: 'Food' },
  { name: 'Instacart', category: 'Grocery' },
  { name: 'Expedia', category: 'Travel' },
  { name: 'Booking.com', category: 'Hotels' },
  { name: 'OpenTable', category: 'Dining' },
  { name: 'Stripe', category: 'Payments' },
  { name: 'Airbnb', category: 'Stays' },
  { name: 'Delta', category: 'Airlines' },
  { name: 'Uber', category: 'Rides' },
];

const servicesRow2 = [
  { name: 'Zomato', category: 'Food' },
  { name: 'Ola', category: 'Rides' },
  { name: 'Swiggy', category: 'Food' },
  { name: 'MakeMyTrip', category: 'Travel' },
  { name: 'PayPal', category: 'Payments' },
  { name: 'Skyscanner', category: 'Flights' },
  { name: 'United', category: 'Airlines' },
  { name: 'Grubhub', category: 'Food' },
];

// FAQ data
const faqItems = [
  {
    question: 'How does HeiBuddy understand what I want?',
    answer: 'HeiBuddy uses advanced natural language processing to understand your intent, context, and preferences. Over time, it learns your habits, preferred services, and how you like things done—making every interaction smarter and more personalized.',
  },
  {
    question: 'What services can HeiBuddy connect to?',
    answer: 'HeiBuddy integrates with over 200+ services including ride-sharing (Uber, Ola), food delivery (DoorDash, Swiggy), travel booking (Expedia, MakeMyTrip), payments (Stripe, PayPal), and many more. We\'re constantly adding new integrations.',
  },
  {
    question: 'Is my data safe with HeiBuddy?',
    answer: 'Absolutely. We use bank-level encryption to protect your data. Your personal information is never sold to third parties, and you have full control over what HeiBuddy can access and remember.',
  },
  {
    question: 'Can I use HeiBuddy offline?',
    answer: 'While HeiBuddy requires an internet connection for most features, basic commands and recently cached information are available offline. The app will sync automatically when you\'re back online.',
  },
  {
    question: 'How much does HeiBuddy cost?',
    answer: 'HeiBuddy offers a free tier with essential features and limited monthly actions. Premium plans start at $9.99/month and include unlimited actions, priority processing, advanced integrations, and exclusive early access to new features.',
  },
  {
    question: 'What happens if something goes wrong with a booking?',
    answer: 'HeiBuddy monitors all your bookings and proactively alerts you to issues like flight delays, cancellations, or schedule conflicts. If something goes wrong, just say \'fix it\' and HeiBuddy will find alternatives, rebook, and handle refunds automatically.',
  },
  {
    question: 'Does HeiBuddy work in multiple languages?',
    answer: 'Yes! HeiBuddy currently supports 29 languages including English, Spanish, Mandarin, Hindi, Arabic, French, German, Japanese, and more. You can switch languages anytime or even mix languages in a single conversation.',
  },
   {
    question: 'Can I use HeiBuddy for my business?',
    answer: 'Absolutely. HeiBuddy Business offers team accounts, shared calendars, expense tracking, travel coordination, and admin controls. Enterprise plans include custom integrations, dedicated support, and advanced security features.',
  }
];

// Testimonials data
const testimonials = [
  {
    category: 'Travel planning',
    quote: "I said 'plan my Tokyo trip' and watched in disbelief as flights, hotels, and even restaurant reservations appeared. It felt like magic.",
    name: 'Sarah Chen',
    role: 'Startup Founder',
    initials: 'SC',
  },
  {
    category: 'Daily routines',
    quote: "HeiBuddy remembered I always order Thai on Fridays. Now it just asks 'the usual?' I've never felt so understood by technology.",
    name: 'Marcus Williams',
    role: 'Creative Director',
    initials: 'MW',
  },
  {
    category: 'Family life',
    quote: "School pickup, groceries, dinner reservation, babysitter confirmed—all while I was in a meeting. HeiBuddy is my invisible superhero.",
    name: 'Elena Rodriguez',
    role: 'Working Parent',
    initials: 'ER',
  },
  {
    category: 'Crisis handling',
    quote: "My flight got cancelled at midnight. I just said 'fix it' and woke up rebooked on the first morning flight. Absolutely incredible.",
    name: 'James Okonkwo',
    role: 'Entrepreneur',
    initials: 'JO',
  },
  {
    category: 'Work-life balance',
    quote: "After 12-hour shifts, I have zero energy to plan anything. HeiBuddy handles everything—I just come home to a life that works.",
    name: 'Aisha Patel',
    role: 'Healthcare Professional',
    initials: 'AP',
  },
  {
    category: 'Global lifestyle',
    quote: "Three countries in two weeks. HeiBuddy kept track of time zones, currencies, and bookings. It's like traveling with a genius assistant.",
    name: 'David Kim',
    role: 'Digital Nomad',
    initials: 'DK',
  },
];

interface ServiceCardProps {
  name: string;
  category: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ name, category }) => (
  <View style={styles.serviceCard}>
    <Text style={styles.serviceName}>{name}</Text>
    <Text style={styles.serviceCategory}>{category}</Text>
  </View>
);

const CARD_WIDTH = 112;
const CARD_GAP = 12;

interface TestimonialCardProps {
  category: string;
  quote: string;
  name: string;
  role: string;
  initials: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ category, quote, name, role, initials }) => (
  <View style={styles.testimonialCard}>
    <Text style={styles.testimonialCategory}>{category}</Text>
    <Text style={styles.testimonialQuote}>"{quote}"</Text>
    <View style={styles.testimonialAuthor}>
      <View style={styles.testimonialAuthorInfo}>
        <View style={styles.testimonialAvatar}>
          <Text style={styles.testimonialAvatarText}>{initials}</Text>
        </View>
        <View>
          <Text style={styles.testimonialName}>{name}</Text>
          <Text style={styles.testimonialRole}>{role}</Text>
        </View>
      </View>
      <Text style={styles.testimonialStars}>★★★★★</Text>
    </View>
  </View>
);

interface FAQItemProps {
  question: string;
  answer: string;
  isExpanded: boolean;
  onToggle: () => void;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer, isExpanded, onToggle }) => (
  <TouchableOpacity style={styles.faqItem} onPress={onToggle} activeOpacity={0.7}>
    <View style={styles.faqHeader}>
      <Text style={styles.faqQuestion}>{question}</Text>
      <Text style={styles.faqToggle}>{isExpanded ? '∧' : '∨'}</Text>
    </View>
    {isExpanded && (
      <Text style={styles.faqAnswer}>{answer}</Text>
    )}
  </TouchableOpacity>
);

interface AutoScrollRowProps {
  services: Array<{ name: string; category: string }>;
  direction: 'left' | 'right';
}

const AutoScrollRow: React.FC<AutoScrollRowProps> = ({ services, direction }) => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const totalWidth = services.length * (CARD_WIDTH + CARD_GAP);

  useEffect(() => {
    const startPosition = direction === 'left' ? 0 : -totalWidth;
    const endPosition = direction === 'left' ? -totalWidth : 0;

    scrollX.setValue(startPosition);

    const animation = Animated.loop(
      Animated.timing(scrollX, {
        toValue: endPosition,
        duration: 40000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();

    return () => animation.stop();
  }, [scrollX, direction, totalWidth]);

  // Duplicate services for seamless loop
  const duplicatedServices = [...services, ...services];

  return (
    <View style={styles.autoScrollContainer}>
      <Animated.View
        style={[
          styles.autoScrollContent,
          {
            transform: [{ translateX: scrollX }],
          },
        ]}
      >
        {duplicatedServices.map((service, index) => (
          <ServiceCard key={index} name={service.name} category={service.category} />
        ))}
      </Animated.View>
    </View>
  );
};

// Command examples for rotating display
const commandExamples = [
  "Track my cab",
  "Find me a flight to Paris",
  "Order my usual dinner",
  "Reschedule tomorrow's meeting",
  "Book a table for four tonight",
  "Pay the electricity bill",
];

export default function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [showInputView, setShowInputView] = useState(false);
  const [inputText, setInputText] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(0);
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const voiceFirstSectionY = useRef<number>(0);

  // Rotate command examples every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCommandIndex((prevIndex) =>
        (prevIndex + 1) % commandExamples.length
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleStartTalking = () => {
    router.push('/login');
  };

  const handleSeeHowItWorks = () => {
    scrollViewRef.current?.scrollTo({ y: voiceFirstSectionY.current, animated: true });
  };

  const handleOptionPress = () => {
    setShowInputView(true);
  };

  const handleBack = () => {
    setShowInputView(false);
    setInputText('');
  };

  const handleSubmit = () => {
    console.log('Submitted:', inputText);
    // Handle submission logic here
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section - Home */}
        {activeSection === 'home' && (
          <View style={styles.heroSection}>
            {/* Floating Action Cards - Cab booked stays below camera/notch */}
            <ActionCard icon="🚗" text="Cab booked" position="left" top={insets.top || 20} delay={0} checkMarkDelay={0} />
            <ActionCard icon="🍽" text="Dinner reserved" position="right" top={80} delay={500} checkMarkDelay={1000} />
            <ActionCard icon="💳" text="Payment sent" position="left" top={180} delay={1000} checkMarkDelay={2000} />
            <ActionCard icon="📅" text="Meeting moved" position="right" top={240} delay={1500} checkMarkDelay={3000} />

            {/* Orange Gradient Sphere */}
            <View style={styles.sphereContainer}>
              <LinearGradient
                colors={['#FFD280', '#F5A623', '#E8912D']}
                start={{ x: 0.3, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={styles.sphere}
              />
              <View style={styles.sphereHighlight} />
            </View>

            {/* Tap to speak */}
            <View style={styles.tapToSpeakContainer}>
              <MaterialIcons name="mic" size={16} color={Colors.textMuted} />
              <Text style={styles.tapToSpeak}>Tap to speak</Text>
            </View>

            {/* Main Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.titleOrange}>Designed for Humans.</Text>
              <Text style={styles.titleDark}>Ready for the World.</Text>
            </View>

            {/* Subtitle */}
            <Text style={styles.subtitle}>
              Just speak. HeiBuddy listens, decides, and gets it done.
            </Text>

            {/* CTA Buttons */}
            <View style={styles.ctaContainer}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleStartTalking}
              >
                <MaterialIcons name="mic" size={18} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Start Talking</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleSeeHowItWorks}
              >
                <Text style={styles.secondaryButtonText}>See How It Works</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Integrations Section */}
        {activeSection === 'home' && (
          <View style={styles.integrationsSection}>
            <Text style={styles.integrationsBadge}>SEAMLESS INTEGRATIONS</Text>
            <Text style={styles.integrationsTitle}>
              Connected to <Text style={styles.integrationsTitleHighlight}>200+ services</Text> you love
            </Text>
            <Text style={styles.integrationsSubtitle}>
              From rides to restaurants, flights to finances—HeiBuddy works with the services you already use.
            </Text>

            {/* Services Row 1 - Scrolls Left */}
            <AutoScrollRow services={servicesRow1} direction="left" />

            {/* Services Row 2 - Scrolls Right */}
            <AutoScrollRow services={servicesRow2} direction="right" />
          </View>
        )}

        {/* Life Moments Section */}
        {activeSection === 'home' && (
          <View style={styles.momentsSection}>
            <Text style={styles.momentsTitleDark}>Life happens in moments.</Text>
            <Text style={styles.momentsTitleOrange}>HeiBuddy is there for all of them.</Text>
            <Text style={styles.momentsSubtitle}>
              Not features. Not categories. Just the moments that matter—handled before you even ask.
            </Text>

            <View style={styles.momentsCardsContainer}>
              {/* Tonight Card */}
              <View style={styles.momentCard}>
                <View style={styles.momentIconContainer}>
                  <Text style={styles.momentIcon}>🌙</Text>
                </View>
                <Text style={styles.momentCardTitle}>Tonight</Text>
                <Text style={styles.momentCardDescription}>
                  Dinner, rides, payments, and plans—all handled before you finish your drink.
                </Text>
                <View style={styles.momentBullets}>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Book dinner for two at 8"</Text>
                  </Text>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Get me a cab to the restaurant"</Text>
                  </Text>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Split the bill with Sara"</Text>
                  </Text>
                </View>
              </View>

              {/* Daily Life Card */}
              <View style={styles.momentCard}>
                <View style={[styles.momentIconContainer, styles.momentIconSun]}>
                  <Text style={styles.momentIcon}>☀️</Text>
                </View>
                <Text style={styles.momentCardTitle}>Daily Life</Text>
                <Text style={styles.momentCardDescription}>
                  Your commute, groceries, subscriptions—managed automatically, every day.
                </Text>
                <View style={styles.momentBullets}>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Order my usual coffee"</Text>
                  </Text>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Renew my gym membership"</Text>
                  </Text>
                  <Text style={styles.momentBullet}>
                    <Text style={styles.bulletDot}>•  </Text>
                    <Text style={styles.bulletText}>"Schedule tomorrow's commute"</Text>
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Services Connect Section */}
        {activeSection === 'home' && (
          <View style={styles.servicesConnectSection}>
            <Text style={styles.servicesConnectTitle}>
              Services that <Text style={styles.servicesConnectTitleHighlight}>Connect themselves</Text>
            </Text>
            <Text style={styles.servicesConnectSubtitle}>
              Watch HeiBuddy assemble your entire journey—automatically linking every service you need.
            </Text>

            {/* Service Flow - Top Row */}
            <View style={styles.serviceFlowContainer}>
              <View style={styles.serviceFlowRow}>
                <View style={styles.serviceFlowItem}>
                  <View style={styles.serviceFlowIconContainer}>
                    <Text style={styles.serviceFlowIcon}>✈️</Text>
                  </View>
                  <Text style={styles.serviceFlowLabel}>Flight booked</Text>
                </View>

                <Text style={styles.serviceFlowArrow}>→</Text>

                <View style={styles.serviceFlowItem}>
                  <View style={styles.serviceFlowIconContainer}>
                    <Text style={styles.serviceFlowIcon}>🏨</Text>
                  </View>
                  <Text style={styles.serviceFlowLabel}>Hotel reserved</Text>
                </View>

                <Text style={styles.serviceFlowArrow}>→</Text>

                <View style={styles.serviceFlowItem}>
                  <View style={styles.serviceFlowIconContainer}>
                    <Text style={styles.serviceFlowIcon}>🚕</Text>
                  </View>
                  <Text style={styles.serviceFlowLabel}>Airport cab</Text>
                </View>

                <Text style={styles.serviceFlowArrow}>→</Text>

                <View style={styles.serviceFlowItem}>
                  <View style={styles.serviceFlowIconContainer}>
                    <Text style={styles.serviceFlowIcon}>🛡️</Text>
                  </View>
                  <Text style={styles.serviceFlowLabel}>Travel insurance</Text>
                </View>

                <Text style={styles.serviceFlowArrow}>→</Text>
              </View>

              {/* Smart Reminders - Centered Below */}
              <View style={styles.serviceFlowCenterItem}>
                <View style={styles.serviceFlowIconContainer}>
                  <Text style={styles.serviceFlowIcon}>🔔</Text>
                </View>
                <Text style={styles.serviceFlowLabel}>Smart reminders</Text>
              </View>
            </View>

            {/* Status Indicator */}
            <View style={styles.statusIndicator}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>HeiBuddy is assembling your journey</Text>
            </View>
          </View>
        )}

        {/* Voice-First Experience Section */}
        {activeSection === 'home' && (
          <View
            style={styles.voiceFirstSection}
            onLayout={(event) => {
              voiceFirstSectionY.current = event.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.voiceFirstLabel}>VOICE-FIRST EXPERIENCE</Text>
            <View style={styles.voiceFirstTitleContainer}>
              <Text style={styles.voiceFirstTitleDark}>Just say it.</Text>
              <Text style={styles.voiceFirstTitleOrange}>HeiBuddy handles the rest.</Text>
            </View>
            <Text style={styles.voiceFirstSubtitle}>
              No menus. No buttons. Just speak naturally and watch as your AI companion takes care of everything.
            </Text>

            {/* Large Orange Sphere */}
            <View style={styles.voiceFirstSphereContainer}>
              <LinearGradient
                colors={['#FFD280', '#F5A623', '#E8912D']}
                start={{ x: 0.3, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={styles.voiceFirstSphere}
              />
              <View style={styles.voiceFirstSphereHighlight} />
            </View>

            {/* Command Example Card */}
            <View style={styles.commandExampleCard}>
              <View style={styles.commandDot} />
              <Text style={styles.commandText}>{commandExamples[currentCommandIndex]}</Text>
            </View>
          </View>
        )}

        {/* Testimonials Section */}
        {activeSection === 'home' && (
          <View style={styles.testimonialsSection}>
            <Text style={styles.testimonialsBadge}>MAGICAL MOMENTS</Text>
            <Text style={styles.testimonialsTitle}>
              Stories from people who{'\n'}let <Text style={styles.testimonialsTitleHighlight}>HeiBuddy take the wheel</Text>
            </Text>
            <Text style={styles.testimonialsSubtitle}>
              Real experiences from real users who discovered what it feels like when AI truly understands them.
            </Text>
            <View style={styles.testimonialsGrid}>
              {testimonials.map((testimonial, index) => (
                <TestimonialCard
                  key={index}
                  category={testimonial.category}
                  quote={testimonial.quote}
                  name={testimonial.name}
                  role={testimonial.role}
                  initials={testimonial.initials}
                />
              ))}
            </View>
          </View>
        )}

        {/* Download App Section */}
        {activeSection === 'home' && (
          <View style={styles.downloadSection}>
            <Text style={styles.downloadBadge}>AVAILABLE NOW</Text>
            <Text style={styles.downloadTitle}>HeiBuddy in your pocket.</Text>
            <Text style={styles.downloadTitleHighlight}>Always ready.</Text>
            <Text style={styles.downloadSubtitle}>
              Download the app and carry your AI companion everywhere.{'\n'}
              Voice-first, lightning-fast, and always learning what you need{'\n'}
              before you ask.
            </Text>

            {/* App Store Buttons */}
            <View style={styles.appButtonsContainer}>
              <TouchableOpacity style={styles.appStoreButton}>
                <Text style={styles.appleIcon}>🍎</Text>
                <View style={styles.appButtonTextContainer}>
                  <Text style={styles.appButtonLabel}>Download on the</Text>
                  <Text style={styles.appButtonTitle}>App Store</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.playStoreButton}>
                <Text style={styles.playIcon}>▶</Text>
                <View style={styles.appButtonTextContainer}>
                  <Text style={styles.appButtonLabelDark}>Get it on</Text>
                  <Text style={styles.appButtonTitleDark}>Google Play</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>4.9</Text>
                <Text style={styles.statStars}>★★★★★</Text>
                <Text style={styles.statLabel}>App Store</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>10M+</Text>
                <Text style={styles.statLabel}>Downloads</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>150+</Text>
                <Text style={styles.statLabel}>Countries</Text>
              </View>
            </View>
          </View>
        )}

        {/* FAQ Section */}
        {activeSection === 'home' && (
          <View style={styles.faqSection}>
            <Text style={styles.faqBadge}>QUESTIONS & ANSWERS</Text>
            <Text style={styles.faqTitle}>Everything you need to know</Text>
            <Text style={styles.faqSubtitle}>
              Got questions? We've got answers. If you can't find what you're looking for, just ask HeiBuddy.
            </Text>
            <View style={styles.faqList}>
              {faqItems.map((item, index) => (
                <FAQItem
                  key={index}
                  question={item.question}
                  answer={item.answer}
                  isExpanded={expandedFAQ === index}
                  onToggle={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                />
              ))}
            </View>
          </View>
        )}

        {/* Live Activity Stats Section */}
        {activeSection === 'home' && (
          <View style={styles.liveActivitySection}>
            <View style={styles.liveActivityHeader}>
              <View style={styles.liveActivityDot} />
              <Text style={styles.liveActivityText}>Live activity across the world</Text>
            </View>
            <View style={styles.liveStatsContainer}>
              <View style={styles.liveStatItem}>
                <Text style={styles.liveStatValue}>10M+</Text>
                <Text style={styles.liveStatTitle}>Tasks Completed</Text>
                <Text style={styles.liveStatSubtitle}>And counting</Text>
              </View>
              <View style={styles.liveStatItem}>
                <Text style={styles.liveStatValue}>150+</Text>
                <Text style={styles.liveStatTitle}>Services Connected</Text>
                <Text style={styles.liveStatSubtitle}>Across categories</Text>
              </View>
              <View style={styles.liveStatItem}>
                <Text style={styles.liveStatValue}>98%</Text>
                <Text style={styles.liveStatTitle}>User Satisfaction</Text>
                <Text style={styles.liveStatSubtitle}>5-star ratings</Text>
              </View>
              <View style={styles.liveStatItem}>
                <Text style={styles.liveStatValue}>24/7</Text>
                <Text style={styles.liveStatTitle}>Always Available</Text>
                <Text style={styles.liveStatSubtitle}>Never sleeps</Text>
              </View>
            </View>
          </View>
        )}

        {/* Ready to Meet CTA Section */}
        {activeSection === 'home' && (
          <View style={styles.readyToMeetSection}>
            {/* Orange Sphere */}
            <View style={styles.readyToMeetSphereContainer}>
              <LinearGradient
                colors={['#FFD280', '#F5A623', '#E8912D']}
                start={{ x: 0.3, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={styles.readyToMeetSphere}
              />
              <View style={styles.readyToMeetSphereHighlight} />
            </View>

            <Text style={styles.readyToMeetTitle}>Ready to meet your AI buddy?</Text>
            <Text style={styles.readyToMeetSubtitle}>
              Join millions who've already made their lives simpler with{'\n'}HeiBuddy.
            </Text>

            <TouchableOpacity
              style={styles.getStartedButton}
              onPress={handleStartTalking}
            >
              <Text style={styles.getStartedButtonText}>Get Started Free</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Hero Section - About Us */}
        {activeSection === 'about' && (
          <View style={styles.heroSection}>
            {/* Orange Gradient Sphere */}
            <View style={styles.sphereContainerSmall}>
              <LinearGradient
                colors={['#FFD280', '#F5A623', '#E8912D']}
                start={{ x: 0.3, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={styles.sphere}
              />
              <View style={styles.sphereHighlightSmall} />
            </View>

            {/* Main Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.titleDark}>More than AI.</Text>
              <Text style={styles.titleOrange}>A companion for life.</Text>
            </View>

            {/* Description */}
            <Text style={styles.description}>
              HeiBuddyAI was created to simplify the modern world — to listen,
              understand, and act so humans can live better, calmer, and freer lives.
            </Text>

            {/* Get Started Button */}
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleStartTalking}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </TouchableOpacity>

            {/* Our Origin Section */}
            <View style={styles.originSection}>
              <Text style={styles.originLabel}>OUR ORIGIN</Text>
              <View style={styles.originTitleContainer}>
                <Text style={styles.originTitleDark}>Born from chaos.</Text>
                <Text style={styles.originTitleBlue}>Built for calm.</Text>
              </View>

              <View style={styles.originCard}>
                <Text style={styles.originCardText}>
                  The modern world is fragmented. Endless apps, scattered services, constant notifications — all demanding your attention, yet none truly understanding your needs.
                </Text>
                <Text style={styles.originCardText}>
                  We live in a paradox: more connected than ever, yet more overwhelmed. More tools than ever, yet less time.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Hero Section - Contact Us */}
        {activeSection === 'contact' && !showInputView && (
          <View style={styles.heroSection}>
            {/* Orange Gradient Sphere */}
            <View style={styles.sphereContainerSmall}>
              <LinearGradient
                colors={['#FFD280', '#F5A623', '#E8912D']}
                start={{ x: 0.3, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={styles.sphere}
              />
              <View style={styles.sphereHighlightSmall} />
            </View>

            {/* Tap to speak */}
            <View style={styles.tapToSpeakContainer}>
              <MaterialIcons name="mic" size={16} color={Colors.textMuted} />
              <Text style={styles.tapToSpeak}>Tap to speak</Text>
            </View>

            {/* Main Title */}
            <Text style={styles.contactTitle}>Let's talk.</Text>

            {/* Subtitle */}
            <Text style={styles.contactSubtitle}>
              Whether you have a question, an idea, or need help —{'\n'}
              HeiBuddyAI is here to listen.
            </Text>

            {/* What brings you here */}
            <Text style={styles.sectionTitle}>What brings you here?</Text>

            {/* Option Cards */}
            <View style={styles.optionsGrid}>
              <OptionCard
                icon="question"
                text="I have a question"
                onPress={handleOptionPress}
              />
              <OptionCard
                icon="help"
                text="I need help"
                onPress={handleOptionPress}
              />
              <OptionCard
                icon="work"
                text="I want to work with you"
                onPress={handleOptionPress}
              />
              <OptionCard
                icon="curious"
                text="I'm just curious"
                onPress={handleOptionPress}
              />
            </View>

            {/* Or reach us through other channels */}
            <Text style={styles.otherChannelsText}>Or reach us through other channels</Text>

            {/* Contact Info Cards */}
            <View style={styles.contactInfoContainer}>
              <ContactInfoCard
                icon="email"
                title="Email"
                value="hello@heibuddy.ai"
              />
              <ContactInfoCard
                icon="location"
                title="Location"
                value="San Francisco, CA"
              />
              <ContactInfoCard
                icon="business"
                title="Business"
                value="partnerships@heibuddy.ai"
              />
            </View>
          </View>
        )}

        {/* Input View - Contact Us */}
        {activeSection === 'contact' && showInputView && (
          <View style={styles.inputViewContainer}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backArrow}>←</Text>
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            {/* Input Card */}
            <View style={styles.inputCard}>
              <TextInput
                style={styles.textInput}
                placeholder="Tell HeiBuddy what's on your mind..."
                placeholderTextColor="#999999"
                multiline
                value={inputText}
                onChangeText={setInputText}
                textAlignVertical="top"
              />
              <View style={styles.inputFooter}>
                {/* <Text style={styles.pressEnterText}>Press Enter to continue</Text> */}
                <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                  <Text style={styles.submitArrow}>→</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  heroSection: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.horizontalPadding,
    paddingTop: 60,
    position: 'relative',
  },
  actionCard: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 10,
  },
  actionCardLeft: {
    left: 8,
  },
  actionCardRight: {
    right: 8,
  },
  checkIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  actionCardText: {
    fontSize: 13,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  actionCardIcon: {
    fontSize: 16,
  },
  sphereContainer: {
    width: 180,
    height: 180,
    marginTop: 60,
    marginBottom: 24,
    position: 'relative',
  },
  sphere: {
    width: '100%',
    height: '100%',
    borderRadius: 90,
  },
  sphereHighlight: {
    position: 'absolute',
    top: 20,
    left: 30,
    width: 60,
    height: 40,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ rotate: '-30deg' }],
  },
  tapToSpeakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  tapToSpeak: {
    fontSize: 14,
    color: '#888888',
    fontWeight: '500',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  titleOrange: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F5A623',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  titleDark: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  ctaContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5A623',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  secondaryButtonText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: '600',
  },
  // About Us section styles
  sphereContainerSmall: {
    width: 160,
    height: 160,
    marginTop: 20,
    marginBottom: 48,
    position: 'relative',
  },
  sphereHighlightSmall: {
    position: 'absolute',
    top: 18,
    left: 26,
    width: 50,
    height: 35,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ rotate: '-30deg' }],
  },
  description: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 16,
    marginBottom: 40,
  },
  // Our Origin section styles
  originSection: {
    marginTop: 60,
    alignItems: 'center',
    width: '100%',
  },
  originLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    letterSpacing: 2,
    marginBottom: 16,
  },
  originTitleContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  originTitleDark: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  originTitleBlue: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
  },
  originCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  originCardText: {
    fontSize: 18,
    color: '#4A5568',
    lineHeight: 30,
    marginBottom: 20,
  },
  // Contact Us section styles
  contactTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  contactSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 15,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  optionsGrid: {
    flexDirection: 'column',
    gap: 16,
    width: '100%',
    paddingHorizontal: 20,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E8ECFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  optionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8ECFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionIconHelp: {
    backgroundColor: '#E8F4FF',
  },
  optionIconWork: {
    backgroundColor: '#E8F4FF',
  },
  optionIconCurious: {
    backgroundColor: '#FFE8E8',
  },
  optionIconText: {
    fontSize: 20,
    color: Colors.primary,
    fontWeight: '600',
  },
  optionText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
    textAlign: 'left',
    flex: 1,
  },
  otherChannelsText: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 24,
  },
  contactInfoContainer: {
    width: '100%',
    gap: 16,
    paddingHorizontal: 20,
  },
  contactInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  contactInfoIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#E8ECFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  contactInfoIcon: {
    fontSize: 24,
  },
  contactInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  contactInfoValue: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  // Input View styles
  inputViewContainer: {
    flex: 1,
    paddingHorizontal: Spacing.horizontalPadding,
    paddingTop: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  backArrow: {
    fontSize: 20,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  backText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    minHeight: 300,
    borderWidth: 2,
    borderColor: '#D0D8FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    color: '#1A1A1A',
    minHeight: 200,
    padding: 0,
  },
  inputFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 16,
  },
  submitButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F5A623',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitArrow: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Integrations section styles
  integrationsSection: {
    paddingTop: 60,
    paddingBottom: 40,
    backgroundColor: '#F5F7FF',
  },
  integrationsBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  integrationsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  integrationsTitleHighlight: {
    color: '#F5A623',
  },
  integrationsSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 30,
    marginBottom: 32,
  },
  autoScrollContainer: {
    overflow: 'hidden',
    marginBottom: 16,
  },
  autoScrollContent: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: '#E8ECFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  serviceCategory: {
    fontSize: 11,
    color: '#888888',
    fontWeight: '500',
  },
  // Life Moments section styles
  momentsSection: {
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#EEF1FA',
  },
  momentsTitleDark: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  momentsTitleOrange: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F5A623',
    textAlign: 'center',
    marginBottom: 16,
  },
  momentsSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  momentsCardsContainer: {
    flexDirection: 'column',
    gap: 16,
  },
  momentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  momentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF8E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  momentIconSun: {
    backgroundColor: '#FFF8E8',
  },
  momentIcon: {
    fontSize: 24,
  },
  momentCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  momentCardDescription: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  momentBullets: {
    gap: 8,
  },
  momentBullet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletDot: {
    color: '#F5A623',
    fontSize: 13,
  },
  bulletText: {
    fontSize: 12,
    color: '#888888',
    fontStyle: 'italic',
  },
  // Services Connect section styles
  servicesConnectSection: {
    paddingTop: 50,
    paddingBottom: 50,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#EEF1FA',
    alignItems: 'center',
  },
  servicesConnectTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  servicesConnectTitleHighlight: {
    color: '#F5A623',
    fontStyle: 'italic',
  },
  servicesConnectSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  serviceFlowContainer: {
    alignItems: 'center',
    width: '100%',
  },
  serviceFlowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  serviceFlowItem: {
    alignItems: 'center',
    minWidth: 70,
  },
  serviceFlowCenterItem: {
    alignItems: 'center',
    marginTop: 8,
  },
  serviceFlowIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFF8E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F5E6C8',
  },
  serviceFlowIcon: {
    fontSize: 24,
  },
  serviceFlowLabel: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
  },
  serviceFlowArrow: {
    fontSize: 18,
    color: '#CCCCCC',
    marginHorizontal: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  statusText: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  // Voice-First Experience section styles
  voiceFirstSection: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#F5F7FF',
    alignItems: 'center',
  },
  voiceFirstLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    letterSpacing: 2,
    marginBottom: 16,
  },
  voiceFirstTitleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  voiceFirstTitleDark: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  voiceFirstTitleOrange: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F5A623',
    textAlign: 'center',
  },
  voiceFirstSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  voiceFirstSphereContainer: {
    width: 220,
    height: 220,
    marginBottom: 40,
    position: 'relative',
  },
  voiceFirstSphere: {
    width: '100%',
    height: '100%',
    borderRadius: 110,
  },
  voiceFirstSphereHighlight: {
    position: 'absolute',
    top: 25,
    left: 40,
    width: 70,
    height: 50,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ rotate: '-30deg' }],
  },
  commandExampleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 30,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  commandDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F5A623',
  },
  commandText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  // Testimonials section styles
  testimonialsSection: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#FDF8F3',
  },
  testimonialsBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 16,
  },
  testimonialsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 8,
  },
  testimonialsTitleHighlight: {
    color: '#F5A623',
  },
  testimonialsSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  testimonialsGrid: {
    gap: 16,
  },
  testimonialCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  testimonialCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    marginBottom: 12,
  },
  testimonialQuote: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 22,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  testimonialAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  testimonialAuthorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  testimonialAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8ECFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  testimonialAvatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  testimonialName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  testimonialRole: {
    fontSize: 12,
    color: '#888888',
  },
  testimonialStars: {
    fontSize: 12,
    color: '#F5A623',
    letterSpacing: 2,
  },
  // Download App section styles
  downloadSection: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#F0F4FF',
    alignItems: 'center',
  },
  downloadBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    letterSpacing: 2,
    marginBottom: 16,
  },
  downloadTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  downloadTitleHighlight: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F5A623',
    textAlign: 'center',
    marginBottom: 16,
  },
  downloadSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  appButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  appStoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  playStoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  appleIcon: {
    fontSize: 24,
  },
  playIcon: {
    fontSize: 20,
    color: '#1A1A1A',
  },
  appButtonTextContainer: {
    alignItems: 'flex-start',
  },
  appButtonLabel: {
    fontSize: 10,
    color: '#AAAAAA',
  },
  appButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  appButtonLabelDark: {
    fontSize: 10,
    color: '#888888',
  },
  appButtonTitleDark: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 40,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  statStars: {
    fontSize: 12,
    color: '#F5A623',
    letterSpacing: 1,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  // FAQ section styles
  faqSection: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#F0F4FF',
  },
  faqBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5A623',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 16,
  },
  faqTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  faqSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  faqList: {
    gap: 12,
  },
  faqItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
    paddingRight: 16,
  },
  faqToggle: {
    fontSize: 16,
    color: '#888888',
    fontWeight: '500',
  },
  faqAnswer: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 22,
    marginTop: 16,
  },
  // Live Activity Stats section styles
  liveActivitySection: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#E8ECF4',
    alignItems: 'center',
  },
  liveActivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 40,
  },
  liveActivityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
  },
  liveActivityText: {
    fontSize: 15,
    color: '#666666',
    fontWeight: '500',
  },
  liveStatsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    gap: 24,
  },
  liveStatItem: {
    alignItems: 'center',
    width: '45%',
    marginBottom: 16,
  },
  liveStatValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#F5A623',
    marginBottom: 8,
  },
  liveStatTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  liveStatSubtitle: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    marginTop: 2,
  },
  // Ready to Meet CTA section styles
  readyToMeetSection: {
    paddingTop: 60,
    paddingBottom: 80,
    paddingHorizontal: Spacing.horizontalPadding,
    backgroundColor: '#F5F7FF',
    alignItems: 'center',
  },
  readyToMeetSphereContainer: {
    width: 80,
    height: 80,
    marginBottom: 32,
    position: 'relative',
  },
  readyToMeetSphere: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  readyToMeetSphereHighlight: {
    position: 'absolute',
    top: 10,
    left: 15,
    width: 25,
    height: 18,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ rotate: '-30deg' }],
  },
  readyToMeetTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 16,
  },
  readyToMeetSubtitle: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  getStartedButton: {
    backgroundColor: '#F5A623',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 28,
  },
  getStartedButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
