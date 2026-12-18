import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Bell,
  Building2,
  Droplets,
  Filter,
  Gauge,
  GlassWater,
  Moon,
  Package,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Waves,
  Wrench,
} from 'lucide-react-native';
import { ProductCard } from '@/src/components/ProductCard';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { subscribeUserNotifications } from '@/src/services/storeService';
import { cardShadow } from '@/src/theme/colors';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/src/types';

function CategoryIcon({
  category,
  color,
}: {
  category: ProductCategory;
  color: string;
}) {
  switch (category) {
    case 'Water Purifiers':
      return <Droplets size={19} color={color} />;
    case 'RO Systems':
      return <Gauge size={19} color={color} />;
    case 'UV Purifiers':
      return <Sun size={19} color={color} />;
    case 'Water Dispensers':
      return <GlassWater size={19} color={color} />;
    case 'Water Pumps':
      return <Waves size={19} color={color} />;
    case 'Filters':
      return <Filter size={19} color={color} />;
    case 'Replacement Parts':
      return <Wrench size={19} color={color} />;
    case 'Accessories':
      return <Package size={19} color={color} />;
  }
}

const CATEGORY_TINTS: Record<ProductCategory, { bg: string; fg: string }> = {
  'Water Purifiers': { bg: '#CCFBF1', fg: '#0F766E' },
  'RO Systems': { bg: '#E0F2FE', fg: '#0369A1' },
  'UV Purifiers': { bg: '#FEF3C7', fg: '#B45309' },
  'Water Dispensers': { bg: '#E0E7FF', fg: '#4338CA' },
  'Water Pumps': { bg: '#CFFAFE', fg: '#0E7490' },
  Filters: { bg: '#DCFCE7', fg: '#15803D' },
  'Replacement Parts': { bg: '#FCE7F3', fg: '#BE185D' },
  Accessories: { bg: '#F3E8FF', fg: '#7E22CE' },
};

