import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import { getContactById, updateContact } from '../../Database';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function FormEditContact() {
  const nav = useNavigation();
  const route = useRoute<any>();
  const id: number = route.params?.id;

  const [namalengkap, setNama] = useState('');
  const [nohp, setHp] = useState('');
  const [email, setEmail] = useState('');
  const [alamat, setAlamat] = useState('');
  const [foto, setFoto] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      const row: any = await getContactById(id);
      if (!row) {
        Alert.alert('Data tidak ditemukan');
        nav.goBack();
        return;
      }
      setNama(row.namalengkap || '');
      setHp(row.nohandphone || '');
      setEmail(row.email || '');
      setAlamat(row.alamat || '');
      setFoto(row.fotoprofile || undefined);
    })();
  }, [id, nav]);

  const pickImage = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
    });
    const uri = res.assets?.[0]?.uri;
    if (uri) setFoto(uri);
  };

  const onSave = async () => {
    if (!namalengkap.trim() || !nohp.trim()) {
      Alert.alert('Validasi', 'Nama lengkap dan No. HP wajib diisi');
      return;
    }
    await updateContact(id, {
      namalengkap: namalengkap.trim(),
      nohandphone: nohp.trim(),
      email: email.trim() || null,
      alamat: alamat.trim() || null,
      fotoprofile: foto ?? null,
    });
    Alert.alert('Sukses', 'Perubahan disimpan', [
      { text: 'OK', onPress: () => nav.goBack() },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.photoWrap} onPress={pickImage}>
        {foto ? (
          <Image source={{ uri: foto }} style={styles.photo} />
        ) : (
          <View style={styles.photoEmpty}>
            <Ionicons name="camera" size={28} />
            <Text style={{ marginTop: 6, color: '#666' }}>Pilih Foto</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Nama Lengkap *</Text>
      <TextInput
        value={namalengkap}
        onChangeText={setNama}
        style={styles.input}
      />

      <Text style={styles.label}>No. Handphone *</Text>
      <TextInput
        value={nohp}
        onChangeText={setHp}
        style={styles.input}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
      />

      <Text style={styles.label}>Alamat</Text>
      <TextInput
        value={alamat}
        onChangeText={setAlamat}
        style={[styles.input, { height: 90 }]}
        multiline
      />

      <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
        <Ionicons name="save" size={18} color="white" />
        <Text style={styles.saveText}>Simpan Perubahan</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  label: { marginTop: 12, marginBottom: 6, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  photoWrap: { alignSelf: 'center', marginTop: 10, marginBottom: 12 },
  photo: { width: 110, height: 110, borderRadius: 55 },
  photoEmpty: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    marginTop: 18,
    backgroundColor: '#2596be',
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveText: { color: 'white', fontWeight: '700' },
});
