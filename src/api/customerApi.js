import axiosClient from './axiosClient';

const customerApi = {
  // Gửi yêu cầu đặt bàn
  bookTable: (data) =>
    axiosClient.post('/app-khach/dat-ban', data),
    // data: { thoiGianDat: 'ISOString', soLuongKhach, ghiChuKhachHang }

  // Lấy lịch sử đặt bàn của khách
  getBookingHistory: (sdt) =>
    axiosClient.get(`/app-khach/lich-su-dat-ban?sdt=${sdt}`),

  // Lấy lịch sử đơn hàng của khách
  getOrderHistory: (idKhachHang) =>
    axiosClient.get(`/hoa-don/khach-hang/${idKhachHang}/lich-su`),

  // --- GIAI ĐOẠN 3: MENU & ĐẶT MÓN ---
  getCategories: () =>
    axiosClient.get('/danh-muc'),
    
  getProductsByCategory: (idDanhMuc) =>
    axiosClient.get(`/san-pham/danh-muc/${idDanhMuc}`),

  getToppings: () =>
    axiosClient.get('/san-pham/toppings'),

  placeOrder: (data) =>
    axiosClient.post('/app-khach/dat-mon', data),
    
  getVNPayUrl: (idHoaDon, amount) =>
    axiosClient.get(`/vnpay/create-payment-url?idHoaDon=${idHoaDon}&amount=${amount}`),

  confirmDelivery: (idHoaDon) =>
    axiosClient.post(`/app-khach/xac-nhan-nhan-hang/${idHoaDon}`),

  getCustomerDetail: (idKhachHang) =>
    axiosClient.get(`/khach-hang/${idKhachHang}`)
};

export default customerApi;
