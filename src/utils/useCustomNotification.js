import { useEffect } from "react";
import {
  onLocalNotification,
  onRegistered,
  PushNotificationIOSDATA,
} from "./NotificationHandler";

const useCustomNotification = () => {
  useEffect(() => {
    PushNotificationIOSDATA.addEventListener("register", onRegistered);

    PushNotificationIOSDATA.addEventListener("notification", () => {});

    PushNotificationIOSDATA.addEventListener(
      "localNotification",
      onLocalNotification
    );

    PushNotificationIOSDATA.requestPermissions({
      alert: true,
      badge: true,
      sound: true,
      critical: true,
    }).then(
      (data) => {
        console.log("PushNotificationIOS.requestPermissions", data);
      },
      (data) => {
        console.log("PushNotificationIOS.requestPermissions failed", data);
      }
    );
    return () => {
      PushNotificationIOSDATA?.removeEventListener("register");
      PushNotificationIOSDATA?.removeEventListener("notification");
      PushNotificationIOSDATA?.removeEventListener("localNotification");
    };
  }, []);
  return <></>;
};

export default useCustomNotification;
const onRemoteNotification = (notification) => {};
