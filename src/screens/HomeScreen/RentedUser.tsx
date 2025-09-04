import { FlatList, Image, Platform, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { Color } from '../../utils/colors';
import { Img } from '../../utils/ImagePath'; // Ensure your images are in this file
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontText } from '../../utils/CustomFont';
import { useNavigation, useRoute } from '@react-navigation/native';
import MonthCard from '../../components/MonthCard';
import { ScrollView } from 'react-native-gesture-handler';


const RentedUser  = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
const route = useRoute();
const data = route.params?.data;


 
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
            <Text style={styles.leadTxt}>Property Rented by User</Text>
          </View>
        </View>
      </LinearGradient>
   
        <View style={styles.userDetail}>
          {/* <Image source={Img.userImage} style={styles.user} /> */}
          <Image
                    source={
                      data?.userDetails?.[0]?.profileImage
                        ? {uri: data.userDetails[0].profileImage}
                        : Img.dummyProfile
                    }
                    style={styles.user}
                  />
        </View>
        <View>
          <Text style={styles.Daniela}>{data?.userDetails.name || 'Unknown User'}</Text>
          {/* <Text style={styles.Daniela}>Due Amountttt : 450/-</Text> */}
        </View>
        <View style={styles.subContent}>
          <View>
            <Text style={styles.email}>{data?.userDetails?.email}{data?.userDetails?.Phone}</Text>
          </View>
        </View>
        <View style={styles.borderView} />

        <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{marginHorizontal: 25, marginTop: 40, marginBottom: 8}}>
          <Text style={styles.doc}>Warden Detail</Text>
          <Text style={styles.email}>Name - Rohan</Text>
          <Text style={styles.email}>Phone No - 8876543256</Text>
          <Text style={styles.docs}>Property Details </Text>
          <Text style={styles.email}>ID : {data?.propertyDetails?.property_id}</Text>
          <Text style={styles.email}>Name : {data?.propertyDetails?.property_name}</Text>
          <Text style={styles.email}>Type : {data?.propertyDetails?.type}</Text>
          <Text style={styles.email}>Seater :{data?.propertyDetails?.Seater}</Text>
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
          <View>
            <Text style={styles.doc}>Monthly Rent</Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginLeft: 'auto',
            }}>
            {/* <Text style={[styles.today, {paddingHorizontal: 4}]}>
              Rent - 5000/-
            </Text> */}
          </View>
        </View>
        <MonthCard />
      </ScrollView>
    </View>
  );
};

export default RentedUser ;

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
    marginTop:-70
  },
  Daniela: {
    fontSize: 14,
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
    paddingVertical:2,
    lineHeight: 18,
  },
  emails: {
    fontSize: 14,
    fontFamily: FontText.light,
    fontWeight: '400',
    marginTop:4,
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
    marginBottom:3,
    lineHeight: 20,
  },
  docs: {
    fontSize: 16,
    marginBottom:3,

    fontFamily: FontText.medium,
    fontWeight: '500',
    color: Color.black,
    marginTop:8,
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
    images: { // This should only appear once in the style definition
    width: 100,   // Adjust the image width as needed
    height: 100,  // Adjust the image height as needed
    resizeMode: 'cover',
    borderRadius: 8,  // Optional: rounded corners for the images
    },
    dottedBorderContainer: {
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 8,
    borderStyle: 'dashed', // Apply dotted border style
    padding: 5, // Optional: gives space between the border and the TextInput
    },
    overView: {
        fontFamily: FontText.medium,
        fontSize: 14,
        fontWeight: "500",
        lineHeight: 20,

    },
    today: {
        fontFamily: FontText.light,
        fontSize: 14,
        fontWeight: "400",
        lineHeight: 20,
        color: Color.black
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
        backgroundColor: '#ffa726', 
        padding: 0, 
        borderRadius: 8, 
        marginRight: 10,
        width: 148, 
        height: 35, 
        justifyContent: 'center', 
        alignItems: 'center',
      },
      rejectButton: { 
        backgroundColor: '#FFFFFF', 
        padding: 0, 
        borderRadius: 8, 
        fontFamily:FontText.light,
        borderWidth: 1,  
        borderColor: '#ffa726', 
        width: 148, 
        height: 35, 
        justifyContent: 'center', 
        alignItems: 'center',
      },
      buttonText: { color: '#FFB83A',fontFamily:FontText.medium, fontWeight: '400', },
      buttonText1: { color: '#FFFFFF',fontFamily:FontText.medium, fontWeight: '400',},
});

