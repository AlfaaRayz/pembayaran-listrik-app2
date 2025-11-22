import AsyncStorage from '@react-native-async-storage/async-storage';

const DETAIL_TAGIHAN_KEY = '@detail_tagihan';

export interface DetailTagihan {
  id: string;
  id_detail: string;
  id_pelanggan: string;
  id_tagihan: string;
  tgl_pembayaran: string;
  biaya_admin: number;
  total_bayar: number;
  status: 'lunas' | 'belum_bayar';
  createdAt: string;
}

const DEFAULT_DETAIL_TAGIHAN: DetailTagihan[] = [
  {
    id: '1',
    id_detail: 'BYR5111',
    id_pelanggan: 'PL10012',
    id_tagihan: 'TGH4001',
    tgl_pembayaran: '2025-01-09',
    biaya_admin: 2500,
    total_bayar: 152500,
    status: 'lunas',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    id_detail: 'BYR5112',
    id_pelanggan: 'PL10014',
    id_tagihan: 'TGH4002',
    tgl_pembayaran: '2025-01-05',
    biaya_admin: 2500,
    total_bayar: 122500,
    status: 'lunas',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    id_detail: 'BYR5113',
    id_pelanggan: 'PL10013',
    id_tagihan: 'TGH4005',
    tgl_pembayaran: '2025-01-02',
    biaya_admin: 2500,
    total_bayar: 182500,
    status: 'belum_bayar',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    id_detail: 'BYR5114',
    id_pelanggan: 'PL10015',
    id_tagihan: 'TGH4003',
    tgl_pembayaran: '2025-01-07',
    biaya_admin: 2500,
    total_bayar: 362500,
    status: 'lunas',
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    id_detail: 'BYR5115',
    id_pelanggan: 'PL10016',
    id_tagihan: 'TGH4004',
    tgl_pembayaran: '2025-01-10',
    biaya_admin: 2500,
    total_bayar: 302500,
    status: 'belum_bayar',
    createdAt: new Date().toISOString(),
  },
];

export const getDetailTagihan = async (): Promise<DetailTagihan[]> => {
  try {
    const detailTagihanJson = await AsyncStorage.getItem(DETAIL_TAGIHAN_KEY);
    return detailTagihanJson ? JSON.parse(detailTagihanJson) : [];
  } catch (error) {
    console.error('Error getting detail tagihan:', error);
    return [];
  }
};

export const getDetailTagihanByPelanggan = async (id_pelanggan: string): Promise<DetailTagihan[]> => {
  try {
    const allDetailTagihan = await getDetailTagihan();
    return allDetailTagihan.filter(detail => detail.id_pelanggan === id_pelanggan);
  } catch (error) {
    console.error('Error getting detail tagihan by pelanggan:', error);
    return [];
  }
};

export const getDetailTagihanByTagihan = async (id_tagihan: string): Promise<DetailTagihan | null> => {
  try {
    const allDetailTagihan = await getDetailTagihan();
    return allDetailTagihan.find(detail => detail.id_tagihan === id_tagihan) || null;
  } catch (error) {
    console.error('Error getting detail tagihan by tagihan:', error);
    return null;
  }
};

export const getStatusPembayaranByPelanggan = async (id_pelanggan: string): Promise<'lunas' | 'belum_bayar'> => {
  try {
    const detailTagihan = await getDetailTagihanByPelanggan(id_pelanggan);
    return detailTagihan.length > 0 ? 'lunas' : 'belum_bayar';
  } catch (error) {
    console.error('Error getting status pembayaran:', error);
    return 'belum_bayar';
  }
};

// HAPUS: updateStatusPembayaran - karena status otomatis berdasarkan ada/tidaknya pembayaran

export const addDetailTagihan = async (detailData: Omit<DetailTagihan, 'id' | 'createdAt'>): Promise<boolean> => {
  try {
    const existingData = await getDetailTagihan();
    const newDetail: DetailTagihan = {
      ...detailData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedData = [...existingData, newDetail];
    await AsyncStorage.setItem(DETAIL_TAGIHAN_KEY, JSON.stringify(updatedData));
    return true;
  } catch (error) {
    console.error('Error adding detail tagihan:', error);
    return false;
  }
};

export const bayarTagihan = async (id_tagihan: string, id_pelanggan: string, total_bayar: number): Promise<boolean> => {
  try {
    const existingData = await getDetailTagihan();
    
    // Cek apakah sudah ada pembayaran untuk tagihan ini
    const alreadyPaid = existingData.some(detail => detail.id_tagihan === id_tagihan);
    if (alreadyPaid) {
      throw new Error('Tagihan sudah dibayar');
    }

    // Generate ID detail baru
    const newIdDetail = 'BYR' + Date.now().toString().slice(-4);
    
    const newDetail: DetailTagihan = {
      id: Date.now().toString(),
      id_detail: newIdDetail,
      id_pelanggan: id_pelanggan,
      id_tagihan: id_tagihan,
      tgl_pembayaran: new Date().toISOString().split('T')[0], // Format YYYY-MM-DD
      biaya_admin: 2500,
      total_bayar: total_bayar,
      status: 'lunas',
      createdAt: new Date().toISOString(),
    };

    const updatedData = [...existingData, newDetail];
    await AsyncStorage.setItem(DETAIL_TAGIHAN_KEY, JSON.stringify(updatedData));
    return true;
  } catch (error) {
    console.error('Error bayar tagihan:', error);
    return false;
  }
};

export const initializeDetailTagihan = async (): Promise<void> => {
  try {
    const existingData = await getDetailTagihan();
    if (existingData.length === 0) {
      await AsyncStorage.setItem(DETAIL_TAGIHAN_KEY, JSON.stringify(DEFAULT_DETAIL_TAGIHAN));
      console.log('✅ Default detail tagihan initialized');
    }
  } catch (error) {
    console.error('Error initializing detail tagihan:', error);
  }
};