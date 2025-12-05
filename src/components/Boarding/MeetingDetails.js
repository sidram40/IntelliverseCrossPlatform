import React from "react";
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";

const MeetingDetails = () => {
  return (
    <SafeAreaView style={styles.containerStyle}>
      <View style={styles.upperView}>
        <View style={styles.textStyle1}>
          <Text style={styles.namesStyle}>When</Text>
        </View>
        <View style={styles.textStyle2}>
          <Text style={styles.valueStyle}>Today, 16:00</Text>
        </View>
      </View>
      <View style={styles.underLineStyle} />
      <View style={styles.upperView}>
        <View style={styles.textStyle1}>
          <Text style={styles.namesStyle}>Topic</Text>
        </View>
        <View style={styles.textStyle2}>
          <Text style={styles.valueStyle}>Naveen Kumar</Text>
        </View>
      </View>
      <View style={styles.underLineStyle}/>
      <View style={styles.upperView}>
        <View style={styles.textStyle1}>
          <Text style={styles.namesStyle}>Meeting ID</Text>
        </View>
        <View style={styles.textStyle2}>
          <Text style={styles.valueStyle}>88916186270</Text>
        </View>
      </View>
      <View style={styles.underLineStyle} />
      <View style={styles.upperView}>
        <View style={styles.textStyle1}>
          <Text style={styles.namesStyle}>Duration</Text>
        </View>
        <View style={styles.textStyle2}>
          <Text style={styles.valueStyle}>30 mins</Text>
        </View>
      </View>
      <View style={styles.underLineStyle} />
      <View style={styles.upperView}>
        <View style={styles.textStyle1}>
          <Text style={styles.namesStyle}>Passcode</Text>
        </View>
        <View style={styles.textStyle2}>
          <Text style={styles.valueStyle}>14hrPB</Text>
        </View>
      </View>
      <View style={styles.underLineStyle} />

      <TouchableOpacity style={styles.blueButtonStyle}>
        <Text style={styles.blueButtonTextStyle}>Start</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.grayButtonStyle}>
        <Text style={styles.grayButtonTextStyle}>Add to Calendar</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.grayButtonStyle}>
        <Text style={styles.grayButtonTextStyle}>Invite</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.grayButtonStyle}>
        <Text style={styles.grayButtonTextStyle}>Delete</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    flex: 1,
  },
  upperView: {
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "4%",
  },
  underLineStyle: {
    borderBottomWidth: 1,
    borderColor: "gray",
  },
  namesStyle: {
    fontSize: 16,
    color: "black",
  },
  valueStyle: {
    fontSize: 16,
    color: "black",
  },
  textStyle1: {
    width: "30%",
    alignItems: "flex-start",
  },
  textStyle2: {
    width: "70%",
    alignItems: "flex-start",
  },
  blueButtonStyle:{
    alignItems:'center',
    justifyContent:'center',
    borderRadius: 15,
    padding: "5%",
    backgroundColor: "blue",
    marginTop: "5%",
    marginLeft: '5%',
    marginRight:'5%'
  },
  blueButtonTextStyle: {
    color: "white",
    fontSize: 16,
    fontWeight:'bold'
  },
  grayButtonStyle:{
    alignItems:'center',
    justifyContent:'center',
    borderRadius: 15,
    padding: "5%",
    backgroundColor: "gray",
    marginTop: "5%",
    marginLeft: '5%',
    marginRight:'5%'
  },
  grayButtonTextStyle: {
    color: "black",
    fontSize: 16,
    fontWeight:'bold'
  },
});
export default MeetingDetails;
