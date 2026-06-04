import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import customerApi from '../../api/customerApi';
import { useCart } from '../../context/CartContext';

const VNPayScreen = ({ route, navigation }) => {
  const { idHoaDon, amount } = route.params;
  const { clearCart } = useCart();
  const [paymentUrl, setPaymentUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentUrl();
  }, []);

  const fetchPaymentUrl = async () => {
    try {
      const res = await customerApi.getVNPayUrl(idHoaDon, amount);
      const url = res?.paymentUrl || res?.data?.paymentUrl;
      if (url) {
        setPaymentUrl(url);
      } else {
        throw new Error('Không nhận được URL thanh toán');
      }
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể khởi tạo thanh toán VNPAY');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const onNavigationStateChange = (navState) => {
    const { url } = navState;
    if (!url) return;
    
    if (url.includes('vnp_ResponseCode')) {
      // Parse query params
      const queryParams = url.split('?')[1];
      if (queryParams) {
        const params = queryParams.split('&');
        let responseCode = '';
        for (let param of params) {
          const [key, value] = param.split('=');
          if (key === 'vnp_ResponseCode') {
            responseCode = value;
            break;
          }
        }

        if (responseCode === '00') {
          // Bắn request ngầm tới IPN của BE để cập nhật trạng thái
          const queryString = url.split('?')[1];
          fetch(`http://10.0.2.2:8080/api/vnpay/ipn?${queryString}`)
            .then(res => console.log('IPN called success'))
            .catch(e => console.log('Silent vnpay ipn error:', e));
          
          clearCart();
          navigation.navigate('Main');
          Alert.alert('Thanh toán thành công! 🎉', 'Đơn hàng của bạn đã được thanh toán và đang chuẩn bị.');
        } else {
          // Vẫn bắn IPN cho BE ghi nhận giao dịch thất bại
          const queryString = url.split('?')[1];
          fetch(`http://10.0.2.2:8080/api/vnpay/ipn?${queryString}`)
            .catch(e => console.log('Silent vnpay ipn error:', e));

          navigation.goBack();
          Alert.alert('Thanh toán thất bại', 'Giao dịch đã bị hủy hoặc xảy ra lỗi (Mã: ' + responseCode + '). Vui lòng thử lại.');
        }
      }
    } else if (url.includes('/api/payment/vnpay_return') || url.includes('vnpay-return')) {
      // Fallback in case there are no query params for some reason
      clearCart();
      navigation.navigate('Main');
      Alert.alert('Thanh toán hoàn tất', 'Đơn hàng của bạn đã được ghi nhận.');
    }
  };

  if (loading || !paymentUrl) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: paymentUrl }}
        onNavigationStateChange={onNavigationStateChange}
        startInLoadingState={true}
        renderLoading={() => (
          <ActivityIndicator size="large" color="#059669" style={styles.webviewLoading} />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', paddingTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  webviewLoading: { position: 'absolute', top: '50%', left: '50%', marginLeft: -18, marginTop: -18 }
});

export default VNPayScreen;
