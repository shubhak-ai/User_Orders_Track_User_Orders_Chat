import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { VoiceAssistantState, ParsedIntent, VoiceAssistantCallbacks } from '../lib/voice-assistant-types';

// Try to import Voice, but handle if package is not installed
let Voice: any = null;
let SpeechResultsEvent: any = null;
let SpeechErrorEvent: any = null;
let voiceModuleLoaded = false;

// Function to load Voice module dynamically (similar to cognitoService pattern)
const loadVoiceModule = (): boolean => {
  // If already loaded, return true
  if (voiceModuleLoaded) {
    return Voice !== null;
  }
  
  voiceModuleLoaded = true;

  // Check if we're in Expo Go (native modules won't work)
  const isExpoGo = Constants.executionEnvironment === 'storeClient';
  if (isExpoGo) {
    if (__DEV__) {
      console.warn('⚠️ Voice recognition not available in Expo Go. Create a development build: npx expo run:ios');
    }
    Voice = null;
    return false;
  }

  try {
    // Use a more defensive require that catches native module errors
    let voiceModule: any = null;
    
    // Try to require the module - this may throw if native module doesn't exist
    try {
      // @ts-ignore - This module may not be installed or available
      voiceModule = require('@react-native-voice/voice');
    } catch (requireError: any) {
      // Catch the "native module doesn't exist" error
      if (__DEV__) {
        const errorMsg = requireError?.message || requireError?.toString() || '';
        if (errorMsg.includes('native module') || errorMsg.includes('doesn\'t exist') || errorMsg.includes('Invariant Violation')) {
          console.warn('⚠️ Voice native module not available. This requires a development build.');
          console.warn('⚠️ Run: npx expo run:ios (or npx expo run:android) to create a development build.');
        } else {
          console.warn('⚠️ Failed to require voice module:', errorMsg);
        }
      }
      Voice = null;
      return false;
    }
    
    // If require succeeded but module is null/undefined
    if (!voiceModule) {
      if (__DEV__) {
        console.warn('⚠️ Voice module required but is null/undefined');
      }
      Voice = null;
      return false;
    }
    
    if (__DEV__) {
      console.log('🔍 Loading voice module on', Platform.OS, 'Module structure:', {
        hasDefault: !!voiceModule?.default,
        hasStart: typeof voiceModule?.start === 'function',
        hasOnSpeechStart: typeof voiceModule?.onSpeechStart !== 'undefined',
        keys: voiceModule ? Object.keys(voiceModule).slice(0, 10) : []
      });
    }
    
    if (voiceModule) {
      // Handle different module structures
      if (voiceModule.default) {
        Voice = voiceModule.default;
      } else if (typeof voiceModule === 'object' && voiceModule !== null) {
        // Check if it's the Voice object directly
        if (typeof voiceModule.start === 'function' || typeof voiceModule.onSpeechStart !== 'undefined') {
          Voice = voiceModule;
        } else {
          // Try to find Voice in the module
          Voice = voiceModule.Voice || voiceModule;
        }
      } else {
        Voice = voiceModule;
      }
      SpeechResultsEvent = voiceModule.SpeechResultsEvent;
      SpeechErrorEvent = voiceModule.SpeechErrorEvent;
      
      // Verify Voice has required methods
      if (Voice && (typeof Voice !== 'object' || (typeof Voice.start !== 'function' && typeof Voice.onSpeechStart === 'undefined'))) {
        if (__DEV__) {
          console.warn('⚠️ Voice module loaded but API not available. Voice structure:', {
            type: typeof Voice,
            keys: Voice ? Object.keys(Voice).slice(0, 10) : [],
            hasStart: typeof Voice?.start === 'function',
            hasOnSpeechStart: typeof Voice?.onSpeechStart !== 'undefined',
            platform: Platform.OS
          });
        }
        Voice = null;
        return false;
      }
      
      if (__DEV__) {
        console.log('✅ Voice module loaded successfully on', Platform.OS, {
          hasStart: typeof Voice?.start === 'function',
          hasOnSpeechStart: typeof Voice?.onSpeechStart !== 'undefined'
        });
      }
      return true;
    }
  } catch (error: any) {
    // Log detailed error information
    const errorMessage = error?.message || error?.toString() || '';
    const isNativeModuleError = 
      errorMessage.includes('native module') || 
      errorMessage.includes('doesn\'t exist') || 
      errorMessage.includes('Invariant Violation') ||
      error?.name === 'InvariantViolation';
    
    if (__DEV__) {
      if (isNativeModuleError) {
        console.warn('⚠️ Voice native module not available. This requires a development build.');
        console.warn('⚠️ Run: npx expo run:ios (or npx expo run:android) to create a development build.');
        console.warn('⚠️ Voice features will be disabled until you create a development build.');
      } else {
        console.warn('❌ @react-native-voice/voice not available:', {
          message: errorMessage,
          error: error?.toString(),
          stack: error?.stack,
          platform: Platform.OS,
          errorName: error?.name
        });
      }
    }
    Voice = null;
    return false;
  }
  
  return false;
};

