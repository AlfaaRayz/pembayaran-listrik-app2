// Ini adalah app/register.tsx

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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateUser, setCurrentUser, createPelangganForUser } from '@/lib/storage'; // ✅ IMPORT function baru

interface User {
  email: string;
  password: string;
  fullName: string;
  id?: string;
  createdAt?: string;
}

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  // Fungsi simpan user dengan error handling - UPDATED
  const saveUser = async (user: User): Promise<void> => {
    try {
      console.log('💾 Saving user:', user.email);
      
      // Get existing users
      const existingUsersJson = await AsyncStorage.getItem('@users');
      const existingUsers = existingUsersJson ? JSON.parse(existingUsersJson) : [];
      
      console.log('📊 Existing users before save:', existingUsers.length);
      
      // Check if email already exists
      const userExists = existingUsers.find((u: User) => u.email === user.email);
      if (userExists) {
        throw new Error('User already exists with this email');
      }
      
      // Add new user with proper structure
      const newUser: User = {
        ...user,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      
      const updatedUsers = [...existingUsers, newUser];
      await AsyncStorage.setItem('@users', JSON.stringify(updatedUsers));
      
      // ✅ VERIFY: Check if user was actually saved
      const verifyUsersJson = await AsyncStorage.getItem('@users');
      const verifyUsers = verifyUsersJson ? JSON.parse(verifyUsersJson) : [];
      console.log('✅ Users after save:', verifyUsers.length);
      console.log('✅ User saved successfully:', user.email);
      
    } catch (error) {
      console.error('❌ Error in saveUser:', error);
      throw error;
    }
  };

  const handleRegister = async () => {
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      Alert.alert('Error', 'Semua field harus diisi');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Password tidak cocok');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter');
      return;
    }

    console.log('🚀 Starting registration...');
    setIsLoading(true);

    try {
      await saveUser({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
      });

      console.log('🎉 User saved successfully, creating pelanggan data...');
      
      // ✅ AUTO-CREATE PELANGGAN DATA
      console.log('🔄 Creating pelanggan data for new user...');
      const pelangganCreated = await createPelangganForUser({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      });

      if (pelangganCreated) {
        console.log('✅ Pelanggan data created successfully');
      } else {
        console.log('⚠️ Pelanggan data might not be created');
      }

      // ✅ FIX: Set current user immediately after registration
      console.log('🔐 Verifying user login after registration...');
      const newUser = await validateUser(formData.email, formData.password);
      if (newUser) {
        await setCurrentUser(newUser);
        console.log('✅ Current user set after registration:', newUser.email);
        
        Alert.alert(
          'Sukses', 
          'Akun berhasil dibuat dan data pelanggan telah dibuat otomatis!',
          [
            {
              text: 'OK',
              onPress: () => {
                // Redirect ke pelanggan dashboard
                router.replace('/pelanggan' as any);
              }
            }
          ]
        );
      } else {
        throw new Error('Failed to verify user after registration');
      }

    } catch (error: any) {
      console.error('❌ Registration error:', error);
      if (error.message === 'User already exists with this email') {
        Alert.alert('Error', 'Email sudah terdaftar');
      } else if (error.message === 'Failed to verify user after registration') {
        Alert.alert('Error', 'Akun berhasil dibuat tapi gagal login otomatis. Silakan login manual.');
      } else {
        Alert.alert('Error', 'Gagal mendaftarkan akun: ' + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestAutoFill = () => {
    setFormData({
      fullName: 'Lestari',
      email: 'lestari@gmail.com',
      password: '123456',
      confirmPassword: '123456',
    });
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Daftar Akun</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Nama Lengkap"
          value={formData.fullName}
          onChangeText={(text) => setFormData({...formData, fullName: text})}
          editable={!isLoading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={formData.email}
          onChangeText={(text) => setFormData({...formData, email: text})}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={formData.password}
          onChangeText={(text) => setFormData({...formData, password: text})}
          secureTextEntry={!showPassword}
          editable={!isLoading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Konfirmasi Password"
          value={formData.confirmPassword}
          onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
          secureTextEntry={!showPassword}
          editable={!isLoading}
        />

        <TouchableOpacity 
          style={styles.showPasswordButton}
          onPress={() => setShowPassword(!showPassword)}
          disabled={isLoading}
        >
          <Text style={styles.showPasswordText}>
            {showPassword ? 'Sembunyikan Password' : 'Tampilkan Password'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.registerButton, isLoading && styles.disabledButton]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.registerButtonText}>
            {isLoading ? 'Mendaftarkan...' : 'Buat Akun'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.loginLink}
          onPress={() => router.push('/login')}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>
            Sudah punya akun? Login
          </Text>
        </TouchableOpacity>

        {/* Debug button untuk testing */}
        <TouchableOpacity 
          style={styles.debugButton}
          onPress={handleTestAutoFill}
        >
          <Text style={styles.debugButtonText}>Auto-fill Test Data (Lestari)</Text>
        </TouchableOpacity>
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
  showPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: 20,
    padding: 10,
  },
  showPasswordText: {
    color: '#007AFF',
    fontSize: 14,
  },
  registerButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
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
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLink: {
    alignItems: 'center',
    padding: 10,
  },
  loginText: {
    color: '#007AFF',
    fontSize: 16,
  },
  debugButton: {
    backgroundColor: '#666',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  debugButtonText: {
    color: '#fff',
    fontSize: 12,
  },
});