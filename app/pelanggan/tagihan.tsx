import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  getAllPelangganForView,
  Pelanggan as PelangganType 
} from '@/lib/storage';

export default function TagihanScreen() {
  const [pelangganList, setPelangganList] = useState<PelangganType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const loadPelanggan = async () => {
    try {
      const data = await getAllPelangganForView();
      setPelangganList(data);
    } catch (error) {
      console.error('Error loading pelanggan:', error);
      Alert.alert('Error', 'Gagal memuat data pelanggan');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPelanggan();
  }, []);

  const handleViewTagihan = (pelanggan: PelangganType) => {
    router.push({
      pathname: '/pelanggan/detail-tagihan' as any,
      params: { 
        id_pelanggan: pelanggan.id_pelanggan,
        nama_pelanggan: pelanggan.nama_pelanggan,
        alamat: pelanggan.alamat,
        nomor_kwh: pelanggan.nomor_kwh,
        user_email: pelanggan.user_email
      }
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Memuat data pelanggan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Data Pelanggan</Text>
        <Text style={styles.subtitle}>
          Pilih pelanggan untuk melihat detail tagihan
        </Text>
      </View>

      <ScrollView style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.idColumn]}>ID Pelanggan</Text>
          <Text style={[styles.headerCell, styles.nameColumn]}>Nama</Text>
          <Text style={[styles.headerCell, styles.emailColumn]}>Email</Text>
          <Text style={[styles.headerCell, styles.actionsColumn]}>Aksi</Text>
        </View>

        {pelangganList.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Belum ada data pelanggan</Text>
          </View>
        ) : (
          pelangganList.map((pelanggan) => (
            <View key={pelanggan.id} style={styles.tableRow}>
              <View style={[styles.cell, styles.idColumn]}>
                <Text style={styles.cellText}>{pelanggan.id_pelanggan}</Text>
              </View>
              <View style={[styles.cell, styles.nameColumn]}>
                <Text style={styles.cellText}>{pelanggan.nama_pelanggan}</Text>
              </View>
              <View style={[styles.cell, styles.emailColumn]}>
                <Text style={styles.cellText}>{pelanggan.user_email}</Text>
              </View>
              <View style={[styles.cell, styles.actionsColumn]}>
                {/* ✅ HANYA BUTTON DETAIL */}
                <TouchableOpacity
                  style={styles.detailButton}
                  onPress={() => handleViewTagihan(pelanggan)}
                >
                  <Text style={styles.detailButtonText}>Detail</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
    alignItems: 'center',
  },
  headerCell: {
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  cell: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cellText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 12,
  },
  idColumn: {
    flex: 1,
  },
  nameColumn: {
    flex: 2,
  },
  emailColumn: {
    flex: 2,
  },
  actionsColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  detailButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  detailButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
});