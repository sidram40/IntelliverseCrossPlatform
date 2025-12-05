import { StyleSheet } from "react-native";

const AppStyles = StyleSheet.create({
  blackText: {
    color: "#000",
    fontSize: 14,
  },

  blackBigText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "400",
  },

  blackBoldText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
    width: "70%"
  },

  blackSmallText: {
    color: "#000",
    fontSize: 12,
  },

  blackBoldSmallText: {
    color: "#000",
    fontSize: 10,
    fontWeight: "600",
  },

  redText: {
    color: "#E21019",
    fontSize: 14,
  },

  redBoldText: {
    color: "#E21019",
    fontSize: 16,
    fontWeight: "600",
  },

  redBoldBigText: {
    color: "#1C74B6",
    fontSize: 30,
    fontWeight: "600",
  },

  greenText: {
    color: "#65B54B",
    fontSize: 14,
  },

  greenBoldSmallText: {
    color: "#65B54B",
    fontSize: 10,
    fontWeight: "600",
  },

  greenBoldText: {
    color: "#65B54B",
    fontSize: 30,
    fontWeight: "bold",
  },

  greenHeaderText: {
    color: "#65B54B",
    fontSize: 22,
  },

  whiteText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },

  whiteBoldSmallText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "600",
  },

  whiteBoldText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  grayText: {
    color: "#1C74B6",
    fontSize: 12,
    fontWeight: "400",
    fontStyle: "normal",
    lineHeight: 14,
    textAlign: "right",
    letterSpacing: 1,
  },

  grayBigText: {
    color: "#5C5D5F",
    fontSize: 16,
    fontWeight: "400",
    
  },

  grayBoldText: {
    color: "#5C5D5F",
    fontSize: 18,
    fontWeight: "600",
  },

  graySmallText: {
    color: "#252D36",
    fontSize: 12,
  },

  centerTextAlign: {
    textAlign: "center",
  },

  leftTextAlign: {
    textAlign: "left",
  },

  rightTextAlign: {
    textAlign: "right",
  },

  grayBorderTextInputView: {
    backgroundColor: "#F8F8F8",
    borderWidth: 1,
    borderColor: " rgba(176, 176, 176, 0.7)",
    borderRadius: 8,
  },

  commonTextInput: {
    fontSize: 14,
    padding: 10
  },

  redTouchableOpacity: {
    borderRadius: 8,
    backgroundColor: "#1C74B6",
    justifyContent: "center",
    alignItems: "center",
  },

  grayTouchableOpacity: {
    borderRadius: 6,
    backgroundColor: "#AAAAAA",
    justifyContent: "center",
    alignItems: "center",
  },

  mainViewOfRenderItem: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    margin: 10,
  },

  chatViewOfRenderItem: {
    flexDirection: "column",
    margin: 10,
  },

  circleViewOfRenderItem: {
    height: 40,
    width: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#65B54B",
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },

  textViewOfRenderItem: {
    flex: 1,
    justifyContent: "space-between",
    flexDirection: "column",
    margin: 10,
  },

  buttonViewOfRenderItem: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },

  activeImg: {
    resizeMode: "contain",
    tintColor: "#E21019",
  },

  deActiveImg: {
    resizeMode: "contain",
  },

  fullHeightContainer: {
    flex: 1,
  },

  grayColor: {
    backgroundColor: "#F2F2F2",
  },

  flexEnd: {
    justifyContent: "flex-end",
    alignItems: "center",
    flexDirection: "row",
  },

  fontS_14: {
    fontSize: 14,
  },

  fontS_16: {
    fontSize: 16,
  },

  b_radius_10: {
    borderRadius: 10,
  },

  BBRR_10: {
    borderBottomRightRadius: 10,
  },

  BTRR_10: {
    borderBottomRightRadius: 10,
  },

  FLXDR_AI_C: {
    flexDirection: "row",
    alignItems: "center",
  },

  FLXDR: {
    flexDirection: "row",
  },
  AIC_JCC: {
    justifyContent: "center",
    alignItems: "center",
  },
  FW_5: {
    fontWeight: "500",
  },
  FW_6: {
    fontWeight: "600",
    color: "red",
  },
  fullWidth: {
    width: "100%",
  },
  FLXDR_JCSB: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  LTRSP: {
    letterSpacing: 1,
  },
  FW__6: {
    fontWeight: "600",
  },
  fontS_12: {
    fontSize: 12,
  },
  dark_grayish_blue: {
    color: "#77838F",
  },
  tintBackGroundColor: {
    backgroundColor: "#E21019",
  },
  tintColor: {
    color: "#E21019",
  },
  M_15: {
    margin: 15,
  },
  P_10: {
    padding: 10,
  },

  loading: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AppStyles;
