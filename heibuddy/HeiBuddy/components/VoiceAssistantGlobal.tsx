import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Animated, Dimensions, TextInput, Keyboard } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { parseIntent, getNavigationRoute } from '../lib/voice-assistant-utils';
import { getLocalFallbackIntent } from '../lib/intent-service';
// TTS removed - no AI audio responses
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export function VoiceAssistantGlobal() {
  const router = useRouter();
  const pathname = usePathname();
  const [voiceText, setVoiceText] = useState<string>('');
  const [isProcessingClick, setIsProcessingClick] = useState(false);
  const [showIcon, setShowIcon] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const previousPathname = useRef(pathname);

  // Hide icon when navigation occurs (pathname changes)
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      // Navigation occurred - hide the icon
      setShowIcon(false);
      setVoiceText('');
      previousPathname.current = pathname;
    }
  }, [pathname]);

  // Hide icon when state returns to idle (command completed)
  useEffect(() => {
    if (state === 'idle' && !isListening && !isConfirming) {
      // Command completed - hide icon after a short delay
      const timer = setTimeout(() => {
        setShowIcon(false);
        setVoiceText('');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [state, isListening, isConfirming]);

  // Restart listening after navigation (ensure voice recognition continues working)
  useEffect(() => {
    // Small delay to ensure navigation is complete
    const timer = setTimeout(() => {
      if (startListening && state === 'idle') {
        if (__DEV__) {
          console.log('🔄 Restarting voice recognition after navigation to:', pathname);
        }
        startListening().catch((err: any) => {
          // Handle "already started" error gracefully
          if (__DEV__) {
            const errorMsg = err?.message || err?.toString() || '';
            if (!errorMsg.includes('already started') && !errorMsg.includes('already running')) {
              console.log('Voice restart after navigation:', errorMsg);
            }
          }
        });
      }
    }, 1500); // Wait for navigation to complete

    return () => clearTimeout(timer);
  }, [pathname, startListening, state]);

  // Text input for emulator testing
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  // Voice assistant hook - works globally
  const {
    state,
    transcript,
    isListening,
    isConfirming,
    confirm,
    deny,
    startListening,
    processCommand,
  } = useVoiceAssistant(
    {
      onWakeWordDetected: () => {
        if (__DEV__) {
          console.log('✅ Wake word "Hey Buddy" detected!');
        }
        // Show icon when wake word is detected
        setShowIcon(true);
      },
      onCommandReceived: (command) => {
        if (__DEV__) {
          console.log('📝 Command received:', command);
        }
      },
      onConfirmed: (transcript) => {
        if (__DEV__) {
          console.log('✅ Command confirmed:', transcript);
        }

        // Use local fallback intent (matches web version flow)
        const fallbackAction = getLocalFallbackIntent(transcript);
        
        if (fallbackAction) {
          if (__DEV__) {
            console.log('Using local fallback:', fallbackAction);
          }
          
          // TTS removed - navigate immediately
          // Navigate if needed (like web version)
          if (fallbackAction.target && (fallbackAction.type === "navigate" || fallbackAction.type === "navigate_and_prefill")) {
            // Hide icon before navigation
            setShowIcon(false);
            setVoiceText('');
            router.push(fallbackAction.target as any);
            // Don't restart listening - wait for wake word "Hey buddy"
          } else {
            // Command completed but no navigation - hide icon after a delay
            setTimeout(() => {
              setShowIcon(false);
              setVoiceText('');
            }, 1000);
          }
        } else {
          // Try parsing intent as fallback
          const intent = parseIntent(transcript);
          const route = getNavigationRoute(intent);
          
          if (route) {
            if (__DEV__) {
              console.log('🧭 Navigating to:', route);
            }
            // Hide icon before navigation
            setShowIcon(false);
            setVoiceText('');
            // TTS removed - navigate immediately
            router.push(route as any);
            // Don't restart listening - wait for wake word "Hey buddy"
          } else {
            // If no route found - hide icon after a delay
            setTimeout(() => {
              setShowIcon(false);
              setVoiceText('');
            }, 1000);
            // If no route found - TTS removed, no error message
            if (__DEV__) {
              console.log("No route found for command");
            }
          }
        }
      },
      onDenied: () => {
        if (__DEV__) {
          console.log('❌ Command denied');
        }
        // Hide icon when command is denied
        setTimeout(() => {
          setShowIcon(false);
          setVoiceText('');
        }, 500);
      },
      onListeningChange: (listening) => {
        if (__DEV__) {
          console.log('🎤 Listening state changed:', listening);
        }
      },
      onTranscriptChange: (text) => {
        if (__DEV__) {
          console.log('📄 Transcript changed:', text);
        }
        // Update voice text in real-time (overrides previous input)
        setVoiceText(text || '');
      },
      onError: (errorMsg) => {
        if (__DEV__) {
          console.error('❌ Voice assistant error:', errorMsg);
        }
      },
    },
    { autoStart: true } // Enable auto-start for wake word detection
  );

  // Ripple animations
  const rippleAnim1 = useRef(new Animated.Value(0)).current;
  const rippleAnim2 = useRef(new Animated.Value(0)).current;
  const rippleAnim3 = useRef(new Animated.Value(0)).current;

  // Pulse animation for listening state
  React.useEffect(() => {
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      // Ripple animations
      const ripple1 = Animated.loop(
        Animated.sequence([
          Animated.timing(rippleAnim1, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim1, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      const ripple2 = Animated.loop(
        Animated.sequence([
          Animated.delay(400),
          Animated.timing(rippleAnim2, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim2, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      const ripple3 = Animated.loop(
        Animated.sequence([
          Animated.delay(800),
          Animated.timing(rippleAnim3, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim3, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

      ripple1.start();
      ripple2.start();
      ripple3.start();

      return () => {
        pulse.stop();
        ripple1.stop();
        ripple2.stop();
        ripple3.stop();
      };
    } else {
      pulseAnim.setValue(1);
      rippleAnim1.setValue(0);
      rippleAnim2.setValue(0);
      rippleAnim3.setValue(0);
    }
  }, [isListening, pulseAnim, rippleAnim1, rippleAnim2, rippleAnim3]);

  const handleMicPress = useCallback(async () => {
    if (isProcessingClick) return;
    setIsProcessingClick(true);

    if (isConfirming && confirm) {
      confirm();
    } else if (isListening) {
      // Already listening
    } else {
      // Start listening
      if (startListening) {
        await startListening();
      }
    }

    setTimeout(() => setIsProcessingClick(false), 500);
  }, [isConfirming, isListening, confirm, startListening, isProcessingClick]);

  const handleMicLongPress = useCallback(() => {
    setShowTextInput(prev => !prev);
    setShowIcon(true);
  }, []);

  const handleSendText = useCallback(() => {
    if (!textInput.trim()) return;
    Keyboard.dismiss();
    setShowIcon(true);
    processCommand(textInput.trim());
    setTextInput('');
  }, [textInput, processCommand]);

  const handleAcceptClick = useCallback(() => {
    if (isProcessingClick) return;
    setIsProcessingClick(true);
    confirm?.();
    setTimeout(() => setIsProcessingClick(false), 500);
  }, [confirm, isProcessingClick]);

  const handleDenyClick = useCallback(() => {
    if (isProcessingClick) return;
    setIsProcessingClick(true);
    deny?.();
    setTimeout(() => setIsProcessingClick(false), 500);
  }, [deny, isProcessingClick]);

  // Hide icon when not listening/confirming and wake word not detected
  // Show icon only when: wake word detected OR actively listening/confirming OR text input open
  const shouldShow = showIcon || isListening || isConfirming || showTextInput;

  if (!shouldShow) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Text input for emulator testing (long-press mic to toggle) */}
      {showTextInput && (
        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.debugTextInput}
            placeholder="Type command..."
            placeholderTextColor="#999"
            value={textInput}
            onChangeText={setTextInput}
            onSubmitEditing={handleSendText}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSendText}>
            <MaterialIcons name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}
      {/* Voice Text Display - Show while listening or confirming */}
      {voiceText && (isListening || isConfirming) && (
        <View style={styles.textContainer}>
          <Text style={styles.voiceText}>{voiceText}</Text>
        </View>
      )}

      {/* Confirmation Buttons */}
      {isConfirming && (
        <View style={styles.confirmButtonsContainer}>
          <TouchableOpacity
            style={[styles.confirmButton, styles.acceptButton]}
            onPress={handleAcceptClick}
            disabled={isProcessingClick}
            activeOpacity={0.7}
          >
            <MaterialIcons name="check" size={20} color="#FFFFFF" />
            <Text style={styles.confirmButtonText}>Yes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.confirmButton, styles.denyButton]}
            onPress={handleDenyClick}
            disabled={isProcessingClick}
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color="#FFFFFF" />
            <Text style={styles.confirmButtonText}>No</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Floating Voice Icon (long-press to toggle text input) */}
      <TouchableOpacity
        style={styles.micButton}
        onPress={handleMicPress}
        onLongPress={handleMicLongPress}
        delayLongPress={600}
        activeOpacity={0.8}
      >
        <Animated.View
          style={[
            styles.micButtonInner,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={isListening ? ['#FF7858', '#FF6B6B', '#4E609C'] : ['#FF7858', '#4E609C']}
            start={{ x: 0.2, y: 0.2 }}
            end={{ x: 0.8, y: 0.8 }}
            style={styles.micGradient}
          >
            <MaterialIcons
              name="mic"
              size={28}
              color="#FFFFFF"
            />
          </LinearGradient>
        </Animated.View>

        {/* Ripple effects when listening */}
        {isListening && (
          <>
            <Animated.View
              style={[
                styles.ripple,
                {
                  transform: [
                    {
                      scale: rippleAnim1.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2],
                      }),
                    },
                  ],
                  opacity: rippleAnim1.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.6, 0.3, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.ripple,
                {
                  transform: [
                    {
                      scale: rippleAnim2.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2],
                      }),
                    },
                  ],
                  opacity: rippleAnim2.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.6, 0.3, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.ripple,
                {
                  transform: [
                    {
                      scale: rippleAnim3.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2],
                      }),
                    },
                  ],
                  opacity: rippleAnim3.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.6, 0.3, 0],
                  }),
                },
              ]}
            />
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 1000,
    alignItems: 'flex-end',
  },
  micButton: {
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  micButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  micGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ripple: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'rgba(255, 120, 88, 0.5)',
  },
  textContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    maxWidth: width * 0.7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  voiceText: {
    fontSize: 14,
    fontFamily: 'Gilroy-Medium',
    color: '#1E1E1E',
    textAlign: 'center',
  },
  confirmButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  denyButton: {
    backgroundColor: '#F44336',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Gilroy-Bold',
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 25,
    paddingLeft: 16,
    paddingRight: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    width: width * 0.75,
  },
  debugTextInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    fontFamily: 'Gilroy-Medium',
    color: '#1E1E1E',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF7858',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
