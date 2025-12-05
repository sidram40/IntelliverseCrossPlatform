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
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import CommonHeader from "../CommonHeader/CommonHeader";
import { useDispatch, useSelector } from "react-redux";
import NetInfo from "@react-native-community/netinfo";
import { _insert_update_Status } from "../../utils/API";
import React, { useEffect, useState } from "react";
import { setStatusList } from "../../redux/actions";
import { parseAndFormatPhoneNumber, validateStatusForm, getNationalNumber } from "../../utils/CommonFunctions";
import { getCountryCallingCode } from 'libphonenumber-js';
import countries from 'i18n-iso-countries';
import { statusListApi } from "../../utils/API";
import { DeleteStatus } from "../../utils/API";
import AppTexts from "../../utils/AppTexts";
import { useNavigation } from "@react-navigation/native";
import Loading from "react-native-whc-loading";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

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

// Use the same getCountryConfig logic as newStatus.js
const getCountryConfig = (countryCode) => {
  try {
    const callingCode = getCountryCallingCode(countryCode);
    const name = countries.getName(countryCode, 'en', { select: 'official' }) || countryCode;
    return {
      callingCode: [callingCode],
      cca2: countryCode,
      flag: `flag-${countryCode.toLowerCase()}`,
      name,
    };
  } catch (e) {
    // Fallback to US if anything goes wrong
    return {
      callingCode: ['1'],
      cca2: 'US',
      flag: 'flag-us',
      name: 'United States',
    };
  }
};

