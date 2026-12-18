import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Check } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import {
  markNotificationRead,
  subscribeUserNotifications,
} from '@/src/services/storeService';
import type { AppNotification } from '@/src/types';

export default function NotificationsScreen() {
  const { theme } = useAppTheme();
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserNotifications(user.uid, setItems);
  }, [user]);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <Bell size={44} color={theme.textMuted} />
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
              No notifications yet
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center' }}>
              Order updates, dealer approval alerts, and service bookings appear here.
            </Text>
          </View>
        ) : (
          items.map((n) => (
            <View
              key={n.id}
              style={[
                styles.card,
                {
                  backgroundColor: n.read ? theme.surface : theme.surfaceAlt,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: theme.text, fontSize: 14 }}>
                  {n.title}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 3 }}>
                  {n.message}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 10, marginTop: 5 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </Text>
              </View>
              {!n.read && (
                <TouchableOpacity
                  onPress={() => markNotificationRead(n.id)}
                  style={[styles.readBtn, { backgroundColor: theme.surface }]}
                >
                  <Check size={14} color={theme.primary} />
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 10 },
  empty: { padding: 48, alignItems: 'center', gap: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
  },
  readBtn: { padding: 8, borderRadius: 12 },
});
