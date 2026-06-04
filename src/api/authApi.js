import axiosClient from './axiosClient';

const authApi = {
  // Bước 1: Kiểm tra SĐT đã tồn tại chưa
  checkPhone: (soDienThoai) =>
    axiosClient.post('/auth/khach-hang/check-sdt', { soDienThoai }),

  // Kịch bản A: SĐT mới - đăng ký
  register: (data) =>
    axiosClient.post('/auth/khach-hang/dang-ky', data),
    // data: { soDienThoai, hoTen, email, matKhau, gioiTinh }

  // Kịch bản B: SĐT đã có - đăng nhập
  login: (data) =>
    axiosClient.post('/auth/khach-hang/dang-nhap', data),
    // data: { soDienThoai, matKhau }

  // Quên mật khẩu / Kích hoạt tài khoản - gửi OTP qua email
  forgotPassword: (data) =>
    axiosClient.post('/auth/khach-hang/request-otp', null, { params: data }),
    // data: { soDienThoai, email }

  // Xác nhận OTP và đặt mật khẩu mới
  resetPassword: (data) =>
    axiosClient.post('/auth/khach-hang/reset-password', data),
    // data: { soDienThoai, otp, matKhauMoi, email }

  // Lấy thông tin profile khách hàng
  getProfile: () =>
    axiosClient.get('/auth/khach-hang/profile'),
};

export default authApi;
