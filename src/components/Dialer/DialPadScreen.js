import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import Sip from "@khateeb00/react-jssip";
import DeleteCharacter from "../../images/delete.png";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

const DialPadScreen = () => {
  const navigation = useNavigation();
  const isBtn = useSelector((state) => state?.isFloatingBtn);

  const [dialedNumber, setDialedNumber] = useState("");
  const updateTextInput = useCallback(() => {
    setDialedNumber("+1");
  }, []);
  const updateTextInput2 = useCallback(() => {
    setDialedNumber("");
  }, []);

  useFocusEffect(isBtn ? updateTextInput : updateTextInput2);

  // useEffect(() => {

  //   setTimeout(() => {

  //     !isBtn && updateTextInput3();
  //   }, 5000);
   
  // }, [dialedNumber]);

  const updateTextInput3 = () => {

    console.log("dialeeddddd_number" , dialedNumber);
    if (dialedNumber.length > 0) {
      Sip?.sendDTMF(Sip?.ActiveCallId, dialedNumber);
    }
  };

  const deleteDialedNumber = () => {
    setDialedNumber(dialedNumber.slice(0, -1));
  };

  const deleteAllDialedNumber = () => {
    setDialedNumber("");
  };

  return (
    <SafeAreaView
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="on-drag"
    >
      {/* <StatusBar barStyle="light-content" backgroundColor="#252D36" /> */}

      {/* Main view of screen */}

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
              maxLength={13}
              style={[styles.number]}
              onChangeText={(text) => {
                setDialedNumber(text);
              }}
            />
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

          <View style={[styles.dialButtonMain]}>
            <View style={[styles.listRow]}>
              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "1");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "1");

                }}
              >
                <Text style={[styles.dialerNumber]}>1</Text>
                <Text style={[styles.dialerChar]}>{""}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "2");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "2");
                }}
              >
                <Text style={[styles.dialerNumber]}>2</Text>
                <Text style={[styles.dialerChar]}>ABC</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "3");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "3");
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
                  Sip?.sendDTMF(Sip?.ActiveCallId, "4");
                  
                }}
              >
                <Text style={[styles.dialerNumber]}>4</Text>
                <Text style={[styles.dialerChar]}>GHI</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "5");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "5");

                }}
              >
                <Text style={[styles.dialerNumber]}>5</Text>
                <Text style={[styles.dialerChar]}>JKL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "6");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "6");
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
                  Sip?.sendDTMF(Sip?.ActiveCallId, "7");

                  
                }}
              >
                <Text style={[styles.dialerNumber]}>7</Text>
                <Text style={[styles.dialerChar]}>PQRS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "8");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "8");

                  
                }}
              >
                <Text style={[styles.dialerNumber]}>8</Text>
                <Text style={[styles.dialerChar]}>TUV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "9");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "9");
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
                  Sip?.sendDTMF(Sip?.ActiveCallId, "*");
                }}
              >
                <Text style={[styles.dialerNumber]}>*</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onLongPress={() => {
                  setDialedNumber(dialedNumber + "+");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "+");
                }}
                onPress={() => {
                  setDialedNumber(dialedNumber + "0");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "0");
                }}
              >
                <Text style={[styles.dialerNumber]}>0</Text>
                <Text style={[styles.dialerChar]}>+</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialerNumberButton]}
                onPress={() => {
                  setDialedNumber(dialedNumber + "#");
                  Sip?.sendDTMF(Sip?.ActiveCallId, "#");
                }}
              >
                <Text style={[styles.dialerNumber]}>#</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainBoxDialer: {
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  nameAndNumberMain: {
    width: "75%",
    height: "10%",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "20%",
    flexDirection: "row",
  },

  number: {
    fontStyle: "normal",
    fontWeight: "500",
    textAlign:'center',
    fontSize: 36,
    color: "#1E2022",
    width: "80%",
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
  },

  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export default DialPadScreen;
