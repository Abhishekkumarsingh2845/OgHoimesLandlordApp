import { ActivityIndicator, Image, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, ToastAndroid, TouchableOpacity, View, Linking, FlatList, Alert } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { Img } from '../../../utils/ImagePath'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Color } from '../../../utils/colors'
import { FontText } from '../../../utils/CustomFont'
import PrimaryTxtInp from '../../../components/PrimaryTxtInp'
import TInput from '../../../components/TInput'
import RadioButtonGroup from '../../../components/RadioButtonComp'
import { Dropdown } from 'react-native-element-dropdown';
import CustomCheckbox from '../../../components/CustomCheckbox'
import PrimaryBtn from '../../../components/PrimaryBtn'
import { landlordProperty, propertyCreate, propertyDetails, propertyUpdate } from '../../../redux/CreateProperty.slice'
import { useDispatch } from 'react-redux'
import { AppDispatch } from '../../../redux/store'
import ImagePicker from 'react-native-image-crop-picker';
import ImageSelectModal from '../../../components/ImageSelectModal'
import Toast from 'react-native-toast-message'
import { getUpload } from '../../../redux/complaint.slice'
import { deviceHeight, deviceWidth } from '../../../utils/utli'
import VegNonVegRadioButton from '../../../components/VegNonVegRadioButton'
import { GooglePlacesAutocomplete, GooglePlacesAutocompleteRef } from 'react-native-google-places-autocomplete';
import "react-native-get-random-values";
import DocumentPicker from 'react-native-document-picker';
import Video, { VideoRef } from 'react-native-video';


