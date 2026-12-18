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
import { useAuth } from '@/src/context/AuthContext';
import { useAppTheme } from '@/src/context/ThemeContext';

export default function RegisterCustomerScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { registerCustomer } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      Alert.alert(
        'Check Details',
        'Please enter name, email, phone, and a password of at least 6 characters.'
      );
      return;
    }
    setLoading(true);
    try {
      await registerCustomer({ name, email, phone, password, referredBy });
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert(
        'Registration Failed',
        err instanceof Error ? err.message : 'Unable to register'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.title, { color: theme.text }]}>Create Customer Account</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Full Name"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Mobile Number (+91 ...)"
            keyboardType="phone-pad"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password (min 6 chars)"
            secureTextEntry
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={referredBy}
            onChangeText={setReferredBy}
            placeholder="Referral Code (Optional)"
            autoCapitalize="characters"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[styles.btn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
              {loading ? 'Creating Account...' : 'Register & Start Shopping'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18 },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 11 },
  title: { fontSize: 19, fontWeight: '800', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  btn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
});
