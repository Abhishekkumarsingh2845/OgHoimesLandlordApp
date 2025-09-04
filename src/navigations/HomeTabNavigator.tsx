import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, Platform, Text } from 'react-native';
import { useNavigationState } from '@react-navigation/native';
import { Img } from '../utils/ImagePath';
import Home from '../screens/HomeScreen/Home';
import Payment from '../screens/PaymentScreen/Payment';
import Complaint from '../screens/ComplaintDisputeScreen/Complaint';
import Chat from '../screens/ChatScreen/Chat';
import Food from '../screens/FoodScreen/Food';
import { Color } from '../utils/colors';
import { FontText } from '../utils/CustomFont';
import LeadManagement from '../screens/HomeScreen/LeadManagement';

const Tab = createBottomTabNavigator();

const iconMap = {
    Home: Img.home,
    Payment: Img.payment,
    Complaint: Img.complaint,
    Chat: Img.chat,
    Food: Img.food,
};

const HomeTabNavigator = () => {
    const activeTabName = useNavigationState((state) => state.routes[state.index].name);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused }) => {
                    const iconName = route.name;
                    return (
                        <Image
                            source={iconMap[iconName]}
                            style={{
                                width: 25,
                                height: 25,
                                tintColor: focused ? Color.primary : Color.inactiveClr,
                                alignItems: "center",
                                justifyContent: "center",
                                marginTop: 15
                            }}
                        />
                    );
                },
                tabBarLabel: ({ focused }) => {
                    let label = route.name;
                    if (route.name === 'Complaint') {
                        label = 'C/D';
                    }
                    return (
                        <Text
                            style={{
                                fontFamily: FontText.medium,
                                fontWeight: '400',
                                fontSize: 12,
                                textAlign: 'center',
                                marginBottom: 10,
                                color: focused ? Color.primary : Color.inactiveClr,
                                justifyContent: "center",
                                marginTop: 15
                            }}
                        >
                            {label}
                        </Text>
                    );
                },
                tabBarStyle: {
                    shadowColor: '#000',
                    shadowOffset: { width: 2, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 5,
                    elevation: 5, height: Platform.OS === 'android' ? 80 : 100
                },
                headerShown: false,
            })}
            initialRouteName="Home"
            headerMode="none"
        >
            <Tab.Screen name="Home" component={Home} options={{ unmountOnBlur: true }} />
            <Tab.Screen name="Payment" component={Payment} options={{ unmountOnBlur: true }} />
            <Tab.Screen name="Complaint" component={Complaint} options={{ unmountOnBlur: true }} />
            <Tab.Screen name="Chat" component={Chat} options={{ unmountOnBlur: true }} />
            <Tab.Screen name="Food" component={Food} options={{ unmountOnBlur: true }} />
        </Tab.Navigator>
    );
};

export default HomeTabNavigator;
