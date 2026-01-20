// LoginScreen.tsx
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Input } from 'react-native-elements';
import Ionicons from '@react-native-vector-icons/evil-icons';
import LinearGradient from 'react-native-linear-gradient';
import { ipAddress } from './IpPublic';

type Props = {
  navigation: any;
};

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [secure, setSecure] = useState<boolean>(true);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Validasi', 'Email dan password tidak boleh kosong.');
      return;
    }

    setLoading(true);
    try {
      // Pastikan base URL memiliki protokol
      const base =
        ipAddress?.startsWith('http://') || ipAddress?.startsWith('https://')
          ? ipAddress
          : `http://${ipAddress}`;

      const response = await fetch(`${base}/login`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        navigation.replace('Home');
      } else {
        Alert.alert('Login Gagal', data?.message || 'Kredensial tidak valid.');
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        `Terjadi kesalahan: ${String(error?.message || error)}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#313647', '#435663']}
      style={styles.gradientBackground}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Silahkan Login</Text>

          <Input
            placeholder="Email"
            leftIcon={<Ionicons name="mail-outline" size={22} color="white" />}
            value={email}
            onChangeText={setEmail}
            inputStyle={styles.inputStyle}
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={styles.inputContainer}
            placeholderTextColor="#C9D1D9"
          />

          <Input
            placeholder="Password"
            leftIcon={
              <Ionicons name="lock-closed-outline" size={22} color="white" />
            }
            rightIcon={
              <TouchableOpacity onPress={() => setSecure(s => !s)}>
                <Ionicons
                  name={secure ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="white"
                />
              </TouchableOpacity>
            }
            value={password}
            onChangeText={setPassword}
            inputStyle={styles.inputStyle}
            secureTextEntry={secure}
            containerStyle={styles.inputContainer}
            placeholderTextColor="#C9D1D9"
          />

          <TouchableOpacity
            style={[
              styles.loginButton,
              (loading || !email || !password) && { opacity: 0.7 },
            ]}
            onPress={handleLogin}
            activeOpacity={0.9}
            disabled={loading || !email || !password}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.textLoginButton}>Login</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.registerText}>
            Belum punya akun?{' '}
            <Text
              style={{ fontWeight: '700' }}
              onPress={() => navigation.navigate('Register')}
            >
              Daftar
            </Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default LoginScreen;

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
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 12,
    paddingHorizontal: 0,
  },
  inputStyle: {
    color: 'white',
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: '#FFF8D4',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 6,
  },
  textLoginButton: {
    color: '#313647',
    fontWeight: 'bold',
    fontSize: 16,
  },
  registerText: {
    textAlign: 'center',
    marginTop: 12,
    color: 'white',
    fontSize: 14,
  },
});
