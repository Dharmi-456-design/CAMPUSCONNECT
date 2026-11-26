import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import axiosClient from '../api/axiosClient';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (e) {
  console.warn('[PushNotif] Handler configuration skipped:', e.message);
}

export const usePushNotifications = (onNavigateTab) => {
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {

    if (Platform.OS === 'web') return;

    let isMounted = true;

    registerForPushNotificationsAsync()
      .then((token) => {
        if (token && isMounted) {

          axiosClient
            .post('/users/push-token', { expoPushToken: token })
            .catch((err) =>
              console.warn('[PushNotif] Failed to register token on server:', err.message)
            );
        }
      })
      .catch((err) => {
        console.warn('[PushNotif] Registration error handled:', err.message);
      });

    try {
      notificationListener.current = Notifications.addNotificationReceivedListener(
        (notification) => {
          console.log('[PushNotif] Foreground notification:', notification?.request?.content?.title);
        }
      );
    } catch (err) {
      console.warn('[PushNotif] Add listener skipped:', err.message);
    }

    try {
      responseListener.current = Notifications.addNotificationResponseReceivedListener(
        (response) => {
          const data = response?.notification?.request?.content?.data;
          if (data?.tab && onNavigateTab) {
            onNavigateTab(data.tab);
          }
        }
      );
    } catch (err) {
      console.warn('[PushNotif] Add response listener skipped:', err.message);
    }

    return () => {
      isMounted = false;
      try {
        if (notificationListener.current) {
          Notifications.removeNotificationSubscription(notificationListener.current);
        }
        if (responseListener.current) {
          Notifications.removeNotificationSubscription(responseListener.current);
        }
      } catch (err) {

      }
    };
  }, [onNavigateTab]);
};

export default usePushNotifications;

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web') return null;

  try {

    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('campusconnect', {
          name: 'CampusConnect',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#16A36A',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        });
      } catch (channelErr) {
        console.warn('[PushNotif] Could not set channel:', channelErr.message);
      }
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('[PushNotif] Permission not granted — notifications disabled');
      return null;
    }

    try {
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: '6469d2b2-94fe-48e4-bb53-a630d5980b88',
      });
      return tokenData?.data || null;
    } catch (tokenErr) {

      return null;
    }
  } catch (err) {
    console.warn('[PushNotif] registerForPushNotificationsAsync failed safely:', err.message);
    return null;
  }
}
