import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    Platform,
    Alert,
    Share,
} from 'react-native';
import React, { useEffect, useRef, useState, } from 'react';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Wifi from 'react-native-vector-icons/FontAwesome5';
import Pool from 'react-native-vector-icons/MaterialIcons';
import PropertyInfoCard from '../../../components/PropertyInfoCard';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Amenity from '../../../components/Amenity';
import { Color } from '../../../utils/colors';
import { Img } from '../../../utils/ImagePath';
import Sharing from '../../../components/Sharing';
import NearLocationProperty from '../../../components/NearLocationProperty';
import PermonthRent from '../../../components/PermonthRent';
import { FontText } from '../../../utils/CustomFont';
import PrimaryBtn from '../../../components/PrimaryBtn';
import { deviceHeight, GeneratePostDeepLink } from '../../../utils/utli';
import RentedCard from '../../../components/RentedCard';
import SubCard from '../../../components/SubCard';
import { useDispatch, useSelector } from 'react-redux';
import { getNearByProperty, likeProperty, propertyDetails, propertySubLanlord } from '../../../redux/CreateProperty.slice';
import { AppDispatch, RootState } from '../../../redux/store';
import Toast from 'react-native-toast-message';
import VideoView from '../../../components/VideoView';
import Video, { VideoRef } from 'react-native-video';
import Geolocation from '@react-native-community/geolocation';
import { check, request, PERMISSIONS, PermissionStatus } from 'react-native-permissions';
import Icon from 'react-native-vector-icons/FontAwesome';
import appsFlyer from 'react-native-appsflyer';

