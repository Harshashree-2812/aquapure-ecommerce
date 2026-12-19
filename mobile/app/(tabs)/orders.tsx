import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Package, Wrench } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { sendRemoteNotificationAlert } from '@/src/services/notifications';
import { cardShadow } from '@/src/theme/colors';
import {
  createServiceBooking,
  subscribeUserBookings,
  subscribeUserOrders,
} from '@/src/services/storeService';
import type { Order, ServiceBooking } from '@/src/types';

const TRACKING_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'] as const;
const SERVICE_TYPES: { id: ServiceBooking['serviceType']; label: string }[] = [
  { id: 'installation', label: 'New Installation' },
  { id: 'ro_service', label: 'RO Full Service' },
  { id: 'filter_replacement', label: 'Filter Change' },
  { id: 'repair', label: 'Repair' },
  { id: 'amc', label: 'Annual AMC' },
];

export default function OrdersAndServiceScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { user } = useAuth();

  const [tab, setTab] = useState<'orders' | 'service'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  const [serviceType, setServiceType] =
    useState<ServiceBooking['serviceType']>('ro_service');
  const [productName, setProductName] = useState('AquaPure Neo RO+UV+UF+TDS 12L Purifier');
  const [preferredDate, setPreferredDate] = useState('2026-12-20');
  const [preferredSlot, setPreferredSlot] = useState('10:00 AM - 01:00 PM');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [issueNotes, setIssueNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }
    const u1 = subscribeUserOrders(user.uid, setOrders);
    const u2 = subscribeUserBookings(user.uid, setBookings);
    return () => {
      u1();
      u2();
    };
  }, [user]);

  const handleBookService = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!addressLine.trim() || !city.trim() || !pincode.trim()) {
      Alert.alert('Address Required', 'Please fill your address, city, and pincode.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createServiceBooking({
        userId: user.uid,
        customerName: user.name,
        customerPhone: user.phone,
        customerEmail: user.email,
        serviceType,
        productName: productName.trim(),
        preferredDate: preferredDate.trim(),
        preferredSlot,
        address: {
          id: `srv-${Date.now()}`,
          label: 'Service Address',
          fullName: user.name,
          phone: user.phone,
          line1: addressLine.trim(),
          city: city.trim(),
          state: 'India',
          pincode: pincode.trim(),
        },
        issueNotes: issueNotes.trim(),
      });
      void sendRemoteNotificationAlert({
        toEmail: user.email,
        toPhone: user.phone,
        subject: `Service Booking (${created.bookingId})`,
        message: `Your AquaPure ${serviceType.replace('_', ' ')} request for ${productName.trim()} on ${preferredDate.trim()} (${preferredSlot}) has been received.`,
      });
      Alert.alert('Booking Created', `Service Booking ${created.bookingId} submitted.`);
      setIssueNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.center}>
          <Package size={46} color={theme.primary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Sign in to view Orders &amp; Service
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/auth/login')}
            style={[styles.btn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Sign In / Register</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* Segment Switch */}
      <View style={styles.segmentWrap}>
        <View
          style={[
            styles.segmentBar,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => setTab('orders')}
            style={[
              styles.segBtn,
              tab === 'orders' && { backgroundColor: theme.primary },
            ]}
          >
            <Package size={15} color={tab === 'orders' ? '#FFF' : theme.textMuted} />
            <Text
              style={{
                fontWeight: '700',
                fontSize: 13,
                color: tab === 'orders' ? '#FFF' : theme.textMuted,
              }}
            >
              Orders ({orders.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setTab('service')}
            style={[
              styles.segBtn,
              tab === 'service' && { backgroundColor: theme.primary },
            ]}
          >
            <Wrench size={15} color={tab === 'service' ? '#FFF' : theme.textMuted} />
            <Text
              style={{
                fontWeight: '700',
                fontSize: 13,
                color: tab === 'service' ? '#FFF' : theme.textMuted,
              }}
            >
              Service ({bookings.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'orders' ? (
          orders.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
                No orders yet
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4 }}>
                Your placed orders and live delivery status will appear here.
              </Text>
            </View>
          ) : (
            orders.map((order) => {
              const stepIdx = TRACKING_STEPS.indexOf(
                order.status as (typeof TRACKING_STEPS)[number]
              );
              return (
                <View
                  key={order.id}
                  style={[
                    styles.card,
                    cardShadow(theme, 'sm'),
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View>
                      <Text style={{ fontWeight: '800', color: theme.primary, fontSize: 14 }}>
                        {order.orderId}
                      </Text>
                      <Text style={{ fontSize: 11, color: theme.textMuted }}>
                        {new Date(order.createdAt).toLocaleString()} · {order.orderType.toUpperCase()}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: theme.aquaSoft }]}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: theme.primaryDark }}>
                        {order.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  {order.items.map((i) => (
                    <Text key={i.productId} style={{ fontSize: 12, color: theme.text, marginTop: 3 }}>
                      • {i.name} × {i.quantity} (₹{i.lineTotal.toLocaleString('en-IN')})
                    </Text>
                  ))}

                  {/* 5-step Live Tracking Bar */}
                  {order.status !== 'cancelled' && (
                    <View style={styles.trackerRow}>
                      {TRACKING_STEPS.map((st, idx) => {
                        const done = idx <= stepIdx;
                        return (
                          <View key={st} style={styles.stepCol}>
                            <CheckCircle2
                              size={15}
                              color={done ? theme.success : theme.border}
                            />
                            <Text
                              style={{
                                fontSize: 9,
                                fontWeight: done ? '700' : '500',
                                color: done ? theme.text : theme.textMuted,
                                textTransform: 'capitalize',
                              }}
                            >
                              {st}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  )}

                  <View style={styles.cardFoot}>
                    <Text style={{ fontSize: 12, color: theme.textMuted }}>
                      Payment: {order.paymentStatus.toUpperCase()}
                    </Text>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: theme.text }}>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              );
            })
          )
        ) : (
          <View style={{ gap: 14 }}>
            {/* Book Service Form */}
            <View
              style={[
                styles.card,
                cardShadow(theme, 'sm'),
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.formTitle, { color: theme.text }]}>
                Book RO Technician Service
              </Text>
              <View style={styles.typeWrap}>
                {SERVICE_TYPES.map((st) => (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => setServiceType(st.id)}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor:
                          serviceType === st.id ? theme.primary : theme.background,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: serviceType === st.id ? '#FFF' : theme.text,
                      }}
                    >
                      {st.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                value={productName}
                onChangeText={setProductName}
                placeholder="Purifier Model Name"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <View style={styles.twoCol}>
                <TextInput
                  value={preferredDate}
                  onChangeText={setPreferredDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    { flex: 1, color: theme.text, borderColor: theme.border },
                  ]}
                />
                <TextInput
                  value={preferredSlot}
                  onChangeText={setPreferredSlot}
                  placeholder="Time Slot"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    { flex: 1, color: theme.text, borderColor: theme.border },
                  ]}
                />
              </View>
              <TextInput
                value={addressLine}
                onChangeText={setAddressLine}
                placeholder="House / Street Address"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <View style={styles.twoCol}>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="City"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    { flex: 1, color: theme.text, borderColor: theme.border },
                  ]}
                />
                <TextInput
                  value={pincode}
                  onChangeText={setPincode}
                  placeholder="Pincode"
                  keyboardType="numeric"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    { flex: 1, color: theme.text, borderColor: theme.border },
                  ]}
                />
              </View>
              <TextInput
                value={issueNotes}
                onChangeText={setIssueNotes}
                placeholder="Issue notes (e.g., low water flow, high TDS)"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
              <TouchableOpacity
                onPress={handleBookService}
                disabled={submitting}
                style={[styles.btn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '800' }}>
                  {submitting ? 'Submitting...' : 'Confirm Service Booking'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Existing Bookings */}
            {bookings.map((b) => (
              <View
                key={b.id}
                style={[
                  styles.card,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={{ fontWeight: '800', color: theme.primary }}>{b.bookingId}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.success }}>
                    {b.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', color: theme.text, marginTop: 4 }}>
                  {b.productName}
                </Text>
                <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>
                  {b.preferredDate} · {b.preferredSlot}
                </Text>
                {b.technicianName ? (
                  <Text style={{ fontSize: 12, color: theme.primary, marginTop: 4 }}>
                    Assigned Technician: {b.technicianName}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '800' },
  segmentWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  segmentBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  emptyBox: { padding: 36, alignItems: 'center' },
  card: { borderRadius: 20, borderWidth: 1, padding: 16 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  trackerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#CBD5E1',
  },
  stepCol: { alignItems: 'center', gap: 3 },
  cardFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  formTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  typeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  typeChip: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    marginBottom: 8,
  },
  twoCol: { flexDirection: 'row', gap: 8 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
});
