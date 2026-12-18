import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { Building2, Droplets, User } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { isFirebaseConfigured } from '@/src/services/firebase';
import { cardShadow } from '@/src/theme/colors';

export default function LoginScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { login, loginDevPreview } = useAuth();

  const [role, setRole] = useState<'customer' | 'dealer'>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Credentials', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password, role);
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Sign In Failed', err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleDevLogin = async (previewRole: 'customer' | 'dealer', approved = true) => {
    await loginDevPreview(previewRole, approved);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.brandBox}>
          <View style={[styles.iconWrap, { backgroundColor: theme.primary }]}>
            <Droplets size={34} color="#FFF" />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>AquaPure Account</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center' }}>
            Customer retail shopping &amp; B2B Wholesale Dealer portal
          </Text>
        </View>

        {/* Role Selector */}
        <View
          style={[
            styles.roleBar,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => setRole('customer')}
            style={[styles.roleBtn, role === 'customer' && { backgroundColor: theme.primary }]}
          >
            <User size={15} color={role === 'customer' ? '#FFF' : theme.textMuted} />
            <Text
              style={{
                fontWeight: '700',
                color: role === 'customer' ? '#FFF' : theme.textMuted,
              }}
            >
              Customer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setRole('dealer')}
            style={[styles.roleBtn, role === 'dealer' && { backgroundColor: theme.primary }]}
          >
            <Building2 size={15} color={role === 'dealer' ? '#FFF' : theme.textMuted} />
            <Text
              style={{
                fontWeight: '700',
                color: role === 'dealer' ? '#FFF' : theme.textMuted,
              }}
            >
              Wholesale Dealer
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.card,
            cardShadow(theme, 'sm'),
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
              {loading ? 'Signing in...' : `Sign In as ${role === 'dealer' ? 'Dealer' : 'Customer'}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              router.push(
                role === 'dealer' ? '/auth/register-dealer' : '/auth/register-customer'
              )
            }
            style={styles.linkBtn}
          >
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>
              {role === 'dealer'
                ? 'New Distributor? Apply for Dealer Account →'
                : 'New Customer? Create Account →'}
            </Text>
          </TouchableOpacity>
        </View>

        {!isFirebaseConfigured && (
          <View
            style={[
              styles.devCard,
              { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            ]}
          >
            <Text style={{ fontWeight: '800', color: theme.primaryDark, fontSize: 13 }}>
              Dev Preview Mode (No Firebase .env yet)
            </Text>
            <Text style={{ fontSize: 11, color: theme.textMuted, marginTop: 3 }}>
              Test Customer &amp; Dealer workflows locally before adding Firebase credentials:
            </Text>
            <View style={{ gap: 8, marginTop: 10 }}>
              <TouchableOpacity
                onPress={() => handleDevLogin('customer')}
                style={[styles.devBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>
                  Preview as Customer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDevLogin('dealer', true)}
                style={[styles.devBtn, { backgroundColor: '#7C3AED' }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>
                  Preview as Approved Dealer (Wholesale Prices)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDevLogin('dealer', false)}
                style={[styles.devBtn, { backgroundColor: '#D97706' }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>
                  Preview as Pending Dealer
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 14 },
  brandBox: { alignItems: 'center', marginTop: 8, marginBottom: 4 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 23, fontWeight: '800', letterSpacing: -0.3 },
  roleBar: { flexDirection: 'row', borderWidth: 1, borderRadius: 16, padding: 4, gap: 4 },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 11 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  primaryBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  linkBtn: { alignItems: 'center', paddingVertical: 6 },
  devCard: { borderRadius: 20, borderWidth: 1, padding: 16 },
  devBtn: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
});
