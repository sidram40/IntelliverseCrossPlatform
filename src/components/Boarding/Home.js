import React, { useEffect, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  Image,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Alert,
  BackHandler,
  Modal,
  Platform,
  Linking,
  ToastAndroid,
  AppState,
  useColorScheme,
  Dimensions
} from "react-native";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import Colors from "../../utils/Colors";
import CommonHeader from "../CommonHeader/CommonHeader";
import {
  getSingleStatusDetail,
  getSipCallregister,
  HomeListSearch,
  MessageApi,
  _insert_update_Status,
} from "../../utils/API";
import { useDispatch, useSelector } from "react-redux";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import NetInfo from "@react-native-community/netinfo";
import Loading from "react-native-whc-loading";
import { statusListApi } from "../../utils/API";
import Contacts from "react-native-contacts";
import Search from "../../images/search-icon.png";
import { TextInput } from "react-native-gesture-handler";
import moment from "moment";
import {
  setHomeInfo,
  setResponse,
  setSipData,
  setStatusList,
  setUpdStatus,
  setNotificationCount,
} from "../../redux/actions";
import Sip, { toggleDebugging } from "@khateeb00/react-jssip";

import messaging from "@react-native-firebase/messaging";
import { getRoute, navigationReference } from "../../utils/NotificationHandler";
import { saveBooleanValue } from "../../utils/CommonFunctions";
import { openSettings, requestNotifications } from 'react-native-permissions'

let activeScreen = true;
let localPayloadTime = "all_time"

