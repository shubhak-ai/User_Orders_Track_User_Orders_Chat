// Text-to-Speech service for React Native using expo-speech
import * as Speech from 'expo-speech';

let isSpeaking = false;
let onSpeakingStartCallbacks: (() => void)[] = [];
let onSpeakingEndCallbacks: (() => void)[] = [];

// Subscribe to TTS start events
export function onSpeakingStart(callback: () => void): () => void {
  onSpeakingStartCallbacks.push(callback);
  return () => {
    onSpeakingStartCallbacks = onSpeakingStartCallbacks.filter(cb => cb !== callback);
  };
}

// Subscribe to TTS end events
export function onSpeakingEnd(callback: () => void): () => void {
  onSpeakingEndCallbacks.push(callback);
  return () => {
    onSpeakingEndCallbacks = onSpeakingEndCallbacks.filter(cb => cb !== callback);
  };
}

export function speak(text: string, onEnd?: () => void): void {
  if (!text) {
    onEnd?.();
    return;
  }

  // Stop any ongoing speech
  stopSpeaking();

  isSpeaking = true;
  
  // Notify that TTS is starting
  onSpeakingStartCallbacks.forEach(cb => {
    try {
      cb();
    } catch (err) {
      console.error('Error in onSpeakingStart callback:', err);
    }
  });

  Speech.speak(text, {
    language: 'en-US',
    pitch: 1.0,
    rate: 1.0,
    onDone: () => {
      isSpeaking = false;
      // Notify that TTS ended
      onSpeakingEndCallbacks.forEach(cb => {
        try {
          cb();
        } catch (err) {
          console.error('Error in onSpeakingEnd callback:', err);
        }
      });
      onEnd?.();
    },
    onStopped: () => {
      isSpeaking = false;
      // Notify that TTS ended
      onSpeakingEndCallbacks.forEach(cb => {
        try {
          cb();
        } catch (err) {
          console.error('Error in onSpeakingEnd callback:', err);
        }
      });
      onEnd?.();
    },
    onError: (error) => {
      console.error('Speech synthesis error:', error);
      isSpeaking = false;
      // Notify that TTS ended
      onSpeakingEndCallbacks.forEach(cb => {
        try {
          cb();
        } catch (err) {
          console.error('Error in onSpeakingEnd callback:', err);
        }
      });
      onEnd?.();
    },
  });
}

export function stopSpeaking(): void {
  if (isSpeaking) {
    Speech.stop();
    isSpeaking = false;
  }
}

export function isCurrentlySpeaking(): boolean {
  return isSpeaking;
}
