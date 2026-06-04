import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  StatusBar, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import authApi from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

const LoginScreen = ({ navigation, route }) => {
  const { phone } = route.params || {};
  const { saveSession } = useAuth();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!password || password.length < 6) {
      Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu (tối thiểu 6 ký tự)');
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.login({ soDienThoai: phone, matKhau: password });
      const tok = result?.token || result?.data?.token;
      const info = result?.khachHang || result?.data?.khachHang || result?.data || result;
      if (tok) {
        const customerData = { ...info, soDienThoai: phone };
        await saveSession(tok, customerData);
        // Navigation sẽ tự redirect qua App.js khi token thay đổi
      } else {
        Alert.alert('Lỗi', 'Đăng nhập thất bại. Vui lòng thử lại.');
      }
    } catch (e) {
      Alert.alert('Đăng nhập thất bại', e.message || 'Sai mật khẩu hoặc tài khoản không tồn tại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#ECFDF5', '#D1FAE5', '#A7F3D0']} style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>

        <View style={styles.headerSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>👋</Text>
          </View>
          <Text style={styles.title}>Chào trở lại!</Text>
          <Text style={styles.subtitle}>Đăng nhập với số điện thoại</Text>
          <View style={styles.phoneBadge}>
            <Text style={styles.phoneBadgeText}>📱 {phone}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Mật khẩu</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu của bạn"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              autoFocus
            />
            <Pressable onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
              <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.btnText}>Đăng nhập</Text>
            }
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>hoặc</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            style={({ pressed }) => [styles.forgotBtn, pressed && { opacity: 0.7 }]}
            onPress={() => navigation.navigate('ForgotPassword', { phone })}
          >
            <Text style={styles.forgotIcon}>🔑</Text>
            <Text style={styles.forgotText}>Lấy lại mật khẩu / Kích hoạt tài khoản</Text>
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
    justifyContent: 'center', alignItems: 'center', marginBottom: 32,
  },
  backIcon: { fontSize: 22, color: '#064E3B', fontWeight: '700' },

  headerSection: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 16, elevation: 8, marginBottom: 16,
  },
  logoEmoji: { fontSize: 34 },
  title: { fontSize: 28, fontWeight: '900', color: '#064E3B', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#059669', fontWeight: '500', marginBottom: 16 },
  phoneBadge: {
    backgroundColor: '#ECFDF5', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  phoneBadgeText: { fontSize: 15, fontWeight: '700', color: '#047857' },

  card: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, elevation: 8 },
  label: { fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1.5, borderColor: '#E2E8F0',
    marginBottom: 20, overflow: 'hidden',
  },
  input: { flex: 1, fontSize: 16, fontWeight: '600', color: '#1E293B', paddingHorizontal: 16, paddingVertical: 16 },
  eyeBtn: { paddingHorizontal: 16 },

  btn: {
    backgroundColor: '#059669', borderRadius: 16, paddingVertical: 17, alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6, marginBottom: 20,
  },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },

  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
  dividerText: { paddingHorizontal: 12, fontSize: 13, color: '#94A3B8', fontWeight: '600' },

  forgotBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F0FDF4', borderRadius: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: '#A7F3D0', gap: 8,
  },
  forgotIcon: { fontSize: 16 },
  forgotText: { fontSize: 14, fontWeight: '700', color: '#047857' },
});

export default LoginScreen;
