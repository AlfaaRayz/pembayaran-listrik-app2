import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  getTagihanByPelanggan, 
  updateTagihanStatus, 
  calculateTotalTagihan,
  Tagihan as TagihanType 
} from '@/lib/storage';

export default function DetailTagihan() {
  const [tagihanList, setTagihanList] = useState<TagihanType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const params = useLocalSearchParams();
  const router = useRouter();

  const loadTagihan = async () => {
    try {
      console.log('🔄 Loading tagihan for:', params.id_pelanggan);
      const data = await getTagihanByPelanggan(params.id_pelanggan as string);
      console.log('✅ Tagihan data loaded:', data);
      setTagihanList(data);
    } catch (error) {
      console.error('❌ Error loading tagihan:', error);
      Alert.alert('Error', 'Gagal memuat data tagihan');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (params.id_pelanggan) {
      loadTagihan();
    } else {
      console.log('❌ No id_pelanggan parameter found');
      Alert.alert('Error', 'Data pelanggan tidak valid');
      setIsLoading(false);
    }
  }, [params.id_pelanggan]);

  const handleBayar = async (tagihanId: string) => {
    try {
      console.log('💳 Processing payment for:', tagihanId);
      await updateTagihanStatus(tagihanId, 'LUNAS');
      Alert.alert('Sukses', 'Pembayaran berhasil dilakukan');
      await loadTagihan(); // Reload data setelah bayar
    } catch (error) {
      console.error('❌ Error processing payment:', error);
      Alert.alert('Error', 'Gagal melakukan pembayaran');
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'LUNAS' ? '#10b981' : '#ef4444';
  };

  const getStatusText = (status: string) => {
    return status === 'LUNAS' ? 'LUNAS' : 'BELUM LUNAS';
  };

  const getTotalSemuaTagihan = () => {
    return tagihanList.reduce((total, tagihan) => {
      return total + calculateTotalTagihan(tagihan);
    }, 0);
  };

  const getTagihanBelumLunas = () => {
    return tagihanList.filter(t => t.status === 'BELUM LUNAS').length;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Memuat data tagihan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header dengan Info Pelanggan */}
      <View style={styles.header}>
        <Text style={styles.title}>Detail Tagihan</Text>
        
        <View style={styles.pelangganInfo}>
          <Text style={styles.pelangganName}>{params.nama_pelanggan || 'Nama Tidak Tersedia'}</Text>
          <Text style={styles.pelangganDetail}>ID Pelanggan: {params.id_pelanggan || '-'}</Text>
          <Text style={styles.pelangganDetail}>Alamat: {params.alamat || 'Alamat tidak tersedia'}</Text>
          <Text style={styles.pelangganDetail}>Nomor KWH: {params.nomor_kwh || '-'}</Text>
        </View>

        {/* Summary Stats */}
        {tagihanList.length > 0 && (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Tagihan</Text>
              <Text style={styles.summaryValue}>
                Rp {getTotalSemuaTagihan().toLocaleString('id-ID')}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Belum Lunas</Text>
              <Text style={styles.summaryValue}>{getTagihanBelumLunas()}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Daftar Tagihan */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Daftar Tagihan</Text>
        
        {tagihanList.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Tidak ada tagihan</Text>
            <Text style={styles.emptySubtext}>
              Pelanggan ini belum memiliki tagihan listrik.
            </Text>
          </View>
        ) : (
          tagihanList.map((tagihan) => {
            const isLunas = tagihan.status === 'LUNAS';
            const total = calculateTotalTagihan(tagihan);
            
            return (
              <View key={tagihan.id} style={styles.tagihanCard}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.bulanText}>
                      {tagihan.bulan} {tagihan.tahun}
                    </Text>
                    <Text style={styles.idTagihanText}>ID: {tagihan.id_tagihan}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(tagihan.status) }
                  ]}>
                    <Text style={styles.statusText}>
                      {getStatusText(tagihan.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Pemakaian:</Text>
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
                    <View style={styles.tanggalContainer}>
                      <Text style={styles.tanggalLabel}>Tanggal Bayar:</Text>
                      <Text style={styles.tanggalValue}>
                        {new Date(tagihan.tanggalBayar).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardFooter}>
                  {isLunas ? (
                    <View style={styles.dibayarContainer}>
                      <Text style={styles.dibayarText}>✅ Tagihan Lunas</Text>
                      <Text style={styles.dibayarSubtext}>
                        Terima kasih telah melakukan pembayaran
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity 
                      style={styles.bayarButton}
                      onPress={() => handleBayar(tagihan.id)}
                    >
                      <Text style={styles.bayarButtonText}>Bayar Sekarang</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>⬅ Kembali ke Daftar Pelanggan</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  pelangganInfo: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pelangganName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  pelangganDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    lineHeight: 20,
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
    color: '#6b7280',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  tagihanCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  bulanText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  idTagihanText: {
    fontSize: 12,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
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
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
    textAlign: 'right',
  },
  tanggalContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  tanggalLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  tanggalValue: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
  },
  cardFooter: {
    alignItems: 'center',
  },
  dibayarContainer: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  dibayarText: {
    color: '#065f46',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  dibayarSubtext: {
    color: '#047857',
    fontSize: 12,
  },
  bayarButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  bayarButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#9ca3af',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  backButton: {
    backgroundColor: '#6b7280',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});