const PropertyDetail: React.FC<PropertyDetailProps> = () => {

    const route = useRoute();
    const type = useSelector((state: RootState) => state.user.type);
    const videoRef = useRef<VideoRef>(null);
    const [lat, setLat] = useState(null);
    const [long, setLong] = useState(null);
    const [liked, setIsliked] = useState<boolean>(false);
    const userTemp = useSelector((state: RootState) => state.profile.userProfile);
    const navigation = useNavigation();
    const [PropertyData, setPropertyData] = useState();
    const isFocus = useIsFocused();

    const getSubLandLord = useSelector(
        (state: RootState) => state.user.subLandLord
    );

    const [sublanlord, setSublanlord] = useState([]);


    const insets = useSafeAreaInsets();
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        viewPropdetails();
    }, [liked])

    const viewPropdetails = async () => {
        const response = await dispatch(propertyDetails({
            propertyId: propertyDetail?._id,
        })).unwrap();
        setIsliked(response?.response?.data?.isLiked)
        setPropertyData(response?.response?.data?.property[0])
    }
    const { propertyDetail } = route.params || PropertyData;

    const videoUrl = propertyDetail?.property_videos?.[0] ?? '';
    // console.log("propertyDetail", propertyDetail);


    const landlordLikeProperty = async () => {
        const response = await dispatch(likeProperty(
            {
                propertyId: propertyDetail?._id,
                likedBy: userTemp?.data?._id
            }

        )).unwrap();
        if (response?.status === 200) {
            Toast.show({
                type: 'success',
                text1: response?.response?.message
            })
            setIsliked(response?.response?.data)
        }

    }
    const handlePress = () => {
        // navigation.navigate('PropertyNavigator', { screen: 'AddSubLandLord' });
        navigation.navigate('PropertyNavigator', {
            screen: 'AddSubLandLord',
            params: {
                propertyId: route?.params?.propertyDetail?._id,
            }
        });

    }

    React.useEffect(() => {
        if (isFocus) {
            // console.log("inside getpropertySublanlord");
            requestLocationPermission();
            // getpropertySublanlord();
        }
    }, [isFocus]);



    React.useEffect(() => {
        if (isFocus)
            getpropertySublanlord();

    }, [isFocus]);

    const requestLocationPermission = async () => {
        try {
            // For Android - ACCESS_FINE_LOCATION
            const permissionStatus = await check(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);

            // For iOS - LOCATION_WHEN_IN_USE
            // const permissionStatus = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

            if (permissionStatus === 'granted') {
                // Permission already granted, get location
                getCurrentPosition();
            } else {
                // Request permission
                const result = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);

                // For iOS
                // const result = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

                if (result === 'granted') {
                    // Permission granted, get location
                    getCurrentPosition();
                } else {
                    // Show an alert if permission is denied
                    Alert.alert('Permission Denied', 'Please enable location permissions in settings.');
                }
            }
        } catch (error) {
            console.error('Permission request error', error);
        }
    };
    const [neraByData, setNearByData] = useState([]);

    const getCurrentPosition = () => {
        Geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                getNBProperty({ latitude, longitude });
                setLat(latitude)
                setLong(longitude)
            },
            (error) => Alert.alert('GetCurrentPosition Error', JSON.stringify(error)),
            { enableHighAccuracy: true }
        );
    };

    const getNBProperty = async ({ latitude, longitude }: any) => {
        try {
            const res = await dispatch(getNearByProperty({
                long: longitude,
                // long : '77.37361',

                lat: latitude
                // lat :  '28.616995'

            })).unwrap();

            // console.log("res inside 158", JSON.stringify(res?.response?.data[0]?.data[0]));
            setNearByData(res?.response?.data[0]?.data)
        } catch (error) {
            console.error('Error fetching nearby properties:', error);
        }
    };

    const getpropertySublanlord = async () => {
        const res = await dispatch(propertySubLanlord({
            propertyId: propertyDetail?._id,
        })).unwrap();
        setSublanlord(res?.response?.data)
    };

    const [inviteLink, setInviteLink] = useState();


  


   


   


     const handleGenerateAndShare = async () => {
      console.log('Generating and sharing invite link...');
      try {
        const inviteLink = await GeneratePostDeepLink(
          "PropLink",
          propertyDetail?._id,
          propertyDetail?.property_name,
          propertyDetail?.description,
          propertyDetail?.property_logo
        );
        console.log(
          'Generated Invite Link through the propertry detail screen',
          inviteLink,
        );
  
        await Share.share({
          message: `This is your refer code:Check out this app: ${inviteLink}`,
        });
      } catch (error) {
        console.error('Error sharing invite link:', error);
      }
    };


    return (
        <View style={styles.container}>
            <LinearGradient colors={['#010101', '#484848']}
                style={styles.linearGradient}>
                <View style={[styles.header, {
                    paddingTop: Platform.OS === 'ios' ? insets.top + 20 : insets.top
                        + 15
                }]}>
                    <TouchableOpacity style={{ marginHorizontal: 15 }}
                        // onPress={() => navigation.goBack()}
                        onPress={() => navigation.navigate('HomeNavigator', {
                            screen: 'ManageProperty',
                        })}
                    >
                        <Image
                            source={Img.goback}
                            style={styles.menu}
                        />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.leadTxt}>Property Details</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: "auto", flexDirection: "row", alignItems: "center" }}
                        onPress={handleGenerateAndShare}
                    >
                        <Image
                            source={Img.share}
                            style={[styles.setting, { marginRight: 10 }]}
                        />
                        <TouchableOpacity onPress={landlordLikeProperty}>
                            {!liked ? <Image
                                source={Img.heart}
                                style={[styles.setting, { marginHorizontal: 10 }]}
                            /> :
                                <View style={{ marginHorizontal: 10 }}>
                                    <Icon name="heart" size={25} color="red" />
                                </View>

                            }
                        </TouchableOpacity>

                    </TouchableOpacity>
                </View>
            </LinearGradient>
            <ScrollView>
                <View style={styles.subcontainer}>
                    <PropertyInfoCard info={propertyDetail} />
                    <Text style={styles.amenttxt}>Amenities</Text>
                    <View style={styles.amenitycontainer}>
                        {propertyDetail?.availableAmenities?.length > 0 ? <Amenity
                            iconName="Wifi"
                            txt={propertyDetail?.availableAmenities}
                            iconType={FontAwesome5}
                            icon={<Wifi name="wifi" size={16} color={'black'} />}
                        /> :
                            <>
                                <View style={{ alignSelf: "center", justifyContent: "center" }}>
                                    <Text style={{ fontFamily: FontText.light, fontSize: 16, textAlign: "center" }}>No Amenities yet!</Text>
                                </View>

                            </>}
                    </View>
                    <View style={{ paddingTop: 15 }}>
                        <Text style={styles.desc}>Description</Text>
                        <View style={styles.line}></View>
                        <Text style={styles.dmgTxt}>{propertyDetail?.description}</Text>
                    </View>
                    <View>
                        <Sharing sharingData={propertyDetail} />
                    </View>

                    <View>
                        <Text style={styles.amenttxt}>Virtual Videos</Text>
                        {videoUrl ? (
                            <View style={styles.videoContainer}>
                                <Video
                                    source={{ uri: videoUrl }}
                                    ref={videoRef}
                                    // onBuffer={() => console.log("Video is buffering")}
                                    onError={(error: any) => console.log("Video error:", error)}
                                    style={styles.backgroundVideo}
                                    controls={false}
                                    repeat={false}
                                // paused={}
                                />
                                <View style={styles.playIconContainer}>
                                    <Image
                                        source={Img.play}
                                        style={styles.playIcon}
                                    />
                                </View>
                            </View>

                        ) : (
                            <Text style={{ color: '#000', justifyContent: "center", alignItems: "center", fontFamily: FontText.light, fontSize: 16 }}>No video available</Text>
                        )}
                    </View>
                    {/* <VideoView data={propertyDetail}/> */}

                    {neraByData?.length > 0 &&
                        <>
                            <Text style={styles.neaerbytxt}>Near by Property </Text>
                            <NearLocationProperty neraByData={neraByData} />
                        </>
                    }


                    {sublanlord?.length > 0 && <View style={{ flexDirection: "row", alignItems: "center", width: "100%", justifyContent: "space-between", alignSelf: "center", marginTop: 20 }}>
                        <View>
                            <Text style={styles.overView}>Sub Landlord Details</Text>
                        </View>
                    </View>}

                    {/* {sublanlord?.length > 0 && <SubCard getSubLandLord={sublanlord} propertyDetail={propertyDetail} onrefreshData={getpropertySublanlord} />}
                    {sublanlord?.length > 0 && <View style={{ marginBottom: 20 }} />} */}



                    {
                        sublanlord?.some(item => item.SublanlordDetails?.length > 0) && (
                            <SubCard getSubLandLord={sublanlord} propertyDetail={propertyDetail} onrefreshData={getpropertySublanlord} />
                        )
                    }

                    {
                        sublanlord?.some(item => item.SublanlordDetails?.length > 0) && (
                            <View style={{ marginBottom: 20 }} />
                        )
                    }

                </View>
                {type === 'LandLord' && <View>
                    <PrimaryBtn
                        txt={'Add Sub Landlord'}
                        clr={Color.white}
                        bgcolor={Color.primary}
                        brdcolor={Color.primary}
                        brdwdth={1.5}
                        mgntop={40}
                        mgnBtm={20}
                        onPress={handlePress}
                    />
                </View>}

            </ScrollView>
        </View>
    );
};

