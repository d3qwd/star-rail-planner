import { Slot } from 'expo-router';
import { Providers } from '@/components/providers/Providers';
import { useUIStore } from '@/stores/uiStore';
import { useNotifications } from '@/services/notificationService';
import { useAudio } from '@/services/audioService';
import { useEffect } from 'react';
import { useNotificationListener } from '@/services/notificationService';

export default function RootLayout() {
  const { loadPreferences, setDeviceInfo, resolvedTheme } = useUIStore();
  const { initialize: initNotifications } = useNotifications();
  const { initialize: initAudio, setVolumes } = useAudio();
  useNotificationListener();

  useEffect(() => {
    loadPreferences();
    initNotifications();
    initAudio().then(setVolumes);
  }, [loadPreferences, initNotifications, initAudio, setVolumes]);

  useEffect(() => {
    const updateDimensions = () => {
      const { width, height } = require('react-native').Dimensions.get('window');
      setDeviceInfo({ width, height, orientation: width > height ? 'landscape' : 'portrait' });
    };
    updateDimensions();
    const subscription = require('react-native').Dimensions.addEventListener('change', updateDimensions);
    return () => subscription?.remove();
  }, [setDeviceInfo]);

  return (
    <Providers>
      <Slot />
    </Providers>
  );
}