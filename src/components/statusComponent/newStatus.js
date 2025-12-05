import {
  TextInput,
  View,
  StyleSheet,
  Alert,
  Text,
  Image,
  Switch,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ToastAndroid,
  Platform,
  useColorScheme,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import CommonHeader from "../CommonHeader/CommonHeader";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { _insert_update_Status } from "../../utils/API";
import NetInfo from "@react-native-community/netinfo";
import Loading from "react-native-whc-loading";
import { useNavigation } from "@react-navigation/native";
import { useMemo } from "react";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { parsePhoneNumberFromString, getCountryCallingCode } from 'libphonenumber-js';
import { validateStatusForm } from "../../utils/CommonFunctions";
import countries from 'i18n-iso-countries';
countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

// Helper to convert country code to emoji flag
const countryCodeToFlagEmoji = (countryCode) => {
  if (!countryCode) return '';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
};

// Helper to get E.164 format
const getE164 = (number, country) => {
  try {
    const phoneNumberObj = parsePhoneNumberFromString(number, country.cca2);
    if (phoneNumberObj) {
      return phoneNumberObj.format('E.164');
    }
    return number;
  } catch {
    return number;
  }
};

function NewStatus() {
  const navigation = useNavigation();
  const [isLoading, setLoading] = useState(false);
  const [_statusName, setStatusName] = useState("");
  const [_Email, setEmail] = useState("");
  const [_Sms, setSmsTo] = useState("");
  const [_Transfer, setTransfer] = useState("");
  const [_EmailToggle, setEmailToggle] = useState(false);
  const [_SMSToggle, setSMSToggle] = useState(false);
  const [_TransferToggle, setTransferToggle] = useState(false);
  const [_IsActiveToggle, setIsActive] = useState(false);
  const [_disDlt, setdisDlt] = useState(false);
  const userDetails = useSelector((state) => state.userDetails);
  const supportedCountries = useSelector((state) => state.supportedCountries) || [];
  const defaultCountry = useSelector((state) => state.defaultCountry) || 'US';
  const [smsCountry, setSmsCountry] = useState({ cca2: defaultCountry, callingCode: [getCountryCallingCode(defaultCountry)] });
  const [transferCountry, setTransferCountry] = useState({ cca2: defaultCountry, callingCode: [getCountryCallingCode(defaultCountry)] });
  const [showSmsCountryModal, setShowSmsCountryModal] = useState(false);
  const [showTransferCountryModal, setShowTransferCountryModal] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      setEmail("");
      setSmsTo("");
      setTransfer("");
      setStatusName("");
      setEmailToggle(false);
      setSMSToggle(false);
      setTransferToggle(false);
      setIsActive(false);
      setSmsCountry({ cca2: defaultCountry, callingCode: [getCountryCallingCode(defaultCountry)] });
      setTransferCountry({ cca2: defaultCountry, callingCode: [getCountryCallingCode(defaultCountry)] });
    });
    return unsubscribe;
  }, [navigation, defaultCountry]);

  const handleTextChange = (text) => {
    const emojiRegex = /[\u{1F000}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F300}-\u{1F5FF}]/gu;
    const filteredText = text.replace(emojiRegex, "");
    setStatusName(filteredText);
  };

  const handleTextChangePhone = (text) => {
    setSmsTo(text);
  };

  const handleTextChangeTransferPhone = (text) => {
    try {
      // Remove any non-digit characters except + at start
      const cleanNumber = text.replace(/[^\d+]/g, '');
      
      // If input is empty, only clear the number, not the country
      if (!cleanNumber) {
        setTransfer('');
        return;
      }
      // Parse the phone number
      const phoneNumberObj = parsePhoneNumberFromString(cleanNumber, transferCountry.cca2);
      if (phoneNumberObj) {
        // Format the number according to the selected country's format
        const formattedNumber = phoneNumberObj.formatNational();
        setTransfer(formattedNumber);
        // If the country code changes, update the selected country
        if (phoneNumberObj.country !== transferCountry.cca2) {
          const newCountry = {
            callingCode: [phoneNumberObj.countryCallingCode],
            cca2: phoneNumberObj.country,
            flag: `flag-${phoneNumberObj.country.toLowerCase()}`,
            name: phoneNumberObj.country || 'United States',
          };
          setTransferCountry(newCountry);
        }
      } else {
        // If parsing fails, just update with cleaned number
        setTransfer(cleanNumber);
      }
    } catch (error) {
      console.log('Error formatting phone number:', error);
      setTransfer(text);
    }
  };

  // When user selects a country from modal for SMS
  const handleSmsCountrySelect = (country) => {
    setSmsCountry({ cca2: country.cca2, callingCode: [getCountryCallingCode(country.cca2)] });
    setShowSmsCountryModal(false);
    if (_Sms) {
      try {
        const phoneNumberObj = parsePhoneNumberFromString(_Sms, country.cca2);
        if (phoneNumberObj) {
          setSmsTo(phoneNumberObj.formatNational());
        } else {
          setSmsTo(_Sms);
        }
      } catch (error) {
        console.log('Error formatting phone number:', error);
        setSmsTo(_Sms);
      }
    } else {
      setSmsTo('');
    }
  };

  // When user selects a country from modal for Transfer
  const handleTransferCountrySelect = (country) => {
    setTransferCountry({ cca2: country.cca2, callingCode: [getCountryCallingCode(country.cca2)] });
    setShowTransferCountryModal(false);
    if (_Transfer) {
      try {
        const phoneNumberObj = parsePhoneNumberFromString(_Transfer, country.cca2);
        if (phoneNumberObj) {
          setTransfer(phoneNumberObj.formatNational());
        } else {
          setTransfer(_Transfer);
        }
      } catch (error) {
        console.log('Error formatting phone number:', error);
        setTransfer(_Transfer);
      }
    } else {
      setTransfer('');
    }
  };

  const renderCountryModal = (visible, onClose, selectedCountry, onSelect) => {
    return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.modalContainer}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  
                </View>
                <ScrollView>
                  {supportedCountries.map((countryCode) => {
                    const country = {
                      callingCode: [getCountryCallingCode(countryCode)],
                      cca2: countryCode,
                      flag: `flag-${countryCode.toLowerCase()}`,
                      name: countries.getName(countryCode, 'en', { select: 'official' }) || countryCode
                    };
                    return (
                      <TouchableOpacity
                        key={countryCode}
                        style={[
                          styles.countryItem,
                          selectedCountry?.cca2 === countryCode && styles.selectedCountry
                        ]}
                        onPress={() => onSelect(country)}
                      >
                        <Text style={styles.countryFlag}>{countryCodeToFlagEmoji(country.cca2)}</Text>
                        <Text style={styles.countryName}>{country.name}</Text>
                        <Text style={styles.countryCode}>+{country.callingCode[0]}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  };


  const _addStatus = () => {
    const formData = {
      statusName: _statusName,
      email: _Email,
      smsNumber: _Sms,
      transferNumber: _Transfer,
      emailToggle: _EmailToggle,
      smsToggle: _SMSToggle,
      transferToggle: _TransferToggle
    };

    const { isValid } = validateStatusForm(formData);

    if (!isValid) {
      return;
    }

    const data = {
      CallTransferNumber: getE164(_Transfer, transferCountry),
      CreatedBy: "",
      CustomerId: userDetails.subscriberProductId,
      Email: _Email,
      Id: "",
      IsActive: _IsActiveToggle ? "Y" : "N",
      IsCallOn: _TransferToggle ? "Y" : "N",
      IsEmailOn: _EmailToggle ? "Y" : "N",
      IsSMSOn: _SMSToggle ? "Y" : "N",
      SMSNumber: getE164(_Sms, smsCountry),
      StatusName: _statusName,
      Type: "insert",
    };

    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        setLoading(true);
        _insert_update_Status(data)
          .then((response) => {
            if (response.errorCode == "0") {            
              if (Platform.OS === "android") {
                ToastAndroid.show("New status added successfully.", ToastAndroid.SHORT);
              } else {
                Alert.alert("Error!", response.errorMessage, [{ text: "Ok" }], {
                  cancelable: false,
                });
              }
             // return false;
            }
            if (Platform.OS === "ios") {
              Alert.alert("New status added successfully.");
            }
            ToastAndroid.show("New status added successfully.",ToastAndroid.SHORT);
            
            setStatusName("");
            setEmail("");
            setSmsTo("");
            setTransfer("");
            setEmailToggle(false);
            setSMSToggle(false);
            setTransferToggle(false);
            setIsActive(false);
            navigation.navigate("Status");
          })
          .catch((error) => {})
          .finally(() => {
            setLoading(false);
          });
      } else {
        Alert.alert("Error!", AppTexts.noInternetConnection, [{ text: "Ok" }], {
          cancelable: false,
        });
      }
    });
  };
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
    >
      <KeyboardAwareScrollView style={{ flex: 1 }}>
        <View
          style={{
            backgroundColor: isDarkMode ? "black" : "white",
            height: hp("7.2%"),
          }}
        >
          <CommonHeader navigation={navigation} notifiy={true} />
        </View>

        <View
          style={{
            flex: 0.9,
            backgroundColor: isDarkMode ? "black" : "#ECECEC",
          }}
        >
          <View
            style={[
              styles.rootconatiner,
              { backgroundColor: isDarkMode ? "black" : "#1C74B6" },
            ]}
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
                    Platform.OS === "android"
                      ? Platform?.constants?.Brand === "realme"
                        ? wp("20%")
                        : wp("25%")
                      : wp("20%"),
                  fontWeight: "bold",
                }}
              >
                New Status
              </Text>
            </View>

            <ScrollView
              style={[
                styles.rootcontainer1,
                { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
              ]}
            >
              <View style={styles.container}>
                {/* Status Name Text */}

                <View style={styles.viewtext}>
                  <Text
                    style={[
                      styles.statusNameInputView,
                      { color: isDarkMode ? "white" : "black" },
                    ]}
                  >
                    Status Name
                  </Text>
                </View>

                <TextInput
                  onChangeText={(text) => handleTextChange(text)}
                  value={_statusName}
                  maxLength={50}
                  placeholder="Enter status name"
                  keyboardType="email-address"
                  style={[
                    styles.textinput,
                    {
                      width: "100%",
                      flexDirection: "row",
                      justifyContent: "space-around",
                      alignItems: "center",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                />
                <View style={styles.text2}>
                  <Text
                    style={[
                      styles.statusNameInputView,
                      { color: isDarkMode ? "white" : "black" },
                    ]}
                  >
                    Email
                  </Text>

                  <Switch
                    trackColor={{ false: "grey", true: "#1C74B6" }}
                    ios_backgroundColor="grey"
                    thumbColor={true ? "white" : "white"}
                    onValueChange={(r) => setEmailToggle(r)}
                    value={_EmailToggle}
                  />
                </View>

                <TextInput
                  style={[
                    styles.textinput,
                    {
                      width: "100%",
                      flexDirection: "row",
                      justifyContent: "space-around",
                      alignItems: "center",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                  maxLength={200}
                  placeholder="Enter email"
                  keyboardType="email-address"
                  onChangeText={(Email) => setEmail(Email)}
                  value={_Email}
                />
                <View style={styles.text2}>
                  <Text
                    style={[
                      styles.statusNameInputView,
                      { color: isDarkMode ? "white" : "black" },
                    ]}
                  >
                    SMS Number
                  </Text>

                  <Switch
                    trackColor={{ false: "grey", true: "#1C74B6" }}
                    ios_backgroundColor="grey"
                    thumbColor={true ? "white" : "white"}
                    onValueChange={(r) => setSMSToggle(r)}
                    value={_SMSToggle}
                  />
                </View>

                <View style={styles.phoneInputContainer}>
                  <TouchableOpacity
                    style={styles.countryButton}
                    onPress={() => setShowSmsCountryModal(true)}
                  >
                    <Text style={styles.countryFlag}>
                      {countryCodeToFlagEmoji(smsCountry?.cca2 || defaultCountry)}
                    </Text>
                    <Text style={styles.countryCode}>
                      +{smsCountry?.callingCode?.[0] || getCountryCallingCode(defaultCountry)}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    onChangeText={handleTextChangePhone}
                    value={_Sms}
                    onBlur={() => {
                      try {
                        const phoneNumberObj = parsePhoneNumberFromString(_Sms, smsCountry.cca2);
                        if (phoneNumberObj) {
                          setSmsTo(phoneNumberObj.formatNational());
                        }
                      } catch (error) {
                        // Do nothing, keep as is
                      }
                    }}
                    style={[
                      styles.phoneInput,
                      {
                        backgroundColor: "#FFFFFF",
                      },
                    ]}
                    keyboardType="numeric"
                    maxLength={17}
                    placeholder="Enter the sms number"
                  />
                </View>

                {renderCountryModal(
                  showSmsCountryModal,
                  () => setShowSmsCountryModal(false),
                  smsCountry,
                  handleSmsCountrySelect
                )}

                <View style={styles.text2}>
                  <Text
                    style={[
                      styles.statusNameInputView,
                      { color: isDarkMode ? "white" : "black" },
                    ]}
                  >
                    Transfer to
                  </Text>

                  <Switch
                    trackColor={{ false: "grey", true: "#1C74B6" }}
                    ios_backgroundColor="grey"
                    thumbColor={true ? "white" : "white"}
                    onValueChange={(t) => setTransferToggle(t)}
                    value={_TransferToggle}
                  />
                </View>

                <View style={styles.phoneInputContainer}>
                  <TouchableOpacity
                    style={styles.countryButton}
                    onPress={() => setShowTransferCountryModal(true)}
                  >
                    <Text style={styles.countryFlag}>
                      {countryCodeToFlagEmoji(transferCountry?.cca2 || defaultCountry)}
                    </Text>
                    <Text style={styles.countryCode}>
                      +{transferCountry?.callingCode?.[0] || getCountryCallingCode(defaultCountry)}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={[
                      styles.phoneInput,
                      {
                        backgroundColor: "#FFFFFF",
                      },
                    ]}
                    onChangeText={handleTextChangeTransferPhone}
                    value={_Transfer}
                    maxLength={17}
                    placeholder="Enter the phone number"
                    keyboardType="numeric"
                  />
                </View>

                {renderCountryModal(
                  showTransferCountryModal,
                  () => setShowTransferCountryModal(false),
                  transferCountry,
                  handleTransferCountrySelect
                )}

                <View style={styles.text2}>
                  <Text
                    style={[
                      styles.statusNameInputView,
                      { color: isDarkMode ? "white" : "black" },
                    ]}
                  >
                    Make my active status
                  </Text>

                  <Switch
                    trackColor={{ false: "grey", true: "#1C74B6" }}
                    ios_backgroundColor="grey"
                    thumbColor={true ? "white" : "white"}
                    onValueChange={(s) => setIsActive(s)}
                    value={_IsActiveToggle}
                  />
                </View>

                <TouchableOpacity
                  onPress={() => _addStatus()}
                  style={styles.button}
                >
                  <Text style={{ color: "#fff", fontSize: 16 }}>
                    Add Status
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>

        {
          <Loading
            style={{
              flex: 1,
              justifyContent: "center",
            }}
            loading={isLoading}
          />
        }
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

export default NewStatus;

const styles = StyleSheet.create({
  rootconatiner: {
    backgroundColor: "#1C74B6",
    position: "relative",
  },

  rootcontainer1: {
    backgroundColor: "#F8FAFB",
  },
  container: {
    marginTop: 5,
    padding: 16,
    width: "100%",
    height: "100%",
  },
  textconatiner: {
    borderWidth: 1,
    borderColor: "#FFFFFF",
    backgroundColor: "#FFFFFF",
    elevation: 10,
    height: 132,
    marginBottom: 12,
    padding: 10,
  },
  text: {
    color: "#1C74B6",
    fontWeight: "600",
    fontSize: 18,
  },

  viewconatiner: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    justifyContent: "space-between",
    flexDirection: "row",
  },

  viewconatiner1: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    flexDirection: "row",
  },
  viewtext: {
    padding: 10,
  },
  textinput: {
    height: Platform.OS === "ios" ? 35 : 40,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
    fontSize: 14,
    height: 40,
    elevation: 10,
    paddingLeft: 20,
    color: "#5D6066",
  },

  text2: {
    flexDirection: "row",
    padding: 10,
    justifyContent: "space-between",
  },
  statusNameInputView: {
    color: "#5D6066",
    fontSize: 14,
  },
  button: {
    borderRadius: 8,
    backgroundColor: "#1C74B6",
    textAlign: "center",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
    height: 40,
    marginBottom: 150,
  },
  mainViewContainers: {
    marginLeft: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedCountry: {
    backgroundColor: '#f0f0f0',
  },
  countryFlag: {
    fontSize: 20,
    marginRight: 10,
  },
  countryName: {
    flex: 1,
    fontSize: 16,
    textAlign: 'left',
  },
  countryCode: {
    fontSize: 16,
    color: '#666',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginBottom: 10,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 10,
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    paddingLeft: 15,
    fontSize: 14,
    elevation: 10,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    marginBottom: 5,
  },
});
