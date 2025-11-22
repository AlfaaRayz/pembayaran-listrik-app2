import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PelangganLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8e8e93',
        headerShown: true,
        tabBarStyle: {
          backgroundColor: '#ffffff',
        },
      }}
    >
      {/* ✅ Dashboard */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="speedometer" size={size} color={color} />
          ),
        }}
      />
      
      {/* ✅ Tagihan (untuk bayar tagihan) */}
      <Tabs.Screen
        name="tagihan"
        options={{
          title: 'Tagihan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      
      {/* ✅ Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={color} />
          ),
        }}
      />
      
      {/* ✅ Detail Pelanggan - HIDDEN dari bottom tabs */}
      <Tabs.Screen
        name="detail-pelanggan"
        options={{
          href: null, // ❗️ Ini yang menyembunyikan dari bottom navigation
        }}
      />
    </Tabs>
  );
}