import { ActivityIndicator, Dimensions, Platform, StatusBar, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { FontText } from "./CustomFont";
import { Color } from "./colors";
import notifee from '@notifee/react-native';
import { decode } from 'html-entities'
import { getMessaging, getToken } from "@react-native-firebase/messaging";
import { createNavigationContainerRef, NavigatorScreenParams } from "@react-navigation/native";
import appsFlyer, { GenerateInviteLinkParams } from "react-native-appsflyer";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export type PropertyNavigatorParamList = {
  PropertyDetail: {
    PostID: string;
    postData: any;
  };
};

export type RootStackParamList = {
  PropertyNavigator: NavigatorScreenParams<PropertyNavigatorParamList>;
};

const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Dimensions.get('window').height;
const uiDesignMinCompatibleDeviceWidth = 375; // iPhone SE (2nd Generation)
const uiDesignMinCompatibleDeviceHeight = 667; // iPhone SE (2nd Generation)
const TopSpace = (Platform.OS == 'ios') ? (deviceWidth > uiDesignMinCompatibleDeviceWidth) ? (deviceWidth * 0.04) : (deviceWidth * 0.02) : StatusBar.currentHeight
export const Spacing = {
  topSpace: TopSpace,
  bottomSpace: (deviceWidth > uiDesignMinCompatibleDeviceWidth) ? 20 : 4
}
export { deviceHeight, deviceWidth, TopSpace }


export interface ServiceResponse<T, P> {
  status: number,
  message: string | undefined,
  response: T,
  // resultRating?: P`
}


export const formatPhoneNumber = (phone: string): string => {
  if (!phone || phone.length < 10) return phone;

  const firstPart = phone.slice(0, 4);
  const lastPart = phone.slice(6);
  return `${firstPart}XX${lastPart}`;
};

export const renderNoData = () => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: deviceHeight * 0.2 }}>
      <Text style={{ fontFamily: FontText.bold }}>No complaints found</Text>
    </View>
  )
}

export const renderLoader = () => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: deviceHeight * 0.2 }}>
      <ActivityIndicator color={Color.primary} size={'large'} />
    </View>
  )
}





export const useCountdownTimer = (initialTime: number, onFinish: () => void) => {
  const [timeLeft, setTimeLeft] = useState<number>(initialTime);

  useEffect(() => {
    if (timeLeft === 0) {
      onFinish();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onFinish]);

  return timeLeft;
};

export const logFormData = (formData) => {
  for (const [key, value] of formData.entries()) {
    if (value instanceof Object) {
      console.log(key, {
        uri: value.uri,
        type: value.type,
        name: value.name,
      });
    } else {
      console.log(key, value);
    }
  }
};

export const notificationFunction = async (body: any) => {
  // console.log("body inside notificationFunction", JSON.stringify(body));

  const channelId = await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
  });

  const notificationId = 'simpleNotification';

  // Display the simple notification
  await notifee.displayNotification({
    id: notificationId,
    title: body?.data?.title,
    body: body?.data?.body,
    android: {
      channelId,
      // smallIcon: 'ic_notification', // e.g., 'ic_notification' (replace with actual icon name)
      // largeIcon: 'ic_large_icon', // Optional: If you want to set a large icon
      priority: 1, // Optionally set priority
      sound: 'default', // Set sound if you need (default is fine)
    },
  });
};

export const newStripHtmlTags = (html) => {
  if (!html) return ''; // Handle undefined or null
  // Remove HTML tags using regex
  const plainText = html.replace(/<[^>]+>/g, '');
  // Decode HTML entities (optional)
  return decode(plainText);
};

export const getFCMToken = async (retries = 3) => {
  try {
    const messagingInstance = getMessaging();
    const token = await getToken(messagingInstance);
    if (!token) throw new Error('Empty token');
    return token;
  } catch (error) {
    if (retries > 0) {
      console.log(`Retrying FCM token (${retries} left)...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return getFCMToken(retries - 1);
    }
    throw error;
  }
};




export const GeneratePostDeepLink = async (channel: string, propertyID: string, propertyTitle: string, propDes: string, thumbnail: string) => {
  try {
    const linkSettings: GenerateInviteLinkParams = {
      channel: channel,
      campaign: 'propertyShare',
      
      baseDeeplink: 'https://homies4ulandlord.onelink.me/6E3a',
      userParams: {
        af_sub1: propertyID,
        deep_link_value: `property/${propertyID}`,
        af_og_title: propertyTitle?.substring(0, 40),
        af_og_description: propDes?.substring(0, 100),
        af_og_image: thumbnail
      }
    };
    
    return new Promise<string>((resolve, reject) => {
      appsFlyer.generateInviteLink(
        linkSettings,
        (generatedLink) => {
          if (generatedLink) {
        
             console.log('✅ Generated Invite Link:', generatedLink);
            console.log('🔧 Link settings used ->>>>>', linkSettings);
            resolve(generatedLink);
          } else {
            reject(new Error('Generated link is empty or undefined.'));
          }
        },
        (error) => {
          console.error('❌ AppsFlyer error:', error);
          reject(new Error(error?.message ?? 'Deep link generation failed.'));
        }
      );
    });
  } catch (error) {
    console.error('❌ Catch block error:', error);
    throw new Error('Unexpected error during deep link generation.');
  }
}; 
