import AsyncStorage from '@react-native-async-storage/async-storage';

// When logging in, save the SMS enabled state
const handleLogin = async () => {
  try {
    await AsyncStorage.setItem('isSmsEnabled', JSON.stringify(isSmsEnabled));
    // ... rest of login logic ...
  } catch (error) {
    console.error('Error saving SMS state:', error);
  }
};

// When logging out, clear the SMS state
const handleLogout = async () => {
  try {
    await AsyncStorage.removeItem('isSmsEnabled');
    // ... rest of logout logic ...
  } catch (error) {
    console.error('Error clearing SMS state:', error);
  }
};

// When app starts/component mounts, restore the SMS state
useEffect(() => {
  const restoreSmsState = async () => {
    try {
      const savedSmsState = await AsyncStorage.getItem('isSmsEnabled');
      if (savedSmsState !== null) {
        setIsSmsEnabled(JSON.parse(savedSmsState));
      }
    } catch (error) {
      console.error('Error restoring SMS state:', error);
    }
  };
  
  restoreSmsState();
}, []); 