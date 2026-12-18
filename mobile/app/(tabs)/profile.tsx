import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Building2,
  Gift,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { isFirebaseConfigured } from '@/src/services/firebase';
import { cardShadow } from '@/src/theme/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const { theme, isDark, toggleTheme } = useAppTheme();
  const { user, dealerProfile, isApprovedDealer, logout } = useAuth();

  const handleShareReferral = async () => {
    const code = user?.referralCode || 'AQUAPURE500';
    try {
      await Share.share({
        message: `Get pure drinking water with AquaPure! Use my referral code ${code} for ₹500 off your first RO purifier.`,
      });
    } catch {
      Alert.alert('Referral Code', `Share code: ${code}`);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.text }]}>Account &amp; Preferences</Text>

        {/* User Card */}
        <View
          style={[
            styles.card,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {user ? (
            <View style={styles.userRow}>
              <View style={[styles.avatar, { backgroundColor: theme.aquaSoft }]}>
                <User size={26} color={theme.primaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: theme.text }}>
                  {user.name}
                </Text>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>{user.email}</Text>
                <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '700', marginTop: 2 }}>
                  Role: {user.role.toUpperCase()}
                  {dealerProfile ? ` (${dealerProfile.approvalStatus.toUpperCase()})` : ''}
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: theme.text }}>
                You are browsing as Guest
              </Text>
              <Text style={{ fontSize: 12, color: theme.textMuted }}>
                Sign in as a Customer or Wholesale Dealer to place orders, track deliveries, and
                book RO service.
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/auth/login')}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                <LogIn size={16} color="#FFF" />
                <Text style={{ color: '#FFF', fontWeight: '700' }}>Customer / Dealer Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Dealer Status Details */}
        {user?.role === 'dealer' && dealerProfile && (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Building2 size={18} color={theme.primary} />
                <Text style={{ fontWeight: '800', color: theme.text }}>
                  {dealerProfile.businessName}
                </Text>
              </View>
              <Text
                style={{
                  fontWeight: '800',
                  fontSize: 12,
                  color: isApprovedDealer ? theme.success : theme.warning,
                }}
              >
                {dealerProfile.approvalStatus.toUpperCase()}
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 6 }}>
              GSTIN: {dealerProfile.gstNumber} · {dealerProfile.city}, {dealerProfile.state}
            </Text>
          </View>
        )}

        {/* Bonus Referral Card */}
        <TouchableOpacity
          onPress={handleShareReferral}
          style={[
            styles.card,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.rowGap}>
              <Gift size={20} color={theme.primary} />
              <View>
                <Text style={{ fontWeight: '800', color: theme.text }}>
                  Refer &amp; Earn ₹500
                </Text>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>
                  Code: {user?.referralCode || 'AQUAPURE500'} (Tap to share)
                </Text>
              </View>
            </View>
            <Text style={{ fontWeight: '800', color: theme.primary, fontSize: 12 }}>SHARE</Text>
          </View>
        </TouchableOpacity>

        {/* Settings */}
        <View
          style={[
            styles.card,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border, gap: 14 },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.rowGap}>
              <Moon size={18} color={theme.primary} />
              <Text style={{ fontWeight: '600', color: theme.text }}>Dark Mode</Text>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>

          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={styles.rowBetween}
          >
            <View style={styles.rowGap}>
              <Bell size={18} color={theme.primary} />
              <Text style={{ fontWeight: '600', color: theme.text }}>Notifications Center</Text>
            </View>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>Open →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/auth/register-dealer')}
            style={styles.rowBetween}
          >
            <View style={styles.rowGap}>
              <Building2 size={18} color={theme.primary} />
              <Text style={{ fontWeight: '600', color: theme.text }}>
                Apply as Wholesale Dealer
              </Text>
            </View>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>Register →</Text>
          </TouchableOpacity>
        </View>

        {/* Firebase Env Status */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowGap}>
            <ShieldCheck
              size={18}
              color={isFirebaseConfigured ? theme.success : theme.warning}
            />
            <Text style={{ fontWeight: '700', color: theme.text, fontSize: 13 }}>
              {isFirebaseConfigured
                ? 'Firebase Live Connected'
                : 'Dev Fallback Mode (Set mobile/.env for Live Firestore)'}
            </Text>
          </View>
        </View>

        {user && (
          <TouchableOpacity
            onPress={logout}
            style={[styles.logoutBtn, { borderColor: theme.danger }]}
          >
            <LogOut size={16} color={theme.danger} />
            <Text style={{ color: theme.danger, fontWeight: '800' }}>Sign Out</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, marginBottom: 4 },
  card: { borderRadius: 20, borderWidth: 1, padding: 16 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
  },
});