// Helper function to get Voice (loads module if needed)
const getVoice = (): any => {
  if (!voiceModuleLoaded) {
    loadVoiceModule();
  }
  return Voice;
};
import {
  containsWakeWord,
  containsStopCommand,
  isConfirmation,
  isDenial,
  extractCommandAfterWakeWord,
  parseIntent,
  cleanTranscript,
  formatConfirmationText,
} from '../lib/voice-assistant-utils';
import {
  VoiceAIWebSocket,
  CommandResultMessage,
  ConfirmedMessage,
} from '../lib/voice-ai-ws';
// TTS removed - no AI audio responses

// Safe wrapper for Voice.start() that prevents crashes
const safeVoiceStart = async (): Promise<boolean> => {
  // Early return if on iOS and module failed to load
  if (Platform.OS === 'ios' && !voiceModuleLoaded) {
    const loaded = loadVoiceModule();
    if (!loaded) {
      if (__DEV__) {
        console.warn('⚠️ Voice module not available on iOS - skipping voice.start()');
      }
      return false;
    }
  }
  
  const voice = getVoice();
  if (!voice || typeof voice.start !== 'function') {
    if (__DEV__) {
      console.warn('⚠️ Voice not available or start() not a function:', {
        hasVoice: !!voice,
        hasStart: typeof voice?.start === 'function',
        platform: Platform.OS
      });
    }
    return false;
  }
  
  try {
    // iOS doesn't require language parameter, Android does
    if (Platform.OS === 'ios') {
      if (__DEV__) {
        console.log('🎤 Calling voice.start() on iOS (no language parameter)');
      }
      await voice.start();
    } else {
      if (__DEV__) {
        console.log('🎤 Calling voice.start("en-US") on Android');
      }
      await voice.start('en-US');
    }
    return true;
  } catch (err: any) {
    // Log full error details for debugging
    const errorMessage = err?.message || err?.toString() || 'Unknown error';
    if (__DEV__) {
      console.error('❌ Voice.start() failed:', {
        message: errorMessage,
        error: err?.toString(),
        stack: err?.stack,
        platform: Platform.OS,
        errorName: err?.name,
        fullError: err
      });
      
      // Check if error message contains "android" - this might indicate a platform mismatch
      if (errorMessage.toLowerCase().includes('android')) {
        console.error('🚨 ERROR: Voice module may be trying to use Android code on iOS!');
        console.error('This could indicate a native module linking issue or platform mismatch.');
      }
    }
    return false;
  }
};

