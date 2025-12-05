import {
  TextInput,
  Button,
  View,
  StyleSheet,
  ImageBackground,
  Alert,
  Text,
  Dimensions,
  useWindowDimensions,
  StatusBar,
  Image,
} from "react-native";

function Status2() {
  return (
    <View style={styles.rootconatiner}>
      <View
        style={{
          padding: 21,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Image source={require("../../images/left-arrow.png")} style={{ width: 18, height: 18 }}></Image>
        <Text
          style={{
            color: "#FFFFFF",
            textAlign: "center",
            fontSize: 20,
            fontWeight: "600",
          }}
        >
          Status
        </Text>
        <Image source={require("../../images/plus.png")}></Image>
      </View>
      <View style={styles.rootcontainer1}>
        <View style={styles.container}>
          <View style={styles.textconatiner}>
            <View style={styles.viewconatiner}>
              <Text style={styles.text}>Status 1</Text>
              <Image source={require("../../images/geentick.png")}></Image>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Email to</Text>
              <Text style={styles.text2}>testeragent123@gmail.com</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>SMS to</Text>
              <Text style={styles.text3}>(893) 911-2224</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Transfer to</Text>
              <Text style={styles.text4}>(893) 911-2224</Text>
            </View>
          </View>

          <View style={styles.textconatiner}>
            <View style={styles.viewconatiner}>
              <Text style={styles.text}>Default</Text>
              <Image source={require("../../images/withoutreen.png")}></Image>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Email to</Text>
              <Text style={styles.text2}>testeragent123@gmail.com</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>SMS to</Text>
              <Text style={styles.text3}>(893) 911-2224</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Transfer to</Text>
              <Text style={styles.text4}>(893) 911-2224</Text>
            </View>
          </View>

          <View style={styles.textconatiner}>
            <View style={styles.viewconatiner}>
              <Text style={styles.text}>Status 2</Text>
              <Image source={require("../../images/withoutreen.png")}></Image>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Email to</Text>
              <Text style={styles.text2}>testeragent123@gmail.com</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>SMS to</Text>
              <Text style={styles.text3}>(893) 911-2224</Text>
            </View>

            <View style={styles.viewconatiner1}>
              <Text style={styles.text1}>Transfer to</Text>
              <Text style={styles.text4}>(893) 911-2224</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

export default Status2;

const styles = StyleSheet.create({
  rootconatiner: {
    flex: 1,
    backgroundColor: "#1C74B6",
  },

  rootcontainer1: {
    flex: 1,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    backgroundColor: "#F8FAFB",
  },
  container: {
    marginTop: 10,
    padding: 16,
    width: "100%",
  },
  textconatiner: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    backgroundColor: "#FFFFFF",
    elevation: 10,
    height: 150,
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
  text1: {
    color: "#5D6066",
    fontSize: 16,
    fontWeight: "600",
  },
  text2: {
    color: "#5D6066",
    marginLeft: 30,
    fontSize: 15,
    fontWeight: "400",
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
