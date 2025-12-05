import { StyleSheet } from "react-native";
const BrowsersSignUpStyle = StyleSheet.create({
  header: {
    backgroundColor: "#FFFFFF",
    height: 130,
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 20,
  },
  signupbox: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },
  signupText: {
    color: "#1C74B6",
    fontSize: 50,
    fontWeight: "600",
  },

  DayFreeTrialMain: {
    marginTop: 15,
    marginLeft: 20,
  },

  DayFreeTrialMainText: {
    color: "#2A2A2C",
    fontSize: 35,
    fontWeight: "400",
  },

  personalInformation: {
    color: "#2A2A2C",
    fontSize: 25,
    fontWeight: "400",
  },

  inputMain: {
    borderWidth: 1,
    width: "90%",
    height: 40,
    alignSelf: "center",
    margin: 10,
    backgroundColor: "#F8F8F8",
    borderColor: "rgba(176, 176, 176, 0.7)",
    borderRadius: 8,
  },

  input: {
    paddingLeft: 10,
    width: "100%",
    height: 41,
    fontStyle: "normal",
    letterSpacing: 1,
    fontWeight: "400",
    fontSize: 14,
    color: "#3F4246",
  },
  saveMain: {
    borderRadius: 8,
    margin: 10,
    width: "90%",
    height: 40,
    alignSelf: "center",
    backgroundColor: "#1C74B6",
    justifyContent: "center",
    alignItems: "center",
  },

  saveText: {
    fontStyle: "normal",
    letterSpacing: 1,
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
});
export default BrowsersSignUpStyle;