export function useVoiceAssistant(
  callbacks: VoiceAssistantCallbacks = {},
  options: { autoStart?: boolean } = { autoStart: false }
) {
  const [state, setState] = useState<VoiceAssistantState>('idle');
  const [currentIntent, setCurrentIntent] = useState<ParsedIntent | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  const stateRef = useRef(state);
  const currentIntentRef = useRef(currentIntent);
  
  // Debounce timer for processing speech results (wait for user to finish speaking)
  const speechResultTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSpeechResultRef = useRef<string | null>(null);
  
  // Update refs when state changes
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  
  useEffect(() => {
    currentIntentRef.current = currentIntent;
  }, [currentIntent]);

  // Store callbacks in ref to avoid dependency issues
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  // ── Voice AI WebSocket ─────────────────────────────────────────
  const wsRef = useRef<VoiceAIWebSocket | null>(null);
  const wsConnectedRef = useRef(false);

  useEffect(() => {
    const ws = new VoiceAIWebSocket();
    wsRef.current = ws;

    ws.setCallbacks({
      onConnectionStateChange: (connState) => {
        wsConnectedRef.current = connState === 'connected';
        if (__DEV__) {
          console.log('[VoiceAI WS] Connection state:', connState);
        }
      },
      onSessionStarted: (msg) => {
        if (__DEV__) {
          console.log('[VoiceAI WS] Session started:', msg.sessionId);
        }
      },
      onWakewordDetected: (msg) => {
        if (__DEV__) {
          console.log('[VoiceAI WS] Wake word detected by server');
        }
        setState('listening');
        setTranscript(msg.command ? `"${msg.command}"` : 'Listening...');
        callbacksRef.current.onWakeWordDetected?.();
      },
      onAwaitingCommand: () => {
        setState('listening');
        setTranscript('Listening for your command...');
      },
      onCommandResult: (msg: CommandResultMessage) => {
        if (__DEV__) {
          console.log('[VoiceAI WS] Command result:', msg.englishSummary);
        }
        // Map server intent to local ParsedIntent shape for UI compatibility
        const intent: ParsedIntent = {
          rawTranscript: msg.englishSummary,
          cleanedTranscript: msg.englishSummary,
          possibleCategory: msg.intent.category,
          possibleSubcategory: msg.intent.subcategory,
          keywords: msg.intent.entities ? Object.values(msg.intent.entities) : [],
        };
        setCurrentIntent(intent);
        currentIntentRef.current = intent;
        setTranscript(msg.confirmation.text);
        setState('confirming');
        callbacksRef.current.onConfirmationNeeded?.(intent);
      },
      onConfirmed: (msg: ConfirmedMessage) => {
        const speech = msg.actionData?.speechResponse || 'Done!';
        if (__DEV__) {
          console.log('[VoiceAI WS] Confirmed:', speech);
        }
        setState('processing');
        setTranscript(speech);
        // Trigger navigation/action via existing callback
        if (currentIntentRef.current) {
          callbacksRef.current.onConfirmed?.(currentIntentRef.current.cleanedTranscript);
        }
        setTimeout(() => {
          setState('idle');
          setCurrentIntent(null);
          setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : '');
          callbacksRef.current.onTranscriptChange?.('');
        }, 200);
      },
      onCancelled: (msg) => {
        setState('idle');
        setCurrentIntent(null);
        setTranscript(msg.speechResponse || 'Cancelled.');
        callbacksRef.current.onDenied?.();
        setTimeout(() => {
          setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : '');
          callbacksRef.current.onTranscriptChange?.('');
        }, 200);
      },
      onTimeout: (msg) => {
        setState('idle');
        setTranscript(msg.message || 'Session timed out');
      },
      onError: (msg) => {
        if (__DEV__) {
          console.error('[VoiceAI WS] Error:', msg.message);
        }
        // Fall through to local processing on error
        wsConnectedRef.current = false;
      },
    });

    // Connect WebSocket (token is optional — server works without it for local dev)
    ws.connect();

    return () => {
      ws.disconnect();
    };
  }, [options.autoStart]);

  const processCommand = useCallback((command: string) => {
    console.log('⚙️ ========== PROCESSING COMMAND ==========');
    console.log('⚙️ Command:', command);
    console.log('⚙️ WebSocket connected:', wsConnectedRef.current);

    // Clear any pending speech results from previous commands
    pendingSpeechResultRef.current = null;
    if (speechResultTimeoutRef.current) {
      clearTimeout(speechResultTimeoutRef.current);
      speechResultTimeoutRef.current = null;
    }

    // If WebSocket is connected, send to server for AI processing
    if (wsConnectedRef.current && wsRef.current) {
      console.log('⚙️ Sending to WebSocket server for AI processing');
      setState('processing');
      setTranscript(`"${command}"`);
      wsRef.current.sendTranscript(command, 'en');
      return;
    }

    // Fallback: local intent parsing when WebSocket is not available
    console.log('⚙️ WebSocket not available, using local fallback');
    try {
      const intent = parseIntent(command);
      setCurrentIntent(intent);
      currentIntentRef.current = intent;

      const confirmationText = formatConfirmationText(intent);
      setTranscript(confirmationText);

      setState('confirming');
      callbacksRef.current.onConfirmationNeeded?.(intent);
    } catch (err) {
      if (__DEV__) {
        console.error('Error processing command:', err);
      }
      setError(null);
    }
  }, []);

  const handleConfirmation = useCallback(() => {
    const intent = currentIntentRef.current;
    if (!intent) {
      console.error('No intent to confirm');
      return;
    }

    setState('processing');
    setTranscript('Processing your request...');

    // TTS removed - call callback immediately
    callbacksRef.current.onConfirmed?.(intent.cleanedTranscript);

    // Reset to idle after processing - wait for wake word
    setTimeout(() => {
      // Clear all pending results and state
      pendingSpeechResultRef.current = null;
      if (speechResultTimeoutRef.current) {
        clearTimeout(speechResultTimeoutRef.current);
        speechResultTimeoutRef.current = null;
      }
      setState('idle');
      setCurrentIntent(null);
      setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : '');
      callbacksRef.current.onTranscriptChange?.('');
      // Don't restart voice recognition here - wait for wake word
    }, 200);
  }, [options.autoStart]);

  const handleDenial = useCallback(() => {
    // Clear all pending results and state
    pendingSpeechResultRef.current = null;
    if (speechResultTimeoutRef.current) {
      clearTimeout(speechResultTimeoutRef.current);
      speechResultTimeoutRef.current = null;
    }
    
    setState('idle');
    setCurrentIntent(null);
    setTranscript('Cancelled. Listening for "Hey Buddy"...');
    callbacksRef.current.onTranscriptChange?.('');
    
    // TTS removed - call callback immediately
    callbacksRef.current.onDenied?.();
    
    // Reset to idle and wait for wake word
    setTimeout(() => {
      setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : '');
      callbacksRef.current.onTranscriptChange?.('');
      // Don't restart voice recognition here - wait for wake word
    }, 200);
  }, [options.autoStart]);

  const startListening = useCallback(async () => {
    console.log('🎤 ========== START LISTENING CALLED ==========');
    const voice = getVoice();
    console.log('🎤 Voice available:', !!voice);
    console.log('🎤 Current state:', stateRef.current);
    console.log('🎤 Platform:', Platform.OS);
    
    if (!voice) {
      console.warn('⚠️ Voice recognition not available - voice module not loaded');
      console.warn('⚠️ This is normal if:');
      console.warn('   - Running in Expo Go (requires development build)');
      console.warn('   - Native module not properly linked');
      console.warn('   - Permissions not granted');
      console.warn('⚠️ Voice features will be disabled silently');
      setError(null); // Don't show error, just disable voice features
      // Return early without throwing - this prevents React errors
      return Promise.resolve();
    }

    if (typeof voice.start !== 'function') {
      console.warn('⚠️ Voice.start is not a function');
      console.warn('⚠️ Voice object:', typeof voice, voice ? Object.keys(voice).slice(0, 5) : 'null');
      setError(null); // Don't show error
      // Return early without throwing - this prevents React errors
      return Promise.resolve();
    }

    // Set up event handlers ONLY when user explicitly starts listening
    // This prevents iOS from initializing speech recognition on app launch
    try {
      // Set up event handlers
      voice.onSpeechStart = () => {
        console.log('🎤 ========== SPEECH RECOGNITION STARTED ==========');
        console.log('🎤 Ready to listen for "Hey Buddy"');
        console.log('🎤 Current state:', stateRef.current);
        // Ensure we're in idle state when speech starts (for wake word detection)
        if (stateRef.current === 'stopped') {
          setState('idle');
          setTranscript('Listening for "Hey Buddy"...');
        }
        setState('idle');
        setTranscript('Listening for "Hey Buddy"...');
      };

      voice.onSpeechEnd = () => {
        console.log('🔇 ========== SPEECH RECOGNITION ENDED ==========');
        console.log('🔇 Current state:', stateRef.current);
        console.log('🔇 Pending result:', pendingSpeechResultRef.current);
        
        // Process any pending result immediately when speech ends (matches web app)
        if (pendingSpeechResultRef.current) {
          console.log('🔇 Processing pending result after speech ended:', pendingSpeechResultRef.current);
          // Small delay to ensure we have the final result
          setTimeout(() => {
            if (pendingSpeechResultRef.current) {
              handleSpeechResult(pendingSpeechResultRef.current);
              pendingSpeechResultRef.current = null;
            }
            if (speechResultTimeoutRef.current) {
              clearTimeout(speechResultTimeoutRef.current);
              speechResultTimeoutRef.current = null;
            }
          }, 100); // Small delay to get final result
        } else {
          console.log('🔇 No pending result to process');
        }
      };

      voice.onSpeechResults = (e: any) => {
        try {
          console.log('📥 ========== FINAL SPEECH RESULT RECEIVED ==========');
          console.log('📥 Event data:', JSON.stringify(e, null, 2));
          
          if (e && e.value && Array.isArray(e.value) && e.value.length > 0) {
            const text = e.value[0];
            console.log('📥 Transcribed text:', text);
            console.log('📥 Text type:', typeof text);
            console.log('📥 Current state:', stateRef.current);
            
            if (typeof text === 'string') {
              console.log('✅ Valid text received, storing for processing...');
              
              // Store the result and wait for silence before processing
              // This prevents processing incomplete commands
              pendingSpeechResultRef.current = text;
              
              // Clear any existing timeout
              if (speechResultTimeoutRef.current) {
                clearTimeout(speechResultTimeoutRef.current);
                console.log('⏱️ Cleared previous timeout');
              }
              
              console.log('⏱️ Waiting 0.5 seconds of silence before processing...');
              
              // Wait 0.5 seconds of silence before processing (user finished speaking)
              speechResultTimeoutRef.current = setTimeout(() => {
                if (pendingSpeechResultRef.current) {
                  console.log('⏱️ ========== PROCESSING AFTER SILENCE ==========');
                  console.log('⏱️ Processing text:', pendingSpeechResultRef.current);
                  handleSpeechResult(pendingSpeechResultRef.current);
                  pendingSpeechResultRef.current = null;
                }
                speechResultTimeoutRef.current = null;
              }, 500) as ReturnType<typeof setTimeout>; // 0.5 second delay to wait for user to finish speaking
            } else {
              console.warn('⚠️ Text is not a string:', typeof text, text);
            }
          } else {
            console.warn('⚠️ Speech result event received but no text in array');
            console.warn('⚠️ Event structure:', e);
          }
        } catch (err) {
          console.error('❌ Error handling speech results:', err);
        }
      };

      voice.onSpeechPartialResults = (e: any) => {
        try {
          console.log('📝 ========== PARTIAL SPEECH RESULT ==========');
          console.log('📝 Event data:', JSON.stringify(e, null, 2));
          
          if (e && e.value && Array.isArray(e.value) && e.value.length > 0) {
            const text = e.value[0];
            console.log('📝 Partial transcribed text:', text);
            console.log('📝 Text type:', typeof text);
            console.log('📝 Current state:', stateRef.current);
            
            if (typeof text === 'string' && text.trim().length > 0) {
              console.log('✅ Valid partial text received');
              
              // Check for wake word in partial results (for immediate response)
              if (stateRef.current === 'idle') {
                console.log('🔍 Checking for wake word in idle state...');
                const hasWakeWord = containsWakeWord(text);
                console.log('🔍 Wake word check result:', hasWakeWord);
                
                if (hasWakeWord) {
                  console.log('🔔 ========== WAKE WORD DETECTED IN PARTIAL RESULT! ==========');
                  console.log('🔔 Text:', text);
                  console.log('🔔 Clearing pending results and timeouts...');
                  
                  // Clear any old pending results when wake word detected
                  pendingSpeechResultRef.current = null;
                  if (speechResultTimeoutRef.current) {
                    clearTimeout(speechResultTimeoutRef.current);
                    speechResultTimeoutRef.current = null;
                  }
                  // Don't process immediately - wait for final result
                  // But update transcript to show we're listening
                  setTranscript(text);
                  callbacksRef.current.onTranscriptChange?.(text);
                } else {
                  console.log('🔍 No wake word found in:', text);
                }
              } else {
                console.log('🔍 Not in idle state, skipping wake word check. State:', stateRef.current);
              }
              
              // Update pending result with latest partial result
              // This ensures we have the most complete transcript
              pendingSpeechResultRef.current = text;
              console.log('📝 Updated pending result:', text);
              
              // Reset the timeout - user is still speaking
              if (speechResultTimeoutRef.current) {
                clearTimeout(speechResultTimeoutRef.current);
                console.log('⏱️ Reset timeout - user still speaking');
              }
              
              // Wait for silence again (user might continue speaking)
              speechResultTimeoutRef.current = setTimeout(() => {
                if (pendingSpeechResultRef.current) {
                  handleSpeechResult(pendingSpeechResultRef.current);
                  pendingSpeechResultRef.current = null;
                }
                speechResultTimeoutRef.current = null;
              }, 500) as ReturnType<typeof setTimeout>; // 0.5 second delay after last partial result
              
              handlePartialResult(text);
            }
          }
        } catch (err) {
          console.error('Error handling partial results:', err);
        }
      };

      voice.onSpeechError = (e: any) => {
        try {
          const errorMessage = e?.error?.message || e?.message || 'Speech recognition error';
          const errorStr = errorMessage.toLowerCase();
          
          // Ignore "already started" errors - they're harmless
          if (errorStr.includes('already started') || errorStr.includes('already running')) {
            if (__DEV__) {
              console.log('Voice already started (this is fine):', errorMessage);
            }
            return; // Don't call onError for this harmless case
          }
          
          // Only log errors in debug mode, never show to users
          if (__DEV__) {
            console.error('Speech recognition error:', e);
            callbacksRef.current.onError?.(errorMessage);
          }
          // Don't call onError in production - hide all errors from users
        } catch (err) {
          if (__DEV__) {
            console.error('Error handling speech error:', err);
          }
        }
      };
    } catch (err) {
      if (__DEV__) {
        console.error('Error setting up Voice handlers:', err);
      }
      setError(null);
      return;
    }

    try {
      console.log(`🎤 ========== CALLING VOICE.START() ==========`);
      console.log(`🎤 Platform: ${Platform.OS}`);
      // iOS doesn't require language parameter, Android does
      if (Platform.OS === 'ios') {
        console.log('🎤 iOS detected - calling voice.start() without language parameter');
        await voice.start();
      } else {
        console.log('🎤 Android detected - calling voice.start("en-US")');
        await voice.start('en-US');
      }
      console.log('✅ Voice.start() succeeded!');
      setState('idle');
      setError(null);
      setTranscript('Listening for "Hey Buddy"...');
      callbacksRef.current.onListeningChange?.(true);
    } catch (err: any) {
      // Log full error details for debugging
      if (__DEV__) {
        console.log('⚠️ Voice recognition not started:', {
          message: err?.message,
          error: err?.toString(),
          stack: err?.stack,
          platform: Platform.OS,
          voiceAvailable: !!voice,
          voiceType: typeof voice
        });
      }
      setError(null); // Don't show error to user
      setState('idle');
      // Don't call onError callback to avoid showing errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - handlers are closures that capture current values

  const stopListening = useCallback(async () => {
    const voice = getVoice();
    if (!voice) {
      return;
    }

    try {
      // Stop voice recognition
      await voice.stop();
      setState('stopped');
      setTranscript('Stopped listening. Say "Hey Buddy" to start again.');
      callbacksRef.current.onListeningChange?.(false);
      
      // Auto-restart listening for wake word if enabled
      if (options.autoStart) {
        // Wait a bit for Voice to fully stop before restarting
        setTimeout(() => {
          const voiceRestart = getVoice();
          if (voiceRestart && typeof voiceRestart.start === 'function') {
            const startPromise = Platform.OS === 'ios' 
              ? voiceRestart.start() 
              : voiceRestart.start('en-US');
            startPromise
              .then(() => {
                setState('idle');
                setTranscript('Listening for "Hey Buddy"...');
                callbacksRef.current.onListeningChange?.(true);
              })
              .catch((err: any) => {
                // Handle "already started" error gracefully - this is fine
                if (__DEV__) {
                  const errorMsg = err?.message || err?.toString() || '';
                  if (!errorMsg.includes('already started')) {
                    console.log('Voice restart after manual stop:', errorMsg);
                  }
                }
                // If it's already started, that's fine - just update state
                setState('idle');
                setTranscript('Listening for "Hey Buddy"...');
              });
          }
        }, 500); // Wait 500ms for Voice to fully stop
      }
    } catch (err: any) {
      if (__DEV__) {
        console.error('Failed to stop voice recognition:', err);
      }
      // Even if stop fails, update state
      setState('stopped');
      callbacksRef.current.onListeningChange?.(false);
    }
  }, [options.autoStart]);

  const handlePartialResult = useCallback((text: string) => {
    const cleaned = cleanTranscript(text);
    if (!cleaned) return;

    console.log('📝 Partial transcript:', cleaned);
    
    // IMPORTANT: Replace transcript completely (don't append) - prevents accumulation
    setTranscript(cleaned);
    callbacksRef.current.onTranscriptChange?.(cleaned);

    // Check for wake word in idle state
    if (stateRef.current === 'idle' && containsWakeWord(cleaned)) {
      console.log('🔔 Wake word detected in partial result!');
      // Clear old intent when wake word detected
      setCurrentIntent(null);
      currentIntentRef.current = null;
    }
  }, []);

  const handleSpeechResult = useCallback((text: string) => {
    console.log('🎯 ========== HANDLING SPEECH RESULT ==========');
    console.log('🎯 Raw text received:', text);
    console.log('🎯 Text type:', typeof text);
    console.log('🎯 Current state:', stateRef.current);
    
    if (!text || typeof text !== 'string') {
      console.warn('⚠️ Invalid text received, skipping:', text);
      return;
    }

    // IMPORTANT: Check for wake word BEFORE cleaning transcript
    // This ensures "hey buddy" is detected even if it's short
    const hasWakeWordBeforeClean = containsWakeWord(text);
    console.log('🎯 Wake word check (before cleaning):', hasWakeWordBeforeClean);
    
    // Clean transcript - this will filter out TTS phrases (matches web app approach)
    const cleaned = cleanTranscript(text);
    console.log('🎯 Cleaned text:', cleaned);
    
    // If transcript was filtered out but contains wake word, still process it
    if (!cleaned) {
        if (hasWakeWordBeforeClean) {
        // Wake word detected but transcript was filtered - use original text
        console.log(`🔊 [${stateRef.current}] Wake word detected in filtered transcript, using original:`, text);
        
        // Clear any pending results from previous commands
        pendingSpeechResultRef.current = null;
        if (speechResultTimeoutRef.current) {
          clearTimeout(speechResultTimeoutRef.current);
          speechResultTimeoutRef.current = null;
        }
        
        // Clear old intent when new wake word detected
        setCurrentIntent(null);
        currentIntentRef.current = null;
        
        const lower = text.toLowerCase().trim();
        const command = extractCommandAfterWakeWord(text);
        
        if (command && command.length > 3) {
          // Process command immediately - set transcript to ONLY new command
          setTranscript(command);
          callbacksRef.current.onTranscriptChange?.(command);
          processCommand(command);
          } else {
            // Just wake word, switch to listening
            setState('listening');
            setTranscript('');
            callbacksRef.current.onTranscriptChange?.('');
            callbacksRef.current.onListeningChange?.(true);
            // TTS removed - no audio response
          }
        return;
      }
      // Transcript was filtered out (noise or TTS feedback) and no wake word
      if (__DEV__) {
        console.log('[Filter] Transcript filtered out:', text);
      }
      return;
    }

    console.log('🎯 ========== PROCESSING CLEANED TEXT ==========');
    console.log(`🎯 Speech result: "${cleaned}"`);
    console.log(`🎯 Current state: ${stateRef.current}`);
    console.log(`🔍 Checking for wake word in: "${cleaned}"`);

    // IMPORTANT: Replace transcript completely (don't append) - this prevents accumulation
    setTranscript(cleaned);
    callbacksRef.current.onTranscriptChange?.(cleaned);
    console.log('✅ Transcript updated:', cleaned);

    // Check for stop command in any state
    if (containsStopCommand(cleaned)) {
      console.log('Stop command detected');
      setState('stopped');
      setTranscript('Stopped listening. Say "Hey Buddy" to start again.');
      
      // TTS removed - no audio response
      callbacksRef.current.onStopped?.();
      
      // Properly stop voice recognition first
      const voice = getVoice();
      if (voice && typeof voice.stop === 'function') {
        voice.stop()
          .then(() => {
            // Wait a bit for Voice to fully stop before restarting
            setTimeout(() => {
              setState('idle');
              setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : 'Stopped listening. Say "Hey Buddy" to start again.');
              
              // Auto-restart listening for wake word if enabled
              const voiceRestart = getVoice();
              if (options.autoStart && voiceRestart && typeof voiceRestart.start === 'function') {
                const startPromise = Platform.OS === 'ios' 
                  ? voiceRestart.start() 
                  : voiceRestart.start('en-US');
                startPromise.catch((err: any) => {
                  // Handle "already started" error gracefully
                  if (__DEV__) {
                    console.log('Voice restart after stop:', err?.message || 'Unknown error');
                  }
                });
              }
            }, 500); // Wait 500ms for Voice to fully stop
          })
          .catch((err: any) => {
            // If stop fails, still try to restart after delay
            if (__DEV__) {
              console.log('Error stopping voice:', err?.message);
            }
            setTimeout(() => {
              setState('idle');
              setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : 'Stopped listening. Say "Hey Buddy" to start again.');
              
              const voiceRestart2 = getVoice();
              if (options.autoStart && voiceRestart2 && typeof voiceRestart2.start === 'function') {
                const startPromise = Platform.OS === 'ios' 
                  ? voiceRestart2.start() 
                  : voiceRestart2.start('en-US');
                startPromise.catch(() => {
                  // Silently handle errors
                });
              }
            }, 1000);
          });
      } else {
        // If Voice.stop is not available, just update state
        setTimeout(() => {
          setState('idle');
          setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : 'Stopped listening. Say "Hey Buddy" to start again.');
        }, 500);
      }
      return;
    }

    const currentState = stateRef.current;

    switch (currentState) {
      case 'idle':
        console.log('🔍 ========== IDLE STATE - CHECKING FOR WAKE WORD ==========');
        // Check for wake word
        const hasWakeWord = containsWakeWord(cleaned);
        console.log(`🔍 Wake word check: "${cleaned}" contains wake word:`, hasWakeWord);
        
        if (hasWakeWord) {
          console.log('✅ ========== WAKE WORD DETECTED! ==========');
          const command = extractCommandAfterWakeWord(cleaned);
          console.log('✅ Original text:', cleaned);
          console.log('✅ Extracted command:', command);
          console.log('✅ Command length:', command?.length);

          // Clear any pending speech results from previous commands
          pendingSpeechResultRef.current = null;
          if (speechResultTimeoutRef.current) {
            clearTimeout(speechResultTimeoutRef.current);
            speechResultTimeoutRef.current = null;
          }

          callbacksRef.current.onWakeWordDetected?.();

          // If there's already a command after wake word, process it immediately
          if (command && command.length > 3) {
            console.log('📝 ========== PROCESSING COMMAND IMMEDIATELY ==========');
            console.log('📝 Command:', command);
            console.log('📝 Command length:', command.length);
            // Clear old intent and transcript completely before processing new command
            setCurrentIntent(null);
            currentIntentRef.current = null;
            // Set transcript to ONLY the new command (replace, don't append)
            setTranscript(command);
            callbacksRef.current.onTranscriptChange?.(command);
            processCommand(command);
          } else {
            // Otherwise wait for the command (like web version - speak "Yes?")
            console.log('👂 Switching to listening mode...');
            setState('listening');
            // Clear transcript when wake word detected (new input starting)
            setTranscript('');
            callbacksRef.current.onTranscriptChange?.('');
            callbacksRef.current.onListeningChange?.(true);
            
            // TTS removed - no audio response
          }
        } else {
          // No wake word - continue listening for wake word if auto-start is enabled
          // This allows continuous wake word detection
          if (options.autoStart) {
            const voice = getVoice();
            if (voice && typeof voice.start === 'function') {
              // Voice is already running, it will continue listening
            }
          }
        }
        break;

      case 'listening':
        // We have the command, process it
        if (cleaned && cleaned.length > 3) {
          // Clear any pending results before processing new command
          pendingSpeechResultRef.current = null;
          if (speechResultTimeoutRef.current) {
            clearTimeout(speechResultTimeoutRef.current);
            speechResultTimeoutRef.current = null;
          }
          // Clear any old intent before processing new command
          setCurrentIntent(null);
          currentIntentRef.current = null;
          // Set transcript to ONLY the new command (don't append)
          setTranscript(cleaned);
          callbacksRef.current.onTranscriptChange?.(cleaned);
          processCommand(cleaned);
        } else {
          // Don't auto-restart - user interaction required
        }
        break;

      case 'confirming':
        // Check for voice confirmation
        if (isConfirmation(cleaned)) {
          console.log('User confirmed via voice!');
          handleConfirmation();
        } else if (isDenial(cleaned)) {
          console.log('User denied via voice!');
          handleDenial();
        } else if (containsWakeWord(cleaned)) {
          // Allow new wake word command to override - completely clear old command
          const command = extractCommandAfterWakeWord(cleaned);
          if (command && command.length > 3) {
            console.log('New wake word command during confirmation - clearing old command');
            // Clear any pending results before processing new command
            pendingSpeechResultRef.current = null;
            if (speechResultTimeoutRef.current) {
              clearTimeout(speechResultTimeoutRef.current);
              speechResultTimeoutRef.current = null;
            }
            // Clear old intent and transcript completely
            setCurrentIntent(null);
            currentIntentRef.current = null;
            setTranscript(command); // Set ONLY the new command
            callbacksRef.current.onTranscriptChange?.(command);
            processCommand(command);
          } else {
            // Just wake word, switch to listening and clear old command
            setCurrentIntent(null);
            currentIntentRef.current = null;
            setTranscript('');
            callbacksRef.current.onTranscriptChange?.('');
            setState('listening');
            callbacksRef.current.onListeningChange?.(true);
            // TTS removed - no audio response
          }
        } else {
          // Don't auto-restart - user interaction required
        }
        break;

      case 'stopped':
        // Only listen for wake word to resume
        if (containsWakeWord(cleaned)) {
          // Clear any pending results before processing new command
          pendingSpeechResultRef.current = null;
          if (speechResultTimeoutRef.current) {
            clearTimeout(speechResultTimeoutRef.current);
            speechResultTimeoutRef.current = null;
          }
          setState('idle');
          setTranscript('Listening for commands...');
          const command = extractCommandAfterWakeWord(cleaned);
          if (command && command.length > 3) {
            processCommand(command);
          } else {
            setState('listening');
            // Don't auto-start - user must click mic button
          }
        } else {
          // Don't auto-start - user must click mic button
        }
        break;
    }
  }, [processCommand, handleConfirmation, handleDenial]);


  // Manual confirmation/denial handlers
  const confirm = useCallback(() => {
    handleConfirmation();
  }, [handleConfirmation]);

  const deny = useCallback(() => {
    handleDenial();
  }, [handleDenial]);

  // Initialize Voice recognition
  useEffect(() => {
    if (__DEV__) {
      console.log('🔧 Initializing voice assistant...');
      console.log('🔧 Voice available:', !!Voice);
      console.log('🔧 Voice type:', typeof Voice);
    }
    
    // Early return if Voice is not available
    const voice = getVoice();
    if (!voice) {
      if (__DEV__) {
        console.warn('⚠️ Voice recognition not available. This is normal in Expo Go.');
        console.warn('⚠️ To enable voice features, create a development build: npx expo run:ios');
      }
      setError(null); // Don't show error, just disable voice features silently
      return () => {}; // Return empty cleanup function
    }

    // Check if Voice has required methods
    const hasStartMethod = typeof voice.start === 'function';
    const hasOnSpeechStart = typeof voice.onSpeechStart !== 'undefined';
    
    if (__DEV__) {
      console.log('🔧 Voice.start available:', hasStartMethod);
      console.log('🔧 Voice.onSpeechStart available:', hasOnSpeechStart);
      if (voice && typeof voice === 'object') {
        console.log('🔧 Voice keys:', Object.keys(voice).slice(0, 10));
      }
    }
    
    if (!hasStartMethod || !hasOnSpeechStart) {
      // Voice recognition not available - this is expected in Expo Go
      // Silently disable voice features without showing errors
      setError(null);
      return () => {};
    }

    // CRITICAL: Do NOT set up Voice event handlers here!
    // Setting up handlers triggers iOS to initialize speech recognition,
    // which requires permissions and will crash if NSSpeechRecognitionUsageDescription
    // is missing from Info.plist.
    // 
    // Event handlers will be set up only when startListening() is called
    // (i.e., when user clicks the microphone button).
    // This prevents crashes on app launch.

    // Auto-start listening if enabled (for wake word detection)
    if (options.autoStart && voice && typeof voice.start === 'function') {
      // Delay auto-start slightly to ensure handlers are ready
      const autoStartTimer = setTimeout(() => {
        startListening().catch((err) => {
          // Silently handle - permissions may not be granted yet
          if (__DEV__) {
            console.log('Auto-start failed (this is normal if permissions not granted):', err?.message);
          }
        });
      }, 500);

      return () => {
        clearTimeout(autoStartTimer);
        try {
          const voiceCleanup = getVoice();
          if (voiceCleanup && typeof voiceCleanup.destroy === 'function') {
            voiceCleanup.destroy().then(() => {
              if (voiceCleanup && typeof voiceCleanup.removeAllListeners === 'function') {
                voiceCleanup.removeAllListeners();
              }
            }).catch(() => {});
          }
        } catch (err) {
          console.error('Error cleaning up voice recognition:', err);
        }
      };
    }

    setState('idle');
    setTranscript(options.autoStart ? 'Listening for "Hey Buddy"...' : 'Tap mic to start listening...');

    // TTS removed - no event subscriptions needed

      return () => {
        // Clear any pending timeouts
        if (speechResultTimeoutRef.current) {
          clearTimeout(speechResultTimeoutRef.current);
          speechResultTimeoutRef.current = null;
        }
        pendingSpeechResultRef.current = null;
        
        try {
          const voiceCleanup = getVoice();
          if (voiceCleanup && typeof voiceCleanup.destroy === 'function') {
            voiceCleanup.destroy().then(() => {
              if (voiceCleanup && typeof voiceCleanup.removeAllListeners === 'function') {
                voiceCleanup.removeAllListeners();
              }
            }).catch(() => {});
          }
        } catch (err) {
          console.error('Error cleaning up voice recognition:', err);
        }
      };
  }, [handleSpeechResult, handlePartialResult, startListening, options.autoStart]);

  // Always return safe values - never expose errors to users
  return {
    state: state || 'idle',
    transcript: transcript || '',
    error: null, // Always null - errors only logged in debug mode, never shown to users
    isListening: state === 'listening' || state === 'confirming',
    isConfirming: state === 'confirming',
    startListening: startListening || (() => Promise.resolve()),
    stopListening: stopListening || (() => Promise.resolve()),
    confirm: confirm || (() => {}),
    deny: deny || (() => {}),
    processCommand,
  };
}
