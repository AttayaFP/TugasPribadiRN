import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ToastAndroid,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { Avatar, Button } from 'react-native-elements';
import Icon from '@react-native-vector-icons/ionicons';
import { ipAddress, IpSaja } from '../../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function FormGantiFoto({ navigation }) {
  const [loadingButton, setLoadingButton] = useState(false);
  const [pic, setPic] = useState(null);
  const [uriImage, setUriImage] = useState<any>();
  const [typeImage, setTypeImage] = useState<any>();
  const [fileNameImage, setFileNameImage] = useState<any>();

  // ✅ TAMBAHAN: foto dari server (storage link)
  const [serverPhotoUrl, setServerPhotoUrl] = useState<string | null>(null);
  const [serverLoading, setServerLoading] = useState<boolean>(true);

  const setToastPesan = pesan => {
    ToastAndroid.show(pesan, ToastAndroid.SHORT, ToastAndroid.CENTER);
  };

  // ✅ helper buat bikin URL full
  const buildStorageUrl = (path?: string) => {
    if (!path) return null;
    if (typeof path !== 'string') return null;
    if (path.startsWith('http')) return path;
    const base = IpSaja.endsWith('/') ? IpSaja.slice(0, -1) : IpSaja;
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${base}${p}`;
  };

  // ✅ TAMBAHAN: ambil foto user dari API supaya Avatar awal di form tampil dari storage
  const fetchMyPhoto = async () => {
    setServerLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      const response = await fetch(`${ipAddress}/api/data-pengguna`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      const user = data?.user;

      // backend kamu sekarang sudah mapping: photo / photo_thumb
      const path = user?.photo_thumb || user?.photo || null;
      const url = buildStorageUrl(path);

      // anti cache
      setServerPhotoUrl(url ? `${url}?t=${Date.now()}` : null);
    } catch (e) {
      // kalau gagal, biarin aja fallback
    } finally {
      setServerLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchMyPhoto();
    }, []),
  );

  const ambilDariKamera = async () => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        includeBase64: false,
      });

      if (result.didCancel) {
        setToastPesan('Gambar batal dipilih');
      } else if (result.errorCode === 'permission') {
        setToastPesan('Tidak ada izin');
      } else if (result.errorCode === 'others') {
        setToastPesan(result.errorMessage);
      } else if (result.assets?.[0]?.fileSize > 5242880) {
        setToastPesan('Ukuran gambar terlalu besar');
      } else {
        setPic(result.assets?.[0]?.uri);
        setUriImage(result.assets?.[0]?.uri);
        setTypeImage(result.assets?.[0]?.type);
        setFileNameImage(result.assets?.[0]?.fileName);
      }
      console.log(result);
    } catch (error) {
      setToastPesan('Terjadi kesalahan saat mengambil gambar');
    }
  };

  const pilihDariGaleri = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: false,
      });

      if (result.didCancel) {
        setToastPesan('Gambar batal dipilih');
      } else if (result.errorCode === 'permission') {
        setToastPesan('Tidak ada izin');
      } else if (result.errorCode === 'others') {
        setToastPesan(result.errorMessage);
      } else if (result.assets?.[0]?.fileSize > 5242880) {
        setToastPesan('Ukuran gambar terlalu besar');
      } else {
        setPic(result.assets?.[0]?.uri);
        setUriImage(result.assets?.[0]?.uri);
        setTypeImage(result.assets?.[0]?.type);
        setFileNameImage(result.assets?.[0]?.fileName);
      }
    } catch (error) {
      setToastPesan('Terjadi kesalahan saat memilih gambar');
    }
  };

  const uploadImageToApi = async () => {
    if (pic == null || pic == '') {
      setToastPesan('Pilih gambar terlebih dahulu');
      return;
    }

    setLoadingButton(true);

    const formData = new FormData();
    formData.append('photo', {
      uri: uriImage,
      type: typeImage,
      name: fileNameImage ?? `photo_${Date.now()}.jpg`,
    });

    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(`${ipAddress}/api/update-photo`, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const res = await response.json();
      console.log('UPLOAD RESPONSE:', res);

      setToastPesan(`${res.message}`);

      // ✅ TAMBAHAN: setelah upload, update avatar form pakai URL storage yang baru
      // jika backend return 'user', paling enak ambil dari situ
      const user = res?.user ?? null;
      const path =
        user?.photo_thumb ||
        user?.photo ||
        res?.photo_thumb ||
        res?.photo ||
        res?.foto_thumb ||
        res?.foto ||
        null;

      const url = buildStorageUrl(path);
      if (url) {
        setServerPhotoUrl(`${url}?t=${Date.now()}`);
        // setelah sukses upload, reset preview lokal biar yang tampil serverPhotoUrl
        setUriImage(undefined);
        setPic(null);
      }

      // ✅ supaya user lihat avatar kebukti berubah, kasih jeda render 300ms lalu balik
      setTimeout(() => {
        navigation.goBack();
      }, 300);
    } catch (error) {
      console.log('UPLOAD ERROR:', error);
      setToastPesan('Gagal mengupload gambar');
    } finally {
      setLoadingButton(false);
    }
  };

  // ✅ sumber avatar: kalau user sedang pilih gambar -> tampilkan lokal
  // kalau tidak -> tampilkan dari server (storage)
  const avatarSource = uriImage
    ? { uri: uriImage }
    : serverPhotoUrl
      ? { uri: serverPhotoUrl }
      : require('../../../../assets/images/foto1.jpg');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ganti Foto Profil</Text>

      <Avatar
        rounded
        size="xlarge"
        source={avatarSource}
        containerStyle={styles.avatar}
      />

      <TouchableOpacity style={styles.button} onPress={() => pilihDariGaleri()}>
        <Icon name="image-outline" size={24} color="white" />
        <Text style={styles.buttonText}>Pilih dari Galeri</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => ambilDariKamera()}>
        <Icon name="camera-outline" size={24} color="white" />
        <Text style={styles.buttonText}>Ambil Foto</Text>
      </TouchableOpacity>

      <Button
        title={
          loadingButton ? (
            <ActivityIndicator size="small" color="#0000ff" />
          ) : (
            'Upload Image'
          )
        }
        onPress={uploadImageToApi}
        buttonStyle={{
          backgroundColor: '#03ac3b',
          borderRadius: 10,
        }}
        titleStyle={{
          fontSize: 15,
          fontWeight: 'bold',
          color: 'white',
          paddingLeft: 5,
        }}
        disabled={loadingButton ? true : false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  avatar: {
    marginBottom: 30,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#2575fc',
    padding: 15,
    marginVertical: 10,
    borderRadius: 10,
    width: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    marginLeft: 10,
  },
});
