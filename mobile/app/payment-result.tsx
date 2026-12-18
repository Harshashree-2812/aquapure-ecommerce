import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, XCircle } from 'lucide-react-native';
import { useAppTheme } from '@/src/context/ThemeContext';

export default function PaymentResultScreen() {
  const params = useLocalSearchParams<{
    status?: string;
    orderId?: string;
    amount?: string;
    paymentId?: string;
    reason?: string;
  }>();
  const router = useRouter();
  const { theme } = useAppTheme();

  const isSuccess = params.status === 'success';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.center}>
        {isSuccess ? (
          <CheckCircle2 size={72} color={theme.success} />
        ) : (
          <XCircle size={72} color={theme.danger} />
        )}

        <Text style={[styles.title, { color: theme.text }]}>
          {isSuccess ? 'Order Confirmed!' : 'Payment Failed'}
        </Text>

        {isSuccess ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>Order ID</Text>
            <Text style={{ color: theme.primary, fontSize: 18, fontWeight: '800' }}>
              {params.orderId}
            </Text>
            <Text style={{ color: theme.text, fontSize: 14, marginTop: 6 }}>
              Amount: ₹{Number(params.amount || 0).toLocaleString('en-IN')}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
              Payment Ref: {params.paymentId}
            </Text>
          </View>
        ) : (
          <Text style={{ color: theme.textMuted, textAlign: 'center', fontSize: 13 }}>
            {params.reason || 'Your payment did not complete. Your cart items are still saved.'}
          </Text>
        )}

        <View style={styles.actions}>
          {isSuccess ? (
            <TouchableOpacity
              onPress={() => router.replace('/(tabs)/orders')}
              style={[styles.btn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: '#FFF', fontWeight: '800' }}>Track Order</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => router.replace('/checkout')}
              style={[styles.btn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: '#FFF', fontWeight: '800' }}>Retry Checkout</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
            style={[styles.outlineBtn, { borderColor: theme.border }]}
          >
            <Text style={{ color: theme.text, fontWeight: '700' }}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  title: { fontSize: 24, fontWeight: '800' },
  card: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  actions: { width: '100%', gap: 10, marginTop: 10 },
  btn: { borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  outlineBtn: { borderRadius: 16, borderWidth: 1, paddingVertical: 14, alignItems: 'center' },
});
