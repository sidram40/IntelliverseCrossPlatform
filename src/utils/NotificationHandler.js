import { Platform } from "react-native";
import PushNotificationIOS from "@react-native-community/push-notification-ios";
import PushNotification, { Importance } from "react-native-push-notification";
import { Store } from "../redux/store";
import {
  setHomeInfo,
  setNotificationCount,
  setObjectData,
  setResponse,
  setToken,
} from "../redux/actions";
import { listChatAdd, MessageApi, NotificationUnreadApi } from "./API";
import moment from "moment";
import Sip from "@khateeb00/react-jssip";
import { getBooleanValue } from "./CommonFunctions";
import messaging from "@react-native-firebase/messaging";
import { check, openSettings, PERMISSIONS, RESULTS } from 'react-native-permissions';



export const Rem_Channel_id = "123_Reminder_5678";
export const Call_Chanel_Id = "123_Call_5678";
let navVar = undefined;
let navRoute = undefined;
let callObj = null;
let myMesaggeNotification = null;


const { dispatch } = Store;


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
    dispatch(setObjectData(arr));
  }
};

const notificationNumber = (remoteMessage) => {
  console.log("notificationNumber remoteMessage", remoteMessage);
  const state = Store.getState();
  const userDetails = state?.userDetails || "";
  NotificationUnreadApi(userDetails?.subscriberId,remoteMessage?.data?.notificationId)
    .then((response) => {
      if (response.result ) {
        console.log("response.data", response.result);
        Store.dispatch(setNotificationCount(response.result));
      }
    })
    .catch((error) => {
       console.log("error-notificationNumber-->", error);
    });
};

  export const notfication_Handler = () => {
  console.log('🚀 NOTIFICATION SETUP: Starting handler configuration');
 // const res = await checkNotificationPermission();
  //setIsPermissionEnabled(res);
  const state = Store.getState();
  PushNotification.configure({
    // onRegister: function (token) {
    //   console.log('📱 TOKEN RECEIVED:', {
    //     token: token,
    //     platform: Platform.OS
    //   });
    //   if (Platform.OS === "android") {
    //     console.log('🤖 Android: Dispatching token to store');
    //     dispatch(setToken(token));
    //   }
    // },

    onNotification: function (notification) {
      console.log('📬 NOTIFICATION RECEIVED hello:', {
        type: notification?.data?.actNotificationType,
        title: notification?.title,
        message: notification?.message,
        userInteraction: notification?.userInteraction,
        foreground: notification?.foreground,
        data: notification?.data
      });

      // Log navigation attempts
      if (notification?.userInteraction) {
        console.log('👆 USER INTERACTION:', {
          type: notification?.data?.actNotificationType,
          defaultId: notification?.data?.defaulId,
          isForeground: notification?.foreground
        });
      }

      
      if (notification?.data?.actNotificationType === "Notes") {
        navVar.navigate("Call Notes")
      }
      if (notification?.data?.actNotificationType == "INCOMING_MESSAGE") {
          console.log("i'm herere", "focused_false");
          //  navVar.navigate("MessageRecents");
          navVar.navigate("MessageView", {
          name: myMesaggeNotification?.data?.from,
          to: myMesaggeNotification?.data?.fromNo,
        });
      }


      if (notification.message === "Call Outgoing ...") {
        let routeName = Sip.isCallEsablished(Sip.ActiveCallId)
          ? "CallScreen"
          : "CallRecents";

        // console.log("hererrere_ongoing", "Call Outgoing ...");
        navVar?.navigate(routeName, callObj);
      }

      if (notification.message) {
        // callChannel(notification);
      }

      notification.finish(PushNotificationIOS.FetchResult.NoData);
    },

    //   onBackgroundNotification: function(notification) {
    //   // Handle notification when the app is in the background or minimized
    // },
    onAction: function (notification) {
      console.log(notification, "actions are here");
    },
    onRegistrationError: function (err) {
      console.error('❌ REGISTRATION ERROR:', err);
    },
    permissions: {
      alert: true,
      badge: true,
      sound: true,
    },

    popInitialNotification: true,
    requestPermissions: true,
    debug: true,
  });

  messaging().onMessage(async (remoteMessage) => {
    console.log('📨 INCOMING MESSAGE: ',remoteMessage);
    myMesaggeNotification = remoteMessage;

    console.log("actNotificationType===1164", remoteMessage?.data?.actNotificationType);

    if (remoteMessage?.data?.actNotificationType === "INCOMING_MESSAGE") {
      console.log('📝 NEW INCOMING MESSAGE NOTIFICATION:', {
        messageType: remoteMessage?.data?.actNotificationType
      });
      messageNotification(remoteMessage);
      //notifyNoteseData(remoteMessage);
    } else if (remoteMessage?.data?.actNotificationType === "Notes") {
      console.log('📝 NEW NOTES NOTIFICATION:', {
        messageType: remoteMessage?.data?.actNotificationType
      });
      notesNotification(remoteMessage);
      notifyNoteseData(remoteMessage);
    }
  });
};






