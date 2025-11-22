import { initializeDetailTagihan } from './detailTagihanService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@users';
const CURRENT_USER_KEY = '@current_user';
const PELANGGAN_KEY = '@pelanggan';
const TAGIHAN_KEY = '@tagihan';

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Pelanggan {
  id: string;
  id_pelanggan: string;
  nama_pelanggan: string;
  alamat: string;
  nomor_kwh: string;
  user_email: string;
  createdAt: string;
}

export interface Tagihan {
  id: string;
  id_tagihan: string;
  id_pelanggan: string;
  bulan: string;
  tahun: string;
  jumlah_meter: number;
  tarif_perkwh: number;
  status: 'LUNAS' | 'BELUM LUNAS'; // ✅ DITAMBAH
  tanggalBayar?: string; // ✅ DITAMBAH
  createdAt: string;
}

const DEFAULT_USERS: User[] = [
  {
    id: '1',
    fullName: 'Ryan Alfatih',
    email: 'admin123@gmail.com',
    password: 'admin123',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2', 
    fullName: 'Mustakim',
    email: 'mustakim@gmail.com',
    password: '123456',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    fullName: 'Lestari',
    email: 'lestari@gmail.com', 
    password: '123456',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    fullName: 'Susiani',
    email: 'susiani@gmail.com',
    password: '123456',
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    fullName: 'Demo Pelanggan',
    email: 'pelanggan@gmail.com',
    password: '123456',
    createdAt: new Date().toISOString(),
  }
];

