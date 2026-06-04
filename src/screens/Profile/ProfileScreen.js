import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { User, LogOut, ChevronRight, ShoppingBag, MapPin, Shield, Star, Award, Bell } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import authApi from '../../api/authApi';
import customerApi from '../../api/customerApi';

const ProfileScreen = ({ navigation }) => {
  const { customer, logout } = useAuth();
  const [customerDetail, setCustomerDetail] = useState(null);

  useEffect(() => {
    fetchCustomerDetail();
  }, []);

  const fetchCustomerDetail = async () => {
    try {
      const id = customer?.idKhachHang || customer?.id || 2;
      const res = await customerApi.getCustomerDetail(id);
      setCustomerDetail(res?.data || res);
    } catch (e) {
      console.log('Error fetching customer detail', e);
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 'VANG': return ['#FBBF24', '#D97706'];
      case 'BAC': return ['#CBD5E1', '#64748B'];
      case 'KIM_CUONG': return ['#67E8F9', '#0891B2'];
      default: return ['#34D399', '#059669'];
    }
  };

  const getRankName = (rank) => {
    switch (rank) {
      case 'VANG': return 'Hạng Vàng';
      case 'BAC': return 'Hạng Bạc';
      case 'KIM_CUONG': return 'Hạng Kim Cương';
      default: return 'Thành viên mới';
    }
  };

  const menuItems = [
    { icon: ShoppingBag, title: 'Lịch sử mua hàng', color: '#059669', onPress: () => {} },
    { icon: MapPin, title: 'Sổ địa chỉ', color: '#F59E0B', onPress: () => {} },
    { icon: Bell, title: 'Thông báo', color: '#3B82F6', onPress: () => {} },
    { icon: Shield, title: 'Bảo mật tài khoản', color: '#6366F1', onPress: () => {} },
  ];

  return (
    <View style={styles.bg}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Header Title */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
        </View>

        {/* User Info Section */}
        <View style={styles.userInfoCard}>
          <View style={styles.avatarBig}>
            <Text style={styles.avatarTextBig}>
              {(customerDetail?.hoTen || customer?.hoTen) ? (customerDetail?.hoTen || customer?.hoTen).charAt(0).toUpperCase() : 'K'}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userNameBig}>{customerDetail?.hoTen || customer?.hoTen || 'Khách hàng'}</Text>
            <Text style={styles.userPhone}>{customerDetail?.soDienThoai || customer?.soDienThoai || 'Chưa cập nhật SĐT'}</Text>
          </View>
          <Pressable style={styles.editBtn}>
            <Text style={styles.editBtnText}>Sửa</Text>
          </Pressable>
        </View>

        {/* Membership Card */}
        {customerDetail && (
          <LinearGradient 
            colors={getRankColor(customerDetail.hangThanhVien)}
            start={{x:0, y:0}} end={{x:1, y:1}}
            style={styles.memberCard}
          >
            <View style={styles.memberCardTop}>
              <View>
                <Text style={styles.memberCardTitle}>Thẻ thành viên</Text>
                <Text style={styles.memberCardRank}>{getRankName(customerDetail.hangThanhVien)}</Text>
              </View>
              <Award size={40} color="#FFFFFF" opacity={0.8} />
            </View>
            
            <View style={styles.memberCardBottom}>
              <View style={styles.pointsBlock}>
                <Text style={styles.pointsLabel}>Điểm hiện có</Text>
                <View style={styles.pointsValueRow}>
                  <Star size={16} color="#FFFFFF" fill="#FFFFFF" />
                  <Text style={styles.pointsValue}>{customerDetail.diemTichLuy}</Text>
                </View>
              </View>
              <View style={styles.pointsBlock}>
                <Text style={styles.pointsLabel}>Điểm tích luỹ</Text>
                <Text style={styles.pointsValue}>{customerDetail.tongDiemDaTichLuy}</Text>
              </View>
            </View>
          </LinearGradient>
        )}

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <Pressable key={index} style={styles.menuItem} onPress={item.onPress}>
              <View style={[styles.menuIconBox, { backgroundColor: item.color + '20' }]}>
                <item.icon size={20} color={item.color} />
              </View>
              <Text style={styles.menuItemTitle}>{item.title}</Text>
              <ChevronRight size={20} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        {/* Logout Button */}
        <Pressable style={styles.logoutBtn} onPress={logout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Đăng xuất tài khoản</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A' },
  
  userInfoCard: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    marginHorizontal: 20, padding: 20, borderRadius: 24,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3,
    marginBottom: 24
  },
  avatarBig: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: '#ECFDF5',
    justifyContent: 'center', alignItems: 'center', marginRight: 16
  },
  avatarTextBig: { fontSize: 24, fontWeight: '800', color: '#059669' },
  userDetails: { flex: 1 },
  userNameBig: { fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
  userPhone: { fontSize: 14, color: '#64748B' },
  editBtn: { backgroundColor: '#F1F5F9', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  editBtnText: { color: '#059669', fontSize: 14, fontWeight: '700' },
  
  memberCard: {
    marginHorizontal: 20, borderRadius: 24, padding: 24, marginBottom: 32,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 15, elevation: 8
  },
  memberCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  memberCardTitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  memberCardRank: { fontSize: 24, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  memberCardBottom: { flexDirection: 'row', gap: 40 },
  pointsBlock: {},
  pointsLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  pointsValueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pointsValue: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  
  menuContainer: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 24, padding: 8, marginBottom: 32 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuItemTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: '#334155' },
  
  logoutBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    backgroundColor: '#FEF2F2', marginHorizontal: 20, paddingVertical: 16, borderRadius: 20, gap: 10,
    borderWidth: 1, borderColor: '#FEE2E2'
  },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '700' }
});

export default ProfileScreen;
