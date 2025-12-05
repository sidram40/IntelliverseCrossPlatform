import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import {
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useNavigation } from '@react-navigation/native';

import AppStyles from "../../styles/AppStyles";
import { } from "../redux/actions";
import { useDispatch } from "react-redux";

const CustomDrawer = (props) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        <View style={{ padding: 20 }}>
          <Text style={[AppStyles.blackBigText]}>Bob Martin</Text>

          <Text style={[AppStyles.redText, { marginTop: 10 }]}>
            bobMartin@sfcatastrophe.com
          </Text>

          <Text style={[AppStyles.redText, { marginTop: 10 }]}>
            +1-866-787-8676
          </Text>
        </View>

        <View
          style={{ height: 0.5, marginLeft: 20, backgroundColor: "#454545" }}
        />

        <View style={{ flex: 1, paddingTop: 10 }}>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      <View
        style={{ padding: 20, borderTopWidth: 0.5, borderTopColor: "#454545" }}
      >
        <TouchableOpacity onPress={() => {

          navigation.navigate('login'), dispatch(setUserDetails(''));
        }}>
          <View
            style={{
              flexDirection: "row",
              alignContent: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={[AppStyles.redBoldText]}>Logout</Text>

            <Image source={require("../../images/logout.png")} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CustomDrawer;
