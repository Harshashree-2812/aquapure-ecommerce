import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import 'react-native-reanimated';
import { Droplets } from 'lucide-react-native';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { CartProvider } from '@/src/context/CartContext';
import { ThemeProvider, useAppTheme } from '@/src/context/ThemeContext';
import { registerForPushNotificationsAsync } from '@/src/services/notifications';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => {});

function BrandedSplashOverlay({ onDone }: { onDone: () => void }) {
  const [opacity] = useState(() => new Animated.Value(1));
  const [scale] = useState(() => new Animated.Value(0.82));

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }).start(() => onDone());
    }, 1150);

    return () => clearTimeout(timer);
  }, [opacity, scale, onDone]);

  return (
    <Animated.View style={[styles.splashOverlay, { opacity }]} pointerEvents="none">
      <Animated.View style={[styles.splashLogoWrap, { transform: [{ scale }] }]}>
        <View style={styles.splashIconCircle}>
          <Droplets size={52} color="#FFFFFF" />
        </View>
        <Text style={styles.splashTitle}>AquaPure</Text>
        <Text style={styles.splashSub}>Pure Water · Smart Purifiers · Wholesale & Retail</Text>
      </Animated.View>
    </Animated.View>
  );
}

function RootNavigator() {
  const { theme, isDark } = useAppTheme();
  const { user } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.uid) {
      registerForPushNotificationsAsync(user.uid);
    }
  }, [user?.uid]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '800', fontSize: 17 },
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product Details' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout & Address' }} />
        <Stack.Screen
          name="payment-result"
          options={{ title: 'Order Status', headerBackVisible: false }}
        />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="auth/login" options={{ title: 'Sign In to AquaPure' }} />
        <Stack.Screen
          name="auth/register-customer"
          options={{ title: 'Customer Registration' }}
        />
        <Stack.Screen
          name="auth/register-dealer"
          options={{ title: 'Dealer Application' }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'About AquaPure' }} />
      </Stack>

      {showSplash && <BrandedSplashOverlay onDone={() => setShowSplash(false)} />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <RootNavigator />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F0FDFA',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashLogoWrap: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  splashIconCircle: {
    width: 98,
    height: 98,
    borderRadius: 32,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 4,
    borderColor: '#CCFBF1',
    shadowColor: '#0F766E',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  splashTitle: {
    color: '#0F172A',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  splashSub: {
    color: '#0F766E',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
});
