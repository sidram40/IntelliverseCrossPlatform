/**
 * @format
 */

import "react-native-gesture-handler";
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { registerGlobals } from "react-native-webrtc";
//import RNCallKeep from 'react-native-callkeep';
import {
  changelCreated,
  Device_Token,
  notfication_Handler,
} from "./src/utils/NotificationHandler";
import NotificationHelper from "./src/utils/NotificationHelper";

registerGlobals();
//Device_Token();
changelCreated();

notfication_Handler();

const options = {
  android: {
    alertTitle: 'Permissions required',
    alertDescription: 'This app needs access to phone accounts',
    cancelButton: 'Cancel',
    okButton: 'Ok',
    imageName: 'phone_account_icon',
    foregroundService: {
      channelId: 'com.intelliverse',
      channelName: 'Foreground service for calls',
      notificationTitle: 'Ongoing call service',
    },
  }
};

console.log("appName" , appName)

AppRegistry.registerComponent(appName, () => App);

NotificationHelper.backgroundHandler();
