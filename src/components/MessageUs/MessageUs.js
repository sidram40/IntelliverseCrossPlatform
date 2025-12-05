import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  TouchableOpacity,
  TextInput,
  Image,
  Text,
  ToastAndroid,
  Alert,
  Platform,
  ScrollView,
  Keyboard,
  useColorScheme,
} from "react-native";
import MessageUsStyle from "./MessageUsStyle";
import leftArrow from "../../images/left-arrow.png";
import CommonHeader from "../CommonHeader/CommonHeader";
import { MessageUsApi } from "../../utils/API";
import NetInfo from "@react-native-community/netinfo";
import { useSelector } from "react-redux";
import {
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";

const MessageUs = () => {
  const navigation = useNavigation()
  const [_MessageInput, setMessageInput] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const userDetails = useSelector((state) => state?.userDetails);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      setMsg("");
    });

    return unsubscribe; 
  }, [navigation]);

  const MessageSendApiHit = (text) => {
    console.log("MessageSendApiHit text", text);
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        console.log("MessageSendApiHit subscriberProductId", userDetails?.subscriberProductId, "zubscriberid:", userDetails?.subscriberId);
        MessageUsApi(text, userDetails.subscriberId, userDetails?.subscriberProductId)
          .then((response) => {
            console.log("MessageSendApiHit response", response);
            if (response?.errorCode === "0") {
              setMsg("");
              if (Platform.OS === "ios") {
                Alert.alert("Message send Successfully.");
              } else {
                ToastAndroid.show(
                  "Message send Successfully.",
                  ToastAndroid.SHORT
                );
              }
            } else if (!response?.success) {
              if (Platform.OS === "ios") {
                Alert.alert(
                  "Error!",
                  response?.message,
                  [{ text: "Ok" }],

                  {
                    cancelable: false,
                  }
                );
              } else {
                ToastAndroid.show(
                  "Please enter your message.",
                  ToastAndroid.SHORT
                );
              }
            }
          })
          .catch((error) => {
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        setLoading(false);
        Alert.alert("Error!", AppTexts.noInternetConnection, [{ text: "Ok" }], {
          cancelable: false,
        });
      }
    });
  };
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <>
      <SafeAreaView style={{ flex: 1 }}>
        <View
          style={{
            backgroundColor: isDarkMode ? "black" : "white",
            height: hp("7.2%"),
          }}
        >
          <CommonHeader navigation={navigation} notifiy={true} />
        </View>
        <View
          style={{
            backgroundColor: isDarkMode ? "black" : "#ECECEC",
            height: hp("100%"),
          }}
        >
          <ScrollView
            automaticallyAdjustKeyboardInsets={true}
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="interactive"
          >
            <View
              style={[
                MessageUsStyle.mainBox,
                { backgroundColor: isDarkMode ? "black" : "#1C74B6",  height: hp("6%")  },
              ]}
            >
              <View
                style={[
                  MessageUsStyle.arrowAndImage,
                  { justifyContent: "center", alignItems: "center"},
                ]}
              >
                <Text style={[MessageUsStyle.sendMsg, {marginRight: 0}]}>Contact Us</Text>
              </View>

              <View
                style={[
                  MessageUsStyle.innerMainView,
                  { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
                ]}
              >
                <Text
                  style={[
                    MessageUsStyle.sendUs_text,
                    { color: isDarkMode ? "white" : "black" },
                  ]}
                >
                  Send us a note, and we will get back to you.
                </Text>

                <View style={[MessageUsStyle.inputMainBox]}>
                  <TextInput
                    onSubmit={Keyboard.dismiss}
                    placeholder="Enter your message..."
                    placeholderTextColor="black"
                    onChangeText={(txt) => setMsg(txt)}
                    value={msg}
                    multiline={true}
                    numberOfLines={50}
                    style={[
                      MessageUsStyle.input,
                      {
                        height: Platform.OS === "ios" ? "100%" : "90%",
                        textAlignVertical: "top",
                      },
                    ]}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => MessageSendApiHit(msg)}
                  style={[MessageUsStyle.sendButton]}
                >
                  <Text style={[MessageUsStyle.sendText]}>Send</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
};

export default MessageUs;
