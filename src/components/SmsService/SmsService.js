import React, { useEffect, useState } from "react";
import {
  SafeAreaView, View, TouchableOpacity, Image, Text, ToastAndroid, Alert, Platform, ScrollView, useColorScheme,
} from "react-native";
import SmsServiceStyle from "./SmsServiceStyle";
import leftArrow from "../../images/left-arrow.png";
import CommonHeader from "../CommonHeader/CommonHeader";
import { EnableSmsApi, MessageUsApi } from "../../utils/API";
import NetInfo from "@react-native-community/netinfo";
import { useSelector } from "react-redux";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";
import checkImg from "../../images/checkbox.png";
import uncheckImg from "../../images/uncheckbox.png";
import { Show_Toast, mobileNumberFormatter } from "../../utils/CommonFunctions";
const SmsService = ({ route }) => {
  const navigation = useNavigation();
  const [_MessageInput, setMessageInput] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const userDetails = useSelector((state) => state?.userDetails);
  const [checkBoxState, setCheckBoxState] = useState(false);
  const { CompanyName, Name, Number, Email, CustomerId, CQid } = route?.params;

  const setCheckBox = () => {
    setCheckBoxState(!checkBoxState);
  };



  console.log(route, "=======route this")

  const hitEnableSmsApi = (text) => {
    if (checkBoxState) {
      setLoading(true);
      NetInfo.fetch().then((state) => {
        if (state.isConnected) {
          EnableSmsApi(userDetails?.CustomerId)
            .then((response) => {
              if (response?.success) {
                Show_Toast("Your request has been submitted successfully.");
                navigation.navigate("MessageRecents");
              } else if (!response?.success) {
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
          Alert.alert(
            "Error!",
            AppTexts.noInternetConnection,
            [{ text: "Ok" }],
            {
              cancelable: false,
            }
          );
        }
      });
    } else {
      Show_Toast("Please agree to avail sms services!");
    }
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
                SmsServiceStyle.mainBox,
                { backgroundColor: isDarkMode ? "black" : "#1C74B6" },
              ]}
            >
              <View
                style={[
                  SmsServiceStyle.arrowAndImage,
                  { justifyContent: "space-between" },
                ]}
              >
                <TouchableOpacity
                  style={{ paddingLeft: 35 }}
                  onPress={() => navigation.goBack()}
                >
                  <Image
                    source={leftArrow}
                    resizeMode="stretch"
                    style={{ padding: 8 }}
                  />
                </TouchableOpacity>
                <Text style={[SmsServiceStyle.sendMsg]}>
                  Enable SMS Service
                </Text>
                <TouchableOpacity></TouchableOpacity>
              </View>

              <View
                style={[
                  SmsServiceStyle.innerMainView,
                  { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
                ]}
              >
                <View style={[SmsServiceStyle.inputMainBox]}>
                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { backgroundColor: "white" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "600",
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "50%",
                        fontSize: 14
                      }}
                    >
                      Name
                    </Text>

                    <Text
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "55%",
                        fontSize: 15
                      }}
                    >
                      {Name}
                    </Text>
                  </View>
                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { marginTop: 4, backgroundColor: "white" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "600",
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "50%",
                        fontSize: 14
                      }}
                    >
                      Company Name
                    </Text>
                    <Text
                      numberOfLines={CompanyName.length > 25 ? 2 : 1}
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "55%",
                        fontSize: 15
                      }}
                    >
                      {CompanyName}
                    </Text>
                  </View>


                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { marginTop: 4, backgroundColor: "white" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "600",
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "50%",
                        fontSize: 14
                      }}
                    >
                      Gas Queue ID
                    </Text>
                    <Text
                      numberOfLines={CompanyName.length > 25 ? 2 : 1}
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "55%",
                        fontSize: 15
                      }}
                    >
                      {CQid || ""}
                    </Text>
                  </View>



                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { marginTop: 4, backgroundColor: "white" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "600",
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "50%",
                        fontSize: 14
                      }}
                    >
                      GAS Number
                    </Text>
                    <Text style={{ color: isDarkMode ? "black" : "#5D6066", fontSize: 15 }}>
                      {mobileNumberFormatter(Number)}
                    </Text>
                  </View>

                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { marginTop: 4, backgroundColor: "white" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "600",
                        color: isDarkMode ? "black" : "#5D6066",
                        width: "50%",
                        fontSize: 14
                      }}
                    >
                      Email
                    </Text>

                    <Text style={{ color: isDarkMode ? "black" : "#5D6066", fontSize: 15 }}>
                      {Email}
                    </Text>
                  </View>

                  <View
                    style={[
                      SmsServiceStyle.viewconatiner1,
                      { marginTop: 4, backgroundColor: "white", alignItems: "center", gap: 5 },
                    ]}
                  >



                    {
                      checkBoxState ?

                        <TouchableOpacity onPress={() => setCheckBox(!checkBoxState)}>
                          <Image
                            source={checkImg}
                            style={{
                              height: 25,
                              width: 25,

                              tintColor: checkBoxState ? null : '#CDCECD'
                            }}
                          />
                        </TouchableOpacity>

                        :
                        <TouchableOpacity onPress={() => setCheckBox(!checkBoxState)} style={{ width: 25, height: 25, borderWidth: 2, borderColor: "#CDCECD" }} />
                    }



                    <Text style={{ color: isDarkMode ? "black" : "black", alignSelf: "center", padding: 5 }}>
                      I agree to avail the sms services on my above GAS number.
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[SmsServiceStyle.sendButton]}
                  onPress={() => hitEnableSmsApi()}
                >
                  <Text style={[SmsServiceStyle.sendText]}>Submit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
};

export default SmsService;
