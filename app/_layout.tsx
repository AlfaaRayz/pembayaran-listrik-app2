import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="admin" options={{ headerShown: false }} />
      <Stack.Screen name="pelanggan" options={{ headerShown: false }} />
      <Stack.Screen name="detail-tagihan" options={{ headerShown: false }} />
      <Stack.Screen name="debug-reset" options={{ headerShown: false }} /> {/* ✅ ADD THIS */}
    </Stack>
  );
}