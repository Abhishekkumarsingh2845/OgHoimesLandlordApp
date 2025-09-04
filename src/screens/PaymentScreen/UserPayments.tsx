import React, { useEffect, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Img } from '../../utils/ImagePath';
import { FontText } from '../../utils/CustomFont';
import { Color } from '../../utils/colors';
import Requestcard from '../../components/RequestCard';
import ListingCard from '../../components/ListingCard';
import UserPayment from '../../components/UserPayment';
import CashCard from '../../components/CashCard';
import { Dropdown } from 'react-native-element-dropdown';
import CustomDropdown from '../../components/CustomDropDown';
import { getDashBoardDetailsLandLord } from '../../redux/profile.slice/networks';
import { RootState } from '../../redux/store'; // or wherever your store type is defined
import { useSelector } from 'react-redux';
import CustomDropdowns from '../../components/CustomDropdowns';
import { getLandlordProperty } from '../../redux/CreateProperty.slice/network';

interface CustomCheckboxProps {
  isChecked: boolean;
  onToggle: () => void;
  label: string;
}

const CustomCheckbox = ({ isChecked, onToggle, label }: CustomCheckboxProps) => {
  return (
    <TouchableOpacity style={styles.checkboxContainerr} onPress={onToggle}>
      <View style={[styles.checkbox, isChecked && styles.checked]}>
        {isChecked && (
          <Image source={Img.check} style={{ width: 12, height: 12 }} />
        )}
      </View>
      <Text style={styles.checkboxText}>{label}</Text>
    </TouchableOpacity>
  );
};

