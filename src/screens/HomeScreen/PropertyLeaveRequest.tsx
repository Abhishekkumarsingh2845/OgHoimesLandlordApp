import {
  FlatList,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Color} from '../../utils/colors';
import {Img} from '../../utils/ImagePath'; // Ensure your images are in this file
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FontText} from '../../utils/CustomFont';
import {useNavigation} from '@react-navigation/native';
import PrimaryBtn from '../../components/PrimaryBtn';
import {
  updateUserLeaveRequest,
  viewOneLeaveRequest,
} from '../../redux/property.slice/networks';

const PropertyLeaveRequest = ({route}) => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewOneData, setViewOneData] = useState(null);

  const navigation = useNavigation();
  const {leaveId} = route.params;

  useEffect(() => {
    if (leaveId) {
      console.log('Leave ID:', leaveId);
      viewOneLeave();
    }
  }, [leaveId]);

  const viewOneLeave = async () => {
    if (!leaveId) {
      console.log('Complaint ID is missing');
      return;
    }

    setLoading(true);

    try {
      const response = await viewOneLeaveRequest(leaveId);
      setViewOneData(response.response);
      const data = response.response[0]; // First item in the array
      setViewOneData(data); // Setting the data to state
      console.log('rrrrrrr', response.response[0]);
      console.log('rrrrrrrss', response.data);

      setLoading(false);
    } catch (err) {
      setError('Error fetching complaint');
      setLoading(false);
      console.log('Error fetching complaint:', err);
    }
  };

  const handleAccept = async () => {
    try {
      const response = await updateUserLeaveRequest(leaveId, 'accepted');

      if (response.status === 200) {
        navigation.navigate('HomeNavigator', {
          screen: 'RentedUser',
          params: {data: viewOneData}, // Use viewOneData here
        });
      } else {
        console.log('Error in accepting leave request');
      }
    } catch (error) {
      console.error('Error while accepting leave request:', error);
    }
  };

  const handleReject = async () => {
    navigation.navigate('HomeNavigator', {
      screen: 'Rejection',
      params: {
        leaveId: leaveId,
      },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor={'transparent'}
        barStyle={'light-content'}
        translucent={true}
      />
      <LinearGradient
        colors={['#010101', '#484848']}
        style={styles.linearGradient}>
        <View
          style={[
            styles.header,
            {
              paddingTop:
                Platform.OS === 'ios' ? insets.top + 20 : insets.top + 40,
            },
          ]}>
          <TouchableOpacity
            style={{marginHorizontal: 15}}
            onPress={() => navigation.goBack()}>
            <Image source={Img.goback} style={styles.menu} />
          </TouchableOpacity>
          <View>
            <Text style={styles.leadTxt}>Property Leave Request</Text>
          </View>
        </View>
      </LinearGradient>
      <View style={styles.userDetail}>
        {/* <Image source={Img.userImage} style={styles.user} /> */}
        <Image
          source={
            viewOneData?.userDetails?.[0]?.profileImage
              ? {uri: viewOneData.userDetails[0].profileImage}
              : Img.dummyProfile
          }
          style={styles.user}
        />
      </View>
      <View>
        {viewOneData && viewOneData.userDetails && (
          <Text style={styles.Daniela}>{viewOneData.userDetails.name}</Text>
        )}

       
      </View>

      <View style={styles.subContent}>
        <View>
          <Text style={styles.emails}>
            {viewOneData?.propertyDetails?.email}
          </Text>
        </View>
      </View>
      <View style={styles.borderView} />
      <View style={{marginHorizontal: 25, marginTop: 40, marginBottom: 8}}>
        <Text style={styles.doc}>Property Details</Text>

        <Text style={styles.email}>
          ID : {viewOneData?.propertyDetails?.property_id}
        </Text>
        <Text style={styles.email}>
          Name : {viewOneData?.propertyDetails?.property_name}
        </Text>
        <Text style={styles.email}>
                 Type : {viewOneData?.propertyDetails?.availableFor}
               </Text>
       
               {viewOneData?.propertyDetails?.sharing?.map((sharingItem, index) => (
                 <View key={sharingItem._id}>
                    <Text style={styles.email}>Seater: {sharingItem.sharingType}</Text>
                 </View>
               ))}
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          width: '90%',
          alignSelf: 'center',
          marginTop: 30,
          marginBottom: 10,
        }}>
        {/* <View>
          <Text style={styles.overView}>Monthly Rent</Text>
        </View> */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginLeft: 'auto',
          }}>
          <Text style={[styles.today, {paddingHorizontal: 4}]}>
            {/* Rent - 5000/- */}
            {viewOneData?.propertyDetails?.rent}
          </Text>
        </View>
      </View>
      {/* <TouchableOpacity style={styles.touchableRow}>
        <View>
          <Text style={styles.Due}>Due Amount</Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginLeft: 'auto',
          }}>
          <Text style={[styles.Due, {paddingHorizontal: 4}]}>5000/-</Text>
        </View>
      </TouchableOpacity> */}

      <View
        style={{
          flexDirection: 'row',
          position: 'absolute',
          bottom: 40,
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
          <Text style={styles.buttonText1}>Accept</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PropertyLeaveRequest;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 98,
    height: 82,
  },
  linearGradient: {
    height: Platform.OS === 'android' ? 200 : 180,
  },
  menu: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    tintColor: Color.white,
  },
  leadTxt: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FontText.medium,
    lineHeight: 20,
    color: '#F1F1F1',
  },
  user: {
    width: 141,
    height: 141,
    resizeMode: 'cover',
    borderRadius: 90,
    borderColor: Color.white,
    borderWidth: 6,
  },
  userDetail: {
    alignSelf: 'center',
    marginTop: -70,
  },
  Daniela: {
    fontSize: 14,
    fontFamily: FontText.bold,
    fontFamily: FontText.bold,
    fontWeight: '600',
    color: Color.black,
    textAlign: 'center',
  },
  email: {
    fontSize: 14,
    fontFamily: FontText.light,
    fontWeight: '400',
    color: '#7D7D7D',
    marginTop: 5,
    paddingVertical: 2,
    lineHeight: 18,
  },
  emails: {
    fontSize: 14,
    fontFamily: FontText.light,
    color: '#7D7D7D',
    lineHeight: 18,
  },
  circleImg: {
    width: 4,
    height: 4,
    resizeMode: 'contain',
  },
  subContent: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  borderView: {
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
    marginHorizontal: 20,
    paddingTop: 25,
  },
  doc: {
    fontSize: 16,
    fontFamily: FontText.bold,
    fontWeight: '500',
    color: Color.black,
    lineHeight: 20,
  },

  iconButton: {
    marginRight: 10, // Adjust the margin as needed
  },
  iconImage: {
    width: 20, // Set the width for the image
    height: 20, // Set the height for the image
    resizeMode: 'contain', // Maintain the aspect ratio
  },
  imageContainer: {
    marginStart: 20,
  },
  images: {
    // This should only appear once in the style definition
    width: 100, // Adjust the image width as needed
    height: 100, // Adjust the image height as needed
    resizeMode: 'cover',
    borderRadius: 8, // Optional: rounded corners for the images
  },
  dottedBorderContainer: {
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 8,
    borderStyle: 'dashed', // Apply dotted border style
    padding: 5, // Optional: gives space between the border and the TextInput
  },
  overView: {
    fontFamily: FontText.bold,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
  Due: {
    fontFamily: FontText.regular,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  today: {
    fontFamily: FontText.light,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 20,
    color: Color.black,
  },
  touchableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#E6E6E6', // Set background color to #757575
    borderRadius: 8,
    marginHorizontal: 10,
    marginBottom: 15,
    borderColor: '#E0E0E0',
    borderWidth: 1,
  },
  acceptButton: {
    backgroundColor: '#FFB83A',
    padding: 0,
    borderRadius: 8,
    marginRight: 10,
    width: 144,
    height: 39,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#FFFFFF',
    padding: 0,
    borderRadius: 8,
    fontFamily: FontText.light,
    borderWidth: 1,
    borderColor: '#ffa726',
    width: 144,
    height: 39,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFB83A',
    fontFamily: FontText.medium,
    fontWeight: '400',
  },
  buttonText1: {
    color: '#FFFFFF',
    fontFamily: FontText.medium,
    fontWeight: '400',
  },
});
