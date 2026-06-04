import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  StatusBar, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import authApi from '../../api/authApi';

// Máy trạng thái: step 1 = nhập email, step 2 = nhập OTP, step 3 = đặt mật khẩu mới
const ForgotPasswordScreen = ({ navigation, route }) => {
  const { phone } = route.params || {};
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email.includes('@')) { Alert.alert('Lỗi', 'Email không hợp lệ'); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword({ soDienThoai: phone, email });
      setStep(2);
    } catch (e) {
      Alert.alert('Lỗi', e.message || 'Không thể gửi OTP. Kiểm tra lại email.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = () => {
    if (!otp || otp.length < 4) { Alert.alert('Lỗi', 'Vui lòng nhập mã OTP'); return; }
    setStep(3);
  };

  const handleResetPassword = async () => {
    if (newPassword.length < 6) { Alert.alert('Lỗi', 'Mật khẩu tối thiểu 6 ký tự'); return; }
    if (newPassword !== confirmPassword) { Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword({ soDienThoai: phone, email, otp, matKhauMoi: newPassword });
      Alert.alert('Thành công! 🎉', 'Tài khoản đã được kích hoạt và cập nhật mật khẩu. Vui lòng đăng nhập.', [
        { text: 'Đăng nhập', onPress: () => navigation.navigate('Login', { phone }) },
      ]);
    } catch (e) {
      Alert.alert('Lỗi', e.message || 'OTP không hợp lệ hoặc đã hết hạn');
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = [
    { icon: '📱', title: 'Liên kết Email', subtitle: `Tài khoản của bạn (${phone}) chưa được liên kết Email.\nVui lòng nhập Email để nhận OTP.` },
    { icon: '🔐', title: 'Nhập mã OTP', subtitle: `Mã đã được gửi đến ${email}` },
    { icon: '🔑', title: 'Mật khẩu mới', subtitle: 'Tạo mật khẩu để đăng nhập App' },
  ];

  const current = stepTitles[step - 1];

  return (
    <LinearGradient colors={['#ECFDF5', '#D1FAE5', '#A7F3D0']} style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <Pressable style={styles.backBtn} onPress={() => step > 1 ? setStep(s => s - 1) : navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>

        {/* Step indicator */}
        <View style={styles.stepRow}>
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <View style={[styles.stepCircle, s <= step && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, s <= step && styles.stepNumActive]}>{s}</Text>
              </View>
              {s < 3 && <View style={[styles.stepLine, s < step && styles.stepLineActive]} />}
            </React.Fragment>
          ))}
        </View>

        <View style={styles.headerSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>{current.icon}</Text>
          </View>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.subtitle}>{current.subtitle}</Text>
        </View>

        <View style={styles.card}>
          {/* Step 1: Email */}
          {step === 1 && (
            <>
              <Text style={styles.label}>Địa chỉ Email</Text>
              <TextInput
                style={styles.input}
                placeholder="email@gmail.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                autoFocus
              />
              <Pressable style={styles.btn} onPress={handleSendOTP} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Gửi mã OTP 📨</Text>}
              </Pressable>
            </>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <>
              <Text style={styles.label}>Mã OTP (6 chữ số)</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                placeholder="• • • • • •"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                autoFocus
              />
              <Text style={styles.resendHint}>
                Không nhận được? {' '}
                <Text style={styles.resendLink} onPress={handleSendOTP}>Gửi lại</Text>
              </Text>
              <Pressable style={styles.btn} onPress={handleVerifyOTP}>
                <Text style={styles.btnText}>Xác nhận OTP ✅</Text>
              </Pressable>
            </>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <>
              <Text style={styles.label}>Mật khẩu mới</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, { flex: 1, borderWidth: 0, marginBottom: 0 }]}
                  placeholder="Tối thiểu 6 ký tự"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  autoFocus
                />
                <Pressable onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
                  <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
                </Pressable>
              </View>

              <Text style={[styles.label, { marginTop: 14 }]}>Xác nhận mật khẩu</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <Pressable style={styles.btn} onPress={handleResetPassword} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Đặt mật khẩu mới 🔑</Text>}
              </Pressable>
            </>
          )}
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

  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  stepCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center',
  },
  stepCircleActive: { backgroundColor: '#059669' },
  stepNum: { fontSize: 15, fontWeight: '800', color: '#94A3B8' },
  stepNumActive: { color: '#FFFFFF' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#E2E8F0', marginHorizontal: 6 },
  stepLineActive: { backgroundColor: '#059669' },

  headerSection: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 14, elevation: 7, marginBottom: 12,
  },
  logoEmoji: { fontSize: 30 },
  title: { fontSize: 24, fontWeight: '900', color: '#064E3B', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#059669', fontWeight: '500', textAlign: 'center', paddingHorizontal: 20 },

  card: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, elevation: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#475569', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0',
    fontSize: 16, fontWeight: '600', color: '#1E293B', paddingHorizontal: 16, paddingVertical: 14,
    marginBottom: 20,
  },
  otpInput: { fontSize: 28, fontWeight: '900', letterSpacing: 8, textAlign: 'center' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0',
    marginBottom: 18, paddingRight: 8,
  },
  eyeBtn: { paddingHorizontal: 8 },

  resendHint: { fontSize: 13, color: '#64748B', textAlign: 'center', marginBottom: 20 },
  resendLink: { color: '#059669', fontWeight: '700' },

  btn: {
    backgroundColor: '#059669', borderRadius: 16, paddingVertical: 17, alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
});

export default ForgotPasswordScreen;