// Define your tabs
const UserPayments = ({ route }: any) => {
  console.log("inside UserPayments", route?.params);

  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  // State to track the selected tab
  const [selectedTab, setSelectedTab] = useState('Complaints'); // Default to 'Complaints'

  // Function to handle tab change
  const handleTabChange = (tab: string) => {
    setSelectedTab(tab);
  };
  const [value, setValue] = useState(null);
  const [isFocus, setIsFocus] = useState(false);

  const renderLabel = () => {
    if (value || isFocus) {
      return (
        <Text style={[styles.label, isFocus && { color: 'blue' }]}>
          Dropdown label
        </Text>
      );
    }
    return null;
  };
  const truncateText = (text, limit = 30) => {
    if (text?.length > limit) {
      return text.substring(0, limit) + '...';
    }
    return text;
  };
  const handleMenuOption = (option: string) => {
    setSelectedOption(option);

    setShowOptions(false);
    // switch (option) {
    //   case 'Delete':
    //     setIsModalVisible(!isModalVisible);
    //     break;
    //   case 'Edit':
    //     navigation.navigate('PropertyNavigator', { screen: 'EditProperty' });
    //     break;
    //   case 'Property Full':
    //     navigation.navigate('PropertyNavigator', { screen: 'PropertyDetail' });
    //     break;
    //   default:
    //     break;
    // }
  };
  const [loading, setLoading] = useState<boolean>(false);
  const [dashboardData, setDashboardData] = useState<any>([]);

  const { selectedProperty, propertyListing } = useSelector(
    (state: RootState) => state.foodSlice,
  );
  const propertyData = propertyListing.map(property => ({
    label: property.propertyName,
    value: property.propertyID,
  }));
  useEffect(() => {
    if (propertyData.length > 0 && value === null) {
      setValue(propertyData[0].value);
    }
  }, [propertyData]);

  useEffect(() => {
    if (value) {
      fetchDashboardDetails(value);
    }
  }, [value]);

  const fetchDashboardDetails = async (selectedPropertyId: string) => {
    setLoading(true);
    try {
      const response = await getDashBoardDetailsLandLord(
        undefined,
        selectedPropertyId,
      );

      if (response?.status && response?.response?.data) {
        const formattedData = Object.keys(response.response.data).map(key => ({
          id: key,
          number: response.response.data[key],
          desc: key.replace(/([A-Z])/g, ' $1').trim(),
        }));
        setDashboardData(formattedData);
      } else {
        console.error('Error fetching dashboard data:', response?.message);
      }
    } catch (error) {
      console.error('API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const [propertyVal, setPropertyVal] = useState(null);
  const [propertyOptions, setPropertyOptions] = useState<any[]>([]);
  const [dropdownPage, setDropdownPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [dropdownName, setDropdownName] = useState<string>('');

  const fetchPaginatedProperties = async (page = 1) => {
    if (!hasMore && page !== 1) return;

    setDropdownLoading(true);
    try {
      const response = await getLandlordProperty({ page });
      const newItems = response?.response?.data[0]?.data || [];
      // console.log("inside newItems[0]", JSON.stringify(newItems));
      setHasMore(newItems.length === 10);
      setDropdownPage(page);

      setPropertyOptions(prev => page === 1 ? newItems : [...prev, ...newItems]);
      // console.log("inside newItems[0]", JSON.stringify(newItems));

      // Set initial value if not set yet
      if (!propertyVal && newItems.length > 0) {
        setPropertyVal(newItems?._id);
        fetchDashboardDetails(newItems?._id);
      }
    } catch (e) {
      console.log("Dropdown property fetch error", e);
    } finally {
      setDropdownLoading(false);
    }
  };

  useEffect(() => {
    if (isFocus && propertyOptions.length === 0) {
      fetchPaginatedProperties(1);
    }
  }, [isFocus])

  return (
    <View style={styles.container} >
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
              navigation.navigate('HomeTabNavigator', { screen: 'payment' })
            }>
            <Image source={Img.goback} style={styles.menu} />
          </TouchableOpacity>
          <View>
            <Text style={styles.leadTxts}>Payment</Text>
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.textView}>
            <View>
              {/* <Text>Select Hostel Name</Text> */}

              {/* <CustomDropdowns
                data={propertyData}
                value={value}
                onChange={setValue}
                placeholder="Select Property"
              /> */}

              {/* <Dropdown
                style={[styles.dropdown, isFocus && { borderColor: '#fff' }]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                iconStyle={styles.iconStyle}
                data={propertyOptions.map(p => ({
                  label: p?.property_name,
                  value: p?._id
                }))}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder={propertyVal ? propertyVal : "Select Property"}
                value={propertyVal}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => {
                  // console.log("inside onchange", JSON.stringify(item));
                  setDropdownName(item?.label)
                  setPropertyVal(item.value);
                  fetchDashboardDetails(item.value);
                  setIsFocus(false);
                }}
                itemTextStyle={{
                  fontSize: 12,
                  fontWeight: FontText.light,
                  color: Color.black
                }}
                flatListProps={{
                  onEndReached: () => {
                    if (!dropdownLoading && hasMore) {
                      fetchPaginatedProperties(dropdownPage + 1);
                    }
                  },
                  onEndReachedThreshold: 0.5,
                  ListFooterComponent: dropdownLoading ? (
                    <ActivityIndicator size="small" color={Color.primary} />
                  ) : null,
                }}
              /> */}

            </View>
            {/* <Text style={styles.leadTxt}>Stanza Living Hostel 5 Seater</Text> */}
            {/* <Text style={styles.leadTxt}>Amount Due- 5000rs</Text> */}
          </View>
          <View style={styles.iconView}>
            <View
              style={{
                marginLeft: 'auto',
                marginRight: 8,
                position: 'relative',
              }}>
              <TouchableOpacity
                style={{ marginLeft: 'auto' }}
                onPress={() => {
                  setShowOptions(!showOptions);
                }}>
                <Image source={Img.setting} style={styles.icon} />{' '}
              </TouchableOpacity>

              {showOptions && (
                <View style={styles.optionsMenu}>
                  <View style={styles.checkboxContainer}>
                    <CustomCheckbox
                      isChecked={selectedOption === 'Paid'}
                      onToggle={() => handleMenuOption('Paid')}
                      label="Paid"
                    />
                    <CustomCheckbox
                      isChecked={selectedOption === 'Due'}
                      onToggle={() => handleMenuOption('Due')}
                      label="Due"
                    />
                  </View>
                </View>
              )}
            </View>
            {/* <Image source={Img.setting} style={styles.icon} /> */}
          </View>
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTabChange('Complaints')} // Change tab to 'Complaints'
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === 'Complaints' && { color: '#FFB83A' },
              ]}>
              User Payment
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTabChange('ResolvedComplaints')} // Change tab to 'ResolvedComplaints'
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === 'ResolvedComplaints' && { color: '#FFB83A' }, // Change color to yellow when selected
              ]}>
              Cash
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
      {/* <View style={styles.card}> */}
      {selectedTab === 'Complaints'
        ? <UserPayment
          propertyData={propertyData}
          dropdownName={dropdownName}
          propertyVal={propertyVal} />
        : <CashCard
          propertyData={propertyData}
          propertyVal={propertyVal}
          dropdownName={dropdownName} />}

      {/* {selectedTab === 'Complaints' ? <UserPayment /> : <CashCard />} */}

    </View >
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D9D9D9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linearGradient: {
    height: Platform.OS === 'android' ? 280 : 250, // Adjust the height to fit header and tabs
    justifyContent: 'space-between', // Ensure elements are spaced correctly within the gradient
    paddingBottom: 30, // Add padding to ensure tabs have space
  },
  dropdowns: {
    height: 50,
    backgroundColor: '#FFFFFF',
    borderColor: '#E6E6E6',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  fullnm: {
    marginVertical: 4,
    marginHorizontal: 15,
    marginTop: 2,
  },
  dropdown: {
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: '#F0F0F0',
  },

  menu: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    tintColor: Color.white,
  },
  leadTxts: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FontText.medium,
    lineHeight: 20,
    color: '#F1F1F1',
  },
  leadTxt: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FontText.medium,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the tabs horizontally
    paddingVertical: 10,
    backgroundColor: 'transparent', // Ensure background is transparent for gradient effect
  },
  tab: {
    paddingVertical: 10,
    marginHorizontal: 30,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: FontText.medium,
    color: '#F1F1F1', // Default color for unselected tab
  },
  requestCard: {
    borderTopLeftRadius: 12, // Top-left rounded corners
    borderTopRightRadius: 12, // Top-right rounded corners
    overflow: 'hidden', // Ensure content doesn't overflow the rounded corners
    marginTop: 15, // Optional: Add margin to give space between tabs and card
  },
  row: {
    flexDirection: 'row', // Align items horizontally
    alignItems: 'center', // Align text and icon vertically centered
    justifyContent: 'space-between', // Add space between text and icon
    marginTop: 20, // Adjust the margin for spacing
    marginHorizontal: 15,

  },
  textView: {
    flex: 1, // Allow text to take up available space
  },
  iconView: {
    justifyContent: 'center', // Center the icon vertically
    alignItems: 'center', // Center the icon horizontally
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  // Updated card styles with margin -30
  cardContainer: {
    marginTop: -30,
  },
  card: {
    backgroundColor: '#D9D9D9',
    borderTopLeftRadius: 12, // Rounded top-left corner
    borderTopRightRadius: 12, // Rounded top-right corner
    padding: 15,
    marginTop: -30,
  },
  cardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  optionsMenu: {
    zIndex: 1,
    position: 'absolute',
    left: -100,
    top: 15,
    backgroundColor: Color.white,
    borderRadius: 10,
    paddingHorizontal: 20,
    // padding: 20,
    width: 130,
    elevation: 2,
  },
  checkboxContainer: {
    marginVertical: 10,
  },
  checkboxContainerr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: Color.btnclr,
  },
  innerCheckbox: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: Color.white,
  },
  checkboxText: {
    fontSize: 14,
    marginLeft: 10,
    fontFamily: FontText.light,
    color: Color.clr73,
    letterSpacing: 0.1,
    fontWeight: '500',
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#7D7D7D',
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
});

export default UserPayments;
