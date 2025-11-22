import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  getTagihanByPelanggan, 
  calculateTotalTagihan,
  Tagihan as TagihanType 
} from '@/lib/storage';

export default function DetailPelangganScreen() {
  const [tagihanList, setTagihanList] = useState<TagihanType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const params = useLocalSearchParams();
  const router = useRouter();

  const loadTagihan = async () => {
    try {
      const data = await getTagihanByPelanggan(params.id_pelanggan as string);
      setTagihanList(data);
    } catch (error) {
      console.error('Error loading tagihan:', error);
      Alert.alert('Error', 'Gagal memuat data tagihan');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTagihan();
  }, [params.id_pelanggan]);

  const getStatusColor = (status: string) => {
    return status === 'LUNAS' ? '#10b981' : '#ef4444';
  };

  const getTotalSemuaTagihan = () => {
    return tagihanList.reduce((total, tagihan) => {
      return total + calculateTotalTagihan(tagihan);
    }, 0);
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
      {/* HEADER: Info Pelanggan */}
      <View style={styles.header}>
        <Text style={styles.title}>Detail Pelanggan</Text>
        
        <View style={styles.pelangganInfo}>
          <Text style={styles.pelangganName}>{params.nama_pelanggan}</Text>
          <Text style={styles.pelangganDetail}>ID Pelanggan: {params.id_pelanggan}</Text>
          <Text style={styles.pelangganDetail}>Email: {params.user_email}</Text>
          <Text style={styles.pelangganDetail}>Alamat: {params.alamat}</Text>
          <Text style={styles.pelangganDetail}>Nomor KWH: {params.nomor_kwh}</Text>
        </View>

        {/* SUMMARY */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Tagihan</Text>
            <Text style={styles.summaryValue}>
              Rp {getTotalSemuaTagihan().toLocaleString('id-ID')}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Jumlah Tagihan</Text>
            <Text style={styles.summaryValue}>{tagihanList.length}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Riwayat Tagihan</Text>
        
        {tagihanList.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Belum ada tagihan</Text>
          </View>
        ) : (
          tagihanList.map((tagihan) => {
            const total = calculateTotalTagihan(tagihan);
            
            return (
              <View key={tagihan.id} style={styles.tagihanCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.bulanText}>
                    {tagihan.bulan} {tagihan.tahun}
                  </Text>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(tagihan.status) }
                  ]}>
                    <Text style={styles.statusText}>
                      {tagihan.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>ID Tagihan:</Text>
                    <Text style={styles.detailValue}>{tagihan.id_tagihan}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Jumlah Meter:</Text>
                    <Text style={styles.detailValue}>{tagihan.jumlah_meter} kWh</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tarif per kWh:</Text>
                    <Text style={styles.detailValue}>Rp {tagihan.tarif_perkwh.toLocaleString('id-ID')}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total:</Text>
                    <Text style={styles.totalAmount}>
                      Rp {total.toLocaleString('id-ID')}
                    </Text>
                  </View>
                  
                  {tagihan.tanggalBayar && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Tanggal Bayar:</Text>
                      <Text style={styles.detailValue}>
                        {new Date(tagihan.tanggalBayar).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </Text>
                    </View>
                  )}
                </View>

                {/* ✅ READ-ONLY: Hanya tampilkan status, tidak ada tombol bayar */}
                <View style={styles.cardFooter}>
                  <View style={[
                    styles.statusIndicator,
                    { backgroundColor: getStatusColor(tagihan.status) }
                  ]}>
                    <Text style={styles.statusIndicatorText}>
                      {tagihan.status === 'LUNAS' ? '✅ LUNAS' : '⏳ BELUM LUNAS'}
                    </Text>
                  </View>
                  <Text style={styles.statusNote}>
                    {tagihan.status === 'LUNAS' 
                      ? 'Tagihan sudah dibayar oleh pelanggan' 
                      : 'Menunggu pembayaran dari pelanggan'
                    }
                  </Text>
                </View>
              </View>
            );
          })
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
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  pelangganInfo: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  pelangganName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  pelangganDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  tagihanCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bulanText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  cardFooter: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statusIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  statusIndicatorText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statusNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
});