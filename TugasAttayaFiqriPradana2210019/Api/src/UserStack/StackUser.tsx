import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FormGantiPhoto from './FormGantiPhoto';
import UserScreen from './UserScreen';
import ChangePasswordScreen from './ChangePasswordScreen';

const Stack = createNativeStackNavigator();

export default function StackUser() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="UserScreen"
        component={UserScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{
          headerShown: false, // tidak ada title & tidak ada bar di atas
        }}
      />

      <Stack.Screen
        name='FormGantiPhoto'
        component={FormGantiPhoto}
        options={{
          headerShown: true,
          headerTitle: 'Ganti Foto',
        }}
        />
    </Stack.Navigator>
  );
}
