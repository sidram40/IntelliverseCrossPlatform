import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Login from "../Boarding/Login";
import ForgotPassword from "../Boarding/ForgotPassword";
import DrawerNav from "./DrawerNavigator";
import BrowserSignUp from "../BrowserSignUp/BrowserSignUp";
import { useSelector } from "react-redux";
import CallScreen from "../Calls/CallScreen";
import WebViewProfile from "../Boarding/WebViewProfile";
import SignUpWebView from "../Boarding/SignUpWebView";
import SmsService from "../SmsService/SmsService";
import { useColorScheme } from "react-native";
//import { useNavigation } from "@react-navigation/native";

const Stack = createNativeStackNavigator();

const screenOptionStyle = (title) => ({
  headerTitle: title,
  headerTitleAlign: "center",
  headerMode: "none",
  headerStyle: {
    backgroundColor: "white",
  },
  headerTintColor: "white",
});

const BoardingStackNavigator = () => {
  const userDetails = useSelector((state) => state.userDetails);
  const isDarkMode = useColorScheme() === 'dark';
  //const navigation = useNavigation();
  return (
    <Stack.Navigator
      initialRouteName={userDetails?.subscriberProductId ? "DrawerNavigator" : "Login"}
      screenOptions={{
        headerShown: false,
        backgroundColor: isDarkMode ? "black" : "white",
      }}
    >
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false, gestureEnabled: false }}
      />

      <Stack.Screen
        name="BrowserSignUp"
        component={BrowserSignUp}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CallScreen"
        component={CallScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPassword}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WebViewProfile"
        component={WebViewProfile}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SignUpWebView"
        component={SignUpWebView}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SmsService"
        component={SmsService}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="DrawerNavigator"
        component={DrawerNav}
        options={{
          headerTitleAlign: "center",
          headerTitleStyle: { flex: 1, textAlign: "center" },
          headerStyle: {
            backgroundColor: " #1C74B6",
          },
          headerTintColor: "#e45bsc",
          headerBackVisible: false,
          headerBackTitleVisible: false,
          headerShown: false,
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
};
export { BoardingStackNavigator };
