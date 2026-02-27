import { useLocalSearchParams, useRouter } from 'expo-router';
import UserInfoBg from '../assets/images/userinfobg.svg';
import Avatar8Svg from '../assets/images/3d_avatar_8.svg';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveAuthState } from '../utils/authStorage';
import { saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = 245;
const CARD_WIDTH_SELECTED = 275;
const CARD_GAP = 12;
const SCROLL_PADDING = (width - CARD_WIDTH_SELECTED) / 2;

const AVATARS = {
  maya: require('../assets/images/3d_avatar_22.png'),
  priya: Avatar8Svg,
  ananya: require('../assets/images/User-Icon.png'),
};

const REVIEW_CARDS = [
  {
    id: '1',
    name: 'Maya',
    description: 'Calm & soothing, great for relaxed interactions',
    tags: ['Hindi-English', 'Bilingual'],
    avatar: AVATARS.maya,
    accentColor: '#36CFC9',
  },
  {
    id: '2',
    name: 'Priya',
    description: 'Warm & friendly, perfect for everyday conversations',
    tags: ['Tamil-English', 'Bilingual'],
    avatar: AVATARS.priya,
    accentColor: '#5B6DF7',
  },
  {
    id: '3',
    name: 'Ananya',
    description: 'Clear & professional, ideal for formal use',
    tags: ['Hindi', 'English'],
    avatar: AVATARS.ananya,
    accentColor: '#B366FF',
  },
];

export default function AIVoiceReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [selectedTab, setSelectedTab] = useState<'TONE' | 'VOICE'>('VOICE');
  const [selectedCardId, setSelectedCardId] = useState('2');
  const scrollRef = useRef<ScrollView>(null);

  const scrollToCard = (cardId: string) => {
    const index = REVIEW_CARDS.findIndex((c) => c.id === cardId);
    if (index < 0) return;
    let scrollX = SCROLL_PADDING;
    for (let i = 0; i < index; i++) {
      const w = REVIEW_CARDS[i].id === selectedCardId ? CARD_WIDTH_SELECTED : CARD_WIDTH;
      scrollX += w + CARD_GAP;
    }
    scrollRef.current?.scrollTo({ x: scrollX, animated: true });
  };

  useEffect(() => {
    scrollToCard(selectedCardId);
  }, [selectedCardId]);

  const handleContinue = async () => {
    if (phoneNumber) {
      await saveUserProfile(phoneNumber, { completedOnboarding: true });
    }
    await saveAuthState(true);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.backgroundImage}>
          <UserInfoBg width={width} height={height} preserveAspectRatio="xMidYMid slice" />
        </View>

        <View style={styles.contentWrapper}>
          <View style={styles.topSection}>
            <View style={styles.pillRow}>
              <TouchableOpacity
                style={[styles.pill, selectedTab === 'TONE' && styles.pillActive]}
                onPress={() => setSelectedTab('TONE')}
              >
                <Text style={styles.pillText}>TONE</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.pill, selectedTab === 'VOICE' && styles.pillMint]}
                onPress={() => setSelectedTab('VOICE')}
              >
                <Text style={styles.pillText}>VOICE</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.titleSection}>
              <Text style={styles.title}>Choose AI Voice & Tone</Text>
              <Text style={styles.subtitle}>Select the tone that matches your preference</Text>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.cardsScroll, { paddingHorizontal: SCROLL_PADDING }]}
            style={styles.cardsContainer}
            contentOffset={{ x: SCROLL_PADDING + CARD_WIDTH + CARD_GAP, y: 0 }}
            snapToInterval={CARD_WIDTH_SELECTED + CARD_GAP}
            snapToAlignment="center"
            decelerationRate="fast"
          >
            {REVIEW_CARDS.map((card) => {
              const isSelected = selectedCardId === card.id;
              return (
              <TouchableOpacity
                key={card.id}
                style={[
                  styles.reviewCard,
                  isSelected && styles.reviewCardSelected,
                  isSelected && { borderColor: card.accentColor },
                ]}
                onPress={() => setSelectedCardId(card.id)}
                activeOpacity={0.9}
              >
                <View style={styles.cardTags}>
                  {card.tags.map((tag) => (
                    <View key={tag} style={[styles.tag, isSelected && { backgroundColor: `${card.accentColor}22` }]}>
                      <Text style={[styles.tagText, isSelected && { color: card.accentColor }]}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.avatarRow}>
                  {card.id === '2' ? (
                    <View style={styles.avatar}>
                      <Avatar8Svg width={48} height={48} />
                    </View>
                  ) : (
                    <Image
                      source={card.avatar as number}
                      style={styles.avatar}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.avatarInfo}>
                    <Text style={[styles.avatarName, { color: card.accentColor }]}>{card.name}</Text>
                    <Text style={styles.avatarDesc} numberOfLines={2}>
                      {card.description}
                    </Text>
                  </View>
                </View>

                <View style={styles.waveformContainer}>
                  <Image
                    source={require('../assets/images/AIWave.png')}
                    style={{
                      width: selectedCardId === card.id ? 239 : 209,
                      height: 62,
                    }}
                    resizeMode="contain"
                  />
                </View>

                <View style={[styles.previewRow, isSelected && { backgroundColor: `${card.accentColor}22` }]}>
                  <View style={[styles.playButtonCircle, isSelected && { borderColor: card.accentColor }]}>
                    <View style={[styles.playTriangle, isSelected && { borderLeftColor: card.accentColor }]} />
                  </View>
                  <View style={styles.previewTextWrapper}>
                    <Text style={styles.previewText}>Preview</Text>
                  </View>
                </View>
              </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.buttonSection}>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.85}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    borderRadius: 48,
    overflow: 'hidden',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  contentWrapper: {
    flex: 1,
    zIndex: 1,
  },
  topSection: {
    paddingHorizontal: 24,
    paddingTop: 64,
    gap: 12,
    alignItems: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  pill: {
    width: 100,
    height: 38,
    borderRadius: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pillActive: {
    backgroundColor: '#5B6DF7',
  },
  pillMint: {
    backgroundColor: '#7EE7C8',
  },
  pillText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  titleSection: {
    width: 345,
    alignItems: 'center',
    gap: 16,
  },
  title: {
    width: 290,
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 48,
    lineHeight: 59,
    textAlign: 'center',
    letterSpacing: -0.914286,
    color: '#000000',
  },
  subtitle: {
    width: 345,
    fontFamily: 'Inter',
    fontSize: 14,
    lineHeight: 17,
    textAlign: 'center',
    letterSpacing: -0.4,
    textTransform: 'lowercase',
    color: '#1E1E1E',
  },
  cardsContainer: {
    flex: 1,
    marginTop: 20,
  },
  cardsScroll: {
    gap: 12,
    paddingBottom: 20,
  },
  reviewCard: {
    width: 245,
    minWidth: 200,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 16,
    padding: 18,
    gap: 14,
  },
  reviewCardSelected: {
    width: 275,
    minWidth: 240,
    borderWidth: 2,
  },
  cardTags: {
    flexDirection: 'row',
    gap: 10,
  },
  tag: {
    backgroundColor: '#DFFAF7',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  tagText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 11,
    lineHeight: 15,
    color: '#000000',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
  },
  avatarInfo: {
    flex: 1,
    gap: 4,
  },
  avatarName: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 15,
    lineHeight: 21,
  },
  avatarDesc: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 11,
    lineHeight: 15,
    color: '#B3B3B3',
  },
  waveformContainer: {
    height: 62,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 8,
    gap: 12,
    backgroundColor: '#DFFAF7',
    borderRadius: 35,
    height: 38,
  },
  previewTextWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: '#36CFC9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playTriangle: {
    width: 0,
    height: 0,
    marginLeft: 2,
    borderLeftWidth: 10,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#36CFC9',
  },
  previewText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: '#000000',
  },
  buttonSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  continueButton: {
    width: 345,
    height: 56,
    alignSelf: 'center',
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 4,
  },
  continueButtonText: {
    fontFamily: 'Inter',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: '#F8F6F2',
    textAlign: 'center',
  },
});