export default function HomeScreen() {
  const router = useRouter();
  const { theme, isDark, toggleTheme } = useAppTheme();
  const { user, dealerProfile, isApprovedDealer } = useAuth();
  const { products } = useCart();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      return;
    }
    return subscribeUserNotifications(user.uid, (list) => {
      setUnreadCount(list.filter((n) => !n.read).length);
    });
  }, [user]);

  const activeUnread = user ? unreadCount : 0;
  const featured = products.filter((p) => p.featured).slice(0, 8);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={[styles.logoOuter, { backgroundColor: theme.aquaSoft }]}>
              <View style={[styles.logoBox, { backgroundColor: theme.primary }]}>
                <Droplets size={20} color="#FFFFFF" />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={[styles.brandName, { color: theme.text }]}>AquaPure</Text>
                <View style={[styles.livePill, { backgroundColor: theme.aquaSoft }]}>
                  <Text style={[styles.livePillText, { color: theme.primaryDark }]}>PURE RO</Text>
                </View>
              </View>
              <Text style={[styles.brandTag, { color: theme.textMuted }]} numberOfLines={1}>
                {isApprovedDealer
                  ? `Dealer Wholesale · ${dealerProfile?.businessName}`
                  : user
                  ? `Hello, ${user.name.split(' ')[0]} · Stay Hydrated`
                  : 'Mineral RO · UV · Commercial Purifiers'}
              </Text>
            </View>
          </View>

          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[
                styles.iconBtn,
                cardShadow(theme, 'sm'),
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              {isDark ? <Sun size={18} color="#FBBF24" /> : <Moon size={18} color={theme.text} />}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/notifications')}
              style={[
                styles.iconBtn,
                cardShadow(theme, 'sm'),
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Bell size={18} color={theme.text} />
              {activeUnread > 0 && (
                <View style={styles.notifDot}>
                  <Text style={styles.notifDotText}>{activeUnread}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Dealer Approval Banner */}
        {user?.role === 'dealer' && dealerProfile && (
          <View
            style={[
              styles.dealerBanner,
              cardShadow(theme, 'sm'),
              {
                backgroundColor: isApprovedDealer ? '#ECFDF5' : '#FFFBEB',
                borderColor: isApprovedDealer ? '#A7F3D0' : '#FDE68A',
              },
            ]}
          >
            <View
              style={[
                styles.dealerBadgeIcon,
                { backgroundColor: isApprovedDealer ? '#D1FAE5' : '#FEF3C7' },
              ]}
            >
              <Building2 size={18} color={isApprovedDealer ? '#047857' : '#B45309'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontWeight: '800',
                  fontSize: 13,
                  color: isApprovedDealer ? '#065F46' : '#92400E',
                }}
              >
                {isApprovedDealer
                  ? 'Wholesale Pricing Active'
                  : `Dealer Status: ${dealerProfile.approvalStatus.toUpperCase()}`}
              </Text>
              <Text style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                {isApprovedDealer
                  ? 'You are viewing exclusive dealer wholesale prices and bulk MOQs.'
                  : 'Admin approval is pending. Retail prices are shown until approved.'}
              </Text>
            </View>
          </View>
        )}

        {/* Search Shortcut */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/(tabs)/catalog')}
          style={[
            styles.searchBar,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={[styles.searchIconPill, { backgroundColor: theme.aquaSoft }]}>
            <Search size={15} color={theme.primaryDark} />
          </View>
          <Text style={{ flex: 1, color: theme.textMuted, fontSize: 13, fontWeight: '500' }}>
            Search RO purifiers, UV, filters...
          </Text>
          <View style={[styles.filterHint, { backgroundColor: theme.background }]}>
            <SlidersHorizontal size={13} color={theme.primary} />
          </View>
        </TouchableOpacity>

        {/* Bright Light-Theme Hero Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bannerScroll}
          contentContainerStyle={{ paddingRight: 8 }}
        >
          <View
            style={[
              styles.heroCard,
              cardShadow(theme, 'md'),
              {
                backgroundColor: theme.dark ? '#134E4A' : '#E6FFFA',
                borderColor: theme.dark ? '#2DD4BF' : '#99F6E4',
              },
            ]}
          >
            <View style={[styles.decoCircleLg, { backgroundColor: 'rgba(13, 148, 136, 0.10)' }]} />
            <View style={[styles.decoCircleSm, { backgroundColor: 'rgba(6, 182, 212, 0.14)' }]} />
            <View>
              <View style={[styles.heroPill, { backgroundColor: '#FFFFFF' }]}>
                <Sparkles size={12} color="#0D9488" />
                <Text style={[styles.heroPillText, { color: '#0F766E' }]}>2026 FLAGSHIP SERIES</Text>
              </View>
              <Text style={[styles.heroTitle, { color: theme.dark ? '#F0FDFA' : '#0F172A' }]}>
                Copper + Alkaline RO+UV Purifiers
              </Text>
              <Text style={[styles.heroSub, { color: theme.dark ? '#CCFBF1' : '#334155' }]}>
                Save up to 30% on smart home purifiers. Free delivery above ₹2,000.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/catalog')}
              style={[styles.heroBtn, { backgroundColor: '#0D9488' }]}
            >
              <Text style={styles.heroBtnText}>Shop 56 Products</Text>
              <ArrowRight size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.heroCard,
              cardShadow(theme, 'md'),
              {
                backgroundColor: theme.dark ? '#0C4A6E' : '#EFF8FF',
                borderColor: theme.dark ? '#38BDF8' : '#BAE6FD',
              },
            ]}
          >
            <View style={[styles.decoCircleLg, { backgroundColor: 'rgba(2, 132, 199, 0.10)' }]} />
            <View style={[styles.decoCircleSm, { backgroundColor: 'rgba(56, 189, 248, 0.16)' }]} />
            <View>
              <View style={[styles.heroPill, { backgroundColor: '#FFFFFF' }]}>
                <Wrench size={12} color="#0284C7" />
                <Text style={[styles.heroPillText, { color: '#0369A1' }]}>DOORSTEP SERVICE</Text>
              </View>
              <Text style={[styles.heroTitle, { color: theme.dark ? '#F0F9FF' : '#0F172A' }]}>
                Same-Day RO Filter & AMC Service
              </Text>
              <Text style={[styles.heroSub, { color: theme.dark ? '#BAE6FD' : '#334155' }]}>
                Certified technicians for installation, membrane swap & TDS calibration.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/orders')}
              style={[styles.heroBtn, { backgroundColor: '#0284C7' }]}
            >
              <Text style={styles.heroBtnText}>Book Technician</Text>
              <ArrowRight size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.heroCard,
              cardShadow(theme, 'md'),
              {
                backgroundColor: theme.dark ? '#451A03' : '#FFFBEB',
                borderColor: theme.dark ? '#FBBF24' : '#FDE68A',
              },
            ]}
          >
            <View style={[styles.decoCircleLg, { backgroundColor: 'rgba(217, 119, 6, 0.10)' }]} />
            <View style={[styles.decoCircleSm, { backgroundColor: 'rgba(245, 158, 11, 0.16)' }]} />
            <View>
              <View style={[styles.heroPill, { backgroundColor: '#FFFFFF' }]}>
                <ShieldCheck size={12} color="#B45309" />
                <Text style={[styles.heroPillText, { color: '#B45309' }]}>DEALER WHOLESALE</Text>
              </View>
              <Text style={[styles.heroTitle, { color: theme.dark ? '#FEF3C7' : '#0F172A' }]}>
                Partner With AquaPure B2B
              </Text>
              <Text style={[styles.heroSub, { color: theme.dark ? '#FDE68A' : '#475569' }]}>
                Register with GST for bulk wholesale margins up to 35% off MRP.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/auth/register-dealer')}
              style={[styles.heroBtn, { backgroundColor: '#B45309' }]}
            >
              <Text style={styles.heroBtnText}>Dealer Portal</Text>
              <ArrowRight size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Shop by Category</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/catalog')}
            style={[styles.seeAllPill, { backgroundColor: theme.aquaSoft }]}
          >
            <Text style={{ color: theme.primaryDark, fontWeight: '800', fontSize: 11 }}>
              See All
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.catGrid}>
          {PRODUCT_CATEGORIES.map((cat) => {
            const tint = CATEGORY_TINTS[cat];
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.82}
                onPress={() =>
                  router.push({ pathname: '/(tabs)/catalog', params: { category: cat } })
                }
                style={[
                  styles.catCard,
                  cardShadow(theme, 'sm'),
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={[styles.catIconBox, { backgroundColor: tint.bg }]}>
                  <CategoryIcon category={cat} color={tint.fg} />
                </View>
                <Text style={[styles.catText, { color: theme.text }]} numberOfLines={2}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Featured Products */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Featured Purifiers & Gear</Text>
          <View style={[styles.skuPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: '700' }}>
              {products.length} SKUs
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          {featured.map((item) => (
            <View key={item.id} style={styles.gridCol}>
              <ProductCard product={item} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  logoOuter: {
    padding: 4,
    borderRadius: 16,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  livePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  livePillText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
  brandTag: { fontSize: 11, marginTop: 1 },
  topActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifDotText: { color: '#FFF', fontSize: 9, fontWeight: '800' },
  dealerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
  },
  dealerBadgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 16,
  },
  searchIconPill: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterHint: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerScroll: { marginBottom: 20 },
  heroCard: {
    width: 292,
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginRight: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  decoCircleLg: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 999,
    right: -32,
    top: -36,
  },
  decoCircleSm: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 999,
    right: 36,
    bottom: -24,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 10,
  },
  heroPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },
  heroTitle: { fontSize: 18, fontWeight: '800', lineHeight: 23, marginBottom: 6 },
  heroSub: { fontSize: 12, lineHeight: 17, marginBottom: 14 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  heroBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 2,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  seeAllPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  skuPill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 20,
  },
  catCard: {
    width: '23.4%',
    minHeight: 86,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catText: { fontSize: 10, fontWeight: '700', textAlign: 'center', lineHeight: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCol: { width: '48.5%' },
});
