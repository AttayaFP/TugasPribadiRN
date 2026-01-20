import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Definisikan tipe data untuk user agar kode lebih aman
interface UserData {
  name: string;
  email: string;
}

const ProfileScreen = () => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true); // State untuk loading

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');

        if (storedUser) {
          // 💡 Perkuat pengecekan parsing JSON
          const parsedUser = JSON.parse(storedUser);

          // Pastikan properti yang diperlukan ada sebelum diset ke state
          if (parsedUser && parsedUser.name && parsedUser.email) {
            setUser(parsedUser);
          } else {
            // Opsional: hapus data yang tidak valid
            await AsyncStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Gagal membaca data user dari AsyncStorage:', error);
      } finally {
        setIsLoading(false); // Setelah selesai membaca, matikan loading
      }
    };

    loadUser();
  }, []); // useEffect hanya dijalankan sekali saat komponen dimuat

  // Tampilkan loading saat data sedang diambil
  if (isLoading) {
    return (
      <LinearGradient
        colors={['#313647', '#435663']}
        style={styles.gradientBackground}
      >
        <ActivityIndicator size="large" color="#FFF8D4" />
        <Text style={styles.subtitle}>Memuat data...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>👤 Profile</Text>
        {user ? (
          <View style={styles.dataContainer}>
            <Text style={styles.subtitle}>**Nama:** {user.name}</Text>
            <Text style={styles.subtitle}>**Email:** {user.email}</Text>
            {/* Tampilkan detail lain di sini */}
          </View>
        ) : (
          <Text style={styles.subtitle}>
            ❌ Anda belum login atau data tidak ditemukan.
          </Text>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center', // Tambahkan ini agar loading di tengah
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 20,
    alignItems: 'center',
  },
  dataContainer: {
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
  },
  subtitle: {
    color: '#FFF8D4',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '600',
  },
});

export default ProfileScreen;
