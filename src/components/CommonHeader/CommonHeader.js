import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Image,
  Text,
  TouchableOpacity,
  Platform,
  AppState,
  useColorScheme,
} from "react-native";
import menu from "../../images/menu.png";
import GAS_logo from "../../images/GAS-logo-png.png";

import CommonHeaderStyle from "./CommonHeaderStyle";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";
import { NotificationUnreadApi } from "../../utils/API";
import { setNotificationCount } from "../../redux/actions";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from '@react-navigation/native';

const CommonHeader = ({ navigation, callNoteNotification, notifiy }) => {
  const isDarkMode = useColorScheme() === 'dark';
  const dispatch = useDispatch();
  const userDetails = useSelector((state) => state.userDetails);
  const notificationCount = useSelector((state) => state.notificationCount);
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    notificationNumber();
  }, [userDetails?.subscriberId]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === "active") {
        notificationNumber();
      }
    };

    const appStateSubscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => {
      appStateSubscription.remove();
    };
  }, [appState, userDetails?.subscriberId]);

  useFocusEffect(
    React.useCallback(() => {
      let timeoutId;
      timeoutId = setTimeout(() => {
        notificationNumber();
      }, 1000);

      return () => {
        if (timeoutId) clearTimeout(timeoutId);
      };
    }, [userDetails?.subscriberId])
  );

  const notificationNumber = () => {
    // if (!userDetails?.subscriberId) return;

    // console.log("notificationNumber inside CommonHeader>>>>>>>>>>");
    // NotificationUnreadApi(userDetails?.subscriberId, "12345")
    //   .then((response) => {
    //     if (response.result) { 
    //       console.log("response.result", response.result?.pendingActivityCount);
    //       dispatch(setNotificationCount(response?.result?.pendingActivityCount));
    //     }
    //   })
    //   .catch((error) => {
    //     console.log("error-->", error);
    //   });
  };

  //console.log("notificationCount---->", notificationCount);
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={[
          CommonHeaderStyle.mainBox,
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: wp("4%"),
            backgroundColor: isDarkMode ? "black" : "white",
            height: 60,
          },
        ]}
      >
        {/* Menu Icon */}
        <TouchableOpacity
          onPress={() =>  navigation?.openDrawer &&  navigation?.openDrawer()}
          style={{
            padding: Platform.OS === "android" ? 5 : 0,
            alignItems: "center",
            justifyContent: "center",
            flex:0.9
          }}
        >
          <Image
            source={menu}
            style={{
              width: 20,
              height: 20,
              tintColor: isDarkMode ? "rgb(75,154,201)" : "black",
            }}
          />
        </TouchableOpacity>

        {/* Logo */}
        <Image
          source={GAS_logo}
           resizeMode=""
        />
     

        {/* Notification Icon */}
        <View style={{justifyContent:"center", alignItems:"center", flex:1, marginRight:15}}>
          <TouchableOpacity
            style={{ position: "relative", padding: 5 }}
           // onPress={() => navigation.navigate("Notification")}
           onPress={() => navigation.navigate("Call Notes")}
          >
            <Image
              style={{ height: 24, width: 24, opacity: 0 }}
              source={require("../../images/notification.png")}
              resizeMode="contain"
            />
            {notificationCount > 0 && (
              <View
                style={{
                  backgroundColor: "red",
                  height: 18,
                  width: 18,
                  borderRadius: 8,
                  position: "absolute",
                  top: 0,
                  right: 0,
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 3,
                  borderWidth: 1,
                  borderColor: isDarkMode ? "black" : "white",  opacity: 0
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 11,
                    textAlign: "center",
                  }}
                >
                  {notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
};

export default CommonHeader;

const styles = {
  notification: {
    height: 22,
    width: 22,
  },
  badge: {
    backgroundColor: "#E21019",
    height: Platform.OS === "android" ? 16 : 15,
    width: Platform.OS === "android" ? 16 : 15,
    position: "absolute",
    borderRadius: 20,
    top: -5,
    right: -3,
    zIndex: 3,
  },
  badgeText: {
    alignItems: "center",
    textAlign: "center",
    color: "#FFFFFF",
    marginTop: 1,
    fontSize: Platform.OS === "android" ? 11 : 10,
  },
};

