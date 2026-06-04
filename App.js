import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, View, ActivityIndicator, Alert } from 'react-native';
import { Coffee, Calendar, CalendarCheck, User } from 'lucide-react-native';
import CustomAlert, { alertRef, showCustomAlert } from './src/components/CustomAlert';

// Override global Alert
Alert.alert = (title, message, buttons) => {
  showCustomAlert(title, message, buttons);
};
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';

// Auth Screens
import PhoneScreen from './src/screens/Auth/PhoneScreen';
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/Auth/ForgotPasswordScreen';

// App Screens
import HomeScreen from './src/screens/Home/HomeScreen';
import BookingScreen from './src/screens/Booking/BookingScreen';
import BookingHistoryScreen from './src/screens/Booking/BookingHistoryScreen';
import CheckoutScreen from './src/screens/Checkout/CheckoutScreen';
import VNPayScreen from './src/screens/Checkout/VNPayScreen';
import ProfileScreen from './src/screens/Profile/ProfileScreen';

const AuthStack = createNativeStackNavigator();
const AppStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─── Auth Navigation (Chưa đăng nhập) ─────────────────────────────────────
const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <AuthStack.Screen name="Phone" component={PhoneScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
    <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </AuthStack.Navigator>
);

// ─── Main Tabs ───────────────────────────────────────────────────────────
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: '#059669',
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle: { borderTopWidth: 0, elevation: 10, shadowColor: '#000', height: 60, paddingBottom: 10 },
      tabBarIcon: ({ color, size }) => {
        if (route.name === 'HomeTab') return <Coffee size={size} color={color} />;
        if (route.name === 'BookingTab') return <Calendar size={size} color={color} />;
        if (route.name === 'HistoryTab') return <CalendarCheck size={size} color={color} />;
        if (route.name === 'ProfileTab') return <User size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Trang Chủ' }} />
    <Tab.Screen name="BookingTab" component={BookingScreen} options={{ title: 'Đặt Bàn' }} />
    <Tab.Screen name="HistoryTab" component={BookingHistoryScreen} options={{ title: 'Lịch Sử Đặt' }} />
    <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Cá Nhân' }} />
  </Tab.Navigator>
);

// ─── App Navigation (Đã đăng nhập) ────────────────────────────────────────
const AppNavigator = () => (
  <AppStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
    <AppStack.Screen name="Main" component={MainTabs} />
    <AppStack.Screen name="Checkout" component={CheckoutScreen} options={{ animation: 'slide_from_bottom' }} />
    <AppStack.Screen name="VNPay" component={VNPayScreen} options={{ animation: 'slide_from_right' }} />
  </AppStack.Navigator>
);

// ─── Root: Tự động chọn Auth hay App dựa trên token ───────────────────────
const RootNavigator = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ECFDF5' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      {token ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

// ─── Root App ──────────────────────────────────────────────────────────────
const App = () => (
  <AuthProvider>
    <CartProvider>
      <RootNavigator />
      <CustomAlert ref={alertRef} />
    </CartProvider>
  </AuthProvider>
);

export default App;
