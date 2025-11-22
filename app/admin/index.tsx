// ini adalah app/admin/index.tsx

import { useEffect } from 'react';
import { LogBox } from 'react-native';
import { Redirect } from 'expo-router';

export default function Index() {
  useEffect(() => {
    LogBox.ignoreLogs([
      'props.pointerEvents is deprecated',
      '"shadow*" style props are deprecated',
    ]);
  }, []);

  return <Redirect href="/login" />;
}