messaging().setBackgroundMessageHandler(remoteMessage => {


  console.log(remoteMessage, "============REMOTE MESSAGE 229")

  if (remoteMessage?.data?.Type === "NewNotes") {
    notesNotification(remoteMessage);
    notifyNoteseData(remoteMessage);
  }

})







const mesageViewnavigation = () => {
  console.log("mesageViewnavigation");
  if (myMesaggeNotification?.data?.actNotificationType == "INCOMING_MESSAGE") {
    navVar.navigate("MessageView", {
      name: myMesaggeNotification?.data?.To,
      to: myMesaggeNotification?.data?.From,
    });
  } else if (myMesaggeNotification?.data?.actNotificationType === "Notes") {
    console.log("i'm herere", "focused_false");
    // console.log("i'm herere", "focused_false");


    // dispatch(
    //   setHomeInfo({
    //     label: "Today",
    //     page: 1,
    //     loader: "true",
    //   })
    // );
    navVar.navigate("Call Notes")

  } else if (myMesaggeNotification?.data?.actNotificationType === "GAS_NEW_NOTES") {
    // console.log("i'm herere", "focused_false");



    dispatch(
      setHomeInfo({
        label: "Today",
        page: 1,
        loader: "true",
      })
    );
    navVar.navigate("Call Notes")

  }
};

export const reminderChannal = () => {
  PushNotification.createChannel(
    {
      channelId: "123_Reminder_5678",
      channelName: "Reminder Chanel",
      channelDescription: "A channel to categorise your notifications",
      playSound: false,
      soundName: "default",
      importance: Importance.HIGH,
      vibrate: true,
    },
    (created) => null
  );
};

export const callChannel = (data) => {
  PushNotification.createChannel(
    {
      channelId: "123_Call_56788",
      channelName: "Call Channel",
      channelDescription: "A channel to categorise your notifications",
      soundName: "default",
      importance: Importance.HIGH,
      vibrate: true,
    },
    (created) => null
  );
};
//export const PushNotificationIOSDATA = PushNotificationIOS;
export const notificationdata = PushNotification;

export const navigationReference = (param, p2, p3, p4) => {
  navVar = param;

  callObj = {
    call: p2,
    phone: p3,
    callTImer: true,
    name: p4,
  };
};

export const getRoute = (route) => {
  navRoute = route.name;

  // console.log("routename", route);
};

export const changelCreated = () => {
  PushNotification.createChannel({
    channelId: "12345",
    channelName: "My channel",
    channelDescription: "A channel to categorise your notifications",
    playSound: false,
    soundName: "default",
    importance: Importance.HIGH,
    vibrate: true,
  });
};


