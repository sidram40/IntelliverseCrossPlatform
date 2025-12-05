import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme,
  ToastAndroid,
  Image,
  Alert,
  Modal,
  LogBox,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import CommonHeader from '../../CommonHeader/CommonHeader';
import {saveContactApi } from "../../../utils/API";
import NetInfo from "@react-native-community/netinfo";
import { useDispatch, useSelector } from "react-redux";
import BusinessCardScanner from '../../ContactComponent/BusinessCardScanner';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { parsePhoneNumberFromString, getCountryCallingCode } from 'libphonenumber-js';
import CountryPicker from 'react-native-country-picker-modal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { validateContact } from '../../../utils/CommonFunctions';
import countries from 'i18n-iso-countries';
countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

// Suppress specific warning about defaultProps
LogBox.ignoreLogs([
  'Warning: CountryItem: Support for defaultProps will be removed from function components in a future major release.',
  'Warning: HeaderModal: Support for defaultProps will be removed from function components in a future major release.',
  'Warning: CountryModal: Support for defaultProps will be removed from function components in a future major release.'
]);

const NewContact = ({ route, navigation }) => {
  const [contactId, setContactId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [company, setCompany] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipcode, setZipcode] = useState('');
  const [notes, setNote] = useState('');
  const [isAddressExpanded, setIsAddressExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const userDetails = useSelector((state) => state?.userDetails);
  const allCountries = useSelector((state) => state?.ALL_COUNTRIES) || [];
  const defaultCountry = useSelector((state) => state?.defaultCountry) || 'US';
  const isDarkMode = useColorScheme() === 'dark';
  const [showScanner, setShowScanner] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [isCountryPickerError, setIsCountryPickerError] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState({
    callingCode: [getCountryCallingCode(defaultCountry)],
    cca2: defaultCountry,
    flag: `flag-${defaultCountry.toLowerCase()}`,
    name: countries.getName(defaultCountry, 'en', { select: 'common' }) || defaultCountry,
  });

  const resetForm = () => {
    setContactId('');
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhoneNumber('');
    setCountryCode(getCountryCallingCode(defaultCountry));
    setCompany('');
    setAddressLine1('');
    setAddressLine2('');
    setCity('');
    setState('');
    setZipcode('');
    setNote('');    
    setIsAddressExpanded(false);
    setSelectedCountry({
      callingCode: [getCountryCallingCode(defaultCountry)],
      cca2: defaultCountry,
      flag: `flag-${defaultCountry.toLowerCase()}`,
      name: countries.getName(defaultCountry, 'en', { select: 'common' }) || defaultCountry,
    });
  };

  // Reset form when component mounts
  useEffect(() => {
    if (route.params?.contactType === "ADD_CONTACT") {
      resetForm();
    }
  }, [route.params?.contactType, route.params?.key, defaultCountry]); // Add defaultCountry to dependencies

 // Populate fields with passed contact data
  useEffect(() => {
    if (route.params?.contact) {
      const contact = route.params.contact;
      setContactId(contact.contactId || '');
      setFirstName(contact.firstName || '');
      setLastName(contact.lastName || '');
      setEmail(contact.email || '');
      
      // Use libphonenumber-js to parse the phone number and set the correct country
      const phone = contact.phoneNumber || '';
      try {
        // First try parsing with the number as is
        let phoneNumberObj = parsePhoneNumberFromString(phone);
        
        // If that fails, try adding a plus sign
        if (!phoneNumberObj) {
          phoneNumberObj = parsePhoneNumberFromString('+' + phone);
        }
        
        // If that still fails, try common country codes
        if (!phoneNumberObj) {
          // Try to parse with the default country first
          phoneNumberObj = parsePhoneNumberFromString(phone, defaultCountry);
          
          // If that fails, try with the country from the phone number prefix
          if (!phoneNumberObj && phone.length > 2) {
            // Get the first 2-3 digits as potential country code
            const potentialCountryCode = phone.substring(0, phone.length > 3 ? 3 : 2);
            
            // Try to find a matching country code from the supported countries
            const matchingCountry = allCountries.find(country => {
              const countryCallingCode = getCountryCallingCode(country);
              return potentialCountryCode.startsWith(countryCallingCode);
            });
            
            if (matchingCountry) {
              phoneNumberObj = parsePhoneNumberFromString(phone, matchingCountry);
            }
          }
        }

        if (phoneNumberObj && phoneNumberObj.country) {
          const countryCode = phoneNumberObj.countryCallingCode;
          const countryCode2 = phoneNumberObj.country;
          
          // Set the country state with the correct information
          setSelectedCountry({
            callingCode: [countryCode],
            cca2: countryCode2,
            flag: `flag-${countryCode2.toLowerCase()}`,
            name: countries.getName(countryCode2, 'en', { select: 'common' }) || countryCode2,
          });
          
          setCountryCode(countryCode);
          // Get the national number without the country code
          setPhoneNumber(phoneNumberObj.nationalNumber || '');
        } else {
          // If we can't determine the country, use default country
          setSelectedCountry({
            callingCode: [getCountryCallingCode(defaultCountry)],
            cca2: defaultCountry,
            flag: `flag-${defaultCountry.toLowerCase()}`,
            name: countries.getName(defaultCountry, 'en', { select: 'common' }) || defaultCountry,
          });
          setCountryCode(getCountryCallingCode(defaultCountry));
          setPhoneNumber(phone);
        }
      } catch (error) {
        console.log('Error parsing phone number:', error);
        // Use default country settings if there's an error
        setSelectedCountry({
          callingCode: [getCountryCallingCode(defaultCountry)],
          cca2: defaultCountry,
          flag: `flag-${defaultCountry.toLowerCase()}`,
          name: countries.getName(defaultCountry, 'en', { select: 'common' }) || defaultCountry,
        });
        setCountryCode(getCountryCallingCode(defaultCountry));
        setPhoneNumber(phone);
      }
      
      setCompany(contact.companyName || '');
      setAddressLine1(contact.addressLine1 || '');
      setAddressLine2(contact.addressLine2 || '');
      setCity(contact.city || '');
      setState(contact.state || '');
      setZipcode(contact.zipcode || '');
      setNote(contact.notes || '');
    }
  }, [route.params?.contact, defaultCountry]);

  const handleClose = () => {
    navigation.goBack();
  };

  const saveContact = () => {
    // Validate that country code is selected if phone number is provided
    if (phoneNumber && !countryCode) {
      Platform.OS === "ios"
        ? Alert.alert("Please select a country code for the phone number")
        : ToastAndroid.show(
            "Please select a country code for the phone number",
            ToastAndroid.SHORT
          );
      return;
    }

    const contactData = {
      subscriberProductId: userDetails?.subscriberProductId,
      contactId: contactId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      createdBy: "AIVR",
      email: email.trim(),
      phoneNumber: getFullPhoneNumber().trim(),
      company: company.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      state: state.trim(),
      country: selectedCountry.name,
      zipcode: zipcode.trim(),
      notes: notes.trim()
    };

    // Validate contact data
    const { isValid } = validateContact(contactData);
    if (!isValid) {
      return;
    }

    console.log('Contact data to be sent:', contactData);    
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        saveContactApi(contactData)
          .then((response) => {
            if (response?.errorCode === '0') {
              Platform.OS === "ios"
            ? Alert.alert("Contact updated successfully.")
            : ToastAndroid.show(
                "Contact updated successfully.",
                ToastAndroid.SHORT
              );
              // Reset form after successful save
              resetForm();
              navigation.navigate('ContactDetails', {
                contact: {
                  contactId: response?.contactId || ''
                },
                resetTab: 'info',
              });
            } else {
              console.log("Error saving contact:", response?.errorMessage);
            }
            setLoading(false);
          })
          .catch(error => {
            console.error("Error fetching contacts:", error);
            setLoading(false);
          });
      } else {
        console.log("No internet connection");
        setLoading(false);
      }
    });
  };

  const handleScanComplete = (contactInfo) => {
    // Always close the scanner first
    setShowScanner(false);
    
    // If contactInfo is null or undefined, just return without trying to access any properties
    if (!contactInfo) {
      console.log('Scanner cancelled or no contact info received');
      return;
    }
    
    try {
      console.log('Received contact info from scanner:', contactInfo);
      
      // Update form fields with scanned information
      // Check for firstName and lastName properties first (new format)
      if (contactInfo.firstName || contactInfo.lastName) {
        setFirstName(contactInfo.firstName || '');
        setLastName(contactInfo.lastName || '');
      } 
      // Fallback to the old format that used a single 'name' property
      else if (contactInfo.name) {
        const nameParts = contactInfo.name.split(' ');
        setFirstName(nameParts[0] || '');
        setLastName(nameParts.slice(1).join(' ') || '');
      } else {
        setFirstName('');
        setLastName('');
      }
      
      // Use optional chaining to safely access properties
      setEmail(contactInfo?.email || '');
      setPhoneNumber(contactInfo?.phone || '');
      
      // Set default country code and selected country
      const defaultCountryCode = '+1';
      setCountryCode(defaultCountryCode);
      setSelectedCountry({
        callingCode: ['1'],
        cca2: 'US',
        flag: 'flag-us',
        name: countries.getName('US', 'en', { select: 'common' }) || 'United States',
      });
      
      setCompany(contactInfo?.company || '');
      
      // Handle address fields
      setAddressLine1(contactInfo?.addressLine1 || '');
      setAddressLine2(contactInfo?.addressLine2 || '');
      setCity(contactInfo?.city || '');
      setState(contactInfo?.state || '');
      setZipcode(contactInfo?.zipcode || '');
      
      // Log the address fields for debugging
      console.log('Address fields set to:', {
        addressLine1: contactInfo?.addressLine1 || '',
        addressLine2: contactInfo?.addressLine2 || '',
        city: contactInfo?.city || '',
        state: contactInfo?.state || '',
        country: 'United States',
        zipcode: contactInfo?.zipcode || ''
      });
    } catch (error) {
      console.error('Error processing contact info:', error);
      // Reset form fields in case of error
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhoneNumber('');
      setCountryCode('+1');
      setCompany('');
      setAddressLine1('');
      setAddressLine2('');
      setCity('');
      setState('');
      setSelectedCountry({
        callingCode: ['1'],
        cca2: 'US',
        flag: 'flag-us',
        name: countries.getName('US', 'en', { select: 'common' }) || 'United States',
      });
      setZipcode('');
    }
  };

  const handlePhoneNumberChange = (text) => {
    try {
      // Remove any non-digit characters except + at start
      const cleanNumber = text.replace(/[^\d+]/g, '');
      
      // Parse the phone number
      const phoneNumberObj = parsePhoneNumberFromString(cleanNumber, selectedCountry.cca2);
      
      if (phoneNumberObj) {
        // Format the number according to the selected country's format
        const formattedNumber = phoneNumberObj.formatNational();
        setPhoneNumber(formattedNumber);
        
        // If the country code changes, update the selected country
        if (phoneNumberObj.country !== selectedCountry.cca2) {
          const newCountry = {
            callingCode: [phoneNumberObj.countryCallingCode],
            cca2: phoneNumberObj.country,
            currency: [], // We don't need currency for this use case
            flag: `flag-${phoneNumberObj.country.toLowerCase()}`,
            name: countries.getName(phoneNumberObj.country, 'en', { select: 'common' }) || phoneNumberObj.country,
            region: '',
            subregion: ''
          };
          setSelectedCountry(newCountry);
          setCountryCode(phoneNumberObj.countryCallingCode);
        }
      } else {
        // If parsing fails, just update with cleaned number
        setPhoneNumber(cleanNumber);
      }
    } catch (error) {
      console.log('Error formatting phone number:', error);
      setPhoneNumber(text);
    }
  };

  // Update the getFullPhoneNumber function
  const getFullPhoneNumber = () => {
    try {
      // If phone number is empty, return empty string
      if (!phoneNumber) {
        return '';
      }

      const code = selectedCountry?.callingCode?.[0] || '';
      const number = phoneNumber.replace(/\D/g, '');
      
      // If no country code is selected, just return the phone number
      if (!code) {
        return number;
      }
      
      const fullNumber = code + number;
      
      // Parse and format the full number
      const phoneNumberObj = parsePhoneNumberFromString(fullNumber);
      if (phoneNumberObj) {
        return phoneNumberObj.format('E.164');
      }
      return fullNumber;
    } catch (error) {
      console.log('Error formatting full phone number:', error);
      // If there's an error, return just the phone number without country code
      return phoneNumber || '';
    }
  };

  // Update the handleCountryPickerError function
  const handleCountryPickerError = () => {
    setIsCountryPickerError(true);
    setSelectedCountry({
      callingCode: [''],
      cca2: '',
      currency: [''],
      flag: '',
      name: '',
      region: '',
      subregion: '',
    });
    setCountryCode('');  // Set empty string instead of '1'
  };

  // Safe country selection handler
  const onSelectCountry = (country) => {
    try {
      if (country && country.callingCode && country.cca2) {
        setSelectedCountry(country);
        setCountryCode(country.callingCode[0]);
        setShowCountryPicker(false);
        setIsCountryPickerError(false);
      } else {
        handleCountryPickerError();
      }
    } catch (error) {
      console.log('Error selecting country:', error);
      handleCountryPickerError();
    }
  };

  // Render the country picker button with fallback
  const renderCountryPicker = () => {
    if (isCountryPickerError) {
      // Fallback UI if country picker fails
      return (
        <TouchableOpacity
          style={[styles.countryCodeButton, { 
            backgroundColor: isDarkMode ? "#333" : "white",
            borderColor: isDarkMode ? "#555" : "#ddd"
          }]}
          onPress={() => {
            // Show alert that country picker is not available
            Alert.alert(
              "Country Selection",
              "Country selection is currently unavailable. Using default settings.",
              [{ text: "OK" }]
            );
          }}
        >
          <Text style={{ color: isDarkMode ? "white" : "black" }}>
            +{selectedCountry.callingCode[0]}
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={[styles.countryCodeButton, { 
          backgroundColor: isDarkMode ? "#333" : "white",
          borderColor: isDarkMode ? "#555" : "#ddd"
        }]}
        onPress={() => setShowCountryPicker(true)}
      >
        <CountryPicker
          withFilter={true}
          withFlag={true}
          withCallingCode={true}
          withEmoji={true}
          countryCode={selectedCountry.cca2}
          visible={showCountryPicker}
          onSelect={onSelectCountry}
          onClose={() => setShowCountryPicker(false)}
          containerConfig={{
            showFlag: true,
            showCallingCode: true,
          }}
          theme={{
            backgroundColor: isDarkMode ? '#333' : '#fff',
            textColor: isDarkMode ? '#fff' : '#000',
            primaryColor: '#1C74B6',
            primaryColorVariant: '#1C74B6',
          }}
          translation="eng"
          cca2={selectedCountry.cca2}
          containerButtonStyle={{}}
          closeButtonImageStyle={{}}
          closeButtonStyle={{}}
          filterProps={{
            autoFocus: true,
            placeholder: 'Search country',
          }}
          {...(allCountries && allCountries.length > 0 ? { countryCodes: allCountries } : {})}
        />
        <Text style={{ color: isDarkMode ? "white" : "black", marginLeft: 5 }}>
          +{selectedCountry.callingCode[0]}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}>
      <View style={{ backgroundColor: isDarkMode ? "black" : "white", height: hp("7.2%") }}>
        <CommonHeader navigation={navigation} notifiy={true} />
      </View>
      
      <View style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}>
        {/* Blue header bar */}
        <View style={{ backgroundColor: isDarkMode ? "black" : "#1C74B6" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              height: hp("6%"),
              marginLeft: 10,
              marginRight: 10,
              justifyContent: "space-between",
            }}
          >
            <View style={{ width: 100 }}>
              <TouchableOpacity
                style={{
                  height: 50,
                  width: 50,
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onPress={handleClose}
              >
                <Image
                  style={{ height: 14, width: 14, tintColor: "white" }}
                  source={require("../../../images/left-arrow.png")}
                />
              </TouchableOpacity>
            </View>
            
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text
                style={{
                  color: "#FFFFFF",
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: "bold",
                }}
              >
                {route.params?.contactType === "ADD_CONTACT" ? "Add Contact" : "Edit Contact"}
              </Text>
            </View>
            
            <View style={{ width: 100 }}>
              {route.params?.contactType === "ADD_CONTACT" && (
                <TouchableOpacity
                  style={{
                    height: 50,
                    width: 50,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: isDarkMode ? "#333" : "#1C74B6",
                    borderRadius: 25,
                    marginLeft: 10,
                  }}
                  onPress={() => setShowScanner(true)}
                >
                  <Image 
                    source={require('../../../images/scan.png')}
                    style={{ width: 24, height: 24, tintColor: 'white' }}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
        
        {/* Form content */}
        <KeyboardAwareScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          enableOnAndroid={true}
          extraScrollHeight={200}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContainer}>
            {/* First Name */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>First Name</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  color: isDarkMode ? "white" : "black",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                placeholder="Enter first name"
                placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>

            {/* Last Name */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>Last Name</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  color: isDarkMode ? "white" : "black",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                placeholder="Enter last name"
                placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                value={lastName}
                onChangeText={setLastName}
              />
            </View>
            
            {/* Email */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>Email</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  color: isDarkMode ? "white" : "black",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                placeholder="Enter email"
                placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
            </View>

            {/* Phone Number */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>Phone Number</Text>
              <View style={styles.phoneInputRow}>
                {renderCountryPicker()}
                <TextInput
                  style={[styles.input, styles.phoneInput, { 
                    backgroundColor: isDarkMode ? "#333" : "white",
                    color: isDarkMode ? "white" : "black",
                    borderColor: isDarkMode ? "#555" : "#ddd"
                  }]}
                  placeholder="Enter phone number"
                  placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                  value={phoneNumber}
                  onChangeText={handlePhoneNumberChange}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
            
            {/* Company */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>Company</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  color: isDarkMode ? "white" : "black",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                placeholder="Enter company name"
                placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                value={company}
                onChangeText={setCompany}
              />
            </View>

            {/* Address Section */}
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={[styles.dropdownButton, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                onPress={() => setIsAddressExpanded(!isAddressExpanded)}
              >
                <Text style={{ color: isDarkMode ? "white" : "black", fontSize: 15 }}>
                  {isAddressExpanded ? "Address ▼" : "Address ▶"}
                </Text>
              </TouchableOpacity>
              
              {isAddressExpanded && (
                <>
                  {/* Address Line 1 */}
                  <TextInput
                    style={[styles.input, { marginBottom: 10, backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                    placeholder="Address line 1"
                    placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                    value={addressLine1}
                    onChangeText={setAddressLine1}
                  />
                  {/* Address Line 2 */}
                  <TextInput
                    style={[styles.input, { marginBottom: 10, backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                    placeholder="Address line 2"
                    placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                    value={addressLine2}
                    onChangeText={setAddressLine2}
                  />
                  {/* City, State, Country, Zipcode Row */}
                  <View style={styles.addressRow}>
                    <TextInput
                      style={[styles.input, styles.addressInput, { backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                      placeholder="City"
                      placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                      value={city}
                      onChangeText={setCity}
                    />
                    <TextInput
                      style={[styles.input, styles.addressInput, { backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                      placeholder="State"
                      placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                      value={state}
                      onChangeText={setState}
                    />
                    <TextInput
                      style={[styles.input, styles.addressInput, { backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                      placeholder="Country"
                      placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                      value={selectedCountry.name}
                      onChangeText={(value) => setSelectedCountry({ ...selectedCountry, name: value })}
                    />
                    <TextInput
                      style={[styles.input, styles.addressInput, { backgroundColor: isDarkMode ? "#333" : "white", color: isDarkMode ? "white" : "black", borderColor: isDarkMode ? "#555" : "#ddd"}] }
                      placeholder="Zipcode"
                      placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                      value={zipcode}
                      onChangeText={setZipcode}
                      keyboardType="numeric"
                    />
                  </View>
                </>
              )}
            </View>

            {/* Note */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: isDarkMode ? "#ccc" : "#555" }]}>Note</Text>
              <TextInput
                style={[styles.input, styles.textArea, { 
                  backgroundColor: isDarkMode ? "#333" : "white",
                  color: isDarkMode ? "white" : "black",
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                placeholder="Enter note here"
                placeholderTextColor={isDarkMode ? "#aaa" : "#999"}
                value={notes}
                onChangeText={setNote}
                multiline={true}
                numberOfLines={4}
              />
            </View>

            {/* Buttons */}
            <View style={{ marginTop: 20, marginBottom: 30 }}>
              {/* <TouchableOpacity
                style={[styles.button, { 
                  backgroundColor: isDarkMode ? "#444" : "#f2f2f2",
                  borderWidth: 1,
                  borderColor: isDarkMode ? "#555" : "#ddd"
                }]}
                onPress={handleClose}
              >
                <Text style={[styles.buttonText, { color: isDarkMode ? "white" : "#333" }]}>Save</Text>
              </TouchableOpacity> */}
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#1C74B6" }]}
                onPress={saveContact}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAwareScrollView>

        <Modal
          visible={showScanner}
          animationType="slide"
          onRequestClose={() => setShowScanner(false)}>
          <BusinessCardScanner onScanComplete={handleScanComplete} />
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: 20, // Reduced padding since we removed the fixed button container
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 15,
  },
  label: {
    fontSize: 14, // Smaller label size like the image
    marginBottom: 8, // Space between label and input
    fontWeight: '500', // Slightly bolder label
    padding: 5,
    borderRadius: 4,
  },
  input: {
    width: '100%',
    height: 45, // Slightly smaller height
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeButton: {
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
  },
  phoneInput: {
    flex: 1, // Take remaining space
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  addressInput: {
    width: '48%', // Adjust width for 2 inputs in a row
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    marginBottom: 10,
  },
  textArea: {
    height: 100, // Taller for multiline input
    textAlignVertical: 'top', // Align text to top
    paddingTop: 10, // Padding at the top
  },
  button: {
    width: '100%', // Match the width of the note field
    height: 45, // Standard button height
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10, // Add some margin between buttons
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
});

export default NewContact;
