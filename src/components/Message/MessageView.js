import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  TouchableOpacity,
  View,
  Text,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  FlatList,
  Alert,
  ToastAndroid,
  useColorScheme,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";
import Colors from "../../utils/Colors";
import CommonHeader from "../CommonHeader/CommonHeader";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment/moment";
import { sendMsg,FetchMessagesAPI,GetChats ,GetChatId} from "../../utils/API";
import Clipboard from "@react-native-clipboard/clipboard";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import Loading from "react-native-whc-loading";
import {
  saveBooleanValue,
  mobileNumberFormatter,
  getConvertedDateTime
} from "../../utils/CommonFunctions";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

export const MessageView = ({ route }) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(false);
  const userDetails = useSelector((state) => state?.userDetails);
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const flatListRef = React.useRef(null);
  const [oracleTimezone, setOracleTimezone] = useState("");
  // Store oracleTimezone in local state when component mounts or route params change
  useEffect(() => {
    if (route?.params?.oracleTimezone) {
      setOracleTimezone(route?.params?.oracleTimezone);
      console.log("Stored oracleTimezone in local state:", route?.params?.oracleTimezone);
    }
  }, [route?.params?.oracleTimezone]);

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      const loadMessages = async () => {
        if (route?.params?.to && isActive) {
          setMessages([]); // Clear existing messages
          await fetchMessages();
        } else if (!route?.params?.to) {
          console.warn('No recipient phone number (to) found in route params');
        }
      };

      loadMessages();
      saveBooleanValue("isFocused", true);

      return () => {
        isActive = false;
        saveBooleanValue("isFocused", false);
      };
    }, [route?.params?.to, route?.params?.chatId])
  );

  const handleTextChange = (text) => {
    const emojiRegex =
      /[\u{1F000}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F300}-\u{1F5FF}]/gu;
    const filteredText = text.replace(emojiRegex, "");
    setMsg(filteredText);
  };

  const copyToClipboard = (text) => {
    Clipboard.setString(text);
    if (Platform.OS === "android") {
      ToastAndroid.show("Message copied.", ToastAndroid.SHORT);
    } else {
      Alert.alert("Message copied.");
    }
  };

  const fetchMessages = async () => {
    let chatId = route?.params?.chatId;
    const phoneNumber = route?.params?.to;
   // console.log("chatId", chatId);
   // console.log("phoneNumber", phoneNumber);
    try {
      setLoading(true);
      const networkState = await NetInfo.fetch();
      
      if (!networkState.isConnected) {
        throw new Error("No internet connection");
      }

      if (!chatId) {
        const object = {
          phoneNumber: phoneNumber,
          serviceNumber: userDetails?.serviceNumber
        };
       // console.log("object", object);
        const chatsResponse = await GetChats(object);
        
        if (chatsResponse?.errorCode !== '0') {
          Alert.alert(
            "Chat Error",
            "Unable to retrieve chat history. Please try again later.",
            [{ text: "OK", onPress: () => navigation.goBack() }]
          );
          return;
        }
        
        chatId = chatsResponse?.result?.recentChats[0]?.chatId;
        if (!chatId) {
          Alert.alert(
            "No Chat Found",
            "No previous chat history found. Starting a new conversation.",
            [{ text: "OK" }]
          );
          setMessages([]); // Clear messages
          return;
        }
      }

      const messagesResponse = await FetchMessagesAPI(chatId);
      if (messagesResponse?.errorCode !== '0') {
        Alert.alert(
          "Message Error",
          "Failed to load messages. Please try again.",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
        return;
      }

      setMessages(messagesResponse?.result?.custChats || []);
    } catch (error) {
      console.error("Error in fetchMessages:", error);
      Alert.alert(
        "Error",
        "Something went wrong while loading messages. Please try again.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } finally {
      setLoading(false);
    }
  };
  
  const sendMessage = async (msg) => {
    if (!msg.trim()) return;
    
    const currentDate = new Date();
    const newMessage = {
      Content: msg,
      inOut: "OUT",
      messageDate: currentDate.toISOString(),
      messageDateLocal: currentDate.toISOString(),
    };

    // Update local state immediately
    setMessages(prevMessages => [...prevMessages, newMessage]);
    setMsg(""); // Clear input field right away
    
    // Scroll to bottom after adding new message
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const object = {
        subscriberProductId: userDetails?.subscriberProductId,
        from: route?.params?.from, 
        to: route?.params?.to,
        text: msg,
      };
      let response = await sendMsg(object);
      if (response === 200) {
        // Don't fetch messages immediately after sending
        // Let the local state show the message
        // The next fetch (polling or refresh) will sync with server
      } else {
        Alert.alert('Error', 'Failed to send message');
        setMessages(prevMessages => prevMessages.filter(m => m.Content !== msg));
      }
    } catch (error) {
      console.log("err--->", error);
      Alert.alert('Error', 'Failed to send message');
      setMessages(prevMessages => prevMessages.filter(m => m.Content !== msg));
    }
  };

  const extractTextFromHTML = (htmlContent) => {
    if (htmlContent.includes('<!doctype html>') || htmlContent.includes('<html>')) {
      const match = htmlContent.match(/<p style="text-align: left;.*?">(.*?)<\/p>/);
      if (match && match[1]) {
        return match[1];
      }
      return htmlContent.replace(/<[^>]*>/g, '').trim();
    }
    return htmlContent;
  };

  const renderMessage = ({ item }) => {
    const displayContent = extractTextFromHTML(item.Content);
    const messageDate = getConvertedDateTime(item.messageDateLocal, oracleTimezone);
    
    return (
      <TouchableOpacity
        onPress={() => copyToClipboard(displayContent)}
        style={[
          {
            width: "100%",
            alignItems: item?.inOut === "OUT" ? "flex-end" : "flex-start",
            marginLeft: item?.inOut === "IN" ? 14 : 0,
          },
        ]}
      >
        <View
          style={{
            backgroundColor: item?.inOut === "OUT" ? "#209fda" : "#dadada",
            color: "#0000",
            borderRadius: 7,
            textAlign: "center",
            minWidth: 50,
            width: "auto",
            maxWidth: "75%",
            minHeight: 40,
            padding: 7,
            justifyContent: "center",
            alignItems: item?.inOut === "OUT" ? "flex-end" : "flex-start",
            marginBottom: 5,
            marginRight: 14,
          }}
        >
          <Text
            style={{
              color: item?.inOut === "OUT" ? "#fff" : "#010101",
              width: "auto",
              fontSize: 14,
              fontWeight: "400",
            }}
          >
            {displayContent}
          </Text>
        </View>
        <Text
          style={{
            color: "#666",
            fontSize: 11,
            marginBottom: 15,
            marginRight: 14,
            textAlign: item?.inOut === "OUT" ? "right" : "left",
          }}
        >
          {messageDate}
        </Text>
      </TouchableOpacity>
    );
  };

  const isDarkMode = useColorScheme() === 'dark';
  
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
    >
      <KeyboardAvoidingView
        style={{ flexGrow: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 45 : 20}
      >
        <View
          style={{
            backgroundColor: isDarkMode ? "black" : "white",
            height: hp("7.2%"),
          }}
        >
          <CommonHeader navigation={navigation} notifiy={true} />
        </View>

        <View
          style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#1C74B6" }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              height: hp("6%"),
              marginLeft: 10,
              marginRight: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                navigation?.goBack();
              }}
              style={{
                padding: 8,
                height: 50,
                width: 60,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Image
                style={{ paddingLeft: 15, width: 18, height: 18 }}
                source={require("../../images/left-arrow.png")}
              />
            </TouchableOpacity>

            <Text
              style={{
                color: "#FFFFFF",
                textAlign: "center",
                fontSize: 18,
                fontWeight: "600",
                marginLeft: wp("18%"),
                fontWeight: "bold",
              }}
            >
              {(() => {
                const name = route?.params?.contactName?.trim();               
                if (name && name !== "Unknown Caller") {
                  return name;
                }
                return mobileNumberFormatter(route?.params?.to || "") || "Unknown";
              })()}
            </Text>
          </View>

          <View
            style={{
              flex: 1,
              backgroundColor: isDarkMode ? "black" : "#ECECEC",
            }}
          >
            <FlatList
              ref={flatListRef}
              data={[...messages].sort((a, b) => new Date(a.messageDate) - new Date(b.messageDate))}
              renderItem={renderMessage}
              keyExtractor={(item, index) => index.toString()}
              contentContainerStyle={{ paddingVertical: 10 }}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            <View
              style={{
                width: wp("96%"),
                bottom: 10,
                elevation: 6,
                marginLeft: wp("2%"),
                marginRight: wp("2%"),
                shadowColor: "rgba(56, 56, 56, 0.4)",
                shadowOpacity: 1,
                shadowRadius: 3,
                shadowOffset: {
                  height: 1,
                  width: 1,
                },
                maxHeight: 100,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 10,
                  borderWidth: 0.5,
                  backgroundColor: "#ffff",
                  borderColor: "#ffff",
                  paddingLeft: 10,
                  minHeight: 45,
                  maxHeight: 100,
                }}
              >
                <TextInput
                  style={{
                    fontSize: 14,
                    width: wp("80%"),
                    color: isDarkMode ? "black" : "#5C5D5F",
                    maxHeight: 100,
                    padding: 2
                  }}
                  onChangeText={(text) => handleTextChange(text)}
                  value={msg}
                  multiline={true}
                  placeholder="Your message..."
                  placeholderTextColor={isDarkMode ? "black" : "#5C5D5F"}
                />
                <TouchableOpacity
                  onPress={() => {
                    msg !== "" && sendMessage(msg);
                  }}
                >
                  <Image
                    source={require("../../images/messageBtn.png")}
                    style={{
                      right: 10,
                      width: 20,
                      height: 20,
                    }}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Loading
        style={{
          justifyContent: "center",
        }}
        loading={isLoading}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    backgroundColor: Colors.primaryColor,
  },
});
