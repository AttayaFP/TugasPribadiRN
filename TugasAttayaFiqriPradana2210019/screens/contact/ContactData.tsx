import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  Modal,
  ScrollView,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { getContacts, deleteContact } from '../../Database';

type Row = {
  id: number;
  namalengkap: string;
  nohandphone: string;
  email?: string | null;
  alamat?: string | null;
  fotoprofile?: string | null;
};

export default function ContactData() {
  const nav = useNavigation();
  const isFocused = useIsFocused();
  const [items, setItems] = useState<Row[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows: any = await getContacts(q.trim());
      setItems(rows);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    if (isFocused) load();
  }, [isFocused, load]);

  const openModal = (item: Row) => {
    setSelectedItem(item);
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setSelectedItem(null);
  };

  const renderItem = ({ item }: { item: Row }) => (
    <TouchableOpacity style={styles.item} onPress={() => openModal(item)}>
      {item.fotoprofile ? (
        <Image source={{ uri: item.fotoprofile }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarEmpty]}>
          <Ionicons name="person" size={22} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.namalengkap}</Text>
        <Text style={styles.sub}>{item.nohandphone}</Text>
        {!!item.email && <Text style={styles.sub}>{item.email}</Text>}
      </View>
      {/* ikon panah sebagai indikator detail */}
      <Ionicons name="arrow-forward" size={20} color="#2596be" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} />
          <TextInput
            placeholder="Cari nama / no hp / email"
            value={q}
            onChangeText={setQ}
            onSubmitEditing={load}
            style={styles.input}
          />
          {!!q && (
            <TouchableOpacity
              onPress={() => {
                setQ('');
                load();
              }}
            >
              <Ionicons name="close-circle" size={18} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => nav.navigate('FormAddContact' as never)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={it => String(it.id)}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        contentContainerStyle={{ paddingVertical: 8 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Ionicons name="people-outline" size={42} />
              <Text style={{ marginTop: 8, color: '#666' }}>
                Belum ada kontak
              </Text>
            </View>
          ) : null
        }
      />

      {/* MODAL DETAIL */}
      {showModal && (
        <Modal
          animationType="slide"
          transparent
          visible={showModal}
          onRequestClose={closeModal}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 12 }}
              >
                <Text style={styles.modalTitle}>Detail Kontak</Text>

                {selectedItem?.fotoprofile ? (
                  <Image
                    source={{ uri: selectedItem.fotoprofile }}
                    style={styles.modalImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.modalImage,
                      {
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#f0f0f0',
                      },
                    ]}
                  >
                    <Ionicons name="person-circle-outline" size={88} />
                  </View>
                )}

                <View style={styles.modalDesc}>
                  <Text style={styles.label}>Nama Lengkap</Text>
                  <Text style={styles.value}>
                    {selectedItem?.namalengkap || '-'}
                  </Text>
                </View>

                <View style={styles.modalDesc}>
                  <Text style={styles.label}>No. Handphone</Text>
                  <Text style={styles.value}>
                    {selectedItem?.nohandphone || '-'}
                  </Text>
                </View>

                <View style={styles.modalDesc}>
                  <Text style={styles.label}>Email</Text>
                  <Text style={styles.value}>{selectedItem?.email || '-'}</Text>
                </View>

                <View style={styles.modalDesc}>
                  <Text style={styles.label}>Alamat</Text>
                  <Text style={styles.value}>
                    {selectedItem?.alamat || '-'}
                  </Text>
                </View>

                {/* Tombol aksi di modal */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-around',
                    marginTop: 16,
                  }}
                >
                  <TouchableOpacity
                    style={styles.btnEdit}
                    onPress={() => {
                      if (selectedItem) {
                        closeModal();
                        nav.navigate(
                          'FormEditContact' as never,
                          { id: selectedItem.id } as never,
                        );
                      }
                    }}
                  >
                    <Ionicons name="create" size={20} color="#fff" />
                    <Text style={styles.btnText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnHapus}
                    onPress={() => {
                      if (!selectedItem) return;
                      Alert.alert('Hapus', 'Yakin hapus kontak ini?', [
                        { text: 'Batal' },
                        {
                          text: 'Hapus',
                          style: 'destructive',
                          onPress: async () => {
                            await deleteContact(selectedItem.id);
                            closeModal();
                            load();
                          },
                        },
                      ]);
                    }}
                  >
                    <Ionicons name="trash" size={20} color="#fff" />
                    <Text style={styles.btnText}>Hapus</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeModal}
                >
                  <Ionicons name="close" size={20} color="#fff" />
                  <Text style={styles.closeButtonText}>Tutup</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#fff' },
  topBar: { flexDirection: 'row', gap: 8 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  input: { flex: 1, paddingVertical: 8, marginLeft: 6 },
  addBtn: {
    backgroundColor: '#2596be',
    borderRadius: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 10 },
  avatarEmpty: {
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 16, fontWeight: '600' },
  sub: { fontSize: 12, color: '#666' },

  // ===== Styles Modal =====
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '85%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    color: '#111',
  },
  modalImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 12,
  },
  modalDesc: { marginBottom: 10 },
  label: { fontSize: 12, color: '#888', marginBottom: 2 },
  value: { fontSize: 14, color: '#111' },

  btnEdit: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: '#542dc1',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 110,
    justifyContent: 'center',
  },
  btnHapus: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: '#f30404',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 110,
    justifyContent: 'center',
  },
  btnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  closeButton: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: 'rgba(25,25,25,0.97)',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
  },
  closeButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
});