const Home = () => {
  //toggleDebugging(true);
  const dispatch = useDispatch();
  const flatListRef = useRef(null);
  const route = useRoute();
  const userDetails = useSelector((state) => state.userDetails);
  const customerId = useSelector((state) => state.customerId);
  const features = useSelector((state) => state.features);
  const updstatus = useSelector((state) => state.updStatus);
  const isResponse = useSelector((state) => state.isResponse);
  const navigation = useNavigation();
  const [isLoading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [openMessage, setOpenMessage] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [items, setItems] = useState([]);
  const [openmessage, setOpenmessage] = useState(false);
  const [searchResponse, setsearchResponse] = useState("");
  const [shouldShow, setShouldShow] = useState(false);
  const [search, setSearch] = useState("");
  const setStatus = useSelector((state) => state.setStatus);
  const [appState, setAppState] = useState(AppState.currentState);
  const home = useSelector((state) => state?.home);
  const [count, setCount] = useState(30);
  const isSmsEnabled = useSelector((state) => state?.isSmsEnabled);
  const isPhoneEnabled = useSelector((state) => state?.isPhoneEnabled);
  const notificationCount = useSelector((state) => state.notificationCount);
  const {
    label: message,
    key: current,
    page: pageNumber,
    loader: loadingg,
    startNumber: startNumber,
  } = home;
  const [forceUpdate, setForceUpdate] = useState(0);
  const lastFetchTimeRef = useRef(Date.now());

  let listingArray = [
    { label: "Today", key: "today" },
    { label: "Yesterday", key: "yesterday" },
    { label: "Last 7 days", key: "last_week" },
    { label: "This Month", key: "this_month" },
    { label: "Last Month", key: "last_month" },
    { label: "All Time", key: "all_time" },
  ];
  useEffect(() => {
    navigationReference(navigation);
    dispatch(setHomeInfo({ 
      label: "All Time", 
      key: "all_time",
      loader: "true",
      page: 1,
      startNumber: 1
    }));
    getRoute(route);
    

  }, []);

  useFocusEffect(
    React.useCallback(() => {
      saveBooleanValue("isHomeFocused", true);
      return () => {
        saveBooleanValue("isHomeFocused", false);
      };
    }, [])
  );
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      scrollToTop();

      if (
        remoteMessage?.data?.Type === "NEW_NOTES" &&
        current !== "last_month" &&
        current !== "yesterday"
      )
        scrollToTop();
    });
    return unsubscribe;
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      // When screen comes into focus, check if we have existing data
      if (isResponse?.noteList?.length > 0) {
        // Force a re-render with existing data
        dispatch(setResponse([...isResponse.noteList]));
      } else {
        // If no data, fetch it
        MessageListApiHit(current, "N", "default");
      }
      
      // Cleanup when screen loses focus
      return () => {
        setIsRefreshing(false);
        setLoading(false);
      };
    }, [])  // Empty dependency array since we only want this on focus
  );

  useFocusEffect( 
    React.useCallback(() => {
      // When screen comes into focus, always fetch fresh data
      MessageListApiHit(current, "N", "default");
      callStatusListApi();
      HomeCurrentStatusDropDownApi();
      
      // Reset any existing search state
      setShouldShow(false);
      setSearch("");
      
      return () => {
        // Cleanup when screen loses focus
        setIsRefreshing(false);
        setLoading(false);
      };
    }, [current]) // Add current as dependency to re-run when it changes
  );

  // Add this effect to handle the forceUpdate changes
  useEffect(() => {
    if (isResponse?.noteList?.length > 0) {
      dispatch(setResponse([...isResponse.noteList]));
    }
  }, [forceUpdate]);

  // Single useEffect to handle both current and startNumber changes
  useEffect(() => {
    if (current || startNumber) {
      MessageListApiHit(current, "N", "default");
    }
  }, [current, startNumber]); // Only call when either of these actually change

  // Update the AppState effect
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === "active") {
        // Only fetch if we've been in background for a while
        const now = Date.now();
        if (now - lastFetchTimeRef.current > 5000) { // 5 seconds threshold
          MessageListApiHit(current, "N", "default");
          lastFetchTimeRef.current = now;
        }
      }
    };
    
    const appStateSubscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => {
      appStateSubscription.remove();
    };
  }, [appState]);

  useFocusEffect(
    React.useCallback(() => {
      activeScreen = true;
      const backAction = () => {
        if (!activeScreen) return;
        BackHandler.exitApp();
        return true;
      };
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction
      );
      return () => {
        activeScreen = false;
        backHandler.remove();
      };
    }, [])
  );

  useEffect(() => {
    if (userDetails && userDetails?.subscriberProductId) {
      HomeCurrentStatusDropDownApi(userDetails?.subscriberProductId);
    }
  }, [userDetails]);

  const GetContacts = (phone, contactId,caller, email, company, FirstName, LastName, isFromCallNotes = "") => {
    navigation.navigate('ContactDetails', {
      contact: {
        phoneNumber: phone,
        contactId: contactId,
        caller: caller,
        email: email,
        company: company,
        name: FirstName,
        lastName: LastName,
        isFromCallNotes: isFromCallNotes
      }
    });
  };

  const scrollToTop = () => {
    flatListRef?.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  useEffect(() => {
    if (customerId) {
      sipCallResister();
    }
  }, [customerId]);

  const sipCallResister = () => {
    if (!customerId || (typeof customerId === "string" && customerId.trim().length === 0)) {
      console.log('Skipping SIP registration: missing customerId', customerId);
      return;
    }
    console.log('=== Starting SIP Registration Process ===');
    getSipCallregister(customerId).then((resp) => {
     if (resp.success === true) {
        dispatch(setSipData(resp.data));
        const data = resp.data;

    console.log('SIP Configuration:', {
        websocket: data.wss_url === null ? "" : data.wss_url,
        turn_username: data.turn_username,
        turn_password: data.turn_password,
        username: data.extension,
        domain: data.domain,
        stun_url: data.stun_url === null ? "" : data.stun_url,
        turn_url: data.turn_url === null ? "" : data.turn_url,
        password: data.password,
        name: data.name,
        userAgentName: "Mobile App",
    });

      console.log('Attempting to register with SIP server...');
      
      console.log('About to call Sip.register...');
      // Set up listeners first
      Sip.on('registered', () => { console.log('SIP registration successful'); });
      Sip.on('registrationFailed', (error) => { console.log('SIP registration failed:', error); });
      Sip.on('connecting', () => { console.log('Connecting to SIP server...'); });
      Sip.on('connected', () => { console.log('Connected to SIP server'); });
      Sip.on('disconnected', () => { console.log('Disconnected from SIP server'); });
      Sip.on('error', (error) => { console.log('SIP error occurred:', error); });

      // Then call register
      Sip.register({
        websocket: data.wss_url === null ? "" : data.wss_url,
        turn_username: data.turn_username,
        turn_password: data.turn_password,
        username: data.extension,
        domain: data.domain,
        stun_url: data.stun_url === null ? "" : data.stun_url,
        turn_url: data.turn_url === null ? "" : data.turn_url,
        password: data.password,
        name: data.name,
        userAgentName: "Mobile App",
      });
      console.log('Sip.register() called successfully');
    }
  });
     
      Sip.on('registered', () => {
        console.log(' SIP registration successful');
      });

      Sip.on('unregistered', () => {
        console.log(' SIP unregistered');
      });

      Sip.on('registrationFailed', (error) => {
        console.log(' SIP registration failed:', error);
        console.log('Error details:', JSON.stringify(error, null, 2));
      });

      // Add more event listeners for debugging
      Sip.on('connecting', () => {
        console.log(' Connecting to SIP server...');
      });

      Sip.on('connected', () => {
        console.log(' Connected to SIP server');
      });

      Sip.on('disconnected', () => {
        console.log('Disconnected from SIP server');
      });

      Sip.on('error', (error) => {
        console.log('SIP error occurred:', error);
        console.log('Error details:', JSON.stringify(error, null, 2));
      });
  };

  const callStatusListApi = () => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        setLoading(true);
        statusListApi(userDetails.subscriberProductId)
          .then((response) => {
            if (response.errorCode == "0") {
              response.result = {
                message: "Status not found.",
                StatusList: [...response.result.statusList]
              }
              dispatch(setStatusList(response.result));
              setLoading(false);
              statusIntial(response.result);
            }
          })
          .catch(() => {
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
      }
    });
  };

  const statusIntial = (setStatusData) => {
    const activeData = setStatusData?.StatusList?.filter(
      (filterItem) => filterItem.isActive === "Y"
    );

    const statusName = activeData[0]?.statusName;
    dispatch(setUpdStatus(statusName));

  };

  const setActive = (label, value) => {
      setLoading(true);
       const StatusInfo =setStatus.StatusList;
       const StatusDetails = StatusInfo.find(item => item.statusId === value);
        const data = {
          StatusName: StatusDetails.statusName,
          Type: "update",
          CustomerId: StatusDetails.subscriberProductId,
          Id: StatusDetails.statusId,
          IsActive: "Y",
          IsSMSOn: StatusDetails.isSMSOn,
          IsEmailOn: StatusDetails.isEmailOn,
          IsCallOn: StatusDetails.isCallOn,
          CallTransferNumber: StatusDetails.callTransferNumber,
          SMSNumber: StatusDetails.smsNumber,
          Email: StatusDetails.email,
        };
       
        _insert_update_Status(data).then((response) => {
          if (response.errorCode === "0") {
            setLoading(false);
            if (Platform.OS === "android") {
              ToastAndroid.show(
                "Status updated successfully.",
                ToastAndroid.SHORT
              );
            } else {
              Alert.alert("Status updated successfully.");
            }
          } else {
            setLoading(false);
            Platform.OS === "ios"
              ? Alert.alert(response.errorMessage)
              : ToastAndroid.show(response.errorMessage, ToastAndroid.SHORT);
          }
        });
    setOpen(false);
    dispatch(setUpdStatus(label));
  };


  const MessageListApiHit = (dateRange, searchType, extra) => {  
    //console.log("calling MessageListApiHit dateRange-------------->", dateRange)  
    return new Promise((resolve, reject) => {
      // Set loading state
      if (pageNumber === 1 && loadingg === "true") {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }

      NetInfo.fetch().then((state) => {
        if (state.isConnected) {
          MessageApi(userDetails.subscriberProductId, dateRange, searchType, startNumber, "extraparam")
            .then((response) => {
            //  console.log("API Response:", response);
              
              if (response.result) {
                // Get unreadCount
                const unreadCount = response.result.unreadCount;
                
                // Create new noteList array based on pagination
                let updatedNoteList = [];
                if (startNumber > 1) {
                  updatedNoteList = [
                    ...(isResponse?.noteList || []),
                    ...(response.result.noteList || [])
                  ];
                } else {
                  updatedNoteList = response.result.noteList || [];
                }

                // Format response
                const formattedResponse = {
                  message: updatedNoteList.length > 0 
                    ? "Notes found" 
                    : "Notes not found.",
                  noteList: updatedNoteList
                };

                // Update states
                dispatch(setNotificationCount(unreadCount));
                dispatch(setResponse(formattedResponse));
                setsearchResponse(updatedNoteList);
                
                resolve(formattedResponse);
              } else {
                // Keep existing data if available
                if (isResponse?.noteList?.length > 0) {
                  dispatch(setResponse({
                    message: "Notes found",
                    noteList: isResponse.noteList
                  }));
                } else {
                  dispatch(setResponse({
                    message: "No notes found.",
                    noteList: []
                  }));
                }
                resolve(null);
              }
            })
            .catch((error) => {
              console.error("API Error:", error);
              // Keep existing data on error
              if (isResponse?.noteList?.length > 0) {
                dispatch(setResponse({
                  message: "Notes found",
                  noteList: isResponse.noteList
                }));
              }
              reject(error);
            })
            .finally(() => {
              setLoading(false);
              setIsRefreshing(false);
            });
        } else {
          setLoading(false);
          setIsRefreshing(false);
          Alert.alert("Error!", "No internet connection", [{ text: "Ok" }], {
            cancelable: false,
          });
          reject(new Error("No internet connection"));
        }
      });
    });
  };

  const HomeListApiHitSearch = (text) => {
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        HomeListSearch(userDetails.subscriberProductId, text, "G", pageNumber)
          .then((response) => {
            if (response.errorCode == "0") {
              if (startNumber > 1) {
                response.result = {
                    ...response.result,
                    noteList: [
                        ...isResponse.noteList,
                        ...(response.result.noteList || []),
                    ],
                };
            }
            if (!response.result.noteList || response.result.noteList.length === 0) {
                response.result = {
                    message: "Notes not found.",
                    noteList: []
                };
            }
              setsearchResponse(response.result);
              setLoading(false);
            }
          })
          .catch(() => {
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

  const HomeCurrentStatusDropDownApi = () => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        statusListApi(userDetails.subscriberProductId)
          .then((response) => {
            if (response.errorCode === "0") {
              response.result = {
                message: "Status not found.",
                StatusList: [...response.result.statusList]
              }
              if (Array.isArray(response?.result?.StatusList)) {
                const itemsToset = response.result.StatusList.map((item) => ({
                  label: item.statusName,
                  value: item.statusId,
                }));
                setItems(itemsToset);
              }
            }
          })
          .catch(() => { })
          .finally(() => { });
      } else {
        setLoading(false);
        Alert.alert("Error!", AppTexts.noInternetConnection, [{ text: "Ok" }], {
          cancelable: false,
        });
      }
    });
  };



  const listRenderItems = (item) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setActive(item?.item?.statusName, item?.item?.statusId);
        }}
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          numberOfLines={2}
          style={{
            color: "black",
            padding: 5,
            fontSize: 15,
            fontWeight: updstatus === item?.item?.statusName ? "bold" : "",
          }}
        >
          {item?.item?.statusName}
        </Text>
      </TouchableOpacity>
    );
  };

  const callFunction = (item) => {
    if (item?.phoneNumber.length <= 9) {
      if (Platform.OS === "android") {
        ToastAndroid.show(
          "Please enter valid phone number.",
          ToastAndroid.SHORT
        );
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else {
      const callDetails = {
        contact_name: item?.caller,
        contact: item?.phoneNumber,
      };
      navigation.navigate("CallScreen", callDetails);
    }
  };

  const sendSMS = (item) => {
    console.log("sendSMS : ", item);
    if (item?.phoneNumber.length <= 9) {
      if (Platform.OS === "android") {
        ToastAndroid.show(
          "Please enter valid phone number.",
          ToastAndroid.SHORT
        );
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else {
      navigation.navigate("MessageView", {
        id: item?.Id,
        to: item?.phoneNumber,
        name: item?.caller,
      });
    }
  };
  //console.log("isResponse >>>>>>>>>>>>>>>>>>>>>", isResponse);
  const ItemSeparator = ({ item }) => {
    const formattedDate = moment(item?.createdDate).format("MM/DD/YYYY LT");

    return (
      <TouchableOpacity
        onPress={() =>
          GetContacts(
            item?.phoneNumber,
            item?.contactId,
            item?.caller,
            item?.email,
            item?.companyName,
            item?.caller,
            item?.lastName,
            "CallNotes"
          )
        }
        style={[styles.afterDropdown]}
        key={item?.id}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            backgroundColor: "#1C74B6",
            paddingHorizontal: 15,
            height: 36,
            alignItems: "center",
            width: "100%",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "600", width: "50%" }}>
            {item.caller}
          </Text>
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "400",
              width: "50%",
              textAlign: "right"
            }}
          >
            {formattedDate}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "white",
            justifyContent: "center",
            height: 38,
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              fontSize: 14,
              marginHorizontal: 16,
              color: "#5D6066",
              fontWeight: item.activityState === "P" ? "bold" : "normal"
            }}
          >
            {item.notes}
          </Text>
        </View>

        <View
          style={{
            borderBottomWidth: 0.6,
            marginHorizontal: 23,
            borderBottomColor: "#454545",
            backgroundColor: "white",
          }}
        ></View>
        <View>
          {/* four componentDivider View */}
          <View
            style={{
              flexDirection: "row",
              alignContent: "space-between",
              paddingLeft: 25,
              backgroundColor: "white",
              paddingRight: 25,
              justifyContent: "space-between"
            }}
          >
            {/*  // SIDRAM PHONEICON Commented phone icone mean while we are not using it */}
            {isPhoneEnabled === "Y" || isPhoneEnabled === "Y_" && (
              <View
                style={{
                  width: "25%",
                  height: 50,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "white",
                }}
              >
                <TouchableOpacity  
                  style={{alignItems: "center"}}
                  onPress={() => callFunction(item)}
                >
                  <Image source={require("../../images/call.png")} />
                </TouchableOpacity>
              </View>
            )}

            {/* Second component view */}
            {isSmsEnabled === "Y" || isSmsEnabled === "Y_" && (
              <View style={[styles.componentProperties, {alignItems: "center"}]}>
                <TouchableOpacity 
                  style={{alignItems: "center"}}
                  onPress={() => sendSMS(item)}
                >
                  <Image source={require("../../images/comment.png")} />
                </TouchableOpacity>
              </View>
            )}

            {/* Third component view */}
            <View style={[styles.componentProperties, {alignItems: "center"}]}>
              <TouchableOpacity
                activeOpacity={1}
                style={{alignItems: "center"}}
                onPress={() =>
                  item?.email
                    ? Linking.openURL(`mailto:${item?.email}`)
                    : null
                }
                title={item?.email}
              >
                <Image
                  source={require("../../images/msg.png")}
                  style={{ tintColor: item?.email ? "" : "grey" }}
                />
              </TouchableOpacity>
            </View>
            {/* Fourth component view */}
            <View style={[styles.componentProperties, {alignItems: "center"}]}>
              <TouchableOpacity
                style={{alignItems: "center"}}
                onPress={() =>
                  GetContacts(
                    item?.phoneNumber,
                    item?.contactId,
                    item?.email,
                    item?.companyName,
                    item?.caller,
                    item?.lastName,
                    item?.name
                  )
                }
              >
                <Image source={require("../../images/user+.png")} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };


  const { width, height } = Dimensions.get("window");
  const devWidth = width * 0.04;
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
    >
      <View
        style={{
          backgroundColor: isDarkMode ? "black" : "white",
          flexDirection: "row",
          justifyContent: "center",
          height: Platform.OS === "android" ? hp("7%") : hp("7.2%"),
          alignItems: "center",
        }}
      >
        <View style={{}}>
          <CommonHeader navigation={navigation} callNoteNotification={true} />
        </View>


        {shouldShow ? (
          <TouchableOpacity
            style={{
              right: devWidth + 5,
              height: 50,
              width: 20,
              justifyContent: "center",
              alignItems: "center",

            }}
            onPress={() => {
              setsearchResponse({});
              setShouldShow(false);
              setSearch("");
            }}
          >
            <Image
              source={require("../../images/cross.png")}
              resizeMode="stretch"
            />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => {
              setSearch("");
              setShouldShow(true);
            }}
            style={{
              right: devWidth,
              height: 50,
              width: 20,
              justifyContent: "center",
              alignSelf: "center",
              position: "absolute",
              top: 4
            }}
          >
            <Image source={Search} resizeMode="stretch" />
          </TouchableOpacity>
        )}
      </View>

      <View
        style={{ backgroundColor: isDarkMode ? "black" : "#ECECEC", flex: 1 }}
      >
        <View style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}>
          {!shouldShow ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: wp("5%"),
                height: hp("10%"),
                marginLeft: 8,
                marginRight: 8,
              }}
            >
              <View style={{ width: wp("40%") }}>
                <Text
                  style={[styles.mainContainertextAlign, { marginBottom: -4 }]}
                >
                  {"Current Status "}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    updstatus
                      ? setOpen(!open)
                      : Alert.alert("No active status available.");
                  }}
                  style={{
                    backgroundColor: "white",
                    padding: Platform.OS === "android" ? 6.5 : 10,
                    borderRadius: 8,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 10,
                    width: wp("40%"),
                    marginBottom: 10,
                    height: Platform.OS === "android" ? hp("4%") : hp("4.7%"),
                  }}
                >
                  <Text
                    style={{
                      color: isDarkMode ? "black" : "black",
                      textAlign: "left",
                      fontSize: 13,
                      fontWeight: "500",
                    }}
                    numberOfLines={1}
                  >
                    {updstatus ? updstatus : "Select Status"}
                  </Text>
                  <Image
                    style={{
                      tintColor: "black",
                      height: 15,
                      width: 15,
                      right: 6,
                    }}
                    source={require("../../images/dropPng.png")}
                  />
                </TouchableOpacity>
                {open && (
                  <Modal transparent>
                    <TouchableOpacity
                      activeOpacity={1}
                      onPress={() => {
                        setOpen(false);
                      }}
                      style={{
                        backgroundColor: "transparent",
                        width: wp("100%"),
                        flex: 1,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: "white",
                          width: wp("40%"),
                          top:
                            Platform.OS === "android" ? hp("15%") : hp("18%"),
                          left:
                            Platform.OS === "android"
                              ? Platform?.constants?.Brand === "realme"
                                ? wp("7.2%")
                                : wp("6.9%")
                              : wp("6.9%"),
                          height: Platform.OS === "android" ? 210 : 190,
                          position: "absolute",
                          right: "auto",
                          borderBottomLeftRadius: 5,
                          borderBottomRightRadius: 5,
                        }}
                      >
                        <FlatList
                          showsVerticalScrollIndicator={false}
                          showsHorizontalScrollIndicator={false}
                          ItemSeparatorComponent={() => {
                            <View
                              style={{
                                height: 10,
                                backgroundColor: "grey",
                                width: "100%",
                              }}
                            />;
                          }}
                          scrollEnabled={true}
                          data={setStatus?.StatusList}
                          keyExtractor={(_, index) => index.toString()}
                          renderItem={(item) => listRenderItems(item)}
                        />
                      </View>
                    </TouchableOpacity>
                  </Modal>
                )}
              </View>

              <View style={{ width: wp("40%") }}>
                <Text
                  style={[
                    styles.mainContainertextAlign,
                    ,
                    { marginBottom: -4 },
                  ]}
                >
                  Messages
                </Text>

                <View style={{ width: 160, position: "relative" }}>
                  <TouchableOpacity
                    onPress={() => {
                      setOpenMessage(!openMessage);
                    }}
                    style={{
                      backgroundColor: "white",
                      padding: Platform.OS === "android" ? 6.5 : 10,
                      borderRadius: 8,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 10,
                      width: wp("40%"),
                      marginBottom: 10,
                      height: Platform.OS === "android" ? hp("4%") : hp("4.7%"),
                    }}
                  >
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "black",
                        textAlign: "left",
                        fontSize: 13,
                        fontWeight: "500",
                      }}
                      numberOfLines={1}
                    >
                      {message}
                    </Text>
                    <Image
                      style={{
                        tintColor: "black",

                        height: 15,
                        width: 15,
                        right: 6,
                      }}
                      source={require("../../images/dropPng.png")}
                    />
                  </TouchableOpacity>

                  {openMessage && (
                    <Modal transparent>
                      <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => {
                          setOpenMessage(false);
                        }}
                        style={{
                          backgroundColor: "transparent",
                          width: wp("100%"),
                          flex: 1,
                        }}
                      >
                        <View
                          style={{
                            backgroundColor: "white",
                            width: wp("40%"),
                            top:
                              Platform.OS === "android"
                                ? Platform?.constants?.Brand === "realme"
                                  ? hp("15%")
                                  : hp("15%")
                                : hp("18%"),
                            right:
                              Platform.OS === "android"
                                ? Platform?.constants?.Brand === "realme"
                                  ? wp("7.2%")
                                  : wp("6.9%")
                                : wp("6.9%"),
                            height: 190,
                            position: "absolute",
                            left: "auto",
                            borderBottomLeftRadius: 5,
                            borderBottomRightRadius: 5,
                          }}
                        >
                          <FlatList
                            showsVerticalScrollIndicator={false}
                            showsHorizontalScrollIndicator={false}
                            ItemSeparatorComponent={() => {
                              <View
                                style={{
                                  height: 10,
                                  backgroundColor: "grey",
                                  width: "100%",
                                }}
                              />;
                            }}
                            scrollEnabled={true}
                            data={listingArray}
                            keyExtractor={(_, index) => index.toString()}
                            renderItem={({ item }) => {
                              const { label, key } = item;
                              return (
                                <TouchableOpacity
                                  onPress={() => {
                                    // Only update state and call API if selecting a different option
                                    if (key !== current) {
                                      localPayloadTime = key;
                                      // Update Redux state with new selection
                                      dispatch(
                                        setHomeInfo({ 
                                          label, 
                                          key, 
                                          page: 1,
                                          startNumber: 1,
                                          previousSelection: current // Store previous selection
                                        })
                                      );
                                      // Call API since selection changed
                                      MessageListApiHit(key, "N", "default");
                                    }
                                    setOpenMessage(false);
                                  }}
                                  style={{
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Text
                                    numberOfLines={2}
                                    style={{
                                      color: "black",
                                      padding: 5,
                                      fontSize: 15,
                                      fontWeight: message === label ? "bold" : "",
                                    }}
                                  >
                                    {label}
                                  </Text>
                                </TouchableOpacity>
                              );
                            }}
                          />
                        </View>
                      </TouchableOpacity>
                    </Modal>
                  )}
                </View>
              </View>
            </View>
          ) : (
            <View
              style={{
                backgroundColor: isDarkMode ? "black" : "#1C74B6",
                height: hp("10%"),
                marginLeft: 8,
                marginRight: 8,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 15,
                  color: "white",
                  marginLeft: 20,
                  marginTop: 8,

                  color: isDarkMode ? "white" : "white",
                  fontWeight: "500",
                }}
              >
                Search note
              </Text>
              <View
                style={{
                  height: Platform.OS === "android" ? "40%" : "45%",
                  borderRadius: 10,
                  backgroundColor: "white",
                  marginLeft: 15,
                  marginRight: 15,
                  marginTop: 8,
                  marginBottom: 8,
                  padding: "3%",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <TextInput
                  value={search}
                  onChangeText={(text) => setSearch(text)}
                  style={{
                    fontSize: 12,
                    padding: 7,
                    width: "90%",
                    height: 31,
                    color: isDarkMode ? "black" : "black",
                  }}
                />
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() =>
                    search.length > 0
                      ? HomeListApiHitSearch(search)
                      : alert("Please enter search note.")
                  }
                >
                  <Image style={{}} source={Search} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {search && shouldShow ? (
          searchResponse &&
          searchResponse?.noteList &&
          searchResponse?.noteList?.length > 0 ? (
            <FlatList
              ref={flatListRef}
              data={searchResponse?.noteList}
              renderItem={ItemSeparator}
              onRefresh={() => scrollToTop()}
              refreshing={isRefreshing}
              keyExtractor={(_, index) => index.toString()}
            />
          ) : (
            <Text
              style={{
                justifyContent: "center",
                alignContent: "center",
                textAlign: "center",
                marginTop: "50%",
                fontSize: 20,
              }}
            >
              {searchResponse?.message}
            </Text>
          )
        ) : (
          isResponse?.noteList?.length > 0 ? (
            <FlatList
              ref={flatListRef}
              data={isResponse?.noteList}
              renderItem={ItemSeparator}
              keyExtractor={(_, index) => index.toString()}
              onRefresh={scrollToTop}
              refreshing={isRefreshing}
              onEndReached={() => {
                dispatch(
                  setHomeInfo({
                    page: Math.floor(isResponse.noteList.length / 30) + 1,
                    startNumber: Math.floor(isResponse.noteList.length) + startNumber,
                  })
                );
              }}
              ItemSeparatorComponent={() => <View style={{ height: 6 }}></View>}
            />
          ) : (
            <View
              style={{
                height: hp("100%"),
                backgroundColor: isDarkMode ? "black" : "rgb(235,238,238)",
                marginTop: 5,
                overflow: "hidden",
              }}
            >
              <Text
                style={{
                  justifyContent: "center",
                  alignContent: "center",
                  textAlign: "center",
                  marginTop: "50%",
                  fontSize: 20,
                  color: isDarkMode ? "white" : "black",
                }}
              >
                {isResponse?.message || "No notes found"}
              </Text>
            </View>
          )
        )}
      </View>

      <Loading
        style={{
          flex: 1,
          justifyContent: "center",
        }}
        loading={isLoading}
      />
      <TouchableOpacity
        style={[
          styles.callIcon,
          {
            position: "absolute",
            bottom: Platform.OS === "android" ? hp("7.5%") : hp("11%"),
            zIndex: 1,
            right: 19,
          },
        ]}
        onPress={() => navigation.navigate("DialerScreen")}
      >
        <Image
          style={{ width: 21, height: 29, marginTop: 3 }}
          source={require("../../images/dialButton.png")}
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Home;
const styles = StyleSheet.create({
  mainContainer: {
    backgroundColor: Colors.primaryColor,
  },
  mainContainertextAlign: {
    marginTop: 10,
    color: "white",
    fontSize: 15,
    fontWeight: "500",
  },
  dropDownView: {
    marginLeft: 30,
    color: "white",
    marginTop: 10,
  },
  bottonsheetText: {
    textAlign: "center",
    fontSize: 16,
    marginTop: 10,
  },
  afterDropdown: {
    backgroundColor: "white",
    marginLeft: 10,
    marginRight: 10,
    marginTop: 5,
  },
  textViewafterRadisuView: {
    backgroundColor: Colors.primaryColor,
    color: "white",
    fontSize: 15,
  },
  textBackground: {
    backgroundColor: "#1C74B6",
    color: "white",
  },
  text: {
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryColor,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
    padding: 3,
  },
  starttextView: {
    paddingLeft: 10,
    color: "white",
    fontWeight: "bold",
    fontSize: 15,
    height: 32,
  },
  endText: {
    marginRight: 10,
    color: "white",
    fontSize: 16,
  },
  childView: {
    width: 100,
    height: 100,
  },
  componentProperties: {
    width: "25%",
    height: 50,
    justifyContent: "center",
    backgroundColor: "white",
  },
  callIcon: {
    width: 57,
    height: 57,
    backgroundColor: "#209FDA",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 35,
    margin: 15,
    alignSelf: "flex-end",
  },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  falseIcon: {
    width: 70,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    margin: 15,
  },
});