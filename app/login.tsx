// app/login.tsx - 
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { 
  validateUser, 
  setCurrentUser, 
  User 
} from '@/lib/storage';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  // Daftar email admin
  const ADMIN_EMAILS = ['admin123@gmail.com', 'ryanalfatih25@gmail.com'];

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      Alert.alert('Error', 'Harap masukkan email dan password');
      return;
    }

    console.log('🔐 Attempting login for:', trimmedEmail);
    setIsLoading(true);

    try {
      const user = await validateUser(trimmedEmail, trimmedPassword);
      console.log('✅ Login result:', user);
      
      if (user) {
        await setCurrentUser(user);
        console.log('🎉 Login successful, checking user role...');
        
        // ✅ SIMPLE ROUTING FIX
        if (ADMIN_EMAILS.includes(trimmedEmail)) {
          console.log('➡️ Redirecting to ADMIN dashboard');
          router.replace('/admin/dashboard'); // ✅ Redirect ke /admin
        } else {
          console.log('➡️ Redirecting to PELANGGAN dashboard');
          router.replace('/pelanggan/dashboard'); // ✅ Redirect ke /pelanggan
        }
        
      } else {
        Alert.alert('Error', 'Email atau password salah');
      }
    } catch (error: any) {
      console.error('❌ Login error:', error);
      Alert.alert('Error', 'Login gagal. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick login buttons untuk testing
  const handleQuickLogin = (testEmail: string, testPassword: string) => {
    setEmail(testEmail);
    setPassword(testPassword);
    setTimeout(() => handleLogin(), 100);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Login</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!isLoading}
        />
        
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            editable={!isLoading}
          />
          <TouchableOpacity 
            style={styles.showPasswordButton}
            onPress={() => setShowPassword(!showPassword)}
            disabled={isLoading}
          >
            <Text style={styles.showPasswordText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.loginButton, isLoading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.loginButtonText}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Text>
        </TouchableOpacity>

        {/* ✅ TAMBAH: Link Register */}
        <TouchableOpacity 
          style={styles.registerLink}
          onPress={() => router.push('/register')}
          disabled={isLoading}
        >
          <Text style={styles.registerLinkText}>
            Belum punya akun? <Text style={styles.registerLinkBold}>Daftar di sini</Text>
          </Text>
        </TouchableOpacity>

        {/* Quick Login untuk Testing */}
<View style={styles.quickLoginSection}>
  <Text style={styles.quickLoginTitle}>Quick Login (Demo):</Text>
  
  <TouchableOpacity 
    style={[styles.quickLoginButton, { backgroundColor: '#6366f1' }]}
    onPress={() => handleQuickLogin('admin123@gmail.com', 'admin123')}
  >
    <Text style={[styles.quickLoginText, { color: '#fff' }]}>👨‍💼 Login sebagai Admin</Text>
  </TouchableOpacity>
  
  <TouchableOpacity 
    style={[styles.quickLoginButton, { backgroundColor: '#10b981' }]}
    onPress={() => handleQuickLogin('pelanggan@gmail.com', 'pelanggan123')}
  >
    <Text style={[styles.quickLoginText, { color: '#fff' }]}>👥 Login sebagai Pelanggan</Text>
  </TouchableOpacity>

</View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  passwordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  showPasswordButton: {
    position: 'absolute',
    right: 15,
    padding: 10,
  },
  showPasswordText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12, // ✅ KECILKAN margin
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // ✅ TAMBAH: Styles untuk Register Link
  registerLink: {
    alignItems: 'center',
    padding: 12,
    marginBottom: 20,
  },
  registerLinkText: {
    color: '#6b7280',
    fontSize: 16,
    textAlign: 'center',
  },
  registerLinkBold: {
    color: '#007AFF',
    fontWeight: '600',
  },
  quickLoginSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickLoginTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#495057',
    textAlign: 'center',
    fontSize: 14,
  },
  quickLoginButton: {
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  quickLoginText: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
  },
});