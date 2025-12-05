import React from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  Text,
  Image,
  Alert,
  BackHandler,
  ToastAndroid,
  Platform,
  useColorScheme,
} from "react-native";
import { ScrollView, TouchableOpacity } from "react-native-gesture-handler";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Colors from "../../utils/Colors";
import CommonHeader from "../CommonHeader/CommonHeader";
import { Linking } from "react-native";
import Contacts from "react-native-contacts";
import { mobileNumberFormatter } from "../../utils/CommonFunctions";
import moment from "moment";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const GetContacts = (phone, name, email, company, FirstName, LastName) => {
  var newPerson = {
    company: company,
    firstName: FirstName,
    lastName: LastName,
    familyName: LastName,
    givenName: Platform.OS === "ios" ? FirstName : name,

    emailAddresses: [
      {
        label: "work",
        email: email,
      },
    ],
    phoneNumbers: [
      {
        label: "mobile",
        number: phone,
      },
    ],
    displayName: name,
  };
  Contacts.openContactForm(newPerson).then((contact) => {});
};

const CallDetails = ({ route }) => {
  const navigation = useNavigation();
  
  // Check if data exists
  if (!route?.params?.item) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>No call details available</Text>
          <TouchableOpacity 
            style={{ marginTop: 20, padding: 10, backgroundColor: '#1C74B6' }}
            onPress={() => navigation.goBack()}
          >
            <Text style={{ color: 'white' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const data = route.params.item;
  
  let localTime;
  try {
    const callbackTime = data?.Callbacktime;
    if (callbackTime) {
      const time = moment(callbackTime);
      if (time.isValid()) {
        localTime = time.format("MM-DD-YYYY LT");
      } else {
        localTime = "Date not available";
      }
    } else {
      localTime = "Date not available";
    }
  } catch (error) {
    console.warn("Date parsing error:", error);
    localTime = "Date not available";
  }

  const safeData = {
    Name: data?.Name || 'No Name',
    Phone: data?.Phone || '',
    Email: data?.Email || '',
    Callnote: data?.Callnote || 'No notes available',
    CompanyName: data?.CompanyName || '',
    IsReaded: data?.IsReaded || 'true',
    FirstName: data?.FirstName || '',
    LastName: data?.LastName || ''
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        navigation.navigate("Call Notes");
        return true;
      };
      BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => {
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
      };
    }, [])
  );
  const isDarkMode = useColorScheme() === 'dark';

  const callFunction = () => {
    if (!safeData.Phone || safeData.Phone.length <= 9) {
      if (Platform.OS === "android") {
        ToastAndroid.show("Please enter valid phone number.", ToastAndroid.SHORT);
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else {
      navigation.navigate("CallScreen", {
        contact: safeData.Phone,
        contact_name: safeData.Name,
      });
    }
  };

  const sendSMS = () => {
    if (!safeData.Phone || safeData.Phone.length <= 9) {
      if (Platform.OS === "android") {
        ToastAndroid.show("Please enter valid phone number.", ToastAndroid.SHORT);
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else {
      navigation.navigate("MessageView", {
        to: safeData.Phone,
        name: safeData.Name,
      });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={{
          backgroundColor: isDarkMode ? "black" : "white",
          height: hp("7.2%"),
        }}
      >
        <CommonHeader navigation={navigation} notifiy={true} />
      </View>
      <View
        style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: hp("10%"),
            marginLeft: 10,
            marginRight: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={{
              padding: 8,
              height: 50,
              width: 60,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              style={{ paddingLeft: 15, width: 18, height: 18 }}
              source={require("../../images/left-arrow.png")}
            />
          </TouchableOpacity>

          <Text
            style={{
              color: "#FFFFFF",
              textAlign: "center",
              fontSize: 18,
              fontWeight: "600",
              marginLeft:
                Platform?.OS === "android"
                  ? Platform?.constants?.Brand === "realme"
                    ? wp("20%")
                    : wp("25%")
                  : wp("20%"),

              fontWeight: "bold",
            }}
          >
            Call Details
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: isDarkMode ? "black" : "#ECECEC" }]}>
          <View style={styles.text}>
            <Text style={styles.starttextView}>{safeData.Name}</Text>
            <Text style={styles.endText}>{localTime}</Text>
          </View>
          
          <View style={[styles.secondRadiusContainer, {
            shadowColor: "rgba(58, 86, 78, 0.15)",
            shadowOpacity: 0.5,
            shadowRadius: 3,
            shadowOffset: { height: 0, width: 0 },
            elevation: 2,
          }]}>
            <Text style={styles.textHeadLine}>{safeData.Callnote}</Text>
            <View
              style={{
                borderBottomWidth: 1,
                borderBottomColor: "#D3D3D3",
                marginLeft: 20,
                marginRight: 20,
                marginTop: 20,
              }}
            />
            <View style={styles.rowImage}>
              <TouchableOpacity onPress={callFunction}>
                <Image
                  source={require("../../images/call.png")}
                  style={styles.Image}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={callFunction}>
                <Text style={styles.allComponents}>
                  {safeData.Phone ? mobileNumberFormatter(safeData.Phone) : 'No phone number'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.rowImage}>
              <TouchableOpacity
                onPress={() => {
                  sendSMS();
                }}
              >
                <Image
                  source={require("../../images/comment.png")}
                  style={styles.Image}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  sendSMS();
                }}
              >
                <Text style={styles.allComponents}>
                  {safeData.Phone ? mobileNumberFormatter(safeData.Phone) : 'No phone number'}
                </Text>
              </TouchableOpacity>
            </View>
            {safeData.Email && (
              <View style={styles.rowImage}>
                <TouchableOpacity
                  onPress={() => Linking.openURL(`mailto:${safeData.Email}`)}
                  title={safeData.Email}
                >
                  <Image
                    source={require("../../images/msg.png")}
                    style={styles.Image}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => Linking.openURL(`mailto:${safeData.Email}`)}
                  title={safeData.Email}
                >
                  <Text style={styles.allComponents}>{safeData.Email}</Text>
                </TouchableOpacity>
              </View>
            )}
            {safeData.IsReaded.toLowerCase() === "false" ? (
              <View
                style={{
                  flexDirection: "row",
                  marginTop: 20,
                  marginLeft: 7,
                  justifyContent: "flex-start",
                }}
              >
                <Image
                  source={require("../../images/Company.png")}
                  style={[styles.Image, { width: 30, marginLeft: 2 }]}
                />

                <Text style={styles.allComponents}>{safeData.CompanyName}</Text>
              </View>
            ) : (
              <View></View>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CallDetails;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primaryColor,
  },
  backgroundWhite: {
    borderColor: Colors.white,
  },
  view: {
    backgroundColor: Colors.primaryColor,
  },
  text: {
    marginTop: 15,
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryColor,
    width: "95%",
    marginLeft:10,
    marginRight: 10
  },
  textContainer: {
    color: "white",
    alignSelf: "center",
    justifyContent: "center",
    fontSize: 20,
    marginTop: 20,
  },
  starttextView: {
    padding: 10,
    fontSize: 16,
    color: Colors.white,
    fontWeight: "bold",
    width: "50%"
  },
  endText: {
    width: "50%", 
    padding: 10,
    color: Colors.white,
    textAlign:'center'
  },
  insideText: {
    backgroundColor: Colors.insideText,
    color: Colors.white,
    fontSize: 15,
  },
  background: {
    backgroundColor: Colors.primaryColor,
  },
  card: {
    height: "100%",
    width:'100%',
    backgroundColor: "#E5E5E5",
  },
  textHeadLine: {
    color: "black",
    fontSize: 15,
    padding: 10,
    borderBottomColor: "grey",
  },
  header: {
    fontSize: 36,
    alignself: "self",
    color: "red",
    marginTop: 20,
    borderBottomColor: "#454545",
    borderBottomWidth: 0.5,
    marginLeft: 10,
    marginRight: 10,
  },
  bottomHeadline: {
    fontSize: 15,
    color: "black",
  },
  Image: {
    height: 30,
    marginLeft: 5,
    marginRight: 20,
  },
  rowImage: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "flex-start",
  },
  allComponents: {
    color: "black",
    marginTop: 5,
  },
  secondRadiusContainer: {
    backgroundColor: "white",
    margin: 10,
    padding: 10,
    marginBottom: "51%",
  },
});
