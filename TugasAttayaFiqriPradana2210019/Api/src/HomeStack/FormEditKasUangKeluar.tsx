import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Alert,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import {Appbar, Button, TextInput, Snackbar} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ipAddress} from '../../IpPublic';

const FormEditKasUangKeluar = ({navigation, route}: any) => {
  const {notrans} = route.params;

  const [tgl, setTgl] = useState('');
  const [savedTgl, setSavedTgl] = useState('');
  const [jmluang, setJmluang] = useState('');
  const [ket, setKet] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  /* ================= GET DETAIL (LOGIKA KAS KELUAR) ================= */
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

      if (response.ok && res.data) {
        const jumlah = res.data.jumlahuang ?? res.data.jumlahuang_2210019;
        const tanggal = res.data.tanggal ?? res.data.tanggal_2210019;
        const keterangan = res.data.keterangan ?? res.data.keterangan_2210019;

        if (!jumlah || !tanggal) {
          Alert.alert('Error', 'Data tidak lengkap dari server');
          return;
        }

        setKet(keterangan || '');
        setJmluang(formatRupiah(jumlah.toString()));
        setSavedTgl(tanggal);
        setTgl(formatDateForDisplay(tanggal));
      } else {
        Alert.alert('Error', res.message || res.msg || 'Gagal ambil data');
      }
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  useEffect(() => {
    getDetailData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================= HELPER (SAMA SEPERTI MASUK) ================= */
  const formatRupiah = (angka?: string) => {
    if (!angka) return 'Rp 0';

    const numberString = angka.replace(/[^\d]/g, '');
    const formatted = numberString.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  };

  const handleChange = (input: string) => {
    const cleaned = input.replace(/[^\d]/g, '');
    setJmluang(formatRupiah(cleaned));
  };

  const formatDateForDisplay = (date: string | Date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDateConfirm = (_event: any, selectedDate: any) => {
    const currentDate = selectedDate || new Date();
    setTgl(formatDateForDisplay(currentDate));
    setSavedTgl(new Date(currentDate).toISOString().split('T')[0]);
    setShowDatePicker(false);
  };

  /* ================= UPDATE (LOGIKA KAS KELUAR) ================= */
  const handleUpdate = async () => {
    const token = await AsyncStorage.getItem('userToken');

    if (!savedTgl || !jmluang || !ket) {
      setErrorMessage('Semua field wajib diisi');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${ipAddress}/api/kas-keluar/update/${notrans}`,
        {
          method: 'PUT',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            tgl: savedTgl,
            jmluang: Number(jmluang.replace(/[^\d]/g, '')),
            ket: ket.trim(),
          }),
        },
      );

      const res = await response.json();

      if (response.status === 200 || response.ok) {
        setIsSuccess(true);
        setErrorMessage('');
        setTimeout(() => navigation.goBack(), 800);
      } else {
        setErrorMessage(res.msg || res.message || 'Gagal memperbarui data');
      }
    } catch (error: any) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

      {/* ✅ Appbar sama persis kayak FormEditKasUangMasuk */}
      <Appbar.Header>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Appbar.Content title="Edit Kas Keluar" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.formContainer}>
        {/* ✅ Button icon pakai Ionicons renderer */}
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
            value={savedTgl ? new Date(savedTgl) : new Date()}
            mode="date"
            display="default"
            onChange={handleDateConfirm}
          />
        )}

        {/* ✅ TextInput icon pakai Ionicons renderer */}
        <TextInput
          label="Jumlah Uang"
          value={jmluang}
          onChangeText={handleChange}
          keyboardType="numeric"
          style={styles.input}
          mode="outlined"
          left={
            <TextInput.Icon
              icon={({size, color}) => (
                <Ionicons name="cash-outline" size={size} color={color} />
              )}
            />
          }
        />

        <TextInput
          label="Keterangan"
          value={ket}
          onChangeText={setKet}
          multiline
          style={[styles.input, styles.multiline]}
          mode="outlined"
          left={
            <TextInput.Icon
              icon={({size, color}) => (
                <Ionicons
                  name="document-text-outline"
                  size={size}
                  color={color}
                />
              )}
            />
          }
        />

        {/* ✅ Tombol update pakai icon Ionicons */}
        <Button
          mode="contained"
          onPress={handleUpdate}
          loading={loading}
          disabled={loading}
          style={styles.button}
          icon={({size, color}) => (
            <Ionicons name="save-outline" size={size} color={color} />
          )}>
          {loading ? 'Tunggu...' : 'Update'}
        </Button>
      </ScrollView>

      {!!errorMessage && (
        <Snackbar visible onDismiss={() => setErrorMessage('')}>
          {errorMessage}
        </Snackbar>
      )}

      {isSuccess && (
        <Snackbar visible onDismiss={() => setIsSuccess(false)}>
          Data berhasil diperbarui!
        </Snackbar>
      )}
    </View>
  );
};

export default FormEditKasUangKeluar;

/* ================= STYLES (SAMA SEPERTI MASUK) ================= */
const styles = StyleSheet.create({
  container: {flex: 1},

  appbarIconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  formContainer: {
    padding: 20,
    paddingBottom: 30,
  },

  input: {
    marginBottom: 15,
  },

  multiline: {
    minHeight: 80,
  },

  button: {
    marginTop: 10,
    paddingVertical: 5,
  },
});
