import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Appbar, Card, Avatar, IconButton, Divider } from 'react-native-paper';
import Ionicons from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { ipAddress } from '../../IpPublic';

const DetailKasUangMasuk = ({ navigation, route }: any) => {
  const { notrans } = route.params;
  const [dataDetail, setDataDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ================= FETCH DETAIL (LOGIKA TETAP) =================
  const getDetailData = async () => {
    const token = await AsyncStorage.getItem('userToken');
    try {
      const response = await fetch(
        `${ipAddress}/api/kas-masuk/detail/${notrans}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const res = await response.json();
      console.log('DETAIL RESPONSE:', res);

      if (response.ok) {
        setDataDetail(res.data);
      } else {
        Alert.alert('Error', res.message || 'Gagal mengambil data');
      }
    } catch (error) {
      Alert.alert('Error', String(error));
    } finally {
      setLoading(false);
    }
  };

  // ================= DELETE (LOGIKA TETAP) =================
  const hapusDataKasMasuk = async () => {
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin menghapus data kas masuk ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const token = await AsyncStorage.getItem('userToken');

            try {
              const response = await fetch(
                `${ipAddress}/api/kas-masuk/delete/${notrans}`,
                {
                  method: 'DELETE',
                  headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                },
              );

              const res = await response.json();

              if (response.ok) {
                Alert.alert('Berhasil', res.message || 'Data berhasil dihapus');
                navigation.goBack();
              } else {
                Alert.alert('Gagal', res.message || 'Gagal menghapus data');
              }
            } catch (error) {
              Alert.alert('Error', String(error));
            }
          },
        },
      ],
    );
  };

  // ================= EDIT (LOGIKA TETAP) =================
  const editDataKasMasuk = () => {
    navigation.navigate('EditKasUangMasuk', { notrans });
  };

  const formatTanggal = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getDetailData();
    }, [notrans]),
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!dataDetail) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
        <Text>Data tidak ditemukan</Text>
      </View>
    );
  }

  // ✅ AMAN dari undefined / string
  const jumlah = Number(dataDetail?.jumlahuang_2210019 || 0);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

      {/* ✅ Appbar icon pakai Ionicons manual (bukan Appbar.BackAction) */}
      <Appbar.Header>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Appbar.Content title="Detail Kas Masuk" />
      </Appbar.Header>

      <View style={styles.cardContainer}>
        <Card style={styles.card}>
          <Card.Title
            title={<Text style={styles.boldText}>No.Ref: {dataDetail.notrans_2210019}</Text>}
            subtitle={
              <View>
                <Text style={styles.grayText}>
                  Tanggal: {formatTanggal(dataDetail.tanggal_2210019)}
                </Text>

                <Text style={styles.greenText}>
                  Jumlah: Rp {jumlah.toLocaleString('id-ID')}
                </Text>

                <Text>Keterangan: {dataDetail.keterangan_2210019}</Text>
              </View>
            }
            // ✅ Avatar.Icon pakai icon renderer Ionicons
            left={(props) => (
              <Avatar.Icon
                {...props}
                style={styles.avatar}
                icon={({ size, color }) => (
                  <Ionicons name="cash-outline" size={size} color={color} />
                )}
                color="#04a032"
              />
            )}
          />

          <Divider />

          <Card.Actions>
            {/* ✅ IconButton pakai Ionicons renderer */}
            <IconButton
              icon={({ size, color }) => (
                <Ionicons name="trash-outline" size={size} color={color} />
              )}
              iconColor="#fff"
              style={styles.deleteButton}
              onPress={hapusDataKasMasuk}
            />

            <IconButton
              icon={({ size, color }) => (
                <Ionicons name="create-outline" size={size} color={color} />
              )}
              iconColor="#fff"
              style={styles.editButton}
              onPress={editDataKasMasuk}
            />
          </Card.Actions>
        </Card>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  appbarIconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardContainer: { padding: 20 },
  card: { borderRadius: 10, elevation: 4 },

  boldText: { fontWeight: 'bold' },
  grayText: { color: 'gray' },

  greenText: {
    color: '#04a032',
    fontWeight: 'bold',
  },

  avatar: {
    backgroundColor: '#E8F5E9',
  },

  deleteButton: { backgroundColor: '#e32323' },
  editButton: { backgroundColor: '#6519e7' },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DetailKasUangMasuk;
