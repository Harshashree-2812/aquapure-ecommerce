import { Tabs } from 'expo-router';
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  ClipboardList,
  User,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useCart } from '@/src/context/CartContext';

function TabIconPill({
  focused,
  aquaSoft,
  children,
}: {
  focused: boolean;
  aquaSoft: string;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconPill, focused && { backgroundColor: aquaSoft }]}>
      {children}
    </View>
  );
}

export default function TabLayout() {
  const { theme } = useAppTheme();
  const { totalCount } = useCart();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primaryDark,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
          shadowColor: '#0F766E',
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
        tabBarBadgeStyle: {
          backgroundColor: theme.primary,
          color: '#FFFFFF',
          fontSize: 10,
          fontWeight: '800',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused} aquaSoft={theme.aquaSoft}>
              <Home color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="catalog"
        options={{
          title: 'Catalog',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused} aquaSoft={theme.aquaSoft}>
              <LayoutGrid color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarBadge: totalCount > 0 ? totalCount : undefined,
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused} aquaSoft={theme.aquaSoft}>
              <ShoppingCart color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused} aquaSoft={theme.aquaSoft}>
              <ClipboardList color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused} aquaSoft={theme.aquaSoft}>
              <User color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIconPill>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
