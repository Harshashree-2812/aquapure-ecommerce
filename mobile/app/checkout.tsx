import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { CreditCard, ShieldCheck, Truck, X } from 'lucide-react-native';
import { OsmAddressPicker } from '@/src/components/OsmAddressPicker';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import {
  sendRemoteNotificationAlert,
  triggerLocalNotification,
} from '@/src/services/notifications';
import { cardShadow } from '@/src/theme/colors';
import {
  loadUserAddresses,
  placeOrder,
  saveUserAddresses,
} from '@/src/services/storeService';
import type { Address } from '@/src/types';

export default function CheckoutScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { user, dealerProfile, isApprovedDealer } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string>('new');
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [lat, setLat] = useState(12.9716);
  const [lng, setLng] = useState(77.5946);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay_test' | 'cod'>('razorpay_test');
  const [placing, setPlacing] = useState(false);

  const [rzpCheckoutHtml, setRzpCheckoutHtml] = useState<string | null>(null);
  const [pendingAddress, setPendingAddress] = useState<Address | null>(null);

  const shippingFee = subtotal >= 2000 || isApprovedDealer ? 0 : 149;
  const totalAmount = subtotal + shippingFee;

  useEffect(() => {
    if (!user) return;
    loadUserAddresses(user.uid).then((list) => {
      setSavedAddresses(list);
      if (list.length > 0) setSelectedId(list[0].id);
    });
  }, [user]);

  const activeAddress = useMemo((): Address | null => {
    if (selectedId !== 'new') {
      return savedAddresses.find((a) => a.id === selectedId) ?? null;
    }
    if (!fullName.trim() || !phone.trim() || !line1.trim() || !city.trim() || !pincode.trim()) {
      return null;
    }
    return {
      id: `addr-${line1.trim()}-${pincode.trim()}`,
      label: label.trim() || 'Delivery',
      fullName: fullName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      city: city.trim(),
      state: stateName.trim() || 'India',
      pincode: pincode.trim(),
      latitude: lat,
      longitude: lng,
    };
  }, [selectedId, savedAddresses, label, fullName, phone, line1, city, stateName, pincode, lat, lng]);

  const finalizeOrder = async (
    addr: Address,
    method: 'razorpay_test' | 'cod',
    paymentStatus: 'paid' | 'pending',
    rzpOrderId?: string,
    rzpPaymentId?: string
  ) => {
    if (!user) return;
    if (selectedId === 'new') {
      const nextAddresses = [addr, ...savedAddresses.slice(0, 4)];
      await saveUserAddresses(user.uid, nextAddresses);
    }

    const order = await placeOrder({
      userId: user.uid,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      orderType: isApprovedDealer ? 'dealer' : 'customer',
      dealerBusinessName: isApprovedDealer ? dealerProfile?.businessName : undefined,
      items,
      shippingAddress: addr,
      paymentMethod: method,
      paymentStatus,
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
    });

    const notifTitle = `Order Placed (${order.orderId})`;
    const notifMessage = `Your AquaPure order of ₹${order.totalAmount.toLocaleString('en-IN')} is confirmed (${method === 'razorpay_test' ? 'Paid via Razorpay' : 'Cash on Delivery'}).`;

    await triggerLocalNotification(notifTitle, notifMessage);
    void sendRemoteNotificationAlert({
      toEmail: user.email,
      toPhone: user.phone,
      subject: notifTitle,
      message: notifMessage,
    });
    clearCart();
    router.replace({
      pathname: '/payment-result',
      params: {
        status: 'success',
        orderId: order.orderId,
        amount: String(order.totalAmount),
        paymentId: rzpPaymentId || 'COD',
      },
    });
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Add items before checking out.');
      return;
    }
    if (!activeAddress) {
      Alert.alert('Address Missing', 'Please complete all delivery address fields.');
      return;
    }

    if (paymentMethod === 'cod') {
      setPlacing(true);
      try {
        await finalizeOrder(activeAddress, 'cod', 'pending');
      } catch (err) {
        Alert.alert('Order Error', err instanceof Error ? err.message : 'Unable to place order');
      } finally {
        setPlacing(false);
      }
      return;
    }

    // Razorpay Test Mode Flow (Requires EXPO_PUBLIC_RAZORPAY_KEY_ID starting with rzp_test_ + backend)
    const rzpKey = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID;
    const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL;

    if (!rzpKey || !rzpKey.startsWith('rzp_test_') || !apiBase) {
      Alert.alert(
        'Razorpay Test Keys Required',
        'Razorpay Test Mode requires EXPO_PUBLIC_RAZORPAY_KEY_ID (rzp_test_...) and EXPO_PUBLIC_API_BASE_URL (with RAZORPAY_KEY_SECRET on Vercel). We do not fake test payment success. Switch to Cash on Delivery or configure your Razorpay Test keys.'
      );
      return;
    }

    setPlacing(true);
    try {
      const orderRes = await fetch(`${apiBase.replace(/\/$/, '')}/api/razorpay-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountInr: totalAmount, receipt: `AQP-${Date.now()}` }),
      });
      const data = await orderRes.json();
      if (!orderRes.ok || !data.orderId) {
        throw new Error(data.error || 'Could not initiate Razorpay test order.');
      }

      if (Platform.OS === 'web') {
        Alert.alert(
          'Use Android / Expo Go for Razorpay WebView',
          `Razorpay order ${data.orderId} created on server. Open in Expo Go on Android to complete the Razorpay Test Checkout modal.`
        );
        return;
      }

      setPendingAddress(activeAddress);
      setRzpCheckoutHtml(`
        <!DOCTYPE html>
        <html>
        <head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
        <body>
          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
          <script>
            var options = {
              key: "${rzpKey}",
              amount: "${data.amount}",
              currency: "INR",
              name: "AquaPure",
              description: "Water Purifier Order (TEST MODE)",
              order_id: "${data.orderId}",
              prefill: {
                name: "${user.name}",
                email: "${user.email}",
                contact: "${user.phone}"
              },
              theme: { color: "#0077B6" },
              handler: function (response) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ event: 'success', response }));
              },
              modal: {
                ondismiss: function () {
                  window.ReactNativeWebView.postMessage(JSON.stringify({ event: 'dismissed' }));
                }
              }
            };
            var rzp = new Razorpay(options);
            rzp.on('payment.failed', function (resp) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ event: 'failed', error: resp.error }));
            });
            rzp.open();
          </script>
        </body>
        </html>
      `);
    } catch (err) {
      Alert.alert(
        'Razorpay Setup Error',
        err instanceof Error ? err.message : 'Unable to start Razorpay test checkout.'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.heading, { color: theme.text }]}>1. Delivery Address &amp; Map</Text>

        {savedAddresses.length > 0 && (
          <View style={{ gap: 8, marginBottom: 10 }}>
            {savedAddresses.map((addr) => (
              <TouchableOpacity
                key={addr.id}
                onPress={() => setSelectedId(addr.id)}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: selectedId === addr.id ? theme.primary : theme.border,
                    borderWidth: selectedId === addr.id ? 2 : 1,
                  },
                ]}
              >
                <Text style={{ fontWeight: '800', color: theme.text }}>
                  {addr.label} · {addr.fullName}
                </Text>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>
                  {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => setSelectedId('new')}
              style={[
                styles.optionCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: selectedId === 'new' ? theme.primary : theme.border,
                  borderWidth: selectedId === 'new' ? 2 : 1,
                },
              ]}
            >
              <Text style={{ fontWeight: '700', color: theme.primary }}>
                + Add / Pick New Address on OpenStreetMap
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {selectedId === 'new' && (
          <View>
            <OsmAddressPicker
              latitude={lat}
              longitude={lng}
              onSelectLocation={(nextLat, nextLng, resolved) => {
                setLat(nextLat);
                setLng(nextLng);
                if (resolved?.line1) setLine1(resolved.line1);
                if (resolved?.city) setCity(resolved.city);
                if (resolved?.state) setStateName(resolved.state);
                if (resolved?.pincode) setPincode(resolved.pincode);
              }}
            />

            <View
              style={[
                styles.formCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <TextInput
                value={label}
                onChangeText={setLabel}
                placeholder="Label (Home / Office / Warehouse)"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Receiver Full Name"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone Number"
                keyboardType="phone-pad"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <TextInput
                value={line1}
                onChangeText={setLine1}
                placeholder="House No, Street, Landmark"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="City"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
                />
                <TextInput
                  value={stateName}
                  onChangeText={setStateName}
                  placeholder="State"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
                />
              </View>
              <TextInput
                value={pincode}
                onChangeText={setPincode}
                placeholder="Pincode"
                keyboardType="numeric"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
            </View>
          </View>
        )}

        <Text style={[styles.heading, { color: theme.text, marginTop: 14 }]}>2. Payment Method</Text>

        <TouchableOpacity
          onPress={() => setPaymentMethod('razorpay_test')}
          style={[
            styles.optionCard,
            {
              backgroundColor: theme.surface,
              borderColor: paymentMethod === 'razorpay_test' ? theme.primary : theme.border,
              borderWidth: paymentMethod === 'razorpay_test' ? 2 : 1,
            },
          ]}
        >
          <View style={styles.rowGap}>
            <CreditCard size={18} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: theme.text }}>
                Razorpay Test Mode (UPI / Cards / Netbanking)
              </Text>
              <Text style={{ fontSize: 11, color: theme.textMuted }}>
                Verified server-side with Razorpay Test Order + HMAC signature
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setPaymentMethod('cod')}
          style={[
            styles.optionCard,
            {
              backgroundColor: theme.surface,
              borderColor: paymentMethod === 'cod' ? theme.primary : theme.border,
              borderWidth: paymentMethod === 'cod' ? 2 : 1,
              marginTop: 8,
            },
          ]}
        >
          <View style={styles.rowGap}>
            <Truck size={18} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: theme.text }}>
                Cash / Pay on Delivery
              </Text>
              <Text style={{ fontSize: 11, color: theme.textMuted }}>
                Pay when your AquaPure purifier or parts are delivered
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Summary */}
        <View
          style={[
            styles.summaryCard,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sumRow}>
            <Text style={{ color: theme.textMuted }}>Items ({items.length})</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              ₹{subtotal.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={{ color: theme.textMuted }}>Shipping</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
            </Text>
          </View>
          <View style={[styles.sumRow, { marginTop: 6 }]}>
            <Text style={{ color: theme.text, fontSize: 16, fontWeight: '800' }}>Total</Text>
            <Text style={{ color: theme.primary, fontSize: 18, fontWeight: '800' }}>
              ₹{totalAmount.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handlePlaceOrder}
          disabled={placing}
          style={[styles.placeBtn, { backgroundColor: theme.primary }]}
        >
          <ShieldCheck size={18} color="#FFF" />
          <Text style={{ color: '#FFF', fontSize: 15, fontWeight: '800' }}>
            {placing
              ? 'Processing...'
              : paymentMethod === 'razorpay_test'
              ? `Pay ₹${totalAmount.toLocaleString('en-IN')} (Razorpay Test)`
              : `Place Order · ₹${totalAmount.toLocaleString('en-IN')}`}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Razorpay Test Checkout WebView Modal */}
      <Modal visible={Boolean(rzpCheckoutHtml)} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
          <View style={styles.rzpBar}>
            <Text style={{ fontWeight: '800', color: '#0F172A' }}>Razorpay Test Checkout</Text>
            <TouchableOpacity onPress={() => setRzpCheckoutHtml(null)}>
              <X size={22} color="#0F172A" />
            </TouchableOpacity>
          </View>
          {rzpCheckoutHtml && (
            <WebView
              source={{ html: rzpCheckoutHtml }}
              onMessage={async (ev) => {
                try {
                  const msg = JSON.parse(ev.nativeEvent.data);
                  setRzpCheckoutHtml(null);
                  if (msg.event === 'success' && pendingAddress) {
                    const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
                    const verifyRes = await fetch(`${apiBase}/api/razorpay-verify`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(msg.response),
                    });
                    const vData = await verifyRes.json();
                    if (!verifyRes.ok || !vData.verified) {
                      router.replace({
                        pathname: '/payment-result',
                        params: {
                          status: 'failed',
                          reason: 'Signature verification failed.',
                        },
                      });
                      return;
                    }
                    await finalizeOrder(
                      pendingAddress,
                      'razorpay_test',
                      'paid',
                      msg.response.razorpay_order_id,
                      msg.response.razorpay_payment_id
                    );
                  } else {
                    router.replace({
                      pathname: '/payment-result',
                      params: {
                        status: 'failed',
                        reason:
                          msg.error?.description || 'Razorpay test payment cancelled or failed.',
                      },
                    });
                  }
                } catch {
                  setRzpCheckoutHtml(null);
                }
              }}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  optionCard: { borderRadius: 18, padding: 15 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  formCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 9 },
  input: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 6,
    marginTop: 14,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  placeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 14,
  },
  rzpBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
});
