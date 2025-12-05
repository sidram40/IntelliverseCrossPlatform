import React from "react";
import { SafeAreaView, View, Image, Text } from "react-native";
import menu from "../../images/menu-blue.png";
import GAS_logo from "../../images/GAS-logo-png.png";
import BrowsersSignUpStyle from "./BrowsersSignUpStyle";
import { ScrollView, TextInput } from "react-native-gesture-handler";

const BrowserSignUp = () => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <View style={[BrowsersSignUpStyle.header]}>
          <Image source={GAS_logo} resizeMode="stretch" />
          <Image source={menu} resizeMode="stretch" />
        </View>
        <View
          style={{
            borderBottomWidth: 0.2,
            borderBottomColor: "#454545",
          }}
        ></View>

        <View style={{ flex: 0.82 }}>
          <View style={[BrowsersSignUpStyle.signupbox]}>
            <Text style={[BrowsersSignUpStyle.signupText]}>Sign Up</Text>
          </View>

          <View style={[BrowsersSignUpStyle.DayFreeTrialMain]}>
            <Text style={[BrowsersSignUpStyle.DayFreeTrialMainText]}>
              7-Day Free Trial
            </Text>
          </View>
          <View
            style={{
              borderBottomWidth: 0.2,
              marginTop: 20,
              marginLeft: 5,
              marginRight: 5,
              borderBottomColor: "#454545",
            }}
          ></View>

          <View style={[BrowsersSignUpStyle.DayFreeTrialMain]}>
            <Text style={[BrowsersSignUpStyle.personalInformation]}>
              Personal Information:
            </Text>
          </View>
        </View>

        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput
            placeholder="First Name*"
            style={[BrowsersSignUpStyle.input]}
          />
        </View>
        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput
            placeholder="Last Name*"
            style={[BrowsersSignUpStyle.input]}
          />
        </View>
        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput placeholder="Email*" style={[BrowsersSignUpStyle.input]} />
        </View>
        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput
            placeholder="Phone Number*"
            style={[BrowsersSignUpStyle.input]}
          />
        </View>
        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput
            placeholder="Company*"
            style={[BrowsersSignUpStyle.input]}
          />
        </View>
        <View style={[BrowsersSignUpStyle.inputMain]}>
          <TextInput
            placeholder=" Please select your Industry*"
            style={[BrowsersSignUpStyle.input]}
          />
        </View>

        <View
          style={[BrowsersSignUpStyle.saveMain]}
        >
          <Text
            style={[BrowsersSignUpStyle.saveText]}
          >
            Save
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default BrowserSignUp;
