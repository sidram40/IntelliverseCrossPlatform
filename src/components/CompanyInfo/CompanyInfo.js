import React, { useEffect, useState } from "react";
import {
  TextInput,
  View,
  StyleSheet,
  Alert,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  FlatList,
  ScrollView,
  ToastAndroid,
  Platform,
  Switch,
  useColorScheme,
} from "react-native";
import { setAivrLookups } from "../../redux/actions";
import { setProfileList } from "../../redux/actions";
import CommonHeader from "../CommonHeader/CommonHeader";
import { useDispatch, useSelector } from "react-redux";
import NetInfo from "@react-native-community/netinfo";
import { ProfileApi, UpdateProfileApi } from "../../utils/API";
import { AivrLookUpApi } from "../../utils/API";

import Loading from "react-native-whc-loading";
import CompanyInfoStyle from "./CompanyInfoStyle";
import ModalDropdown from "react-native-modal-dropdown";
import checkImg from "../../images/checkbox.png";
import uncheckImg from "../../images/uncheckbox.png";
import { useIsFocused } from "@react-navigation/native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";
import { mobileNumberFormatter } from "../../utils/CommonFunctions";
let checkIdVal = "";
const CompanyInfo = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const setProfile = useSelector((state) => state.setProfile);
  const [isLoading, setLoading] = useState(false);
  const userDetails = useSelector((state) => state.userDetails);
  const isFocused = useIsFocused();
  const [CompanyName, setCompanyName] = useState("");
  const [ProfileId, setProfileId] = useState("");
  const [Name, setName] = useState("");
  const [Number, setNumber] = useState("");
  const [Email, setEmail] = useState("");
  const [greetingId, setGreetingId] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [representTypeId, setRepresentedTypeId] = useState("");
  const [assistantVoiceId, setAssistantVoiceId] = useState("");
  const [timeZoneId, setTimeZoneId] = useState("");


  const [GreetingsType, setGreetingsType] = useState([]);
  const [RepresentType, setRepresentType] = useState([]);
  const [GatheringInfo, setGatheringInfo] = useState([]);
  const [TimeZoneList, setTimeZoneList] = useState([]);
  const [AssistantVoice, setAssistantVoice] = useState([]);
  const [selectedTimeZone, setSelectedTimeZone] = useState({ name: "Choose a timezone" });
  const [gatheredInfo, setGatheredInfo] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [customPrompt, setCustomPrompt] = useState("");
  const [promptYN, setPromptYN] = useState(false);

  const [Industry, setIndustry] = useState([]);
  const [Address1, setAddress1] = useState("");
  const [Address2, setAddress2] = useState("");
  const [City, setCity] = useState("");
  const [State, setState] = useState("");
  const [Zip, setZip] = useState("");
  const [Country, setCountry] = useState("");
  const [update, setUpdate] = useState(false);
  const [checkBoxArr, setCheckBoxArr] = useState([]);
  const [greeting, setGreetings] = useState("");
  const isSmsEnabled = useSelector((state) => state?.smsStatusData);
  const [switchState, setSwitchState] = useState(!!isSmsEnabled);
  const [selectedGreeting, setSelectedGreeting] = useState({ name: "Select a Greeting" });
  const [selectedRepresentType, setSelectedRepresentType] = useState({ name: "Select a Type" });
  const [selectedIndustry, setSelectedIndustry] = useState({ name: "Select a Industry" });
  const [selectedVoice, setSelectedVoice] = useState({ name: "Select a Voice" });
  const [selectedItems, setSelectedItems] = useState([]);

  //console.log(setProfile, "=============>>>>>>>>>>>>>>>>>>>>>>>>", userDetails)

  const toggleSwitch = () => {
    // if (isSmsEnabled == "" || isSmsEnabled == "NULL") {
    setSwitchState(!switchState);

    if (!switchState) {
      // navigation.navigate("SmsService");
      navigation.navigate("SmsService", {
        CompanyName: CompanyName,
        Name: Name,
        Number: Number,
        Email: Email,
        subscriberProductId: userDetails?.subscriberProductId,
        CQid: userDetails?.CQid
      });
    }
    // }
  };

  const checkUncheck = (value) => {
    let updatedcheckBoxArr = [...checkBoxArr];
    if (checkBoxArr.includes(value)) {
      updatedcheckBoxArr = checkBoxArr.filter(
        (filterItem) => filterItem !== value
      );
    } else {
      updatedcheckBoxArr.push(value);
    }
    setCheckBoxArr(updatedcheckBoxArr);
  };

  const toggleSelection = (option) => {
    setSelectedItems((prevSelected) => {
      if (prevSelected.includes(option.id)) {
        return prevSelected.filter((id) => id !== option.id);
      } else {
        return [...prevSelected, option.id];
      }
    });
  };

  useEffect(() => {
    if (gatheredInfo?.length > 0) {
      // Update selected items when gatheredInfo changes
      const selectedIds = gatheredInfo
        .filter(item => item.status === 'Y')
        .map(item => item.id);
      setSelectedItems(selectedIds);
    }
  }, [gatheredInfo]);

  useEffect(() => {
    const unsub = navigation?.addListener("focus", () => ProfileApiHit());
    return () => unsub;
  }, [update]);

  useEffect(() => {
    if (isSmsEnabled == "" || isSmsEnabled == "NULL") {
      setSwitchState(false);
    }
  }, [isFocused]);


  useEffect(() => {
    if (GreetingsType.length > 0) {
      const defaultGreeting = GreetingsType.find((item) => item.id === greetingId);
      if (defaultGreeting) {
        setSelectedGreeting(defaultGreeting);
      } else {
        setSelectedGreeting({ name: "Select a Greeting" });
      }
    }
  }, [greetingId, GreetingsType]);

  useEffect(() => {
    if (RepresentType?.length > 0) {
      const defaultRepresent = RepresentType.find((item) => item.id === representTypeId);
      if (defaultRepresent) {
        setSelectedRepresentType(defaultRepresent);
      } else {
        setSelectedRepresentType({ name: "Select a RepresentType" });
      }
    }
  }, [representTypeId, RepresentType]);

  useEffect(() => {
    if (Industry.length > 0) {
      const defaultIndustry = Industry.find((item) => item.id === industryId);
      if (defaultIndustry) {
        setSelectedIndustry(defaultIndustry);
      } else {
        setSelectedIndustry({ name: "Select a industry" });
      }
    }
  }, [industryId, Industry]);

  useEffect(() => {
    if (TimeZoneList.length > 0) {
      const defaultTimezone = TimeZoneList.find((item) => item.id === timeZoneId);
      if (defaultTimezone) {
        setSelectedTimeZone(defaultTimezone);
      } else {
        setSelectedTimeZone({ name: "Select a timezone" });
      }
    }
  }, [timeZoneId, TimeZoneList]);

  useEffect(() => {
    if (AssistantVoice.length > 0) {
      const defaultVoice = AssistantVoice.find((item) => item.id === assistantVoiceId);
      if (defaultVoice) {
        setSelectedVoice(defaultVoice);
      } else {
        setSelectedVoice({ name: "Select a Voice" });
      }
    }
  }, [assistantVoiceId, AssistantVoice]);

  const UpdateProfileApiHit = () => {
    // Format gatheringInfo data - only include selected items
    const formattedGatheringInfo = GatheringInfo.reduce((acc, item) => {
      acc.push({
        id: item.id,
        name: item.name,
        status: selectedItems.includes(item.id) ? 'Y' : 'N'
      });
      return acc;
    }, []);

    const data = {
      id: ProfileId,
      companyName: CompanyName,
      greetingsType: selectedGreeting.id,
      representType: selectedRepresentType.id,
      gatheringInfo: formattedGatheringInfo,
      industry: selectedIndustry.id,
      address1: Address1,
      address2: Address2,
      city: City,
      state: State,
      zip: Zip,
      country: Country,
      otherGreetings: greeting,
      language: selectedVoice.id, //selectedTimeZone.id,
      transfers: transfers,
      customPrompt: customPrompt,
      customPromptYN: promptYN,
    };
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        console.log("UpdateProfileApi request ----------data : ", data);
        UpdateProfileApi(data).then((response) => {
          if (response.errorCode == "0") {
            setUpdate(true);
            if (Platform.OS === "android") {
              ToastAndroid.show(response.errorMessage, ToastAndroid.SHORT);
            } else {
              Alert.alert("Error!", response.errorMessage, [{ text: "Ok" }], {
                cancelable: false,
              });
            }
            return false;
          }
          setUpdate(false);
          if (Platform.OS === "android") {
            ToastAndroid.show(
              "Profile updated successfully.",
              ToastAndroid.SHORT
            );
          } else {
            Alert.alert("Profile updated successfully.");
          }
        });
      }
    });
  };

  const getAIVRlookUpHit = () => {
    return new Promise((resolve, reject) => {
      NetInfo.fetch().then((state) => {
        if (state.isConnected) {
          setLoading(true);
          AivrLookUpApi(userDetails.subscriberProductId)
            .then((response) => {
              if (response?.errorCode == "0") {
                setGreetingsType(response.result.greetingsTypeList);
                setRepresentType(response.result.representTypeList);
                setIndustry(response.result.industryList);
                setGatheringInfo(response.result.infoTypeList);
                setTimeZoneList(response.result.timezoneList);
                setAssistantVoice(response.result.languageList);
               // dispatch(setAivrLookups(response.result));
                resolve(response);
              } else {
                reject(new Error("Error in API response"));
              }
            })
            .catch((error) => {
              console.error("AIVR API Error:", error);
              reject(error); // Reject if there's an error
            })
            .finally(() => {
              setLoading(false);
            });
        } else {
          reject(new Error("No internet connection"));
        }
      });
    });
  };


  const ProfileApiHit = () => {
    setLoading(true);
    getAIVRlookUpHit()
      .then(() => {
        return NetInfo.fetch();
      })
      .then((state) => {
        if (state.isConnected) {
          return ProfileApi(userDetails?.subscriberProductId);
        }
        throw new Error('No internet connection');
      })
      .then((response) => {
        if (response.errorCode === 0) {
          setCompanyName(response.result?.companyName);
          setProfileId(response.result?.profileId);
          setCheckBoxArr(response.result.infoCollected);
          setGreetingId(response.result.greetingId);
          setIndustryId(response.result.industryId);
          setRepresentedTypeId(response.result.representTypeId);
          setTimeZoneId(response.result.timeZone);
          setAssistantVoiceId(response.result.language);
          setGatheredInfo(response.result.infoCollected);
          setTransfers(response.result.transfers);
          setCustomPrompt(response.result.customPrompt);
          setPromptYN(response.result.customPromptYN);
          
          // Set selected items based on gatheredInfo
          const selectedIds = response.result.infoCollected
            .filter(item => item.status === 'Y')
            .map(item => item.id);
          setSelectedItems(selectedIds);
          
          const profileArray = Array.isArray(response.result) ? response.result : [response.result];
          dispatch(setProfileList(profileArray));
        }
      })
      .catch((error) => {
        console.error('Error in ProfileApiHit:', error);
        if (Platform.OS === "android") {
          ToastAndroid.show("Error loading profile data", ToastAndroid.SHORT);
        } else {
          Alert.alert("Error", "Error loading profile data");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const isDarkMode = useColorScheme() === 'dark';
  const renderItem = ({ item }) => {
    return (
      <ScrollView
        automaticallyAdjustKeyboardInsets={true}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
      >
        <View style={[styles.textconatiner, { backgroundColor: "white" }]}>
          <View>
            <View
              style={[
                styles.topView,
                { marginTop: 0, backgroundColor: "white", flexDirection: "column" },
              ]}
            >
              {/* Label: "Company Name" */}
              <Text
                style={{
                  fontWeight: "600",
                  color: isDarkMode ? "black" : "#5D6066",
                  width: "100%",
                  fontSize: 14,
                  marginBottom: 3,
                }}
              >
                Company Name
              </Text>

              {/* Editable TextInput */}
              <TextInput
                value={CompanyName}
                onChangeText={(text) => setCompanyName(text)}
                style={{
                  color: isDarkMode ? "black" : "#5D6066",
                  width: "100%",
                  fontSize: 15,
                  paddingLeft: 10,
                  borderBottomWidth: 1,
                  borderColor: "#ccc",
                  backgroundColor: "rgb(244,246,245)",
                }}
                placeholder="Enter company name"
                placeholderTextColor="#999"
              />
            </View>
          </View>
          <View style={[ { marginTop: "1%" }]}>
            <Text
              style={{
                fontWeight: "600",
                color: isDarkMode ? "black" : "#5D6066",
                fontSize: 14, marginTop:"1%"
              }}
            >
              Choose a timezone
            </Text>
          </View>
          <View style={{ color: isDarkMode ? "black" : "#5D6066" }}>
            <View
              style={[
                styles.viewconatiner1,
                {
                  height: 35,
                  width: "100%",
                  fontWeight: 500,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "rgb(244,246,245)",
                },
              ]}
            >
              <ModalDropdown
                renderRowComponent={TouchableOpacity}
                defaultTextStyle={{ fontSize: 15 }}
                onSelect={(index, item) => {
                  setSelectedTimeZone(item);
                }}
                textStyle={{
                  fontSize: 14,
                  color: isDarkMode ? "black" : "#5D6066",
                }}
                style={{
                  color: isDarkMode ? "black" : "#5D6066",
                  height: 30,
                  width: "100%",
                  fontWeight: 500,
                  justifyContent: "center",
                  paddingLeft: 10,
                  backgroundColor: "rgb(244,246,245)",
                }}
                renderRow={(item, index) => {
                  return (
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: 320,
                        fontSize: 15,
                        marginTop: 10,
                        marginLeft: 10,
                      }}
                    >
                      {item.name}
                    </Text>
                  );
                }}
                dropdownStyle={{
                  width: "84%",
                  backgroundColor: "white",
                  paddingVertical: 5,
                  elevation: 3,
                }}
                dropdownTextStyle={{
                  color: isDarkMode ? "black" : "#5D6066",
                  width: 320,
                  fontSize: 15,
                  elevation: 150,
                }}
                options={TimeZoneList}
              >
                <Text numberOfLines={1} style={{ fontSize: 15, color: "#5D6066" }}>
                  {selectedTimeZone?.name || "Choose a timezone"}
                </Text>
                <Image
                  source={require("../../images/chevron-down.png")}
                  style={{
                    height: 18,
                    width: 18,
                    tintColor: "grey",
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                  }}
                />
              </ModalDropdown>
            </View>
          </View>
          <View style={[styles.viewconatiner1, { 
            marginTop: "1%",
            backgroundColor: "white",
            padding: 10,
            borderRadius: 4
          }]}>
            <Text
              style={{
                fontWeight: "600",
                color: isDarkMode ? "black" : "#5D6066",
                fontSize: 14
              }}
            >
              What would you like your greeting to say?
            </Text>
          </View>
          <View style={{ color: isDarkMode ? "black" : "#5D6066" }}>
            <View
              style={[
                styles.viewconatiner1,
                {
                  height: 35,
                  width: "100%",
                  fontWeight: 500,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "white",
                },
              ]}
            >
              <ModalDropdown
                renderRowComponent={TouchableOpacity}
                defaultTextStyle={{ fontSize: 15 }}
                onSelect={(index, item) => {
                  setSelectedGreeting(item);
                }}
                textStyle={{
                  fontSize: 14,
                  color: isDarkMode ? "black" : "#5D6066",
                }}
                style={{
                  color: isDarkMode ? "black" : "#5D6066",
                  height: 30,
                  width: "100%",
                  fontWeight: 500,
                  justifyContent: "center",
                  paddingLeft: 10,
                  backgroundColor: "rgb(244,246,245)",
                }}
                renderRow={(item, index) => {
                  return (
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: 320,
                        fontSize: 15,
                        marginTop: 10,
                        marginLeft: 10,
                      }}
                    >
                      {item.name}
                    </Text>
                  );
                }}
                dropdownStyle={{
                  width: "84%",
                  backgroundColor: "white",
                  paddingVertical: 5,
                  elevation: 3,
                }}
                dropdownTextStyle={{
                  color: isDarkMode ? "black" : "#5D6066",
                  width: 320,
                  fontSize: 15,
                  elevation: 150,
                }}
                options={GreetingsType}
              >
                <Text numberOfLines={1} style={{ fontSize: 15, color: "#5D6066" }}>
                  {selectedGreeting?.name || "Select a Greeting"}
                </Text>
                <Image
                  source={require("../../images/chevron-down.png")}
                  style={{
                    height: 18,
                    width: 18,
                    tintColor: "grey",
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                  }}
                />
              </ModalDropdown>
            </View>
          </View>

          {selectedGreeting.name === "Custom greeting" && (
            <TextInput
              placeholderTextColor={"#999"}
              placeholder="Enter custom greetings."
              style={{
                olor: isDarkMode ? "black" : "#5D6066",
                    width: "100%",
                    fontSize: 15,
                    paddingLeft: 10,
                    borderBottomWidth: 1,
                    borderColor: "#ccc",
                    backgroundColor: "rgb(244,246,245)",
              }}
              underlineColorAndroid="transparent"
              spellCheck={false}
              autoCorrect={false}
              value={greeting}
              onChangeText={(text) => {
                setGreetings(text);
              }}
            />
          )}
          <View style={{ width: "100%" }}>
            <View style={[styles.viewconatiner1, {
              backgroundColor: "transparent",
              paddingHorizontal: '1%',
              paddingVertical: "3%",
              marginVertical: 3,
              flexDirection: "row",
            }]}>
              <Text
                style={{
                  fontWeight: "600",
                  color: isDarkMode ? "black" : "#5D6066",
                  fontSize: 14
                }}
              >
                How would you like us to represent ourselves?
              </Text>
            </View>
          </View>
          <View style={{ color: isDarkMode ? "black" : "#5D6066" }}>
            <View
              style={[
                styles.viewconatiner1,
                {
                  height: 35,
                  width: "100%",
                  fontWeight: 500,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "white",
                },
              ]}
            >
              <ModalDropdown
                renderRowComponent={TouchableOpacity}
                defaultTextStyle={{ fontSize: 15 }}
                textStyle={{
                  fontSize: 14,
                  color: isDarkMode ? "black" : "#5D6066",
                }}
                onSelect={(index, item) => {
                  setSelectedRepresentType(item);
                }}
                renderRow={(item, index) => {
                  return (
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: 320,
                        fontSize: 15,
                        marginTop: 10,
                        marginLeft: 10,
                      }}
                    >
                      {item.name}
                    </Text>
                  );
                }}
                style={{
                  color: isDarkMode ? "black" : "#5D6066",
                  height: 30,
                  width: "100%",
                  fontWeight: 500,
                  justifyContent: "center",
                  paddingLeft: 10,
                  backgroundColor: "rgb(244,246,245)",
                }}
                dropdownStyle={{ width: "84%", height: 80 }}
                dropdownTextStyle={{
                  color: isDarkMode ? "black" : "black",
                  width: 320,
                  fontSize: 15,
                  elevation: 150,
                }}
                options={RepresentType}
              >
                <Text style={{ fontSize: 15, color: "#5D6066" }}>
                  {selectedRepresentType?.name || "Select a Type"}
                </Text>
                <Image
                  source={require("../../images/chevron-down.png")}
                  style={{
                    height: 18,
                    width: 18,
                    tintColor: "grey",
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                  }}
                />
              </ModalDropdown>

            </View>
          </View>
          <View style={[styles.viewconatiner1, {
            backgroundColor: "white",
            paddingHorizontal: '1%',
            paddingVertical: "3%",
            marginVertical: 3,
            flexDirection: "row",
          }]}>
            <Text
              style={{
                fontWeight: "600",
                color: isDarkMode ? "black" : "#5D6066",
                fontSize: 14
              }}
            >
              Please select your industry
            </Text>
          </View>
          <View style={{ color: isDarkMode ? "black" : "black" }}>
            <View
              style={[
                styles.viewconatiner1,
                {
                  height: 35,
                  width: "100%",
                  fontWeight: 500,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "white",
                },
              ]}
            >
              <ModalDropdown
                renderRowComponent={TouchableOpacity}
                defaultTextStyle={{ fontSize: 15 }}
                onSelect={(index, opt) => {
                  setSelectedIndustry(opt);
                }}
                textStyle={{
                  fontSize: 14,
                  color: isDarkMode ? "black" : "#5D6066",
                }}
                style={{
                  color: isDarkMode ? "black" : "black",
                  height: 30,
                  width: "100%",
                  fontWeight: '600',
                  justifyContent: "center",
                  paddingLeft: 10,
                  backgroundColor: "rgb(244,246,245)",
                }}
                renderRow={(item, index) => {
                  return (
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "black",
                        width: 320,
                        fontSize: 15,
                        marginTop: 10,
                        marginLeft: 10,
                      }}
                    >
                      {item.name}
                    </Text>
                  );
                }}
                dropdownStyle={{ color: "black", width: "84%", elevation: 2 }}
                dropdownTextStyle={{
                  color: isDarkMode ? "black" : "black",
                  width: 320,
                  fontSize: 15,
                  elevation: 150,
                }}
                options={Industry}
              >
                <Text style={{ fontSize: 15, color: "#5D6066" }}>
                  {selectedIndustry?.name || "Select a Type"}
                </Text>
                <Image
                  source={require("../../images/chevron-down.png")}
                  style={{
                    height: 18,
                    width: 18,
                    tintColor: "grey",
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                  }}
                />
              </ModalDropdown>
            </View>
          </View>
          <View style={[styles.viewconatiner1, {
            backgroundColor: "white",
            paddingHorizontal: '1%',
            paddingVertical: "3%",
            marginVertical: 3,
            flexDirection: "row",
          }]}>
            <Text
              style={{
                fontWeight: "600",
                color: isDarkMode ? "black" : "#5D6066",
                fontSize: 14
              }}
            >
              What info are we gathering for you?
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            <ModalDropdown
              options={GatheringInfo}
              defaultText="Select Options"
              textStyle={{ fontSize: 14, color: "#5D6066" }}
              style={{
                backgroundColor: "rgb(244,246,245)",
                width: "100%",
                paddingVertical: 5,
                paddingHorizontal: 10,
              }}
              dropdownStyle={{
                width: "80%",
                backgroundColor: "white",
                paddingVertical: 5,
              }}
              renderRow={renderGatheringInfoRow}
            >
              <Text style={{ fontSize: 14, color: "#5D6066" }}>
                {getSelectedItemsText()}
              </Text>
            </ModalDropdown>
          </View>
          <View style={[styles.viewconatiner1, { 
            marginTop: "1%",
            backgroundColor: "white",
            paddingHorizontal: '1%',
            paddingVertical: "3%",
            marginVertical: 3,
            flexDirection: "row",
          }]}>
            <Text
              style={{
                fontWeight: "600",
                color: isDarkMode ? "black" : "#5D6066",
                fontSize: 14
              }}
            >
              Assistant Voice
            </Text>
          </View>
          <View style={{ color: isDarkMode ? "black" : "#5D6066" }}>
            <View
              style={[
                styles.viewconatiner1,
                {
                  height: 35,
                  width: "100%",
                  fontWeight: 500,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "white",
                },
              ]}
            >
              <ModalDropdown
                renderRowComponent={TouchableOpacity}
                defaultTextStyle={{ fontSize: 15 }}
                onSelect={(index, item) => {
                  setSelectedVoice(item);
                }}
                textStyle={{
                  fontSize: 14,
                  color: isDarkMode ? "black" : "#5D6066",
                }}
                style={{
                  color: isDarkMode ? "black" : "#5D6066",
                  height: 30,
                  width: "100%",
                  fontWeight: 500,
                  justifyContent: "center",
                  paddingLeft: 10,
                  backgroundColor: "rgb(244,246,245)",
                }}
                renderRow={(item, index) => {
                  return (
                    <Text
                      style={{
                        color: isDarkMode ? "black" : "#5D6066",
                        width: 320,
                        fontSize: 15,
                        marginTop: 10,
                        marginLeft: 10,
                      }}
                    >
                      {item.name}
                    </Text>
                  );
                }}
                dropdownStyle={{
                  width: "84%",
                  backgroundColor: "white",
                  paddingVertical: 5,
                  elevation: 3,
                }}
                dropdownTextStyle={{
                  color: isDarkMode ? "black" : "#5D6066",
                  width: 320,
                  fontSize: 15,
                  elevation: 150,
                }}
                options={AssistantVoice}
              >
                <Text numberOfLines={1} style={{ fontSize: 15, color: "#5D6066" }}>
                  {selectedVoice?.name || "Choose a timezone"}
                </Text>
                <Image
                  source={require("../../images/chevron-down.png")}
                  style={{
                    height: 18,
                    width: 18,
                    tintColor: "grey",
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                  }}
                />
              </ModalDropdown>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[CompanyInfoStyle.sendButton]}
          onPress={() => UpdateProfileApiHit()}
        >
          <Text style={[CompanyInfoStyle.sendText]}>Update</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderGatheringInfoRow = (option, index, highlighted) => {
    const isSelected = selectedItems.includes(option.id);
    return (
      <TouchableOpacity
        key={index}
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 5,
          paddingHorizontal: 10,
        }}
        onPress={() => toggleSelection(option)}
      >
        <Image
          source={isSelected ? checkImg : uncheckImg}
          style={{ height: 12, width: 12, marginRight: 5 }}
        />
        <Text style={{ fontSize: 14 }}>{option.name}</Text>
      </TouchableOpacity>
    );
  };

  const getSelectedItemsText = () => {
    if (selectedItems.length === 0) return "Select Options";
    
    return GatheringInfo
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.name)
      .join(", ");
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
        style={[
          styles.rootconatiner,
          { backgroundColor: isDarkMode ? "black" : "#1C74B6" },
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: hp("6%"),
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
              marginLeft: wp("23%"),
              fontWeight: "bold",
            }}
          >
            Profile
          </Text>
        </View>
        <View
          style={[
            styles.rootcontainer1,
            { backgroundColor: isDarkMode ? "black" : "#ECECEC" },
          ]}
        >
          {setProfile.length > 0 ? (
            <FlatList
              data={setProfile}
              renderItem={renderItem}
              keyExtractor={(item, index) => index.toString()}
            />
          ) : (
            <Text style={{ textAlign: "center", marginTop: 250, fontSize: 20 }}>
              No profiles available
            </Text>
          )}


        </View>
      </View>
      <Loading
        style={{
          flex: 1,
          justifyContent: "center",
        }}
        loading={isLoading}
      />
    </SafeAreaView>
  );
};

