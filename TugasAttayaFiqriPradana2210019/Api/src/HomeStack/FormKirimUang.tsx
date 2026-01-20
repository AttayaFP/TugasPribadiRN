import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { Appbar, TextInput, Button, Snackbar, ActivityIndicator } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ipAddress } from '../../IpPublic';

export default function FormKirimUang({ navigation }: any) {
  const [jmluang, setJmluang] = useState('');
  const [emailPenerima, setEmailPenerima] = useState('');
  const [errorEmail, setErrorEmail] = useState('');
  const [errorJmluang, setErrorJmluang] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pesanSukses, setPesanSukses] = useState('');

  // 🔹 FORMAT RUPIAH
  const formatRupiah = (angka: string) => {
    let numberString = angka.replace(/[^\d]/g, '');
    let formatted = numberString.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  };

  const handleChange = (text: string) => {
    const cleanedInput = text.replace(/[^\d]/g, '');
    setJmluang(formatRupiah(cleanedInput));
  };

  const handleKirimUang = async () => {
    if (!emailPenerima || !jmluang) {
      Alert.alert('Peringatan', 'Harap isi semua kolom');
      return;
    }

    setLoading(true);
    try {
      const userToken = await AsyncStorage.getItem('userToken');
      
      // Bersihkan format Rp dan titik sebelum dikirim ke backend
      const rawJmlUang = parseFloat(jmluang.replace(/[^\d]/g, ''));

      const data = {
        email_penerima: emailPenerima,
        jmluang: rawJmlUang,
      };

      const response = await fetch(`${ipAddress}/api/kirim-uang`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          // Laravel validation errors (array of strings)
          setErrorEmail(result.errors.email_penerima ? result.errors.email_penerima[0] : '');
          setErrorJmluang(result.errors.jmluang ? result.errors.jmluang[0] : '');
        } else {
          // Handle 500 or other errors (controller returns 'pesan')
          Alert.alert('Error', result.pesan || result.message || 'Terjadi kesalahan sistem');
        }
      } else {
        setErrorEmail('');
        setErrorJmluang('');
        if (result.status === false) {
          // Logic error from controller (200 OK but status false)
          Alert.alert('Gagal', result.pesan);
        } else {
          setIsSuccess(true);
          setPesanSukses(result.pesan);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* AppBar Custom agar Icon Muncul (Konsisten dengan FormTambahUangMasuk) */}
      <Appbar.Header style={styles.appbar}>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Appbar.Content
          title="Kirim Uang"
          titleStyle={styles.appbarTitle}
        />

        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.replace('HomePage')}>
          <Ionicons name="home" size={24} color="#fff" />
        </TouchableOpacity>
      </Appbar.Header>

      <View style={styles.formContainer}>
        <TextInput
          label="Email Penerima"
          left={<TextInput.Icon icon={() => <Ionicons name="mail-outline" size={20} />} />}
          keyboardType="email-address"
          error={!!errorEmail}
          style={styles.inputText}
          value={emailPenerima}
          onChangeText={setEmailPenerima}
          mode="outlined"
        />
        {errorEmail ? <Text style={styles.errorText}>{errorEmail}</Text> : null}

        <TextInput
          label="Jumlah Uang"
          value={jmluang}
          onChangeText={handleChange}
          keyboardType="numeric"
          style={styles.inputText}
          left={<TextInput.Icon icon={() => <Ionicons name="cash-outline" size={20} />} />}
          error={!!errorJmluang}
          mode="outlined"
        />
        {errorJmluang ? (
          <Text style={styles.errorText}>{errorJmluang}</Text>
        ) : null}

        <Button
          icon={
            loading
              ? () => <ActivityIndicator color="white" animating={true} />
              : () => <Ionicons name="send-outline" size={20} color="white" />
          }
          mode="elevated"
          onPress={handleKirimUang}
          style={{
            marginTop: 20,
            backgroundColor: loading ? 'gray' : '#6a11cb',
          }}
          labelStyle={{ fontSize: 18, color: 'white' }}
          disabled={loading}
        >
          {loading ? 'Mengirim...' : 'Kirim'}
        </Button>
      </View>

      {isSuccess && (
        <Snackbar
          visible={true}
          onDismiss={() => {
            setIsSuccess(false);
            navigation.replace('HomePage');
          }}
          duration={1500}
        >
          {pesanSukses}
        </Snackbar>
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
    backgroundColor: '#5100b5', // Konsisten dengan FormTambahUangMasuk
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
    padding: 20,
  },
  inputText: {
    backgroundColor: 'white',
    marginTop: 10,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 2,
    marginLeft: 5,
  },
});
