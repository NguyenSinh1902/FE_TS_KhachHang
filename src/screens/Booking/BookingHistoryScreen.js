import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, StatusBar, ActivityIndicator, Pressable, RefreshControl, Alert
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Clock, CheckCircle, XCircle, Calendar, Users, ShoppingBag, Truck, CheckSquare, ChevronDown, ChevronUp, Receipt } from 'lucide-react-native';
import customerApi from '../../api/customerApi';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

const BookingHistoryScreen = () => {
  const { customer } = useAuth();
  const [activeTab, setActiveTab] = useState('ORDER'); // 'ORDER' | 'BOOKING'
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const fetchData = async () => {
    try {
      const sdt = customer?.soDienThoai || '';
      if (activeTab === 'BOOKING') {
        const res = await customerApi.getBookingHistory(sdt);
        const list = res?.data || res || [];
        setBookings(list.sort((a, b) => new Date(b.thoiGianTao || b.thoiGianDat) - new Date(a.thoiGianTao || a.thoiGianDat)));
      } else {
        const idKhachHang = customer?.user?.idKhachHang || customer?.idKhachHang || customer?.id || customer?.khachHangId;
        if (!idKhachHang) {
          Alert.alert('Debug ID', 'Không tìm thấy ID trong: ' + JSON.stringify(customer));
          setOrders([]);
          return;
        }
        const res = await customerApi.getOrderHistory(idKhachHang);
        let list = res?.content || res?.data?.content || res?.data || res || [];
        if (!Array.isArray(list)) {
          if (list.content) list = list.content;
          else list = [];
        }
        setOrders(list.sort((a, b) => new Date(b.thoiGianTao || b.thoiGianDat || new Date()) - new Date(a.thoiGianTao || a.thoiGianDat || new Date())));
      }
    } catch (e) {
      console.log('Error fetching history', e);
      Alert.alert('Lỗi API Đơn hàng', e.message || JSON.stringify(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchData();
    }, [activeTab])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'CHO_XAC_NHAN': return { label: 'Đang chờ duyệt', color: '#D97706', bg: '#FEF3C7', icon: Clock };
      case 'CHO_DEN': return { label: 'Đã xác nhận', color: '#059669', bg: '#D1FAE5', icon: CheckCircle };
      case 'DA_DEN': return { label: 'Đã đến', color: '#2563EB', bg: '#DBEAFE', icon: CheckCircle };
      case 'DANG_CHO_VNPAY': return { label: 'Chờ thanh toán', color: '#D97706', bg: '#FEF3C7', icon: Clock };
      case 'DANG_PHA_CHE': return { label: 'Đang pha chế', color: '#7C3AED', bg: '#EDE9FE', icon: Clock };
      case 'CHO_LAY_MON': return { label: 'Chờ lấy món', color: '#2563EB', bg: '#DBEAFE', icon: ShoppingBag };
      case 'DANG_GIAO_HANG': return { label: 'Đang giao hàng', color: '#0284C7', bg: '#E0F2FE', icon: Truck };
      case 'HOAN_TAT': return { label: 'Hoàn tất', color: '#059669', bg: '#D1FAE5', icon: CheckCircle };
      case 'DA_HUY': return { label: 'Đã hủy', color: '#DC2626', bg: '#FEE2E2', icon: XCircle };
      default: return { label: 'Chờ xác nhận', color: '#D97706', bg: '#FEF3C7', icon: Clock };
    }
  };

  const handleConfirmDelivery = async (idHoaDon) => {
    try {
      await customerApi.confirmDelivery(idHoaDon);
      Alert.alert('Thành công', 'Đã xác nhận nhận hàng!');
      fetchData();
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể xác nhận nhận hàng lúc này');
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '---';
    const d = new Date(isoString);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')} - ${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  const renderBookingItem = ({ item }) => {
    const status = getStatusInfo(item.trangThai);
    const StatusIcon = status.icon;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={styles.iconBoxCircle}>
              <Calendar size={18} color="#059669" />
            </View>
            <Text style={styles.bookingId}>Phiếu đặt #{item.idPhieuDatBan || item.id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <StatusIcon size={12} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Clock size={16} color="#94A3B8" />
            <Text style={styles.detailText}>{formatDate(item.thoiGianDat)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Users size={16} color="#94A3B8" />
            <Text style={styles.detailText}>{item.soLuongNguoi} người</Text>
          </View>
        </View>

        {item.tenBan && (
          <View style={styles.tableInfo}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.tableText}>Bàn xếp: <Text style={{ fontWeight: '800' }}>{item.tenBan}</Text></Text>
          </View>
        )}

        {item.ghiChu ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteText}>"{item.ghiChu}"</Text>
          </View>
        ) : null}
      </View>
    );
  };

  const renderOrderItem = ({ item }) => {
    const status = getStatusInfo(item.trangThaiHoaDon || item.trangThai);
    const StatusIcon = status.icon;
    const isExpanded = expandedOrderId === (item.idHoaDon || item.id);

    return (
      <Pressable 
        style={styles.card} 
        onPress={() => setExpandedOrderId(isExpanded ? null : (item.idHoaDon || item.id))}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={[styles.iconBoxCircle, { backgroundColor: '#EFF6FF' }]}>
              <Receipt size={18} color="#3B82F6" />
            </View>
            <Text style={styles.bookingId}>Đơn hàng #{item.idHoaDon || item.id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <StatusIcon size={12} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Clock size={16} color="#94A3B8" />
            <Text style={styles.detailText}>{formatDate(item.thoiGianTao)}</Text>
          </View>
          <View style={styles.detailItem}>
            <ShoppingBag size={16} color="#94A3B8" />
            <Text style={styles.detailText}>{item.loaiDonHang === 'GIAO_HANG' ? 'Giao hàng' : 'Mang về'}</Text>
          </View>
        </View>

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
            <Text style={styles.totalValue}>{(item.tongThanhToan || item.tongTien || 0).toLocaleString('vi-VN')} đ</Text>
          </View>
          <View style={styles.expandBtn}>
            <Text style={styles.expandText}>{isExpanded ? 'Thu gọn' : 'Chi tiết'}</Text>
            {isExpanded ? <ChevronUp size={16} color="#059669" /> : <ChevronDown size={16} color="#059669" />}
          </View>
        </View>
        
        {isExpanded && item.danhSachChiTiet && item.danhSachChiTiet.length > 0 && (
          <View style={styles.detailsContainer}>
            {item.danhSachChiTiet.map((chitiet, idx) => {
              let options = '';
              try {
                if (chitiet.tuyChonJson) {
                  const parsed = JSON.parse(chitiet.tuyChonJson);
                  options = Object.keys(parsed).map(k => `${k}: ${parsed[k]}`).join(' | ');
                }
              } catch (e) {}

              return (
                <View key={idx} style={styles.detailProductItem}>
                  <View style={styles.productQtyBox}>
                    <Text style={styles.productQtyText}>{chitiet.soLuong}x</Text>
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>{chitiet.tenSanPham}</Text>
                    <Text style={styles.productOptions}>
                      {chitiet.tenKichCo} {options ? `| ${options}` : ''}
                    </Text>
                    {chitiet.danhSachTopping && chitiet.danhSachTopping.length > 0 && (
                      <Text style={styles.productOptions}>
                        + {chitiet.danhSachTopping.map(t => t.tenTopping || 'Topping').join(', ')}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.productPrice}>{(chitiet.thanhTien || 0).toLocaleString('vi-VN')}đ</Text>
                </View>
              );
            })}
            
            {(item.trangThaiHoaDon === 'HOAN_TAT' || item.trangThai === 'HOAN_TAT') && (
              <View style={styles.summaryContainer}>
                <View style={styles.summaryRow}>
                   <Text style={styles.summaryLabel}>Tạm tính món</Text>
                   <Text style={styles.summaryValue}>
                     {(item.tongTienBanDau || item.danhSachChiTiet.reduce((sum, i) => sum + i.thanhTien, 0)).toLocaleString('vi-VN')} đ
                   </Text>
                </View>

                {item.danhSachThuePhi && item.danhSachThuePhi.map((thue, idx) => (
                  <View key={`thue-${idx}`} style={styles.summaryRow}>
                     <Text style={styles.summaryLabel}>
                       Thuế {thue.tenThuePhi} ({thue.giaTriTaiThoiDiemBan}{thue.loaiGiaTri === 'PHAN_TRAM' ? '%' : 'đ'})
                     </Text>
                     <Text style={styles.summaryValue}>+{(thue.soTienQuyDoi || 0).toLocaleString('vi-VN')} đ</Text>
                  </View>
                ))}

                {(item.giamGiaKhuyenMai > 0) && (
                  <View style={styles.summaryRow}>
                     <Text style={styles.summaryLabel}>Khuyến mãi</Text>
                     <Text style={[styles.summaryValue, { color: '#059669' }]}>-{(item.giamGiaKhuyenMai).toLocaleString('vi-VN')} đ</Text>
                  </View>
                )}
                
                {(item.giamGiaThanhVien > 0) && (
                  <View style={styles.summaryRow}>
                     <Text style={styles.summaryLabel}>Giảm giá thành viên</Text>
                     <Text style={[styles.summaryValue, { color: '#059669' }]}>-{(item.giamGiaThanhVien).toLocaleString('vi-VN')} đ</Text>
                  </View>
                )}
                
                {(item.diemSuDung > 0) && (
                  <View style={styles.summaryRow}>
                     <Text style={styles.summaryLabel}>Đổi điểm ({item.diemSuDung} điểm)</Text>
                     <Text style={[styles.summaryValue, { color: '#059669' }]}>-{(item.diemSuDung * 100).toLocaleString('vi-VN')} đ</Text>
                  </View>
                )}
                
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                   <Text style={styles.summaryTotalLabel}>Thành tiền</Text>
                   <Text style={styles.summaryTotalValue}>{(item.tongThanhToan || item.tongTien || 0).toLocaleString('vi-VN')} đ</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {(item.trangThaiHoaDon === 'DANG_GIAO_HANG' || item.trangThai === 'DANG_GIAO_HANG') && (
          <Pressable style={styles.confirmBtn} onPress={() => handleConfirmDelivery(item.idHoaDon || item.id)}>
            <CheckSquare size={20} color="#FFF" />
            <Text style={styles.confirmBtnText}>Xác nhận đã nhận hàng</Text>
          </Pressable>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.bg}>
      <StatusBar barStyle="light-content" backgroundColor="#064E3B" />
      
      {/* Premium Gradient Header */}
      <View style={styles.headerContainer}>
        <LinearGradient 
          colors={['#064E3B', '#059669']} 
          start={{x: 0, y: 0}} end={{x: 1, y: 1}}
          style={styles.headerGradient}
        >
          <Text style={styles.headerTitle}>Lịch sử của bạn</Text>
          <Text style={styles.headerSubtitle}>Quản lý đơn hàng và bàn đã đặt</Text>
          
          {/* Beautiful Tab Selector */}
          <View style={styles.tabContainer}>
            <Pressable 
              style={[styles.tabBtn, activeTab === 'ORDER' && styles.tabBtnActive]}
              onPress={() => setActiveTab('ORDER')}
            >
              <ShoppingBag size={18} color={activeTab === 'ORDER' ? '#FFFFFF' : '#A7F3D0'} />
              <Text style={[styles.tabText, activeTab === 'ORDER' && styles.tabTextActive]}>Đơn hàng</Text>
            </Pressable>
            <Pressable 
              style={[styles.tabBtn, activeTab === 'BOOKING' && styles.tabBtnActive]}
              onPress={() => setActiveTab('BOOKING')}
            >
              <Calendar size={18} color={activeTab === 'BOOKING' ? '#FFFFFF' : '#A7F3D0'} />
              <Text style={[styles.tabText, activeTab === 'BOOKING' && styles.tabTextActive]}>Đặt bàn</Text>
            </Pressable>
          </View>
        </LinearGradient>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#059669" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={activeTab === 'BOOKING' ? bookings : orders}
          keyExtractor={(item, index) => (item.idPhieuDatBan || item.idHoaDon || item.id || index).toString()}
          renderItem={activeTab === 'BOOKING' ? renderBookingItem : renderOrderItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#059669']} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconCircle}>
                {activeTab === 'BOOKING' ? <Calendar size={48} color="#94A3B8" /> : <ShoppingBag size={48} color="#94A3B8" />}
              </View>
              <Text style={styles.emptyText}>Chưa có {activeTab === 'BOOKING' ? 'lịch sử đặt bàn' : 'đơn hàng nào'}</Text>
              <Text style={styles.emptySubText}>Hãy trải nghiệm dịch vụ của MatchTea ngay nhé!</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F8FAFC' },
  
  // Header Styles
  headerContainer: {
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden',
    shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 15, elevation: 8,
  },
  headerGradient: {
    paddingTop: 60, paddingBottom: 24, paddingHorizontal: 24,
  },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#FFFFFF', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: '#D1FAE5', fontWeight: '500' },
  
  // Tabs
  tabContainer: { 
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', 
    borderRadius: 16, padding: 6, marginTop: 24 
  },
  tabBtn: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    paddingVertical: 12, borderRadius: 12, gap: 8 
  },
  tabBtnActive: { backgroundColor: '#059669', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 15, fontWeight: '700', color: '#A7F3D0' },
  tabTextActive: { color: '#FFFFFF' },

  listContainer: { padding: 20, paddingBottom: 40 },
  
  // Cards
  card: { 
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBoxCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center' },
  bookingId: { fontSize: 16, fontWeight: '900', color: '#1E293B' },
  
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 4 },
  statusText: { fontSize: 12, fontWeight: '800' },
  
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 16, borderStyle: 'dashed' },

  detailsRow: { flexDirection: 'row', gap: 30, marginBottom: 16 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  
  // Order Total & Expand
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16 },
  totalLabel: { fontSize: 13, color: '#64748B', fontWeight: '600', marginBottom: 2 },
  totalValue: { fontSize: 18, fontWeight: '900', color: '#059669' },
  expandBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  expandText: { fontSize: 13, fontWeight: '700', color: '#059669' },
  
  // Booking Table Info
  tableInfo: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', 
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, gap: 10
  },
  tableText: { fontSize: 14, color: '#047857', fontWeight: '500' },

  noteBox: { backgroundColor: '#FFFBEB', padding: 16, borderRadius: 16, marginTop: 12, borderWidth: 1, borderColor: '#FEF3C7' },
  noteText: { fontSize: 14, color: '#D97706', fontStyle: 'italic' },

  // Order Details expanded
  detailsContainer: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9', borderStyle: 'dashed' },
  detailProductItem: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  productQtyBox: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginRight: 12 },
  productQtyText: { fontSize: 13, fontWeight: '800', color: '#475569' },
  productInfo: { flex: 1 },
  productName: { fontSize: 15, fontWeight: '800', color: '#1E293B', marginBottom: 2 },
  productOptions: { fontSize: 13, color: '#64748B', lineHeight: 20 },
  productPrice: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginLeft: 10 },
  
  // Billing Summary
  summaryContainer: { marginTop: 12, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9', borderStyle: 'solid' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  summaryLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  summaryValue: { fontSize: 14, color: '#1E293B', fontWeight: '700' },
  summaryDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12, borderStyle: 'dashed' },
  summaryTotalLabel: { fontSize: 15, color: '#0F172A', fontWeight: '800' },
  summaryTotalValue: { fontSize: 18, color: '#059669', fontWeight: '900' },

  confirmBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    backgroundColor: '#059669', paddingVertical: 14, borderRadius: 16, marginTop: 16, gap: 8,
    shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4
  },
  confirmBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },

  // Empty State
  emptyBox: { alignItems: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyText: { fontSize: 18, fontWeight: '800', color: '#1E293B', textAlign: 'center', marginBottom: 8 },
  emptySubText: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22 }
});

export default BookingHistoryScreen;
