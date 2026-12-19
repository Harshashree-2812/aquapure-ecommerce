import * as Device from 'expo-device';
import {
  AndroidImportance,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync(userId?: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null;
  }

  try {
    if (Platform.OS === 'android') {
      await setNotificationChannelAsync('aquapure-orders', {
        name: 'AquaPure Orders & Service',
        importance: AndroidImportance.MAX,
      });
    }

    if (!Device.isDevice) {
      return null;
    }

    const { status: existingStatus } = await getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }

    const tokenData = await getExpoPushTokenAsync();
    const token = tokenData.data;

    if (userId && isFirebaseConfigured && db && !userId.startsWith('dev-')) {
      await updateDoc(doc(db, 'users', userId), {
        fcmToken: token,
        updatedAt: new Date().toISOString(),
      });
    }

    return token;
  } catch {
    return null;
  }
}

export async function triggerLocalNotification(title: string, body: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await scheduleNotificationAsync({
      content: { title, body },
      trigger: null,
    });
  } catch {
    // ignore if notification permissions not granted
  }
}

/** Dispatches email/SMS alert via the Vercel serverless /api/send-notification endpoint. */
export async function sendRemoteNotificationAlert(payload: {
  toEmail?: string;
  toPhone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
  if (!apiBase) return;
  try {
    await fetch(`${apiBase}/api/send-notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Best-effort alert; Firestore notification & local push remain authoritative
  }
}
