import { FlatList, Image, ImageBackground, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Color } from '../../utils/colors'
import { Img } from '../../utils/ImagePath'
import { useNavigation } from '@react-navigation/native'
import LinearGradient from 'react-native-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context';  // Ensure this is imported
import BillBoard from '../../components/BillBoard'
import { useDispatch } from 'react-redux'
import { notificationList } from '../../redux/static.slice'
import { AppDispatch } from '../../redux/store'
import { getMessaging } from '@react-native-firebase/messaging'

const Notification = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const dispatch = useDispatch<AppDispatch>();
    const [notification, setNotifications] = useState([]);
    const [read, setRead] = useState(false);

    React.useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            landLordNotificationdetail();
        });

        return unsubscribe;
    }, []);

    useEffect(() => {
        const unsubscribe = getMessaging().onMessage(async remoteMessage => {
            // console.log('remoteMessage', remoteMessage);
            // Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
            landLordNotificationdetail();
        });

        return unsubscribe;
    }, []);


    useEffect(() => {
        landLordNotificationdetail();
    }, [])

    const landLordNotificationdetail = async () => {
        const response = await dispatch(notificationList({
            userType: 'landlord'
        })).unwrap();
        // console.log("inside landLordNotificationdetail", JSON.stringify(response?.response?.data[0]?.data));
        setNotifications(response?.response?.data[0]?.data)
    }


    useEffect(() => {
        // console.log("Notification data updated:", notifictaionData);

        // Check if there are any unread notifications
        const unreadNotificationsCount = notification?.filter(notification => !notification.readStatus)?.length;
        setRead(unreadNotificationsCount > 0); // Update state if there are unread notifications
    }, [notification]);

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={'transparent'}
                barStyle={'light-content'}
                translucent={true}
            />
            <LinearGradient colors={['#010101', '#484848']}
                style={styles.linearGradient}>
                <View style={[styles.header, {
                    paddingTop: Platform.OS === 'ios' ? insets.top + 20 : insets.top
                        + 40
                }]}>
                    <TouchableOpacity style={{ marginHorizontal: 15 }}
                        onPress={() => navigation.navigate('HomeTabNavigator', { screen: 'Home' })}
                    >
                        <Image
                            source={Img.goback}
                            style={styles.menu}
                        />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.leadTxt}>Notifications</Text>
                    </View>
                </View>
            </LinearGradient>
            <BillBoard notification={notification} />


        </View>
    )
}

export default Notification

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Color.white
    },
    menu: {
        width: 24,
        height: 24,
        resizeMode: "contain",
        tintColor: Color.white
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
    },
    splash: {
        width: 75.77,
        height: 24.37,
        resizeMode: "contain"
    },
    linearGradient: {
        height: 130
    },
    leadTxt: {
        fontSize: 16,
        fontWeight: '700',
        lineHeight: 20,
        color: '#F1F1F1'
    },
});
