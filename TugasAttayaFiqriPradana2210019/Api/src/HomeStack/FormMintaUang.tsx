import React, { useState } from 'react';
import { View, StyleSheet, Alert, Text, TouchableOpacity, ScrollView } from 'react-native';
import {
  Appbar,
  TextInput,
  Button,
  Snackbar,
  ActivityIndicator,
} from 'react-native-paper';
import { ipAddress } from '../../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import QRCode from 'react-native-qrcode-svg';
import Ionicons from '@react-native-vector-icons/ionicons';

export default function FormMintaUangPage({ navigation }: any) {
  const [jmluang, setJmluang] = useState('');
  const [errorJmluang, setErrorJmluang] = useState('');
  const [noReferensi, setNoReferensi] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [pesanSukses, setpesanSukses] = useState('');

  // Format sederhana: 1234567 -> Rp 1.234.567
  const formatRupiah = (value: string) => {
    const onlyNumber = value.replace(/[^0-9]/g, '');
    if (!onlyNumber) return '';
    return (
      'Rp ' +
      onlyNumber.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    );
  };

  const handleChange = (text: string) => {
    setJmluang(formatRupiah(text));
  };

  const handleMintaUang = async () => {
      const rawAmount = jmluang.replace(/[^\d]/g, '');
      console.log('Original Amount:', jmluang);
      console.log('Parsed Amount:', rawAmount);

      const data = {
        jmluang: rawAmount,
      };

      const userToken = await AsyncStorage.getItem('userToken');
      console.log('User Token:', userToken ? 'Available' : 'Missing');

      try {
        console.log('Sending request to:', `${ipAddress}/api/minta-uang/save`);
        const response = await fetch(`${ipAddress}/api/minta-uang/save`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        console.log('API Result:', result);

        if (!response.ok) {
          console.log('Response Error:', result);
          if (result.errors) {
            setErrorJmluang(result.errors.jmluang ? result.errors.jmluang[0] : '');
          } else {
            Alert.alert('Error', result.pesan || result.message || 'Terjadi kesalahan pada server');
          }
        } else {
          setErrorJmluang('');

          if (result.status === false) {
            Alert.alert('Gagal', result.pesan);
          } else {
            console.log('Success! Ref No:', result.data.notref_2210019);
            setNoReferensi(result.data.notref_2210019);
            setIsSuccess(true);
            setpesanSukses(result.pesan);
          }
        }
      } catch (error) {
        console.error('Fetch Error:', error);
        Alert.alert('Error', 'Gagal menghubungi server. Silakan beri tahu saya apa isi log di terminal jika Anda tidak melihat QR Code.');
      } finally {
        setLoading(false);
      }
  };

  return (
    <View style={styles.container}>
      {/* AppBar Custom agar Icon Muncul (Konsisten dengan FormKirimUang) */}
      <Appbar.Header style={styles.appbar}>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Appbar.Content
          title="Form Minta Uang"
          titleStyle={styles.appbarTitle}
        />

        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.replace('HomePage')}>
          <Ionicons name="home" size={24} color="#fff" />
        </TouchableOpacity>
      </Appbar.Header>

      <ScrollView 
        style={styles.formContainer}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          label="Jumlah Uang"
          value={jmluang}
          onChangeText={handleChange}
          keyboardType="numeric"
          style={styles.inputText}
          left={<TextInput.Icon icon={() => <Ionicons name="cash-outline" size={20} />} />}
          error={!!errorJmluang}
          disabled={noReferensi !== ''}
          mode="outlined"
        />

        {errorJmluang ? (
          <Text style={styles.errorText}>{errorJmluang}</Text>
        ) : null}

        {noReferensi ? (
          <View style={styles.qrContainer}>
            <Text style={styles.qrText}>
              Silakan Scan QR Berikut :
            </Text>

            <View style={styles.qrWrapper}>
              <QRCode
                value={noReferensi}
                size={220}
                color="black"
                backgroundColor="white"
                logo={require('../../../../assets/images/uangmasuk.png')}
                logoSize={50}
                logoBorderRadius={10}
                logoBackgroundColor="white"
              />
            </View>
            
            <Text style={styles.noRefText}>No. Referensi: {noReferensi}</Text>
            
            <Button
              mode="contained"
              onPress={() => navigation.replace('HomePage')}
              style={styles.doneButton}
            >
              Selesai
            </Button>
          </View>
        ) : (
          <Button
            mode="elevated"
            onPress={handleMintaUang}
            style={{
              marginTop: 20,
              backgroundColor: loading ? 'gray' : '#6a11cb',
            }}
            labelStyle={{ fontSize: 18, color: 'white' }}
            disabled={loading}
          >
            {loading ? 'Sedang Generate QR Code...' : 'Minta'}
          </Button>
        )}
      </ScrollView>

      {isSuccess && (
        <Snackbar
          visible={true}
          onDismiss={() => {
            setIsSuccess(false);
          }}
          duration={2000}
        >
          {pesanSukses}
        </Snackbar>
      )}

      {/* Loading overlay */}
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  appbar: {
    backgroundColor: '#5100b5',
    elevation: 4,
  },
  appbarTitle: {
    color: '#fff',
    fontWeight: 'bold',
  },
  appbarIconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  inputText: {
    backgroundColor: 'white',
    marginTop: 10,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
  },
  qrContainer: {
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 15,
    elevation: 2,
    marginBottom: 20,
  },
  qrText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  qrWrapper: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 4,
  },
  noRefText: {
    marginTop: 15,
    fontSize: 14,
    color: '#666',
    fontFamily: 'monospace',
  },
  doneButton: {
    marginTop: 20,
    width: '100%',
    backgroundColor: '#6a11cb',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
