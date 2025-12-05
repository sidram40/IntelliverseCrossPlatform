import { StyleSheet } from "react-native";

const CompanyInfoStyle = StyleSheet.create({
  mainBox: { backgroundColor: "#1C74B6", flex: 1 },
  arrowAndImage: {
    top: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  sendMsg: {
    color: "#FFFFFF",
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 18,
    marginLeft: "30%",
  },
  innerMainView: {
    backgroundColor: "#F8FAFB",
    flex: 1,
    borderTopStartRadius: 34,
    borderTopEndRadius: 34,
  },

  view: {
    marginTop: 247,
    width: 330,
    height: 75,
    left: 30,
  },

  string: {
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    color: "#2A2A2C",
    textAlign: "center",
  },

  sendButton: {
    alignSelf: "center",
    marginTop: 15,
    width: "91%",
    height: 36,
    backgroundColor: "#1C74B6",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    marginBottom: 15,
    justifyContent: "center",
  },
  sendText: {
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: 1,
    color: "#FFFFFF",
  },
});

export default CompanyInfoStyle;
