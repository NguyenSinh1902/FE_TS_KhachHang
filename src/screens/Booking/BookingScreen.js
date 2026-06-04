import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  StatusBar, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import DatePicker from 'react-native-date-picker';
import { Calendar, Clock, Users, FileText } from 'lucide-react-native';
import customerApi from '../../api/customerApi';
import { useAuth } from '../../context/AuthContext';

const BookingScreen = ({ navigation }) => {
  const { customer } = useAuth();
  
  // State
  const [date, setDate] = useState(new Date());
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openTimePicker, setOpenTimePicker] = useState(false);
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  // Formatting helpers
  const formatDate = (d) => {
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };
  
  const formatTime = (d) => {
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const handleBooking = async () => {
    if (guests < 1) { Alert.alert('Lỗi', 'Số lượng khách phải lớn hơn 0'); return; }
    
    // Kiểm tra giờ đến (phải là tương lai)
    const now = new Date();
    if (date < now) {
      Alert.alert('Lỗi', 'Vui lòng chọn thời gian trong tương lai');
      return;
    }

    setLoading(true);
    try {
      // Format thời gian thành dạng Local (không có Z ở cuối) để BE map đúng với LocalDateTime
      const pad = (n) => n.toString().padStart(2, '0');
      const localTimeStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;

      await customerApi.bookTable({
        thoiGianDat: localTimeStr,
        soLuongNguoi: guests,
        ghiChu: note.trim(),
        sdtKhachHang: customer?.soDienThoai,
        tenKhachHang: customer?.hoTen || 'Khách hàng'
      });
      
      Alert.alert(
        'Đã gửi yêu cầu! 🎉', 
        'Quán sẽ kiểm tra và xác nhận bàn cho bạn trong chốc lát.',
        [{ text: 'Xem lịch sử', onPress: () => navigation.navigate('HistoryTab') }]
      );
    } catch (e) {
      Alert.alert('Đặt bàn thất bại', e.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#ECFDF5', '#D1FAE5', '#F8FAFC']} style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đặt Bàn</Text>
        <Text style={styles.headerSubtitle}>Gửi yêu cầu giữ bàn trước khi đến quán</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        
        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Người đặt</Text>
          <Text style={styles.infoName}>{customer?.hoTen || 'Khách hàng'}</Text>
          <Text style={styles.infoPhone}>{customer?.soDienThoai}</Text>
        </View>

        <View style={styles.formCard}>
          
          {/* Ngày */}
          <Text style={styles.label}>Ngày đến</Text>
          <Pressable style={styles.pickerBox} onPress={() => setOpenDatePicker(true)}>
            <Calendar size={20} color="#059669" />
            <Text style={styles.pickerText}>{formatDate(date)}</Text>
          </Pressable>
          <DatePicker
            modal
            mode="date"
            open={openDatePicker}
            date={date}
            minimumDate={new Date()}
            onConfirm={(d) => { setOpenDatePicker(false); setDate(d); }}
            onCancel={() => setOpenDatePicker(false)}
            title="Chọn ngày đến"
            confirmText="Xác nhận"
            cancelText="Hủy"
          />

          {/* Giờ */}
          <Text style={styles.label}>Giờ đến</Text>
          <Pressable style={styles.pickerBox} onPress={() => setOpenTimePicker(true)}>
            <Clock size={20} color="#059669" />
            <Text style={styles.pickerText}>{formatTime(date)}</Text>
          </Pressable>
          <DatePicker
            modal
            mode="time"
            open={openTimePicker}
            date={date}
            onConfirm={(d) => { setOpenTimePicker(false); setDate(d); }}
            onCancel={() => setOpenTimePicker(false)}
            title="Chọn giờ đến"
            confirmText="Xác nhận"
            cancelText="Hủy"
          />

          {/* Số lượng người */}
          <Text style={styles.label}>Số lượng khách</Text>
          <View style={styles.guestRow}>
            <View style={styles.guestDisplay}>
              <Users size={20} color="#059669" />
              <Text style={styles.guestText}>{guests} người</Text>
            </View>
            <View style={styles.guestControls}>
              <Pressable style={styles.controlBtn} onPress={() => setGuests(Math.max(1, guests - 1))}>
                <Text style={styles.controlIcon}>-</Text>
              </Pressable>
              <Pressable style={styles.controlBtn} onPress={() => setGuests(guests + 1)}>
                <Text style={styles.controlIcon}>+</Text>
              </Pressable>
            </View>
          </View>

          {/* Ghi chú */}
          <Text style={styles.label}>Yêu cầu đặc biệt (Không bắt buộc)</Text>
          <View style={styles.noteBox}>
            <FileText size={20} color="#94A3B8" style={{ marginTop: 12 }} />
            <TextInput
              style={styles.noteInput}
              placeholder="VD: Cần ghế em bé, ngồi gần cửa sổ..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              value={note}
              onChangeText={setNote}
              textAlignVertical="top"
            />
          </View>

        </View>

        <Pressable 
          style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]} 
          onPress={handleBooking}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>Gửi Yêu Cầu Đặt Bàn</Text>}
        </Pressable>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: '#064E3B' },
  headerSubtitle: { fontSize: 14, color: '#059669', fontWeight: '500', marginTop: 4 },
  
  container: { paddingHorizontal: 24 },
  
  infoCard: { 
    backgroundColor: '#059669', borderRadius: 16, padding: 20, 
    shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
    marginBottom: 24 
  },
  infoLabel: { color: '#A7F3D0', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  infoName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  infoPhone: { color: '#D1FAE5', fontSize: 14, marginTop: 4 },

  formCard: { 
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, 
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 20, elevation: 4,
    marginBottom: 24
  },
  label: { fontSize: 13, fontWeight: '700', color: '#475569', marginBottom: 10, marginTop: 16 },
  
  pickerBox: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', 
    borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 14, padding: 16, gap: 12
  },
  pickerText: { fontSize: 16, fontWeight: '700', color: '#1E293B', flex: 1 },

  guestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  guestDisplay: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', 
    paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, gap: 10, flex: 1, marginRight: 16
  },
  guestText: { fontSize: 16, fontWeight: '800', color: '#047857' },
  guestControls: { flexDirection: 'row', gap: 8 },
  controlBtn: { 
    width: 46, height: 46, backgroundColor: '#F1F5F9', borderRadius: 12, 
    justifyContent: 'center', alignItems: 'center' 
  },
  controlIcon: { fontSize: 24, fontWeight: '600', color: '#475569' },

  noteBox: { 
    flexDirection: 'row', backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', 
    borderRadius: 14, paddingHorizontal: 16, gap: 10
  },
  noteInput: { flex: 1, height: 80, fontSize: 15, color: '#1E293B', fontWeight: '500', paddingTop: 14 },

  submitBtn: { 
    backgroundColor: '#059669', borderRadius: 16, paddingVertical: 18, alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' }
});

export default BookingScreen;
