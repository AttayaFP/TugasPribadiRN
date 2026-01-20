import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import QRCode from 'react-native-qrcode-svg';

import {
  Camera,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';

const ScanQRScreen = () => {
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  // === untuk QR Saya ===
  const [showMyQR, setShowMyQR] = useState(false);
  const [myQRValue, setMyQRValue] = useState<string>('Guest_2210019');

  // === Ambil username untuk QR Saya ===
  useEffect(() => {
    const loadUser = async () => {
      try {
        const u = (await AsyncStorage.getItem('username_2210019')) || '';
        const username = (u || '').trim() || 'Guest_2210019';
        const payload = JSON.stringify({
          type: 'USER_ID',
          username,
          ts: Date.now(),
        });
        setMyQRValue(payload);
      } catch {
        setMyQRValue('Guest_2210019');
      }
    };
    loadUser();
  }, []);

  // === Minta izin kamera ===
  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      if (status === 'granted') {
        setHasPermission(true);
      } else {
        Alert.alert(
          'Izin Kamera Diperlukan',
          'Silakan izinkan kamera di pengaturan untuk memindai QR.',
        );
      }
    })();
  }, []);

  // === Pilih kamera belakang ===
  const device = useCameraDevice('back');

  // === Scanner ===
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: codes => {
      if (codes.length && !scannedData) {
        const value = codes[0]?.value ?? '';
        setScannedData(value);
        Alert.alert('QR Code Terdeteksi', value);
      }
    },
  });

  if (device == null) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#FFF' }}>📷 Memuat kamera...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>📷 Scan QR</Text>

        {/* Toggle Mode */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, !showMyQR && styles.toggleActive]}
            onPress={() => setShowMyQR(false)}
            activeOpacity={0.85}
          >
            <Text
              style={[styles.toggleText, !showMyQR && styles.toggleTextActive]}
            >
              Mode Scan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, showMyQR && styles.toggleActive]}
            onPress={() => setShowMyQR(true)}
            activeOpacity={0.85}
          >
            <Text
              style={[styles.toggleText, showMyQR && styles.toggleTextActive]}
            >
              QR Saya
            </Text>
          </TouchableOpacity>
        </View>

        {/* === MODE QR SAYA === */}
        {showMyQR ? (
          <View style={styles.myQRCard}>
            <Text style={styles.myQRTitle}>QR Saya</Text>
            <View style={styles.qrBox}>
              <QRCode
                value={myQRValue}
                size={220}
                backgroundColor="transparent"
              />
            </View>
            <Text numberOfLines={2} style={styles.payloadPreview}>
              {myQRValue}
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                try {
                  const obj = JSON.parse(myQRValue);
                  const next = JSON.stringify({ ...obj, ts: Date.now() });
                  setMyQRValue(next);
                } catch {
                  setMyQRValue(`Guest_2210019_${Date.now()}`);
                }
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>Perbarui QR</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // === MODE SCAN ===
          <>
            {!hasPermission ? (
              <TouchableOpacity
                style={styles.button}
                onPress={async () => {
                  const status = await Camera.requestCameraPermission();
                  setHasPermission(status === 'granted');
                }}
              >
                <Text style={styles.buttonText}>Izinkan Kamera</Text>
              </TouchableOpacity>
            ) : (
              <>
                <Camera
                  style={styles.preview}
                  device={device}
                  isActive={!showMyQR}
                  codeScanner={codeScanner}
                />
                {scannedData && (
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() => setScannedData(null)}
                  >
                    <Text style={styles.buttonText}>Scan Lagi</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </>
        )}
      </View>
    </LinearGradient>
  );
};

// === Styles ===
const styles = StyleSheet.create({
  gradientBackground: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  preview: {
    width: '92%',
    height: 360,
    borderRadius: 20,
    overflow: 'hidden',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF8D4',
    marginBottom: 10,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#313647',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  toggleActive: {
    backgroundColor: '#FFF8D4',
    borderColor: '#FFF8D4',
  },
  toggleText: {
    color: '#FFF8D4',
    fontWeight: '700',
  },
  toggleTextActive: {
    color: '#313647',
  },
  myQRCard: {
    width: '92%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  myQRTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#313647',
  },
  qrBox: {
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#F5F7FA',
  },
  payloadPreview: {
    fontSize: 12,
    color: '#435663',
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
    backgroundColor: '#FFF8D4',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: '#313647',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ScanQRScreen;
