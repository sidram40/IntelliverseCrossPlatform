import React, { useState, useEffect, useCallback } from "react";
import {
  Text,
  View,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Platform,
  StyleSheet,
  useColorScheme,
} from "react-native";
import CommonHeader from "../CommonHeader/CommonHeader";
import Loading from "react-native-whc-loading";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AppStyles from "../../styles/AppStyles";
import {
  MessageApi,
  NotificationReadApi,
  NotificationUnreadApi,
} from "../../utils/API";
import { useDispatch, useSelector } from "react-redux";
import { setNotificationCount, setNotificationList } from "../../redux/actions";
import moment from "moment";

const Notification = () => {
  const isDarkMode = useColorScheme() === 'dark';
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isloading, setLoading] = useState(false);
  const [PageNumber, setPageNumber] = useState(1);
  const userDetails = useSelector((state) => state.userDetails);
  const notificationList = useSelector((state) => state.notificationList);

  // useFocusEffect(
  //   useCallback(() => {
  //     console.log("subscriberproduct ID>>>>>>>>>>>: ", userDetails?.SubscriberProductId);
  //     setLoading(PageNumber === 1);

  //     MessageApi("10A550190F31B951E060140A6F020CC7", "all_time", "N", PageNumber)
  //       .then((response) => { 
  //         console.log("Notification API response:", response?.result);
          
  //         if (response?.result) {
  //           let notificationArrayList = response?.result?.noteList || [];
            
  //           // If it's not the first page, append to existing list
  //           if (PageNumber > 1) {
  //             notificationArrayList = [
  //               ...(notificationList?.noteList || []),
  //               ...notificationArrayList
  //             ];
  //           }

  //           dispatch(setNotificationList(notificationArrayList));
  //         }
  //         setLoading(false);
  //       })
  //       .catch((error) => {
  //         console.log("Error in notification API:", error);
  //         setLoading(false);
  //       });
  //   }, [PageNumber]) 
  // );

  const notificationNumber = () => {
    NotificationUnreadApi(userDetails?.CQid)
      .then((response) => {
        if (response?.data) {
          dispatch(setNotificationCount(response?.data));
        }
      })
      .catch((error) => {
        console.log("error--notificationNumber--->", error);
      });
  };

  const statusRead = (item) => {
    console.log("item--statusRead-->", item)
    NotificationReadApi(item?.CallNoteId)
      .then((response) => {
        if (response?.data) {
          notificationNumber();
          navigation.navigate("CallDetails", { item: item });
          setLoading(false);
        }
      })
      .catch((error) => {
        setLoading(false);
      });
  };
  
  const changeDateFormat = (date) => {
    const apiDateTime = moment.utc(date, "M/DD/YYYY h:mm:ss A");
    const currentDateTime = moment();
    const offsetInMinutes = moment().utcOffset();
    const localDateTime = apiDateTime.local().utcOffset(offsetInMinutes);
    const daysDifference = currentDateTime.diff(localDateTime, "days");
    const isSameTime = currentDateTime.isSame(localDateTime, "day");
    const yesterdayDateTime = currentDateTime.clone().subtract(1, "day");
    const isYesterday = yesterdayDateTime.isSame(localDateTime, "day");
  
    if (isSameTime) {
      return localDateTime.format("h:mm A");
    } else if (isYesterday) {
      return "Yesterday";
    } else if (daysDifference === 1) {
      return "2 days ago";
    } else if (daysDifference === 2) {
      return "3 days ago";
    } else {
      return localDateTime.format("DD MMM YYYY");
    }
  };
  
  console.log("notificationList--->", notificationList)
  const renderItem = ({ item, index }) => {
    console.log("item--->", item)
    let getIsReadValue = item.IsReaded
 

    return (
    <TouchableOpacity
        style={styles.flatListMainBox}
        onPress={() => statusRead(item)}
      >
        <View
          style={[
            {
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              width: wp("95%"),
              padding: "6%",
            },
          ]}
        >
          <Text
            style={[
              AppStyles.blackBoldText,
              {
                color: item?.IsReaded === "True" ? "#5C5D5F" : "#000000",
                fontWeight: item?.IsReaded === "True" ? "600" : "bold",
              },
            ]}
          >
            {item.Name}
          </Text>
          <Text
            style={[
              AppStyles.grayBigText,
              {
                marginTop: 2,
                color: item?.IsReaded === "True" ? "#5C5D5F" : "#000000",
                fontWeight: item?.IsReaded === "True" ? "600" : "bold",
              },
            ]}
          >
            {changeDateFormat(item.AddedOn)}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: item?.IsReaded === "True" ? "#FFFFFF" : "#1C74B6",
            borderRadius: 20,
            height: 10,
            width: 10,
            right: 10,
            top: 3,
          }}
        />
      </TouchableOpacity>
      
    );
  };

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
        <CommonHeader navigation={navigation} notifiy={false} />
      </View>

      <View
        style={{ flex: 0.9, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
      >
        <View style={{ backgroundColor: isDarkMode ? "black" : "#ECECEC" }}>
          <View style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                height: hp("10%"),
                marginLeft: 10,
                marginRight: 10,
              }}
            >
              <TouchableOpacity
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
                />
              </TouchableOpacity>

              <Text
                style={{
                  color: "#FFFFFF",
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: "600",
                  marginLeft:
                    Platform.OS === "android"
                      ? Platform?.constants?.Brand === "realme"
                        ? wp("20%")
                        : wp("23%")
                      : wp("20%"),
                  fontWeight: "bold",
                }}
              >
                Notifications
              </Text>
            </View>
          </View>

          {notificationList.length === 0 ? (
            <View style={{ height: hp("100%") }}>
              <Text
                style={{
                  color: "black",
                  fontSize: 18,
                  textAlign: "center",
                  marginTop: "50%",
                }}
              >
                {"No notification found"}
              </Text>
            </View>
          ) : (
            <FlatList
              data={notificationList}
              renderItem={renderItem}
              keyExtractor={(_, index) => index.toString()}
              onEndReached={() => {
                setPageNumber(
                  Math.floor(notificationList.length / 30) + 1
                );
              }}
            />
          )}
        </View>
      </View>

      <Loading
        style={{
          flex: 1,
          justifyContent: "center",
        }}
        loading={isloading}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flatListMainBox: {
    marginTop: "2%",
    backgroundColor: "#FFFFFF",
    elevation: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },
});

export default Notification;
