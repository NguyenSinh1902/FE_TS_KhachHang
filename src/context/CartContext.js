import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

const CartContext = createContext({});

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product, quantity = 1, toppings = []) => {
    setCart((prev) => {
      // Check if same product with same toppings exists
      const existingIndex = prev.findIndex(item => 
        item.idSanPham === product.idSanPham &&
        item.idBienThe === product.idBienThe &&
        item.da === product.da &&
        item.duong === product.duong &&
        JSON.stringify(item.danhSachTopping) === JSON.stringify(toppings)
      );

      if (existingIndex >= 0) {
        const newCart = [...prev];
        newCart[existingIndex].soLuong += quantity;
        return newCart;
      }

      return [...prev, {
        idSanPham: product.idSanPham,
        tenSanPham: product.tenSanPham,
        gia: product.gia || product.giaBanMacDinh || product.giaBan || (product.danhSachBienThe && product.danhSachBienThe.length > 0 ? product.danhSachBienThe[0].giaBan : 0),
        hinhAnh: product.hinhAnh,
        soLuong: quantity,
        danhSachTopping: toppings,
        idBienThe: product.idBienThe,
        tenBienThe: product.tenBienThe,
        da: product.da,
        duong: product.duong,
      }];
    });
    Alert.alert('Thành công', 'Đã thêm vào giỏ hàng');
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, delta) => {
    setCart((prev) => {
      const newCart = [...prev];
      const newQ = newCart[index].soLuong + delta;
      if (newQ > 0) {
        newCart[index].soLuong = newQ;
      }
      return newCart;
    });
  };

  const clearCart = () => setCart([]);

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.gia * item.soLuong), 0);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, getTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
