import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { VoiceAssistantGlobal } from '../components/VoiceAssistantGlobal';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { Colors } from '../constants/theme';

// Wrapper component to apply gradient background in dark mode
function AppContent() {
  const pathname = usePathname();
  const { isDark } = useTheme();

  // Hide voice assistant on login, OTP, onboarding, and splash screens
  const shouldShowVoiceAssistant = () => {
    if (!pathname) return false;
    
    const hiddenPaths = ['/login', '/otp', '/onboarding', '/ai-voice-review', '/'];
    const isHiddenPath = hiddenPaths.some(path => {
      if (path === '/') {
        // Exact match for splash screen (root index)
        return pathname === '/' || pathname === '/index';
      }
      return pathname === path || pathname.startsWith(path + '/');
    });
    
    return !isHiddenPath;
  };

  const content = (
    <>
      <Stack
        screenOptions={{
          animation: 'none',
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="landing" options={{ headerShown: false }} />
        <Stack.Screen name="otp" options={{ headerShown: false }} />
        <Stack.Screen name="firstname" options={{ headerShown: false }} />
        <Stack.Screen name="dateofbirth" options={{ headerShown: false }} />
        <Stack.Screen name="gender" options={{ headerShown: false }} />
        <Stack.Screen name="voice-tone" options={{ headerShown: false }} />
        <Stack.Screen name="ai-voice-review" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="cab-booking" options={{ headerShown: false }} />
        <Stack.Screen name="auto-booking" options={{ headerShown: false }} />
        <Stack.Screen name="flight-booking" options={{ headerShown: false }} />
        <Stack.Screen name="food-delivery" options={{ headerShown: false }} />
        <Stack.Screen name="grocery-delivery" options={{ headerShown: false }} />
        <Stack.Screen name="catering-service" options={{ headerShown: false }} />
        <Stack.Screen name="medicine-delivery" options={{ headerShown: false }} />
        <Stack.Screen name="doctor-consultation" options={{ headerShown: false }} />
        <Stack.Screen name="ambulance" options={{ headerShown: false }} />
      </Stack>
      {shouldShowVoiceAssistant() && <VoiceAssistantGlobal />}
      <StatusBar style="auto" />
    </>
  );

  // Apply dark blue background for all screens in dark mode
  if (isDark) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.dark.background }]}>
        {content}
      </View>
    );
  }

  return <View style={styles.container}>{content}</View>;
}

export default function RootLayout() {
  useEffect(() => {
    // Initialize AWS Cognito when app starts (only if package is installed)
    const initCognito = async () => {
      try {
        const cognitoModule = await import('../services/cognitoService');
        cognitoModule.initializeCognito();
      } catch (error: any) {
        // Only log error if it's not about missing package
        if (!error.message?.includes('not installed')) {
          console.warn('Failed to initialize Cognito:', error);
        }
      }
    };
    
    initCognito();
  }, []);

  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
