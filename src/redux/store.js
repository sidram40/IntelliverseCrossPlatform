import { createStore } from 'redux';
import { persistStore, persistReducer } from 'redux-persist';

import root_reducer from './reducers';
import AsyncStorage from '@react-native-async-storage/async-storage';

const persistConfig = {
    key: 'root',
    storage: AsyncStorage,
    whitelist: ['isSmsEnabled', 'userDetails', 'loginDetails']
};

const persistedReducer = persistReducer(persistConfig, root_reducer);
export const Store = createStore(persistedReducer);
export const persistor = persistStore(Store);
