import React, { useCallback, useEffect, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Text,
  AppState,
  BackHandler,
  Platform,
  useColorScheme,
} from "react-native";
import Sip from "@khateeb00/react-jssip";
import InCallManager from "react-native-incall-manager";
import AppStyles from "../../styles/AppStyles.js";
import { _onCallDisconnect } from "../../utils/API.js";
import { useDispatch, useSelector } from "react-redux";
import {
  callChannel,
  notificationdata,
  navigationReference,
  sendLocalNotificationWithSound,
} from "../../utils/NotificationHandler.js";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTransition } from "react";
import { mobileNumberFormatter } from "../../utils/CommonFunctions.js";
import { setFloatingBtn } from "../../redux/actions.js";
let hasNumber = /\d/;
let isCallGoing = null;
let globalinterval = null;
let LocalInterval = null;
let showPopup = true;
let onCallScreen = true;
let callTimer = true;

let tempVar = null;

const CallScreen = ({ route }) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { contact_name, contact } = route?.params;
  const [timerCount, setTimerCount] = useState(0);
  const [mute, setMute] = useState(false);
  const [add, setAdd] = useState(false);
  const [keypad, setKeypad] = useState(false);
  const [hold, setHold] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [inCall, setinCall] = useState(false);
  const [isPending, startTransition] = useTransition();
  const contactsList = useSelector((state) => state.contactsList);
  useEffect(() => {
    if (contact || contact_name) tempVar = contact_name;
    callChannel();

    if (callTimer) showPopup = true;
    navigationReference(navigation, contact, callTimer);
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (Platform.OS === "android" && Sip.isCallEsablished(Sip.ActiveCallId))
        customCallNotification(contact_name);
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [BackHandler]);



  console.log(contact,"=======>>CCCCC")

  useEffect(() => {
    if (contact)
      Platform.OS === "ios" &&
        sendLocalNotificationWithSound("Call Outgoing ...");
    console.log("contact: ",contact);
    console.log("contact_name: ",contact_name);
    if (!Sip.isCallEsablished(Sip.ActiveCallId)) Sip.makeCall(contact);
    navigation.setOptions({
      headerTitle: hasNumber.test(Sip.getRemoteNumber(Sip.ActiveCallId))
        ? mobileNumberFormatter(Sip.getRemoteNumber(Sip.ActiveCallId))
        : Sip.getRemoteNumber(Sip.ActiveCallId),
    });
    const callTerminatedListener = Sip.on("call_terminated", () => {
      showPopup = false;
      isCallGoing = false;
      setinCall(false);
      onCallScreen = true;
      tempVar = null;
      sendPushNotification("terminate");
       if (Sip.isCallEsablished(Sip.ActiveCallId)) callDisconnect();
      navigation?.navigate("CallRecents");
    });
    const callAcceptedListener = Sip.on("call_accepted", () => {
      onCallScreen = true;
      InCallManager?.start({ media: "audio" });
      isCallGoing = true;
      startTransition(() => setinCall(true));
      if (onCallScreen && Sip.isCallEsablished(Sip.ActiveCallId)) {
        LocalInterval = setInterval(() => {
          setTimerCount((lastTimerCount) => {
            return lastTimerCount + 1;
          });
        }, 1000);
      }
    });
    return () => {
      callAcceptedListener.remove();
      callTerminatedListener.remove();
      clearInterval(LocalInterval);
      clearInterval(globalinterval);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      showPopup = true;
      if (!onCallScreen && Sip.isCallEsablished(Sip.ActiveCallId)) {
        showPopup = true;
        startTransition(() => setinCall(true));
        const timer = new Date(
          Sip.getCall(Sip.ActiveCallId)?.start_time?.getTime()
        ).getSeconds();
        setTimerCount(timer);
        globalinterval = setInterval(() => {
          setTimerCount((lastTimerCount) => {
            return lastTimerCount + 1;
          });
        }, 1000);
      } else {
      }
      return () => {
        clearInterval(LocalInterval);
        clearInterval(globalinterval);
        onCallScreen = false;
        setinCall(false);
        startTransition(() => setTimerCount(0));
        Sip.isCallEsablished(Sip.ActiveCallId) &&
          customCallNotification(contact_name);
      };
    }, [])
  );

  useEffect(() => {
    const appStateListener = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "background") {
          Platform.OS === "ios"
            ? sendLocalNotificationWithSound("Call Outgoing ...")
            : customCallNotification(contact_name);
        }
      }
    );
    return () => {
      clearInterval(globalinterval);
      appStateListener.remove();
    };
  }, []);

  const callDisconnect = () => {
    Sip.getRemoteNumber(Sip.ActiveCallId);
    Sip.hangupCall(Sip.ActiveCallId);
    _onCallDisconnect({
      destination_number: contact,
      contact_name: contact_name,
      duration: timerCount,
      call_status: "completed"
    });
    navigation?.navigate("CallRecents");
  };

  const sendPushNotification = (param) => {
    if (param === "run") {
      // notificationdata.localNotification({
      //   channelId: Call_Chanel_Id,
      //   title: !callingNumber ? data?.Params?.phone : callingNumber,
      //   message: "Call Outgoing ... manjot",
      //   usesChronometer: true,
      //   when: Sip.getCall(Sip.ActiveCallId)?.start_time?.getTime(),
      //   showWhen: true,
      //   id: 123456789,
      //   ongoing: true,
      // });
    }
    if (param === "terminate") {
      notificationdata.cancelLocalNotification(123456789);
    }
  };

  const callFeatures = (params) => {
    if (!isCallGoing) return;

    if (params === "MUTE") {
      if (!Sip?.isMuted(Sip?.ActiveCallId)) {
        Sip?.muteCall(Sip?.ActiveCallId);
        setMute(true);
      } else {
        Sip.unMuteCall(Sip?.ActiveCallId);
        setMute(false);
      }
    } else if (params === "HOLD") {
      if (!Sip?.isOnHold(Sip?.ActiveCallId)) {
        Sip.holdCall(Sip?.ActiveCallId);
        setHold(true);
      } else {
        Sip?.unholdCall(Sip?.ActiveCallId);
        setHold(false);
      }
    } else {
      if (!speaker) {
        InCallManager?.setForceSpeakerphoneOn(true);
        setSpeaker(true);
      } else {
        InCallManager?.setForceSpeakerphoneOn(false);
        setSpeaker(false);
      }
    }
  };

  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaView
      style={{
        height: "100%",
        backgroundColor: isDarkMode ? "black" : "white",
      }}
    >
      <View style={{ height: "100%" }}>
        <View style={[styles.mainView]}>
          <View style={[styles.subView]}>
            <View style={[styles.circle]}>
              <Image
                source={require("../../images/avatar.png")}
                resizeMode="stretch"
              />
            </View>
            <Text style={[AppStyles.grayBoldText, { marginTop: 10 }]}>
              {timerCount > 0 ? secondsToHMS(timerCount) : "Calling"}
            </Text>

            <Text style={[AppStyles.redBoldBigText, { marginTop: 10 }]}>
              {contact_name
                ? hasNumber.test(contact_name)
                  ? mobileNumberFormatter(contact_name)
                  : contact_name
                : mobileNumberFormatter(tempVar)}
            </Text>
          </View>

          {inCall ? (
            <View style={styles.callericonStyle}>
              <View style={styles.caller_2_view}>
                <View
                  style={[
                    styles.caller_3_view,
                    { backgroundColor: !mute ? "#D9D9D9" : "#1C74B6" },
                  ]}
                >
                  <TouchableOpacity onPress={() => callFeatures("MUTE")}>
                    {!mute ? (
                      <Image
                        source={require("../../images/mute-unmute.png")}
                        style={{ height: 30, width: 30 }}
                      />
                    ) : (
                      <Image
                        source={require("../../images/mute-unmute.png")}
                        resizeMode="stretch"
                        style={{ tintColor: "white", height: 30, width: 30 }}
                      />
                    )}
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ color: "#000", marginTop: 10, fontWeight: "500" }}
                >
                  Mute
                </Text>
              </View>
              <View style={styles.caller_2_view}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    backgroundColor: !hold ? "#D9D9D9" : "#1C74B6",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 100,
                    flexDirection: "column",
                  }}
                >
                  <TouchableOpacity onPress={() => callFeatures("HOLD")}>
                    {!hold ? (
                      <Image
                        source={require("../../images/pause.png")}
                        resizeMode="stretch"
                        style={{ tintColor: "#1C74B6", height: 30, width: 30 }}
                      />
                    ) : (
                      <Image
                        source={require("../../images/pause-fill.png")}
                        resizeMode="stretch"
                        style={{ tintColor: "white", height: 30, width: 30 }}
                      />
                    )}
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ color: "#000", marginTop: 10, fontWeight: "500" }}
                >
                  Hold
                </Text>
              </View>

              {/* <View style={styles.caller_2_view}>
                  <View style={[styles.speaker_view, { backgroundColor: !speaker ? "#f1f1f1" : "#1C74B6", }]}>
                    <TouchableOpacity onPress={p => callFeatures()}>

                      {!speaker ? <Image source={require("../../images/volume-g.png")} style={{ tintColor: "#1C74B6", height: 30, width: 30 }} /> :
                        <Image source={require("../../images/volume-fill.png")} resizeMode="stretch" style={{ tintColor: "white", height: 30, width: 30 }} />
                      }

                    </TouchableOpacity>
                  </View>
                  <Text style={{ color: "#000", marginTop: 10, fontWeight: "500" }}>Speaker</Text>
                </View> */}
            </View>
          ) : null}

          {inCall ? (
            <View style={[styles.callericonStyle, { marginTop: "5%" }]}>
              <View style={styles.caller_2_view}>
                <View
                  style={[
                    styles.speaker_view,
                    { backgroundColor: !speaker ? "#D9D9D9" : "#1C74B6" },
                  ]}
                >
                  <TouchableOpacity onPress={() => callFeatures()}>
                    {!speaker ? (
                      <Image
                        source={require("../../images/volume-g.png")}
                        style={{ tintColor: "#1C74B6", height: 30, width: 30 }}
                      />
                    ) : (
                      <Image
                        source={require("../../images/volume-fill.png")}
                        resizeMode="stretch"
                        style={{ tintColor: "white", height: 30, width: 30 }}
                      />
                    )}
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ color: "#000", marginTop: 10, fontWeight: "500" }}
                >
                  Speaker
                </Text>
              </View>
              {/* <View style={styles.caller_2_view}>
                  <View style={[styles.caller_3_view, { backgroundColor: !add ? "#f1f1f1" : "#1C74B6" }]}>
                    <TouchableOpacity >
                      {
                        !add ? <Image source={require("../../images/plus.png")} style={{ height: 20, width: 20, tintColor: "#1C74B6" }} /> :
                          <Image source={require("../../images/plus.png")} resizeMode="stretch" style={{ tintColor: "white", height: 20, width: 20 }} />
                      }
                    </TouchableOpacity>

                  </View>
                  <Text style={{ color: "#000", marginTop: 10, fontWeight: "500" }}>Add Call</Text>
                </View> */}
              <View style={[styles.caller_2_view]}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    backgroundColor: !keypad ? "#D9D9D9" : "#1C74B6",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 100,
                    flexDirection: "column",
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      dispatch(setFloatingBtn(false));
                      navigation.navigate("DialPadScreen");
                    }}
                  >
                    {!keypad ? (
                      <Image
                        source={require("../../images/dialButton.png")}
                        style={{ tintColor: "#1C74B6", height: 28, width: 20 }}
                      />
                    ) : (
                      <Image
                        source={require("../../images/dialButton.png")}
                        style={{ tintColor: "white", height: 28, width: 20 }}
                      />
                    )}
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ color: "#000", marginTop: 10, fontWeight: "500" }}
                >
                  Keypad
                </Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity
            style={[
              {
                borderRadius: 8,
                backgroundColor: "#E21019",
                justifyContent: "center",
                alignItems: "center",
                height: 70,
                width: 70,
                borderRadius: 35,
                margin: 40,
              },
            ]}
            onPress={() => {
              showPopup = false;
              callDisconnect();
            }}
          >
            <Image
              source={require("../../images/call-icon-white.png")}
              resizeMode="stretch"
              style={{ transform: [{ rotate: "135deg" }] }}
            />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
