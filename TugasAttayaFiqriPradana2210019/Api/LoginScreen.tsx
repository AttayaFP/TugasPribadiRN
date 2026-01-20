import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Input } from 'react-native-elements';
import Icon from '@react-native-vector-icons/ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { ipAddress } from './IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMessaging, getToken } from '@react-native-firebase/messaging';

const LoginForm = ({ navigation }: any) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [tokenFcm, setTokenFcm] = useState<string>('');

  const fetchTokenFCM = async () => {
    try {
      const messagingInstance = getMessaging();
      const getTokenFCM = await getToken(messagingInstance);
      setTokenFcm(getTokenFCM);
    } catch (error) {
      console.error('Error fetching FCM token:', error);
    }
  };

  useEffect(() => {
    fetchTokenFCM();
  }, []);

const handleLogin = async () => {
  setLoading(true);

  try {
    const payload = {
      email: email.trim(),
      password,
      token_fcm: tokenFcm,
    };
    console.log('PAYLOAD DIKIRIM:', payload);

    const response = await fetch(`${ipAddress}/api/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('STATUS', response.status);
    const text = await response.text();
    console.log('RAW RESPONSE:', text);

    let data: any;
    try { data = JSON.parse(text); } catch { data = { message: text }; }

    if (!response.ok) {
      Alert.alert('Login Failed', data.message || 'Invalid credentials');
      return;
    }

    if (!data?.token) {
      Alert.alert('Login Failed', 'Token tidak ditemukan di response');
      return;
    }

    await AsyncStorage.setItem('userToken', data.token);
    navigation.replace('Tabs');
  } catch (error) {
    console.log('FETCH ERROR', error);
    Alert.alert('Error', `An error occurred: ${String(error)}`);
  } finally {
    setLoading(false);
  }
};


  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Silahkan Login</Text>

        <Input
          placeholder="Email"
          leftIcon={<Icon name="mail" size={24} color="white" />}
          value={email}
          onChangeText={setEmail}
          inputStyle={styles.inputStyle}
          keyboardType="email-address"
          autoCapitalize="none"
          containerStyle={styles.inputContainer}
        />

        <Input
          placeholder="Password"
          leftIcon={<Icon name="lock-closed" size={24} color="white" />}
          value={password}
          onChangeText={setPassword}
          inputStyle={styles.inputStyle}
          secureTextEntry
          containerStyle={styles.inputContainer}
        />

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.textLoginButton}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.registerText}>
            Don't have an account? Sign Up
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputStyle: {
    color: 'white',
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: '#FFF8D4',
    borderRadius: 10,
    paddingVertical: 12,
  },
  textLoginButton: {
    color: '#313647',
    fontWeight: 'bold',
    fontSize: 15,
  },
  registerText: {
    textAlign: 'center',
    marginTop: 10,
    color: 'white',
    fontSize: 16,
  },
});

export default LoginForm;
