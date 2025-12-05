import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  useColorScheme,
} from "react-native";
import AppStyles from "../../styles/AppStyles";
import { useNavigation } from "@react-navigation/native";
import { setCallHistoryList, setFloatingBtn } from "../../redux/actions";
import { useDispatch, useSelector } from "react-redux";
import { callHistoryApi } from "../../utils/API";
import CommonHeader from "../CommonHeader/CommonHeader";
import Colors from "../../utils/Colors";
import moment from "moment/moment";
import NetInfo from "@react-native-community/netinfo";
import {
  getInitials,
  mobileNumberFormatter,
} from "../../utils/CommonFunctions";
import Loading from "react-native-whc-loading";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const CallRecents = ({ route }) => {
  const customerId = useSelector((state) => state.customerId);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  // const [dataApi, setDataApi] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const userDetails = useSelector((state) => state?.userDetails);
  const callHistoryList = useSelector((state) => state?.callHistoryList);
  useEffect(() => {
    const willFocusSubscription = navigation?.addListener("focus", () =>{
      callCallHistoryApi()}
    );
    return () => willFocusSubscription;
  }, []);

  const callCallHistoryApi = () => {
    NetInfo.fetch().then((state) => {
      if (state?.isConnected) {
        setLoading(true);
        callHistoryApi(customerId)
          .then((response) => {
            if (response?.success) {
              setLoading(false);
              // setDataApi(response?.data);
              dispatch(setCallHistoryList(response?.data));
            } else if (response.message) {
              Alert.alert("Error!", response.message, [{ text: "Ok" }], {
                cancelable: false,
              });
            } else {
              Alert.alert(
                "Error!",
                AppTexts.apiErrorMessage,
                [{ text: "Ok" }],
                {
                  cancelable: false,
                }
              );
            }
          })
          .catch((error) => {
            Alert.alert("Error!", error.message, [{ text: "Ok" }], {
              cancelable: false,
            });
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        Alert.alert("Error!", AppTexts.noInternetConnection, [{ text: "Ok" }], {
          cancelable: false,
        });
      }
    });
  };

  const renderItem = ({ item }) => {
    return (
      <View style={[styles.flatListMainBox]}>
        <View style={[styles.flatListRow]}>
          <View style={[styles.flatListCircle]}>
            {item?.contact_name ? (
              <Text
                style={{
                  fontWeight: "bold",
                  color: "#1C74B6",
                }}
              >
                {getInitials(item?.contact_name)}
              </Text>
            ) : (
              <Image
                style={{ height: 20, width: 20 }}
                source={require("../../images/avatar.png")}
                resizeMode="stretch"
              />
            )}
          </View>

          <View style={[styles.flatListColumn]}>
            <View style={[{ flexDirection: "row" }]}>
              <Text style={[AppStyles.blackBoldText]}>
                {item?.contact_name
                  ? item?.contact_name
                  : mobileNumberFormatter(item?.destination_number, "1")}
              </Text>
            </View>
            <Text style={[AppStyles.grayBigText, { marginTop: 2 }]}>
              {moment(item?.created_at).format("MM/DD/YYYY LT")}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              const callDetails = {
                contact_name: item?.contact_name
                  ? item?.contact_name
                  : item?.destination_number,
                contact: item?.destination_number,
              };
              navigation.navigate("CallScreen", callDetails);
            }}
          >
            <Image
              style={{ margin: 10 }}
              source={require("../../images/call-outgoing.png")}
              resizeMode="stretch"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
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
        style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
      >
        <View style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              height: hp("6%"),
              marginLeft: 10,
              marginRight: 10,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                textAlign: "center",
                fontSize: 18,
                fontWeight: "bold",
                flex: 1,
                marginLeft: 0,
                marginRight: 0,
              }}
            >
              Call Logs
            </Text>
          </View>
        </View>

        <View
          style={{flex:1,
            backgroundColor: isDarkMode ? "black" : "#ECECEC",
          }}
        >
          {callHistoryList?.length < 1 ? (
            <View style={{ height: hp("100%") }}>
              <Text
                style={{
                  color: "black",
                  fontSize: 18,
                  textAlign: "center",
                  marginTop: "50%",
                }}
              >
                No Records
              </Text>
            </View>
          ) : (
            <FlatList
           
              data={callHistoryList}
              renderItem={renderItem}
              keyExtractor={(_, index) => index.toString()}
              scrollEnabled={true}
            />
          )}
        </View>
        {/* <TouchableOpacity
          style={[
            styles.callIcon,
            {
              position: "absolute",
              bottom: Platform.OS === "android" ? hp("7.4%") : hp("7.2%"),
              zIndex: 1,
              right: 19,
            },
          ]}
          onPress={() => {
            dispatch(setFloatingBtn(true));
            navigation.navigate("DialerScreen");
          }}
        >
          <Image
            style={{ width: 21, height: 29, marginTop:3 }}
            source={require("../../images/dialButton.png")}
          />
        </TouchableOpacity> */}
        <Loading
          style={{
            flex: 1,
            justifyContent: "center",
          }}
          loading={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

export default CallRecents;

const styles = StyleSheet.create({
  toggleButtonMainBox: {
    height: 40,
    width: "94%",
    alignSelf: "center",
    backgroundColor: "#EEEEEE",
    justifyContent: "center",
    margin: "3%",
  },
  mainContainer: {
    backgroundColor: Colors.primaryColor,
  },
  mainContainertextAlign: {
    marginTop: 10,
    color: "white",
    fontSize: 15,
    marginLeft: 25,
  },

  tabsContainerStyle: {
    width: "99%",
    height: 38,
    alignSelf: "center",
  },

  tabStyle: {
    backgroundColor: "#EEEEEE",
    borderColor: "#EEEEEE",
  },

  activeTabStyle: {
    backgroundColor: "#FFFFFF",
  },
  rootconatiner: {
    flex: 1,
    backgroundColor: "#1C74B6",
  },

  activeTabTextStyle: {
    color: "#E21019",
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 14,
  },

  tabTextStyle: {
    fontStyle: "normal",
    color: "#454545",
    fontWeight: "400",
    fontSize: 14,
  },

  flatListMainBox: {
    marginTop: "2%",
    width: "94%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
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

  flatListRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  flatListColumn: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  flatListCircle: {
    width: 60,
    height: 60,
    margin: 10,
    borderRadius: 30,
    elevation: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },

  loading: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    textAlign: "center",
    color: "#ffffff",
    fontWeight: "500",
    fontSize: 13,
  },
});
