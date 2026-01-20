import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ContactData from './screens/contact/ContactData';
import FormAddContact from './screens/contact/FormAddContact';
import FormEditContact from './screens/contact/FormEditContact';

export type ContactStackParamList = {
  ContactData: undefined;
  FormAddContact: undefined;
  FormEditContact: { id: number };
};

const Stack = createNativeStackNavigator<ContactStackParamList>();

// Palet Neon Green + Dark Futuristic
const COLORS = {
  neon: '#39FF14', // neon green
  dark0: '#06090A', // background utama
  dark2: '#10161A', // header/card
  text: '#E6F2E8',
};

export default function ContactScreen() {
  return (
    <Stack.Navigator
      initialRouteName="ContactData"
      screenOptions={{
        headerTitleAlign: 'center',
        headerStyle: { backgroundColor: COLORS.dark2 },
        headerTintColor: COLORS.neon,
        headerTitleStyle: { fontWeight: '800', letterSpacing: 0.4 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: COLORS.dark0 },
      }}
    >
      <Stack.Screen
        name="ContactData"
        component={ContactData}
        options={{ title: 'Daftar Kontak' }}
      />
      <Stack.Screen
        name="FormAddContact"
        component={FormAddContact}
        options={{ title: 'Tambah Kontak' }}
      />
      <Stack.Screen
        name="FormEditContact"
        component={FormEditContact}
        options={{ title: 'Edit Kontak' }}
      />
    </Stack.Navigator>
  );
}
