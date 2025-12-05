import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, useNavigation, useFocusEffect } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import messaging from "@react-native-firebase/messaging";
import {
  SafeAreaView,
  View,
  TouchableOpacity,
  Text,
  Switch,
  StyleSheet,
  Alert,
  Platform,
  ToastAndroid,
  useColorScheme,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  setLogout,
  setNotificationCount,
  setNotificationList,
  setStatusList,
  setToggle,
  setToken,
  setUserDetails,
  setFeatures,
  setIsSmsEnabled,
} from "../../redux/actions";
import {
  getPushNoificationStatus,
  pushNotificationUpdate,
  LogoutApi,
} from "../../utils/API";
import { token } from "../../utils/NotificationHandler";
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';


const Menu = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const isDarkMode = useColorScheme() === 'dark';
  const userDetails = useSelector((state) => state.userDetails);
  const toggle = useSelector((state) => state.toggle);
  const [switchState, setSwitchState] = useState(true);
  const deviceType = Platform.OS === "android" ? "android" : "ios";
  const deviceToken = useSelector((state) => state?.deviceToken);
  const features = useSelector((state) => state?.features);
  const isSmsEnabled = useSelector((state) => state?.isSmsEnabled);
  const [isPermissionEnabled, setIsPermissionEnabled] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // console.log(token, "==========TOken on log out", deviceToken)
  // const device_Token =
  //   Platform.OS === "android" ? deviceToken.token : deviceToken;
  //console.log(isSmsEnabled, "==========isSmsEnabled")
  //console.log(switchState, "==========switchState")
  //console.log(isPermissionEnabled, "==========isPermissionEnabled")

  // useEffect(() => {
  //   checkNotificationPermission();
  // }, []);

  useEffect(() => {
    const loadSmsEnabled = async () => {
      try {
        const storedSmsEnabled = await AsyncStorage.getItem('isSmsEnabled');
        if (storedSmsEnabled !== null) {
          dispatch(setIsSmsEnabled(storedSmsEnabled));
        }
      } catch (error) {
        console.error('Error loading SMS enabled status:', error);
      }
    };
    loadSmsEnabled();
  }, []);

  // const dataHandle = async () => {
  //   const data = await getPushNoificationStatus({
  //     id: userDetails?.CustomerId,
  //   });

  //   dispatch(setToggle(data.data.PushNotification));

  //   const onOff = data?.data?.PushNotification == "True" ? true : false;
  //   setSwitchState(onOff);
  // };

  const toggleSwitch = async () => {
    let updated = switchState ? false : true;
    try {
      if (updated) {  // turning notifications ON
        await messaging().subscribeToTopic(userDetails?.subscriberProductId);
    } else {  // turning notifications OFF
       await messaging().unsubscribeFromTopic(userDetails?.subscriberProductId);
      }
      setSwitchState(!switchState);
    } catch (error) {
      console.error('❌ Failed fcm subscribe/unsubscribe:', error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "transparent" }}>
      <View style={[MenuDesign.mainBox]}>
        {loggingOut ? null : (
          <>
            <TouchableOpacity onPress={() => navigation.navigate("Call Notes")}>
              <Text style={[MenuDesign.homeText]}>Call Notes</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("Contacts")}>
              <Text style={[MenuDesign.text]}>Contacts</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("CallRecents")}>
              <Text style={[MenuDesign.text]}>Call Logs</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("Status")}>
              <Text style={[MenuDesign.text]}>Status</Text>
            </TouchableOpacity>
            {(isSmsEnabled === "Y" || isSmsEnabled === "Y_") && (
            <TouchableOpacity onPress={() => navigation.navigate("MessageRecents")}>
              <Text style={[MenuDesign.text]}>Messages</Text>
            </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => navigation.navigate("MessageUs")}>
              <Text style={[MenuDesign.text]}>Contact Us</Text>
            </TouchableOpacity>
            <View style={[MenuDesign.push_switch]}>
              <Text style={[MenuDesign.push_text]}>Push Notifications</Text>
              <Switch
                trackColor={{ false: "grey", true: "#1C74B6" }}
                ios_backgroundColor="white"
                thumbColor={"white"}
                onValueChange={() => toggleSwitch()}
                value={switchState}
              />
            </View>

            <TouchableOpacity onPress={() => navigation.navigate("CompanyInfo")}>
              <Text style={[MenuDesign.text]}>Profile</Text>
            </TouchableOpacity>


            <TouchableOpacity
              onPress={() => {
                Alert.alert("Logout", "Are you sure you want to Logout?", [
                  {
                    text: "No",
                    onPress: () => console.log('Logout cancelled'),
                    style: "cancel",
                  },
                  {
                    text: "YES",
                    onPress: async () => {
                      try {
                        setLoggingOut(true);
                        // 1. Clear AsyncStorage (except preserved keys)
                        const keysToPreserve = ['overlayPermissionAsked','someOtherKey'];
                        const allKeys = await AsyncStorage.getAllKeys();
                        const keysToRemove = allKeys.filter(key => !keysToPreserve.includes(key));
                        await AsyncStorage.multiRemove(keysToRemove);

                        // 2. Unsubscribe from FCM
                        if (userDetails?.subscriberProductId) {
                          await messaging().unsubscribeFromTopic(userDetails.subscriberProductId);
                        }

                        // 3. Clear Redux state
                        dispatch(setToken(null));
                        dispatch(setNotificationCount(0));
                        dispatch(setNotificationList([]));
                        dispatch(setStatusList([]));
                        dispatch(setFeatures(null));                    
                        dispatch(setUserDetails(null));
                        dispatch(setIsSmsEnabled(null));
                        dispatch(setLogout());

                        // 4. Close the drawer, then immediately reset navigation
                        navigation.dispatch(DrawerActions.closeDrawer());
                        navigation.reset({
                          index: 0,
                          routes: [{ name: 'Login' }],
                        });
                      } catch (error) {
                        setLoggingOut(false);
                        console.error('Error during logout:', error);
                        Alert.alert('Error', 'Failed to logout. Please try again.');
                      }
                    },
                  },
                ]);
              }}
            >
              <Text style={[MenuDesign.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView >
  );
};

export default Menu;

const MenuDesign = StyleSheet.create({
  mainBox: {
    paddingTop: 30,
    paddingLeft: 30,
  },

  homeText: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    color: "#2A2A2C",
  },

  text: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    color: "#2A2A2C",
    paddingTop: 38,
  },

  push_switch: {
    paddingTop: 38,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 17,
  },

  push_text: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    color: "#2A2A2C",
  },

  logoutText: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    paddingTop: 38,
    paddingBottom: 10,
    color: "#EC1A1A",
  },
});
