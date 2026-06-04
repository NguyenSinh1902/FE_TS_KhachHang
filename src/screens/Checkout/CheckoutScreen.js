import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, StatusBar,
  TextInput, Alert, ActivityIndicator, FlatList
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ArrowLeft, MapPin, CreditCard, Banknote, Clock, ShoppingBag } from 'lucide-react-native';
import { useCart } from '../../context/CartContext';
import customerApi from '../../api/customerApi';
import DatePicker from 'react-native-date-picker';
import MapPreview from './components/MapPreview';

const CheckoutScreen = ({ navigation }) => {
  const { cart, getTotal, clearCart, updateQuantity, removeFromCart } = useCart();
  
  const [orderType, setOrderType] = useState('GIAO_HANG'); // 'GIAO_HANG' | 'MANG_VE'
  const [paymentMethod, setPaymentMethod] = useState('TIEN_MAT'); // 'TIEN_MAT' | 'CHUYEN_KHOAN'
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [pickupTime, setPickupTime] = useState(new Date(Date.now() + 30 * 60000)); // Default 30 mins later
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [destination, setDestination] = useState(null);

  useEffect(() => {
    if (!address || address.trim() === '' || destination) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      searchAddress(address);
    }, 800);
    return () => clearTimeout(timer);
  }, [address]);

  const searchAddress = async (text) => {
    setIsSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&format=json&limit=5&countrycodes=vn`;
      const res = await fetch(url, { headers: { 'User-Agent': 'MatchTeaApp' }});
      const data = await res.json();
      setSuggestions(data || []);
    } catch (e) {
      console.log('Search error', e);
    } finally {
      setIsSearching(false);
    }
  };

  const selectSuggestion = (item) => {
    setAddress(item.display_name);
    setDestination({
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      name: item.display_name
    });
    setSuggestions([]);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Lỗi', 'Giỏ hàng đang trống');
      return;
    }
    
    if (orderType === 'GIAO_HANG' && !address.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    setLoading(true);
    try {
      const pad = (n) => n.toString().padStart(2, '0');
      const localTimeStr = `${pickupTime.getFullYear()}-${pad(pickupTime.getMonth() + 1)}-${pad(pickupTime.getDate())}T${pad(pickupTime.getHours())}:${pad(pickupTime.getMinutes())}:00`;

      const payload = {
        loaiDonHang: orderType,
        phuongThucThanhToan: paymentMethod,
        diaChiGiaoHang: orderType === 'GIAO_HANG' ? address.trim() : null,
        thoiGianHenLay: orderType === 'MANG_VE' ? localTimeStr : null,
        ghiChuKhachHang: note.trim(),
        danhSachMon: cart.map(item => ({
          idSanPham: item.idSanPham,
          idBienThe: item.idBienThe,
          soLuong: item.soLuong,
          tuyChonJson: JSON.stringify({ duong: item.duong || '50%', da: item.da || 'Mặc định' }),
          danhSachIdTopping: item.danhSachTopping || []
        }))
      };

      const res = await customerApi.placeOrder(payload);
      const data = res?.data || res;
      
      if (data.vnpayRequired && data.idHoaDon) {
        // Chuyển sang màn hình VNPay WebView
        navigation.navigate('VNPay', { 
          idHoaDon: data.idHoaDon, 
          amount: getTotal() 
        });
      } else {
        clearCart();
        Alert.alert('Thành công! 🎉', 'Đơn hàng của bạn đã được gửi đến quán.', [
          { text: 'Về trang chủ', onPress: () => navigation.navigate('Main') }
        ]);
      }
    } catch (e) {
      Alert.alert('Lỗi đặt hàng', e.message || 'Không thể tạo đơn hàng lúc này');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#1E293B" />
        </Pressable>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        
        {/* Nhận hàng */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hình thức nhận hàng</Text>
          <View style={styles.row}>
            <Pressable 
              style={[styles.typeBtn, orderType === 'GIAO_HANG' && styles.typeBtnActive]}
              onPress={() => setOrderType('GIAO_HANG')}
            >
              <Text style={[styles.typeText, orderType === 'GIAO_HANG' && styles.typeTextActive]}>🛵 Giao hàng</Text>
            </Pressable>
            <Pressable 
              style={[styles.typeBtn, orderType === 'MANG_VE' && styles.typeBtnActive]}
              onPress={() => {
                setOrderType('MANG_VE');
                setPaymentMethod('CHUYEN_KHOAN');
              }}
            >
              <Text style={[styles.typeText, orderType === 'MANG_VE' && styles.typeTextActive]}>🏃 Mang về (Take-away)</Text>
            </Pressable>
          </View>

          {orderType === 'GIAO_HANG' ? (
            <View>
              <View style={styles.inputBox}>
                <MapPin size={20} color="#64748B" />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập địa chỉ giao hàng..."
                  value={address}
                  onChangeText={(text) => {
                    setAddress(text);
                    setDestination(null); // Reset destination if they type something new
                  }}
                />
              </View>
              
              {isSearching && <ActivityIndicator size="small" color="#059669" style={{ marginTop: 8 }} />}
              
              {suggestions.length > 0 && (
                <View style={styles.suggestionBox}>
                  {suggestions.map((item, idx) => (
                    <Pressable key={item.place_id || idx} style={styles.suggestionItem} onPress={() => selectSuggestion(item)}>
                      <MapPin size={16} color="#64748B" />
                      <Text style={styles.suggestionText} numberOfLines={2}>{item.display_name}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {destination && <MapPreview destination={destination} />}
            </View>
          ) : (
            <View>
              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Hẹn giờ đến lấy</Text>
              <Pressable style={styles.inputBox} onPress={() => setShowTimePicker(true)}>
                <Clock size={20} color="#64748B" />
                <Text style={[styles.input, { marginTop: 14 }]}>
                  {pickupTime.getHours().toString().padStart(2, '0')}:{pickupTime.getMinutes().toString().padStart(2, '0')} - {pickupTime.getDate()}/{pickupTime.getMonth() + 1}
                </Text>
              </Pressable>
              <DatePicker
                modal mode="time"
                open={showTimePicker} date={pickupTime}
                onConfirm={(d) => { setShowTimePicker(false); setPickupTime(d); }}
                onCancel={() => setShowTimePicker(false)}
              />
            </View>
          )}
        </View>

        {/* Món ăn */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Món đã chọn</Text>
          {cart.map((item, index) => (
            <View key={index} style={styles.cartItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.tenSanPham}</Text>
                {item.tenBienThe && (
                  <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>
                    {item.tenBienThe} | Đường: {item.duong} | Đá: {item.da}
                  </Text>
                )}
                {item.danhSachTopping?.length > 0 && (
                  <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>
                    + {item.danhSachTopping.length} topping
                  </Text>
                )}
                <Text style={styles.itemPrice}>{(item.gia || 0).toLocaleString('vi-VN')} đ</Text>
              </View>
              <View style={styles.qtyBox}>
                <Pressable style={styles.qtyBtn} onPress={() => {
                  if (item.soLuong === 1) removeFromCart(index);
                  else updateQuantity(index, -1);
                }}>
                  <Text style={styles.qtyIcon}>-</Text>
                </Pressable>
                <Text style={styles.qtyText}>{item.soLuong}</Text>
                <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(index, 1)}>
                  <Text style={styles.qtyIcon}>+</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <TextInput
            style={styles.noteInput}
            placeholder="Thêm ghi chú cho quán (VD: Ít đá, nhiều đường...)"
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* Thanh toán */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          {orderType === 'GIAO_HANG' && (
            <Pressable 
              style={[styles.paymentBtn, paymentMethod === 'TIEN_MAT' && styles.paymentBtnActive]}
              onPress={() => setPaymentMethod('TIEN_MAT')}
            >
              <Banknote size={24} color={paymentMethod === 'TIEN_MAT' ? '#059669' : '#64748B'} />
              <Text style={[styles.paymentText, paymentMethod === 'TIEN_MAT' && styles.paymentTextActive]}>Tiền mặt (COD)</Text>
            </Pressable>
          )}
          
          <Pressable 
            style={[styles.paymentBtn, paymentMethod === 'CHUYEN_KHOAN' && styles.paymentBtnActive]}
            onPress={() => setPaymentMethod('CHUYEN_KHOAN')}
          >
            <CreditCard size={24} color={paymentMethod === 'CHUYEN_KHOAN' ? '#059669' : '#64748B'} />
            <View>
              <Text style={[styles.paymentText, paymentMethod === 'CHUYEN_KHOAN' && styles.paymentTextActive]}>Chuyển khoản (VNPAY)</Text>
              <Text style={styles.paymentSub}>Thanh toán nhanh qua thẻ ATM / QR Code</Text>
            </View>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Tổng cộng</Text>
          <Text style={styles.totalPrice}>{getTotal().toLocaleString('vi-VN')} đ</Text>
        </View>
        <Pressable 
          style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]} 
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#FFF" /> : (
            <>
              <ShoppingBag size={20} color="#FFF" />
              <Text style={styles.submitBtnText}>Đặt Hàng</Text>
            </>
          )}
        </Pressable>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9'
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  
  container: { padding: 20 },
  
  section: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 16 },
  
  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  typeBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: '#F1F5F9', alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  typeBtnActive: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  typeText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  typeTextActive: { color: '#059669' },

  inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 14, paddingHorizontal: 16, borderWidth: 1, borderColor: '#E2E8F0', height: 54, gap: 12 },
  input: { flex: 1, fontSize: 15, fontWeight: '500', color: '#1E293B' },

  suggestionBox: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginTop: 8, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  suggestionItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: 12 },
  suggestionText: { flex: 1, fontSize: 14, color: '#475569', lineHeight: 20 },

  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  itemName: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  itemPrice: { fontSize: 14, fontWeight: '600', color: '#059669' },
  qtyBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F8FAFC', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10 },
  qtyBtn: { width: 28, height: 28, backgroundColor: '#FFFFFF', borderRadius: 8, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, elevation: 1 },
  qtyIcon: { fontSize: 16, fontWeight: '700', color: '#475569' },
  qtyText: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  
  noteInput: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, fontSize: 14, color: '#1E293B', marginTop: 16 },

  paymentBtn: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12, gap: 16 },
  paymentBtnActive: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  paymentText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  paymentTextActive: { color: '#059669' },
  paymentSub: { fontSize: 12, color: '#64748B', marginTop: 2 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', padding: 20, paddingTop: 16, paddingBottom: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F1F5F9', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 10 },
  totalLabel: { fontSize: 13, color: '#64748B', fontWeight: '600', marginBottom: 2 },
  totalPrice: { fontSize: 20, fontWeight: '900', color: '#059669' },
  submitBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#059669', paddingHorizontal: 24, paddingVertical: 16, borderRadius: 16, gap: 8 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' }
});

export default CheckoutScreen;
