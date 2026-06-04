import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import authApi from '../../api/authApi';

const PhoneScreen = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    const cleaned = phone.replace(/\s/g, '');
    if (!cleaned || cleaned.length < 9) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại hợp lệ');
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.checkPhone(cleaned);
      // BE trả về: { status: 'NEW' | 'EXISTS' }
      const status = result?.status || result?.data?.status;
      if (status === 'NEW') {
        navigation.navigate('Register', { phone: cleaned });
      } else {
        navigation.navigate('Login', { phone: cleaned });
      }
    } catch (e) {
      Alert.alert('Lỗi kết nối', e.message || 'Không thể kết nối tới máy chủ');
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (text) => {
    // Chỉ cho nhập số
    const nums = text.replace(/[^0-9]/g, '');
    setPhone(nums);
  };

  return (
    <LinearGradient colors={['#ECFDF5', '#D1FAE5', '#A7F3D0']} style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>

        {/* Logo / Brand */}
        <View style={styles.brandSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🍵</Text>
          </View>
          <Text style={styles.brandName}>MatchTea</Text>
          <Text style={styles.brandTagline}>Đặt món & Tích điểm dễ dàng</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Chào mừng bạn!</Text>
          <Text style={styles.cardSubtitle}>Nhập số điện thoại để bắt đầu</Text>

          <View style={styles.inputWrapper}>
            <View style={styles.prefixBadge}>
              <Text style={styles.prefixText}>🇻🇳 +84</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="09x xxx xxxx"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={formatPhone}
              maxLength={11}
              returnKeyType="done"
              onSubmitEditing={handleContinue}
              autoFocus
            />
          </View>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }, (!phone || phone.length < 9) && styles.btnDisabled]}
            onPress={handleContinue}
            disabled={loading || phone.length < 9}
          >
            {loading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.btnText}>Tiếp tục →</Text>
            }
          </Pressable>

          <Text style={styles.terms}>
            Bằng cách tiếp tục, bạn đồng ý với{' '}
            <Text style={styles.termsLink}>Điều khoản dịch vụ</Text>
            {' '}của MatchTea
          </Text>
        </View>

        {/* Decorative dots */}
        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={[styles.dot, i === 0 && styles.dotActive]} />
          ))}
        </View>

      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  brandSection: { alignItems: 'center', marginBottom: 40 },
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.25, shadowRadius: 20, elevation: 12,
    marginBottom: 16,
  },
  logoEmoji: { fontSize: 38 },
  brandName: { fontSize: 32, fontWeight: '900', color: '#064E3B', letterSpacing: -1 },
  brandTagline: { fontSize: 15, color: '#059669', fontWeight: '500', marginTop: 6 },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 10,
  },
  cardTitle: { fontSize: 24, fontWeight: '900', color: '#1E293B', marginBottom: 6 },
  cardSubtitle: { fontSize: 15, color: '#64748B', marginBottom: 28, fontWeight: '500' },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 20,
    overflow: 'hidden',
  },
  prefixBadge: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    backgroundColor: '#F1F5F9',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  prefixText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    paddingHorizontal: 16,
    paddingVertical: 16,
    letterSpacing: 1,
  },

  btn: {
    backgroundColor: '#059669',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    shadowColor: '#059669',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 20,
  },
  btnDisabled: { backgroundColor: '#A7F3D0', shadowOpacity: 0 },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },

  terms: { fontSize: 12, color: '#94A3B8', textAlign: 'center', lineHeight: 18 },
  termsLink: { color: '#059669', fontWeight: '700' },

  dotsRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 32, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#A7F3D0' },
  dotActive: { width: 24, backgroundColor: '#059669' },
});

export default PhoneScreen;
