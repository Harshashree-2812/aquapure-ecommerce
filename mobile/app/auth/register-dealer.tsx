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

export default function RegisterDealerScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { registerDealer } = useAuth();

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (
      !businessName.trim() ||
      !ownerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !gstNumber.trim() ||
      !city.trim() ||
      password.length < 6
    ) {
      Alert.alert(
        'Incomplete Application',
        'Please complete business name, owner, email, phone, GSTIN, city, and password (6+ chars).'
      );
      return;
    }

    setLoading(true);
    try {
      await registerDealer({
        businessName,
        ownerName,
        email,
        phone,
        gstNumber,
        city,
        state: stateName || 'India',
        address: address || city,
        password,
      });
      Alert.alert(
        'Application Submitted',
        'Your dealer account is pending Admin approval. Once approved, wholesale pricing unlocks automatically.'
      );
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert(
        'Registration Failed',
        err instanceof Error ? err.message : 'Unable to submit dealer application'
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
          <Text style={[styles.title, { color: theme.text }]}>Wholesale Dealer Application</Text>
          <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 4 }}>
            Submit your GSTIN and business details for Admin verification.
          </Text>

          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Business / Agency Name"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Owner / Authorized Person Name"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Business Email"
            keyboardType="email-address"
            autoCapitalize="none"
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
            value={gstNumber}
            onChangeText={setGstNumber}
            placeholder="GSTIN (e.g. 27AABCH1234F1Z5)"
            autoCapitalize="characters"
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
            value={address}
            onChangeText={setAddress}
            placeholder="Warehouse / Shop Address"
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

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[styles.btn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
              {loading ? 'Submitting...' : 'Submit Dealer Application'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 32 },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 11 },
  title: { fontSize: 19, fontWeight: '800' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  btn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
});