const messageNotification = (remoteMessage) => {
  console.log('📋 SHOWING SMS NOTIFICATION:123123', {
    title: remoteMessage?.notification?.title,
    message: remoteMessage?.notification?.body,
    channelId: Platform.OS === 'android' ? "12345" : undefined,
  });
  
  PushNotification.localNotification({  
    title: remoteMessage?.notification?.title,
    message: remoteMessage?.notification?.body,
    playSound: true,
    soundName: "default",
    importance: Importance.HIGH,
     smallIcon: "ic_launcher_round", 
     largeIcon: "",
    id: "12345",
    channelId:"12345",
    data: {
      defaulId: "messageId",
      actNotificationType: remoteMessage?.data?.actNotificationType || "INCOMING_MESSAGE",
      From: remoteMessage?.data?.From,
      To: remoteMessage?.data?.To,
      CustomerId: remoteMessage?.data?.CustomerId || remoteMessage?.data?.subscriberProductId,
      Message: remoteMessage?.data?.Message || remoteMessage?.notification?.body,
    },
  });
  console.log("calling after messageNotification");
};

export const showLocalNotification = (remoteMessage) => {
  console.log("inside showLocalNotification remoteMessage", remoteMessage);
  PushNotification.localNotification({
    title: remoteMessage?.data?.From || remoteMessage.from,
    message: remoteMessage?.data?.Message,
    playSound: true,
    soundName: "default",
    importance: Importance.HIGH,
    id: "12345",
    channelId: "12345",
    // smallIcon: "ic_notification",
   // smallIcon: "ic_launcher",
    //largeIcon: "ic_launcher_round",
    data: {
      defaulId: "messageId",
      actNotificationType: remoteMessage?.data?.actNotificationType || "INCOMING_MESSAGE",
      From: remoteMessage?.data?.From,
      To: remoteMessage?.data?.To,
      CustomerId: remoteMessage?.data?.CustomerId,
      Message: remoteMessage?.data?.Message,
    },
  });
};

export const showLocalSilentNotification = (remoteMessage) => {
  PushNotification.localNotification({
    title: remoteMessage?.data?.Message,
    message: remoteMessage?.data?.Subject,
    playSound: true,
    soundName: "default",
    importance: Importance.HIGH,
    id: "12345",
    channelId: "12345",
    data: remoteMessage,
  });
};
export const showCallNotesNotification = (remoteMessage) => {
  console.log("inside showCallNotesNotification remoteMessage", remoteMessage);
  PushNotification.localNotification({
    title: remoteMessage?.notification?.title,
    message: remoteMessage?.notification?.body,
    playSound: true,
    soundName: "default",
   // smallIcon: "ic_launcher",
   // largeIcon: "ic_launcher_round",
   // smallIcon: "ic_launcher_round",
    importance: Importance.HIGH,
    id: "12345",
    channelId: "12345",
    data: remoteMessage,
  });
};

export const sendLocalNotificationWithSound = (p1, p2) => {
  PushNotificationIOS.checkPermissions((res) => { });
  PushNotificationIOS.addNotificationRequest({
    alertTitle: "Sample Title",
    alertBody: "Sample local notification",
    title: "Call outgoing...",
    id: "12345",
    ongoing: true,
  });
};

export const onLocalNotification = (notification) => {
  const isClicked = notification?.getData().userInteraction === 1;

  if (notification._title === "Call outgoing...") {
    let routeName = Sip.isCallEsablished(Sip.ActiveCallId)
      ? "CallScreen"
      : "CallRecents";
    navVar.navigate(routeName, callObj);
    return;
  }
};

export var token = "";

/**
 * Device_Token - Handles the registration and acquisition of push notification tokens
 * This function is crucial for enabling push notifications on both iOS and Android devices
 * 
 * Process Flow:
 * 1. Register device with Firebase Cloud Messaging (FCM)
 * 2. Get unique device token from FCM
 * 3. Store token in Redux (for iOS)
 * 
 * @returns {Promise<string|null>} Returns the FCM token if successful, null if failed
 */
// export const Device_Token = async () => {
//   console.log('🔑 Starting Device Token Registration');
//   try {
//     await messaging().subscribeToTopic("10A550190F31B951E060140A6F020CC7");
   
