import React, { useEffect } from "react";
import { Platform, SafeAreaView } from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import Menu from "../Menu/Menu.js";
import Status from "../statusComponent/Status.js";
import UpdateStatus from "../statusComponent/UpdateStatus.js";
import NewStatus from "../statusComponent/newStatus.js";
import MessageUs from "../MessageUs/MessageUs.js";
import CompanyInfo from "../CompanyInfo/CompanyInfo.js";
import Home from "../Boarding/Home.js";
import CallDetails from "../Boarding/CallDetails.js";
import MessageRecents from "../Message/MessageRecents.js";
import CallRecents from "../Call_Logs/CallRecents.js";
import { MessageView } from "../Message/MessageView.js";
import Notification from "../Notification/Notification.js";
import DialerScreen from "../Dialer/DialerScreen.js";
import DialPadScreen from "../Dialer/DialPadScreen.js";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { MessageApi } from "../../utils/API.js";
import { setSaveContactList } from "../../redux/actions.js";
import { useDispatch, useSelector } from "react-redux";
import Contacts from "../Boarding/Contacts/Contacts.js";
import ContactDetails from "../Boarding/Contacts/ContactDetails.js";
import NewContact from "../Boarding/Contacts/NewContact.js";
const Drawer = createDrawerNavigator();

const screenOptionStyle = {
  drawerType: "front",
  drawerStyle: {
    marginTop: Platform.OS === "android" ? hp("7%") : hp("7.2%"),
  },
  headerTitleAlign: "center",

  headerTitleStyle: { flex: 1, textAlign: "center" },
  headerStyle: {
    backgroundColor: "#00000",
  },
  contentOptions: {
    style: {
      backgroundColor: "black",
      flex: 1,
    },
  },
  headerTintColor: "#454545",
  drawerLabelStyle: {  },
  drawerActiveBackgroundColor: "#F7F0E4",
  drawerActiveTintColor: "#454545",
  drawerInactiveTintColor: "#454545",
  headerShown: false,
};

const DrawerNav = () => {
  const dispatch = useDispatch();
  const userDetails = useSelector((state) => state.userDetails);
  useEffect(() => {
    MessageApi(userDetails?.CQid, "all_time","N", PageNumber = 1)
      .then((response) => {
        if (response.data) {
          dispatch(setSaveContactList(response.data));
        }
      })
      .catch((error) => {
        console.log("error--->", error);
      });
  }, []);

  return (
    <>
      <SafeAreaView  />
      <Drawer.Navigator
        initialRouteName="Call Notes"
        drawerContent={(props) => <Menu {...props} />}
        screenOptions={screenOptionStyle}
        backBehavior="history"
      >
        <Drawer.Screen name="Call Notes" component={Home} />
        <Drawer.Screen name="Status" component={Status} />
        <Drawer.Screen name="UpdateStatus" component={UpdateStatus} />
        <Drawer.Screen name="CompanyInfo" component={CompanyInfo} />
        <Drawer.Screen name="NewStatus" component={NewStatus} />
        <Drawer.Screen name="MessageUs" component={MessageUs} />
        <Drawer.Screen name="Contacts" component={Contacts} />
        <Drawer.Screen name="MessageRecents" component={MessageRecents} />
        <Drawer.Screen name="MessageView" component={MessageView} />
        <Drawer.Screen name="CallRecents" component={CallRecents} />
        <Drawer.Screen name="CallDetails" component={CallDetails} />
        <Drawer.Screen name="DialerScreen" component={DialerScreen} />
        <Drawer.Screen name="Notification" component={Notification} />
        <Drawer.Screen name="DialPadScreen" component={DialPadScreen} />
        <Drawer.Screen name="ContactDetails" component={ContactDetails} />
        <Drawer.Screen name="NewContact" component={NewContact} />
      </Drawer.Navigator>
    </>
  );
};

export default DrawerNav;
