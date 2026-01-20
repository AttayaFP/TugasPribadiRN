import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Index from './App';
import FormLogin from './FormLogin';
import FormRegistrasi from './FormRegistrasi';
import { createUsersTable } from './Database';

const Stack = createNativeStackNavigator();
export default function Apps() {
  useEffect(() => {
    createUsersTable();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={FormLogin} />
        <Stack.Screen name="Tabs" component={Index} />
        <Stack.Screen name="Register" component={FormRegistrasi} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
