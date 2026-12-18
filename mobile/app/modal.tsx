import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/src/context/ThemeContext';

export default function ModalScreen() {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>AquaPure Platform</Text>
      <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 8 }}>
        Water Purifier Retail &amp; B2B Wholesale E-Commerce Application built with Expo, React
        Native, Firebase Firestore, OpenStreetMap &amp; Razorpay Test Mode.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 20, fontWeight: '800' },
});
