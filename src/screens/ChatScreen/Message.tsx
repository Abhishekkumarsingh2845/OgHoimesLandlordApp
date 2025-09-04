import { FlatList, Image, Modal, Platform, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Color } from '../../utils/colors';
import { Img } from '../../utils/ImagePath';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontText } from '../../utils/CustomFont';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from "react";
import io from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store';
import { ChatHistoryOfparticularGrp } from '../../redux/chat.slice';
import { SOCKET_URL } from '../../Config/Config';
import EmojiPicker, { type EmojiType } from 'rn-emoji-keyboard'
import ImageSelectModal from '../../components/ImageSelectModal';
import ImagePicker from 'react-native-image-crop-picker';
import Toast from 'react-native-toast-message';
import { Asset } from 'react-native-image-picker';
import { getUpload } from '../../redux/complaint.slice';
import { deviceWidth } from '../../utils/utli';
import Video, { VideoRef } from 'react-native-video';

interface Message {
  id: string;
  text: string;
  time: string;
  sentByMe: boolean;
  timestamp: string;
  msgType: 'text' | 'image' | 'video' | 'doc';
  imageUrl: string;
  message: string;
  roomid: string;
  senderType: string
}

const socket = io(SOCKET_URL);

const Message = ({ route }: any) => {
  // console.log("inside Message", JSON.stringify(route?.params));
  const flatListRef = useRef<FlatList>(null);
  const grpName = route?.params?.groupName;
  const insets = useSafeAreaInsets();

  const navigation = useNavigation();
  const [messages, setMessages] = useState<Message[]>([]);
  const userTemp = useSelector((state: RootState) => state.profile.userProfile);
  const userId = userTemp?.data?._id;
  const roomId = route?.params?._id;
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const isFocus = useIsFocused();
  const [media, setMedia] = useState<'image' | 'video'>('image');
  const [image, setImage] = useState<string>('');
  const videoRef = useRef<VideoRef>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);

  // Fetch messages
  const getMessages = async () => {
    try {
      const response = await dispatch(ChatHistoryOfparticularGrp({
        roomId,
        userId
      })).unwrap();

      if (response?.response?.data?.messages) {
        //  console.error("response messages:", JSON.stringify(response));
        setMessages(response?.response?.data?.messages?.map((msg: any) => ({
          ...msg,
          sentByMe: msg.sender === userId,
          msgType: msg.msgType || 'text'
        })));
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    if (isFocus) {
      getMessages();
    }
  }, [isFocus]);

  // Socket.io setup
  useEffect(() => {
    if (!roomId || !roomId) return;
    console.log("userid joinromm", roomId, roomId);

    socket.emit('joinRoom', { roomId, userId });

    // const handleNewMessage = (message: Message) => {
    //   if (message?.roomId === roomId) {
    //     setMessages(prev => [...prev, {
    //       ...message,
    //       sentByMe: message?.sender === userId
    //     }]);
    //   }
    // };

    // socket.on('receiveMessage', handleNewMessage);

    return () => {
      // socket.off('receiveMessage', handleNewMessage);
      // socket.emit('leaveRoom', { roomId, userId });
    };
  }, [roomId, userId]);

  useEffect(() => {
    socket.on("rev-msg", (newMessage: any) => {
      console.log("Received message:", newMessage);

      // if (newMessage?.roomId === roomId) {
      const formattedMessage: Message = {
        ...newMessage,
        id: Math.random().toString(),
        msgType: newMessage.msgType || 'text',
        // imageUrl: newMessage.imageUrl || '',
        time: new Date().toLocaleTimeString(),
        timestamp: newMessage.timestamp || new Date().toISOString(),
        sentByMe: newMessage.sender === userId,
      };

      setMessages(prevMessages => [...prevMessages, formattedMessage]);
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
      // }
    });

    return () => {
      socket.off("rev-msg");
    };
  }, [roomId, userId]);



  // Image handling
  const chooseCamera = () => {
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: media !== 'video',
    }).then(image => {
      handleImageUpload(image);
      closeModal();
    }).catch(console.error);
  };

  const chooseImageFromGallery = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: media !== 'video',
    }).then(image => {
      handleImageUpload(image);
      closeModal();
    }).catch(console.error);
  };

  const handleImageUpload = async (image: any) => {
    if (!image) return;
    setImagePreview(image.path);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: image.path,
        type: image.mime,
        name: `file_${Date.now()}.${image.mime.split('/')[1]}`,
      });

      const uploadResponse = await dispatch(getUpload(formData)).unwrap();
      console.log('inside uploadResponse>>>>', JSON.stringify(uploadResponse));

      if (uploadResponse?.status === 200) {
        setImage(uploadResponse?.response[0]);
        Toast.show({ type: 'success', text1: 'File uploaded successfully' });
      }
    } catch (error) {
      console.error('Upload error:', error);
      setImagePreview('')
      setImage('')
      Toast.show({ type: 'error', text1: 'Upload failed' });
    }
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setIsPopUpOpen(false);
  };

  // Message sending
  const handleSend = () => {
    if (!text.trim() && !image) return;

    let msgType: 'text' | 'image' | 'video' | 'doc' = 'text';
    let messageContent = text;
    let imageUrl = '';

    if (image) {
      const ext = image.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) {
        msgType = 'image';
        imageUrl = image;
        messageContent = image;
      } else if (['mp4', 'mov', 'avi', 'mkv'].includes(ext || '')) {
        msgType = 'video';
        imageUrl = image;
        messageContent = image;
      } else if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'].includes(ext || '')) {
        msgType = 'doc';
        imageUrl = image;
        messageContent = image;
      }

    }

    const newMessage: Message = {
      id: Math.random().toString(),
      time: new Date().toLocaleTimeString(),
      // sentByMe: true,
      timestamp: new Date().toISOString(),
      msgType: msgType,
      message: messageContent,
      imageUrl: imageUrl,
      senderType: 'LandLord'
    };

    socket.emit('send-msg', {
      ...newMessage,
      roomId,
      sender: userId
    }, (res: any) => {
      console.log("inside res", JSON.stringify(res));

    });
    // console.log("inside sendmsgf", newMessage);


    setMessages(prev => [...prev, newMessage]);
    setText('');
    setImage('');
    setTimeout(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }, 100);
  };

  const openModal = () => {
    setIsPopUpOpen(true);
  }

  // Render message item
  const renderItem = ({ item }: { item: Message }) => {
    const timeInIST = new Date(item.timestamp).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    });

    return (
      // <View style={[styles.messageContainer, item.sentByMe && (!item?.msgType === 'image') ? styles.sentMessage : styles.receivedMessage]}>
      <View style={[
        styles.messageContainer,
        item.sentByMe ? styles.sentMessage : styles.receivedMessage
      ]}>

        {item?.msgType === 'text' && (
          <TouchableOpacity style={{ backgroundColor: Color.primary, borderRadius: 4, padding: 5 }} onPress={openModal}>
            <Text style={item.sentByMe ? styles.sentText : styles.receivedText}>
              {item?.message}
            </Text>
          </TouchableOpacity>

        )}

        {item?.msgType === 'image' && item.message && (
          <Image
            source={{ uri: item?.message }}
            style={styles.mediaImage}
          />
        )}

        {item?.msgType === 'video' && item.imageUrl && (
          <Video
            source={{ uri: item?.message }}
            ref={videoRef}
            style={styles.mediaVideo}
            controls={false}
            resizeMode="cover"
          />
        )}

        <View style={[styles.timeContainer, item?.sentByMe ? styles.timeRight : styles.timeLeft]}>
          <Text style={styles.timestamp}>{timeInIST}</Text>
        </View>
        {/* {imagePreview && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: imagePreview }}
              style={styles.mediaImage}
            />
            <TouchableOpacity
              style={styles.removePreview}
              onPress={() => {
                setImagePreview('');
                setImage('');
              }}
            >
              <Text style={styles.removePreviewText}>×</Text> 
            </TouchableOpacity>
          </View>
        )} */}
      </View>
    );
  };

  return (
    <>
      <View style={styles.container}>
        <StatusBar
          backgroundColor={'transparent'}
          barStyle={'light-content'}
          translucent={true}
        />
        <LinearGradient colors={['#010101', '#484848']} style={styles.linearGradient}>
          <View style={[styles.header, { paddingTop: Platform.OS === 'ios' ? insets.top + 20 : insets.top + 40 }]}>
            <TouchableOpacity
              style={{ marginHorizontal: 15 }}
              onPress={() => navigation.navigate('HomeTabNavigator', { screen: 'Chat' })}
            >
              <Image source={Img.goback} style={styles.menu} />
            </TouchableOpacity>
            <View>
              <Text style={styles.leadTxt}>{grpName || 'Group'}</Text>
            </View>
          </View>
        </LinearGradient>

        <FlatList
          data={messages}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          style={styles.chatArea}
          contentContainerStyle={{ paddingBottom: 20 }}
          ref={flatListRef}
        />


        <View style={styles.inputArea}>
          <TouchableOpacity onPress={() => setIsOpen(!isOpen)}>
            <Image source={Img.emjo} style={[styles.menu, { tintColor: Color.primary }]} />
          </TouchableOpacity>

          <TextInput
            style={styles.inputs}
            placeholder="Type here......."
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity onPress={() => setIsModalVisible(!isModalVisible)}>
            <Image source={Img.md} style={[styles.menu, { tintColor: Color.primary }]} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSend}>
            <Image source={Img.send} style={[styles.menu, { tintColor: Color.primary, marginHorizontal: 10 }]} />
          </TouchableOpacity>
        </View>

        <EmojiPicker
          onEmojiSelected={(emoji) => setText(prev => prev + emoji.emoji)}
          open={isOpen}
          onClose={() => setIsOpen(false)}
        />
      </View>

      <ImageSelectModal
        isVisible={isModalVisible}
        closeModal={closeModal}
        chooseCamera={chooseCamera}
        chooseImageFromGallery={chooseImageFromGallery}
      />
      {isPopUpOpen && <>
        <View>
          <Modal
            animationType="slide"
            transparent={true}
            visible={isPopUpOpen}
            onRequestClose={closeModal}>
            <View style={styles.centeredView}>
              <View style={styles.modalView}>
                <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                  <Image source={Img.cancel} style={styles.closeIcon} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.btn} onPress={chooseCamera}>
                  <Text style={styles.delete}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { marginTop: 10, marginBottom: 20 }]} onPress={chooseImageFromGallery}>
                  <Text style={styles.delete}>Delete for me</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { marginTop: 10, marginBottom: 20 }]} onPress={chooseImageFromGallery}>
                  <Text style={styles.delete}>Delete for everyone</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </>}

    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  linearGradient: {
    height: Platform.OS === 'android' ? 120 : 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  chatArea: {
    flex: 1,
    padding: 16,
  },
  messageContainer: {
    // maxWidth: "100%",
    marginBottom: 10,
    padding: 10,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    // marginLeft: "auto"
  },
  sentMessage: {
    alignSelf: 'flex-end',
    // backgroundColor: '#DCF8C5', // green for sent
    padding: 8,
    margin: 6,
    borderRadius: 8,
  },
  // sentMessage: {
  //   alignSelf: "flex-end",
  //   backgroundColor: "#FFA500",
  // },
  // receivedMessage: {
  //   alignSelf: "flex-start",
  //   backgroundColor: "#F0F0F0",
  // },
  receivedMessage: {
    alignSelf: 'flex-start',
    // backgroundColor: '#FFFFFF', // white for received
    padding: 8,
    margin: 6,
    borderRadius: 8,
  },
  sentText: {
    color: "#000",
    fontSize: 14,
    fontFamily: FontText.light,
    textAlign: "center"
  },
  receivedText: {
    color: "#000",
  },
  timeContainer: {
    marginBottom: 5,
    marginTop: 0
  },
  timeRight: {
    alignSelf: 'flex-end',
  },
  timeLeft: {
    alignSelf: 'flex-end',
  },
  timestamp: {
    fontSize: 10,
    color: '#000',
    paddingRight: 5,
    fontFamily: FontText.light,
  },
  mediaImage: {
    width: deviceWidth * 0.5,
    height: 130,
    resizeMode: "cover",
    borderRadius: 10,
    marginBottom: 8,
  },
  mediaVideo: {
    width: deviceWidth * 0.5,
    height: 130,
    borderRadius: 10,
    marginBottom: 8
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    paddingHorizontal: 15,
    marginHorizontal: 8,
    borderRadius: 25,
    marginBottom: 30,
    borderColor: "#ddd",
    borderTopWidth: 1,
  },
  inputs: {
    flex: 1,
    marginStart: 5,
    height: 40,
  },
  previewContainer: {
    position: 'relative',
    marginRight: 10,
    marginBottom: 10,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  removePreview: {
    // position: 'absolute',
    // top: -8,
    // right: -8,
    // backgroundColor: 'red',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePreviewText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: "40%",
    alignSelf: "center",
    // width: 300,
    // height: 250,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 10,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  closeIcon: {
    width: 20,
    height: 20,
  },
  modalText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  btn: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: Color.primary,
    borderRadius: 6,
  },
  delete: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: "center"
  },
});

export default Message;