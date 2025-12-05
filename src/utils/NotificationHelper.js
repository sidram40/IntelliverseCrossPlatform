// @ts-nocheck
import { Alert, PermissionsAndroid, Platform } from 'react-native'
import messaging from '@react-native-firebase/messaging'
import RNVoip from 'react-native-voip-push-notification';
import { openSettings, requestNotifications } from 'react-native-permissions'
// import RNCallKeep from 'react-native-callkeep';
// import CallKit from '../components/Calls/CallKit';

class NotificationHelper {

    notificationHelper = messaging()
    device_token = ''
    voip_token = ''
    voipNotification = {}

    constructor() {
        this.generateDevicetoken()
        if (Platform.OS === 'ios') this.generateIOSVoipToken()
    }

    get getDeviceToken() {
        if (__DEV__) {
            // console.log('---getDeviceToken---', this.device_token)
        }
        return this.device_token
    }

    get getVoipToken() {

        if (__DEV__) {

            console.log('---getVoipToken---', this.voip_token)

        }

        return this.voip_token
    }

    get getVoipNotification() {

        if (__DEV__) {

            console.log('---voipNotification---', this.voipNotification)

        }

        return this.voipNotification

    }

    requestPermission() {

        if (Platform.OS === 'android') {

            return new Promise(async (resolve, reject) => {

                try {
                    const granted = await PermissionsAndroid.requestMultiple([
                        PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
                        PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
                    ]);
                    if (
                        granted['android.permission.READ_PHONE_STATE'] === PermissionsAndroid.RESULTS.GRANTED &&
                        granted['android.permission.READ_CALL_LOG'] === PermissionsAndroid.RESULTS.GRANTED
                    ) {
                        resolve(true); // All permissions granted
                    } else {
                        reject('Permissions denied');
                    }

                } catch (err) {
                    reject(err);
                }

            });

        } else {
            // For iOS or other platforms, simply request notifications permission
            return requestNotifications([]);
        }
    }


    generateDevicetoken() {

        this.notificationHelper.getToken().then((token) => {

            if (__DEV__) {

                // console.log('---getDeviceToken---', token)

            }

            this.device_token = token

        }).catch(error => {

            if (__DEV__) {

                console.log('---getDeviceToken-error---', error)

            }

        })

    }

    generateIOSVoipToken() {

        RNVoip.addEventListener('register', (token) => {

            if (__DEV__) {

                console.log('---apns-token-pushnotification---', token);

            }

            this.voip_token = token

        });

        //On Remote Push notification Recived in Forground
        RNVoip.addEventListener('notification', (notification) => {

            if (__DEV__) {

                console.log('---apns-pushnotification---', notification);

            }

            this.voipNotification = notification.aps

        });

        RNVoip.addEventListener('didLoadWithEvents', (notification) => {

            for (let voipPushEvent of notification) {

                let { name, data } = voipPushEvent;

                if (name === RNVoip.RNVoipPushRemoteNotificationsRegisteredEvent) {

                    //this.onVoipPushNotificationRegistered(data);

                }
                else if (name === RNVoip.RNVoipPushRemoteNotificationReceivedEvent) {

                    if (__DEV__) {
                        console.log("---apns-didLoadWithEvents---", data)
                    }

                    this.voipNotification = data.aps;
                }
            }

        });

        RNVoip.registerVoipToken()
    }

    onDisplayIncomingCallandroid() {

        // RNCallKeep.addEventListener('didDisplayIncomingCall', (data) => {

        //     console.log('---message---', data?.payload)

        //     this.voipNotification = data.payload

        // })

    }

    backgroundHandler() {
        this.notificationHelper.setBackgroundMessageHandler(async remoteData => {
            const { data } = remoteData || {}
            // if (data?.Type === "INCOMINGCALL") RNCallKeep?.backToForeground();
        })
    }

    selfManagedPermission = async () => {

        if (Platform.OS === 'android') {

            const granted = await PermissionsAndroid.request('android.permission.READ_PHONE_NUMBERS')
            console.log('granted -> ', granted)

            if (granted !== 'granted') {

                Alert.alert('Alert!', 'Please allow Phone persmission to accept incoming calls.',
                    [
                        {
                            text: 'Settings',
                            onPress: () => {

                                openSettings();

                            },
                        },
                        {
                            text: 'Cancel',
                            onPress: () => {

                            },
                            style: 'destructive'
                        },
                    ],
                    {
                        cancelable: true,
                    },
                )

            }

        }

    }

}

export default new NotificationHelper()