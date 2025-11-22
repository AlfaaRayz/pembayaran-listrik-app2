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
import { getPelanggan, deletePelanggan, Pelanggan as PelangganType } from '@/lib/storage';

export default function PelangganScreen() {
  const [pelangganList, setPelangganList] = useState<PelangganType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const loadPelanggan = async () => {
    try {
      const data = await getPelanggan();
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

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Konfirmasi Hapus',
      `Yakin ingin menghapus pelanggan ${name}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePelanggan(id);
              await loadPelanggan();
              Alert.alert('Sukses', 'Pelanggan berhasil dihapus');
            } catch (error) {
              console.error('Error deleting pelanggan:', error);
              Alert.alert('Error', 'Gagal menghapus pelanggan');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (pelanggan: PelangganType) => {
    router.push({
      pathname: '/admin/detail-pelanggan' as any,
      params: { 
        id: pelanggan.id,
        id_pelanggan: pelanggan.id_pelanggan,
        nama_pelanggan: pelanggan.nama_pelanggan,
        alamat: pelanggan.alamat,
        nomor_kwh: pelanggan.nomor_kwh,
        user_email: pelanggan.user_email
      }
    });
  };

  const handleViewTagihan = (pelanggan: PelangganType) => {
    router.push({
      pathname: '/admin/detail-tagihan' as any,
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
        <Text>Memuat data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Data Pelanggan</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/admin/detail-pelanggan' as any)}
        >
          <Text style={styles.addButtonText}>+ Tambah Pelanggan</Text>
        </TouchableOpacity>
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
                <TouchableOpacity
                  style={styles.detailButton}
                  onPress={() => handleViewTagihan(pelanggan)}
                >
                  <Text style={styles.detailButtonText}>Info</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(pelanggan)}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(pelanggan.id, pelanggan.nama_pelanggan)}
                >
                  <Text style={styles.deleteButtonText}>Hapus</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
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
    flex: 2.5,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  detailButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  detailButtonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  editButtonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 10,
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