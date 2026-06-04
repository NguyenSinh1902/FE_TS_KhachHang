import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  StatusBar, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import authApi from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

const GENDER_OPTIONS = [
  { value: 'NAM', label: '👨 Nam' },
  { value: 'NU', label: '👩 Nữ' },
  { value: 'KHAC', label: '🧑 Khác' },
];

const RegisterScreen = ({ navigation, route }) => {
  const { phone } = route.params || {};
  const { saveSession } = useAuth();

  const [form, setForm] = useState({
    hoTen: '',
    email: '',
    matKhau: '',
    confirmPassword: '',
    gioiTinh: 'NAM',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const validate = () => {
    if (!form.hoTen.trim()) return 'Vui lòng nhập họ tên';
    if (!form.email.includes('@')) return 'Email không hợp lệ';
    if (form.matKhau.length < 6) return 'Mật khẩu tối thiểu 6 ký tự';
    if (form.matKhau !== form.confirmPassword) return 'Mật khẩu xác nhận không khớp';
    return null;
  };

  const handleRegister = async () => {
    const error = validate();
    if (error) { Alert.alert('Thiếu thông tin', error); return; }

    setLoading(true);
    try {
      const result = await authApi.register({
        soDienThoai: phone,
        hoTen: form.hoTen.trim(),
        email: form.email.trim(),
        matKhau: form.matKhau,
        gioiTinh: form.gioiTinh,
      });
      const tok = result?.token || result?.data?.token;
      const info = result?.khachHang || result?.data?.khachHang || result?.data || result;
      if (tok) {
        await saveSession(tok, info);
      } else {
        Alert.alert('Thành công!', 'Tài khoản đã được tạo. Vui lòng đăng nhập.', [
          { text: 'OK', onPress: () => navigation.navigate('Login', { phone }) },
        ]);
      }
    } catch (e) {
      Alert.alert('Đăng ký thất bại', e.message || 'Vui lòng kiểm tra lại thông tin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#ECFDF5', '#D1FAE5', '#A7F3D0']} style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>

        <View style={styles.headerSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>✨</Text>
          </View>
          <Text style={styles.title}>Tạo tài khoản</Text>
          <Text style={styles.subtitle}>Điền thông tin để bắt đầu tích điểm</Text>
          <View style={styles.phoneBadge}>
            <Text style={styles.phoneBadgeText}>📱 {phone}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {/* Họ Tên */}
          <Text style={styles.label}>Họ và tên *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nguyễn Văn An"
            placeholderTextColor="#94A3B8"
            value={form.hoTen}
            onChangeText={v => update('hoTen', v)}
            returnKeyType="next"
          />

          {/* Email */}
          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            placeholder="email@gmail.com"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.email}
            onChangeText={v => update('email', v)}
            returnKeyType="next"
          />

          {/* Giới tính */}
          <Text style={styles.label}>Giới tính</Text>
          <View style={styles.genderRow}>
            {GENDER_OPTIONS.map(opt => (
              <Pressable
                key={opt.value}
                style={[styles.genderBtn, form.gioiTinh === opt.value && styles.genderBtnActive]}
                onPress={() => update('gioiTinh', opt.value)}
              >
                <Text style={[styles.genderText, form.gioiTinh === opt.value && styles.genderTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Mật khẩu */}
          <Text style={styles.label}>Mật khẩu *</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1, borderWidth: 0, marginBottom: 0 }]}
              placeholder="Tối thiểu 6 ký tự"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={form.matKhau}
              onChangeText={v => update('matKhau', v)}
            />
            <Pressable onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
              <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
            </Pressable>
          </View>

          {/* Xác nhận mật khẩu */}
          <Text style={styles.label}>Xác nhận mật khẩu *</Text>
          <TextInput
            style={[styles.input, form.confirmPassword && form.matKhau !== form.confirmPassword && styles.inputError]}
            placeholder="Nhập lại mật khẩu"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
            value={form.confirmPassword}
            onChangeText={v => update('confirmPassword', v)}
          />
          {form.confirmPassword !== '' && form.matKhau !== form.confirmPassword && (
            <Text style={styles.errorHint}>⚠️ Mật khẩu không khớp</Text>
          )}

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.btnText}>Tạo tài khoản 🎉</Text>
            }
          </Pressable>
        </View>

      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },

  backBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
  },
  backIcon: { fontSize: 22, color: '#064E3B', fontWeight: '700' },

  headerSection: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 14, elevation: 7, marginBottom: 12,
  },
  logoEmoji: { fontSize: 30 },
  title: { fontSize: 26, fontWeight: '900', color: '#064E3B', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#059669', fontWeight: '500', marginBottom: 12 },
  phoneBadge: {
    backgroundColor: '#ECFDF5', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  phoneBadgeText: { fontSize: 14, fontWeight: '700', color: '#047857' },

  card: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, elevation: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#475569', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0',
    fontSize: 16, fontWeight: '600', color: '#1E293B', paddingHorizontal: 16, paddingVertical: 14,
    marginBottom: 18,
  },
  inputError: { borderColor: '#FCA5A5', backgroundColor: '#FFF5F5' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0',
    marginBottom: 18, overflow: 'hidden',
    paddingRight: 8,
  },
  eyeBtn: { paddingHorizontal: 8 },

  genderRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  genderBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12,
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center',
  },
  genderBtnActive: { backgroundColor: '#ECFDF5', borderColor: '#059669' },
  genderText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  genderTextActive: { color: '#047857', fontWeight: '800' },

  errorHint: { fontSize: 12, color: '#EF4444', marginTop: -14, marginBottom: 14, fontWeight: '600' },

  btn: {
    backgroundColor: '#059669', borderRadius: 16, paddingVertical: 17, alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6, marginTop: 4,
  },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
});

export default RegisterScreen;
