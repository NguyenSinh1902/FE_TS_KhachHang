import React, { createContext, useContext, useState, useEffect } from 'react';
import safeAsyncStorage from '../utils/storage';
import authApi from '../api/authApi';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const savedToken = await safeAsyncStorage.getItem('customer_token');
      const savedCustomer = await safeAsyncStorage.getItem('customer_info');
      if (savedToken && savedCustomer) {
        setToken(savedToken);
        setCustomer(JSON.parse(savedCustomer));
      }
    } catch (e) {
      console.log('Error loading session:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSession = async (tokenValue, customerInfo) => {
    await safeAsyncStorage.setItem('customer_token', tokenValue);
    await safeAsyncStorage.setItem('customer_info', JSON.stringify(customerInfo));
    setToken(tokenValue);
    setCustomer(customerInfo);
  };

  const logout = async () => {
    await safeAsyncStorage.removeItem('customer_token');
    await safeAsyncStorage.removeItem('customer_info');
    setToken(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, isLoading, saveSession, logout, setCustomer }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
