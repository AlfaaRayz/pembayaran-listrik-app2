import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        headerShown: true,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pelanggan"
        options={{
          title: 'Pelanggan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tagihan"
        options={{
          title: 'Tagihan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="detail-tagihan"
        options={{
          href: null, // ✅ Hide dari tab bar
          headerShown: false,
        }}
      />
      
      {/* ✅ TAMBAHKAN: Hide Development Tabs */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="_sitemap" options={{ href: null }} />
      <Tabs.Screen name="_debug" options={{ href: null }} />
    </Tabs>
  );
}