const DEFAULT_PELANGGAN: Pelanggan[] = [
  {
    id: '1',
    id_pelanggan: 'PL10012',
    nama_pelanggan: 'Mustakim',
    alamat: 'Jln. LA Sucipto no.43, Blimbing',
    nomor_kwh: '111 1110111',
    user_email: 'mustakim@gmail.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    id_pelanggan: 'PL10013', 
    nama_pelanggan: 'Lestari',
    alamat: 'Jln. Simpang Teluk Grajakan blok 2',
    nomor_kwh: '111 1110112',
    user_email: 'lestari@gmail.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    id_pelanggan: 'PL10014',
    nama_pelanggan: 'Susiani',
    alamat: 'Jln. Gg Taruna 3, Blimbing',
    nomor_kwh: '111 1110113',
    user_email: 'susiani@gmail.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    id_pelanggan: 'PL10015',
    nama_pelanggan: 'Dewi Indriati',
    alamat: 'Perumahan Pondok Indah Malang',
    nomor_kwh: '111 1110114',
    user_email: 'dewi@gmail.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    id_pelanggan: 'PL10016',
    nama_pelanggan: 'Samsul Arifin', 
    alamat: 'Jln. Gilimanuk Gang 2, Malang',
    nomor_kwh: '111 1110115',
    user_email: 'samsul@gmail.com',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_TAGIHAN: Tagihan[] = [
  {
    id: '1',
    id_tagihan: 'TGH4001',
    id_pelanggan: 'PL10012',
    bulan: 'Januari',
    tahun: '2025',
    jumlah_meter: 100,
    tarif_perkwh: 1500,
    status: 'BELUM LUNAS', // ✅ DITAMBAH
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    id_tagihan: 'TGH4002',
    id_pelanggan: 'PL10013',
    bulan: 'Januari', 
    tahun: '2025',
    jumlah_meter: 80,
    tarif_perkwh: 1500,
    status: 'BELUM LUNAS', // ✅ DITAMBAH
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    id_tagihan: 'TGH4003',
    id_pelanggan: 'PL10014',
    bulan: 'Januari',
    tahun: '2025',
    jumlah_meter: 120,
    tarif_perkwh: 1500,
    status: 'BELUM LUNAS', // ✅ DITAMBAH
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    id_tagihan: 'TGH4004',
    id_pelanggan: 'PL10015',
    bulan: 'Januari',
    tahun: '2025', 
    jumlah_meter: 240,
    tarif_perkwh: 1500,
    status: 'BELUM LUNAS', // ✅ DITAMBAH
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    id_tagihan: 'TGH4005',
    id_pelanggan: 'PL10016',
    bulan: 'Januari',
    tahun: '2025',
    jumlah_meter: 200,
    tarif_perkwh: 1500,
    status: 'BELUM LUNAS', // ✅ DITAMBAH
    createdAt: new Date().toISOString(),
  },
];

// 🔧 FIX: Prevent circular dependency
let isInitialized = false;

const initializeDefaultData = async (): Promise<void> => {
  if (isInitialized) return;
  
  try {
    // Check users without calling getUsers() to avoid circular dependency
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    if (!usersJson) {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      console.log('✅ Default users initialized');
    }

    // Check pelanggan without calling getPelanggan()
    const pelangganJson = await AsyncStorage.getItem(PELANGGAN_KEY);
    if (!pelangganJson) {
      await AsyncStorage.setItem(PELANGGAN_KEY, JSON.stringify(DEFAULT_PELANGGAN));
      console.log('✅ Default pelanggan initialized');
    }

    // Check tagihan without calling getTagihan()
    const tagihanJson = await AsyncStorage.getItem(TAGIHAN_KEY);
    if (!tagihanJson) {
      // ✅ PASTIKAN semua default tagihan punya status
      const tagihanWithStatus = DEFAULT_TAGIHAN.map(tagihan => ({
        ...tagihan,
        status: tagihan.status || 'BELUM LUNAS'
      }));
      await AsyncStorage.setItem(TAGIHAN_KEY, JSON.stringify(tagihanWithStatus));
      console.log('✅ Default tagihan with status initialized');
    }
    
    // Initialize detail tagihan
    await initializeDetailTagihan();
    
    isInitialized = true;
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
};

// 🔧 FIX: Remove initializeDefaultData() calls from get functions
export const getUsers = async (): Promise<User[]> => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const saveUser = async (userData: Omit<User, 'id' | 'createdAt'>): Promise<void> => {
  try {
    console.log('💾 Saving user:', userData.email);
    
    // ✅ FIX: Get existing users FIRST
    const existingUsers = await getUsers();
    console.log('📊 Existing users before save:', existingUsers.length);
    
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    // ✅ FIX: Check for duplicate email
    const emailExists = existingUsers.some(user => user.email === userData.email);
    if (emailExists) {
      throw new Error('Email already registered');
    }

    // ✅ FIX: Save to storage
    const updatedUsers = [...existingUsers, newUser];
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    
    // ✅ FIX: Verify save was successful
    const verifyUsers = await getUsers();
    console.log('✅ Users after save:', verifyUsers.length);
    console.log('✅ User saved successfully:', userData.email);
    
  } catch (error) {
    console.error('❌ Error saving user:', error);
    throw error;
  }
};

export const validateUser = async (email: string, password: string): Promise<User | null> => {
  try {
    await initializeDefaultData();
    const users = await getUsers();
    
    // ✅ DEBUG: Log semua users
    console.log('🔍 All users in storage:', users);
    console.log('🔍 Searching for:', { email, password });
    
    const user = users.find(u => u.email === email && u.password === password);
    
    console.log('🔍 User found:', user);
    return user || null;
  } catch (error) {
    console.error('Error validating user:', error);
    return null;
  }
};

export const setCurrentUser = async (user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error setting current user:', error);
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

export const clearCurrentUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  } catch (error) {
    console.error('Error clearing current user:', error);
  }
};

// 🔧 FIX: Remove initializeDefaultData() from get functions
export const getPelanggan = async (): Promise<Pelanggan[]> => {
  try {
    const pelangganJson = await AsyncStorage.getItem(PELANGGAN_KEY);
    return pelangganJson ? JSON.parse(pelangganJson) : [];
  } catch (error) {
    console.error('Error getting pelanggan:', error);
    return [];
  }
};

export const addPelanggan = async (pelangganData: Omit<Pelanggan, 'id' | 'createdAt'>): Promise<boolean> => {
  try {
    await initializeDefaultData();
    const existingPelanggan = await getPelanggan();
    const newPelanggan: Pelanggan = {
      ...pelangganData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedPelanggan = [...existingPelanggan, newPelanggan];
    await AsyncStorage.setItem(PELANGGAN_KEY, JSON.stringify(updatedPelanggan));
    return true;
  } catch (error) {
    console.error('Error adding pelanggan:', error);
    throw error;
  }
};

export const updatePelanggan = async (id: string, updatedData: Partial<Pelanggan>): Promise<boolean> => {
  try {
    const existingPelanggan = await getPelanggan();
    const updatedPelanggan = existingPelanggan.map(pelanggan =>
      pelanggan.id === id ? { ...pelanggan, ...updatedData } : pelanggan
    );
    await AsyncStorage.setItem(PELANGGAN_KEY, JSON.stringify(updatedPelanggan));
    return true;
  } catch (error) {
    console.error('Error updating pelanggan:', error);
    throw error;
  }
};

export const deletePelanggan = async (id: string): Promise<boolean> => {
  try {
    const existingPelanggan = await getPelanggan();
    const updatedPelanggan = existingPelanggan.filter(pelanggan => pelanggan.id !== id);
    await AsyncStorage.setItem(PELANGGAN_KEY, JSON.stringify(updatedPelanggan));
    return true;
  } catch (error) {
    console.error('Error deleting pelanggan:', error);
    throw error;
  }
};

// 🔧 FIX: Remove initializeDefaultData() from get functions
export const getTagihan = async (): Promise<Tagihan[]> => {
  try {
    const tagihanJson = await AsyncStorage.getItem(TAGIHAN_KEY);
    return tagihanJson ? JSON.parse(tagihanJson) : [];
  } catch (error) {
    console.error('Error getting tagihan:', error);
    return [];
  }
};

export const addTagihan = async (tagihanData: Omit<Tagihan, 'id' | 'createdAt'>): Promise<boolean> => {
  try {
    await initializeDefaultData();
    const existingTagihan = await getTagihan();
    const newTagihan: Tagihan = {
      ...tagihanData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedTagihan = [...existingTagihan, newTagihan];
    await AsyncStorage.setItem(TAGIHAN_KEY, JSON.stringify(updatedTagihan));
    return true;
  } catch (error) {
    console.error('Error adding tagihan:', error);
    throw error;
  }
};

export const updateTagihan = async (id: string, updatedData: Partial<Tagihan>): Promise<boolean> => {
  try {
    const existingTagihan = await getTagihan();
    const updatedTagihan = existingTagihan.map(tagihan =>
      tagihan.id === id ? { ...tagihan, ...updatedData } : tagihan
    );
    await AsyncStorage.setItem(TAGIHAN_KEY, JSON.stringify(updatedTagihan));
    return true;
  } catch (error) {
    console.error('Error updating tagihan:', error);
    throw error;
  }
};

export const deleteTagihan = async (id: string): Promise<boolean> => {
  try {
    const existingTagihan = await getTagihan();
    const updatedTagihan = existingTagihan.filter(tagihan => tagihan.id !== id);
    await AsyncStorage.setItem(TAGIHAN_KEY, JSON.stringify(updatedTagihan));
    return true;
  } catch (error) {
    console.error('Error deleting tagihan:', error);
    throw error;
  }
};

// ✅ DITAMBAH: Function untuk update status tagihan
export const updateTagihanStatus = async (
  tagihanId: string, 
  status: 'LUNAS' | 'BELUM LUNAS'
): Promise<boolean> => {
  try {
    const allTagihan = await getTagihan();
    const updatedTagihan = allTagihan.map(tagihan => 
      tagihan.id === tagihanId 
        ? { 
            ...tagihan, 
            status,
            tanggalBayar: status === 'LUNAS' ? new Date().toISOString() : undefined
          }
        : tagihan
    );
    
    await AsyncStorage.setItem(TAGIHAN_KEY, JSON.stringify(updatedTagihan));
    console.log('✅ Tagihan status updated:', tagihanId, status);
    return true;
  } catch (error) {
    console.error('❌ Error updating tagihan status:', error);
    throw error;
  }
};

// ✅ DITAMBAH: Function untuk get tagihan by pelanggan ID
export const getTagihanByPelangganId = async (pelangganId: string): Promise<Tagihan[]> => {
  try {
    const allTagihan = await getTagihan();
    return allTagihan.filter(tagihan => tagihan.id_pelanggan === pelangganId);
  } catch (error) {
    console.error('Error getting tagihan by pelanggan ID:', error);
    return [];
  }
};

// ✅ DITAMBAH: Function untuk calculate total tagihan
export const calculateTotalTagihan = (tagihan: Tagihan): number => {
  return tagihan.jumlah_meter * tagihan.tarif_perkwh;
};

// HELPER FUNCTIONS
export const getDefaultUsersInfo = (): {email: string, password: string, fullName: string}[] => {
  return DEFAULT_USERS.map(user => ({
    email: user.email,
    password: user.password,
    fullName: user.fullName
  }));
};

export const getPelangganById = async (id_pelanggan: string): Promise<Pelanggan | undefined> => {
  const pelanggan = await getPelanggan();
  return pelanggan.find(p => p.id_pelanggan === id_pelanggan);
};

export const getTagihanByPelanggan = async (id_pelanggan: string): Promise<Tagihan[]> => {
  const tagihan = await getTagihan();
  return tagihan.filter(t => t.id_pelanggan === id_pelanggan);
};

export const createPelangganForUser = async (user: User): Promise<boolean> => {
  try {
    await initializeDefaultData();
    const existingPelanggan = await getPelanggan();
    
    // Cek apakah sudah ada pelanggan untuk user ini
    const existing = existingPelanggan.find(p => p.user_email === user.email);
    if (existing) {
      console.log('✅ Pelanggan already exists for user:', user.email);
      return true;
    }

    // Generate ID pelanggan baru
    const newPelangganId = 'PL' + Date.now().toString().slice(-6);
    
    const newPelanggan: Pelanggan = {
      id: Date.now().toString(),
      id_pelanggan: newPelangganId,
      nama_pelanggan: user.fullName,
      alamat: 'Alamat belum diisi - silakan update di admin',
      nomor_kwh: 'KWH-' + Date.now().toString().slice(-7),
      user_email: user.email,
      createdAt: new Date().toISOString(),
    };

    const updatedPelanggan = [...existingPelanggan, newPelanggan];
    await AsyncStorage.setItem(PELANGGAN_KEY, JSON.stringify(updatedPelanggan));
    
    console.log('✅ Auto-created pelanggan for user:', user.email);
    console.log('📝 Pelanggan data:', newPelanggan);
    
    // Verify creation
    const verifyPelanggan = await getPelanggan();
    const created = verifyPelanggan.find(p => p.user_email === user.email);
    console.log('🔍 Verification - pelanggan created:', !!created);
    
    return true;
  } catch (error) {
    console.error('❌ Error creating pelanggan for user:', error);
    return false;
  }
};

// ✅ NEW: Get all pelanggan for user view (untuk demo semua bisa lihat semua)
export const getAllPelangganForView = async (): Promise<Pelanggan[]> => {
  try {
    const allPelanggan = await getPelanggan();
    return allPelanggan;
  } catch (error) {
    console.error('Error getting pelanggan for view:', error);
    return [];
  }
};

// ✅ NEW HELPER FUNCTIONS untuk mapping user-pelanggan
export const getPelangganByUserEmail = async (userEmail: string): Promise<Pelanggan | undefined> => {
  const pelanggan = await getPelanggan();
  return pelanggan.find(p => p.user_email === userEmail);
};

export const getPelangganByNama = async (nama: string): Promise<Pelanggan | undefined> => {
  const pelanggan = await getPelanggan();
  return pelanggan.find(p => 
    p.nama_pelanggan.toLowerCase().includes(nama.toLowerCase())
  );
};