import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getAuthState } from '../utils/authStorage';
import Rectangle19382 from '../assets/images/Rectangle 19382.svg';

const { width, height } = Dimensions.get('window');
const PHASE_DURATION_MS = 2000;

type SplashPhase = 1 | 2 | 3;

// All phases: same Rectangle 19382 background (no separate bg/color for phase 3).
const SplashBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <Rectangle19382
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    />
  </View>
);

export default function IndexScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<SplashPhase>(1);
  const [readyToNavigate, setReadyToNavigate] = useState(false);

  const logoScale = useRef(new Animated.Value(0.25)).current;
  const logoTranslateY = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const welcomeTranslateY = useRef(new Animated.Value(40)).current;
  const bgOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Phase 1: Fade in initial small logo
    Animated.timing(logoOpacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const runSequence = async () => {
      // Phase 1 & 2: Logo loads small and zooms/creases continuously for 4 seconds
      const zoomDuration = PHASE_DURATION_MS * 2; // 4 seconds total
      const maxScale = 1.5; // Bigger at full zoom
      Animated.timing(logoScale, {
        toValue: maxScale,
        duration: zoomDuration,
        useNativeDriver: true,
      }).start();

      // Phase 1 - 2 seconds (logo zooms from small)
      await new Promise((r) => setTimeout(r, PHASE_DURATION_MS));
      setPhase(2);

      // Phase 2 - 2 seconds (logo continues zooming to full size)
      await new Promise((r) => setTimeout(r, PHASE_DURATION_MS));

      // Phase 3: Logo moves center→top (smaller), Welcome comes into center
      setPhase(3);
      const logoMoveUp = -height * 0.32;
      const logoScalePhase3 = 0.7; // Smaller when at top
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: logoScalePhase3,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslateY, {
          toValue: logoMoveUp,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(welcomeOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(welcomeTranslateY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
      await new Promise((r) => setTimeout(r, PHASE_DURATION_MS));

      setReadyToNavigate(true);
    };

    runSequence();
  }, []);

  useEffect(() => {
    if (!readyToNavigate) return;

    const checkAuthAndNavigate = async () => {
      const isAuthenticated = await getAuthState();
      Animated.timing(bgOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        if (isAuthenticated) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding');
        }
      });
    };

    checkAuthAndNavigate();
  }, [readyToNavigate, router]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.splashWrap, { opacity: bgOpacity }]}>
        <SplashBackground />

        <View style={styles.content}>
          <Animated.View
            style={[
              styles.logoWrap,
              {
                opacity: logoOpacity,
                transform: [
                  { scale: logoScale },
                  { translateY: logoTranslateY },
                ],
              },
            ]}
          >
            <Image
              source={require('../assets/images/heibuddy-logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text
              style={[
                styles.logoText,
                phase === 3 && styles.logoTextPhase3,
              ]}
            >
              HeiBuddy
            </Text>
          </Animated.View>

          <View style={styles.welcomeWrapper}>
            <Animated.Text
              style={[
                styles.welcomeText,
                {
                  opacity: welcomeOpacity,
                  transform: [{ translateY: welcomeTranslateY }],
                },
              ]}
            >
              Welcome
            </Animated.Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  splashWrap: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 48,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logoImage: {
    width: 80,
    height: 52,
  },
  logoText: {
    fontFamily: 'Gilroy-SemiBoldItalic',
    fontStyle: 'italic',
    fontWeight: '400',
    fontSize: 31,
    lineHeight: 38,
    textAlign: 'center',
    letterSpacing: -0.31,
    color: '#FFFFFF',
  },
  logoTextPhase3: {
    fontSize: 40,
    lineHeight: 49,
    letterSpacing: -0.4,
  },
  welcomeWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  welcomeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontWeight: '400',
    fontSize: 64,
    lineHeight: 78,
    textAlign: 'center',
    letterSpacing: -1.29,
    textTransform: 'capitalize',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});
