import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from '@react-native-vector-icons/ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeTab = ({ navigation }: any) => {
  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
    navigation.replace('Login');
  };

  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Selamat Datang di Halaman Home</Text>
        <Text style={styles.subtitle}>
          Anda berhasil login ke aplikasi React Native ini.
        </Text>

        <TouchableOpacity style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const ScanQRTab = () => {
  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>📷 Scan QR</Text>
        <Text style={styles.subtitle}>
          Fitur scan QR akan ditambahkan di sini nanti.
        </Text>
      </View>
    </LinearGradient>
  );
};

const ProfileTab = () => {
  const [user, setUser] = useState<{ name: string; email: string } | null>(
    null,
  );

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) setUser(JSON.parse(storedUser));
    };
    loadUser();
  }, []);

  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>👤 Profile</Text>
        {user ? (
          <>
            <Text style={styles.subtitle}>Nama: {user.name}</Text>
            <Text style={styles.subtitle}>Email: {user.email}</Text>
          </>
        ) : (
          <Text style={styles.subtitle}>Tidak ada data user tersimpan.</Text>
        )}
      </View>
    </LinearGradient>
  );
};

const Tab = createBottomTabNavigator();

const HomeScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#313647', borderTopWidth: 0 },
        tabBarActiveTintColor: '#FFF8D4',
        tabBarInactiveTintColor: '#ccc',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'Home') iconName = 'home-outline';
          else if (route.name === 'Scan QR') iconName = 'qr-code-outline';
          else if (route.name === 'Profile') iconName = 'person-circle-outline';
          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeTab} />
      <Tab.Screen name="Scan QR" component={ScanQRTab} />
      <Tab.Screen name="Profile" component={ProfileTab} />
    </Tab.Navigator>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: '#FFF8D4',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#FFF8D4',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginTop: 20,
  },
  buttonText: {
    color: '#313647',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