const RenderItemm = ({ route }) => {
  const {
    statusName,
    callTransferNumber,
    isActive,
    isCallOn,
    isSMSOn,
    statusId,
    isEmailOn,
    email,
    smsNumber,
    subscriberProductId,
  } = route?.params;

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [isLoading, setLoading] = useState(false);
  const userDetails = useSelector((state) => state?.userDetails);
  const [_statusName, setStatusName] = useState("");
  const [_Email, setEmail] = useState("");
  const [_Sms, setSmsTo] = useState("");
  const [_Transfer, setTransfer] = useState("");
  const [_EmailToggle, setEmailToggle] = useState(false);
  const [_SMSToggle, setSMSToggle] = useState(false);
  const [_TransferToggle, setTransferToggle] = useState(false);
  const [_IsActiveToggle, setIsActive] = useState(false);
  const [_disDlt, setdisDlt] = useState(false);
  const [smsCountry, setSmsCountry] = useState(getCountryConfig(userDetails?.defaultCountry || 'US'));
  const [transferCountry, setTransferCountry] = useState(getCountryConfig(userDetails?.defaultCountry || 'US'));
  const [showSmsCountryModal, setShowSmsCountryModal] = useState(false);
  const [showTransferCountryModal, setShowTransferCountryModal] = useState(false);
  const supportedCountries = useSelector((state) => state?.supportedCountries || ['US', 'IN', 'CA']);
  const defaultCountry = useSelector((state) => state?.defaultCountry || 'US');

  const handleTextChange = (text) => {
    const emojiRegex =
      /[\u{1F000}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F300}-\u{1F5FF}]/gu;
    const filteredText = text.replace(emojiRegex, "");
    setStatusName(filteredText);
  };

  // Helper to get full international number
  const getFullNumber = (national, country) => {
    if (!national) return '';
    return `+${country.callingCode[0]}${national}`;
  };

  // SMS input handler
  const handleTextChangePhone = (text) => {
    const digits = text.replace(/\D/g, '');
    setSmsTo(digits); // Only digits (national number)
  };

  // Transfer input handler
  const handleTextChangeTransferPhone = (text) => {
    const digits = text.replace(/\D/g, '');
    setTransfer(digits); // Only digits (national number)
  };

  // When user selects a country from modal for SMS
  const handleSmsCountrySelect = (country) => {
    setSmsCountry(country);
    if (_Sms) {
      // Try to reparse the current value with the new country
      const digits = _Sms.replace(/\D/g, '');
      if (!digits) {
        setSmsCountry(country);
        setSmsTo('');
      } else {
        const { formatted } = parseAndFormatPhoneNumber(digits, country.cca2);
        setSmsTo(formatted);
      }
    } else {
      setSmsCountry(country);
      setSmsTo('');
    }
  };

  // When user selects a country from modal for Transfer
  const handleTransferCountrySelect = (country) => {
    setTransferCountry(country);
    if (_Transfer) {
      const digits = _Transfer.replace(/\D/g, '');
      if (!digits) {
        setTransferCountry(country);
        setTransfer('');
      } else {
        const { formatted } = parseAndFormatPhoneNumber(digits, country.cca2);
        setTransfer(formatted);
      }
    } else {
      setTransferCountry(country);
      setTransfer('');
    }
  };

  const getStatusList = (subscriberProductId) => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        setLoading(true);
        statusListApi(userDetails.subscriberProductId)
          .then((response) => {
            if (response.errorCode =="0") {
              response.result = {
                message: "Status not found.",
                StatusList: [...response.result]
              }

              if (response?.result?.StatusList?.length > 0) {
                const requiredData = response?.result?.StatusList?.filter(
                  (s) => s.Id === subscriberProductId
                );

                if (requiredData && requiredData.length > 0) {
                  setEmailToggle(
                    requiredData?.[0]?.IsEmailOn?.toLowerCase() === "Y"
                      ? true
                      : false
                  );
                  setSMSToggle(
                    requiredData?.[0]?.IsSMSOn?.toLowerCase() === "Y"
                      ? true
                      : false
                  );
                  setTransferToggle(
                    requiredData?.[0]?.IsCallOn?.toLowerCase() === "Y"
                      ? true
                      : false
                  );
                  setIsActive(
                    requiredData?.[0]?.IsActive?.toLowerCase() === "Y"
                      ? true
                      : false
                  );
                  setStatusName(requiredData?.[0]?.StatusName);
                  setSmsTo(requiredData?.[0]?.SMSNumber);
                  setTransfer(requiredData?.[0]?.CallTransferNumber);
                  setEmail(requiredData?.[0]?.Email);
                }

                setLoading(false);
              }
            }
          })
          .catch((error) => {
            console.log('Error in statusListApi:', error);
            setLoading(false);
          })
          .finally(() => {
            setLoading(false);
          });
      }
    });
  };

  useEffect(() => {
    setEmailToggle(isEmailOn == "Y" ? true : false);
    setSMSToggle(isSMSOn == "Y" ? true : false);
    setTransferToggle(isCallOn == "Y" ? true : false);
    setIsActive(isActive == "Y" ? true : false);
    setStatusName(statusName);
    setEmail(email);

    // Extract and set only the national number for the input fields
    setSmsTo(smsNumber ? getNationalNumber(smsNumber).national : "");
    setTransfer(callTransferNumber ? getNationalNumber(callTransferNumber).national : "");

    // Set countries (optional: only if you want to update country pickers)
    if (smsNumber) {
      const { country } = getNationalNumber(smsNumber, smsCountry);
      setSmsCountry(getCountryConfig(country));
    }
    if (callTransferNumber) {
      const { country } = getNationalNumber(callTransferNumber, transferCountry);
      setTransferCountry(getCountryConfig(country));
    }

    if (subscriberProductId) {
      getStatusList(subscriberProductId);
    }
  }, [route?.params]);

  const _del_status = (statusId) => {
    Alert.alert("Alert", "Are you sure you want to delete status.", [
      {
        text: "Cancel",
        onPress: () => {},
        style: "cancel",
      },
      { text: "OK", onPress: () => delete_Status(statusId) },
    ]);
  };

  const delete_Status = async (statusId) => {
    setdisDlt(true);
    const response = await DeleteStatus(statusId);

    if (response) {
      if (Platform.OS === "android") {
        ToastAndroid.show("Status deleted  successfully.", ToastAndroid.SHORT);
      } else {
        Alert.alert("Status deleted  successfully.");
      }
      const res = await statusListApi(userDetails?.subscriberProductId);
      dispatch(setStatusList(res.data));
      setdisDlt(false);
      navigation?.goBack();
    }
  };

  const update_data = async () => {
    const formData = {
      statusName: _statusName,
      email: _Email,
      smsNumber: getFullNumber(_Sms, smsCountry),
      transferNumber: getFullNumber(_Transfer, transferCountry),
      emailToggle: _EmailToggle,
      smsToggle: _SMSToggle,
      transferToggle: _TransferToggle
    };

    const { isValid, errors } = validateStatusForm(formData);

    if (!isValid) {
      console.log('Validation failed:', errors);
      return;
    }

    const data = {
      StatusName: _statusName,
      Email: _Email,
      Type: "update",
      Id: statusId || subscriberProductId,
      CustomerId: userDetails.CustomerId,
      CallTransferNumber: getFullNumber(_Transfer, transferCountry),
      CreatedBy: userDetails.CustomerId,
      IsActive: _IsActiveToggle ? "Y" : "N",
      IsCallOn: _TransferToggle ? "Y" : "N",
      IsEmailOn: _EmailToggle ? "Y" : "N",
      IsSMSOn: _SMSToggle ? "Y" : "N",
      SMSNumber: getFullNumber(_Sms, smsCountry),
    };

    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        setLoading(true);
        _insert_update_Status(data)
          .then((response) => {
            if (response.errorCode == "0") {
              if (Platform.OS === "android") {
                ToastAndroid.show("Status Updated Successfully!", ToastAndroid.SHORT);
              } else {
                Alert.alert("Error!", response.errorMessage, [{ text: "Ok" }], {
                  cancelable: false,
                });
              }
            }
            if (subscriberProductId) {
              navigation?.goBack();
            } else {
              navigation.navigate("Status");
            }
          })
          .catch((error) => {
            console.log('Update error:', error);
          })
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
                  {/* Removed the Select Country title */}
                  {/* Removed close button for consistency with newStatus.js */}
                </View>
                <ScrollView>
                  {supportedCountries.map((countryCode) => {
                    const country = getCountryConfig(countryCode);
                    return (
                      <TouchableOpacity
                        key={countryCode}
                        style={[
                          styles.countryItem,
                          selectedCountry?.cca2 === countryCode && styles.selectedCountry
                        ]}
                        onPress={() => {
                          onSelect(country);
                          onClose();
                        }}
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

  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="always"
      >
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
                justifyContent: "space-between",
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
                ></Image>
              </TouchableOpacity>
              <Text
                style={{
                  color: "#FFFFFF",
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: "600",
                  marginRight: _IsActiveToggle ? "10%" : 0,
                }}
              >
                Update Status
              </Text>

              <TouchableOpacity onPress={() => _del_status(statusId)}>
                <Text
                  style={{
                    color: "#FFFFFF",
                    textAlign: "center",
                    fontSize: 15,
                    marginRight: 15,
                    fontWeight: "400",
                  }}
                >
                  {_disDlt ? "Deleting..." : _IsActiveToggle ? "" : "Delete"}
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.rootcontainer1,
                { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
              ]}
            >
              <View style={styles.container}>
                <View style={[styles.viewtext]}>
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
                  onChangeText={(name) => handleTextChange(name)}
                  value={_statusName}
                  maxLength={50}
                  placeholder="Enter status name"
                  style={[
                    styles.textinput,
                    {
                      width: "100%",
                      flexDirection: "row",
                      justifyContent: "space-around",
                      placeholder: "Enter status name",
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
                      placeholder:"Enter email",
                      alignItems: "center",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                  onChangeText={(Email) => setEmail(Email)}
                  value={_Email}
                  keyboardType="email-address"
                  placeholder="Enter email"
                  maxLength={200}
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
                    style={[
                      styles.phoneInput,
                      {
                        backgroundColor: "#FFFFFF",
                      },
                    ]}
                    keyboardType="numeric"
                    maxLength={17}
                    placeholder="Enter minimum 10 digits"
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
                      {
                        color: isDarkMode ? "white" : "black",
                      },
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
                    placeholder="Enter minimum 10 digits"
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
                  onPress={() => {
                    console.log("Update button pressed");
                    update_data();
                  }}
                  style={styles.button}
                >
                  <Text style={{ color: "#fff", fontSize: 16 }}>
                    Update Status
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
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
      </ScrollView>
    </SafeAreaView>
  );
};

export default RenderItemm;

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
    fontSize: 14,
    height: 40,
    elevation: 10,
    paddingLeft: 20,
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
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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
});