//     await messaging().registerDeviceForRemoteMessages();
//     console.log('✅ Device registered for remote messages');
    
//     token = await messaging().getToken();
//     console.log('🎟️ Firebase Token:', token);
//     console.log('Platform.OS:', Platform.OS);

//     if (Platform.OS === "ios") {
//       console.log('🍎 iOS: Dispatching token to store');
//       Store.dispatch(setToken(token));
//     }
    
//     return token;
//   } catch (error) {
//     console.error('❌ Error getting device token:', error);
//     return null;
//   }
// };



const checkNotificationPermission = async () => {
  console.log('🔍 START PERMISSION CHECK: Checking notification permissions');
  try {
    // Log platform details
    console.log('📱 DEVICE INFO:', {
      platform: Platform.OS,
      androidVersion: Platform.Version,
      isAndroid: Platform.OS === 'android',
      isIOS: Platform.OS === 'ios'
    });

    // Determine permission type and log it
    const permission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.NOTIFICATIONS
        : Platform.Version >= 33
          ? PERMISSIONS.ANDROID.POST_NOTIFICATIONS
          : PERMISSIONS.ANDROID.NOTIFICATIONS;

    console.log('🎯 PERMISSION TYPE SELECTED:', {
      permissionType: permission,
      androidVersion: Platform.Version,
      requiresPermission: !!permission
    });

    // If no permission needed (older Android)
    if (!permission) {
      console.log('✅ NO PERMISSION REQUIRED: Android version does not require explicit permission');
      return true;
    }

    // Check permission status
    const result = await check(permission);
    
    // Log detailed permission result
    console.log('📊 PERMISSION STATUS:', {
      rawResult: result,
      isGranted: result === RESULTS.GRANTED,
      isDenied: result === RESULTS.DENIED,
      isBlocked: result === RESULTS.BLOCKED,
      isLimited: result === RESULTS.LIMITED,
      isUnavailable: result === RESULTS.UNAVAILABLE
    });

    // Handle different permission states with detailed logging
    switch (result) {
      case RESULTS.UNAVAILABLE:
        console.log('❌ PERMISSION UNAVAILABLE: Notifications not available on this device');
        return false;
      case RESULTS.DENIED:
        console.log('⚠️ PERMISSION DENIED: Notifications permission needs to be requested');
        return false;
      case RESULTS.LIMITED:
        console.log('⚠️ PERMISSION LIMITED: Notifications have limited access');
        return false;
      case RESULTS.GRANTED:
        console.log('✅ PERMISSION GRANTED: Full notification access available');
        return true;
      case RESULTS.BLOCKED:
        console.log('🚫 PERMISSION BLOCKED: Notifications blocked in settings');
        return false;
      default:
        console.log('❓ UNKNOWN PERMISSION STATUS:', result);
        return false;
    }
  } catch (error) {
    // Detailed error logging
    console.error('❌ PERMISSION CHECK FAILED:', {
      error: error.message,
      stack: error.stack,
      code: error.code
    });
    return false;
  }
};





const notesNotification = (remoteMessage) => {
  console.log('📋 SHOWING NOTES NOTIFICATION:', {
    title: remoteMessage?.notification?.title,
    message: remoteMessage?.notification?.body,
    channelId: Platform.OS === 'android' ? "12345" : undefined,
  });
  
 
  PushNotification.localNotification({  
    title: remoteMessage?.notification?.title,
    message: remoteMessage?.notification?.body,
    playSound: true,
    soundName: "default",
    importance: Importance.HIGH,
     smallIcon: "ic_launcher_round", 
     largeIcon: "",
    id: "12345",
    channelId:"12345",
    data: { defaulId: "notifyId" },
  });
  console.log("calling after notesNotification");
};

const notifyNoteseData = (remoteMessage) => {
  console.log('🔄 UPDATING NOTES DATA: ', {
    homeKey: Store.getState().home.key
  });
  return;
}
