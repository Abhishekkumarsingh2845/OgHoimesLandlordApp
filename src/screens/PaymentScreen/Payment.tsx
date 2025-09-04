import React from "react";
import LinearGradient from 'react-native-linear-gradient';
import { StatusBar } from 'react-native'; // Import StatusBar
import { Color } from '../../utils/colors';
import { Platform } from 'react-native';
import { FontText } from '../../utils/CustomFont'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Img } from '../../utils/ImagePath';
import Property from '../../components/Property'

import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import Header from "../../components/Header";

const Payment = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor={'transparent'}
        barStyle={'light-content'}
        translucent={true}
      />
      {/* <LinearGradient colors={['#010101', '#484848']}
        style={styles.linearGradient}>
        <View style={[styles.header, {
          paddingTop: Platform.OS === 'ios' ? insets.top + 20 : insets.top
            + 40
        }]}>
          <View style={{ marginHorizontal: 15 }}>
            <Image
              source={Img.menu}
              style={styles.menu}
            />
          </View>
          <View>
            <Image
              source={Img.splashscr}
              style={styles.splash}
            />
          </View>
          <View style={{ marginLeft: "auto" }}>
            <Image
              source={Img.bell}
              style={styles.splash}
            />
          </View>
        </View>
      </LinearGradient> */}
      <Header />
{/* 
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.textContainer}>
            <Text style={styles.cardTitle}>Admin pay</Text>
            <Text style={styles.cardSubtitle}>Total Balance</Text>
            <Text style={styles.amount}>5,000/-</Text>
            <Text style={styles.admissionText}>Homies Admission : 20</Text>
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.payNowButton}>
              <Text style={styles.payNowText}>Pay Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View> */}
      {/* <View>
        <View style={styles.newCard}>
          <View style={styles.newCardRow}>
            <Image
              source={Img.earning}
              style={styles.iconImage}
            />
            <View style={styles.newCardTextContainer}>
              <Text style={styles.newCardTitle}>Total Due Amount</Text>
              <Text style={styles.newCardSubtitle}>5,000/-</Text>
            </View>
          </View>
        </View>
      </View> */}
      <Text style={styles.leadTxt}>Property Listing</Text>
      <Property />
    </View>


  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  leadTxt: {
    fontFamily: FontText.medium,
    fontSize: 16,
    fontWeight: "500",
    padding: 16,
 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linearGradient: {
    height: 117, // Increased to allow more space for the header
  },
  menu: {
    width: 24,
    height: 24,
    resizeMode: "contain"
  },
  splashLogo: {
    width: 80,  // Adjusted for the logo's size
    height: 40,
    resizeMode: "contain"
  },
  bellIcon: {
    width: 24,  // Adjusted size
    height: 24,
    resizeMode: "contain"
  },
  card: {
    backgroundColor: "#353535",
    borderRadius: 12,
    paddingHorizontal: 20,
    marginBottom: 16,
    justifyContent: 'center',  // Centers the card vertically
    alignItems: 'center',
    marginTop: 20,
    width: '90%',
    alignSelf: 'center',  // This will center the card horizontally

  },
  cardTitle: {
    color: "#fff",
    fontFamily: FontText.bold,
    fontSize: 16,

    fontWeight: "bold",
  },
  cardSubtitle: {
    fontFamily: FontText.regular,
    color: Color.white,
    fontSize: 12,
    marginVertical: 2,
  },
  amount: {
    fontFamily: FontText.medium,
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
    marginVertical: 1,
  },
  splash: {
    width: 75.77,
    height: 24.37,
    resizeMode: "contain"
  },
  admissionText: {
    fontFamily: FontText.regular,
    color: "#fff",
    fontSize: 12,
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start", // Align items to the top if needed
    marginVertical: 8,
  },
  textContainer: {
    flex: 1, // Ensure this takes up remaining space
  },
  buttonContainer: {
    alignSelf: 'center',  // This will center the card horizontally
    justifyContent: 'center',  // Centers the card vertically
  },
  payNowButton: {
    backgroundColor: "#257500",
    paddingHorizontal: 20,
    paddingVertical: 7,
    borderRadius: 15,
    alignItems: "center",
    // marginTop: 8
  },
  payNowText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
    fontFamily: FontText.regular
  },
  newCard: {
    backgroundColor: "#E7F9E2",
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 0,
    width: '90%', alignSelf: 'center',
    justifyContent: 'center',  // Centers the card vertically

  },

  newCardRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    justifyContent: 'center',  // Centers the card verticall

  },
  iconImage: {
    width: 42,
    height: 42,
    resizeMode: "contain",
    marginRight: 16,
  },
  newCardTextContainer: {

  },
  newCardTitle: {
    fontFamily: FontText.bold,
    fontSize: 16,
    fontWeight: 'heavy',
    color: "#101010",
    lineHeight: 22,
    textAlign: "center"
  },
  newCardSubtitle: {
    fontFamily: FontText.bold,
    fontSize: 16,
    fontWeight: 'heavy',
    color: "#101010",
  },

});

export default Payment;
