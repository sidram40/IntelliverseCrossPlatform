import { WebView } from 'react-native-webview';
import { SafeAreaView, View, TextInput, TouchableOpacity, Image, Text, ToastAndroid, BackHandler } from "react-native";
import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';




const WebViewScreen = () => {
    const navigation = useNavigation()


    useEffect(() => {
        const onBackPress = () => {
            navigation.navigate('CompanyInfo');
            return true;
        };
        BackHandler.addEventListener('hardwareBackPress', onBackPress);
        return () => {
            BackHandler.removeEventListener('hardwareBackPress', onBackPress);
        };

    }, [])

    return (
        <SafeAreaView style={{ flex: 1, }}>

            <WebView
                startInLoadingState={true}

                source={{
                    uri: 'https://portal.greatansweringservice.com/'
                }}

            />

        </SafeAreaView>


    )


}
export default WebViewScreen;


