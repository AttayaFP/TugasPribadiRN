import { StyleSheet, Text, View, Alert } from 'react-native';
import React, { useEffect, useState } from 'react';
import { ipAddress } from '../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Snackbar,
  TextInput,
} from 'react-native-paper';

export default function FormValidasiScanQR({ route, navigation }) {
  const { noReferensi } = route.params;

  const [resultData, setResultData] = useState(null);
  const [resultJumlahUang, setResultJumlahUang] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [pesan, setPesan] = useState('');

  const formatRupiah = angka => {
    let numberString = angka.replace(/[^\d]/g, '');
    let formatted = numberString.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  };

  const ambilData = async () => {
    const token = await AsyncStorage.getItem('userToken');
    try {
      const response = await fetch(
        `${ipAddress}/api/minta-uang/detail/${noReferensi}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const res = await response.json();

      if (res.status === true) {
        setResultData(res.result);
        setResultJumlahUang(res.result.jumlahuang.toString());
      } else {
        Alert.alert('Error', res.pesan);
      }
    } catch (error) {
      Alert.alert('Error', `An error occurred: ${error}`);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const prosesPermintaan = async () => {
    setLoading(true);

    Alert.alert('Konfirmasi', 'Proses Permintaan Uang ini ?', [
      {
        text: 'Batal',
        style: 'cancel',
        onPress: () => setLoading(false),
      },
      {
        text: 'Ya, Kirim',
        style: 'destructive',
        onPress: async () => {
          const userToken = await AsyncStorage.getItem('userToken');

          try {
            const response = await fetch(
              `${ipAddress}/api/minta-uang/proses-permintaan/${noReferensi}`,
              {
                method: 'PUT',
                headers: {
                  Accept: 'application/json',
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                  jmluang: resultJumlahUang,
                }),
              },
            );

            const res = await response.json();

            if (res.status === true) {
              setIsSuccess(true);
              setPesan(res.pesan);
            } else {
              Alert.alert('Gagal', res.pesan);
            }
          } catch (error) {
            Alert.alert('Error', `An error occurred: ${error}`);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content
          titleStyle={{ fontSize: 18 }}
          title="Permintaan Uang"
        />
        <Appbar.Action
          icon="home"
          onPress={() => navigation.replace('FormValidasiScanQR')}
        />
      </Appbar.Header>

      <View style={styles.formContainer}>
        <TextInput
          label="Permintaan Uang"
          value={
            resultData
              ? formatRupiah(resultData.jumlahuang.toString())
              : '0'
          }
          style={styles.inputText}
          right={<TextInput.Icon icon="cash" />}
          textColor="#330bb7"
          disabled
        />

        <TextInput
          label="Nama User Yang Minta"
          value={resultData ? resultData.dari_namauser : '-'}
          style={styles.inputText}
          right={<TextInput.Icon icon="account-details" />}
          textColor="#330bb7"
          disabled
        />

        <Button
          icon="check-decagram"
          mode="contained"
          onPress={prosesPermintaan}
          style={{ marginTop: 30 }}
        >
          Proses Permintaan
        </Button>
      </View>

      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}

      {isSuccess && (
        <Snackbar
          visible={true}
          duration={2500}
          onDismiss={() => {
            setIsSuccess(false);
            navigation.replace('Tabs');
          }}
        >
          {pesan}
        </Snackbar>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  inputText: {
    backgroundColor: 'white',
    marginTop: 10,
    elevation: 3,
    fontWeight: 'bold',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
