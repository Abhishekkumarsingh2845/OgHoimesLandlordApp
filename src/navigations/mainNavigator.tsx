import React, { useEffect } from 'react';
import { NavigationContainer, createNavigationContainerRef, NavigatorScreenParams } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import appsFlyer from 'react-native-appsflyer';

import AuthNavigator from './AuthNavigator';
import HomeTabNavigator from './HomeTabNavigator';
import HomeNavigator from './HomeNavigator';
import ProfileNavigator from './ProfileNavigator';
import StaticContentNavigator from './StaticContentNavigator';
import PropertyNavigator from './PropertyNavigator';
import DrawerContent from './DrawerContent';

type HomeTabNavigatorParamList = {
  Home: undefined;
  Payment: {
    item: {
      item: {
        data: { _id: string };
      };
      toFetch: boolean;
    };
  };
  Complaints?: undefined;
  Chat?: undefined;
  // ...add other screens as needed
};

type DrawerParamList = {
  AuthNavigator: undefined;
  HomeTabNavigator: NavigatorScreenParams<HomeTabNavigatorParamList>;
  HomeNavigator: undefined;
  ProfileNavigator: undefined;
  StaticContentNavigator: undefined;
  PropertyNavigator: undefined;
};

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator<DrawerParamList>();
const navigationRef = createNavigationContainerRef<DrawerParamList>();

const MainNavigation = () => {
 

  return (

      <Drawer.Navigator
        initialRouteName="AuthNavigator"
        screenOptions={{
          headerShown: false,
          swipeEnabled: false,
        }}
        drawerContent={() => <DrawerContent />}
      >
        <Drawer.Screen name="AuthNavigator" component={AuthNavigator} />
        <Drawer.Screen name="HomeTabNavigator" component={HomeTabNavigator} />
        <Drawer.Screen name="HomeNavigator" component={HomeNavigator} />
        <Drawer.Screen name="ProfileNavigator" component={ProfileNavigator} />
        <Drawer.Screen name="StaticContentNavigator" component={StaticContentNavigator} />
        <Drawer.Screen name="PropertyNavigator" component={PropertyNavigator} />
      </Drawer.Navigator>

  );
};

export default MainNavigation;
