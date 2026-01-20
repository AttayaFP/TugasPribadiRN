import React, { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  TextInput,
  ImageSourcePropType,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Avatar, Card } from 'react-native-elements';
import RNFS from 'react-native-fs';

import { createTables, getInformasi, deleteInformasi } from './Database';

type Item = {
  id: number;
  tanggal_2210019: string | null;
  judul_2210019: string | null;
  deskripsi_2210019: string | null;
  gambar_2210019: string | null;
};

export default function InformasiData({ navigation }: { navigation: any }) {
  const [informasi, setInformasi] = useState<Item[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    createTables();
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = (await getInformasi()) as Item[];
      setInformasi(data);
    } catch (error) {
      console.error('Error mengambil data informasi:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const openModal = (item: Item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedItem(null);
  };

  const deleteData = async () => {
    if (!selectedItem?.id) return;

    Alert.alert(
      'Hapus Informasi',
      'Apakah Anda yakin ingin menghapus data ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          onPress: async () => {
            try {
              const uri = selectedItem?.gambar_2210019 || '';

              if (uri) {
                const rawPath = uri.startsWith('file://')
                  ? uri.replace('file://', '')
                  : uri;

                if (
                  rawPath &&
                  rawPath.trim() !== '' &&
                  rawPath.startsWith('/')
                ) {
                  const exists = await RNFS.exists(rawPath).catch(() => false);
                  if (exists) {
                    await RNFS.unlink(rawPath).catch(() => {});
                  }
                }
              }

              await deleteInformasi(selectedItem.id);

              Alert.alert('Sukses', 'Data berhasil dihapus');
              setShowModal(false);
              fetchData();
            } catch (error) {
              console.error('Error menghapus data:', error);
              Alert.alert('Gagal', 'Tidak bisa menghapus data');
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const filteredInformasi = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return informasi;

    return informasi.filter(it => {
      const judul = String(it.judul_2210019 ?? '').toLowerCase();
      const desk = String(it.deskripsi_2210019 ?? '').toLowerCase();
      const tgl = String(it.tanggal_2210019 ?? '').toLowerCase();
      return judul.includes(q) || desk.includes(q) || tgl.includes(q);
    });
  }, [informasi, searchQuery]);

  const renderItem = ({ item }: { item: Item }) => (
    <View style={styles.itemCard}>
      <Avatar
        source={
          item.gambar_2210019
            ? { uri: item.gambar_2210019 }
            : (require('../assets/images/foto1.jpg') as ImageSourcePropType)
        }
        rounded
        size="large"
      />
      <View style={styles.itemContent}>
        <Text style={styles.title} numberOfLines={1}>
          {item.judul_2210019}
        </Text>
        <Text style={styles.subtitle}>{item.tanggal_2210019}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {item.deskripsi_2210019}
        </Text>
      </View>
      <TouchableOpacity onPress={() => openModal(item)}>
        <Ionicons name="arrow-forward" size={20} color="#2596be" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* BAR ATAS: Pencarian + Tombol Tambah (tambahan) */}
      <View style={styles.topBar}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search"
            size={18}
            color="#888"
            style={{ marginRight: 6 }}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder=""
            placeholderTextColor="#999"
            style={{ flex: 1, paddingVertical: 8, color: '#333' }}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#aaa" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('FormAddInformasi')}
          accessibilityLabel="Tambah Informasi"
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <Text style={styles.counter}>
        Menampilkan {filteredInformasi.length} data
      </Text>

      <FlatList
        data={filteredInformasi}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ marginTop: 20 }}>
            <Text style={{ textAlign: 'center', color: '#999' }}>
              Data tidak ditemukan
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingBottom: 90 }}
      />

      {/* FAB lama tetap dipertahankan */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('FormAddInformasi')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {showModal && (
        <Modal
          animationType="slide"
          transparent
          visible={showModal}
          onRequestClose={closeModal}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Card>
                  <Card.Title style={styles.modalTitle}>
                    {selectedItem?.judul_2210019}
                  </Card.Title>
                  <Card.Divider />
                  {selectedItem?.gambar_2210019 ? (
                    <Card.Image
                      source={{ uri: selectedItem.gambar_2210019 }}
                      style={styles.imagePreview}
                    />
                  ) : null}

                  <Text style={styles.modalDate}>
                    {selectedItem?.tanggal_2210019}
                  </Text>

                  <Text style={styles.modalDesc}>
                    {selectedItem?.deskripsi_2210019}
                  </Text>
                </Card>
              </ScrollView>

              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>

              <View
                style={{ flexDirection: 'row', justifyContent: 'space-around' }}
              >
                <TouchableOpacity
                  style={styles.btnEdit}
                  onPress={() => {
                    navigation.navigate('FormEditInformasi', {
                      id: selectedItem?.id,
                    });
                    setShowModal(false);
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="create" size={20} color="#fff" />
                    <Text style={styles.btnText}>Edit</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnHapus} onPress={deleteData}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="trash" size={20} color="#fff" />
                    <Text style={styles.btnText}>Hapus</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },

  // ====== Tambahan (container bar atas) ======
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: 10,
    marginBottom: 6,
  },

  // dipertahankan, tetap dipakai sebagai box input
  searchBox: {
    flex: 1, // supaya kotak pencarian melebar
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 0, // tidak menghapus, hanya set ke 0 agar rapi
    marginTop: 0,
    marginBottom: 0,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    elevation: 2,
  },

  // ====== Tambahan (tombol tambah di sebelah search) ======
  addBtn: {
    marginLeft: 8,
    backgroundColor: '#2596be',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },

  counter: {
    marginHorizontal: 12,
    marginBottom: 6,
    color: '#666',
    fontSize: 12,
  },
  itemCard: {
    flexDirection: 'row',
    marginHorizontal: 10,
    marginVertical: 5,
    backgroundColor: 'white',
    borderRadius: 5,
    elevation: 5,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemContent: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  title: {
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  desc: {
    color: '#555',
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#2596be',
    borderRadius: 30,
    padding: 15,
    elevation: 5,
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 10,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignSelf: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalDate: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  modalDesc: {
    fontSize: 16,
    marginBottom: 10,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
    marginBottom: 10,
    borderRadius: 8,
  },
  closeButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: 'rgba(254, 0, 0, 0.97)',
    borderRadius: 20,
    padding: 10,
  },
  btnEdit: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#542dc1',
    padding: 10,
    borderRadius: 5,
    minWidth: 120,
  },
  btnHapus: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f30404',
    padding: 10,
    borderRadius: 5,
    minWidth: 120,
  },
  btnText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