export default PropertyDetail;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F1F1',
    },
    subcontainer: {
        paddingHorizontal: 20,
    },
    amenitycontainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    amenttxt: {
        fontSize: 14,
        fontFamily: FontText.medium,
        color: Color.black,
        marginVertical: 10,
    },
    neaerbytxt: {
        fontSize: 14,
        fontFamily: FontText.medium,
        color: Color.black,
        marginLeft: 5,
        marginVertical: 10,
    },
    closeButton: {
        position: 'absolute',
        bottom: 100,
        alignSelf: 'center',
        backgroundColor: Color.primary,
        paddingHorizontal: 40,
        paddingVertical: 10,
        borderRadius: 10,
    },
    closeButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontSize: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
    },
    linearGradient: {
        height: Platform.OS === 'android' ? 105 : 110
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
    desc: {
        fontSize: 12,
        fontWeight: '700',
        fontFamily: FontText.bold,
        lineHeight: 18,
        color: '#101010',
    },
    line: {
        borderWidth: 1,
        borderColor: '#BEC1C4',
        marginHorizontal: 0,
        marginTop: 10,
    },
    dmgTxt: {
        paddingVertical: 10,
        fontSize: 10,
        fontWeight: '400',
        fontFamily: FontText.regular,
        lineHeight: 16,
        color: '#101010',
    }

    ,
    overView: {
        fontFamily: FontText.medium,
        fontSize: 14,
        fontWeight: "500",
        lineHeight: 20
    },
    today: {
        fontFamily: FontText.light,
        fontSize: 10,
        fontWeight: "400",
        lineHeight: 20,
        color: Color.black
    },
    collapseImg: {
        width: 16,
        height: 16,
        resizeMode: "contain",
        tintColor: '000000'
    },
    backgroundVideo: {
        width: 160,
        height: 100,
        resizeMode: 'cover',
        borderRadius: 30
    },
    videoContainer: {
        // borderRadius:10,
        // // width:'60%',
        width: 160,
        height: 100,
        overflow: "hidden"
    },
    playIcon: {
        width: 50,
        height: 50,
        resizeMode: "contain"
    },
    playIconContainer: {
        position: "absolute",
        right: 60,
        top: 25
    }
});
