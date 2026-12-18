import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { resolveProductImage } from '@/src/data/productImages';
import { cardShadow } from '@/src/theme/colors';

export default function CartScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { user, isApprovedDealer } = useAuth();
  const { items, subtotal, retailSavings, updateQty, removeFromCart } = useCart();

  const shippingFee = subtotal === 0 || subtotal >= 2000 || isApprovedDealer ? 0 : 149;
  const total = subtotal + shippingFee;

  const handleProceed = () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    router.push('/checkout');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {isApprovedDealer ? 'Dealer Bulk Cart' : 'Shopping Cart'}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted }}>{items.length} item(s)</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <ShoppingBag size={52} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Your cart is empty</Text>
          <Text style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center' }}>
            Explore 56+ water purifiers, RO systems, pumps & genuine filters.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/catalog')}
            style={[styles.shopBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Browse Catalog</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.list}>
            {items.map(({ product, quantity }) => {
              const unitPrice = isApprovedDealer ? product.dealerPrice : product.price;
              const minQty = isApprovedDealer ? product.minDealerQty : 1;
              return (
                <View
                  key={product.id}
                  style={[
                    styles.itemCard,
                    cardShadow(theme, 'sm'),
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Image
                    source={resolveProductImage(product.id, product.imageUrl)}
                    style={[styles.thumb, { backgroundColor: theme.surfaceAlt }]}
                    resizeMode="contain"
                  />
                  <View style={styles.info}>
                    <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
                      {product.name}
                    </Text>
                    <Text style={{ fontSize: 11, color: theme.textMuted }}>
                      {product.sku} · ₹{unitPrice.toLocaleString('en-IN')} each
                      {isApprovedDealer ? ` (MOQ ${minQty})` : ''}
                    </Text>

                    <View style={styles.controlsRow}>
                      <View style={[styles.qtyBox, { borderColor: theme.border }]}>
                        <TouchableOpacity
                          onPress={() => updateQty(product.id, quantity - 1)}
                          style={styles.qtyBtn}
                        >
                          <Minus size={14} color={theme.text} />
                        </TouchableOpacity>
                        <Text style={[styles.qtyVal, { color: theme.text }]}>{quantity}</Text>
                        <TouchableOpacity
                          onPress={() => updateQty(product.id, quantity + 1)}
                          style={styles.qtyBtn}
                        >
                          <Plus size={14} color={theme.text} />
                        </TouchableOpacity>
                      </View>

                      <Text style={[styles.lineTotal, { color: theme.text }]}>
                        ₹{(unitPrice * quantity).toLocaleString('en-IN')}
                      </Text>

                      <TouchableOpacity onPress={() => removeFromCart(product.id)}>
                        <Trash2 size={18} color={theme.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { backgroundColor: theme.surface, borderTopColor: theme.border },
            ]}
          >
            {retailSavings > 0 && (
              <View style={styles.sumRow}>
                <Text style={{ color: theme.success, fontSize: 12, fontWeight: '700' }}>
                  Dealer Wholesale Savings
                </Text>
                <Text style={{ color: theme.success, fontSize: 12, fontWeight: '700' }}>
                  -₹{retailSavings.toLocaleString('en-IN')}
                </Text>
              </View>
            )}
            <View style={styles.sumRow}>
              <Text style={{ color: theme.textMuted, fontSize: 13 }}>Subtotal</Text>
              <Text style={{ color: theme.text, fontWeight: '600' }}>
                ₹{subtotal.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.sumRow}>
              <Text style={{ color: theme.textMuted, fontSize: 13 }}>Shipping</Text>
              <Text style={{ color: theme.text, fontWeight: '600' }}>
                {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
              </Text>
            </View>
            <View style={[styles.sumRow, { marginTop: 4 }]}>
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '800' }}>Total</Text>
              <Text style={{ color: theme.primary, fontSize: 18, fontWeight: '800' }}>
                ₹{total.toLocaleString('en-IN')}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleProceed}
              style={[styles.checkoutBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: '#FFF', fontSize: 15, fontWeight: '800' }}>
                {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  shopBtn: { paddingHorizontal: 22, paddingVertical: 13, borderRadius: 14, marginTop: 6 },
  list: { padding: 16, gap: 12 },
  itemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  thumb: { width: 80, height: 80, borderRadius: 14 },
  info: { flex: 1, justifyContent: 'space-between' },
  itemName: { fontSize: 13, fontWeight: '700' },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  qtyVal: { paddingHorizontal: 8, fontWeight: '700', fontSize: 13 },
  lineTotal: { fontSize: 15, fontWeight: '800' },
  footer: {
    borderTopWidth: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    gap: 6,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  checkoutBtn: {
    marginTop: 10,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
});
