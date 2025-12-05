import React from "react";
import { SafeAreaView, View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";



const StatusCommonBg = ({ navigation }) => {

    return (
        <View>
            <View style={{ backgroundColor: '#1C74B6', }}></View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', margin: 25 }}>
                <Image style={{ padding: 8 }} source={require("../../images/left-arrow.png")}></Image>
                <Text style={{ color: 'white', fontSize: 18 }}>Status</Text>
                <Image source={require("../../images/plus.png")}></Image>

            </View>
        </View>
    )
};


const style = StyleSheet.create({
    container: {
        backgroundColor: '#1C74B6',

    }
})

export default StatusCommonBg;
