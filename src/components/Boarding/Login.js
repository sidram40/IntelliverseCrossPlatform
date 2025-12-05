import React, { useEffect, useState } from "react";
import messaging from "@react-native-firebase/messaging";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  StatusBar,
  BackHandler,
  Platform,
  useColorScheme,
  Linking,
  PermissionsAndroid,
} from "react-native";
import AppStyles from "../../styles/AppStyles";
import { useFocusEffect } from "@react-navigation/native";
import { loginApi,getProductFeatures, capanicusloginApi, appLoginApiUrl } from "../../utils/API";
import NetInfo from "@react-native-community/netinfo";
import {
  setLoginDeatils,
  setSmsStatusData,
  setUserDetails,
  setFeatures,
  setIsSmsEnabled,
  setIsPhoneEnabled,
  setSupportedCountries,
  setDefaultCountry,
  setAllCountries,
  setCustomerId,
} from "../../redux/actions";
import DeviceInfo from "react-native-device-info";
import { useDispatch, useSelector } from "react-redux";
import { token } from "../../utils/NotificationHandler";
import { getCountries, getCountryCallingCode } from 'libphonenumber-js';
import AsyncStorage from "@react-native-async-storage/async-storage";

const Login = ({ navigation }) => {
  const email = useSelector((state) => state?.loginDetails);
  const deviceToken = useSelector((state) => state?.deviceToken);
  const testDta = useSelector((state) => state?.userDetails);

  console.log(deviceToken?.token, "======DEV TOKEN")

  const [isLoading, setLoading] = useState(false);
  const [emailInput, onChangeEmailInput] = useState("");
  const [passwordInput, onChangePasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const dispatch = useDispatch();
  let deviceId = DeviceInfo.getDeviceId();


  useEffect(() => {
    // if (email) onChangeEmailInput(email);
    // return () => onChangePasswordInput("");
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      BackHandler.addEventListener("hardwareBackPress", handleBackButtonClick);
      return () => {
        BackHandler.removeEventListener(
          "hardwareBackPress",
          handleBackButtonClick
        );
      };
    }, [])
  );

  function handleBackButtonClick() {
    BackHandler.exitApp();
    return true;
  }

  const showPasswordMethod = () => {
    setShowPassword(!showPassword);
  };
  
  const callLoginApi = () => {
    NetInfo.fetch().then((state) => {      
      if (state.isConnected) {
        setLoading(true);
        console.log("emailInput", emailInput);
        console.log("passwordInput", passwordInput);
        dispatch(setLoginDeatils(emailInput));

        const deviceType = Platform.OS === "android" ? "android" : "ios";
       
        loginApi(emailInput, passwordInput, deviceType, deviceToken?.token)
          .then(async (response) => {
             if (response.errorCode == "0") {
              console.log("before subscribeToTopic: ",response?.result?.subscriberProductId);
              await messaging().subscribeToTopic(response?.result?.subscriberProductId);
              console.log("registration successfull");
             setLoading(false);
             if (!response.result) {
              console.log("response: ",response);
                  response.result = {};
              } 
              
              // Call capanicusloginApi to get customer ID
              try {
                const capanicusResponse = await capanicusloginApi(emailInput, passwordInput, deviceType, deviceToken?.token);
               if(capanicusResponse.success){
                  response.result.customerId = capanicusResponse.data.CustomerId;
                  dispatch(setCustomerId(capanicusResponse.data.CustomerId));
                  console.log('Customer ID from telephony:', capanicusResponse.data.CustomerId);
                } else {                  
                  console.log('Using fallback customer ID is  null');
                }
              } catch (error) {
                console.log('error: ', error);
                 Alert.alert("Error connecting telephony! :", error.message, [{ text: "Ok" }], {
                    cancelable: false,
                  });
                // Fallback if capanicus API throws error
               
              }
              
              response.result.serviceNumber = response.result.fullPhone;
              dispatch(setUserDetails(response?.result));
              dispatch(setSmsStatusData(response?.result?.subscriberProductId));
              if(response?.result?.subscriberProductId){
                getProductFeatures(response?.result?.subscriberProductId).then((getFeaturesresponse) => {
                  dispatch(setFeatures(getFeaturesresponse.result.features));
                  const hasSmsValue = getHasSmsValue(getFeaturesresponse.result);
                  const hasCallingValue = getHasCallingValue(getFeaturesresponse.result);
                  const transferCountries = getSupportedCountries(getFeaturesresponse.result);
                  const defaultCountry = getDefaultCountry(getFeaturesresponse.result);
                  const allCountries = getAllCountries(getFeaturesresponse.result);
                  
                  dispatch(setIsSmsEnabled(hasSmsValue));                     
                  dispatch(setIsPhoneEnabled(hasCallingValue));
                  dispatch(setSupportedCountries(transferCountries));
                  dispatch(setDefaultCountry(defaultCountry));
                  dispatch(setAllCountries(allCountries));
                })
              } 
                    onChangePasswordInput("");
                           
                    handleNotificationPermissions().then(() =>
                        handleOverlayPermissions()).then(() => {                         
                          console.log("All permissions completed, navigating to home");
                          navigation.navigate("DrawerNavigator", { screen: "Home" });                     
                      }).catch((error) => {
                        console.error('Error in permission handling telephony:', error);
                        navigation.navigate("DrawerNavigator", { screen: "Home" });
                      });
              
            } else if (response.errorMessage) {
              setLoading(false);
              Alert.alert("Error! ION1:", response.errorMessage, [{ text: "Ok" }], {
                cancelable: false,
              });
            }
          })
          .catch((error) => {
            console.log("errorrr:" , error);
             const errorMessage = `status: ${error.status} \nMessage: ${error.message}\n\nAPI: ${error.apiurl}\n: ${error.error}`;
  
          Alert.alert(
            "Error! ION2:", errorMessage, [{ text: "Ok" }], { 
              cancelable: false 
            });
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
      }
    });
  };

  const getHasSmsValue = (response) => {
    const hasSmsFeature = response.features.find(feature => feature.id === "HAS_SMS");
    return hasSmsFeature ? hasSmsFeature.name : null; // Returns "N" or null if not found
  };

  const getHasCallingValue = (response) => {
    const hasCallingFeature = response.features.find(feature => feature.id === "HAS_CALLING");
    return hasCallingFeature ? hasCallingFeature.name : "N"; // Returns feature name or "N" if not found
  };

  /**
   * Extracts supported countries from the features response
   * Input: response object containing features array with TRANSFER_COUNTRIES feature
   * Format: TRANSFER_COUNTRIES feature name is expected to be like "Y_'US','IN','CA'"
   * Output: Array of uppercase country codes e.g. ['US', 'IN', 'CA']
   */
  const getSupportedCountries = (response) => {
    const supportedCountriesFeature = response.features.find(feature => feature.id === "TRANSFER_COUNTRIES");
    if (supportedCountriesFeature?.name) {
      const countriesStr = supportedCountriesFeature.name.split('_')[1];
      return countriesStr
        .replace(/['"]/g, '')
        .split(',')
        .map(country => country.trim().toUpperCase());
    }
    return [];
  };

  /**
   * Extracts default country from the features response
   * Input: response object containing features array with DEFAULT_COUNTRY feature
   * Format: DEFAULT_COUNTRY feature name is expected to be like "Y_'US'"
   * Output: Single country code string e.g. "US"
   */
  const getDefaultCountry = (response) => {
    const defaultCountryFeature = response.features.find(feature => feature.id === "DEFAULT_COUNTRY");
    if (defaultCountryFeature && defaultCountryFeature.name) {
      // Extract country from the format "Y_'US'"
      return defaultCountryFeature.name.split('_')[1].replace(/'/g, '').trim();
    }
    return "";
  };

  /**
   * Gets all available countries with their names
   * Input: response object containing features array with ALL_COUNTRIES feature
   * Format: ALL_COUNTRIES feature name is expected to be like "Y_'US','IN','CA'"
   * Output: Array of objects with country code and name e.g. [{code: 'US', name: 'United States'}, ...]
   * Fallback: If feature not found, returns all countries from libphonenumber-js
   */
  const getAllCountries = (response) => {
    const allCountriesFeature = response.features.find(feature => feature.id === "ALL_COUNTRIES");
    if (allCountriesFeature && allCountriesFeature.name) {
      // Extract countries from the format "Y_'US','IN','CA'"
      const countriesStr = allCountriesFeature.name.split('_')[1];
      return countriesStr.replace(/'/g, '').split(',').map(country => ({
        code: country.trim(),
        name: getCountryName(country.trim())
      }));
    }
    // Fallback to libphonenumber-js countries if feature not found
    return getCountries().map(code => ({
      code,
      name: getCountryName(code)
    }));
  };

  /**
   * Gets country name from country code using libphonenumber-js metadata
   * Input: Two-letter country code (e.g. 'US', 'IN')
   * Output: Full country name (e.g. 'United States', 'India')
   * Fallback: Returns the country code if name not found in metadata
   */
  const getCountryName = (code) => {
    // Use libphonenumber-js metadata for country names
    try {
      const metadata = require('libphonenumber-js/metadata.min.json');
      const countryData = metadata.countries[code];
      if (countryData && countryData[1]) {
       return countryData[1]; // Country name is at index 1
      }
    } catch (error) {
      console.log('Error getting country name from metadata:', error);
    }
    return code; // Fallback to code if name not found
  };

  const isDarkMode = useColorScheme() === 'dark';

  // Function to handle notification permissions
  const handleNotificationPermissions = () => {
    return new Promise((resolve) => {
      console.log(' Starting notification permission check...');
      
      if (Platform.OS === 'android') {
        // Use PermissionsAndroid to force the system dialog
        PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Notification Permission',
            message: 'Intelliverse needs notification permission to send you important updates.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        ).then((granted) => {
          console.log(' Android notification permission result:', granted);
          resolve();
        }).catch((error) => {
          console.error(' Error requesting Android notification permission:', error);
          resolve(); // Continue anyway
        });
      } else {
        // For iOS, use Firebase messaging
        messaging().requestPermission().then((authStatus) => {
          console.log(' iOS notification permission request completed:', authStatus);
          resolve();
        }).catch((error) => {
          console.error(' Error requesting iOS notification permission:', error);
          resolve(); // Continue anyway
        });
      }
    });
  };

  // Function to handle overlay permissions
  const handleOverlayPermissions =  () => {
    return new Promise((resolve) => {
      console.log(' Starting overlay permission request...');
      
      if (Platform.OS === 'android') {
        // Check if we've asked before
        AsyncStorage.getItem('overlayPermissionAsked').then((asked) => {
          console.log(' Overlay permission asked before:', asked);
          
          if (asked) {
            console.log(' Overlay permission already asked before, skipping');
            resolve();
          } else {
            console.log(' First time login, showing overlay permission dialog');
            // Show dialog with options to open settings
            Alert.alert(
              'Overlay Permission',
              'Intelliverse needs overlay permission to show call screens when the app is in the background. Would you like to enable it now?',
              [
                { 
                  text: 'Not Now', 
                  style: 'cancel',
                  onPress: () => {
                    console.log(' User chose not to enable overlay permission');
                    AsyncStorage.setItem('overlayPermissionAsked', 'true');
                    resolve();
                  }
                },
                { 
                  text: 'Enable', 
                  onPress: () => {
                    console.log(' User chose to enable overlay permission');
                    AsyncStorage.setItem('overlayPermissionAsked', 'true');
                    // Open Android settings page
                    Linking.openSettings();
                    resolve();
                  }
                }
              ],
              { cancelable: false }
            );
          }
        }).catch((error) => {
          console.error(' Error checking overlay permission status:', error);
          resolve(); // Continue anyway
        });
      } else {
        // For iOS, no overlay permission needed
        console.log(' iOS platform, no overlay permission needed');
        resolve();
      }
    });
  };



  return (
    <View style={{ backgroundColor: isDarkMode ? "black" : "white" }}>
      <SafeAreaView>
        <StatusBar />
        <View style={{ height: "100%" }}>
          <ScrollView
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          >
            <View style={{ justifyContent: "center", margin: 55 }}>
              <View style={{ alignItems: "center", margin: 20 }}>
                <Image
                  source={require("../../images/GAS-logo-png.png")}
                  style={{ height: 31, width: 299 }}
                  resizeMode="stretch"
                />
              </View>

              <Text
                style={{
                  color: "#1C74B6",
                  fontStyle: "normal",
                  fontWeight: "600",
                  fontSize: 18,
                }}
              >
                Sign In
              </Text>
              <View
                style={[
                  AppStyles.grayBorderTextInputView,
                  { marginTop: 5, marginBottom: 10 },
                ]}
              >
                <TextInput
                  style={[AppStyles.commonTextInput, { color: "black" }]}
                  placeholder="Username"
                  value={emailInput}
                  autoFocus={true}
                  placeholderTextColor={isDarkMode ? "black" : "black"}
                  onChangeText={(text) => onChangeEmailInput(text)}
                  autoCapitalize={"none"}
                  keyboardType="email-address"
                  multiline={false}
                  numberOfLines={1}
                />
              </View>

              <View
                style={{
                  marginTop: 10,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  backgroundColor: "#F8F8F8",
                  borderWidth: 1,
                  borderColor: " rgba(176, 176, 176, 0.7)",
                  borderRadius: 8,
                  width: '100%'
                }}
              >
                <TextInput
                  style={[
                    AppStyles.commonTextInput,
                    { color: "black", width: "90%" },
                  ]}
                  placeholder="Password"
                  secureTextEntry={showPassword}
                  placeholderTextColor={isDarkMode ? "black" : "black"}
                  value={passwordInput}
                  autoCapitalize={"none"}
                  onChangeText={(text) => onChangePasswordInput(text)}
                  multiline={false}
                  numberOfLines={1}
                />
                <TouchableOpacity
                  onPress={showPasswordMethod}
                  style={{ alignSelf: "center" }}
                >
                  <Image
                    style={{ height: 30, width: 30, tintColor: "#000000" }}
                    resizeMode="cover"
                    source={
                      showPassword === true
                        ? require("../../images/eye_off.png")
                        : require("../../images/eye.png")
                    }
                  />
                </TouchableOpacity>
              </View>
              <View
                style={{
                  justifyContent: "flex-end",
                  alignItems: "center",
                  flexDirection: "row",
                  marginTop: 20,
                  marginBottom: 20,
                }}
              >
                {/* <TouchableOpacity
                  style={{ alignItems: "center" }}
                  onPress={() => navigation.navigate("ForgotPassword")}
                >
                  <Text style={[AppStyles.grayText, AppStyles.leftTextAlign]}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity> */}
              </View>

              <View
                style={{
                  height: 40,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <TouchableOpacity
                  style={[
                    AppStyles.redTouchableOpacity,
                    { width: "100%", height: "100%" },
                  ]}
                  onPress={() => callLoginApi()}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text
                      style={[AppStyles.whiteText, AppStyles.centerTextAlign]}
                    >
                      Sign In
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  flexDirection: "row",
                  marginTop: 20,
                  marginBottom: 20,
                }}
              >
                <Text
                  style={{
                    fontStyle: "normal",
                    fontWeight: "400",
                    fontSize: 14,
                    textAlign: "center",
                    letterSpacing: 1,
                    color: isDarkMode ? "white" : "#3F4246",
                  }}
                >
                  Don't have an account?
                </Text>

                <Text>{"\n"}</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate("SignUpWebView")}
                  style={{ alignItems: "center" }}
                >
                  <Text
                    style={{
                      fontStyle: "normal",
                      fontWeight: "400",
                      fontSize: 14,
                      textAlign: "center",
                      letterSpacing: 1,
                      color: "#1C74B6",
                      marginLeft: 3
                    }}
                  >
                    Sign up here
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={{ height: 56 }} />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default Login;
