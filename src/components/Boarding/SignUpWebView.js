import { SafeAreaView, View, TouchableOpacity, Text, BackHandler } from "react-native";
import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { myintelliverseBaseUrl } from '../../config/commonConfig';
import { Linking } from 'react-native';

const SignUpWebView = () => {
    const navigation = useNavigation();

    useEffect(() => {
        const onBackPress = () => {
            navigation.navigate('Login');
            return true;
        };
        BackHandler.addEventListener('hardwareBackPress', onBackPress);
        
        // Open URL in default browser when component mounts
        Linking.openURL(myintelliverseBaseUrl + 'registration.jsp');
        
        return () => {
            BackHandler.removeEventListener('hardwareBackPress', onBackPress);
        };
    }, []);

    return (
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Opening registration page in browser...</Text>
        </SafeAreaView>
    );
}

export default SignUpWebView;


