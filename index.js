/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import messaging from '@react-native-firebase/messaging';
import { initializeApp } from 'firebase/app';

import { notificationFunction } from './src/utils/utli';

const firebaseConfig = {
    apiKey: "AIzaSyCjUQ-4wukdugJ8Vb5HQ9CqgvkWIMr48I8", 
    authDomain: "your-app.firebaseapp.com",
    projectId: "your-app",
    storageBucket: "your-app.appspot.com",
    messagingSenderId: "SENDER_ID",
    appId: "APP_ID"
  };

  messaging().setBackgroundMessageHandler(async remoteMessage => {
    // console.log('Message handled in the background!', remoteMessage);
    notificationFunction(remoteMessage)
  });
initializeApp(firebaseConfig);
AppRegistry.registerComponent(appName, () => App);
