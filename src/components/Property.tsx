// import React, { useEffect, useState } from 'react';
// import { Img } from '../utils/ImagePath';
// import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
// import { FontText } from '../utils/CustomFont';
// import { useNavigation } from '@react-navigation/native'; // Import navigation hook
// import { getPropertyList } from '../redux/property.slice/networks';
// import { useDispatch, useSelector } from 'react-redux';
// import { setPropertyList } from '../redux/food.slice';
// import { AppDispatch,RootState } from '../redux/store';


// interface PropertyProps {
//   title: string;
//   location: string;
//   amount: string;
// }

// const data = [
//   { id: '1', title: 'Stanza Living Hostel', location: 'Ram Nagar Noida', amount: '10,000rs Due' },
//   { id: '2', title: 'PG Paradise', location: 'Sector 62 Noida', amount: '5,500rs Due' },
//   { id: '3', title: 'Happy Stay', location: 'Raj Nagar Ghaziabad', amount: '6,000rs Due' },
// ];

// const Propertys = ({ title, location, amount }: PropertyProps) => {
//   const navigation = useNavigation(); 
//   const dispatch = useDispatch<AppDispatch>();
//   const userTemp = useSelector((state: RootState) => state.profile.userProfile);
//   const [dashboardData, setDashboardData] = useState<any>(null);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);


//     useEffect(() => {
//       const fetchPropertyList = async () => {
//         try {
//           const response = await getPropertyList();
//           if (response?.response) {

//             let tempProperty = response?.response?.map((item: any) => {
//               const words = item?.property_name?.trim().split(' ') || [];
//               const truncatedName = words.length > 2 ? `${words[0]} ${words[1]}...` : item?.property_name;

//               return {
//                 propertyID: item?._id,
//                 propertyName: truncatedName,
//               };
//             });

//             dispatch(setPropertyList(tempProperty));
//           } else {
//             setError('Invalid response structure');
//           }
//           setLoading(false);
//         } catch (err) {
//           setError('Failed to fetch lead requests');
//           setLoading(false);
//         }
//       };
//       fetchPropertyList();
//     }, []);

//   return (
//     <TouchableOpacity
//       style={styles.container}
//       onPress={() => navigation.navigate('HomeNavigator', { screen: 'UserPayments' })}
//     >
//       <View style={styles.infoSection}>
//         <Image source={Img.profile} style={styles.image} />
//         <View style={styles.textContainer}>
//           <Text style={styles.title}>{title}</Text>
//           <View style={styles.row}>
//             <Text style={styles.subtitle}>{location}</Text>
//             <View style={styles.amountContainer}>
//               <Text style={styles.amountText}>{amount}</Text>
//             </View>
//           </View>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// const Property = () => {
//   return (
//     <FlatList
//       data={data}
//       keyExtractor={(item) => item.id}
//       renderItem={({ item }) => (
//         <Propertys title={item.title} location={item.location} amount={item.amount} />
//       )}
//     />
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     backgroundColor: '#ffffff',
//     padding: 16,
//     borderRadius: 8,
//     marginVertical: 8,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//     width:'95%',
//     alignSelf:"center"
//   },
//   infoSection: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   image: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     marginRight: 12,
//   },
//   textContainer: {
//     justifyContent: 'center',
//     flex: 1,
//   },
//   title: {
//     fontFamily: FontText.regular,
//     fontSize: 12,
//     color: '#000',
//   },
//   row: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   subtitle: {
//     fontFamily: FontText.regular,
//     fontSize: 10,
//     color: '#7d7d7d',
//   },
//   amountContainer: {
//     backgroundColor: '#E3E3E3',
//     borderRadius: 8,
//     width: 90,
//     height: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   amountText: {
//     fontSize: 12,
//     fontFamily: FontText.regular,
//     color: '#DC4747',
//   },
//   item: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });

// export default Property;
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import { Img } from '../utils/ImagePath';
import { FontText } from '../utils/CustomFont';
import { useNavigation } from '@react-navigation/native';
import { getPropertyList } from '../redux/property.slice/networks';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../redux/store';
import { setPropertyList } from '../redux/food.slice';

interface PropertyProps {
  title: string;
  location: string;
  amount: string;
  propertyImg: string
}

const PropertyItem = ({ title, location, amount, propertyImg }: PropertyProps) => {
  const navigation = useNavigation();
//  console.log('PropertyItemPropertyItem', propertyImg, amount);
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => navigation.navigate('HomeNavigator', { screen: 'UserPayments' ,title: title})}
    >
      <View style={styles.infoSection}>
        <Image source={propertyImg ? {uri:  propertyImg} : Img.profile} style={styles.image} />
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.row}>
            {/* <Text style={styles.subtitle}>{location}</Text> */}
            <View style={styles.amountContainer}>
              <Text style={styles.amountText}>10,000rs</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const Property = () => {
  const [propertyList, setPropertyListLocal] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getPropertyList();
        if (response?.response) {
          console.log('response in  Property List:', JSON.stringify(response));
          const formattedData = response.response.map((item: any) => ({
            id: item._id,
            title: item.property_name || 'No Title',
            location: item.location || 'No Location',
            amount: item.amount_due ? `${item.amount_due}rs` : '0rs',
            propertyImg: item?.property_logo ? item?.property_logo : Img.profile
          }));
          console.log('Formatted Property List:', JSON.stringify(formattedData, null, 2));

          setPropertyListLocal(formattedData);
          dispatch(setPropertyList(formattedData));
          console.error('Failed to fetch properties:', setPropertyListLocal);

        }
      } catch (err) {
        console.error('Failed to fetch properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading...</Text>;
  }
  if (!loading && propertyList.length === 0) {
    return <Text style={{ textAlign: 'center', marginTop: 20, color: 'black', textAlignVertical: 'center', fontWeight: 'bold', }}>No property List.</Text>;
  }


  return (
    <FlatList
      data={propertyList}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <PropertyItem
          title={item.title}
          location={item.location}
          amount={item.amount}
          propertyImg={item?.property_logo}
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    width: '95%',
    alignSelf: "center"
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textContainer: {
    justifyContent: 'center',
    flex: 1,
  },
  title: {
    fontFamily: FontText.regular,
    fontSize: 12,
    color: '#000',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subtitle: {
    fontFamily: FontText.regular,
    fontSize: 10,
    color: '#7d7d7d',
  },
  amountContainer: {
    backgroundColor: '#E3E3E3',
    borderRadius: 8,
    width: 90,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountText: {
    fontSize: 12,
    fontFamily: FontText.regular,
    color: '#DC4747',
  },
});

export default Property;

