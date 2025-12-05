/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 * @flow strict-local
 */

//@ts-nocheck
import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {BoardingStackNavigator} from './src/components/Navigators/StackNavigator';
import {Provider} from 'react-redux';
import {Store} from './src/redux/store';
import {MenuProvider} from 'react-native-popup-menu';
import {PersistGate} from 'redux-persist/integration/react';
import {persistor} from './src/redux/store';
import {ActivityIndicator} from 'react-native';
import {
  reminderChannal,
  showCallNotesNotification,
} from './src/utils/NotificationHandler';
import {getPushNoificationStatus} from './src/utils/API';

Store.subscribe(() => {
  console.log("redux store::", Store.getState());
}) 

const App = () => {
  const state = Store.getState();
  
  const userDetails = state?.userDetails || {};

  useEffect(() => {
    showCallNotesNotification();

    reminderChannal();

    if (userDetails?.CustomerId) {
      getPushNoificationStatus({id: userDetails.CustomerId}).then(data => {
        // dispatch(setToggle(data.data.PushNotification)) ;
      });
    }
  }, []);

  return (
    <MenuProvider>
      <Provider store={Store}>
        <PersistGate
          loading={<ActivityIndicator size={'large'} />}
          persistor={persistor}>
          <NavigationContainer>
            <BoardingStackNavigator />
          </NavigationContainer>
        </PersistGate>
      </Provider>
    </MenuProvider>
  );
};

export default App;
