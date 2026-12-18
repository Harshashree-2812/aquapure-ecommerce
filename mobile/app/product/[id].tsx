import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Minus, Plus, ShoppingCart, Star, X, ZoomIn, ZoomOut } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { resolveProductImage } from '@/src/data/productImages';
import { cardShadow } from '@/src/theme/colors';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useAppTheme();
  const { products, addToCart } = useCart();
  const { isApprovedDealer } = useAuth();

  const product = products.find((p) => p.id === id);
  const [qty, setQty] = useState(
    product && isApprovedDealer ? product.minDealerQty : 1
  );
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1.4);
  const [addedBanner, setAddedBanner] = useState(false);

  if (!product) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.center}>
          <Text style={{ color: theme.text, fontWeight: '700' }}>Product not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const activePrice = isApprovedDealer ? product.dealerPrice : product.price;
  const minQty = isApprovedDealer ? product.minDealerQty : 1;

  const handleAdd = () => {
    addToCart(product, Math.max(minQty, qty));
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 1800);
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Product Image with Tap-to-Zoom */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setZoomScale(1.4);
            setZoomOpen(true);
          }}
          style={[styles.heroImageWrap, { backgroundColor: theme.surfaceAlt }]}
        >
          <Image
            source={resolveProductImage(product.id, product.imageUrl)}
            style={styles.heroImage}
            resizeMode="contain"
          />
          <View style={[styles.zoomHint, { backgroundColor: theme.surface }]}>
            <ZoomIn size={14} color={theme.primary} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.primary }}>
              Tap to Zoom
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 }}>
              {product.category.toUpperCase()} · {product.sku}
            </Text>
            <View style={styles.ratingRow}>
              <Star size={14} color="#F59E0B" fill="#F59E0B" />
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 12 }}>
                {product.rating ?? 4.8} ({product.reviewCount ?? 40})
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{product.name}</Text>

          {/* Price Block */}
          <View
            style={[
              styles.priceCard,
              cardShadow(theme, 'sm'),
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
              <Text style={[styles.price, { color: theme.primary }]}>
                ₹{activePrice.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.mrp, { color: theme.textMuted }]}>
                MRP ₹{product.mrp.toLocaleString('en-IN')}
              </Text>
            </View>
            {isApprovedDealer ? (
              <Text style={{ color: theme.copper, fontWeight: '700', fontSize: 12, marginTop: 4 }}>
                Approved Dealer Wholesale Price · Min Order Qty: {product.minDealerQty}
              </Text>
            ) : (
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4 }}>
                Dealer wholesale price available for registered partners
              </Text>
            )}
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                marginTop: 4,
                color: product.stock > 0 ? theme.success : theme.danger,
              }}
            >
              {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Out of Stock'}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
          <Text style={[styles.desc, { color: theme.textMuted }]}>{product.description}</Text>

          {/* Specifications */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Technical Specifications</Text>
          <View
            style={[
              styles.specsCard,
              cardShadow(theme, 'sm'),
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {Object.entries(product.specs ?? {}).map(([k, v]) => (
              <View key={k} style={[styles.specRow, { borderBottomColor: theme.border }]}>
                <Text style={{ color: theme.textMuted, fontSize: 12, flex: 1 }}>{k}</Text>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: 12,
                    fontWeight: '700',
                    flex: 1,
                    textAlign: 'right',
                  }}
                >
                  {v}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky CTA */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}
      >
        <View style={[styles.qtyBox, { borderColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => setQty((q) => Math.max(minQty, q - 1))}
            style={styles.qtyBtn}
          >
            <Minus size={16} color={theme.text} />
          </TouchableOpacity>
          <Text style={{ fontWeight: '800', color: theme.text, paddingHorizontal: 10 }}>
            {qty}
          </Text>
          <TouchableOpacity
            onPress={() => setQty((q) => Math.min(product.stock, q + 1))}
            style={styles.qtyBtn}
          >
            <Plus size={16} color={theme.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleAdd}
          disabled={product.stock <= 0}
          style={[
            styles.addBtn,
            { backgroundColor: addedBanner ? theme.success : theme.primary },
          ]}
        >
          {addedBanner ? (
            <>
              <Check size={18} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>Added to Cart</Text>
            </>
          ) : (
            <>
              <ShoppingCart size={18} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>
                Add · ₹{(activePrice * qty).toLocaleString('en-IN')}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {addedBanner && (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/cart')}
            style={[styles.goCartBtn, { borderColor: theme.primary }]}
          >
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 }}>Cart →</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Image Zoom Modal */}
      <Modal visible={zoomOpen} transparent animationType="fade">
        <View style={styles.modalBg}>
          <TouchableOpacity style={styles.modalClose} onPress={() => setZoomOpen(false)}>
            <X size={24} color="#FFF" />
          </TouchableOpacity>
          <Image
            source={resolveProductImage(product.id, product.imageUrl)}
            style={[styles.zoomImage, { transform: [{ scale: zoomScale }] }]}
            resizeMode="contain"
          />
          <View style={styles.zoomControls}>
            <TouchableOpacity
              onPress={() => setZoomScale((s) => Math.max(1, s - 0.35))}
              style={styles.zoomCtrlBtn}
            >
              <ZoomOut size={20} color="#FFF" />
            </TouchableOpacity>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>
              {Math.round(zoomScale * 100)}%
            </Text>
            <TouchableOpacity
              onPress={() => setZoomScale((s) => Math.min(2.6, s + 0.35))}
              style={styles.zoomCtrlBtn}
            >
              <ZoomIn size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 24 },
  heroImageWrap: {
    height: 295,
    margin: 16,
    marginBottom: 4,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
    position: 'relative',
  },
  heroImage: { width: '100%', height: '100%' },
  zoomHint: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  content: { padding: 16, gap: 10 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontSize: 21, fontWeight: '800', lineHeight: 27, letterSpacing: -0.3 },
  priceCard: { borderRadius: 18, borderWidth: 1, padding: 16 },
  price: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  mrp: { fontSize: 14, textDecorationLine: 'line-through' },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  desc: { fontSize: 13, lineHeight: 20 },
  specsCard: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  qtyBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12 },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 10 },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  goCartBtn: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12 },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalClose: { position: 'absolute', top: 52, right: 20, zIndex: 10, padding: 8 },
  zoomImage: { width: '88%', height: '65%' },
  zoomControls: {
    position: 'absolute',
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 99,
  },
  zoomCtrlBtn: { padding: 4 },
});
