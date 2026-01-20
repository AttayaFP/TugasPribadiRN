import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Platform } from 'react-native';

import ArtikelScreen from './ArtikelScreen.tsx';
import AlbumScreen from './AlbumScreen.tsx';
import InformasiData from './InformasiData.tsx';
import FormAddInformasi from './FormAddInformasi.tsx';
import FrmEditInformasi from './FormEditInformasi.tsx';
import ContactScreen from './ContactScreen.tsx';
import ProfileScreen from './ProfileScreen.tsx'; // <— [ADD]
import { createTables } from './Database';

const COLORS = {
  neon: '#ff1414',
  neonSoft: '#86FFA0',
  dark0: '#06090A',
  dark1: '#0A0F0D',
  dark2: '#10161A',
  text: '#E6F2E8',
  subtext: '#8CA29A',
  border: '#1C2A23',
  white: '#FFFFFF',
};

const isIOS = Platform.OS === 'ios';

// ===== Types
export type RootTabParamList = {
  Artikel: undefined;
  Album: undefined;
  Informasi: undefined;
  Contact: undefined;
  Profile: undefined; // <— [ADD]
};

export type InformasiStackParamList = {
  InformasiData: undefined;
  FormAddInformasi: undefined;
  FormEditInformasi: { id?: number } | undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const InformasiStack = createNativeStackNavigator<InformasiStackParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
const ICONS: Record<
  keyof RootTabParamList,
  { active: IoniconName; inactive: IoniconName }
> = {
  Artikel: { active: 'newspaper', inactive: 'newspaper-outline' },
  Album: { active: 'images', inactive: 'images-outline' },
  Informasi: {
    active: 'information-circle',
    inactive: 'information-circle-outline',
  },
  Contact: { active: 'call', inactive: 'call-outline' },
  Profile: { active: 'person', inactive: 'person-outline' }, // <— [ADD]
};

const TabBarIcon: React.FC<{
  routeName: keyof RootTabParamList;
  focused: boolean;
  color: string;
  size: number;
}> = ({ routeName, focused, color, size }) => {
  const name: IoniconName = focused
    ? ICONS[routeName].active
    : ICONS[routeName].inactive;
  return (
    <Ionicons name={name} size={focused ? size + 2 : size} color={color} />
  );
};

// ===== Stack Informasi
function InformasiScreen() {
  return (
    <InformasiStack.Navigator
      initialRouteName="InformasiData"
      screenOptions={{
        headerTitleAlign: 'center',
        headerStyle: { backgroundColor: COLORS.dark2 },
        headerTintColor: COLORS.neon,
        headerTitleStyle: { fontWeight: '800', letterSpacing: 0.5 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: COLORS.dark0 },
      }}
    >
      <InformasiStack.Screen
        name="InformasiData"
        component={InformasiData}
        options={{ headerTitle: 'Data Informasi' }}
      />
      <InformasiStack.Screen
        name="FormAddInformasi"
        component={FormAddInformasi}
        options={{ headerTitle: 'Tambah Informasi' }}
      />
      <InformasiStack.Screen
        name="FormEditInformasi"
        component={FrmEditInformasi}
        options={{ headerTitle: 'Edit Informasi' }}
      />
    </InformasiStack.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    createTables();
  }, []);

  // NOTE: Tidak ada <NavigationContainer /> di sini.
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerTitleAlign: 'center',
        headerTintColor: COLORS.neon,
        headerStyle: { backgroundColor: COLORS.dark2 },
        headerTitleStyle: { fontWeight: '800', letterSpacing: 0.4 },

        // === Futuristic floating pill bar ===
        tabBarActiveTintColor: COLORS.neon,
        tabBarInactiveTintColor: '#6A7A73',
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '800',
          textTransform: 'uppercase',
          letterSpacing: 0.6,
          marginBottom: isIOS ? -2 : 0,
        },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: isIOS ? 24 : 16,
          height: 64,
          borderRadius: 18,
          backgroundColor: COLORS.dark1,
          borderWidth: 1,
          borderColor: COLORS.border,

          shadowColor: COLORS.neon,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.35,
          shadowRadius: 18,
          elevation: 14,
        },
        tabBarItemStyle: {
          borderRadius: 14,
          marginHorizontal: 4,
        },
        tabBarIcon: ({ focused, color, size }) => (
          <TabBarIcon
            routeName={route.name as keyof RootTabParamList}
            focused={focused}
            color={color}
            size={22}
          />
        ),
      })}
    >
      <Tab.Screen
        name="Artikel"
        component={ArtikelScreen}
        options={{ title: 'Artikel' }}
      />
      <Tab.Screen
        name="Album"
        component={AlbumScreen}
        options={{ title: 'Album' }}
      />
      <Tab.Screen
        name="Informasi"
        component={InformasiScreen}
        options={{ headerShown: false, title: 'Informasi' }}
      />
      <Tab.Screen
        name="Contact"
        component={ContactScreen}
        options={{ headerShown: false, title: 'Kontak' }}
      />
      <Tab.Screen
        name="Profile" // <— [ADD]
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
}
