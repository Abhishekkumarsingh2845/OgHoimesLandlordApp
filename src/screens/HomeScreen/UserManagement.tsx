import {
  FlatList,
  Image,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { Color } from '../../utils/colors';
import { Img } from '../../utils/ImagePath';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontText } from '../../utils/CustomFont';
import { useNavigation } from '@react-navigation/native';
import PrimaryBtn from '../../components/PrimaryBtn';
import HomeNavigator from '../../navigations/HomeNavigator';
import { getPropertyList } from '../../redux/property.slice/networks';
import { BOTTOM_PADDING_SPACE } from '../../utils/DimensionApi';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store';
import { landlordProperty, subLandlord } from '../../redux/CreateProperty.slice';
import { deviceHeight } from '../../utils/utli';

const UserManagement = () => {
  const insets = useSafeAreaInsets();
  const [leadRequests, setLeadRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState(''); // Track search query
  const [filteredData, setFilteredData] = useState([]); // Filtered data based on search
  const type = useSelector((state: RootState) => state.user.type);
  const userId = useSelector((state: RootState) => state.user.userId);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [propertyListData, setPropListData] = useState([])
  const dispatch = useDispatch<AppDispatch>();
  console.log("inside 9821168498",JSON.stringify(propertyListData));
  

  useEffect(() => {
    // const fetchPropertyList = async () => {
    //   try {
    //     const response = await getPropertyList(searchQuery);
    //     console.log('API Response:', response); // Log the full response
    //     if (response?.response) {
    //       setLeadRequests(response.response);
    //       console.log('getProperty', response.response);
    //     } else {
    //       setError('Invalid response structure');
    //     }
    //     setLoading(false);
    //   } catch (err) {
    //     setError('Failed to fetch lead requests');
    //     setLoading(false);
    //   }
    // };

    hdPropertyData();
  }, [searchQuery]);

  const handleLoadMore = () => {
    if (!isLoadingMore && currentPage < totalPages) {
      setIsLoadingMore(true);
      setCurrentPage(prev => prev + 1);
    }
  };

  // Pull to refresh handler
  const handleRefresh = () => {
    setRefreshing(true);
    setCurrentPage(1);
    hdPropertyData(true);
  };

  const hdPropertyData = async (reset = false) => {
    try {
      const page = reset ? 1 : currentPage;

      // Only show main loader if it's the first page or a reset
      if (page === 1) {
        setLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      let response;

      // Conditionally dispatch based on type
      if (type === "LandLord") {
        response = await dispatch(landlordProperty({
          search: searchQuery,
          page: page,
        })).unwrap();
      } else {
        response = await dispatch(subLandlord({
          subLandLordId: userId,
          search: searchQuery,
          page: page,
        })).unwrap();
      }
      const metadata = response?.response?.data[0]?.metadata[0];
      const newData = response?.response?.data[0]?.data || [];
      const itemsPerPage = 10;
      const calculatedTotalPages = Math.ceil(metadata?.total / itemsPerPage);
      setTotalPages(calculatedTotalPages || 1);
      if (page === 1) {
        setPropListData(newData);
      } else {
        setPropListData(prev => [...prev, ...newData]);
      }
    } catch (error) {
      console.error("Error fetching property data:", error);
    } finally {
      setLoading(false);
      setIsLoadingMore(false);
      setRefreshing(false);
    }
  }

  const handleNavigation = () => {
    navigation.navigate('AddUserScreen');
  };

  const renderEmptyComp = () => {
    return (
      <View style={{ alignSelf: "center", justifyContent: "center", marginTop: deviceHeight * 0.3 }}>
        <Text style={{
          fontSize: 14,
          fontFamily: FontText.light,
          fontWeight: '400', textAlign: "center"
        }}>No Property found!</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const propertyId = item?._id; // Extract propertyId
    const setProfileImg = item?.property_logo;
    console.log('image check1', setProfileImg);
    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() =>
          navigation.navigate('HomeNavigator', {
            screen: 'PropertyUser',
            params: {
              isFromUserManagement: true,
              propertyId: item?._id,
              ownerName: item?.owner_name,
              ownerEmail: item?.owner_email,
              ownerPhone: item?.owner_phone,
              profileImg: setProfileImg

            },
          })
        }>
        <View style={{ flexDirection: 'row', paddingHorizontal: 15 }}>
          <View style={styles.imgContainer}>
            <Image
              source={
                setProfileImg
                  ? { uri: setProfileImg }
                  : Img.newProfile
              }
              style={styles.img} />

          </View>
          <View style={styles.textContainer}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{item?.owner_name}</Text>
              {/* <Image source={Img.dot} style={styles.image} /> */}
            </View>

            {/* First Row - Phone and Type */}
            <View style={styles.row}>
              <View style={[styles.rowItem, { width: '45%' }]}>
                <Image
                  source={Img.type}
                  style={[styles.callImg, { marginRight: 5 }]}
                />

                <Text style={styles.phone}>{item?.property_name}</Text>
              </View>
              <View style={[styles.rowItem, { width: '52%' }]}>
                <Image
                  source={Img.location}
                  style={[styles.location, { marginRight: 5 }]}
                />
                <Text style={styles.phone}>{item?.address}</Text>
              </View>
            </View>
            {/* Second Row - Phone and Location */}
            <View style={styles.row}>
              <View style={styles.rowItem}>
                <Image
                  source={Img.call}
                  style={[
                    styles.callImg,
                    { tintColor: Color.black, marginRight: 5 },
                  ]}
                />
                <Text style={styles.phone}>{item?.owner_phone}</Text>
              </View>
              {/* <View style={styles.rowItem}>
                <Image
                  source={Img.location}
                  style={[styles.location, {marginRight: 5}]}
                />
                <Text style={styles.phone}>{item?.address}</Text>
              </View> */}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const navigation = useNavigation();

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
            style={{ marginHorizontal: 15 }}
            onPress={() =>
              navigation.navigate('HomeTabNavigator', { screen: 'Home' })
            }>
            <Image source={Img.goback} style={styles.menu} />
          </TouchableOpacity>
          <View>
            <Text style={styles.leadTxt}>User Management</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={{ marginTop: 25 }}>
        <TextInput
          style={styles.input}
          placeholder="Find Hostel"
          value={searchQuery}
          onChangeText={text => setSearchQuery(text)}
        />
        <View style={styles.absView}>
          <Image
            source={Img.search}
            style={{ width: 24, height: 24, resizeMode: 'contain' }}
          />
        </View>
        <View style={styles.filtView}>
          <Image
            source={Img.filter}
            style={{ width: 24, height: 24, resizeMode: 'contain' }}
          />
        </View>
      </View>

      <FlatList
        contentContainerStyle={{
          marginHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
        style={{ marginTop: 10 }}
        data={propertyListData}
        renderItem={renderItem}
        keyExtractor={item => item._id?.toString()}
        ItemSeparatorComponent={() => <View style={{ paddingVertical: 13 }} />}
        ListFooterComponent={() => <View style={{ marginBottom: 50 }} />}
        ListEmptyComponent={renderEmptyComp}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Color.primary]}
          />
        }
      />

      <View
        style={{
          marginBottom: BOTTOM_PADDING_SPACE,
          width: '100%',
          alignItems: 'center',
        }}>
        <PrimaryBtn
          txt="Add Users"
          // destination="AddUserScreen"
          clr={Color.white}
          bgcolor={Color.primary}
          onPress={() => handleNavigation()}
        />
      </View>
    </View>
  );
};

export default UserManagement;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linearGradient: {
    height: Platform.OS === 'android' ? 105 : 110,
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
  img: {
    width: 61,
    height: 63,
    resizeMode: 'cover',
  },
  itemContainer: {
    width: '100%',
    alignSelf: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBEB',
    borderRadius: 12,
    backgroundColor: Color.white,
    paddingVertical: 20,
    boxShadow: '-1px 4px 4px rgba(0, 0, 0, 0.25)',
  },
  nameRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FontText.medium,
    lineHeight: 18,
    color: Color.black,
  },
  image: {
    width: 16,
    height: 15,
    resizeMode: 'contain',
    tintColor: '#101010',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 2,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%', // Take half of the available width
  },
  callImg: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  emailImg: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  phone: {
    fontSize: 10,
    fontWeight: '400',
    fontFamily: FontText.light,
    lineHeight: 12,
    color: '#000',
    // marginLeft: 5
  },
  location: {
    width: 15,
    height: 15,
    resizeMode: 'contain',
    tintColor: Color.black,
  },
  imgContainer: {
    width: 53,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    paddingLeft: 15,
    justifyContent: 'space-between',
  },
  input: {
    width: '90%',
    paddingVertical: 20,
    alignSelf: 'center',
    backgroundColor: Color.white,
    borderRadius: 12,
    fontSize: 14,
    fontFamily: FontText.regular,
    fontWeight: '400',
    letterSpacing: 0.2,
    paddingLeft: 40,
  },
  absView: {
    position: 'absolute',
    left: 30,
    top: 18,
  },
  filtView: {
    position: 'absolute',
    right: 30,
    top: 18,
  },
});
