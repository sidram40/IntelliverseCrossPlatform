import { StyleSheet } from "react-native";

const SmsServiceStyle = StyleSheet.create({
  mainBox: { backgroundColor: "#1C74B6", flex: 1 },
  arrowAndImage: {
    top: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  sendMsg: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 55,
  },
  innerMainView: {
    backgroundColor: "#F8FAFB",
    marginTop: 48,
    flex: 1,
  },
  sendUs_text: {
    height: 22,
    left: 22,
    top: 18,
    fontStyle: "normal",
    fontWeight: "400",
    fontSize: 16,
    color: "#2A2A2C",
  },
  inputMainBox: {
    backgroundColor: "#FFFFFF",
    marginTop: 10,
    padding: 20,
    alignSelf: "center",
    shadowColor: "rgba(58, 86, 78, 0.15)",
    shadowOpacity: 0.5,
    shadowRadius: 3,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    elevation: 2,
  },
  input: {
    marginLeft: 10,
    fontStyle: "normal",
    fontWeight: "400",
    fontSize: 15,
    color: "#2A2A2C",
  },
  sendButton: {
    alignSelf: "center",
    marginTop: 20,
    width: "91%",
    height: 36,
    backgroundColor: "#1C74B6",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  sendText: {
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 16,
    color: "#FFFFFF",
  },

  viewconatiner: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    justifyContent: "space-between",
    flexDirection: "row",
  },

  viewconatiner1: {
    padding: "0.5%",
    backgroundColor: "rgb(244,246,245)",
    flexDirection: "row",
  },
  textconatiner: {
    backgroundColor: "rgb(244,246,245)",
    padding: 10,
    marginHorizontal: 12,
    marginTop: 15,
  },

  text: {
    color: "#1C74B6",
    fontWeight: "600",
    fontSize: 20,
  },
});

export default SmsServiceStyle;