export default CompanyInfo;

const styles = StyleSheet.create({
  rootconatiner: {
    flex: 1,
    backgroundColor: "#1C74B6",
  },
  textHeadLine: {
    fontWeight: "600",
    marginTop: 10,
    paddingLeft: Platform.OS === "android" ? 10 : 5,
  },
  roundTextInput: {
    marginTop: 10,
    backgroundColor: "white",
    flex: 1,
    height: Platform.OS === "ios" ? hp("5%") : null,
    alignItems: "center",
    borderRadius: 5,
  },
  rootcontainer1: {
    flex: 1,
    backgroundColor: "#F8FAFB",
  },
  container: {
    marginTop: 10,
    padding: 16,
    width: "100%",
  },
  textInputContainer: {
    height: 35,
    borderColor: "#F8F8F8",
    marginTop: 5,
    paddingLeft: 10,
    borderWidth: 2,
    marginBottom: 20,
    fontSize: 12,
  },
  textconatiner: {
    backgroundColor: "rgb(244,246,245)",
    paddingHorizontal: 10,
    marginHorizontal: 12,
    marginTop: 15,
    paddingVertical: 10,
  },
  text: {
    color: "#1C74B6",
    fontWeight: "600",
    fontSize: 20,
  },

  viewconatiner: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    justifyContent: "space-between",
    flexDirection: "row",
  },

  viewconatiner1: {
    // padding: "0.5%",
    paddingHorizontal: '1%',
    paddingVertical: "3%",
    marginVertical: 3,
    backgroundColor: "rgb(244,246,245)",
    flexDirection: "row",
  },
  viewconatinerCurrent: {
    // padding: "0.5%",
    paddingHorizontal: '1%',
    paddingVertical: "2%",
    // marginVertical:5,
    //  backgroundColor: "rgb(244,246,245)",
    flexDirection: "row",
  },
  topView: {
    padding: "0.6%",
    backgroundColor: "rgb(244,246,245)",
    flexDirection: "row",
  },
  cityContainer: {
    marginTop: 10,
    justifyContent: "space-between",
    alignItems: "center",
    width: wp("88%"),
    flexDirection: "row",
  },
  text1: {
    color: "#5D6066",
    marginTop: 10,
    fontSize: 15,
  },
  text2: {
    color: "#5D6066",
    marginLeft: 30,
    fontSize: 13,
    marginTop: 10,
  },
  text3: {
    color: "#5D6066",
    marginLeft: 33,
    fontSize: 15,
    fontWeight: "400",
  },
  text4: {
    color: "#5D6066",
    marginLeft: 8,
    fontSize: 15,
    fontWeight: "400",
  },
});
