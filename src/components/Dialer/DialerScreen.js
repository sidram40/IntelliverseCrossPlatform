import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  ToastAndroid,
  Alert,
  Platform,
} from "react-native";
import Sip from "@khateeb00/react-jssip";
import DeleteCharacter from "../../images/delete.png";
import { useFocusEffect } from "@react-navigation/native";
import {
  audioPremission,
  validatePhoneNumber,
  validDialedNumber,
} from "../../utils/CommonFunctions";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

const DialerScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const isBtn = useSelector((state) => state?.isFloatingBtn);
  const contactsList = useSelector((state) => state.isResponse);
  const [dialedNumber, setDialedNumber] = useState("");
  const updateTextInput = useCallback(() => {
    setDialedNumber("+1");
  }, []);
  const updateTextInput2 = useCallback(() => {
    setDialedNumber("");
  }, []);

  useFocusEffect(isBtn ? updateTextInput : updateTextInput2);

  // useEffect(() => {

  //   !isBtn && updateTextInput3();
  // }, [dialedNumber]);

  // useEffect(() => {
  //   if (dialedNumber.length > 13) {
  //     setDialedNumber(dialedNumber.slice(0, 13));
  //   }
  // }, [dialedNumber]);


  useEffect(() => {
    const newNo = dialedNumber.replace(
      /[`~!@#$%^&*()_|\-=?;:'",.<>\{\}\[\]\\\/]/gi,
      ""
    );
    if (newNo?.length > 13) {
      console.log(newNo?.slice(0, 14), "dialedNumber", dialedNumber)
      setDialedNumber(newNo?.slice(0, 14));

    }

  }, [dialedNumber]);

  // useEffect(() => {
  //   const unsub = navigation.addListener("focus", () => {
  //     MessageApi(userDetails?.CQid, "all_time")
  //       .then((response) => {
  //         if (response.data) {
  //           dispatch(setSaveContactList(response.data));
  //         }
  //       })
  //       .catch((error) => {
  //         console.log("error--->", error);
  //       });
  //   });

  //   return () => unsub;
  // }, []);

  // const updateTextInput3 = () => {
  //   if (dialedNumber.length > 0) {
  //     Sip?.sendDTMF(Sip?.ActiveCallId, dialedNumber);
  //   }
  // };

  const calling = () => {
    let tempNumber = null;
    if (dialedNumber?.length >= 10) {
      if (dialedNumber?.charAt(0) === "+" && dialedNumber?.startsWith("+1")) {
        tempNumber = dialedNumber.slice(1);
      } else {
        tempNumber = dialedNumber;
      }
    }
    const res = Array.isArray(contactsList?.noteList) && contactsList?.noteList?.find((item) => item?.phoneNumber === tempNumber);
    let callingNo = res ? res?.caller : tempNumber;

    console.log(callingNo, "========100101010")

    makeCall(callingNo);
  };

  const deleteDialedNumber = () => {
    setDialedNumber(dialedNumber.slice(0, -1));
  };

  const deleteAllDialedNumber = () => {
    setDialedNumber("");
  };

  const makeCall = async (callingNo) => {
    console.log("dialedNumber----", dialedNumber)
    if (!(await audioPremission())) return
    if (Sip.isCallEsablished(Sip.ActiveCallId)) return;
    setDialedNumber("");
    if (dialedNumber === "") {
      if (Platform.OS === "android") {
        ToastAndroid.show("Please enter phone number.", ToastAndroid.SHORT);
      } else {
        Alert.alert("Please enter phone number.");
      }

    } else if (dialedNumber.length < 10) {
      // setDialedNumber("+1");
      if (Platform.OS === "android") {
        ToastAndroid.show(
          "Please enter valid phone number.",
          ToastAndroid.SHORT
        );
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else if (validDialedNumber(dialedNumber)) {
      
      const { phonrDialNumber, status } = validatePhoneNumber(dialedNumber);
      const callDetails = {
        contact_name: callingNo,
        contact: phonrDialNumber,
      };
      navigation.navigate("CallScreen", callDetails);
    } else {
      setDialedNumber("+1");

      let phonenumber = validDialedNumber(dialedNumber)
        ? dialedNumber
        : `1${dialedNumber}`;
      const callDetails = {
        contact_name: `1${callingNo}`,
        contact: phonenumber,
      };
      navigation.navigate("CallScreen", callDetails);
    }
  };

  return (
    <SafeAreaView
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="on-drag"
    >
      <View style={{ height: "100%", backgroundColor: "white" }}>
        <TouchableOpacity
          style={{ padding: 10, left: 10, marginTop: 8 }}
          onPress={() => navigation?.goBack()}
        >
          <Image
            style={{
              width: 20,
              height: 20,
              tintColor: "#1C74B6",
            }}
            source={require("../../images/left-arrow.png")}
          />
        </TouchableOpacity>
        <View style={[styles.mainBoxDialer]}>
          <View style={[styles.nameAndNumberMain]}>
            <TextInput
              showSoftInputOnFocus={false}
              value={dialedNumber}
              maxLength={12}
              style={[styles.number]}
              onChangeText={(text) => {
                setDialedNumber(text);
              }}
            />
          </View>

          <View style={[styles.dialButtonMain]}>
            <View style={[styles.listRow]}>
              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "1");
                }}
              >
                <Text style={[styles.dialerNumber]}>1</Text>
                <Text style={[styles.dialerChar]}>{""}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "2");
                }}
              >
                <Text style={[styles.dialerNumber]}>2</Text>
                <Text style={[styles.dialerChar]}>ABC</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "3");
                }}
              >
                <Text style={[styles.dialerNumber]}>3</Text>
                <Text style={[styles.dialerChar]}>DEF</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.listRow]}>
              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "4");
                }}
              >
                <Text style={[styles.dialerNumber]}>4</Text>
                <Text style={[styles.dialerChar]}>GHI</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "5");
                }}
              >
                <Text style={[styles.dialerNumber]}>5</Text>
                <Text style={[styles.dialerChar]}>JKL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "6");
                }}
              >
                <Text style={[styles.dialerNumber]}>6</Text>
                <Text style={[styles.dialerChar]}>MNO</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.listRow]}>
              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "7");
                }}
              >
                <Text style={[styles.dialerNumber]}>7</Text>
                <Text style={[styles.dialerChar]}>PQRS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "8");
                }}
              >
                <Text style={[styles.dialerNumber]}>8</Text>
                <Text style={[styles.dialerChar]}>TUV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "9");
                }}
              >
                <Text style={[styles.dialerNumber]}>9</Text>
                <Text style={[styles.dialerChar]}>WXYZ</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.listRow]}>
              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "*");
                }}
              >
                <Text style={[styles.dialerNumber]}>*</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onLongPress={() => {
                  setDialedNumber(dialedNumber + "+");
                }}
                onPress={() => {
                  setDialedNumber(dialedNumber + "0");
                }}
              >
                <Text style={[styles.dialerNumber]}>0</Text>
                <Text style={[styles.dialerChar]}>+</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "#");
                }}
              >
                <Text style={[styles.dialerNumber]}>#</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.listRow]}>
              <TouchableOpacity style={[styles.falseIcon]} />
              <TouchableOpacity style={[styles.callIcon]} onPress={calling}>
                <Image
                  source={require("../../images/call-icon-1white.png")}
                  resizeMode="stretch"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.deleteIcon]}
                onLongPress={() => {
                  deleteAllDialedNumber();
                }}
                onPress={() => {
                  deleteDialedNumber();
                }}
              >
                <Image
                  style={{ width: 30, height: 30 }}
                  source={DeleteCharacter}
                  resizeMode="stretch"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default DialerScreen;

const styles = StyleSheet.create({
  mainBoxDialer: {
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  nameAndNumberMain: {
    width: "100%",
    height: "10%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "10%",

  },

  number: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 36,
    textAlign: "center",
    color: "#1E2022",
    width: "100%",
    padding: 10
  },

  dialButtonMain: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  dialerNumberButton: {
    width: 70,
    height: 70,
    backgroundColor: "#DDDDDD",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 35,
    margin: 15,
  },

  dialerNumber: {
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 32,
    letterSpacing: 0.02,
    color: "#454545",
  },

  dialerChar: {
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 10,
    letterSpacing: 0.3,
    color: "#454545",
    bottom: 6,
  },

  falseIcon: {
    width: 70,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 35,
    margin: 15,
  },

  callIcon: {
    width: 70,
    height: 70,
    backgroundColor: "#2BB64A",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 35,
    margin: 15,
  },

  deleteIcon: {
    width: 70,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 35,
    margin: 15,
  },

  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
