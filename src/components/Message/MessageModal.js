import React, { useMemo, useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Modal,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  ToastAndroid,
  Platform,
  PermissionsAndroid,
  Linking,
  useColorScheme,
} from "react-native";
import { setObjectData } from "../../redux/actions";
import { useDispatch, useSelector } from "react-redux";
import { sendMsg, listChatAdd } from "../../utils/API";
import { useNavigation } from "@react-navigation/native";
import moment from "moment/moment";
import Contacts from "react-native-contacts";
import Contact from "../ContactComponent/Contact";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import {
  validDialedNumber,
  validatePhoneNumber,
} from "../../utils/CommonFunctions";
import Loading from "react-native-whc-loading";
const MessageModal = ({ toggleAdContactModal, route }) => {
  const navigation = useNavigation();
  const {FullPhone} = useSelector((state) => {
    return state.userDetails;
  });
  const userDetails = useSelector((state) => state?.userDetails);
  useEffect(() => {
  }, [userDetails]);

  const [contacts, setContacts] = useState([]);
  const [sendbtn, setSendBtn] = useState(false);
  let _currentRoute = route?.params?.to;
  const [firstNameInput, onChangeFirstNameInput] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [from, setFrom] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [listShow, setListShow] = useState(false);
  const [dataApi, setDataApi] = useState([]);

  const dispatch = useDispatch();

  const isDarkMode = useColorScheme() === 'dark';

  const fetchContacts = async () => {
    const contacts = await Contacts.getAll();

    const con = contacts.sort((a, b) => {
      if (a.givenName < b.givenName) {
        return -1;
      }
      if (a.givenName > b.givenName) {
        return 1;
      }
      return 0;
    });
    setContacts(con);
  };

  const handleTextChange = (text) => {
    const emojiRegex =
      /[\u{1F000}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F300}-\u{1F5FF}]/gu;
    const filteredText = text.replace(emojiRegex, "");

    setMsg(filteredText);
  };

  const handleTextChangePhone = (text) => {
    const filteredText = text.replace(/\D/g, "");
    setPhone(filteredText);
  };

  const loadContacts = () => {
    setLoading(true);
    if (Platform.OS === "ios") {
      Contacts.requestPermission()
        .then((permission) => {
          if (permission === "authorized") {
            setLoading(false);
            fetchContacts();
          } else {
            Alert.alert(
              "Alert!",
              "Seems Contacts access is not allowed. Please go to the App Settings and allow access for Contacts",
              [
                { text: "Cancel", onPress: () => setLoading(false) },
                { text: "Ok", onPress: () => Linking.openSettings() },
              ],
              { cancelable: false }
            );
          }
        })
        .catch((error) => {
          setLoading(false);
        });
    } else {
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS)
        .then((permission) => {
          if (permission === "granted") {
            fetchContacts();
          } else {
            Alert.alert("Permission to access contacts was denied");
          }
          setLoading(false);
        })
        .catch(() => {
          Alert.alert("Permission to access contacts was denied");
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const keyExtractor = (item, idx) => {
    return item?.recordID?.toString() || idx.toString();
  };
  const renderItemContact = ({ item, index }) => {
    return (
      <Contact
        contact={item}
        onPress={() => {
          listShow
            ? setListShow(false)
            : (toggleAdContactModal(),
              navigation.navigate("messageView", {
                to: item?.phoneNumbers[0]?.number,
                name: item?.givenName + " " + item?.familyName,
              }));
          onChangeFirstNameInput(item?.givenName + " " + item?.familyName);
          const phoneee =  validatePhoneNumber(item?.phoneNumbers[0]?.number)
          setPhone(phoneee.phonrDialNumber);
        }}
      />
    );
  };

  // useMemo(() => {
  //   if (!_currentRoute) return;
  //   const listApi = async () => {
  //     let res = await listChatAdd(CustomerId, "GAS/sms/list", {
  //       phone: route?.params?.to,
  //     });

  //     dataMsg(res?.data);
  //   };

  //   listApi();
  // }, [_currentRoute]);

  const dataMsg = (data) => {
    let testDate = {};
    let arr = [];
    if (Array.isArray(data)) {
      data.forEach((_value) => {
        let formatedDate = moment(_value.CreatedOn).format("DD MMM YYYY");
        if (testDate[formatedDate]) {
          testDate[formatedDate] = [...testDate[formatedDate], _value];
        } else {
          testDate[formatedDate] = [_value];
        }
      });

      arr.push(testDate);
      setDataApi(arr);
      dispatch(setObjectData(arr));
    }
  };

  const showErrorMessage = () => {
    if (Platform.OS === "android") {
      ToastAndroid.show("Please enter valid number.", ToastAndroid.SHORT);
      setLoading(false);
      setSendBtn(false);
    } else {
      Alert.alert("Alert!", "Please enter valid number.", [{ text: "Ok" }], {
        cancelable: false,
      });
      setLoading(false);
      setSendBtn(false);
    }
  };
  const sendMessage = async (msg) => {
    const { phonrDialNumber, status } = validatePhoneNumber(phone);
    if (phone === "") {
      showErrorMessage();
    } else if (!validatePhoneNumber(phone).status) {
      showErrorMessage();
    } else if (msg?.trim() === "") {
      if (Platform.OS === "android") {
        ToastAndroid.show("Please type message.....", ToastAndroid.SHORT);
      } else {
        Alert.alert("Alert!", "Please type message.....", [{ text: "Ok" }], {
          cancelable: false,
        });
      }
    } else {
      let phonenumber = validDialedNumber(phonrDialNumber)
        ? phonrDialNumber 
        : `1${phonrDialNumber}`;
      let object = {
        from: userDetails?.serviceNumber || FullPhone,
        to: phonenumber,
        text: msg,
       // to_name: firstNameInput || FullPhone,
      };

      try {
        setLoading(true);
        setSendBtn(true);
        let response = await sendMsg(object);
        if (response === 200) {
          // let chatResponse = await listChatAdd(CustomerId, "GAS/sms/list", {
          //   phone: phonenumber,
          // });
          
         // dataMsg(chatResponse.data);
          setMsg("");
          
          navigation.navigate("MessageView", {
            to: phonenumber,
            name: firstNameInput || phonenumber,
            messagefromMessageModal: msg
          });

          setListShow(false);
          toggleAdContactModal();
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
        Alert.alert("Error", "Failed to send message. Please try again.");
      }
    }
  };

  const contactListShow = () => {
    setListShow(true);
  };

  const messageView = (item) => {
    setListShow(false);
    navigation?.navigate("MessageView", {
      to: item?.to,
      name: item?.name,
      messagefromMessageModal: item?.text,
    });
  };

  return (
    <>
      <Modal
        style={{ zIndex: 1050, position: "relative" }}
        transparent={true}
        onRequestClose={() => {
          listShow ? setListShow(false) : toggleAdContactModal();
        }}
      >
        <KeyboardAvoidingView
          style={{
            flex: 1,
          }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 10}
        >
          {listShow ? (
            <View
              style={{
                marginTop: Platform.OS === "ios" ? "35%" : "22%",
                borderTopLeftRadius: 15,
                borderTopRightRadius: 15,
                padding: "5%",
                backgroundColor: "#FCFCFC",
                width: "100%",
                height: hp("100%"),
              }}
            >
              <TouchableOpacity
                style={{ width: wp("15%"), height: hp("3%") }}
                onPress={() => {
                  setListShow(false);
                }}
              >
                <Text
                  style={{
                    color: "#454545",
                    fontSize: 14,
                    fontWeight: "normal",
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <FlatList
                data={contacts}
                renderItem={renderItemContact}
                keyExtractor={keyExtractor}
              />
            </View>
          ) : (
            <View
              style={{
                backgroundColor: "#FCFCFC",
                flex: Platform.OS === "android" ? 1 : 0,
                height: Platform.OS === "ios" ? "85%" : 0,
                marginTop: Platform.OS === "ios" ? "35%" : "22%",
                borderTopLeftRadius: 15,
                borderTopRightRadius: 15,
              }}
            >
              <TouchableOpacity
                style={{ padding: "5%" }}
                onPress={() => {
                  toggleAdContactModal();
                }}
              >
                <Text
                  style={{
                    color: "#454545",
                    fontSize: 14,
                    fontWeight: "normal",
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: "#1C74B6",
                    fontSize: 22,
                    fontWeight: "bold",
                  }}
                >
                  New Message
                </Text>
              </View>

              <View style={styles.flatListMainBox}>
                <Text
                  style={{
                    color: "#1E2022",
                    fontSize: 16,
                    fontWeight: "500",
                    marginLeft: 2,
                  }}
                >
                  {"To:" + ""}
                </Text>
                <TextInput
                  editable={true}
                  style={styles.textInputStyle1}
                  keyboardType={
                    Platform.OS === "ios" ? "number-pad" : "numeric"
                  }
                  maxLength={12}
                  onChangeText={(text) => handleTextChangePhone(text)}
                  value={phone}
                  autoCapitalize={"none"}
                  placeholderTextColor={"#1E2022"}
                />
                {/* <TouchableOpacity
                  onPress={() => {
                    contactListShow();
                  }}
                  style={{
                    borderRadius: 20,
                    borderWidth: 0.5,
                    borderColor: "#1C74B6",
                    justifyContent: "center",
                    alignItems: "center",
                    height: 18,
                    width: 18,
                    left: -10,
                  }}
                >
                  <Image
                    source={require("../../images/plus.png")}
                    style={{ height: 12, width: 12, tintColor: "#1C74B6" }}
                  />
                </TouchableOpacity> */}
              </View>

              <View
                style={{
                  maxHeight: 100,
                  position: "absolute",
                  bottom: Platform.OS === "android" ? 20 : 45,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 10,
                  borderWidth: 0.5,
                  backgroundColor: "#FFFFFF",
                  borderColor: "#ffff",
                  paddingLeft: 10,
                  alignSelf: "center",
                  width: hp("45%"),
                  elevation: 6,
                  shadowColor: "rgba(56, 56, 56, 0.4)",
                  shadowOpacity: 1,
                  shadowRadius: 3,
                  shadowOffset: {
                    height: 1,
                    width: 1,
                  },
                }}
              >
                <TextInput
                  style={{
                    flex: 1,
                    color: isDarkMode ? "black" : "#5C5D5F",
                    maxHeight:100
                  }}
                  onChangeText={(text) => handleTextChange(text)}
                  value={msg}
                  multiline={true}
                  placeholder="Your message..."
                  placeholderTextColor={isDarkMode ? "black" : "#5C5D5F"}
                />
                <TouchableOpacity onPress={() => sendMessage(msg)}>
                  {sendbtn ? (
                    <Image
                      source={require("../../images/messageBtn.png")}
                      style={{
                        margin: 10,
                        width: 20,
                        height: 20,
                      }}
                    />
                  ) : (
                    <Image
                      source={require("../../images/messageBtn.png")}
                      style={{
                        margin: 10,
                        width: 20,
                        height: 20,
                      }}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Loading
            style={{
              flex: 1,
              justifyContent: "center",
            }}
            loading={isLoading}
          />
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  flatListMainBox: {
    flexDirection: "row",
    width: "90%",
    marginTop: "5%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    justifyContent: "space-evenly",
    alignItems: "center",
    borderRadius: 10,
    paddingLeft: "5%",
    paddingRight: "5%",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },

  textInputStyle1: {
    fontSize: 18,
    height: hp("6%"),
    width: hp("33%"),
    color: "#1E2022",
    marginLeft: 20,
  },

  list: {
    flex: 1,
  },
});
export default MessageModal;
