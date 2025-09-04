import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    FlatList,
    Image,
} from 'react-native';
import { FontText } from '../utils/CustomFont';
import { Img } from '../utils/ImagePath';
import { Color } from '../utils/colors';

interface DropdownItem {
    label: string;
    value: string;
}

interface CustomDropdownProps {
    data: DropdownItem[];
    value: string | null;
    onChange: (value: string) => void;
    placeholder?: string;
    isFromOverview : boolean
}

const CustomDropdowns: React.FC<CustomDropdownProps> = ({
    data,
    value,
    onChange,
    placeholder = 'Select',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const heightAnim = useRef(new Animated.Value(0)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const dropdownRef = useRef<View>(null);
    const [itemHeight, setItemHeight] = useState(0);

    // Find the selected label
    const selectedItem = data.find(item => item.value === value);
    const displayText = selectedItem ? selectedItem.label : placeholder;

    // Calculate dynamic height based on number of items and item height
    const calculateDropdownHeight = () => {
        const maxVisibleItems = 5; // Maximum items to show before scrolling
        const itemCount = Math.min(data.length, maxVisibleItems);
        return itemCount * itemHeight;
    };

    const toggleDropdown = () => {
        if (isOpen) {
            closeDropdown();
        } else {
            openDropdown();
        }
    };

    const openDropdown = () => {
        setIsOpen(true);
        Animated.parallel([
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(heightAnim, {
                toValue: calculateDropdownHeight(),
                duration: 200,
                useNativeDriver: false,
            }),
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const closeDropdown = () => {
        Animated.parallel([
            Animated.timing(rotateAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(heightAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: false,
            }),
            Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start(() => setIsOpen(false));
    };

    const handleSelect = (itemValue: string) => {
        onChange(itemValue);
        closeDropdown();
    };

    const rotateInterpolate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    // Measure the height of a single item
    const onItemLayout = (event: LayoutChangeEvent) => {
        if (itemHeight === 0) {
            setItemHeight(event.nativeEvent.layout.height);
        }
    };

    return (
        <View style={styles.container} ref={dropdownRef}>
            <TouchableOpacity
                style={styles.dropdownButton}
                onPress={toggleDropdown}
                activeOpacity={0.7}>
                <Text style={styles.buttonText}>{displayText}</Text>
                <Animated.View
                    style={[
                        styles.iconContainer,
                        { transform: [{ rotate: rotateInterpolate }] },
                    ]}>
                    <Image
                        source={Img.collapse}
                        style={styles.icon}
                        resizeMode="contain"
                    />
                </Animated.View>
            </TouchableOpacity>

            <Animated.View
                style={[
                    styles.dropdownList,
                    {
                        maxHeight: calculateDropdownHeight(),
                        height: heightAnim,
                        opacity: opacityAnim,
                    },
                ]}>
                <FlatList
                    data={data}
                    scrollEnabled={data.length > 5}
                    keyExtractor={item => item.value}
                    
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.item,
                                value === item.value && styles.selectedItem,
                            ]}
                            onPress={() => handleSelect(item.value)}
                            onLayout={onItemLayout}>
                            <Text
                                style={[
                                    styles.itemText,
                                    value === item.value && styles.selectedItemText,
                                ]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 110,
        // zIndex: 1000,
    },
    dropdownButton: {
        flexDirection: 'row',
        alignItems: 'center',
        // justifyContent: 'space-between',
        backgroundColor: 'white',
        borderRadius: 100,
        paddingVertical: 10,
        // paddingHorizontal: 20,
        borderWidth: 0,
        borderColor: Color.black,
        marginLeft: "auto"
    },
    buttonText: {
        color: Color.black,
        fontSize: 12,
        fontFamily: FontText.regular,
        fontWeight: 400,
        lineHeight: 20,
        marginRight: 5
    },
    iconContainer: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        width: 16,
        height: 16,
        tintColor: Color.blue,
    },
    dropdownList: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        backgroundColor: 'white',
        borderRadius: 8,
        marginTop: 5,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        overflow: 'hidden',
        zIndex: 1
    },
    item: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: 'white',
    },
    selectedItem: {
        backgroundColor: '#F0F8FF',
    },
    itemText: {
        color: '#333',
        fontSize: 12,
        fontFamily: FontText.regular,
    },
    selectedItemText: {
        color: Color.black,
        fontWeight: '500',
    },
    separator: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginHorizontal: 10,
    },
});

export default CustomDropdowns;