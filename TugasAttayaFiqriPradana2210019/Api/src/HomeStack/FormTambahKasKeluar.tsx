import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {Appbar, TextInput, Button, Snackbar} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@react-native-vector-icons/ionicons';
import {ipAddress} from '../../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function FormTambahUangKeluar({navigation}: any) {
  // ===== STATE =====
  const [tgl, setTgl] = useState('');
  const [savedTgl, setSavedTgl] = useState('');
  const [dateObj, setDateObj] = useState(new Date()); // ⬅️ PENTING
  const [jmluang, setJmluang] = useState('');
  const [ket, setket] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ===== UTIL =====
  const formatRupiah = (angka: string) => {
    let numberString = angka.replace(/[^\d]/g, '');
    let formatted = numberString.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  };

  const handleChange = (input: string) => {
    const cleanedInput = input.replace(/[^\d]/g, '');
    setJmluang(formatRupiah(cleanedInput));
  };

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // ===== SUBMIT (ENDPOINT KAS KELUAR) =====
  const handleSubmit = async () => {
    const userToken = await AsyncStorage.getItem('userToken');

    if (!savedTgl || !jmluang || !ket) {
      setErrorMessage('Semua field wajib diisi');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${ipAddress}/api/kas-keluar/save`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          tgl: savedTgl,
          jmluang: parseFloat(jmluang.replace(/[^\d]/g, '')),
          ket,
        }),
      });

      const data = await response.json();

      if (response.status === 201 || response.ok) {
        setIsSuccess(true);
        setErrorMessage('');
        navigation.replace('HomePage');
      } else {
        setErrorMessage(data.message || data.msg || 'Terjadi kesalahan');
      }
    } catch (error: any) {
      setErrorMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* ===== APPBAR (SAMA DENGAN UANG MASUK) ===== */}
      <Appbar.Header style={styles.appbar}>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Appbar.Content
          title="Tambah Kas Keluar"
          titleStyle={styles.appbarTitle}
        />

        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.replace('HomePage')}>
          <Ionicons name="home" size={24} color="#fff" />
        </TouchableOpacity>
      </Appbar.Header>

      {/* ===== FORM (SAMA DENGAN UANG MASUK) ===== */}
      <View style={styles.formContainer}>
        {/* PILIH TANGGAL */}
        <Button
          mode="outlined"
          onPress={() => setShowDatePicker(true)}
          style={styles.input}
          icon={({size, color}) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          )}>
          {tgl ? tgl : 'Pilih Tanggal'}
        </Button>

        {showDatePicker && (
          <DateTimePicker
            value={dateObj} // ⬅️ JANGAN new Date()
            mode="date"
            display="spinner" // ⬅️ PALING STABIL ANDROID
            is24Hour={true}
            onChange={(event, selectedDate) => {
              if (event.type === 'dismissed') {
                setShowDatePicker(false);
                return;
              }

              if (selectedDate) {
                setDateObj(selectedDate);
                setTgl(formatDateForDisplay(selectedDate));
                setSavedTgl(selectedDate.toISOString().split('T')[0]);
              }

              setShowDatePicker(false);
            }}
          />
        )}

        {/* JUMLAH UANG */}
        <TextInput
          label="Jumlah Uang"
          value={jmluang}
          onChangeText={handleChange}
          keyboardType="numeric"
          style={styles.input}
        />

        {/* KETERANGAN */}
        <TextInput
          label="Keterangan"
          value={ket}
          onChangeText={setket}
          style={[styles.input, styles.inputMultiline]}
          multiline
        />

        {/* SIMPAN */}
        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.button}
          disabled={loading}
          icon={({size, color}) => (
            <Ionicons name="save-outline" size={size} color={color} />
          )}>
          {loading ? 'Menyimpan...' : 'Simpan'}
        </Button>
      </View>

      {/* ERROR */}
      {!!errorMessage && (
        <Snackbar visible onDismiss={() => setErrorMessage('')}>
          {errorMessage}
        </Snackbar>
      )}

      {/* SUCCESS */}
      {isSuccess && (
        <Snackbar visible onDismiss={() => setIsSuccess(false)}>
          Data berhasil disimpan!
        </Snackbar>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ✅ SAMA DENGAN UANG MASUK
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
    padding: 20,
  },
  input: {
    marginBottom: 10,
    backgroundColor: 'white',
    elevation: 2,
  },
  inputMultiline: {
    height: 100,
  },
  button: {
    marginTop: 10,
  },
});
