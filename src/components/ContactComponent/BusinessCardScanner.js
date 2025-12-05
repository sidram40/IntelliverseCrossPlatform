import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
  TextInput,
  Linking,
  Image,
} from 'react-native';
import { useColorScheme } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import PropTypes from 'prop-types';
import { PERMISSIONS, request, check } from 'react-native-permissions';
import * as ImagePicker from 'react-native-image-picker';
import RNFS from 'react-native-fs';

// Import camera modules conditionally to avoid errors
let Camera = null;
let useCameraDevices = null;
let TextRecognition = null;
let modulesLoadedSuccessfully = false;

try {
  const visionCamera = require('react-native-vision-camera');
  Camera = visionCamera.Camera;
  useCameraDevices = visionCamera.useCameraDevices;
  const mlKit = require('@react-native-ml-kit/text-recognition');
  TextRecognition = mlKit.default;
  if (Camera && TextRecognition) {
    modulesLoadedSuccessfully = true;
    console.log('Camera modules loaded successfully');
  }
} catch (error) {
  console.warn('Scanner modules not available:', error);
  modulesLoadedSuccessfully = false;
}

const BusinessCardScanner = ({ onScanComplete }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const camera = useRef(null);
  const devices = modulesLoadedSuccessfully && useCameraDevices ? useCameraDevices() : null;
  
  // Simplified device selection - only use back camera
  const device = React.useMemo(() => {
    if (!devices) return null;
    
    // Log available devices for debugging
    console.log('Available devices:', devices);
    
    // Try to find back camera or use first available device
    const backDevice = devices.back;
    if (backDevice) {
      console.log('Selected back camera:', backDevice);
      return backDevice;
    }
    
    // If no back camera found, use first available device
    if (devices.length > 0) {
      console.log('Using first available device:', devices[0]);
      return devices[0];
    }
    
    console.log('No suitable camera device found');
    return null;
  }, [devices]);

  useEffect(() => {
    if (modulesLoadedSuccessfully) {
      console.log('Camera modules loaded successfully');
      if (devices) {
        console.log('Available devices:', devices);
        if (device) {
          console.log('Selected device:', device);
          setIsCameraReady(true);
        } else {
          console.log('No suitable camera device found');
          setIsCameraReady(false);
        }
      } else {
        console.log('No devices available');
        setIsCameraReady(false);
      }
    } else {
      console.log('Camera modules not loaded');
      setIsCameraReady(false);
    }
  }, [devices, device]);

  // State for manual form (used only as fallback)
  const [manualFirstName, setManualFirstName] = useState('');
  const [manualLastName, setManualLastName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualCompany, setManualCompany] = useState('');
  const [manualAddressLine1, setManualAddressLine1] = useState('');
  const [manualAddressLine2, setManualAddressLine2] = useState('');
  const [manualCity, setManualCity] = useState('');
  const [manualState, setManualState] = useState('');
  const [manualCountry, setManualCountry] = useState('');
  const [manualZipcode, setManualZipcode] = useState('');
  // Add counter for failed recognition attempts
  const [failedRecognitionCount, setFailedRecognitionCount] = useState(0);
  // Add state to show manual form
  const [showManualForm, setShowManualForm] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Test data for emulator
  const testContactInfo = {
    firstName: 'Sidram',
    lastName: 'Smith',
    phone: '+9879879877',
    email: 'sidram@gmail.com',
    company: 'Intelliverse CRM.',
    addressLine1: '123 Main Street',
    addressLine2: 'Suite 456',
    city: 'San Francisco',
    state: 'CA',
    country: 'USA',
    zipcode: '94105'
  };

  const isDarkMode = useColorScheme() === 'dark';

  // Check and request camera permission
  useEffect(() => {
    const checkAndRequestPermission = async () => {
      try {
        const permission = Platform.select({
          android: PERMISSIONS.ANDROID.CAMERA,
          ios: PERMISSIONS.IOS.CAMERA,
        });

        if (!permission) {
          console.error('No permission type found for platform');
          return;
        }

        const permissionStatus = await check(permission);
        console.log('Current permission status:', permissionStatus);

        if (permissionStatus === 'granted') {
          setHasPermission(true);
          return;
        }

        if (permissionStatus === 'denied' || permissionStatus === 'blocked') {
          Alert.alert(
            'Camera Permission Required',
            'Please enable camera access in your device settings to use this feature.',
            [
              {
                text: 'Open Settings',
                onPress: () => {
                  if (Platform.OS === 'ios') {
                    Linking.openURL('app-settings:');
                  } else {
                    Linking.openSettings();
                  }
                },
              },
              {
                text: 'Cancel',
                style: 'cancel',
              },
            ]
          );
          return;
        }

        const result = await request(permission);
        console.log('Permission request result:', result);
        setHasPermission(result === 'granted');
      } catch (error) {
        console.error('Error checking/requesting permission:', error);
        setHasPermission(false);
      }
    };

    if (modulesLoadedSuccessfully) {
      checkAndRequestPermission();
    }
  }, []);

  const handleCancel = () => {
    try {
      // Always return a valid contact info object structure, even when cancelling
      if (typeof onScanComplete === 'function') {
        // Return empty contact info object
        onScanComplete({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          company: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          country: '',
          zipcode: ''
        });
      }
    } catch (error) {
      console.error('Error handling cancel:', error);
      // Even in case of error, return empty contact info object
      if (typeof onScanComplete === 'function') {
        try {
          onScanComplete({
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            company: '',
            addressLine1: '',
            addressLine2: '',
            city: '',
            state: '',
            country: '',
            zipcode: ''
          });
        } catch (fallbackError) {
          console.error('Fallback error handling cancel:', fallbackError);
        }
      }
    }
  };

  const captureImage = async () => {
    // Real device camera capture code
    if (camera.current && Camera && TextRecognition && device) {
      try {
        setIsProcessing(true);
        console.log('Starting real camera capture with device:', device);
        
        // Improved camera settings for text recognition
        const photo = await camera.current.takePhoto({
          qualityPrioritization: 'quality',
          flash: 'off',
          skipMetadata: true,
          // Enhanced settings for better text recognition
          enableAutoRedEyeReduction: false,
          enableAutoStabilization: true,
          enableAutoExposure: true,
          enableAutoFocus: true,
          // Higher resolution for better text recognition
          resolution: {
            width: 1920,
            height: 1080
          },
          // Add focus settings
          focus: {
            mode: 'auto',
            autoFocus: true
          },
          // Add exposure settings
          exposure: {
            mode: 'auto',
            autoExposure: true
          }
        });
        
        console.log('Photo captured, path:', photo.path);
        
        if (!photo.path) {
          throw new Error('No photo path returned from camera');
        }

        // Save to Pictures directory
        const picturesDir = `${RNFS.ExternalStorageDirectoryPath}/Pictures`;
        const timestamp = new Date().getTime();
        const fileName = `business_card_${timestamp}.jpg`;
        const destinationPath = `${picturesDir}/${fileName}`;

        console.log('Saving photo to:', destinationPath);

        // Copy the file
        await RNFS.copyFile(photo.path, destinationPath);
        
        // Verify file exists
        const fileExists = await RNFS.exists(destinationPath);
        if (!fileExists) {
          throw new Error('Failed to save photo');
        }

        // Notify media scanner to make the image appear in gallery
        if (Platform.OS === 'android') {
          await RNFS.scanFile(destinationPath);
        }
        //  else if (Platform.OS === 'ios') {
        //   // For iOS, we need to save to the Photos app
        //   // We'll use the CameraRoll API to save the image
        //   try {
        //     // Import CameraRoll dynamically to avoid issues if not available
        //     const { saveToCameraRoll } = require('@react-native-community/cameraroll');
        //     await saveToCameraRoll(destinationPath);
        //     console.log('Image saved to iOS camera roll');
        //   } catch (error) {
        //     console.warn('Failed to save to iOS camera roll:', error);
        //     // Continue processing even if saving to camera roll fails
        //   }
        // }

        console.log('Photo saved successfully at:', destinationPath);

        // Add a small delay to ensure file is completely written
        await new Promise(resolve => setTimeout(resolve, 500));

        // Process the saved image using the same path where we saved it
        console.log('Processing saved image from:', destinationPath);
        await processImage(destinationPath);
       
      } catch (error) {
        console.error('Error capturing or processing image:', error);
        Alert.alert(
          'Error',
          'Failed to capture or process the image. Please try again.'
        );
      } finally {
        setIsProcessing(false);
      }
    } else {
      console.error('Camera or TextRecognition not available, or no device selected');
      Alert.alert(
        'Error',
        'Camera is not ready. Please wait for initialization or try switching cameras.'
      );
    }
  };

  const parseContactInfo = (text) => {
    const contactInfo = {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      zipcode: '',
    };

    const lines = text.split('\n');
    console.log('Split lines:', lines);
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/;
    const zipcodeRegex = /\b\d{5}(?:-\d{4})?\b/;
    
    /* 
      Add company name regex patterns
      This pattern looks for common company suffixes like "Inc", "LLC", etc.
      It can match these suffixes anywhere in the text, not just at the end
      Example matches: "ABC Inc", "XYZ Corporation", "123 LLC" 
    */
    const companyIndicators = /\b(?:inc|incorporated|corp|corporation|llc|ltd|limited|llp|lp|pc|plc|co|company|group|holdings|enterprises|solutions|technologies|tech|services|systems|consultants|consulting|associates|international|global)\b/i;
   
    /*
      This pattern matches company names that:
      Start with a capital letter
      Contain letters, numbers, spaces, and common punctuation
      May end with a company suffix (Inc, Corp, LLC, etc.)
      Can handle both formats: "Acme Corporation" and "Acme, Inc"
      Example matches: "Acme Corporation", "Tech Solutions Inc", "Global Services", "Acme, Inc"
    */
    const companyNamePattern = /^[A-Z][A-Za-z0-9\s&.,'-]+(?:\s*(?:Inc|Corp|LLC|Ltd|LLP|LP|PC|PLC|Co|Group|Holdings|Enterprises|Solutions|Technologies|Tech|Services|Systems|Consultants|Consulting|Associates|International|Global)\.?)?$/i;
    
    // Add address regex patterns
    const addressRegex = /^\d+\s+[A-Za-z0-9\s.,'-]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|place|pl|court|ct|circle|cir|parkway|pkwy|suite|ste|apt|apartment|unit|floor|fl)/i;
    const cityStateZipRegex = /([A-Za-z\s]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)/;
    
    // Add a more comprehensive address parser
    const parseAddress = (addressLine) => {
      console.log('Parsing address:', addressLine);
      
      // Try to extract city, state, zip from the address line
      const cityStateZipMatch = addressLine.match(/([A-Za-z\s]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)/);
      
      if (cityStateZipMatch) {
        // We found city, state, zip in the address line
        const city = cityStateZipMatch[1].trim();
        const state = cityStateZipMatch[2].trim();
        const zipcode = cityStateZipMatch[3].trim();
        
        // Extract the street address (everything before the city, state, zip)
        const streetAddress = addressLine.substring(0, addressLine.indexOf(city)).trim();
        
        console.log('Parsed address components:', {
          streetAddress,
          city,
          state,
          zipcode
        });
        
        return {
          addressLine1: streetAddress,
          city,
          state,
          zipcode
        };
      }
      
      // If we couldn't parse it with the regex, return the whole line as addressLine1
      return {
        addressLine1: addressLine,
        city: '',
        state: '',
        zipcode: ''
      };
    };
    
    let potentialName = '';
    let potentialCompany = '';
    let nameFound = false;
    let addressStarted = false;
    let addressLines = [];
    let cityStateCountry = '';
    let titleFound = false; // Track if we've found a title like CEO

    // First pass: identify name, company, and title
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      console.log('Processing line:', line);
      
      // Skip lines that are likely not part of contact info
      if (line.toLowerCase().includes('www.') || 
          line.toLowerCase().includes('http') || 
          line.match(/^\d+$/) ||
          line.toLowerCase().includes('fax') ||
          line.toLowerCase().includes('mobile') ||
          line.toLowerCase().includes('tel')) {
        continue;
      }
      
      // Check for email
      const emailMatch = line.match(emailRegex);
      if (emailMatch && !contactInfo.email && line.includes('@')) {
        contactInfo.email = emailMatch[0];
        continue;
      }
      
      // Check for phone
      const phoneMatch = line.match(phoneRegex);
      if (phoneMatch && !contactInfo.phone && line.replace(/\D/g,'').length >= 7) {
        contactInfo.phone = phoneMatch[0];
        continue;
      }
      
      // Check for title (CEO, CTO, etc.)
      if (!titleFound && line.match(/^(CEO|CTO|CFO|COO|President|Director|Manager|VP|Vice President|Founder|Owner|Principal|Partner)$/i)) {
        titleFound = true;
        continue;
      }
      
      // Special case for the example format: first name on one line, last name on next line
      if (!nameFound && i + 1 < lines.length) {
        const currentLine = line.trim();
        const nextLine = lines[i + 1].trim();
        
        // Check if current line is a first name and next line is a last name
        if (currentLine.match(/^[A-Z][a-zA-Z]+$/) && nextLine.match(/^[A-Z][a-zA-Z]+$/)) {
          console.log('Found first name and last name on consecutive lines:', currentLine, nextLine);
          contactInfo.firstName = currentLine;
          contactInfo.lastName = nextLine;
          nameFound = true;
          i++; // Skip the next line since we've processed it
          continue;
        }
      }
      
      // Process name - look for consecutive lines that could be a name
      if (!nameFound && !emailMatch && !phoneMatch && line.length > 2 && line.length < 50 && line.match(/^[A-Z][a-zA-Z\s.,'-]+$/)) {
        console.log('Potential name line found:', line);
        // Check if the next line is also a potential name part
        if (i + 1 < lines.length && lines[i + 1].trim().match(/^[A-Z][a-zA-Z\s.,'-]+$/)) {
          console.log('Next line is also a potential name part:', lines[i + 1].trim());
          // We have two consecutive lines that could be a name
          contactInfo.firstName = line;
          contactInfo.lastName = lines[i + 1].trim();
          nameFound = true;
          console.log('Set name to:', contactInfo.firstName, contactInfo.lastName);
          i++; // Skip the next line since we've processed it
        } else {
          // Just use this line as the name
          const nameParts = line.split(/\s+/);
          if (nameParts.length > 1) {
            contactInfo.firstName = nameParts[0];
            contactInfo.lastName = nameParts.slice(1).join(' ');
          } else {
            contactInfo.firstName = line;
          }
          nameFound = true;
          console.log('Set name to:', contactInfo.firstName, contactInfo.lastName);
        }
        continue;
      }
      
      // Process company - Enhanced company detection
      if (!contactInfo.company && line.length > 2) {
        // Check if line matches company name pattern or contains company indicators
        if (line.match(companyNamePattern) || line.match(companyIndicators)) {
          contactInfo.company = line.trim();
          continue;
        }
        
        // Check for lines that look like company names but don't match the strict patterns
        // This helps with cases like "VanArsdel, Ltd."
        if (line.includes(',') && line.match(/[A-Z][A-Za-z0-9\s&.,'-]+/)) {
          contactInfo.company = line.trim();
          continue;
        }
        
        // Fallback to existing logic if no company indicators found
        if (nameFound && !emailMatch && !phoneMatch && !titleFound) {
          potentialCompany = line;
          contactInfo.company = potentialCompany;
          continue;
        }
      }
    }
    
    // Second pass: identify address
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Skip lines that are likely not part of address
      if (line.toLowerCase().includes('www.') || 
          line.toLowerCase().includes('http') || 
          line.match(/^\d+$/) ||
          line.toLowerCase().includes('fax') ||
          line.toLowerCase().includes('mobile') ||
          line.toLowerCase().includes('tel') ||
          line.toLowerCase().includes('@') ||
          line.match(/^(CEO|CTO|CFO|COO|President|Director|Manager|VP|Vice President|Founder|Owner|Principal|Partner)$/i)) {
        continue;
      }
      
      // Check for address line
      if (line.match(addressRegex) || (line.match(/^\d+/) && line.length > 5)) {
        if (!addressStarted) {
          addressStarted = true;
          addressLines = [];
        }
        
        if (addressLines.length < 2) {
          addressLines.push(line);
        }
        
        // Check if this line contains city, state, country
        const cityStateMatch = line.match(cityStateZipRegex);
        if (cityStateMatch) {
          cityStateCountry = line;
        }
        
        continue;
      }
      
      // Check for city, state, zip in a separate line
      const cityStateMatch = line.match(cityStateZipRegex);
      if (cityStateMatch && !cityStateCountry) {
        cityStateCountry = line;
        continue;
      }
    }
    
    // Set address lines if found
    if (addressLines.length > 0) {
      // If we have a combined address line with street and city/state/zip
      if (addressLines[0].match(cityStateZipRegex)) {
        const parsedAddress = parseAddress(addressLines[0]);
        contactInfo.addressLine1 = parsedAddress.addressLine1;
        contactInfo.city = parsedAddress.city;
        contactInfo.state = parsedAddress.state;
        contactInfo.zipcode = parsedAddress.zipcode;
      } else {
        // Just use the address line as is
        contactInfo.addressLine1 = addressLines[0];
        
        // If we have a second address line
        if (addressLines.length > 1) {
          contactInfo.addressLine2 = addressLines[1];
        }
      }
    }
    
    // Parse city, state, country from the combined string if not already set
    if (cityStateCountry && !contactInfo.city) {
      // Common format: City, State ZIP
      const cityStateMatch = cityStateCountry.match(/([^,]+),\s*([A-Za-z]{2})\s*(\d{5}(?:-\d{4})?)?/);
      if (cityStateMatch) {
        contactInfo.city = cityStateMatch[1].trim();
        contactInfo.state = cityStateMatch[2].trim();
        // If zipcode wasn't found earlier, try to get it from here
        if (!contactInfo.zipcode && cityStateMatch[3]) {
          contactInfo.zipcode = cityStateMatch[3].trim();
        }
      }
      
      // Try to extract country if it exists
      const countryMatch = cityStateCountry.match(/,\s*([A-Za-z\s]+)$/);
      if (countryMatch) {
        // Don't set country as it's handled by selectedCountry in parent
        // contactInfo.country = countryMatch[1].trim();
      }
    }
    
    // If name wasn't found but we have a potential name
    if (!contactInfo.firstName && potentialName) {
      const nameParts = potentialName.split(/\s+/);
      if (nameParts.length > 1) {
        contactInfo.firstName = nameParts[0];
        contactInfo.lastName = nameParts.slice(1).join(' ');
      } else {
        contactInfo.firstName = potentialName;
      }
    }

    // Clean up phone number
    contactInfo.phone = contactInfo.phone.replace(/[^+\d]/g, '');

    console.log("Parsed Contact Info:", contactInfo);
    return contactInfo;
  };
  
  // --- Fallback Manual Form Logic ---
  const handleManualSave = () => {
    const contactInfo = {
      firstName: manualFirstName.trim(),
      lastName: manualLastName.trim(),
      phone: manualPhone.trim(),
      email: manualEmail.trim(),
      company: manualCompany.trim(),
      addressLine1: manualAddressLine1.trim(),
      addressLine2: manualAddressLine2.trim(),
      city: manualCity.trim(),
      state: manualState.trim(),
      zipcode: manualZipcode.trim(),
    };
    onScanComplete(contactInfo);
  };
  // ----------------------------------

  // Add function to handle image selection
  const handleSelectImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
        quality: 1,
      });

      if (result.didCancel) {
        console.log('User cancelled image picker');
        return;
      }

      if (result.errorCode) {
        console.error('ImagePicker Error:', result.errorMessage);
        Alert.alert('Error', 'Failed to select image');
        return;
      }

      if (result.assets && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        // Process the selected image
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Failed to select image');
    }
  };

  // Add function to process selected image
  const processImage = async (imageUri) => {
    console.log('inside Processing image----->:', imageUri);
    if (!TextRecognition) {
      console.error('TextRecognition not available');
      return;
    }

    try {
      setIsProcessing(true);
      console.log('Processing image:', imageUri);
      
      // Handle different file path formats
      let processedUri = imageUri;
      
      // For Android, we need to handle different path formats
      if (Platform.OS === 'android') {
        // If it's a file:// URI, use it directly
        if (imageUri.startsWith('file://')) {
          processedUri = imageUri;
        } 
        // If it's a direct path without file:// prefix, add the prefix
        else if (!imageUri.startsWith('file://') && imageUri.startsWith('/')) {
          processedUri = `file://${imageUri}`;
        }
      } 
      // For iOS, we need to remove the file:// prefix
      else if (Platform.OS === 'ios') {
        processedUri = imageUri.replace('file://', '');
      }
      
      console.log('Processed URI:', processedUri);
      
      // Call recognize with the processed URI
      const result = await TextRecognition.recognize(processedUri);
      
      if (result && result.text) {
        console.log('Recognized text:', result.text);
        const contactInfo = parseContactInfo(result.text);
        if (typeof onScanComplete === 'function') {
          onScanComplete(contactInfo);
        }
      } else {
        console.error('No text recognized in the image');
        Alert.alert('Error', 'No text could be recognized in the image');
      }
    } catch (error) {
      console.error('Text recognition error:', error);
      Alert.alert('Error', 'Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Conditional Rendering ---
  
  // 1. If modules failed to load, show the hardcoded manual form
  if (!modulesLoadedSuccessfully) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#f8f8f8' }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleCancel}>
            <Text style={[styles.closeButtonText, { color: isDarkMode ? '#fff' : '#000' }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerText, { color: isDarkMode ? '#fff' : '#000' }]}>Manual Entry (Fallback)</Text>
          <View style={{ width: 60 }} />
        </View>
        
        <View style={styles.manualFormContainer}>
            <View style={styles.infoContainer}>
              <Icon name="info-outline" size={24} color="#1C74B6" />
              <Text style={[styles.infoText, { color: isDarkMode ? '#ccc' : '#666' }]}>
                Scanner modules failed to load. Using hardcoded data.
              </Text>
            </View>

           <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualFirstName}
                onChangeText={setManualFirstName}
                placeholder="First Name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Last Name</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualLastName}
                onChangeText={setManualLastName}
                placeholder="Last Name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Phone</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualPhone}
                onChangeText={setManualPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Email</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualEmail}
                onChangeText={setManualEmail}
                placeholder="Email"
                keyboardType="email-address"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Company</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCompany}
                onChangeText={setManualCompany}
                placeholder="Company"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Address Line 1</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualAddressLine1}
                onChangeText={setManualAddressLine1}
                placeholder="Address Line 1"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Address Line 2</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualAddressLine2}
                onChangeText={setManualAddressLine2}
                placeholder="Address Line 2"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>City</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCity}
                onChangeText={setManualCity}
                placeholder="City"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>State</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualState}
                onChangeText={setManualState}
                placeholder="State"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Country</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCountry}
                onChangeText={setManualCountry}
                placeholder="Country"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Zipcode</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualZipcode}
                onChangeText={setManualZipcode}
                placeholder="Zipcode"
              />
            </View>
        </View>

        <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.captureButton} // Re-using capture button style
              onPress={handleManualSave}>
              <Text style={styles.captureButtonText}>Use This Data</Text>
            </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // 2. If modules loaded, but no permission, show permission message
  if (!hasPermission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#fff' }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleCancel}>
            <Text style={[styles.closeButtonText, { color: isDarkMode ? '#fff' : '#000' }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerText, { color: isDarkMode ? '#fff' : '#000' }]}>Scan Business Card</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.fallbackContainer}>
          <Text style={[styles.fallbackText, { color: isDarkMode ? '#fff' : '#000' }]}>
            Camera Permission Required
          </Text>
          <Text style={[styles.fallbackSubtext, { color: isDarkMode ? '#ccc' : '#666' }]}>
            Please grant camera permission in your device settings to use the scanner.
          </Text>
          <TouchableOpacity 
            style={[styles.closeButton, {marginTop: 20}]}
            onPress={handleCancel}>
             <Text style={[styles.closeButtonText, {color: '#1C74B6'}]}>Close</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // 3. If modules loaded, permission granted, but no device found
  if (!device && !isCameraReady) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#fff' }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleCancel}>
            <Text style={[styles.closeButtonText, { color: isDarkMode ? '#fff' : '#000' }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerText, { color: isDarkMode ? '#fff' : '#000' }]}>Scan Business Card</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.fallbackContainer}>
          <ActivityIndicator size="large" color="#1C74B6" />
          <Text style={[styles.fallbackText, { color: isDarkMode ? '#fff' : '#000' }]}>
            {modulesLoadedSuccessfully ? 'No camera device found' : 'Camera modules not available'}
          </Text>
          <Text style={[styles.fallbackSubtext, { color: isDarkMode ? '#ccc' : '#666' }]}>
            Please make sure you have a camera available in your emulator
          </Text>
          <TouchableOpacity 
            style={[styles.captureButton, { marginTop: 20 }]}
            onPress={() => setIsCameraReady(true)}>
            <Text style={styles.captureButtonText}>Continue with Test Mode</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // 4. If showManualForm is true, show the manual entry form
  if (showManualForm) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#f8f8f8' }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowManualForm(false)}>
            <Text style={[styles.closeButtonText, { color: isDarkMode ? '#fff' : '#000' }]}>Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerText, { color: isDarkMode ? '#fff' : '#000' }]}>Manual Entry</Text>
          <View style={{ width: 60 }} />
        </View>
        
        <View style={styles.manualFormContainer}>
            <View style={styles.infoContainer}>
              <Icon name="info-outline" size={24} color="#1C74B6" />
              <Text style={[styles.infoText, { color: isDarkMode ? '#ccc' : '#666' }]}>
                Text recognition failed. Please enter the information manually.
              </Text>
            </View>

           <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>First Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualFirstName}
                onChangeText={setManualFirstName}
                placeholder="First Name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Last Name</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualLastName}
                onChangeText={setManualLastName}
                placeholder="Last Name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Phone</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualPhone}
                onChangeText={setManualPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Email</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualEmail}
                onChangeText={setManualEmail}
                placeholder="Email"
                keyboardType="email-address"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Company</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCompany}
                onChangeText={setManualCompany}
                placeholder="Company"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Address Line 1</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualAddressLine1}
                onChangeText={setManualAddressLine1}
                placeholder="Address Line 1"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Address Line 2</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualAddressLine2}
                onChangeText={setManualAddressLine2}
                placeholder="Address Line 2"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>City</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCity}
                onChangeText={setManualCity}
                placeholder="City"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>State</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualState}
                onChangeText={setManualState}
                placeholder="State"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Country</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualCountry}
                onChangeText={setManualCountry}
                placeholder="Country"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#333' }]}>Zipcode</Text>
              <TextInput
                 style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd'}] }
                value={manualZipcode}
                onChangeText={setManualZipcode}
                placeholder="Zipcode"
              />
            </View>
        </View>

        <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.captureButton}
              onPress={handleManualSave}>
              <Text style={styles.captureButtonText}>Save Contact</Text>
            </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // 5. Otherwise, show the actual camera scanner UI
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#fff' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={handleCancel}>
          <Text style={[styles.closeButtonText, { color: isDarkMode ? '#fff' : '#000' }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[styles.headerText, { color: isDarkMode ? '#fff' : '#000' }]}>
        </Text>
        <View style={{ width: 60 }} />
      </View>
      
      <View style={styles.cameraContainer}>
        {Camera && device && isCameraReady ? (
          <Camera
            ref={camera}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={true}
            photo={true}
            onInitialized={() => {
              console.log('Camera initialized successfully with device:', device);
              setIsCameraReady(true);
            }}
            onError={(error) => {
              console.error('Camera error:', error);
              setIsCameraReady(false);
            }}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
            {selectedImage ? (
              <Image 
                source={{ uri: selectedImage }} 
                style={{ width: '80%', height: 200, resizeMode: 'contain' }} 
              />
            ) : (
              <Text style={{ fontSize: 16, color: '#666', textAlign: 'center', padding: 20 }}>
                No image selected
              </Text>
            )}
          </View>
        )}
        <View style={styles.overlay}>
          <View style={styles.scanFrame} />
        </View>
      </View>
      
      <View style={styles.footer}>
        <Text style={[styles.instructions, { color: isDarkMode ? '#fff' : '#000' }]}>
          {selectedImage ? 'Selected image will be scanned' : 'Choose an image or capture with camera'}
        </Text>
        
        <View style={styles.buttonContainer}>      
            <TouchableOpacity 
              style={[styles.actionButton, (isProcessing || !isCameraReady) && styles.disabledButton]}
              onPress={captureImage}
              disabled={isProcessing || !isCameraReady}>
              <Text style={styles.buttonText}>Capture</Text>
            </TouchableOpacity>       
          
          <TouchableOpacity 
            style={[styles.actionButton, isProcessing && styles.disabledButton]}
            onPress={handleSelectImage}
            disabled={isProcessing}>
            <Text style={styles.buttonText}>Upload Image</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

// Add PropTypes for better type checking
BusinessCardScanner.propTypes = {
  onScanComplete: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    // Use lighter border in light mode, slightly visible in dark
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: '85%', // Slightly wider frame
    aspectRatio: 1.6, // Aspect ratio closer to a business card
    borderWidth: 2,
    borderColor: '#1C74B6',
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Subtle background inside frame
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)', // Match header border
    backgroundColor: 'transparent', // Ensure footer bg doesn't obscure content above
  },
  instructions: {
    fontSize: 15,
    marginBottom: 15,
    textAlign: 'center',
  },
  captureButton: {
    backgroundColor: '#1C74B6',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 25, // More rounded button
    width: '60%',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  disabledButton: {
    opacity: 0.7,
    backgroundColor: '#aaa',
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30, // More padding
  },
  fallbackText: {
    fontSize: 20, // Larger text
    fontWeight: '600', // Bolder
    marginTop: 25,
    marginBottom: 15,
    textAlign: 'center',
  },
  fallbackSubtext: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22, // Better readability
    marginBottom: 30,
  },
  manualFormContainer: {
      flex: 1,
      padding: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 116, 182, 0.1)', // Use theme color with alpha
    padding: 15,
    borderRadius: 8,
    marginBottom: 25,
  },
  infoText: {
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
    lineHeight: 18,
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  
  actionButton: {
    backgroundColor: '#1C74B6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default BusinessCardScanner; 