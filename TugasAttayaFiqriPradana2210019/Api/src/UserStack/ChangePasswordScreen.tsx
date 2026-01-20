import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { Input, Button, Text } from 'react-native-elements';
import { ipAddress } from '../../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '@react-native-vector-icons/ionicons';

export default function ChangePasswordScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        navigation.replace('Login');
        return;
      }

      try {
        const response = await fetch(`${ipAddress}/api/data-pengguna`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        if (response.ok) {
          setName(data.user.name);
          setEmail(data.user.email);
        } else {
          Alert.alert('Error', data.message || 'Failed to fetch user data');
          navigation.replace('Login');
        }
      } catch (error) {
        Alert.alert('Error', `An error occurred: ${error}`);
      }
    };

    fetchUserData();
  }, [navigation]);

  const handleUpdateUser = async () => {
    setLoading(true);

    if (password || passwordConfirmation) {
      if (password !== passwordConfirmation) {
        Alert.alert('Error', 'Password and Confirm Password do not match');
        setLoading(false);
        return;
      }
    }

    const token = await AsyncStorage.getItem('userToken');

    try {
      const passwordToSend =
        password && password.trim() !== '' ? password : null;
      const passwordConfirmationToSend =
        passwordToSend !== null ? passwordConfirmation : null;

      console.log('PAYLOAD UPDATE:', {
        name,
        email,
        password: passwordToSend,
        password_confirmation: passwordConfirmationToSend,
      });

      const response = await fetch(`${ipAddress}/api/update-user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          email,
          password: passwordToSend,
          password_confirmation: passwordConfirmationToSend,
        }),
      });

      const data = await response.json();
      console.log('STATUS UPDATE:', response.status);
      console.log('RESP UPDATE:', data);

      if (response.ok) {
        Alert.alert('Success', 'User data updated successfully');
        navigation.goBack();
      } else {
        Alert.alert('Error', data.message || 'Failed to update data');
      }
      setLoading(false);
    } catch (error) {
      console.log('ERROR UPDATE:', error);
      Alert.alert('Error', `An error occurred: ${error}`);
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#6a11cb', '#2575fc']} style={styles.container}>
      <Text style={styles.title}>Update Akun</Text>

      <View style={styles.formContainer}>
        <Input
          label="Name"
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
          leftIcon={<Icon name="person" size={24} color="gray" />}
          containerStyle={styles.inputContainer}
        />

        <Input
          label="Email"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          leftIcon={<Icon name="mail" size={24} color="gray" />}
          containerStyle={styles.inputContainer}
        />

        <Input
          label="Password"
          placeholder="Enter your new password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          leftIcon={<Icon name="lock-closed" size={24} color="gray" />}
          containerStyle={styles.inputContainer}
        />

        <Input
          label="Confirm Password"
          placeholder="Confirm your new password"
          value={passwordConfirmation}
          onChangeText={setPasswordConfirmation}
          secureTextEntry
          leftIcon={<Icon name="lock-closed" size={24} color="gray" />}
          containerStyle={styles.inputContainer}
        />

        <Button
          title={loading ? <ActivityIndicator color="white" /> : 'Update Data'}
          onPress={handleUpdateUser}
          buttonStyle={styles.button}
          containerStyle={styles.buttonContainer}
          // disabled={loading}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: 'white',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#6a11cb',
    borderRadius: 5,
  },
  buttonContainer: {
    marginTop: 20,
  },
});