export default CallScreen;
const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    justifyContent: "space-between",
    margin: 20,
    alignItems: "center",
  },
  subView: {
    flex: 1,
    justifyContent: "center",
    marginBottom: 80,
    alignItems: "center",
  },
  grayBoldText: {
    color: "#5C5D5F",
    fontSize: 18,
    fontWeight: "600",
  },
  redBoldBigText: {
    color: "#E21019",
    fontSize: 30,
    fontWeight: "600",
  },
  redTouchableOpacity: {
    borderRadius: 6,
    backgroundColor: "#E21019",
    justifyContent: "center",
    alignItems: "center",
  },
  circle: {
    width: 100,
    height: 100,
    margin: 10,
    borderRadius: 50,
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

  callericonStyle: {
    justifyContent: "space-around",
    alignItems: "center",
    flexDirection: "row",
    width: "100%",
  },
  caller_2_view: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  caller_3_view: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
  },
  speaker_view: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
    flexDirection: "column",
    backgroundColor: "#f1f1f1",
  },
});
function secondsToHMS(seconds) {
  seconds = Number(seconds);
  var m = Math.floor((seconds % 3600) / 60);
  var s = Math.floor(seconds % 60);
  var mDisplay = m > 0 ? m : "00";
  var sDisplay = s;
  return (
    String(mDisplay).padStart(2, "0") + ":" + String(sDisplay).padStart(2, "0")
  );
}

const customCallNotification = (param) => {
  notificationdata.localNotification({
    channelId: "12345",
    title: param,
    message: "Call Outgoing ...",
    usesChronometer: true,
    when: Sip.getCall(Sip.ActiveCallId)?.start_time?.getTime(),
    showWhen: true,
    id: 123456789,
    ongoing: true,
  });
};
