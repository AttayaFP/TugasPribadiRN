import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {Appbar, FAB, List} from 'react-native-paper';
import Ionicons from '@react-native-vector-icons/ionicons';
import {ipAddress} from '../../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';

export default function KeluarUangPage({navigation}: any) {
  const [kasKeluar, setKasKeluar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchKasKeluar = async () => {
    const token = await AsyncStorage.getItem('userToken');

    try {
      const response = await fetch(`${ipAddress}/api/kas-keluar`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setKasKeluar(data.data || []);
      } else {
        console.log('Failed to fetch data kas keluar');
      }
    } catch (error) {
      console.error('Error fetch kas keluar:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchKasKeluar();
    }, []),
  );

  const formatTanggal = (tanggal: string) => {
    const date = new Date(tanggal);
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  const renderItem = ({item}: any) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('DetailKasKeluar', {notrans: item.notrans_2210019})
      }>
      <List.Item
        title={`No.Ref: ${item.notrans_2210019}`}
        description={
          <View>
            <Text style={styles.dateText}>
              Tanggal: {formatTanggal(item.tanggal_2210019)}
            </Text>
            <Text style={styles.keteranganText}>
              Keterangan: {item.keterangan_2210019}
            </Text>
          </View>
        }
        right={() => (
          <View style={styles.rightWrap}>
            <Text style={styles.badgeKeluar}>KELUAR</Text>
            <Text style={styles.amountText}>
              Rp {Number(item.jumlahuang_2210019 || 0).toLocaleString('id-ID')}
            </Text>
          </View>
        )}
        style={styles.listItem}
      />
    </TouchableOpacity>
  );

  const EmptyListComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Belum ada kas keluar</Text>
      <Text style={styles.emptySubText}>
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.appbar}>
        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>

        <Appbar.Content title="Data Kas Keluar" titleStyle={styles.appbarTitle} />

        <TouchableOpacity
          style={styles.appbarIconBtn}
          onPress={() => navigation.replace('HomePage')}>
          <Ionicons name="home" size={24} color="#ffffff" />
        </TouchableOpacity>
      </Appbar.Header>

      <View style={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : (
          <FlatList
            data={kasKeluar}
            keyExtractor={(item: any, index: number) =>
              String(item?.notrans_2210019 ?? index)
            }
            renderItem={renderItem}
            contentContainerStyle={styles.flatListContentContainer}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={EmptyListComponent}
          />
        )}
      </View>

      {/* ✅ FAB sama persis dengan MasukUangPage */}
      <FAB
        icon={({size, color}) => (
          <Ionicons name="add" size={size} color={color} />
        )}
        color="#fff"
        style={styles.fab}
        onPress={() => navigation.navigate('TambahUangKeluar')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},

  appbar: {
    backgroundColor: '#5100b5',
    elevation: 4,
  },
  appbarTitle: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  appbarIconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    flex: 1,
    padding: 10,
  },

  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
    color: 'black',
  },

  listItem: {
    backgroundColor: '#ffffff',
    marginBottom: 10,
    borderRadius: 8,
    padding: 10,
    elevation: 2,
  },

  rightWrap: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 4,
  },

  badgeKeluar: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#C62828',
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },

  amountText: {
    fontWeight: 'bold',
    color: '#E53935',
    fontSize: 16,
    textAlign: 'right',
  },

  dateText: {
    fontSize: 13,
    color: '#333333',
    fontWeight: 'bold',
  },

  keteranganText: {
    fontSize: 12,
    color: '#888888',
    marginTop: 5,
  },

  fab: {
    backgroundColor: '#5100b5',
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    elevation: 10,
    zIndex: 999,
  },

  flatListContentContainer: {
    paddingBottom: 120,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
  },
});