const Createproperty = ({ route }: any) => {
    const propertyId = route?.params?.propertyId;
    // console.log('propertyId', propertyId);

    // const type = route?.params?.type
    const type = route.params?.type || 'new';

    const [propertyData, setPropertyData] = useState();
    // console.log('type>>>>>>', type, propertyData);
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [image, setImage] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [ownerName, setOwnerName] = useState('');
    const [propName, setPropName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [location, setLocation] = useState('');
    const [building, setBuilding] = useState('');
    const [numberOfRooms, setNumberOfRooms] = useState('');
    const [hostelTransport, setHostelTransport] = useState('');
    const [lockInPeriod, setLockInPeriod] = useState('');
    const [wardenName, setWardenName] = useState('');
    const [wardenPhone, setWardenPhone] = useState('');
    const [selectedOption, setSelectedOption] = useState<string>('Boys');
    const [selectedFoodOption, setSelectedFoodOption] = useState<string[]>([]);
    const [uploadType, setUploadType] = useState<string | null>(null);
    const [propertyImage, setPropertyImage] = useState([])
    const [propertyVideo, setPropertyVideo] = useState('')
    const videoRef = useRef<VideoRef>(null);
    const [videoLoading, setVideoLoading] = useState<boolean>(false);
    const [sharingData, setSharingData] = useState([]);
    const [newSharingType, setNewSharingType] = useState('');
    const [showInput, setShowInput] = useState(false);
    const [propImgLoader, setPropImgLoader] = useState(false)


    const toggleVisibility = (id) => {
        setSharingData(prevData =>
            prevData.map(item =>
                item._id === id ? { ...item, visible: !item.visible } : item
            )
        );
    };
    const [loader, setLoader] = useState(false);


    // Add this reset function
    const resetForm = () => {
        if (type !== 'edit') {
            setImage('');
            setOwnerName('');
            setPropName('');
            setSelectedOption('Boys'); 
            setPhone('');
            setAddress('');
            setBuilding('');
            setDesc('');
            setNumberOfRooms('');
            setHostelTransport('');
            setLockInPeriod('');
            setWardenName('');
            setWardenPhone('');
            setSelectedFoodOption([]);
            setPropertyImage([]);
            setPropertyVideo('');
            setSelectedFile('');
            setSharingData([]);
            setCheckboxOptions([
                { label: 'Wi-fi', value: 'Wi-fi' },
                { label: 'Parking', value: 'Parking' },
                { label: 'AC', value: 'AC' },
                { label: 'Non-AC', value: 'Non-AC' },
                { label: 'Gym', value: 'Gym' },
                { label: 'Pool', value: 'Pool' },
            ]);
            setNewAmenity('');
            setNearbyPlaces([]);
        }
    };

    // Add focus effect
    useFocusEffect(
        React.useCallback(() => {
            resetForm();

            // Cleanup function if needed
            return () => { };
        }, [type]) // Reset when type changes
    );

    useEffect(() => {
        // console.log("type::", type)
        if (type === 'edit') {
            setImage(propertyData?.property_logo);
            setOwnerName(propertyData?.owner_name);
            setPropName(propertyData?.property_name);
            setSelectedOption(propertyData?.availableFor);
            setPhone(propertyData?.owner_phone);
            setAddress(propertyData?.address);
            setBuilding(propertyData?.building);
            setDesc(propertyData?.description);
            setNumberOfRooms(propertyData?.rooms_in_hostel);
            setHostelTransport(propertyData?.hostel_transportation);
            setLockInPeriod(propertyData?.lock_in_period);
            setNearbyPlaces(propertyData?.near_by_places || null);
            setWardenName(propertyData?.warden_details?.name);
            setWardenPhone(propertyData?.warden_details?.phone);
            setSelectedFoodOption(propertyData?.food_menu || []);
            setPropertyImage(propertyData?.property_images || null);
            setPropertyVideo(propertyData?.property_videos[0] || null);
            setSelectedFile(propertyData?.uploaded_documents[0] || null);
            // setSharingData(propertyData?.sharing[0] || null);
            setLocation({
                type: 'Point',
                coordinates: [
                    propertyData?.location?.coordinates?.[0] ?? 0,
                    propertyData?.location?.coordinates?.[1] ?? 0
                ],
            });
            setAddress(propertyData?.address || null)
            const formattedSharingData = propertyData?.sharing.map(item => ({
                ...item,
                visible: false
            }));
            setSharingData(formattedSharingData);
            const existingAmenities = new Set(checkboxOptions.map(option => option.value));
            const newAmenities = propertyData?.availableAmenities
                .filter(amenity => !existingAmenities.has(amenity))
                .map(amenity => ({ label: amenity, value: amenity }));

            if (newAmenities?.length > 0) {
                setCheckboxOptions(prevOptions => [...prevOptions, ...newAmenities]);
            }

        } else {
            setImage('');
            setOwnerName('');
            setPropName('');
            setSelectedOption('');
            setPhone('');
            setAddress('');
            setBuilding('');
            setDesc('');
            // setAmenitiesList(propertyData?.availableAmenities);
            setNumberOfRooms('');
            setHostelTransport('');
            setLockInPeriod('');
            setNearbyPlaces([]);
            setWardenName('');
            setWardenPhone('');
            setSelectedFoodOption([]);
            setPropertyImage('');
            setPropertyVideo('');
            setSelectedFile('');
            setSharingData([]);
            setCheckboxOptions([
                { label: 'Wi-fi', value: 'Wi-fi' },
                { label: 'Parking', value: 'Parking' },
                { label: 'AC', value: 'AC' },
                { label: 'Non-AC', value: 'Non-AC' },
                { label: 'Gym', value: 'Gym' },
                { label: 'Pool', value: 'Pool' },
            ]);
        }

    }, [propertyData, type])

    const hdPropertyData = async () => {
        const response = await dispatch(landlordProperty()).unwrap();
        // console.log("response in 59", JSON.stringify(response));

    }

    const sharingOptions = [
        { label: 'One Sharing', value: 'One Sharing' },
        { label: 'Double Sharing', value: 'Double Sharing' },
        { label: 'Three Sharing', value: 'Three Sharing' },
        { label: 'Four Sharing', value: 'Four Sharing' },
        { label: 'Five Sharing', value: 'Five Sharing' },
    ];

    // Handle adding new sharing type (if needed for the logic)
    const addSharingTab = () => {
        if (newSharingType && !sharingData.some(item => item.type === newSharingType)) {
            const newSharing = {
                _id: Date.now(),
                sharingType: newSharingType,
                visible: false,
                monthly: { withAC: '', withoutAC: '', deposit: '' },
                yearly: { withAC: '', withoutAC: '' },
            };
            setSharingData(prev => [...prev, newSharing]);
            setNewSharingType('');
            setShowInput(false);
        }
    };

    const addSharingType = () => {
        if (newSharingType && !selectedSharingTypes.includes(newSharingType)) {
            // Add the new sharing type to the list
            setSelectedSharingTypes((prev) => [...prev, newSharingType]);
            setNewSharingType(''); // Reset the selected sharing type
            setShowInput(false); // Hide the dropdown
        }
    };

    useEffect(() => {
        if (type === 'edit') {
            viewPropdetails();
        }
    }, [propertyId])


    const viewPropdetails = async () => {
        const response = await dispatch(propertyDetails({
            propertyId: propertyId,
        })).unwrap();
        // console.log("response in 113", JSON.stringify(response));
        setPropertyData(response?.response?.data?.property[0])
    }

    // Handle input changes for monthly and yearly AC/Non-AC fields
    const handleInputChange = (id: number, period: string, type: string, value: string) => {
        setSharingData(prev =>
            prev.map(item =>
                item._id === id
                    ? { ...item, [period]: { ...item[period], [type]: value } }
                    : item
            )
        );
    }

    const formatSharingData = () => {
        return sharingData.map(item => {
            console.log("inside iteemm", item);

            return {
                sharingType: item.sharingType,
                details: [
                    {
                        roomType: 'AC',
                        periodType: "Monthly",
                        amount: item?.monthly?.withAC,
                        depositAmount: item?.monthly?.deposit
                    },
                    {
                        roomType: "Non AC",
                        periodType: "Monthly",
                        amount: item?.monthly?.withoutAC,
                        depositAmount: item?.monthly?.deposit
                    },
                    {
                        roomType: "AC",
                        periodType: "Yearly",
                        amount: item?.yearly?.withAC
                    },
                    {
                        roomType: "Non AC",
                        periodType: "Yearly",
                        amount: item?.yearly?.withoutAC
                    }
                ]
            };
        });
    };



    const deleteSharingTab = (id) => {
        setSharingData(prevData => prevData.filter(item => item._id !== id));
    };

    const handleOptionChange = (option: string) => {
        setSelectedOption(option);
    };

    const handleFoodOptionChange = (option: string[]) => {
        setSelectedFoodOption(option)
    };


    const openModal = (type: string) => {
        setUploadType(type);
        setIsModalVisible(true);
    };

    const closeModal = () => {
        setIsModalVisible(false);
    };

    const chooseCamera = () => {
        ImagePicker.openCamera({
            mediaType: uploadType === 'propertyVideo' ? 'video' : 'photo',
            width: 300,
            height: 400,
            cropping: uploadType === 'propertyVideo' ? false : true,
            multiple: uploadType === 'propertyImage' ? true : false
        }).then(image => {
            console.log('image inside Camera', image, uploadType);

            // Handle single image or video
            handleImageUpload(image);
            closeModal();
        })
    }


    const chooseImageFromGallery = () => {
        ImagePicker.openPicker({
            mediaType: uploadType === 'propertyVideo' ? 'video' : 'photo',
            width: 300,
            height: 400,
            cropping: uploadType === 'propertyVideo' ? false : true,
            multiple: uploadType === 'propertyImage' ? true : false
        }).then(image => {
            console.log('image inside gallery', image, uploadType);
            // handleImageUpload(image);
            if (uploadType === 'propertyImage' && Array.isArray(image)) {
                // Handle multiple images
                handleMultipleImageUpload(image);
            } else {
                // Handle single image or video
                handleImageUpload(image);
            }
            closeModal();
        })
    }

    const handleMultipleImageUpload = async (images) => {
        console.log("inside handleMultipleImageUpload", images)
        try {
            const formData = new FormData();

            for (const image of images) {

                formData.append('file', {
                    uri: image.path,
                    type: image.mime,
                    name: `propertyImage_${Math.random() * 1000}.jpg`,
                });

            }
            setPropImgLoader(true);
            const uploadResponse = await dispatch(getUpload(formData)).unwrap();
            console.log('uploadResponse in handleMultipleImageUpload', JSON.stringify(uploadResponse));

            if (uploadResponse?.status === 200) {
                setPropertyImage([...propertyImage, ...uploadResponse.response]);
                ToastAndroid.show(`${uploadResponse.response?.length} images uploaded successfully!`, ToastAndroid.SHORT);
            } else {
                ToastAndroid.show('Something went wrong with one or more images!', ToastAndroid.SHORT);
            }
            setPropImgLoader(false)

        } catch (error) {
            console.error('Error uploading images:', error);
            setPropImgLoader(false);
            Toast.show({
                type: 'error',
                text1: 'Please try again',
            });
        }
    };



    const [selectedFile, setSelectedFile] = useState('');
    const [modalVisible, setModalVisible] = useState(false);

    const handleFileSelection = async () => {
        try {

            const media = await DocumentPicker.pick({
                type: [DocumentPicker.types.pdf, DocumentPicker.types.plainText, DocumentPicker.types.doc, DocumentPicker.types.docx, DocumentPicker.types.allFiles],
            });
            console.log("mediaaa", media)
            const filePath = media[0].uri;
            const fileName = media[0].name;
            const fileType = media[0].type;


            const formData = new FormData();
            formData.append('file', {
                uri: filePath,
                type: fileType,
                name: fileName
            });

            // Upload file
            const response = await dispatch(getUpload(formData)).unwrap();
            console.log("Response in handleFileSelection", response);

            if (response && response?.status === 200) {
                Toast.show({
                    type: 'success',
                    text1: 'File uploaded successfully!',
                });
                setModalVisible(false);
                setSelectedFile(response?.response[0]);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Please try again!',
                });
                setModalVisible(false);
            }
        } catch (error) {
            if (DocumentPicker.isCancel(error)) {
                console.log("User canceled file picker");
            } else {
                console.error("File selection error:", error);
                Toast.show({
                    type: 'error',
                    text1: 'File selection failed. Please try again.',
                });
            }
        }
    };

    const handleImageUpload = async (image: any) => {
        setVideoLoading(true)
        if (image) {
            try {

                const formData = new FormData();
                formData.append('file', {
                    uri: image?.path,
                    type: image?.mime,
                    name: (uploadType !== 'propertyVideo' || 'propertyLogo') ? `profile${Math.random() * 1000}.jpg` : `profile${Math.random() * 1000}.mp4`

                });

                const uploadResponse = await dispatch(getUpload(formData)).unwrap();
                console.log('uploadResponse', JSON.stringify(uploadResponse));

                setImage(uploadResponse?.response[0]);
                if (uploadResponse?.status === 200) {
                    if (uploadType === 'propertyImage') {
                        setPropertyImage([...propertyImage, ...uploadResponse.response]);
                    }
                    // else if (uploadType === 'propertyLogo') {
                    //     setImage(uploadResponse?.response[0]);
                    // }
                    else if (uploadType === 'propertyVideo') {
                        setPropertyVideo(uploadResponse?.response[0]);
                        setVideoLoading(false)
                    }
                    ToastAndroid.show(`${uploadType} uploaded successfully!`, ToastAndroid.SHORT);
                    setVideoLoading(false)
                } else {
                    ToastAndroid.show('Something went wrong! Please try again.', ToastAndroid.SHORT);
                    setVideoLoading(false)
                }
                if (uploadResponse?.status === 200) {
                    Toast.show({
                        type: 'success',
                        text1: uploadType === "propertyVideo" ? 'Video uploaded successfully' : 'Image uploaded successfully',
                    })
                }
                else {
                    Toast.show({
                        type: 'error',
                        text1: 'Something went wrong!',
                        text2: 'Please try again',
                    })
                }
            } catch (error) {
                console.error('Error uploading image:', error);
                setVideoLoading(false)
                Toast.show({
                    type: 'error',
                    text1: 'Please try again',
                })
            }
        } else {
            console.log('No image selected');
        }
    };

    const [checkboxOptions, setCheckboxOptions] = useState([
        { label: 'Wi-fi', value: 'Wi-fi' },
        { label: 'Parking', value: 'Parking' },
        { label: 'AC', value: 'AC' },
        { label: 'Non-AC', value: 'Non-AC' },
        { label: 'Gym', value: 'Gym' },
        { label: 'Pool', value: 'Pool' },
    ]);

    const [newAmenity, setNewAmenity] = useState('');
    const [amenitiesList, setAmenitiesList] = useState<{ amenity: string; id: number }[]>([]);
    const [checkboxSelections, setCheckboxSelections] = useState<{ [key: number]: string[] }>({});
    const [showAmenitiesInput, setShowAmenitiesInput] = useState(false);
    const [selectedSharingTypes, setSelectedSharingTypes] = useState<string[]>([]);
    const placesRef = useRef<GooglePlacesAutocompleteRef>(null);

    const handleAddOrToggleAmenity = () => {
        if (showAmenitiesInput && newAmenity.trim()) {
            const isDuplicate = checkboxOptions?.some(
                (item) => item?.label?.toLowerCase() === newAmenity?.toLowerCase()
            );
            if (!isDuplicate) {
                setCheckboxOptions((prevList) => [
                    ...prevList,
                    { label: newAmenity, value: newAmenity },
                ]);
            }

            setNewAmenity('');
            setShowAmenitiesInput(false);
        } else {
            setShowAmenitiesInput(true);
        }
    };

    const handleCheckboxChange = (selectedValues: string[], amenityId: number) => {
        setCheckboxSelections((prevSelections) => ({
            ...prevSelections,
            selectedValues,
        }));
    };

    // console.log('checkboxSelections',checkboxSelections?.selectedValues);
    const [nearbyPlaces, setNearbyPlaces] = useState([]);
    const [nearbyLocation, setNearbyLocation] = useState(null);

    // console.log("nearbyPlaces", JSON.stringify(nearbyPlaces));


    const dispatch = useDispatch<AppDispatch>();
    const ref = useRef();

    useEffect(() => {
        if (type === 'edit') {
            ref.current?.setAddressText(propertyData?.address);
        }

    }, [propertyData]);

    const getFileExtension = (fileName: any) => {
        const match = fileName?.split('.')?.pop();
        return match ? match?.toLowerCase() : '';
    };

    const fileExtension = selectedFile ? getFileExtension(selectedFile) : '';
    const openFile = async () => {
        const url = selectedFile;

        console.log("URL to open:", url);

        try {
            await Linking.openURL(url);
            console.log('URL opened successfully!');
        } catch (error) {
            console.error('Error opening URL:', error);
        }
    };

    const [desc, setDesc] = useState<string>('')
    console.log('propertyImage?.length', propertyImage?.length);


    const hdSubmit = async () => {
        try {
            if (!image) {
                Toast.show({
                    type: 'error',
                    text1: 'Please upload property logo!',
                });
                return;
            } else if (!ownerName) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter owner name!',
                });
                return;
            } else if (!phone) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter phone number!',
                });
                return;
            } else if (!propName) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter property name!',
                });
                return;
            } else if (!location) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter location!',
                });
                return;
            } else if (!selectedOption) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter property type!',
                });
                return;
            } else if (!building) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter building name!',
                });
                return;
            } else if (checkboxSelections?.selectedValues?.length === 0) {
                Toast.show({
                    type: 'error',
                    text1: 'Please select amenities!',
                });
                return;
            } else if (!numberOfRooms) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter number of rooms!',
                });
                return;
            } else if (!hostelTransport) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter hostel transportation!',
                });
                return;
            } else if (!lockInPeriod) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter lock-in period!',
                });
                return;
            } else if (!wardenName) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter warden name!',
                });
                return;
            } else if (!wardenPhone) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter warden phone number!',
                });
                return;
            } else if (selectedFoodOption?.length === 0) {
                Toast.show({
                    type: 'error',
                    text1: 'Please select food menu!',
                });
                return;
            } else if (propertyImage?.length === 0) {
                Toast.show({
                    type: 'error',
                    text1: 'Please upload property image!',
                });
                return;
            }
            else if (!selectedFile) {
                Toast.show({
                    type: 'error',
                    text1: 'Please upload property documents!',
                });
                return;
            } else if (sharingData?.length === 0) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter sharing type!',
                });
                return;
            } else if (!desc) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enter property description!',
                });
                return;
            }

            else if (
                sharingData?.some(item =>
                    !item?.monthly?.withAC?.trim() ||
                    !item?.monthly?.withoutAC?.trim() ||
                    !item?.yearly?.withAC?.trim() ||
                    !item?.yearly?.withoutAC?.trim()
                )
            ) {
                Toast.show({
                    type: 'error',
                    text1: 'Sharing values required!',
                    text2: 'Please fill all AC/Non-AC values in sharing types!',
                });
                return;
            }

            const propertyDetail = {
                property_logo: image,
                owner_name: ownerName,
                owner_phone: phone,
                property_name: propName,
                address: address,
                location: {
                    type: 'Point',
                    coordinates: [location?.lng, location?.lat],
                },
                availableFor: selectedOption,
                building: building,
                sharing: formatSharingData(),
                availableAmenities: checkboxSelections?.selectedValues,
                rooms_in_hostel: numberOfRooms,
                hostel_transportation: hostelTransport,
                lock_in_period: lockInPeriod,
                warden_details: {
                    name: wardenName,
                    phone: wardenPhone,
                },
                food_menu: selectedFoodOption,
                property_images: propertyImage,
                property_videos: [propertyVideo],
                uploaded_documents: selectedFile,
                description: desc,
                near_by_places: nearbyPlaces,
            };

            console.log('propertyDetail', JSON.stringify(propertyDetail));
            setLoader(true);
            const response = await dispatch(propertyCreate(propertyDetail));
            // console.log('response in 341', JSON.stringify(response));
            setLoader(false);


            if (response?.payload?.status === 200) {
                Toast.show({
                    type: 'success',
                    text1: response?.payload?.message,
                    text2: 'Property created successfully!',
                });

                navigation.navigate('HomeNavigator', {
                    screen: 'ManageProperty',
                });
            } else {
                Toast.show({
                    type: 'error',
                    text1: response?.payload?.message,
                    text2: 'Please try again!',
                });
            }
        } catch (error) {
            console.error('Error in hdSubmit:', error);
            setLoader(false);
            Toast.show({
                type: 'error',
                text1: 'An unexpected error occurred!',
                text2: 'Please try again later.',
            });
        }
    };

    const hdEditproperty = async () => {
        if (propertyImage?.length === 0) {
            Toast.show({
                type: 'error',
                text1: 'Please upload property image!',
            });
            return;
        }
        const propertyDetail = {
            property_logo: image,
            owner_name: ownerName,
            owner_phone: phone,
            property_name: propName,
            address: address,
            location: {
                type: 'Point',
                coordinates: [location?.lng || propertyData?.location?.coordinates?.[0]
                    , location?.lat || propertyData?.location?.coordinates?.[1]],
            },
            availableFor: selectedOption,
            building: building,
            sharing: formatSharingData(),
            availableAmenities: checkboxSelections?.selectedValues,
            rooms_in_hostel: numberOfRooms,
            hostel_transportation: hostelTransport,
            lock_in_period: lockInPeriod,
            warden_details: {
                name: wardenName,
                phone: wardenPhone,
            },
            food_menu: selectedFoodOption,
            property_images: propertyImage,
            property_videos: [propertyVideo],
            uploaded_documents: [selectedFile],
            description: desc,
            near_by_places: nearbyPlaces,
        };
        try {
            const response = await dispatch(propertyUpdate({ propertyDetail, propertyId: propertyId }));
            console.log('response in edit', JSON.stringify(response));
            setLoader(false);
            if (response?.payload?.status === 200) {
                Toast.show({
                    type: 'success',
                    text1: response?.payload?.message,
                });

                navigation.navigate('HomeNavigator', {
                    screen: 'ManageProperty',
                    params: { refresh: true }
                });
                hdPropertyData();
            } else {
                console.error("inside error", response?.payload);

                Toast.show({
                    type: 'error',
                    text1: response?.payload?.message,
                    text2: 'Please try again!',
                });
            }

        } catch (error) {
            console.log("inside error", JSON.stringify(error));

        }

    }

    const removePlace = (index: any) => {
        setNearbyPlaces((prevPlaces) => prevPlaces.filter((_, i) => i !== index));
    }

    const removeImage = (index: any) => {
        setPropertyImage((prevImages) => prevImages.filter((_, i) => i !== index));
    };

    useEffect(() => {
        if (type === 'edit' && propertyData) {
            const updatedSharingData = propertyData.sharing.map((item) => {
                const monthlyAC = item.details?.find(d => d.roomType === "AC" && d.periodType === "Monthly")?.amount || '';
                const monthlyNonAC = item.details?.find(d => d.roomType === "Non AC" && d.periodType === "Monthly")?.amount || '';
                const monthlyDeposit = item.details?.find(d => d.periodType === "Monthly")?.depositAmount || '';

                const yearlyAC = item.details?.find(d => d.roomType === "AC" && d.periodType === "Yearly")?.amount || '';
                const yearlyNonAC = item.details?.find(d => d.roomType === "Non AC" && d.periodType === "Yearly")?.amount || '';

                return {
                    ...item,
                    monthly: {
                        withAC: monthlyAC,
                        withoutAC: monthlyNonAC,
                        deposit: monthlyDeposit
                    },
                    yearly: {
                        withAC: yearlyAC,
                        withoutAC: yearlyNonAC
                    }
                };
            });
            setSharingData(updatedSharingData);
        }
    }, [type, propertyData]);

    const handleSharingSelection = (item) => {
        if (!item.value) return;

        // Check if sharing type already exists
        const alreadyExists = sharingData.some(data => data.sharingType === item.value);

        if (alreadyExists) {
            Alert.alert(
                'Duplicate Sharing Type',
                `${item.value} is already added. Please select a different option.`,
                [{ text: 'OK' }]
            );
            setNewSharingType('');
            return;
        }

        // Add new sharing type
        const newSharing = {
            _id: Date.now(),
            sharingType: item.value,
            visible: false,
            monthly: { withAC: '', withoutAC: '', deposit: '' },
            yearly: { withAC: '', withoutAC: '' },
        };

        setSharingData(prev => [...prev, newSharing]);
        setNewSharingType('');
        setShowInput(false);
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
                    paddingTop: Platform.OS === 'ios' ? insets.top + 10 : insets.top + 30
                }]}>
                    <TouchableOpacity style={{ marginHorizontal: 15 }}
                        onPress={() => navigation.navigate('HomeNavigator', {
                            screen: 'home',
                        })}
                    >
                        <Image
                            source={Img.goback}
                            style={styles.menu}
                        />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.leadTxt}>Create Property</Text>
                    </View>
                </View>
            </LinearGradient>
            <ScrollView
                bounces={false}
                keyboardShouldPersistTaps='handled'
            >
                <View style={styles.body}>
                    <View style={{ marginTop: 10 }}>
                        <Text style={styles.logo}>Logo</Text>
                    </View>

                    <TouchableOpacity style={styles.logoContainer} onPress={() => openModal('propertyLogo')}>

                        <View style={{ marginVertical: 0, alignSelf: "center" }}>
                            {image ? <Image
                                style={styles.uploadImgNew}
                                source={{ uri: image }}
                            />
                                :
                                <>
                                    <Image
                                        style={[styles.uploadImg, { marginTop: 15 }]}
                                        source={Img.upload}
                                    />
                                    <View style={{ marginVertical: 10 }}>
                                        <Text style={styles.uploadTxt}>Upload Logo</Text>
                                    </View>
                                </>
                            }


                        </View>
                    </TouchableOpacity>

                    <View>
                        <Text style={styles.Owner}>Owner Name</Text>
                        <TInput
                            placeholder='Enter Owner Name'
                            marginTop={5}
                            marginBottom={5}
                            value={ownerName}
                            onChangeText={(text) => setOwnerName(text)}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Property Name</Text>
                        <TInput
                            placeholder='Enter Property Name'
                            marginTop={5}
                            value={propName}
                            onChangeText={(text) => setPropName(text)}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Property Type</Text>
                        <RadioButtonGroup selectedOption={selectedOption} onSelect={handleOptionChange} />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Phone no.</Text>
                        <TInput
                            placeholder='Enter Phone no.'
                            marginTop={5}
                            keyboardType={'phone-pad'}
                            value={phone}
                            onChangeText={(text) => setPhone(text)}
                            maxLength={10}
                        />
                    </View>

                    <View>
                        <Text style={styles.Owner}>Address</Text>
                        <GooglePlacesAutocomplete
                            ref={ref}
                            placeholder='Enter Location'
                            onPress={(data, details = null) => {
                                // 'details' is provided when fetchDetails = true
                                // console.log(JSON.stringify(details), "datataa");
                                // console.log('details', JSON.stringify(details?.geometry?.location));
                                setLocation(details?.geometry?.location || '')
                                setAddress(details?.formatted_address || '')
                            }}
                            query={{
                                key: 'AIzaSyA8KBPjCEIBIU0ujqQ7bacaQ5-dK2bUi7E',
                                language: 'en',
                            }}
                            fetchDetails={true}
                            styles={{
                                textInputContainer: {
                                    backgroundColor: Color.white,
                                    width: '95%',
                                    // alignSelf: "center",
                                    borderWidth: 1,
                                    borderRadius: 10,
                                    paddingVertical: 3,
                                    borderColor: Color.white,
                                    alignItems: "center"
                                },
                                textInput: {
                                    height: 38,
                                    color: '#5d5d5d',
                                    fontSize: 14,
                                    backgroundColor: Color.white
                                },
                                predefinedPlacesDescription: {
                                    color: 'red',
                                },
                                listView: {
                                    width: '95%',
                                    // alignSelf: "center",
                                    borderWidth: 0.6,
                                    borderColor: Color.white
                                },
                                powered: {
                                    tintColor: '#fff'
                                },
                            }}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Enter Building</Text>
                        <TInput
                            placeholder='Enter Building'
                            marginTop={5}
                            value={building}
                            onChangeText={(text) => setBuilding(text)}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Property Description</Text>
                        <TInput
                            placeholder='Enter Property Description'
                            marginTop={5}
                            value={desc}
                            onChangeText={(text) => setDesc(text)}
                            multiline={true}
                        />
                    </View>

                    <View>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Text style={styles.Owner}>Select Sharing</Text>

                            <TouchableOpacity onPress={() => { setShowInput(!showInput); addSharingTab() }} style={{ marginLeft: "auto", marginRight: 20 }}>
                                <Text style={[styles.add]}>+ADD</Text>
                            </TouchableOpacity>
                        </View>

                        {showInput && (
                            <View style={{ marginVertical: 10 }}>
                                <Dropdown
                                    style={styles.inputSharing}
                                    data={sharingOptions}
                                    labelField="label"
                                    valueField="value"
                                    value={newSharingType}
                                    onChange={handleSharingSelection}
                                    placeholder="Select Sharing Type"
                                />
                            </View>
                        )}
                    </View>

                    <FlatList
                        ItemSeparatorComponent={() => <View style={{ marginBottom: 10 }} />}
                        data={sharingData}
                        renderItem={({ item }) => {
                            // console.log("edit>>", item);

                            return (
                                <View key={item?._id}>
                                    <TouchableOpacity
                                        style={styles.content}
                                        onPress={() => toggleVisibility(item._id)}>
                                        <Text style={styles.nonAc}>{item.sharingType}</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' }}>
                                            <Image
                                                source={Img.rytArrow}
                                                style={[styles.rytArrow, { transform: [{ rotate: item?.visible ? '90deg' : '270deg' }], marginRight: 20 }]}
                                            />
                                        </View>
                                        {!item.visible && (
                                            <View>
                                                <TouchableOpacity onPress={() => deleteSharingTab(item._id)}>
                                                    <Image source={Img.dlt} style={styles.deleteImg} />
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </TouchableOpacity>

                                    {item.visible && (
                                        <View>
                                            <View style={{ paddingHorizontal: 10 }}>
                                                <Text style={[styles.nonActxt, { paddingTop: 10 }]}>Monthly</Text>
                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View>
                                                        <Text style={styles.nonAc}>AC</Text>
                                                    </View>
                                                    <View style={{ marginLeft: 'auto', marginRight: 25, width: '20%' }}>
                                                        <TextInput
                                                            style={styles.input}
                                                            keyboardType={'number-pad'}
                                                            value={item?.monthly?.withAC}
                                                            onChangeText={(text) => handleInputChange(item?._id, 'monthly', 'withAC', text)}
                                                            maxLength={7}
                                                        />
                                                    </View>

                                                </View>
                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View>
                                                        <Text style={styles.nonAc}>Non-AC</Text>
                                                    </View>
                                                    <View style={{ marginLeft: 'auto', marginRight: 25, width: '20%', marginTop: 5 }}>
                                                        <TextInput
                                                            style={styles.input}
                                                            keyboardType={'number-pad'}
                                                            value={item?.monthly?.withoutAC}
                                                            onChangeText={(text) => handleInputChange(item?._id, 'monthly', 'withoutAC', text)}
                                                            maxLength={7}
                                                        />
                                                    </View>

                                                </View>

                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View>
                                                        <Text style={styles.nonAc}>Deposit</Text>
                                                    </View>
                                                    <View style={{ marginLeft: 'auto', marginRight: 25, width: '20%', marginTop: 5 }}>
                                                        <TextInput
                                                            style={styles.input}
                                                            keyboardType={'number-pad'}
                                                            value={item?.monthly?.deposit}
                                                            onChangeText={(text) => handleInputChange(item?._id, 'monthly', 'deposit', text)}
                                                            maxLength={7}
                                                        />
                                                    </View>

                                                </View>
                                            </View>
                                            <View style={{ paddingHorizontal: 10 }}>
                                                <Text style={[styles.nonActxt, { paddingTop: 10 }]}>Yearly</Text>
                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View>
                                                        <Text style={styles.nonAc}>AC</Text>
                                                    </View>
                                                    <View style={{ marginLeft: 'auto', marginRight: 25, width: '20%' }}>
                                                        <TextInput
                                                            style={styles.input}
                                                            keyboardType={'number-pad'}
                                                            value={item?.yearly?.withAC}
                                                            onChangeText={(text) => handleInputChange(item?._id, 'yearly', 'withAC', text)}
                                                            maxLength={7}

                                                        />
                                                    </View>

                                                </View>
                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View>
                                                        <Text style={styles.nonAc}>Non-AC</Text>
                                                    </View>
                                                    <View style={{ marginLeft: 'auto', marginRight: 25, width: '20%', marginTop: 5 }}>
                                                        <TextInput
                                                            style={styles.input}
                                                            keyboardType={'number-pad'}
                                                            value={item?.yearly?.withoutAC}
                                                            onChangeText={(text) => handleInputChange(item?._id, 'yearly', 'withoutAC', text)}
                                                            maxLength={7}
                                                        />
                                                    </View>

                                                </View>
                                            </View>
                                        </View>
                                    )}
                                </View>
                            );

                        }}
                    // keyExtractor={(item) => item?.id.toString()}
                    />



                    <View>
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 5 }}>
                            <Text style={styles.Owner}>Add Amenities</Text>
                            <TouchableOpacity style={{ marginLeft: "auto", marginRight: 20 }}
                                onPress={handleAddOrToggleAmenity}>
                                <Text style={[styles.add, { color: '#0094FD' }]}>{showAmenitiesInput ? "Add Amenity" : "+ Add More"}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {showAmenitiesInput && (
                        <TextInput
                            value={newAmenity}
                            onChangeText={setNewAmenity}
                            placeholder="Enter new amenity"
                            style={{ width: '80%', padding: 10, borderColor: Color.black, borderWidth: 0.8, borderRadius: 10 }}
                        />
                    )}

                    <CustomCheckbox options={checkboxOptions} onChange={handleCheckboxChange}
                        fliteredAminities={type === 'edit' ? propertyData?.availableAmenities : []} />

                    <View style={{ marginTop: 5 }}>
                        <Text style={styles.Owner}>Number of rooms in hostel</Text>
                        <TInput
                            placeholder='No. of rooms'
                            marginTop={5}
                            value={numberOfRooms}
                            onChangeText={(text) => setNumberOfRooms(text)}
                            keyboardType={'phone-pad'}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Hostel Transportation</Text>
                        <TInput
                            placeholder='Transportation'
                            marginTop={5}
                            value={hostelTransport}
                            onChangeText={(text) => setHostelTransport(text)}
                        />
                    </View>
                    <View>
                        <Text style={styles.Owner}>Lock in Period</Text>
                        <TInput
                            placeholder='Lock in Period (Months)'
                            marginTop={5}
                            value={lockInPeriod}
                            onChangeText={(text) => setLockInPeriod(text)}
                            keyboardType={'number-pad'}
                        />
                    </View>

                    <View>
                        <Text style={[styles.Owner, { paddingBottom: 4 }]}>Add Nearby Places</Text>
                        <GooglePlacesAutocomplete
                            ref={placesRef}
                            placeholder='Enter near by places'
                            onPress={(data, details = null) => {

                                const latitude = details?.geometry?.location?.lat;
                                const longitude = details?.geometry?.location?.lng;

                                // Add the new place to the list of nearby places
                                if (latitude && longitude) {
                                    // Add the place with its name and coordinates to the nearbyPlaces list
                                    setNearbyPlaces((prevPlaces) => [
                                        ...prevPlaces,
                                        {
                                            place_name: data?.description, // Place name from the search
                                            location: {
                                                type: 'Point',
                                                coordinates: [longitude, latitude], // Coordinates: [longitude, latitude]
                                            },
                                        },
                                    ]);
                                    placesRef.current?.setAddressText('');
                                }

                                // Optionally, set the location (for one specific place)
                                setNearbyLocation(data?.description)
                            }}

                            query={{
                                key: 'AIzaSyA8KBPjCEIBIU0ujqQ7bacaQ5-dK2bUi7E',
                                language: 'en',
                            }}
                            fetchDetails={true}
                            styles={{
                                textInputContainer: {
                                    backgroundColor: Color.white,
                                    width: '95%',
                                    // alignSelf: "center",
                                    borderWidth: 1,
                                    borderRadius: 10,
                                    paddingVertical: 3,
                                    borderColor: Color.white,
                                    alignItems: "center"
                                },
                                textInput: {
                                    height: 38,
                                    color: '#5d5d5d',
                                    fontSize: 14,
                                    backgroundColor: Color.white
                                },
                                predefinedPlacesDescription: {
                                    color: 'red',
                                },
                                listView: {
                                    width: '95%',
                                    // alignSelf: "center",
                                    borderWidth: 0.6,
                                    borderColor: Color.white
                                },
                                powered: {
                                    tintColor: '#fff'
                                },
                            }}
                        />


                        {nearbyPlaces?.length > 0 && (
                            <View style={{ marginTop: 20 }}>
                                <FlatList
                                    data={nearbyPlaces}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item, index }) => (
                                        <View style={{ width: deviceWidth * 0.92, flexDirection: "row", alignItems: "center", justifyContent: 'space-between', alignSelf: "center" }}>
                                            <View
                                                style={{
                                                    paddingHorizontal: 10, paddingVertical: 8,
                                                    backgroundColor: Color.primary,
                                                    marginBottom: 10,
                                                    borderRadius: 10,
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    // width: "45%",
                                                    justifyContent: "center",
                                                    flexWrap: "wrap",
                                                    position: "relative"
                                                }}
                                            >
                                                <Text style={{ color: '#fff', fontWeight: '500', fontFamily: FontText.light, }}>
                                                    {item.place_name}
                                                </Text>


                                                <TouchableOpacity onPress={() => removePlace(index)}
                                                    style={{
                                                        position: 'absolute',
                                                        top: -5,
                                                        right: -10,
                                                        backgroundColor: Color.white,
                                                        borderRadius: 20,
                                                        padding: 0,
                                                    }}>

                                                    <Image
                                                        source={Img.cancel}
                                                        style={{ width: 20, height: 20, resizeMode: "contain", tintColor: Color.black, }}
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                        </View>

                                    )}
                                />
                            </View>
                        )}
                    </View>

                    <View>
                        <Text style={styles.Owner}>Warden manager details</Text>
                        <TInput
                            placeholder='Name'
                            marginTop={5}
                            value={wardenName}
                            onChangeText={(text) => setWardenName(text)}

                        />
                        <TInput
                            placeholder='Phone no.'
                            marginTop={10}
                            value={wardenPhone}
                            onChangeText={(text) => setWardenPhone(text)}
                            keyboardType={'phone-pad'}
                            maxLength={10}
                        />
                    </View>
                    <View>
                        <Text style={[styles.Owner, { paddingBottom: 8 }]}>Food menu</Text>
                        <VegNonVegRadioButton selectedFoodOption={selectedFoodOption} onSelect={handleFoodOptionChange} />
                    </View>

                    <TouchableOpacity onPress={() => openModal('propertyImage')}>
                        <View style={{ marginTop: 10 }}>
                            <Text style={styles.logo}>Upload Property image </Text>
                        </View>

                        <View style={[styles.logoContainer, { marginTop: 10 }]}>
                            <View style={{ marginVertical: 15, alignSelf: "center" }}>

                                {propertyImage?.length <= 10 && propImgLoader ? <ActivityIndicator color={Color.primary} size={20} />
                                    :

                                    <>
                                        <Image
                                            style={styles.uploadImg}
                                            source={Img.upload}
                                        />
                                        <View style={{ marginVertical: 10 }}>
                                            <Text style={styles.uploadTxt}>Upload Image(upto 10)</Text>
                                        </View>
                                    </>
                                }

                            </View>
                        </View>



                    </TouchableOpacity>

                    <View style={{}}>
                        {Array.isArray(propertyImage) && propertyImage?.length > 0 && (
                            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
                                {propertyImage?.map((image, index) => {
                                    return (
                                        <View style={{ flexDirection: 'row' }}>

                                            <Image

                                                style={styles.uploadPropImg}
                                                source={{ uri: image }}
                                            />
                                            <TouchableOpacity onPress={() => removeImage(index)}
                                                style={{
                                                    position: 'absolute',
                                                    top: -10,
                                                    right: 0,
                                                    backgroundColor: 'white',
                                                    borderRadius: 20,
                                                    padding: 0,
                                                }}>

                                                <Image
                                                    source={Img.cancel}
                                                    style={{ width: 20, height: 20, resizeMode: "contain", tintColor: Color.black }}
                                                />
                                            </TouchableOpacity>
                                        </View>

                                    )
                                }

                                )}

                            </View>

                        )}

                    </View>

                    <View>
                        <View style={{ marginTop: 0 }}>
                            <Text style={styles.logo}>Upload Virtual video </Text>
                        </View>

                        <TouchableOpacity style={[styles.logoContainer, { marginVertical: 10 }]}
                            onPress={() => openModal('propertyVideo')}
                        >

                            <View style={{ marginVertical: propertyVideo ? 0 : 15, alignSelf: "center" }}>

                                {videoLoading ? (
                                    <View>
                                        <ActivityIndicator size={'large'} color={Color.primary} />
                                    </View>
                                ) : propertyVideo ? (

                                    <View style={{ borderRadius: 10, overflow: "hidden" }}>
                                        <Video
                                            source={{ uri: propertyVideo }}
                                            ref={videoRef}
                                            onBuffer={() => {
                                                console.log("Video is buffering");
                                            }}
                                            onError={(error) => {
                                                console.log("Video error:", error);
                                            }}
                                            style={styles.backgroundVideo}
                                            controls={true}
                                            repeat={false}
                                        />
                                    </View>

                                ) : (
                                    <>
                                        <Image
                                            style={styles.uploadImg}
                                            source={Img.upload}
                                        />
                                        <View style={{ marginVertical: 10 }}>
                                            <Text style={styles.uploadTxt}>Upload Video</Text>
                                        </View>
                                    </>
                                )}
                            </View>

                        </TouchableOpacity>
                    </View>
                    <View>
                        <View style={{ marginTop: 0 }}>
                            <Text style={styles.logo}>Upload Documents </Text>
                        </View>

                        <View style={[styles.logoContainer, { marginVertical: 10 }]}>
                            <View style={{ marginVertical: 15, alignSelf: "center" }}>
                                {selectedFile ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10, marginHorizontal: 20 }}>
                                        {selectedFile ? (

                                            <Image
                                                source={Img.doc}
                                                style={{ width: 90, height: 90, marginRight: 8, borderRadius: 10 }}
                                            />
                                        ) : (
                                            <Image
                                                source={Img.cancel}
                                                style={{ width: 50, height: 50, marginRight: 8 }}
                                            />
                                        )}
                                        <TouchableOpacity
                                        // onPress={() => setSelectedFile(null)} 
                                        // style={{ position: "absolute", bottom: 30, top: -10, left: -5, backgroundColor: Color.white, padding: 5, borderRadius: 50, width: 25, height: 25 }}
                                        >
                                            {/* <Image source={Img.cancel} style={{ width: 15, height: 15, tintColor: Color.black }} /> */}
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        onPress={handleFileSelection}
                                    > <Image
                                            style={styles.uploadImg}
                                            source={Img.upload}
                                        />
                                        <View style={{ marginVertical: 10 }}>
                                            <Text style={styles.uploadTxt}>Upload Documents</Text>
                                        </View>
                                    </TouchableOpacity>
                                )}

                            </View>
                        </View>
                    </View>
                    {selectedFile && <View style={styles.btn}>
                        <View style={styles.sunContent}>
                            <Text style={styles.doc}>{selectedFile ? `Document.${fileExtension}` : 'No document selected'}</Text>
                            <View style={styles.delContainer}>
                                <TouchableOpacity
                                    onPress={openFile}
                                >
                                    <Image
                                        source={Img.eye}
                                        style={styles.eyeImg}
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => setSelectedFile(null)}>
                                    <Image
                                        source={Img.dlt}
                                        style={styles.eyeImg}
                                    />
                                </TouchableOpacity>

                            </View>
                        </View>

                    </View>}
                </View>
                <PrimaryBtn
                    txt={'Submit'}
                    clr={Color.white}
                    bgcolor={Color.primary}
                    mgnBtm={10}
                    mgntop={40}
                    onPress={type === 'edit' ? hdEditproperty : hdSubmit}
                    loading={loader}
                />
            </ScrollView >

            <ImageSelectModal
                isVisible={isModalVisible}
                closeModal={closeModal}
                chooseCamera={chooseCamera}
                chooseImageFromGallery={chooseImageFromGallery}
            />
        </View >
    )
}

