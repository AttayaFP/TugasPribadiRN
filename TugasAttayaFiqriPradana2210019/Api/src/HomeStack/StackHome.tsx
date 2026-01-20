import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomePage from './HomeScreen';
import MasukUang from './MasukUangPage';
import FormTambahUangMasuk from './FormTambahUangMasuk';
import DetailKasUangMasuk from './DetailKasUangMasuk';
import FormEditKasUangMasuk from './FormEditKasUangMasuk';
import KeluarUang from './KeluarUangPage';
import FormTambahKasKeluar from './FormTambahKasKeluar';
import DetailKasUangKeluar from './DetailKasUangKeluar';
import FormEditKasUangKeluar from './FormEditKasUangKeluar';
import FormKirimUang from './FormKirimUang';
import FormMintaUang from './FormMintaUang';


const Stack = createNativeStackNavigator();

export default function StackHome() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomePage"
        component={HomePage}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="MasukUang"
        component={MasukUang}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="TambahUangMasuk"
        component={FormTambahUangMasuk}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="DetailKasMasuk"
        component={DetailKasUangMasuk}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="EditKasUangMasuk"
        component={FormEditKasUangMasuk}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="KeluarUang"
        component={KeluarUang}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="TambahUangKeluar"
        component={FormTambahKasKeluar}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="DetailKasKeluar"
        component={DetailKasUangKeluar}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="EditKasUangKeluar"
        component={FormEditKasUangKeluar}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="KirimUang"
        component={FormKirimUang}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MintaUang"
        component={FormMintaUang}
        options={{
          headerShown: false,
        }}
      />

    </Stack.Navigator>
  );
}