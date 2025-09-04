import { FlatList, Image, Platform, RefreshControl, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Color } from '../../../utils/colors';
import LinearGradient from 'react-native-linear-gradient';
import { Img } from '../../../utils/ImagePath';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { FontText } from '../../../utils/CustomFont';
import FindProperty from '../../../components/FindProperty';
import PrimaryBtn from '../../../components/PrimaryBtn';
import { useDispatch, useSelector } from 'react-redux';
import { landlordProperty, propertySubLanlord, subLandlord } from '../../../redux/CreateProperty.slice';
import { AppDispatch, RootState } from '../../../redux/store';
import { deviceHeight, renderLoader } from '../../../utils/utli';

const ManageProperty = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const type = useSelector((state: RootState) => state.user.type);
    const userId = useSelector((state: RootState) => state.user.userId);
    // console.log("useiddd", JSON.stringify(userId));

    const dispatch = useDispatch<AppDispatch>();
    const propData = useSelector(
        (state: RootState) => state.CreateProperty.propertyData
    );
    const [searchTerm, setSearchTerm] = React.useState('');
    const [isSearching, setIsSearching] = React.useState(false);
    const [propertyListData, setPropListData] = useState([])
    const [loading, setLoading] = React.useState<boolean>(false);

    // Add new states for pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const isFocus = useIsFocused()

    const handleNavigation = () => {
        navigation.navigate('PropertyNavigator', {
            screen: 'Createproperty',
            params: { type: 'new' } 
        });
    }

    React.useEffect(() => {

        if (isFocus) {
            hdPropertyData();
        }
    }, [isFocus, currentPage]);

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
                    search: searchTerm,
                    page: page,
                })).unwrap();
            } else {
                response = await dispatch(subLandlord({
                    subLandLordId: userId,
                    search: searchTerm,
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


    const handleSearchChange = () => {
        if (searchTerm.trim() === '') {
            setCurrentPage(1);
            hdPropertyData(true);
            setIsSearching(false);
        } else {
            setCurrentPage(1);
            hdPropertyData(true);
            setIsSearching(true);
        }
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


    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={'transparent'}
                barStyle={'light-content'}
                translucent={true}
            />
            <LinearGradient colors={['#010101', '#484848']}
                style={styles.linearGradient}>
                <View style={[styles.header, {
                    paddingTop: Platform.OS === 'ios' ? insets.top + 10 : insets.top + 10
                }]}>
                    <TouchableOpacity style={{ marginHorizontal: 15 }}
                        onPress={() => navigation.navigate('HomeTabNavigator', { screen: 'Home' })}
                    >
                        <Image
                            source={Img.goback}
                            style={styles.menu}
                        />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.leadTxt}>Manage Property</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: "auto", flexDirection: "row", alignItems: "center" }}
                        onPress={() => navigation.navigate('HomeNavigator', {
                            screen: 'Notification',
                        })}
                    >

                        <Image
                            source={Img.bell}
                            style={[styles.setting, { marginHorizontal: 10 }]}
                        />
                    </TouchableOpacity>
                </View>
            </LinearGradient>
            <View style={{ marginTop: 25 }}>
                <TextInput
                    style={styles.input}
                    placeholder='Find Property'
                    value={searchTerm}
                    onChangeText={(txt) => {
                        setSearchTerm(txt);
                        if (txt.trim() === '') {
                            handleSearchChange();
                        }
                    }}
                    onSubmitEditing={handleSearchChange}
                />
                {searchTerm.length > 1 && (
                    <TouchableOpacity style={styles.search} onPress={handleSearchChange}>
                        <Image
                            source={Img.search}
                            style={{ width: 24, height: 24, resizeMode: "contain" }}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {loading ? renderLoader() :
                <FlatList
                    contentContainerStyle={{ marginHorizontal: 20, marginTop: 20 }}
                    showsVerticalScrollIndicator={false}
                    data={propertyListData || []}
                    renderItem={({ item }) => {
                        return <FindProperty item={item} refetchProperties={hdPropertyData} />
                    }}
                    keyExtractor={(item) => item._id}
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
            }


            {type === 'LandLord' && <View>
                <PrimaryBtn
                    txt={'+ Create Property'}
                    // destination={{ screen: 'PropertyNavigator', params: { screen: 'Createproperty' } }}
                    clr={Color.white}
                    bgcolor={Color.primary}
                    mgnBtm={30}
                    onPress={handleNavigation}
                />
            </View>}
        </View>
    )
}

export default ManageProperty

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
    },
    linearGradient: {
        // flex: 1,
        height: Platform.OS === 'android' ? 100 : 110
    },
    menu: {
        width: 24,
        height: 24,
        resizeMode: "contain",
        tintColor: Color.white
    },
    leadTxt: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: '#F1F1F1'
    },
    setting: {
        width: 20,
        height: 20,
        resizeMode: "contain"
    },
    img: {
        width: 53,
        height: 56,
        resizeMode: "contain"
    },
    input: {
        width: '90%',
        paddingVertical: 20,
        alignSelf: "center",
        backgroundColor: Color.white,
        borderRadius: 12,
        fontSize: 14,
        fontFamily: FontText.light,
        fontWeight: '400',
        letterSpacing: 0.2,
        paddingLeft: 20
    },
    absView: {
        position: "absolute",
        left: 30,
        top: 18
    },
    filtView: {
        position: "absolute",
        right: 30,
        top: 18
    },
    search: {
        position: 'absolute',
        right: 40,
        top: 20
    }
})