import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Alert,
  Image,
  Text,
} from 'react-native';
import { Button } from 'react-native-elements';
import Ionicons from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import { simpanInformasi } from './Database';

export default function FormAddInformasi({ navigation }: { navigation: any }) {
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [tanggal, setTanggal] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gambar, setGambar] = useState('');

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || tanggal;
    setShowDatePicker(Platform.OS === 'ios' ? true : false);
    setTanggal(currentDate);
  };

  const chooseImage = () => {
    const options = {
      mediaType: 'photo',
      maxWidth: 800,
      maxHeight: 600,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User canceled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else {
        const uri = response.assets[0].uri;
        console.log(uri);
        setGambar(uri);
      }
    });
  };

  const simpanDataInformasi = async () => {
    if (!judul || !deskripsi || !gambar) {
      Alert.alert('Peringatan', 'Semua field harus diisi!');
      return;
    }

    try {
      await simpanInformasi(judul, deskripsi, gambar, tanggal.toISOString());
      navigation.goBack();
    } catch (error) {
      console.error('Error menambah informasi:', error);
      Alert.alert('Gagal', 'Tidak bisa menambahkan data');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Judul"
        value={judul}
        onChangeText={setJudul}
      />

      <TextInput
        style={[styles.input, { height: 100 }]}
        placeholder="Deskripsi"
        value={deskripsi}
        onChangeText={setDeskripsi}
        multiline
      />

      <TouchableOpacity
        style={styles.datePickerButton}
        onPress={showDatepicker}
      >
        <Text style={styles.dateText}>
          {tanggal.toLocaleDateString() || 'Pilih Tanggal'}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={tanggal}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}

      <TouchableOpacity style={styles.imagePickerButton} onPress={chooseImage}>
        {!gambar ? (
          <>
            <Ionicons name="image" size={30} color="#000" />
            <Text style={styles.imageText}>Pilih Gambar</Text>
          </>
        ) : (
          <>
            <Image source={{ uri: gambar }} style={styles.imagePreview} />
            <Text style={styles.imageText}>Gambar Terpilih</Text>
          </>
        )}
      </TouchableOpacity>

      <Button
        title="Tambah Informasi"
        onPress={simpanDataInformasi}
        icon={<Ionicons name="add-circle" size={20} color="#fff" />}
        buttonStyle={{ backgroundColor: '#1abc9c' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    marginTop: 20,
  },
  input: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  datePickerButton: {
    height: 50,
    borderColor: '#ccc',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: 'center',
    paddingLeft: 10,
    marginBottom: 15,
  },
  dateText: {
    fontSize: 16,
    color: '#666',
  },
  imagePickerButton: {
    height: 150,
    backgroundColor: '#FFF',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
    flexDirection: 'column',
    gap: 10,
    borderStyle: 'dashed',
    borderColor: '#000',
    borderWidth: 2,
  },
  imagePreview: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
  imageText: {
    color: '#000',
    fontSize: 16,
  },
});
