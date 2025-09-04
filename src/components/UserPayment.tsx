// import React from 'react';
// import { FontText } from '../utils/CustomFont';
// import { useNavigation } from '@react-navigation/native';
// import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

// const UserPayment = () => {
//   const navigation = useNavigation();

//   const data = [
//     { name: 'Daniela Chikitani', contact: '+463 634 6774', email: 'daniela@gmail.com', rent: 5000, status: 'paid' },
//     { name: 'John Doe', contact: '+463 634 6774', email: 'johndoe@gmail.com', rent: 6000, status: 'due' },
//     { name: 'Alice Smith', contact: '+463 634 6774', email: 'alice@gmail.com', rent: 7000, status: 'paid' },
//   ];

//   return (
//     <ScrollView style={styles.container}>
//       {data.map((item, index) => (
//         <TouchableOpacity
//           key={index}
//           style={styles.card}
//           onPress={() => navigation.navigate('HomeNavigator', { screen: 'Transaction' })}
//         >
//           <Text style={styles.name}>{item.name}</Text>
//           <Text style={styles.complaintIdText}>{item.contact} | {item.email}</Text>
//           <View style={styles.rentContainer}>
//             <Text style={styles.name}>Rent: {item.rent}/-</Text>
//             <Text style={[styles.statusText, item.status === 'paid' ? styles.paid : styles.due]}>
//               {item.status === 'paid' ? 'Paid' : 'Due'}
//             </Text>
//           </View>
//         </TouchableOpacity>
//       ))}
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {  paddingVertical: 16,paddingHorizontal:15 },
//   card: {
//     backgroundColor: '#fff',
//     padding: 16,
//     marginBottom: 16,
//     borderRadius: 12,
//     elevation: 4,
//   },
//   name: { fontSize: 14, fontFamily: FontText.medium },
//   rentContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
//   statusText: { fontSize: 14, fontFamily: FontText.medium },
//   paid: { color: '#388E3C' },
//   due: { color: '#D32F2F' },
//   complaintIdText: {
//     fontSize: 14,
//     fontWeight: '400',
//     color: '#555555',
//   },
// });

// export default UserPayment;

import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { FontText } from '../utils/CustomFont';
import { getUserTransactions } from '../redux/static.slice/networks';
type PropertyOption = {
  label: string;
  value: string;
};

type UserPaymentProps = {
  propertyData: PropertyOption[];
};
const UserPayment: React.FC<UserPaymentProps> = (
  { propertyData,
    dropdownName,
    propertyVal
  }: any) => {
  console.log("inside propertyOptions", dropdownName, "propertyVal", propertyVal);

  const navigation = useNavigation();
  const [paymentData, setPaymentData] = useState<Array<any>>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const fetchPayments = async () => {
      // proId: propertyData[0]?.value ?? '', // <-- Using passed prop here

      try {
        const response = await getUserTransactions({
          // proId: '67d9384e12f30d62b8f83bdc',
          proId: propertyVal ?? '', // <-- Using passed prop here

          status: 'success',
        });
        if (isMounted) {
          if (
            response.status &&
            response.response?.data &&
            response.response.data.length > 0
          ) {
            const userDetailsArray = response.response.data[0].data;
            setPaymentData(userDetailsArray);
          } else {
            console.warn('Unexpected response structure:', response);
          }
        }
      } catch (error) {
        if (isMounted) console.error('Error fetching payments:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPayments();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {paymentData.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() =>
            navigation.navigate('HomeNavigator', { screen: 'Transaction' })
          }>
          <Text style={styles.name}>
            {item?.userDetails?.name || 'No Name'}
          </Text>
          <Text style={styles.contactText}>
            {item?.userDetails.phone || 'No Contact'} |{' '}
            {item?.userDetails.email || 'No Email'}
          </Text>
          <View style={styles.rentContainer}>
            <Text style={styles.name}>Rent: ₹{item?.amount || 0}/-</Text>
            <Text
              style={[
                styles.statusText,
                item?.status === 'paid' ? styles.paid : styles.due,
              ]}>
              {item?.status === 'paid' ? 'Paid' : 'paid'}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
      <View style={{ marginBottom: 20 }}></View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 15,
    backgroundColor: '#F5F5F5',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  name: {
    fontSize: 14,
    fontFamily: FontText.medium,
  },
  contactText: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  rentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statusText: {
    fontSize: 14,
    fontFamily: FontText.medium,
  },
  paid: {
    color: '#388E3C',
  },
  due: {
    color: '#008000',
  },
});

export default UserPayment;
