import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useColorScheme,
} from "react-native";
import AppStyles from "../../styles/AppStyles";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { GetChats, listChatAdd,FetchMessagesAPI } from "../../utils/API";
import CommonHeader from "../CommonHeader/CommonHeader";
import Colors from "../../utils/Colors";
import Loading from "react-native-whc-loading";
import {mobileNumberFormatter, getConvertedDateTime} from "../../utils/CommonFunctions";
import { getInitials } from "../../utils/CommonFunctions";
import MessageModal from "./MessageModal";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { setSmsStatusData } from "../../redux/actions";
import NetInfo from "@react-native-community/netinfo";
import { DateTime } from "luxon";

const MessageRecents = ({ route }) => {
  const dispatch = useDispatch();
  const toggleAdContactModal = () => {
    setAddContact(!addContact);
  };
  const [isLoading, setLoading] = useState(false);
  const navigation = useNavigation();
  const [dataApi, setDataApi] = useState([]);
  const [addContact, setAddContact] = useState(false);
  const userDetails = useSelector((state) => state?.userDetails);
  const [PageNumber, setPageNumber] = useState(1);
  //const isSmsEnabled = useSelector((state) => state.smsStatusData);
  console.log("isSmsEnabled", isSmsEnabled)
  const isSmsEnabled = "Approved";

  // const isSmsEnabled = "Approved";
  // const isSmsEnabled = "NULL";

  const messageView = (item) => {
    navigation?.navigate("MessageView", {
      to: item.FromNo,
      from: item.ToNo,
      name: item?.SenderName,
      chatId: item.chatId,
      contactName: item.contactName,
      contactNumber: item.FromNo,
      oracleTimezone: item.oracleTimezone
    });
  };
 
  useFocusEffect(
    useCallback(() => {
      ProfileApiHit();
    }, [PageNumber])
  );

  const ProfileApiHit = () => {
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        const object = {
          phoneNumber: "",
          serviceNumber: userDetails?.serviceNumber
        };
        GetChats(object).then((response) => {
          if (response?.errorCode === '0' && response?.result?.recentChats) {
            setDataApi(response?.result?.recentChats);
          } else {
            setDataApi([]);
          }
          setLoading(false);
        }).catch(error => {
          console.error("Error fetching chats:", error);
          setDataApi([]);
          setLoading(false);
        });
      } else {
        setDataApi([]);
        setLoading(false);
      }
    });
  };
  const renderItem = ({ item }) => {
    const messageDate = item.messageDateLocal ? new Date(item.messageDateLocal) : null;
  
    return (
      <TouchableOpacity
        onPress={() => {
          messageView({
            MessageType: "IN",
            FromNo: item.contactNumber,
            ToNo: item.serviceNumber,
            Body: item.content,
            chatId: item.chatId,
            contactName: item.contactName,
            oracleTimezone: item.oracleTimezone,
          });
        }}
        key={item?.chatId}
      >
        <View style={[styles.flatListMainBox]}>
          <View style={[styles.flatListRow]}>
            {item.contactId === "0" ? (
              <View style={[styles.flatListCircle]}>
                <Image
                  style={{ 
                    height: 20, 
                    width: 20,
                    tintColor: "#808080"
                  }}
                  source={require("../../images/avatar.png")}
                  resizeMode="stretch"
                />
              </View>
            ) : (
              <TouchableOpacity 
                style={[styles.flatListCircle]}
                onPress={() => navigation.navigate("ContactDetails", { contact: item })}
              >
                <Image
                  style={{ height: 20, width: 20 }}
                  source={require("../../images/avatar.png")}
                  resizeMode="stretch"
                />
              </TouchableOpacity>
            )}
            <View style={[styles.flatListColumn]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Text style={[AppStyles.blackBoldText, { width: 'auto', maxWidth: '80%' }]}>
                  {(item.contactName && item.contactName.trim() && item.contactName.trim() !== 'Unknown Caller')
                    ? item.contactName
                    : mobileNumberFormatter(item.contactNumber || '')}
                </Text>
                {messageDate && (
                  <Text style={[AppStyles.grayBigText, { fontSize: 12, textAlign: 'right', justifyContent: 'flex-end', marginRight: 10 }]}>
                    {getConvertedDateTime(messageDate, item.oracleTimezone)}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                ellipsizeMode={"tail"}
                style={[
                  AppStyles.grayBigText,
                  {
                    marginTop: 2,
                    width: "90%",
                  },
                ]}
              >
                {item.content}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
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
        style={{ flex: 0.9, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
      >
        <View style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              height: hp("6%"),
              marginLeft: 10,
              marginRight: 10,
            }}
          >
            {/* <TouchableOpacity
              onPress={() => navigation?.goBack()}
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
              ></Image>
            </TouchableOpacity> */}

            <Text
              style={{
                color: "#FFFFFF",
                textAlign: "center",
                fontSize: 18,
                fontWeight: "bold",
                position: "absolute",
                left: 0,
                right: 0
              }}
            >
              Messages
            </Text>
          </View>
        </View>

        <View
          style={{
            backgroundColor: isDarkMode ? "black" : "#ECECEC",
          }}
        >
          {isSmsEnabled === "Approved" ? (
            <View>
              <>
                {dataApi?.length < 1 || !dataApi ? (
                  <View style={{ height: hp("100%") }}>
                    <Text
                      style={{
                        color: "black",
                        fontSize: 18,
                        textAlign: "center",
                        marginTop: "50%",
                      }}
                    >
                      No messages
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    style={{ marginBottom: 10 }}
                    data={dataApi}
                    renderItem={renderItem}
                    keyExtractor={(_, index) => index.toString()}
                    onEndReached={() => {
                      setPageNumber(Math.floor(dataApi.length / 30) + 1);
                    }}
                  />
                )}
              </>
            </View>
          ) : isSmsEnabled == "" || isSmsEnabled == "NULL" ? (
            <View
              style={{
                paddingHorizontal: 15,
                paddingVertical: 15,
                backgroundColor: "white",
                marginTop: 10,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <View style={{ width: "100%", flexDirection: "row", alignItems: 'center' }}>
                <Text
                  style={{
                    textAlign: "center",
                    color: "#2A2A2C",
                    fontSize: 16,
                  }}
                >
                  Please go to the profile to enable the SMS service. <Text style={{
                    fontSize: 18,
                    color: "#1C74B6",
                    fontWeight: "bold"
                  }} onPress={() => navigation.navigate("CompanyInfo")}>Click Here</Text>

                </Text>
                {/*} <TouchableOpacity style={{
            borderRadius:20,alignItems:'center',}}
            onPress={() => navigation.navigate("CompanyInfo")}>
            <Text
            style={{
              textAlign: "center",
              fontSize: 12,
              color: "#1C74B6",
              fontWeight:'700',
              marginTop:10
            }}
          >
           Click Here
          </Text></TouchableOpacity>*/}
              </View>
            </View>
          ) : (
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
                backgroundColor: "white",
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "500",
                  color: "#2A2A2C",
                  fontSize: 18,
                }}
              >
                Your request is in progress.
              </Text>

              <Text
                numberOfLines={3}
                style={{
                  textAlign: "center",
                  color: "#2A2A2C",
                  marginTop: 5,
                  fontSize: 16,
                  flexWrap: 'wrap',
                  paddingHorizontal: 10,
                  width: wp('85%'),
                  alignSelf: 'center'
                }}
              >
                For more information, please email us at{' '}
                support@greatansweringservice.com or call us at 800-384-1010.
              </Text>
            </View>
          )}
        </View>

        {isSmsEnabled == "Approved" ? (
          <TouchableOpacity
            style={[
              styles.callIcon,
              {
                position: "absolute",
                bottom: Platform.OS === "android" ? hp("-2%") : hp("-1.2%"),
                zIndex: 1,
                right: 19,
              },
            ]}
            onPress={() => {
              setAddContact(!addContact);
            }}
          >
            <Image
              style={{ width: 23, height: 23 }}
              source={require("../../images/plus.png")}
            />
          </TouchableOpacity>
        ) : (
          ""
        )}
        {addContact ? (
          <MessageModal
            route={route}
            toggleAdContactModal={toggleAdContactModal}
          />
        ) : null}
        <Loading
          style={{
            justifyContent: "center",
          }}
          loading={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

export default MessageRecents;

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
    width: "94%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    margin: "1%",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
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
});
