import React, { useState } from "react";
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
    useColorScheme,
} from "react-native";
import AppStyles from "../../styles/AppStyles";
import AppTexts from "../../utils/AppTexts";
import NetInfo from "@react-native-community/netinfo";
import { forgetPassword } from "../../utils/API";
import { useNavigation } from "@react-navigation/native";
const ForgotPassword = () => {

    const navigation = useNavigation();
    const [isLoading, setLoading] = useState(false);
    const [emailInput, onChangeEmailInput] = useState("");
    const forgetPasswordHit = () => {
        NetInfo.fetch().then((state) => {
            if (state.isConnected) {
                setLoading(true);
                forgetPassword(emailInput)
                    .then((response) => {
                        if (response?.data?.result === 'Success') {
                            Alert.alert(
                                "Success!",
                                response?.message,
                                [
                                    {
                                        text: "Ok",
                                        onPress: () => navigation.goBack(),
                                    },
                                ],
                                {
                                    cancelable: false,
                                }
                            );
                        }                        
                        else  {
                            Alert.alert(
                                "Error!",
                                response?.message,
                                [{ text: "Ok" }],
                                {
                                    cancelable: false,
                                }
                            );
                        }
                    })
                    .catch((error) => {
                        Alert.alert("Error!", error?.message, [{ text: "Ok" }], {
                            cancelable: false,
                        });
                    })
                    .finally(() => {
                        setLoading(false);
                    });
            } else {
                Alert.alert("Error!", AppTexts?.noInternetConnection, [{ text: "Ok" }], {
                    cancelable: false,
                });
            }
        });
    };
    const isDarkMode = useColorScheme() === 'dark';
    return (
        <View style={{ backgroundColor: isDarkMode ? "black" : "white" }}>
            <SafeAreaView>
                {/* Main view of screen */}
                <View style={{ height: "100%" }}>
                <TouchableOpacity
              style={{ padding: 8,marginLeft:10,height:50,width:50,alignItems:'center',justifyContent:'center' }}
              onPress={() => navigation?.goBack()}
            >
              <Image
                style={{ paddingLeft: 15, width: 18, height: 18,tintColor:"rgb(75,154,201)"}}
                source={require("../../images/left-arrow.png")}
              ></Image>
            </TouchableOpacity>
                    {/* ScrollView of screen */}
                    <ScrollView
                        keyboardShouldPersistTaps="always"
                        keyboardDismissMode="on-drag"
                        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
                    >
                        {/* View with input Texts, fields and buttons */}
                        <View style={{ flex: 1, justifyContent: "center", margin: 20 }}>
                            {/* Logo View */}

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
                                    margin: 10
                                }}
                            >
                                Forgot Password
                            </Text>
                            {/* Email input view and textinput */}
                            <View
                                style={[AppStyles.grayBorderTextInputView, { marginTop: 5 }]}
                            >
                                <TextInput
                                    style={[AppStyles.commonTextInput, { color: "black" }]}
                                    placeholder="Type your email"
                                    autoFocus={true}
                                    onChangeText={(text) =>
                                        onChangeEmailInput(text, isDarkMode ? "black" : "black")
                                    }
                                    placeholderTextColor={isDarkMode ? "black" : "black"}
                                    value={emailInput}
                                    autoCapitalize={"none"}
                                    keyboardType="email-address"
                                />
                            </View>
                            {/* Submit View with TouchableOpacity */}
                            <View
                                style={{
                                    height: 40,
                                    justifyContent: "center",
                                    alignItems: "center",
                                    marginTop: 20,
                                    marginBottom: 20,
                                }}
                            >
                                <TouchableOpacity
                                    style={[
                                        AppStyles.redTouchableOpacity,
                                        { height: "100%", width: "100%" },
                                    ]}
                                    onPress={() => forgetPasswordHit()}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <Text
                                            style={[AppStyles.whiteText, AppStyles.centerTextAlign]}
                                        >
                                            Submit
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                            {/* False space view from bottom */}
                            <View style={{ height: 56 }} />
                        </View>
                    </ScrollView>
                </View>
            </SafeAreaView>
        </View>
    );
};
export default ForgotPassword;
