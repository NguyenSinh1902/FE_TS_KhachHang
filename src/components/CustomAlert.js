import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Animated, Dimensions } from 'react-native';
import { AlertCircle, CheckCircle, Info } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
export const alertRef = React.createRef();

export const showCustomAlert = (title, message, buttons = [], type = 'info') => {
  if (alertRef.current) {
    let derivedType = type;
    const t = title ? title.toLowerCase() : '';
    if (t.includes('thành công') || t.includes('hoàn tất')) derivedType = 'success';
    if (t.includes('lỗi') || t.includes('thất bại')) derivedType = 'error';
    
    alertRef.current.show(title, message, buttons, derivedType);
  }
};

const CustomAlert = forwardRef((props, ref) => {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState({ title: '', message: '', buttons: [], type: 'info' });
  
  const scale = useState(new Animated.Value(0.8))[0];
  const opacity = useState(new Animated.Value(0))[0];

  useImperativeHandle(ref, () => ({
    show: (title, message, buttons, type) => {
      setConfig({ title, message, buttons: buttons || [], type });
      setVisible(true);
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true })
      ]).start();

      if (!buttons || buttons.length === 0) {
        setTimeout(() => {
          closeAlert();
        }, 2500);
      }
    }
  }));

  const closeAlert = (callback) => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 0.9, duration: 150, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 150, useNativeDriver: true })
    ]).start(() => {
      setVisible(false);
      if (typeof callback === 'function') callback();
    });
  };

  const getTheme = () => {
    switch (config.type) {
      case 'success': return { colors: ['#059669', '#047857'], icon: CheckCircle };
      case 'error': return { colors: ['#EF4444', '#DC2626'], icon: AlertCircle };
      default: return { colors: ['#3B82F6', '#2563EB'], icon: Info };
    }
  };

  if (!visible) return null;
  const theme = getTheme();
  const Icon = theme.icon;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={() => closeAlert()}>
      <View style={styles.overlay}>
        <Pressable style={styles.bgClose} onPress={() => closeAlert()} />
        
        <Animated.View style={[styles.alertBox, { opacity, transform: [{ scale }] }]}>
          <LinearGradient colors={theme.colors} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={styles.header}>
            <View style={styles.iconBox}>
              <Icon size={24} color={theme.colors[0]} />
            </View>
            <Text style={styles.title}>{config.title}</Text>
          </LinearGradient>
          
          <View style={styles.content}>
            <Text style={styles.message}>{config.message}</Text>
            
            {config.buttons && config.buttons.length > 0 && (
              <View style={styles.buttonRow}>
                {config.buttons.map((btn, index) => {
                  const isCancel = btn.style === 'cancel' || (btn.text || '').toLowerCase().includes('hủy');
                  return (
                    <Pressable 
                      key={index} 
                      style={[styles.button, isCancel ? styles.btnCancel : styles.btnOk]}
                      onPress={() => closeAlert(btn.onPress)}
                    >
                      <Text style={[styles.btnText, isCancel ? styles.btnTextCancel : { color: theme.colors[0] }]}>
                        {btn.text || 'OK'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', 
    justifyContent: 'center', alignItems: 'center' 
  },
  bgClose: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  alertBox: { 
    width: width * 0.85, backgroundColor: '#FFFFFF', 
    borderRadius: 24, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 15
  },
  header: { 
    flexDirection: 'row', alignItems: 'center', 
    paddingHorizontal: 20, paddingVertical: 16, gap: 12 
  },
  iconBox: { 
    width: 40, height: 40, borderRadius: 20, 
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2
  },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  content: { padding: 24, paddingTop: 20 },
  message: { fontSize: 15, color: '#475569', lineHeight: 22, textAlign: 'center', marginBottom: 8 },
  
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  button: { 
    flex: 1, paddingVertical: 12, borderRadius: 16, 
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5 
  },
  btnOk: { borderColor: '#F1F5F9', backgroundColor: '#F8FAFC' },
  btnCancel: { borderColor: '#FEE2E2', backgroundColor: '#FEF2F2' },
  btnText: { fontSize: 15, fontWeight: '800' },
  btnTextCancel: { color: '#EF4444' }
});

export default CustomAlert;