export default Createproperty

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    linearGradient: {
        // flex: 1,
        height: 105
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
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
        color: Color.white
    },
    setting: {
        width: 20,
        height: 20,
        resizeMode: "contain"
    },
    logo: {
        fontSize: 14,
        fontWeight: '500',
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: Color.black
    },
    body: {
        rowGap: 15,
        paddingLeft: '5%',
        paddingTop: 10
    },
    uploadImg: {
        width: 24,
        height: 24,
        resizeMode: "contain",
        alignSelf: "center"
    },
    uploadTxt: {
        fontSize: 14,
        fontWeight: '500',
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: '#7D7D7D',
        textAlign: "center"
    },
    logoContainer: {
        backgroundColor: Color.white,
        borderColor: '#E6E6E6',
        borderWidth: 2,
        borderStyle: 'dashed',
        width: '95%',
        borderRadius: 12,
    },
    Owner: {
        fontSize: 14,
        fontWeight: '500',
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: '#000'
    },
    add: {
        fontSize: 14,
        fontWeight: '500',
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: Color.primary,

    },
    dropdown: {
        width: '95%',
        height: 50,
        borderWidth: 0,
        borderRadius: 8,
        paddingHorizontal: 10,
        backgroundColor: Color.white
    },
    icon: {
        marginRight: 5,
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
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.light,
        lineHeight: 18,
        letterSpacing: 0.1
    },
    selectedTextStyle: {
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.light,
        lineHeight: 18,
        letterSpacing: 0.1,
        color: Color.clr73,
        paddingLeft: 8
    },
    iconStyle: {
        width: 30,
        height: 20,
        marginRight: 18
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
    },
    Monthly: {
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.medium,
        lineHeight: 24,
        letterSpacing: 0.1,
        color: '#101010'
    },
    nonAc: {
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.medium,
        lineHeight: 24,
        letterSpacing: 0.1,
        color: Color.clr73
    },
    input: {
        paddingVertical: 0,
        borderColor: Color.clr87,
        borderWidth: 1,
        borderRadius: 5,
        justifyContent: "center"
    },
    rytArrow: {
        width: 10,
        height: 15,
        resizeMode: "contain",
        marginRight: 5
    },
    deleteImg: {
        width: 16,
        height: 16,
        resizeMode: "contain",
        marginLeft: 5
    },
    content: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Color.white,
        width: '95%',
        borderRadius: 6,
        height: 50,
        paddingHorizontal: 15
    },
    nonVeg: {
        backgroundColor: '#ECECEC',
        width: '95%',
        height: 50,
        borderRadius: 6,
        justifyContent: "center",
        fontFamily: FontText.light
    },
    doc: {
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.medium,
        lineHeight: 20,
        color: Color.white
    },
    btn: {
        backgroundColor: '#757575',
        borderRadius: 12,
        paddingVertical: 15,
        width: '95%',
        paddingHorizontal: 15
    },
    eyeImg: {
        width: 20,
        height: 20,
        resizeMode: "contain",
        tintColor: Color.white,
        marginLeft: 10
    },
    sunContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    delContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: "auto"
    },
    nonActxt: {
        fontSize: 14,
        fontWeight: "500",
        fontFamily: FontText.medium,
        lineHeight: 24,
        color: '#101010',
        letterSpacing: 0.1
    },
    uploadImgNew: {
        width: deviceWidth - 48,
        height: 150,
        resizeMode: 'cover',
        borderRadius: 10
    },
    backgroundVideo: {
        width: 320,
        height: 180,
        resizeMode: 'stretch',
    },
    uploadBtn: {
        width: '95%', alignSelf: 'center', justifyContent: "center", flexDirection: 'row', alignItems: 'center',
        borderStyle: 'dashed', borderWidth: 1, borderRadius: 40, padding: 18, borderColor: '#888888', marginVertical: 10
    },
    inputSharing: {
        width: "95%",
        paddingVertical: 15,
        backgroundColor: Color.white,
        borderRadius: 10,
        paddingHorizontal: 10,
        fontWeight: "400",
        color: Color.clr73,
        fontFamily: FontText.light
    },
    uploadPropImg: {
        width: 60,
        height: 60,
        resizeMode: 'cover',
        borderRadius: 10,
        marginRight: 10
    }
})