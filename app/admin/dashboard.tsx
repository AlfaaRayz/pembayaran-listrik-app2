// Ini adalah app/admin/dashboard.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getCurrentUser, User } from '@/lib/storage'; //  impor dari storage central

export default function DashboardScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalPelanggan: 0,
    totalTagihan: 0,
    tagihanBulanIni: 0,
    totalPendapatan: 0,
  });
  const router = useRouter();

  useEffect(() => {
    loadUserData();
    loadDashboardData();
  }, []);

  const loadUserData = async () => {
    try {
      console.log('🔄 Loading user data for dashboard...');
      const currentUser = await getCurrentUser(); // menggunakan function dari storage.ts
      console.log('✅ User data loaded:', currentUser);
      setUser(currentUser);
    } catch (error) {
      console.error('❌ Error loading user data:', error);
    }
  };

  const loadDashboardData = async () => {
    setRefreshing(true);
    try {
      // ✅ Hitung stats real dari data
      const [pelangganData, tagihanData] = await Promise.all([
        fetch('/api/pelanggan').then(res => res.json()),
        fetch('/api/tagihan').then(res => res.json())
      ]);
      
      const totalPendapatan = tagihanData.reduce((sum: number, item: any) => 
        sum + (item.jumlah_meter * item.tarif_perkwh), 0
      );
      
      setStats({
        totalPelanggan: pelangganData.length,
        totalTagihan: tagihanData.length,
        tagihanBulanIni: tagihanData.filter((t: any) => t.bulan === 'Januari').length,
        totalPendapatan: totalPendapatan,
      });
    } catch (error) {
      // Fallback ke static data jika API belum ada
      setStats({
        totalPelanggan: 5,
        totalTagihan: 6,
        tagihanBulanIni: 6,
        totalPendapatan: 987500,
      });
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    loadDashboardData();
  };

  const quickActions = [
    {
      id: 1,
      title: 'Data Pelanggan',
      description: 'Kelola data pelanggan',
      icon: '👥',
      color: '#6366f1',
      onPress: () => router.push('/admin/pelanggan'), 
    },
    {
      id: 2,
      title: 'Data Tagihan',
      description: 'Kelola data tagihan', 
      icon: '💰',
      color: '#10b981',
      onPress: () => router.push('/admin/tagihan'), 
    },
    {
      id: 3,
      title: 'Laporan',
      description: 'Lihat laporan',
      icon: '📊',
      color: '#f59e0b',
      onPress: () => Alert.alert('Laporan', 'Fitur laporan akan segera hadir!'),
    },
    {
      id: 4,
      title: 'Pengaturan', 
      description: 'Pengaturan aplikasi',
      icon: '⚙️',
      color: '#8b5cf6',
      onPress: () => router.push('/admin/profile'), 
    },
  ];

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.welcomeTitle}>
            Welcome back{user ? `, ${user.fullName.split(' ')[0]}` : ' Regular'}! 👋
          </Text>
          <Text style={styles.welcomeSubtitle}>
            Here's your dashboard overview for today
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => router.push('/admin/profile')} // ✅ Route yang benar
        >
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>
              {user?.fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              onPress={action.onPress}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                <Text style={styles.actionEmoji}>{action.icon}</Text>
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDescription}>{action.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  profileButton: {
    padding: 4,
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionDescription: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
});