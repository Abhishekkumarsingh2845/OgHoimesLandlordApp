import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Img } from '../utils/ImagePath';
import { useDispatch, useSelector } from 'react-redux';
import { getProfile } from '../redux/profile.slice';
import { AppDispatch, RootState } from '../redux/store';
import { FocusAwareStatusBar } from '../utils/FocusAwareStatusBar';
import { getLandLordProfile } from '../redux/static.slice/networks';
import { notificationList } from '../redux/static.slice';
import { getMessaging } from '@react-native-firebase/messaging';
import { Color } from '../utils/colors';

const Header = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const profiles = useSelector((state: RootState) => state.profile.userProfile);
  const userId = useSelector((state: RootState) => state.user.userId);
  const landLordId = useSelector((state: RootState) => state.user.userId);
  const notifictaionData = useSelector((state: RootState) => state.staticContent.notificationData)
  const [read, setRead] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  // console.log("inside  notifyfData", JSON.stringify(notifictaionData));


  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      profile();
    });

    return unsubscribe;
  }, [navigation]);

  const profile = async () => {
    try {
      const res = await dispatch(getProfile({
        landLordId: userId
      })).unwrap();
      console.log('', JSON.stringify(res));
    } catch (err) {
      console.log('Error fetching static content:', err);
    }
  };

  const handleMenuPress = () => {
    if (navigation.openDrawer) {
      navigation.openDrawer();
    } else {
      console.log('openDrawer is not available');
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // console.log("Fetching notifications...");
      getNotiData();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    const unsubscribe = getMessaging().onMessage(async remoteMessage => {
      // console.log('rem oteMessage', remoteMessage);
      // Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
      getNotiData();
    });

    return unsubscribe;
  }, []);

  const getNotiData = async () => {
    await dispatch(notificationList()).unwrap();

  };

  useEffect(() => {
    // Check if there are any unread notifications
    if (notifictaionData?.data?.[0]?.data) {
      const unreadNotifications = notifictaionData.data[0].data.filter(
        (notification: { isRead: boolean }) => !notification.isRead
      );
      setHasUnreadNotifications(unreadNotifications.length > 0);
      // console.log(`Found ${unreadNotifications.length} unread notifications`);
    }
  }, [notifictaionData]);


  return (
    <LinearGradient
      colors={['#010101', '#484848']}
      style={styles.linearGradient}>
      <FocusAwareStatusBar barStyle={'light-content'} />
      <View
        style={[
          styles.header,
          {
            paddingTop:
              Platform.OS === 'ios' ? insets.top + 20 : insets.top,
          },
        ]}>
        <TouchableOpacity hitSlop={{ top: 20, bottom: 20, left: 30, right: 30 }}
          style={{ marginHorizontal: 15 }}
          onPress={() => handleMenuPress()}>
          <Image source={Img.menu} style={styles.menu} />
        </TouchableOpacity>
        <View>
          <Image
            source={require('../assets/Icons/homieLogo.png')}
            // source={Img.splashscr}
            style={styles.logoImg}
          />
        </View>
        <View style={{ marginLeft: 'auto' }}>
          {/* <TouchableOpacity
            onPress={() =>
              navigation.navigate('HomeNavigator', {
                screen: 'Notification',
              })
            }>
            <Image source={Img.bell} style={styles.splash} />
          </TouchableOpacity> */}
          <TouchableOpacity style={{ marginLeft: 'auto', alignSelf: 'center', alignItems: "center", marginRight: 10 }}
            onPress={() =>
              navigation.navigate('HomeNavigator', {
                screen: 'Notification',
              })
            }
          >
            <Image source={require('../assets/images/notification-bing.png')} style={styles.notifyIcon} />
            {hasUnreadNotifications && <View style={styles.bgDotView}></View>}
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

export default Header;

const styles = StyleSheet.create({
  menu: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20
  },
  splash: {
    width: 75.77,
    height: 24.37,
    resizeMode: 'contain',
  },
  linearGradient: {
    // flex: 1,
    // height: 110,
  },
  logoImg: {
    width: 75.77,
    height: 24.37,
    resizeMode: 'contain',
    // opacity:1
  },
  notifyIcon: { width: 20, height: 20, resizeMode: 'cover', tintColor: Color.white },
  bgDotView: {
    position: "absolute",
    backgroundColor: Color.primary,
    width: 10,
    height: 10,
    borderRadius: 50,
    left: 10,
    top: -2
  }
});
