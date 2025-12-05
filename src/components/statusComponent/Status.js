import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Alert,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  FlatList,
  Platform,
  ToastAndroid,
  useColorScheme,
  LogBox,
} from "react-native";
import { setStatusList, setUpdStatus } from "../../redux/actions";
import CommonHeader from "../CommonHeader/CommonHeader";
import { useDispatch, useSelector } from "react-redux";
import NetInfo from "@react-native-community/netinfo";
import { statusListApi, _insert_update_Status } from "../../utils/API";
import Loading from "react-native-whc-loading";
import { formatPhoneNumber } from "../../utils/CommonFunctions";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";

// Suppress specific warning about defaultProps
LogBox.ignoreLogs([
  'Warning: CountryItem: Support for defaultProps will be removed from function components in a future major release.',
  'Warning: HeaderModal: Support for defaultProps will be removed from function components in a future major release.',
  'Warning: CountryModal: Support for defaultProps will be removed from function components in a future major release.',
  'Warning: CountryList: Support for defaultProps will be removed from function components in a future major release.'
]);

const Status = () => {
  
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const userDetails = useSelector((state) => state.userDetails);

  const setStatus = useSelector((state) => state.setStatus);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    callStatusListApi();
    const unsub = navigation?.addListener("focus", () => {
      callStatusListApi();
    });

    return unsub;
  }, [navigation, userDetails?.subscriberProductId]);

  const callStatusListApi = () => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        setLoading(true);
        statusListApi(userDetails?.subscriberProductId)
          .then((response) => {
            if (response.errorCode =="0") {
              response.result = {
                message: "Status not found.",
                StatusList: [...response.result.statusList]
              }
              dispatch(setStatusList(response.result));
              setLoading(false);
            }
          })
          .catch((error) => {
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
      }
    });
  };

  const setActive = (item) => {
    dispatch(setUpdStatus(item?.statusName));
    const data = {
      StatusName: item.statusName,
      Type: "update",
      CustomerId: userDetails?.subscriberProductId,
      Id: item.statusId,
      IsActive: item.isActive ? "Y" : "N",
      //IsActive: true,
      CreatedBy: userDetails?.subscriberProductId,
      IsSMSOn: item.isSMSOn ? "Y" : "N",
      IsEmailOn: item.isEmailOn ? "Y" : "N",
      IsCallOn: item.isCallOn ? "Y" : "N",
      CallTransferNumber: item.callTransferNumber,
      SMSNumber: item.smsNumber,
      Email: item.email,
    };

    _insert_update_Status(data)
      .then((response) => {
        if (response?.errorCode === "0") {
          callStatusListApi(userDetails?.subscriberProductId);
          Platform.OS === "ios"
            ? Alert.alert("Status updated successfully.")
            : ToastAndroid.show(
                "Status updated successfully.",
                ToastAndroid.SHORT
              );
        } else {
          Platform.OS === "ios"
            ? Alert.alert(response.message)
            : ToastAndroid.show(response.message, ToastAndroid.SHORT);
        }
      })
      .catch((error) => {
        Alert.alert(error);
      });
  };

  const displayEmail = (email) => {
    if (!email) return '';
    const emails = email.split(',');
    
    if (emails.length <= 1) {
      const singleEmailMaxLength = 28;
      return email.length > singleEmailMaxLength 
        ? email.substring(0, singleEmailMaxLength) + '...'
        : email;
    }
    
    const multipleEmailMaxLength = 23;
    const firstEmail = emails[0];
    const truncatedEmail = firstEmail.length > multipleEmailMaxLength 
      ? firstEmail.substring(0, multipleEmailMaxLength) + '...'
      : firstEmail;
      
    return `${truncatedEmail} (+${emails.length - 1})`;
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.textconatiner}
        onPress={() => navigation?.navigate("UpdateStatus", item)}
      >
        <View
          style={[
            styles.viewconatiner,
            {
              borderBottomWidth: 0.3,
              borderBottomColor: "#454545",
              marginBottom:2

            },
          ]}
        >
          <Text style={styles.text}>{item?.statusName}</Text>

          {
            <TouchableOpacity
              onPress={() => {
                setActive(item);
              }}
              style={{ height: 30, width: 30 }}
            >
              <Image
                style={{ height: 30, width: 30 }}
                source={
                  item?.isActive === "N"
                    ? require("../../images/check.png")
                    : require("../../images/checkfill.png")
                }
              />
            </TouchableOpacity>
          }
        </View>

        <View style={styles.viewconatiner1}>
          <Text style={styles.text1}>Email to</Text>
          <Text style={styles.text2}>{displayEmail(item?.email)}</Text>
        </View>

        <View style={styles.viewconatiner1}>
          <Text style={styles.text1}>SMS to</Text>
          <Text style={styles.text3}>
          {formatPhoneNumber(item.smsNumber)}
          </Text>
        </View>

        <View style={styles.viewconatiner1}>
          <Text style={styles.text1}>Transfer to</Text>
          <Text style={styles.text3}>
          {formatPhoneNumber(item.callTransferNumber)}
          </Text>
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
      <View style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "red" }}>
        <View
          style={[
            styles.rootconatiner,
            { backgroundColor: isDarkMode ? "black" : "#1C74B6" },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              height: hp("6%"),
              marginLeft: 10,
              marginRight: 10,
            }}
          >
          <View style={{ width: 60 }} />            
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 18,
                fontWeight: "bold",
                textAlign: "center",
                flex: 1,
                position: 'absolute',
                left: 0,
                right: 0
              }}
            >
              Status
            </Text>

            <TouchableOpacity
              style={{
                height: 50,
                width: 60,
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={(p) => navigation?.navigate("NewStatus")}
            >
              <Image
                style={{ height: 14, width: 14 }}
                source={require("../../images/plus.png")}
              />
            </TouchableOpacity>
          </View>
          <View
            style={[
              styles.rootcontainer1,
              { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
            ]}
          >
            {setStatus?.StatusList !== null ? (
              <FlatList
                data={setStatus?.StatusList}
                renderItem={renderItem}
                keyExtractor={(_, index) => index.toString()}
              />
            ) : (
              <View style={{ height: hp("100%") }}>
                <Text
                  style={{ textAlign: "center", marginTop: 250, fontSize: 20 }}
                >
                  {setStatus.message}
                </Text>
              </View>
            )}
          </View>
        </View>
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

export default Status;

const styles = StyleSheet.create({
  rootconatiner: {
    flex: 1,
    backgroundColor: "#1C74B6",
  },

  rootcontainer1: {
    flex: 1,
    backgroundColor: "#F8FAFB",
  },
  container: {
    marginTop: 10,
    padding: 16,
    width: "100%",
  },
  textconatiner: {
    borderWidth: 1,
    borderColor: "#FFFFFF",
    backgroundColor: "#FFFFFF",
    elevation: 1.5,
    marginBottom: 4,
    padding: 10,
    marginHorizontal: 12,
    marginTop: 12,
  },
  text: {
    color: "#1C74B6",
    fontWeight: "600",
    fontSize: 18,
  },

  viewconatiner: {
    paddingHorizontal: 5,
    paddingBottom: 5,
    justifyContent: "space-between",
    flexDirection: "row",
  },

  viewconatiner1: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  text1: {
    color: "#5D6066",
    fontSize: 16,
    fontWeight: "600",
    minWidth: 80,
  },
  text2: {
    color: "#5D6066",
    marginLeft: 30,
    fontSize: 15,
    fontWeight: "400",
    flex: 1,
    flexWrap: "wrap",
  },
  text3: {
    color: "#5D6066",
    marginLeft: 33,
    fontSize: 15,
    fontWeight: "400",
  },
  text4: {
    color: "#5D6066",
    marginLeft: 8,
    fontSize: 15,
    fontWeight: "400",
  },
});
