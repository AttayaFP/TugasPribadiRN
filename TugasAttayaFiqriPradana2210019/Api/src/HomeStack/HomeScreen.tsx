import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { ipAddress } from '../../IpPublic';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [jumlahSaldo, setJumlahSaldo] = useState(0);

  // 🔹 FORMAT RUPIAH (WAJIB ADA)
  const formatRupiah = (angka: number) => {
    return `Rp ${angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  };

  const fetchUserProfile = async () => {
    const token = await AsyncStorage.getItem('userToken');

    const response = await fetch(`${ipAddress}/api/data-pengguna`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    setUser(data);
  };

  const fetchSaldoUser = async () => {
    const token = await AsyncStorage.getItem('userToken');

    const response = await fetch(`${ipAddress}/api/get-saldo`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const res = await response.json();
    setJumlahSaldo(res.data.jumlahsaldo ?? 0);
  };

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadData = async () => {
        try {
          setLoading(true);
          await fetchUserProfile();
          await fetchSaldoUser();
        } catch {
          Alert.alert('Error', 'Gagal memuat data');
        } finally {
          if (isActive) setLoading(false);
        }
      };

      loadData();

      return () => {
        isActive = false;
      };
    }, []),
  );

  if (loading) {
    return (
      <LinearGradient
        colors={['#6a11cd', '#2575fc']}
        style={styles.loadingContainer}
      >
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#6a3093', '#a044ff']}
        style={styles.headerSaldo}
      >
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.saldoText}>Saldo</Text>
            <Text style={styles.saldoAmount}>{formatRupiah(jumlahSaldo)}</Text>
          </View>

          <Image
            source={require('../../../../assets/images/tayaapay.png')}
            style={styles.logo}
          />
        </View>

        <View style={styles.buttonContainer}>
          <View style={{ marginLeft: 20 }}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('MintaUang')}
            >
              <Ionicons name="cash-outline" size={20} color="white" />
            </TouchableOpacity>
            <Text style={styles.buttonText}>Minta</Text>
          </View>

          <View style={{ marginLeft: 20 }}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('KirimUang')}
            >
              <Ionicons name="send-outline" size={20} color="white" />
            </TouchableOpacity>
            <Text style={styles.buttonText}>Kirim</Text>
          </View>
        </View>
      </LinearGradient>
      <LinearGradient
        colors={['#efeef0', '#ffffff']}
        style={styles.menuContainer}
      >
        <Text style={styles.menuTextHeader}>Pilih Menu</Text>
        <View style={styles.menuContent}>
          <TouchableOpacity onPress={() => navigation.navigate('MasukUang')}>
            <Image
              source={require('../../../../assets/images/uangmasuk.png')}
              style={styles.menuIcon}
            />
            <Text style={styles.menuText}>Masuk</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('KeluarUang')}>
            <Image
              source={require('../../../../assets/images/uangkeluar.png')}
              style={styles.menuIcon}
            />
            <Text style={styles.menuText}>Keluar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Laporan')}>
            <Image
              source={require('../../../../assets/images/report.png')}
              style={styles.menuIcon}
            />
            <Text style={styles.menuText}>Laporan</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e7e2e2',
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
  headerSaldo: {
    marginVertical: 20,
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saldoText: {
    color: 'white',
    fontSize: 18,
  },
  saldoAmount: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  logo: {
    width: 90,
    height: 40,
    elevation: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 30,
    backgroundColor: '#bdbbbb',
    padding: 10,
    borderRadius: 50,
  },
  buttonText: {
    color: 'white',
    marginTop: 3,
  },
  menuContainer: {
    marginVertical: 20,
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },
  menuTextHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 10,
  },
  menuContent: {
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  menuIcon: {
    width: 50,
    height: 50,
    marginBottom: 3,
  },
  menuText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
});