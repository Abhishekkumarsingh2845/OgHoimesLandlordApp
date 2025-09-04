import React, { useEffect } from 'react';
import { BackHandler, LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Provider, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';
import notifee, { AuthorizationStatus } from '@notifee/react-native';
import { getMessaging } from '@react-native-firebase/messaging';
import appsFlyer from 'react-native-appsflyer';

import Store, { RootState } from './src/redux/store';
import MainNavigation from './src/navigations/mainNavigator';
import { FocusAwareStatusBar } from './src/utils/FocusAwareStatusBar';
import { navigationRef, notificationFunction } from './src/utils/utli';
import { requestUserPermissionForNotification } from './src/notification';

if (__DEV__) {
  require("./ReactotronConfig");
}

LogBox.ignoreAllLogs(true);

const Drawer = createDrawerNavigator();

// ✅ App only wraps with Redux <Provider>
const App = () => {
  return (
    <Provider store={Store}>
      <AppWithRedux />
    </Provider>
  );
};

// ✅ All Redux and React hooks go inside this component
const AppWithRedux = () => {
  const token = useSelector((state: RootState) => state.user.token);

  useEffect(() => {
    const backAction = () => true;
    BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => BackHandler.removeEventListener('hardwareBackPress', backAction);
  }, []);

  useEffect(() => {
    requestUserPermissionForNotification();
  }, []);

  useEffect(() => {
    const unsubscribe = getMessaging().onMessage(async remoteMessage => {
      console.log('remoteMessage', remoteMessage);
      notificationFunction(remoteMessage);
    });
    return unsubscribe;
  }, []);

  async function requestUserPermission() {
    const settings = await notifee.requestPermission();
    if (settings.authorizationStatus < AuthorizationStatus.AUTHORIZED) {
      console.log('User declined permissions');
    }
  }

  useEffect(() => {
    requestUserPermission();
  }, []);

 useEffect(() => {
    // Initialize AppsFlyer SDK
    appsFlyer.initSdk(
      {
        devKey: 'QUdwFKqbAbAXSbUZQVcNFg',
        isDebug: true,
        appId: '6740557794',
        onInstallConversionDataListener: true,
        onDeepLinkListener: true,
        timeToWaitForATTUserAuthorization: 10,
      },
      () => {
        appsFlyer.setAppInviteOneLinkID('POkN', () => {});
      },
      error => {
        console.error('❌ Error initializing AppsFlyer SDK:', error);
      },
    );

    // Handle deep links
    const unsubscribe = appsFlyer.onDeepLink(linkData => {
      const deepLinkStatus = linkData?.deepLinkStatus;
      const status = linkData?.status;
      const finalDeepLinkValue = linkData?.data?.deep_link_value;

      console.log('🔗 Full Deep link payload:', linkData);
      console.log('🔗 deep_link_value:', finalDeepLinkValue);
      console.log('📡 Status:', deepLinkStatus, '→', status);

      if (
        finalDeepLinkValue?.startsWith('post/') &&
        deepLinkStatus === 'FOUND' &&
        status === 'success'
      ) {
        const postId = finalDeepLinkValue.split('/')[1];

        navigationRef.navigate('HomeNavigator', {
          screen: 'Payment',
          params: {
            item: {
              item: {
                data: { _id: postId },
              },
              toFetch: true,
            },
          },
        });
      } else {
        console.warn('⚠️ Deep link not valid or not handled.');
      }
    });

    return () => {
      unsubscribe(); // ✅ Cleanup
    };
  }, []);


  return (
    <NavigationContainer ref={navigationRef}>
      <MainNavigation />
      <FocusAwareStatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <Toast />
    </NavigationContainer>
  );
};

export default App;
