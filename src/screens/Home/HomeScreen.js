import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, StatusBar,
  Image, ActivityIndicator, Dimensions, ScrollView, Animated
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ShoppingBag, LogOut, Search, MapPin, Bell, Plus, Flame, SlidersHorizontal, Star } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import customerApi from '../../api/customerApi';
import authApi from '../../api/authApi';
import ProductSelectionModal from './components/ProductSelectionModal';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { customer, logout } = useAuth();
  const { cart, addToCart } = useCart();
  
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  
  const scrollY = new Animated.Value(0);

  useEffect(() => {
    fetchCategories();
    const id = customer?.idKhachHang || customer?.id || 2;
    fetchCustomerDetail(id);
  }, [customer]);

  const fetchCustomerDetail = async (id) => {
    try {
      console.log('Fetching customer detail for ID:', id);
      const res = await customerApi.getCustomerDetail(id);
      setCustomerDetail(res?.data || res);
    } catch (e) {
      console.log('Error fetching customer detail:', e?.response?.data || e.message);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await customerApi.getCategories();
      const list = res?.data || res || [];
      // Add a "Phổ biến" (Popular) category at the start just for UI
      const enrichedList = [{ idDanhMuc: 'popular', tenDanhMuc: '🔥 Nổi bật' }, ...list];
      setCategories(enrichedList);
      
      if (list.length > 0) {
        setActiveCat('popular');
        fetchProducts(list[0].idDanhMuc); // Fetch the first real category as popular for now
      }
    } catch (e) {
      console.log('Error fetching categories:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async (catId) => {
    setLoadingProducts(true);
    try {
      // If popular is selected, we just fetch a default category as we don't have a specific endpoint
      const targetCatId = catId === 'popular' && categories.length > 1 ? categories[1].idDanhMuc : catId;
      const res = await customerApi.getProductsByCategory(targetCatId);
      setProducts(res?.data || res || []);
    } catch (e) {
      console.log('Error fetching products:', e);
    } finally {
      setLoadingProducts(false);
    }
  };

  const onSelectCat = (id) => {
    setActiveCat(id);
    fetchProducts(id);
  };

  const cartItemsCount = cart.reduce((sum, item) => sum + item.soLuong, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.gia * item.soLuong), 0);

  const renderCategory = ({ item }) => {
    const isActive = activeCat === item.idDanhMuc;
    return (
      <Pressable 
        style={[styles.catBtn, isActive && styles.catBtnActive]}
        onPress={() => onSelectCat(item.idDanhMuc)}
      >
        <Text style={[styles.catText, isActive && styles.catTextActive]}>
          {item.tenDanhMuc}
        </Text>
      </Pressable>
    );
  };

  const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=400&auto=format&fit=crop';

  const renderProduct = ({ item }) => (
    <Pressable style={styles.productCard} onPress={() => setSelectedProduct(item)}>
      <View style={styles.productImgBox}>
        <Image source={{ uri: item.hinhAnh || DEFAULT_IMAGE }} style={styles.productImg} />
        <LinearGradient 
          colors={['transparent', 'rgba(0,0,0,0.05)']} 
          style={styles.imageOverlay} 
        />
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.tenSanPham}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productPrice}>
            {(item.giaBanMacDinh || item.giaBan || item.gia || (item.danhSachBienThe && item.danhSachBienThe.length > 0 ? item.danhSachBienThe[0].giaBan : 0)).toLocaleString('vi-VN')}đ
          </Text>
          <Pressable 
            style={styles.addBtn}
            onPress={() => setSelectedProduct(item)}
          >
            <Plus size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  const getRankColor = (rank) => {
    switch (rank) {
      case 'VANG': return ['#FBBF24', '#D97706'];
      case 'BAC': return ['#CBD5E1', '#64748B'];
      case 'KIM_CUONG': return ['#67E8F9', '#0891B2'];
      default: return ['#34D399', '#059669'];
    }
  };

  return (
    <View style={styles.bg}>
      <StatusBar barStyle="light-content" backgroundColor="#064E3B" />
      
      {/* Curved Header Section */}
      <View style={styles.headerContainer}>
        <LinearGradient 
          colors={['#064E3B', '#059669']} 
          start={{x: 0, y: 0}} end={{x: 1, y: 1}}
          style={styles.headerGradient}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable style={styles.userInfo} onPress={() => navigation.navigate('ProfileTab')}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(customerDetail?.hoTen || customer?.hoTen) ? (customerDetail?.hoTen || customer?.hoTen).charAt(0).toUpperCase() : 'K'}
                </Text>
              </View>
              <View>
                <Text style={styles.greeting}>Xin chào,</Text>
                <Text style={styles.userName} numberOfLines={1}>{customerDetail?.hoTen || customer?.hoTen || 'Khách hàng'}</Text>
              </View>
            </Pressable>
            
            <View style={styles.headerRight}>
              {customerDetail && (
                <LinearGradient 
                  colors={getRankColor(customerDetail.hangThanhVien)}
                  start={{x:0, y:0}} end={{x:1, y:1}}
                  style={styles.rankContainer}
                >
                  <View style={styles.rankTop}>
                    <Star size={10} color="#FFFFFF" fill="#FFFFFF" />
                    <Text style={styles.rankText}>{customerDetail.hangThanhVien}</Text>
                  </View>
                  <View style={styles.pointsContainer}>
                    <Text style={styles.pointsLabel}>{customerDetail.diemTichLuy} Điểm</Text>
                  </View>
                </LinearGradient>
              )}
              <View style={{flexDirection: 'row', gap: 8}}>
                <Pressable style={styles.iconBtn}>
                  <Bell size={20} color="#FFFFFF" />
                  <View style={styles.badge} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Location Bar */}
          <View style={styles.locationBar}>
            <MapPin size={18} color="#A7F3D0" />
            <Text style={styles.locationText}>MatchTea Quận 1, TP. Hồ Chí Minh</Text>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1}}>
              <Search size={20} color="#94A3B8" />
              <Text style={styles.searchText}>Tìm kiếm đồ uống yêu thích...</Text>
            </View>
            <View style={styles.filterDivider} />
            <Pressable style={styles.filterBtn}>
              <SlidersHorizontal size={18} color="#059669" />
            </Pressable>
          </View>
        </LinearGradient>
      </View>

      {/* Main Content */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Banner Section */}
        <View style={styles.bannerContainer}>
          <LinearGradient 
            colors={['#F59E0B', '#D97706']} 
            start={{x: 0, y: 0}} end={{x: 1, y: 0}}
            style={styles.banner}
          >
            <View style={styles.bannerContent}>
              <View style={styles.tag}>
                <Flame size={12} color="#F59E0B" />
                <Text style={styles.tagText}>Mới ra mắt</Text>
              </View>
              <Text style={styles.bannerTitle}>Trà Xanh Hoa Nhài</Text>
              <Text style={styles.bannerDesc}>Giảm giá 20% cho thành viên mới</Text>
              <Pressable style={styles.bannerBtn}>
                <Text style={styles.bannerBtnText}>Thử ngay</Text>
              </Pressable>
            </View>
            <Text style={styles.bannerEmoji}>🍵</Text>
          </LinearGradient>
        </View>

        {/* Categories */}
        <View style={styles.catWrapper}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(c) => c.idDanhMuc ? c.idDanhMuc.toString() : Math.random().toString()}
            renderItem={renderCategory}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          />
        </View>

        {/* Products Grid */}
        <View style={styles.productsWrapper}>
          <View style={styles.productHeaderRow}>
            <Text style={styles.sectionTitle}>
              {categories.find(c => c.idDanhMuc === activeCat)?.tenDanhMuc || 'Sản phẩm'}
            </Text>
          </View>
          
          {loadingProducts ? (
            <ActivityIndicator size="large" color="#059669" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={products}
              scrollEnabled={false}
              keyExtractor={(p) => p.idSanPham ? p.idSanPham.toString() : Math.random().toString()}
              renderItem={renderProduct}
              numColumns={2}
              contentContainerStyle={styles.listContainer}
              columnWrapperStyle={{ justifyContent: 'space-between' }}
            />
          )}
        </View>
      </ScrollView>

      {/* Modern Floating Cart Button */}
      {cartItemsCount > 0 && (
        <Animated.View style={styles.floatingCart}>
          <Pressable onPress={() => navigation.navigate('Checkout')}>
            <LinearGradient 
              colors={['#064E3B', '#059669']} 
              start={{x: 0, y: 0}} end={{x: 1, y: 1}}
              style={styles.cartGradient}
            >
              <View style={styles.cartLeft}>
                <View style={styles.cartIconWrapper}>
                  <ShoppingBag color="#064E3B" size={20} />
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{cartItemsCount}</Text>
                  </View>
                </View>
                <View style={styles.cartTextWrapper}>
                  <Text style={styles.cartLabel}>Giỏ hàng của bạn</Text>
                  <Text style={styles.cartTotal}>{cartTotal.toLocaleString('vi-VN')}đ</Text>
                </View>
              </View>
              <View style={styles.checkoutBtn}>
                <Text style={styles.checkoutText}>Thanh toán</Text>
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      <ProductSelectionModal 
        visible={!!selectedProduct} 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onAddToCart={(cartItem) => {
          addToCart(cartItem, cartItem.soLuong, cartItem.danhSachTopping);
        }} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Header Styles
  headerContainer: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 15, elevation: 8,
  },
  headerGradient: {
    paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 8 },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3,
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: '#059669' },
  greeting: { fontSize: 12, color: '#D1FAE5', marginBottom: 2 },
  userName: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rankContainer: {
    padding: 4, paddingHorizontal: 8, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, elevation: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)'
  },
  rankTop: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 2 },
  rankText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  pointsContainer: { backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 6 },
  pointsLabel: { fontSize: 11, fontWeight: '900', color: '#FFFFFF' },
  
  iconBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  badge: {
    position: 'absolute', top: 8, right: 10, width: 8, height: 8,
    borderRadius: 4, backgroundColor: '#EF4444', borderWidth: 1, borderColor: '#064E3B',
  },
  locationBar: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 6,
  },
  locationText: { fontSize: 13, color: '#A7F3D0', fontWeight: '500' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    paddingLeft: 16, paddingRight: 8, height: 52, borderRadius: 16,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
  },
  searchText: { color: '#94A3B8', fontSize: 14, flex: 1 },
  filterDivider: { width: 1, height: 24, backgroundColor: '#F1F5F9', marginHorizontal: 6 },
  filterBtn: { padding: 10, backgroundColor: '#ECFDF5', borderRadius: 12 },

  // Banner Styles
  bannerContainer: { paddingHorizontal: 20, marginTop: 24, marginBottom: 10 },
  banner: {
    borderRadius: 24, padding: 20, flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#F59E0B', shadowOpacity: 0.3, shadowRadius: 15, elevation: 8,
  },
  bannerContent: { flex: 1, zIndex: 2 },
  tag: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', 
    alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, 
    borderRadius: 12, gap: 4, marginBottom: 12 
  },
  tagText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  bannerTitle: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', marginBottom: 4 },
  bannerDesc: { fontSize: 13, color: '#FEF3C7', marginBottom: 16 },
  bannerBtn: { 
    backgroundColor: '#FFFFFF', alignSelf: 'flex-start', 
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 
  },
  bannerBtnText: { fontSize: 13, fontWeight: '800', color: '#D97706' },
  bannerEmoji: { fontSize: 90, position: 'absolute', right: -10, bottom: -20, opacity: 0.9, zIndex: 1 },

  // Categories Styles
  catWrapper: { marginTop: 16, paddingBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B', marginLeft: 20, marginBottom: 12 },
  catBtn: { 
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, 
    backgroundColor: '#FFFFFF', marginRight: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 5, elevation: 1
  },
  catBtnActive: { 
    backgroundColor: '#059669', borderColor: '#059669',
    shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4
  },
  catText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  catTextActive: { color: '#FFFFFF' },

  // Products Styles
  productsWrapper: { marginTop: 16 },
  productHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  productCard: { 
    width: (width - 55) / 2, backgroundColor: '#FFFFFF', borderRadius: 24, 
    padding: 10, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 3,
    borderWidth: 1, borderColor: '#F8FAFC'
  },
  productImgBox: { 
    width: '100%', aspectRatio: 1, backgroundColor: '#F1F5F9', 
    borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    overflow: 'hidden'
  },
  productImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderImg: { justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%', backgroundColor: '#ECFDF5' },
  imageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%' },
  productInfo: { paddingHorizontal: 4, flex: 1, justifyContent: 'space-between' },
  productName: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 12, lineHeight: 20 },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: '800', color: '#059669' },
  addBtn: { 
    width: 32, height: 32, backgroundColor: '#059669', borderRadius: 10, 
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 5, elevation: 2
  },

  // Floating Cart Styles
  floatingCart: { 
    position: 'absolute', bottom: 24, left: 20, right: 20, 
    shadowColor: '#064E3B', shadowOpacity: 0.25, shadowRadius: 15, elevation: 10 
  },
  cartGradient: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, borderRadius: 24,
  },
  cartLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cartIconWrapper: { 
    width: 44, height: 44, backgroundColor: '#FFFFFF', borderRadius: 16, 
    justifyContent: 'center', alignItems: 'center' 
  },
  cartBadge: { 
    position: 'absolute', top: -6, right: -6, backgroundColor: '#EF4444', 
    width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#064E3B'
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  cartTextWrapper: { justifyContent: 'center' },
  cartLabel: { color: '#A7F3D0', fontSize: 12, marginBottom: 2 },
  cartTotal: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  checkoutBtn: { 
    backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 10, 
    borderRadius: 14 
  },
  checkoutText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' }
});

export default HomeScreen;
