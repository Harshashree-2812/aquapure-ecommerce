import React, { useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Star } from 'lucide-react-native';
import { resolveProductImage } from '../data/productImages';
import { useAppTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { cardShadow } from '../theme/colors';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { isApprovedDealer } = useAuth();
  const { addToCart } = useCart();
  const [scale] = useState(() => new Animated.Value(1));

  const displayPrice = isApprovedDealer ? product.dealerPrice : product.price;
  const discountPct = Math.round(((product.mrp - displayPrice) / product.mrp) * 100);

  const animateAdd = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.94, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    addToCart(product);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        cardShadow(theme, 'sm'),
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          transform: [{ scale }],
        },
      ]}
    >
      <Pressable
        onPress={() => router.push(`/product/${product.id}`)}
        style={styles.pressable}
      >
        <View style={[styles.imageWrap, { backgroundColor: theme.surfaceAlt }]}>
          <Image
            source={resolveProductImage(product.id, product.imageUrl)}
            style={styles.image}
            resizeMode="contain"
          />
          {discountPct > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.aquaSoft }]}>
              <Text style={[styles.badgeText, { color: theme.primaryDark }]}>
                {discountPct}% OFF
              </Text>
            </View>
          )}
          {isApprovedDealer && (
            <View style={[styles.dealerTag, { backgroundColor: theme.copperSoft }]}>
              <Text style={[styles.badgeText, { color: theme.copper }]}>
                MOQ {product.minDealerQty}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.topMeta}>
            <Text style={[styles.category, { color: theme.primary }]} numberOfLines={1}>
              {product.category}
            </Text>
            <View style={[styles.ratingPill, { backgroundColor: theme.copperSoft }]}>
              <Star size={10} color="#D97706" fill="#D97706" />
              <Text style={[styles.ratingText, { color: theme.copper }]}>
                {product.rating ?? 4.7}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {product.name}
          </Text>

          <View style={styles.priceRow}>
            <View>
              <Text style={[styles.price, { color: theme.text }]}>
                ₹{displayPrice.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.mrp, { color: theme.textMuted }]}>
                ₹{product.mrp.toLocaleString('en-IN')}
              </Text>
            </View>

            <TouchableOpacity
              onPress={animateAdd}
              disabled={product.stock <= 0}
              style={[
                styles.addBtn,
                { backgroundColor: product.stock > 0 ? theme.primary : theme.textMuted },
              ]}
              activeOpacity={0.82}
            >
              <Plus size={17} color="#FFFFFF" strokeWidth={2.6} />
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  pressable: {
    flex: 1,
  },
  imageWrap: {
    height: 138,
    margin: 7,
    marginBottom: 0,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  dealerTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  body: {
    paddingHorizontal: 11,
    paddingTop: 9,
    paddingBottom: 12,
    gap: 5,
  },
  topMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  category: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    flex: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 99,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    minHeight: 36,
  },
  priceRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  mrp: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
