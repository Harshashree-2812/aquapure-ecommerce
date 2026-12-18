import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { ProductCard } from '@/src/components/ProductCard';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { cardShadow } from '@/src/theme/colors';
import { PRODUCT_CATEGORIES } from '@/src/types';

export default function CatalogScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const { theme } = useAppTheme();
  const { products } = useCart();
  const { isApprovedDealer } = useAuth();

  const [search, setSearch] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<{
    paramKey: string | undefined;
    value: string;
  } | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');

  const selectedCategory =
    categoryOverride && categoryOverride.paramKey === params.category
      ? categoryOverride.value
      : params.category || 'All';

  const setSelectedCategory = (cat: string) => {
    setCategoryOverride({ paramKey: params.category, value: cat });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.active === false) return false;
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && queryOk;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => (isApprovedDealer ? a.dealerPrice - b.dealerPrice : a.price - b.price)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) => (isApprovedDealer ? b.dealerPrice - a.dealerPrice : b.price - a.price)
      );
    }
    return list;
  }, [products, search, selectedCategory, sortBy, isApprovedDealer]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {isApprovedDealer ? 'Wholesale Catalog' : 'Product Catalog'}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted }}>
          {filtered.length} of {products.length} items
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Search size={16} color={theme.primary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search purifiers, RO, UV, pumps, filters..."
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text }]}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={16} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() =>
            setSortBy((s) =>
              s === 'default' ? 'price_asc' : s === 'price_asc' ? 'price_desc' : 'default'
            )
          }
          style={[
            styles.sortBtn,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <SlidersHorizontal size={15} color={theme.primary} />
          <Text style={{ fontSize: 11, fontWeight: '800', color: theme.primary }}>
            {sortBy === 'default' ? 'Sort' : sortBy === 'price_asc' ? '₹ Low' : '₹ High'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {['All', ...PRODUCT_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: active ? '#FFFFFF' : theme.text,
                }}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Grid List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={{ width: '48.5%' }}>
            <ProductCard product={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
              No matching products
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4 }}>
              Try another keyword or clear your category filter.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    height: 44,
  },
  input: { flex: 1, fontSize: 13 },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 12,
    height: 44,
  },
  chipsScroll: { maxHeight: 44, marginBottom: 10 },
  chipsContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  chip: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 28, paddingTop: 4 },
  row: { justifyContent: 'space-between' },
  empty: { padding: 40, alignItems: 'center' },
});
