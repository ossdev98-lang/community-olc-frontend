import { getApp, getApps, initializeApp } from 'firebase/app';
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { notificationService } from './notificationService.js';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};
const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || '';

export const isFirebasePushConfigured = Boolean(
  firebaseConfig.apiKey
  && firebaseConfig.projectId
  && firebaseConfig.messagingSenderId
  && firebaseConfig.appId
  && vapidKey
);

let messagingPromise;

async function getMessagingClient() {
  if (!isFirebasePushConfigured) throw new Error('Firebase push configuration is missing');
  if (!(await isSupported())) throw new Error('This browser does not support push notifications');

  if (!messagingPromise) {
    const app = getApps().some((item) => item.name === 'olc-web-push')
      ? getApp('olc-web-push')
      : initializeApp(firebaseConfig, 'olc-web-push');
    messagingPromise = Promise.resolve(getMessaging(app));
  }
  return messagingPromise;
}

export async function enablePushNotifications({ requestPermission = false } = {}) {
  if (!window.isSecureContext || !('Notification' in window) || !('serviceWorker' in navigator)) {
    throw new Error('Push notifications are not supported in this browser');
  }
  if (!isFirebasePushConfigured) throw new Error('Firebase push configuration is missing');

  const permission = requestPermission ? await Notification.requestPermission() : Notification.permission;
  if (permission !== 'granted') throw new Error('Allow notifications in your browser to enable push alerts');

  const registration = await navigator.serviceWorker.register('/sw.js');
  const messaging = await getMessagingClient();
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
  if (!token) throw new Error('Firebase did not return a push token');

  await notificationService.registerPushSubscription(token);
  localStorage.setItem('olc_fcm_token', token);
  localStorage.removeItem('olc_push_disabled');
  window.dispatchEvent(new Event('olc:push-status'));
  return token;
}

export async function disablePushNotifications() {
  const token = localStorage.getItem('olc_fcm_token');
  if (token) await notificationService.removePushSubscription(token);

  localStorage.setItem('olc_push_disabled', 'true');
  localStorage.removeItem('olc_fcm_token');
  window.dispatchEvent(new Event('olc:push-status'));

  if (isFirebasePushConfigured && 'serviceWorker' in navigator) {
    try {
      await deleteToken(await getMessagingClient());
    } catch (err) {
      console.warn('Could not remove the browser Firebase token:', err.message);
    }
  }
}

export async function detachPushNotifications() {
  const token = localStorage.getItem('olc_fcm_token');
  if (!token) return;
  await notificationService.removePushSubscription(token);
  localStorage.removeItem('olc_fcm_token');
  window.dispatchEvent(new Event('olc:push-status'));
}

export async function listenForForegroundPush(callback) {
  return onMessage(await getMessagingClient(), callback);
}
