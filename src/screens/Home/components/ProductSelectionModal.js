import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Image, ScrollView, Dimensions, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { X, Minus, Plus, Check } from 'lucide-react-native';
import customerApi from '../../../api/customerApi';

const { height } = Dimensions.get('window');
const ICE_LEVELS = ['Không đá', 'Ít đá', 'Mặc định', 'Nhiều đá'];
const SUGAR_LEVELS = ['0%', '50%', '70%', '100%'];

const ProductSelectionModal = ({ visible, product, onClose, onAddToCart }) => {
  const [toppings, setToppings] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedIce, setSelectedIce] = useState('Mặc định');
  const [selectedSugar, setSelectedSugar] = useState('50%');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (visible && product) {
      fetchToppings();
      const firstVariant = product.danhSachBienThe?.[0];
      setSelectedVariantId(firstVariant ? firstVariant.idBienThe : null);
      setSelectedIce('Mặc định');
      setSelectedSugar('50%');
      setSelectedToppings([]);
      setQuantity(1);
    }
  }, [visible, product]);

  const fetchToppings = async () => {
    try {
      const res = await customerApi.getToppings();
      setToppings(res?.data || res || []);
    } catch (e) {
      console.log('Error fetching toppings', e);
    }
  };

  if (!product) return null;
  const variants = product.danhSachBienThe || [];
  const selectedVariant = variants.find(v => v.idBienThe === selectedVariantId) || variants[0];

  const getActualPrice = (variant) => {
    if (!variant) return 0;
    const discount = variant.phanTramGiamGia || 0;
    return variant.giaBan * (1 - discount / 100);
  };

  const totalPrice = (() => {
    const base = getActualPrice(selectedVariant);
    const toppingsExtra = selectedToppings.reduce((sum, id) => {
      const t = toppings.find(item => item.idSanPham === id);
      const toppingPrice = t?.danhSachBienThe?.[0]?.giaBan || 0;
      return sum + toppingPrice;
    }, 0);
    return (base + toppingsExtra) * quantity;
  })();

  const toggleTopping = (id) => {
    setSelectedToppings(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const cartItem = {
      ...product,
      idBienThe: selectedVariantId,
      tenBienThe: selectedVariant?.tenKichCo,
      da: selectedIce,
      duong: selectedSugar,
      danhSachTopping: selectedToppings,
      soLuong: quantity,
      gia: totalPrice / quantity, // Base price + toppings for 1 item
    };
    onAddToCart(cartItem);
    onClose();
  };

  const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.bgClose} onPress={onClose} />
        <View style={styles.modalContainer}>
          
          {/* Header Image Area */}
          <View style={styles.headerImageContainer}>
            <Image source={{ uri: product.hinhAnh || DEFAULT_IMAGE }} style={styles.headerImage} />
            <LinearGradient 
              colors={['transparent', 'rgba(0,0,0,0.8)']} 
              style={styles.imageGradient} 
            />
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <X size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.headerTitleBox}>
              <Text style={styles.title} numberOfLines={2}>{product.tenSanPham}</Text>
              <Text style={styles.basePrice}>{new Intl.NumberFormat('vi-VN').format(getActualPrice(selectedVariant))} đ</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Sizes */}
            {variants.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Chọn Kích cỡ</Text>
                  <Text style={styles.reqBadge}>Bắt buộc</Text>
                </View>
                <View style={styles.optionsGrid}>
                  {variants.map(v => {
                    const isActive = selectedVariantId === v.idBienThe;
                    return (
                      <Pressable 
                        key={v.idBienThe} 
                        style={[styles.optionCard, isActive && styles.optionCardActive]} 
                        onPress={() => setSelectedVariantId(v.idBienThe)}
                      >
                        <View style={styles.optionContent}>
                          <Text style={[styles.optionText, isActive && styles.optionTextActive]}>Size {v.tenKichCo}</Text>
                          <Text style={[styles.optionPrice, isActive && styles.optionTextActive]}>
                            {new Intl.NumberFormat('vi-VN').format(getActualPrice(v))}đ
                          </Text>
                        </View>
                        {isActive && (
                          <View style={styles.checkCircle}>
                            <Check size={12} color="#059669" />
                          </View>
                        )}
                      </Pressable>
                    )
                  })}
                </View>
              </View>
            )}

            {/* Ice & Sugar (Side by Side if possible, or stacked beautifully) */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Lượng đá & Đường</Text>
              </View>
              
              <Text style={styles.subTitle}>Đá</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {ICE_LEVELS.map(level => {
                  const isActive = selectedIce === level;
                  return (
                    <Pressable key={level} style={[styles.chip, isActive && styles.chipActive]} onPress={() => setSelectedIce(level)}>
                      <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{level}</Text>
                    </Pressable>
                  )
                })}
              </ScrollView>

              <Text style={styles.subTitle}>Đường</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {SUGAR_LEVELS.map(level => {
                  const isActive = selectedSugar === level;
                  return (
                    <Pressable key={level} style={[styles.chip, isActive && styles.chipActive]} onPress={() => setSelectedSugar(level)}>
                      <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{level}</Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>

            {/* Toppings */}
            {toppings.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Thêm Topping</Text>
                  <Text style={styles.optBadge}>Tuỳ chọn</Text>
                </View>
                <View style={styles.toppingList}>
                  {toppings.map(t => {
                    const isActive = selectedToppings.includes(t.idSanPham);
                    const tPrice = t.danhSachBienThe?.[0]?.giaBan || 0;
                    return (
                      <Pressable key={t.idSanPham} style={styles.toppingRow} onPress={() => toggleTopping(t.idSanPham)}>
                        <View style={styles.toppingInfo}>
                          <View style={[styles.checkbox, isActive && styles.checkboxActive]}>
                            {isActive && <Check size={14} color="#FFFFFF" />}
                          </View>
                          <Text style={styles.toppingName}>{t.tenSanPham}</Text>
                        </View>
                        <Text style={styles.toppingPrice}>+{new Intl.NumberFormat('vi-VN').format(tPrice)}đ</Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>
            )}

            {/* Quantity */}
            <View style={styles.qtySection}>
              <Text style={styles.sectionTitle}>Số lượng</Text>
              <View style={styles.qtyControls}>
                <Pressable style={styles.qtyBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus size={20} color={quantity > 1 ? "#0F172A" : "#94A3B8"} />
                </Pressable>
                <Text style={styles.qtyText}>{quantity}</Text>
                <Pressable style={styles.qtyBtn} onPress={() => setQuantity(quantity + 1)}>
                  <Plus size={20} color="#0F172A" />
                </Pressable>
              </View>
            </View>
            
            <View style={{ height: 40 }} />
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Pressable style={styles.confirmBtn} onPress={handleConfirm}>
              <LinearGradient colors={['#064E3B', '#059669']} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={styles.btnGradient}>
                <Text style={styles.btnText}>Thêm vào giỏ</Text>
                <Text style={styles.btnTotal}>{new Intl.NumberFormat('vi-VN').format(totalPrice)}đ</Text>
              </LinearGradient>
            </Pressable>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end' },
  bgClose: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  modalContainer: { 
    backgroundColor: '#F8FAFC', borderTopLeftRadius: 32, borderTopRightRadius: 32, 
    height: height * 0.85, overflow: 'hidden' 
  },
  
  headerImageContainer: { width: '100%', height: 220, position: 'relative' },
  headerImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imageGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120 },
  closeBtn: { 
    position: 'absolute', top: 20, right: 20, width: 40, height: 40, 
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, 
    justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(10px)'
  },
  headerTitleBox: { position: 'absolute', bottom: 20, left: 24, right: 24 },
  title: { fontSize: 24, fontWeight: '900', color: '#FFFFFF', marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 },
  basePrice: { fontSize: 18, fontWeight: '700', color: '#A7F3D0' },
  
  scrollContent: { padding: 24, paddingBottom: 100 },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  reqBadge: { backgroundColor: '#FEE2E2', color: '#EF4444', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: '700' },
  optBadge: { backgroundColor: '#F1F5F9', color: '#64748B', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  optionCard: { 
    flex: 1, minWidth: '45%', padding: 16, borderRadius: 20, 
    backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#F1F5F9',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
  },
  optionCardActive: { borderColor: '#059669', backgroundColor: '#ECFDF5' },
  optionContent: { flex: 1 },
  optionText: { fontSize: 15, fontWeight: '700', color: '#334155', marginBottom: 4 },
  optionTextActive: { color: '#064E3B' },
  optionPrice: { fontSize: 13, color: '#64748B' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  
  subTitle: { fontSize: 15, fontWeight: '700', color: '#475569', marginBottom: 12, marginTop: 12 },
  chipRow: { gap: 12, paddingRight: 24 },
  chip: { 
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, 
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12
  },
  chipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#FFFFFF' },
  
  toppingList: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  toppingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  toppingInfo: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { 
    width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: '#CBD5E1', 
    marginRight: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' 
  },
  checkboxActive: { backgroundColor: '#059669', borderColor: '#059669' },
  toppingName: { fontSize: 15, fontWeight: '600', color: '#334155' },
  toppingPrice: { fontSize: 15, fontWeight: '700', color: '#059669' },
  
  qtySection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#F1F5F9' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  qtyBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 18, fontWeight: '800', color: '#0F172A', minWidth: 20, textAlign: 'center' },
  
  footer: { 
    position: 'absolute', bottom: 0, left: 0, right: 0, 
    backgroundColor: '#FFFFFF', padding: 24, paddingBottom: 32,
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 15
  },
  confirmBtn: { borderRadius: 20, overflow: 'hidden', shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  btnGradient: { paddingVertical: 18, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  btnTotal: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' }
});

export default ProductSelectionModal;
