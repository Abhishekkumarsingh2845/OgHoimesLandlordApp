import {
  Image,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from 'react-native';
import React, { useState, useCallback, useEffect } from 'react';

import PrimaryBtn from '../../components/PrimaryBtn';

import { useNavigation } from '@react-navigation/native';
import { Color } from '../../utils/colors';
import {
  CodeField,
  useBlurOnFulfill,
  useClearByFocusCell,
} from 'react-native-confirmation-code-field';
import { Img } from '../../utils/ImagePath';
import { Colors } from 'react-native/Libraries/NewAppScreen';
import { getFCMToken, TopSpace } from '../../utils/utli';
import { FontText } from '../../utils/CustomFont';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store';
import { setType, setUserId, userAuthentication, validateOTP } from '../../redux/user.slice';
import { userValidation } from '../../redux/user.slice';
import { useCountdownTimer } from '../../utils/utli';
import { formatPhoneNumber } from '../../utils/utli';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FocusAwareStatusBar } from '../../utils/FocusAwareStatusBar';
import { resetCache } from '../../../metro.config';
import messaging, { getMessaging, getToken } from '@react-native-firebase/messaging';
import { showToast, TOAST_TYPE } from '../../utils/Toast';
import { getApp } from '@react-native-firebase/app';

const LoginSignup = ({ route }) => {
  const dispatch = useDispatch<AppDispatch>();
  const count = useSelector((state: RootState) => state.user.otp);
  const isExist = useSelector((state: RootState) => state.user.isExist);

  const [loading, setloading] = useState<boolean>(false);
  const [resetTimer, setResetTimer] = useState<boolean>(false);

  const OtpValue = route?.params?.otp;
  const phn = route?.params?.phoneNum;

  const navigation = useNavigation();

  const [value, setValue] = React.useState<number>(0);
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  const CELL_COUNT = 4;
  const timeLeft = useCountdownTimer(29, () => console.log('Timer finished'));
  const formattedPhoneNumber = formatPhoneNumber(phn);

  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });

  const getFCMTokenWithRetry = async (maxRetries = 3, delay = 2000) => {
    let retries = 0;

    while (retries < maxRetries) {
      try {
        console.log(`Attempt ${retries + 1} to get FCM token`);
        const messagingInstance = getMessaging();
        const token = await getToken(messagingInstance);

        if (!token) {
          console.warn('Received empty FCM token');
          throw new Error('Empty FCM token received');
        }

        console.log('FCM token successfully retrieved:', token);
        await AsyncStorage.setItem("@FCMTOKEN", token);
        return token;

      } catch (error) {
        console.error(`FCM Token Error (Attempt ${retries + 1}):`, error);

        if (retries === maxRetries - 1) {
          console.error('Maximum retries reached for FCM token');
          throw error;
        }

        console.log(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        retries++;
      }
    }
  };

  const hdVerifyOtp = async () => {
    console.log('[DEBUG] Starting OTP verification process');
    // let FCMToken;
    // try {
    //   FCMToken = await getFCMTokenWithRetry();
    //   console.log('Using FCM Token:', FCMToken);
    // } catch (error) {
    //   console.error('Critical FCM Error:', error);
    //   Toast.show({
    //     type: 'error',
    //     text1: 'Notification services unavailable',
    //     text2: 'Please check your internet connection',
    //   });
    //   return;
    // }
    // if (!value) {
    //   Toast.show({
    //     type: 'error',
    //     text1: 'Please enter OTP',
    //   });
    // return;
    // }


    const resp = await dispatch(validateOTP({
      phone: phn,
      otp: value
    }));
    console.log("inside response in validateOTP", JSON.stringify(resp));
    if (resp?.payload?.status === true && resp?.payload?.response?.isExist === true) {
      const response = await dispatch(
        userAuthentication({
          phone: phn,
          deviceToken: 'FCMToken', 
          deviceType: Platform.OS === 'android' ? 'android' : 'ios',
        }),
      ).unwrap();
      console.log("inside response >>>>", JSON.stringify(response));
      dispatch(setUserId(response?.response?._id));
      dispatch(setType(response?.response?.type))
      navigation.navigate('Otpverify');
    }
    else if (resp?.payload?.success === false) {
      Toast.show({
        type: 'error',
        text1: resp?.payload?.message,
      });
      return;
    }
    else if (resp?.payload?.status === true && resp?.payload?.response?.isExist === false) {
      // const response = await dispatch(
      //   userAuthentication({
      //     phone: phn,
      //     deviceToken: FCMToken,
      //     deviceType: Platform.OS === 'android' ? 'android' : 'ios',
      //   }),
      // ).unwrap();
      // console.log("inside response", JSON.stringify(response));
      dispatch(setUserId(resp?.response?._id));
      navigation.navigate('SignUp', { phoneNum: phn });
    }
    else if (resp?.payload?.status === false && resp?.payload?.response?.isExist === false) {
      Toast.show({
        type: 'error',
        text1: resp?.payload?.message,
        text2: 'Please signUp!'
      });
      // const response = await dispatch(
      //   userAuthentication({
      //     phone: phn,
      //     deviceToken: FCMToken,
      //     deviceType: Platform.OS === 'android' ? 'android' : 'ios',
      //   }),
      // ).unwrap();
      // console.log("inside response", JSON.stringify(response));
      // dispatch(setUserId(response?.response?._id));
      navigation.navigate('SignUp', { phoneNum: phn });
    }
    else {
      Toast.show({
        type: 'error',
        text1: resp?.payload?.message,
      });
      return;
    }
    // else {
    //   handleNavigation();
    // }
  };



  const hdLogin = async () => {
    setValue('')
    if (!phn) {
      Toast.show({
        type: 'error',
        text1: 'Please enter phone number.',
      });
      return;
    }

    if (phn.length !== 10) {
      Toast.show({
        type: 'error',
        text1: 'Phone number must be exactly 10 digits.',
      });
      return;
    }

    try {
      setloading(true);

      const response = await dispatch(
        userValidation({
          phone: phn,
        }),
      ).unwrap();

      setloading(false);
      console.log('response in hdLogin', JSON.stringify(response));

      if (response?.status === 200) {
        const otp = response?.response?.data?.otp;
        Toast.show({
          type: 'success',
          text1: response?.message,
          text2: `Please check your SMS`,
        });

      }

    } catch (error) {
      console.log('Error during login:', error);
      showToast(TOAST_TYPE.Error, error.message);
    } finally {
      // Ensure loading state is reset in case of success or error
      setloading(false);
    }
  };
  const handleResendCode = useCallback(() => {
    setResetTimer(true);
    hdLogin();
  }, [phn]);

  // const handleNavigation = () => {
  //   navigation.navigate('Otpverify');

  // };
  const handleNavigation = () => {
    if (isExist) {
      navigation.navigate('Otpverify');
    } else {
      navigation.navigate('SignUp', { phoneNum: phn });
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView />
      <FocusAwareStatusBar
        barStyle={'dark-content'}
      // backgroundColor={'transparent'}
      // translucent={true}
      />
      <View style={{ paddingHorizontal: 20 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={Img.goback} style={styles.arrow} />
        </TouchableOpacity>
        <Text style={styles.verify}>Verify your mobile number</Text>
        <View style={{ width: '98%' }}>
          <Text style={styles.sendotp}>
            We have sent you an OTP on your mobile number {formattedPhoneNumber}
          </Text>
        </View>
        {/* <Text style={styles.sendotp}>We have sent you an OTP on your mobile</Text>
                <Text style={styles.sendno}>number +1 8745XXXX2 </Text> */}
        <Text style={styles.enterotp}>Enter OTP here</Text>
        {/* <Otp /> */}
        <View
          style={{ width: '100%', alignSelf: 'center' }}
        // style={{ width: Platform.OS === 'android' ? '85%' : '90%', paddingLeft: 15, paddingTop: 10 }}
        >
          <CodeField
            ref={ref}
            {...props}
            // Use `caretHidden={false}` when users can't paste a text value, because context menu doesn't appear
            value={value}
            onChangeText={num => setValue(num)}
            cellCount={CELL_COUNT}
            rootStyle={styles.codeFieldRoot}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete={Platform.select({
              android: 'sms-otp',
              default: 'one-time-code',
            })}
            testID="my-code-input"
            renderCell={({ index, symbol, isFocused }) => (
              <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Text
                  key={index}
                  style={[styles.cell, isFocused && styles.focusCell]}
                  onLayout={getCellOnLayoutHandler(index)}>
                  {symbol || (isFocused ? <Cursor /> : null)}
                </Text>
              </View>
            )}
          />
        </View>

        <View style={styles.timer}>
          <Text style={styles.timerTxt}>
            {timeLeft < 10 ? `00:0${timeLeft}` : `00:${timeLeft}`}
          </Text>
          <TouchableOpacity onPress={() => handleResendCode()}>
            <Text style={styles.resend}>Resend Code</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ marginTop: 'auto', marginBottom: 30, width: '100%' }}>
        <PrimaryBtn
          txt={'Verify OTP'}
          bgcolor={Color.primary}
          clr={Color.white}
          // destination={'Otpverify'}
          mgntop={20}
          onPress={() => hdVerifyOtp()}
        />
      </View>
    </View>
  );
};

const Cursor = () => {
  return (
    <Text
      style={{
        color: Colors.yellow,
      }}>
      |
    </Text>
  );
};

export default LoginSignup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingHorizontal: 20,
    backgroundColor: Color.white,
    paddingTop: Platform.OS === 'android' ? TopSpace + 20 : null,
  },
  timer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    width: '95%',
    alignSelf: 'center',
  },
  arrow: {
    width: 25,
    height: 25,
    resizeMode: 'contain',
    marginTop: 10,
  },
  verify: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
    color: Color.black,
    marginTop: 20,
    fontFamily: FontText.bold,
  },
  sendotp: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    color: '#7D7D7D',
    marginTop: 10,
    letterSpacing: 1,
    fontFamily: FontText.medium,
  },
  sendno: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    color: '#7D7D7D',
    fontFamily: FontText.medium,
  },
  enterotp: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    color: Color.black,
    marginTop: 40,
    fontFamily: FontText.medium,
  },
  root: { flex: 1 },
  title: { textAlign: 'center', fontSize: 30 },
  codeFieldRoot: { marginTop: 20 },
  cell: {
    width: 73,
    height: 48,
    // lineHeight: 55,
    fontSize: 24,
    borderWidth: 0,
    borderColor: Colors.borderColour,
    textAlign: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    textAlignVertical: 'center',
    backgroundColor: '#F0F0F0',
  },
  focusCell: {
    borderColor: '#000',
    justifyContent: 'center',
    borderWidth: 0.5,
  },
  timerTxt: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    color: '#7D7D7D',
    fontFamily: FontText.medium,
  },
  resend: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000',
    fontFamily: FontText.medium,
    //  paddingRight:"4%"
  },
});
