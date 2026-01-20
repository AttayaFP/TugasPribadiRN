import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Avatar, FAB } from 'react-native-elements';
import { LinearGradient } from 'react-native-linear-gradient';
import Icon from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { ipAddress, IpSaja } from '../../IpPublic';

const UserScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);

  // ✅ TAMBAHAN: bikin "cache buster" biar foto baru pasti kebaca
  const [imgRefreshKey, setImgRefreshKey] = useState<number>(Date.now());

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    try {
      const token = await AsyncStorage.getItem('userToken');

      if (token) {
        // kirim logout ke backend
        await fetch(`${ipAddress}/api/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      }
      await AsyncStorage.removeItem('userToken');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      console.log('LOGOUT ERROR:', error);
      await AsyncStorage.removeItem('userToken');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  // ====== fetchUserProfile + useFocusEffect (punyamu sendiri) ======
  const fetchUserProfile = async () => {
    // ✅ TAMBAHAN: supaya saat balik ke screen ini dia fetch ulang dengan jelas
    setLoading(true);

    const token = await AsyncStorage.getItem('userToken');

    if (!token) {
      navigation.replace('Login');
      return;
    }

    try {
      const response = await fetch(`${ipAddress}/api/data-pengguna`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);

        // ✅ TAMBAHAN: tiap selesai fetch, paksa refresh gambar (anti cache)
        setImgRefreshKey(Date.now());
      } else {
        console.log('Error:', data.message || 'Failed to fetch user data');
        navigation.replace('Login');
      }
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchUserProfile();
    }, []),
  );
  // =========================================================

  // ✅ TAMBAHAN: URL foto yang rapi + anti-cache query param
  const photoUrl =
    user?.photo_thumb
      ? `${IpSaja}${user.photo_thumb}?t=${imgRefreshKey}`
      : user?.photo
        ? `${IpSaja}${user.photo}?t=${imgRefreshKey}`
        : null;

  if (loading) {
    return (
      <LinearGradient
        colors={['#6a11cb', '#2575fc']}
        style={styles.loadingContainer}
      >
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#6a11cb', '#2575fc']} style={styles.container}>
      <View style={styles.profileHeader}>
        <Avatar
          rounded
          size="xlarge"
          source={
            // ✅ PERBAIKAN TANPA NGUBAH STRUKTUR: tetap pakai logic kamu, cuma dibuat URL valid + anti-cache
            photoUrl
              ? { uri: photoUrl }
              : require('../../../../assets/images/foto1.jpg')
          }
          containerStyle={styles.avatar}
        />

        <Text style={styles.username}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <TouchableOpacity onPress={handleLogout}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 20,
              backgroundColor: '#d31a1a',
              padding: 10,
              borderRadius: 10,
            }}
          >
            <Icon name="log-out-outline" size={20} color="white" />
            <Text style={{ color: 'white', marginLeft: 10 }}>
              Keluar Aplikasi
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Modal Konfirmasi Logout */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalMessage}>Apakah Anda yakin ingin keluar?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.logoutButton]}
                onPress={confirmLogout}
              >
                <Text style={styles.logoutButtonText}>Keluar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Tambahan sesuai gambar */}
      <FAB
        color="#caacef"
        icon={<Icon name="pencil" size={24} color="black" />}
        onPress={() => navigation.navigate('ChangePassword')}
        placement="right"
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 50,
  },
  avatar: {
    marginBottom: 20,
    borderWidth: 4,
    borderColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 8,
  },
  username: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  email: {
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
  },
  logoutButton: {
    backgroundColor: '#d31a1a',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  logoutButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default UserScreen;
