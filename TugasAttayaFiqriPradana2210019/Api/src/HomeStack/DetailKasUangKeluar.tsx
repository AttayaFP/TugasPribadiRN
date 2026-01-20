import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Appbar, Card, Avatar, IconButton, Divider } from 'react-native-paper';
import Ionicons from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { ipAddress } from '../../IpPublic';

const DetailKasKeluar = ({ navigation, route }: any) => {
  const { notrans } = route.params;
  const [dataDetail, setDataDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const getDetailData = async () => {
    const token = await AsyncStorage.getItem('userToken');

    try {
      const response = await fetch(
        `${ipAddress}/api/kas-keluar/detail/${notrans}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const res = await response.json();

      if (response.ok) {
        setDataDetail(res.data);
      } else {
        Alert.alert('Error', res.message || res.msg || 'Gagal mengambil data');
      }
    } catch (error) {
      Alert.alert('Error', String(error));
    } finally {
      setLoading(false);
    }
  };

  const formatTanggal = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const hapusDataKasKeluar = async () => {
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin menghapus kas keluar ini?\nSaldo akan dikembalikan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const token = await AsyncStorage.getItem('userToken');

            try {
              const response = await fetch(
                `${ipAddress}/api/kas-keluar/delete/${notrans}`,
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
                Alert.alert(
                  'Berhasil',
                  'Saldo telah dikembalikan.',
                  [{ text: 'OK', onPress: () => navigation.replace('HomePage') }],
                );
              } else {
                Alert.alert(
                  'Gagal',
                  res.message || res.msg || 'Gagal menghapus data',
                );
              }
            } catch (error) {
              Alert.alert('Error', 'Terjadi kesalahan');
            }
          },
        },
      ],
    );
  };

  const editDataKasKeluar = () => {
    navigation.navigate('EditKasUangKeluar', { notrans });
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getDetailData();
    }, [notrans]),
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );
  }

  if (!dataDetail) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <Text>Data tidak ditemukan</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Appbar pakai Ionicons manual biar aman */}
      <Appbar.Header>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Appbar.Content title="Detail Kas Keluar" />
      </Appbar.Header>

      <View style={styles.cardContainer}>
        <Card style={styles.card}>
          <Card.Title
            title={
              <Text style={styles.boldText}>
                No.Ref: {dataDetail.notrans_2210019}
              </Text>
            }
            subtitle={
              <View>
                <Text style={styles.grayText}>
                  Tanggal: {formatTanggal(dataDetail.tanggal_2210019)}
                </Text>

                <Text style={styles.redText}>
                  Jumlah: Rp{' '}
                  {Number(dataDetail.jumlahuang_2210019 || 0).toLocaleString(
                    'id-ID',
                  )}
                </Text>

                <Text>
                  Keterangan: {dataDetail.keterangan_2210019 || '-'}
                </Text>
              </View>
            }
            left={(props) => (
              <Avatar.Icon
                {...props}
                style={styles.avatar}
                icon={({ size, color }) => (
                  <Ionicons name="cash-outline" size={size} color={color} />
                )}
                color="#E53935"
              />
            )}
          />

          <Divider />

          <Card.Actions>
            <IconButton
              icon={({ size, color }) => (
                <Ionicons name="trash-outline" size={size} color={color} />
              )}
              iconColor="#fff"
              style={styles.deleteButton}
              onPress={hapusDataKasKeluar}
            />
            <IconButton
              icon={({ size, color }) => (
                <Ionicons name="create-outline" size={size} color={color} />
              )}
              iconColor="#fff"
              style={styles.editButton}
              onPress={editDataKasKeluar}
            />
          </Card.Actions>
        </Card>
      </View>
    </View>
  );
};

export default DetailKasKeluar;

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

  redText: {
    color: '#e32323',
    fontWeight: 'bold',
  },

  avatar: {
    backgroundColor: '#FFEBEE',
  },

  deleteButton: { backgroundColor: '#e32323' },
  editButton: { backgroundColor: '#6519e7' },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
