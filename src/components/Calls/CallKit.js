// @ts-nocheck
import { Platform } from 'react-native';
// import RNCallKeep from 'react-native-callkeep';

class CallKit {
    constructor() {
        this.initialCall = undefined;
        this.componentMounted = false;
        this.currentCallId = undefined;
        this.ongoingCall = undefined;
    }

    getCurrentCallId() {
        if (!this.currentCallId) {
            this.currentCallId = generateRandomUUID()
        }
        return this.currentCallId;
    }

    setCurrentCallId(uuid) {
        this.currentCallId = uuid;
    }

    init(options) {
        console.log('---RNCallKeepSetup-options---> ', options);
        RNCallKeep.setup(options)
            .then((response) => {
                console.log('---RNCallKeepSetup-success---> ', response);
            })
            .catch((error) => {
                console.log('---RNCallKeepSetup-error---> ', error);
            });
    }

    displayIncomingCall({ uuid, handle, handleType, localizedCallerName, hasVideo, options }) {
        RNCallKeep.displayIncomingCall(uuid, handle, localizedCallerName, handleType, hasVideo, options);
    }

    updateDisplay({ uuid, displayName, handle, options }) {
        RNCallKeep.updateDisplay(uuid, displayName, handle, options);
    }

    endCall(callUUID) {
        console.log('---endCall---', callUUID);
        RNCallKeep.endCall(callUUID);
        // Use the below method if the above function doesn't work
        // RNCallKeep.reportEndCallWithUUID(callUUID, 2);
    }

    reportConnectedOutgoingCall({ uuid, handle }) {
        RNCallKeep.startCall(uuid, handle);
    }

    didDisplayIncomingCall(callBack) {
        RNCallKeep.addEventListener('didDisplayIncomingCall', (e) => {
            console.log('---didDisplayIncomingCall---');
            callBack(e);
        });
    }

    onAnswerCall(callBack) {
        RNCallKeep.addEventListener('answerCall', (e) => {
            console.log('---onAnswerCall---');
            callBack(e);
        });
    }

    onEndCall(callBack) {
        RNCallKeep.addEventListener('endCall', callBack);
    }

    onToggleMute(callBack) {
        RNCallKeep.addEventListener('didPerformSetMutedCallAction', callBack);
    }

    onToggleHold(callBack) {
        RNCallKeep.addEventListener('didToggleHoldCallAction', callBack);
    }

    onDTMF(callBack) {
        RNCallKeep.addEventListener('didPerformDTMFAction', callBack);
    }

    removeListeners() {
        RNCallKeep.removeEventListener('answerCall');
        RNCallKeep.removeEventListener('didDisplayIncomingCall');
        RNCallKeep.removeEventListener('didPerformDTMFAction');
        RNCallKeep.removeEventListener('didPerformSetMutedCallAction');
        RNCallKeep.removeEventListener('didToggleHoldCallAction');
        RNCallKeep.removeEventListener('endCall');
        if (Platform.OS === 'android') {
            RNCallKeep.removeEventListener('showIncomingCallUi');
        }
    }

    getInitialCall() {
        const call = this.initialCall;
        this.initialCall = undefined;
        this.componentMounted = true;
        return call;
    }
}

export default new CallKit();




function generateRandomUUID() {
    // Generate a random UUID (version 4)
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0; // Generate a random number between 0-15
        const v = c === 'x' ? r : (r & 0x3) | 0x8; // For 'y', ensure the first two bits are 10
        return v.toString(16); // Convert to hexadecimal
    }).toUpperCase();
}
