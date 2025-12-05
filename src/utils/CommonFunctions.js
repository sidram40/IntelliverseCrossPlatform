import AsyncStorage from "@react-native-async-storage/async-storage";
import moment from "moment/moment";
import { Alert, Linking, Platform } from "react-native";
import { PERMISSIONS, request } from "react-native-permissions";
import Toast from "react-native-root-toast";
import { DateTime } from "luxon";
import { AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js';
import { SUPPORTED_COUNTRIES, DEFAULT_COUNTRY } from '../config/commonConfig';

export const getInitials = (name) => {
  return name
    .match(/(^\S\S?|\b\S)?/g)
    .join("")
    .match(/(^\S|\S$)?/g)
    .join("")
    .toUpperCase();
};

export const timeStampUTC = () => {
  let currenttimeUTC = new Date().toISOString();
  return Date.parse(currenttimeUTC);
};

export const mobileNumberFormatter = (param) => {
  if (!param) return '';
  // Remove any non-digit characters
  const cleaned = param.replace(/\D/g, '');
  // Handle different length numbers
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0,3)}) ${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 11) {
    return `+${cleaned.slice(0,1)} (${cleaned.slice(1,4)}) ${cleaned.slice(4,7)}-${cleaned.slice(7)}`;
  }
  return param;
};

export const validateEmail = (email) => {
  let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w\w+)+$/;

  if (reg.test(email) === false) {
    return false;
  }

  return true;
};

export function secondsToHMS(seconds) {
  seconds = Number(seconds);
  var h = Math.floor((seconds % (3600 * 24)) / 3600);
  var m = Math.floor((seconds % 3600) / 60);
  var s = Math.floor(seconds % 60);

  var hDisplay = h > 0 ? h : "00";
  var mDisplay = m > 0 ? m : "00";
  var sDisplay = s;

  return (
    String(hDisplay).padStart(2, "0") +
    ":" +
    String(mDisplay).padStart(2, "0") +
    ":" +
    String(sDisplay).padStart(2, "0")
  );
}

export const convertTime = (param) => {
  const formatedDate = `  ${moment().format("MMMM")} ${moment().format(
    "DD"
  )}  ${moment(param).format("LT")}`;
  return formatedDate;
};

export const validDialedNumber = (number) => {
  let RgexCode = /^(?:\+?1)(1|2|3|4|5|6|7|8|9)[0-9]{9,10}$/;
  let fetchPhoneNumber = number;
  fetchPhoneNumber = fetchPhoneNumber.replace(/[^0-9]/g, "").trim();
  fetchPhoneNumber = (fetchPhoneNumber * 1).toString();

  return fetchPhoneNumber.match(RgexCode) ? true : false;
};

export const validatePhoneNumber = (number) => {
  let RgexCode = /^(1|2|3|4|5|6|7|8|9)[0-9]{9,10}$/;
  let fetchPhoneNumber = number;
  fetchPhoneNumber = fetchPhoneNumber.replace(/[^0-9]/g, "").trim();
  fetchPhoneNumber = (fetchPhoneNumber * 1).toString();
  let getPhoneNumber = fetchPhoneNumber.match(RgexCode) ? true : false;
  console.log(
    "fetchPhoneNumber",
    fetchPhoneNumber,
    "getPhoneNumber",
    getPhoneNumber
  );
  return { phonrDialNumber: fetchPhoneNumber, status: getPhoneNumber };
};
export const saveBooleanValue = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.log(error);
  }
};
export const getBooleanValue = async (key) => {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value !== null) {
      return JSON.parse(value);
    }
    return false;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export function dateTimeToLocaleDate(date, time) {
  return moment(`${date}T${time}Z`);
}

export const audioPremission = async (param) => {
  const status = await checkPremissions();
  if (status === "granted") return true;
  else {
    if (status === "denied" || status === "blocked") {
      Alert.alert("", "Please give premission to access microphone", [
        {
          text: "Cancel",
          onPress: () => null,
          style: "cancel",
        },
        { text: "ok", onPress: () => Linking?.openSettings() },
      ]);
    }
  }
};

export const checkPremissions = async () => {
  if (Platform.OS === "ios") {
    const statuses = await request(PERMISSIONS.IOS.MICROPHONE);
    return statuses;
  } else {
    const status = await request(PERMISSIONS.ANDROID.RECORD_AUDIO);
    return status;
  }
};

export function Show_Toast(Message, backgroundColor = "black") {
  let toast = Toast.show(Message, {
    duration: Toast.durations.LONG,
    position: Toast.positions.BOTTOM,
    shadow: true,
    animation: true,
    hideOnPress: true,
    backgroundColor: backgroundColor,
    textColor: backgroundColor === "white" ? "black" : "white",
    delay: 0,
    onShow: () => {},
    onShown: () => {},
    onHide: () => {},
    onHidden: () => {},
  });
  setTimeout(function () {
    Toast.hide(toast);
  }, 3000);
}

export const getConvertedDateTime = (paramDate, timezone) => {
  if (!paramDate) return '';
  
  // Convert string date to Date object if needed
  let dateObj = paramDate;
  if (typeof paramDate === 'string') {
    dateObj = new Date(paramDate);
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      console.error("Invalid date format:", paramDate);
      return '';
    }
  }
  
  // Format time
  const hours = dateObj.getHours();
  const minutes = dateObj.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  const formattedMinutes = minutes.toString().padStart(2, '0');
  const timeString = `${formattedHours}:${formattedMinutes} ${ampm}`;
  
  const userLocalDate = DateTime.now().setZone(timezone);
  // Convert dateObj to Luxon DateTime in Chicago timezone
  const paramDateTime = DateTime.fromJSDate(dateObj).setZone(timezone);
  
  // Calculate difference in minutes between now and paramDate
  const diffMinutes = Math.abs(userLocalDate.diff(paramDateTime, 'minutes').minutes);
  
  // Calculate difference in hours between now and paramDate
  const diffHours = Math.abs(userLocalDate.diff(paramDateTime, 'hours').hours);
  
  // Show "just now" for messages less than 1 minute old
  if (diffMinutes < 1) {
    return "Just now";
  }
  
  // Show "X minutes ago" for messages less than 60 minutes old
  if (diffMinutes < 60) {
    return `${Math.floor(diffMinutes)} minutes ago`;
  }
  
  if (diffHours < 24) {
    return `Today ${timeString}`;
  } else if (diffHours < 48) {
    return `Yesterday ${timeString}`;
  }
  
  // Rest of the logic for older dates
  const diffDays = Math.ceil(diffHours / 24);
  
  if (diffDays <= 7) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${days[dateObj.getDay()]} ${timeString}`;
  }
  return `${dateObj.toLocaleDateString()} ${timeString}`;
};

/**
 * Formats a phone number as the user types, based on country code.
 * @param {string} phoneNumber - The raw phone number (digits only).
 * @param {string} countryIso - The ISO country code (e.g., 'IN', 'US').
 * @returns {string} - The formatted phone number.
 */
export function formatPhoneNumber(phoneNumber) {
  if (!phoneNumber) return '';
  
  try {
    // First try to parse the number as is
    let phoneNumberObj = parsePhoneNumberFromString(phoneNumber);
    
    // If that fails, try adding a plus sign
    if (!phoneNumberObj && !phoneNumber.startsWith('+')) {
      phoneNumberObj = parsePhoneNumberFromString('+' + phoneNumber);
    }
    
    // If we still can't parse it, try common country codes
    if (!phoneNumberObj) {
      // Try with Indian country code (91)
      if (phoneNumber.startsWith('91')) {
        phoneNumberObj = parsePhoneNumberFromString('+91' + phoneNumber.substring(2));
      }
      // Try with US country code (1)
      else if (phoneNumber.startsWith('1')) {
        phoneNumberObj = parsePhoneNumberFromString('+1' + phoneNumber.substring(1));
      }
    }

    if (phoneNumberObj) {
      // Get the country code and format the number
      const countryCode = phoneNumberObj.country;
      const formatter = new AsYouType(countryCode);
      
      // Format the national number
      const formattedNumber = formatter.input(phoneNumberObj.nationalNumber);
      
      // Return the formatted number with country code
      return '+' + phoneNumberObj.countryCallingCode + ' ' + formattedNumber;
    }

    // If all parsing attempts fail, return the original number
    return phoneNumber;
  } catch (error) {
    console.log('Error formatting phone number:', error);
    return phoneNumber;
  }
}

/**
 * Parses a phone number and returns details similar to intl-tel-input.
 * @param {string} phoneNumber - The phone number to parse.
 * @param {string} [defaultCountry] - The default country ISO (e.g., 'IN', 'US').
 * @returns {object|null} - { e164, national, countryIso, dialCode, isValid }
 */
export function parsePhoneNumberDetails(phoneNumber, defaultCountry = 'US') {
  if (!phoneNumber) return null;
  try {
    const cleanNumber = phoneNumber.startsWith('+') ? phoneNumber.substring(1) : phoneNumber;
    const phoneObj = parsePhoneNumberFromString(cleanNumber, defaultCountry);
    if (!phoneObj) return null;
    return {
      e164: phoneObj.number, // E.164 format
      national: phoneObj.formatNational(), // National format
      countryIso: phoneObj.country, // ISO2 (e.g., 'IN')
      dialCode: phoneObj.countryCallingCode, // e.g., '91'
      isValid: phoneObj.isValid(),
    };
  } catch (e) {
    return null;
  }
}

/**
 * Parses a phone number, finds the country, and returns formatted number and country object.
 * @param {string} phoneNumber - The phone number to parse.
 * @param {string} defaultCountry - The default country ISO (e.g., 'US').
 * @returns {{ formatted: string, country: object|null }}
 */
export function parseAndFormatPhoneNumber(phoneNumber, defaultCountry = DEFAULT_COUNTRY) {
  if (!phoneNumber) return { formatted: '', country: null };
  try {
    const phoneObj = parsePhoneNumberFromString(phoneNumber, defaultCountry);
    if (phoneObj) {
      // Only allow supported countries
      if (SUPPORTED_COUNTRIES.includes(phoneObj.country)) {
        return {
          formatted: phoneObj.nationalNumber,
          country: {
            callingCode: [phoneObj.countryCallingCode],
            cca2: phoneObj.country,
            flag: `flag-${phoneObj.country.toLowerCase()}`,
            name: phoneObj.country || 'United States',
          }
        };
      } else {
        // If not supported, fallback to default country
        return {
          formatted: phoneObj.nationalNumber,
          country: {
            callingCode: ['1'],
            cca2: DEFAULT_COUNTRY,
            flag: `flag-${DEFAULT_COUNTRY.toLowerCase()}`,
            name: 'United States',
          }
        };
      }
    }
    return { formatted: phoneNumber, country: null };
  } catch (e) {
    return { formatted: phoneNumber, country: null };
  }
}

/**
 * Validates status form fields including name, email, SMS number, and transfer number
 * @param {Object} formData - The form data object containing all fields
 * @param {Object} options - Validation options
 * @param {boolean} options.validateEmail - Whether to validate email
 * @param {boolean} options.validateSms - Whether to validate SMS number
 * @param {boolean} options.validateTransfer - Whether to validate transfer number
 * @returns {Object} - Object containing validation status and error messages
 */
export const validateStatusForm = (formData, options = {}) => {
  const {
    validateEmail = true,
    validateSms = true,
    validateTransfer = true
  } = options;

  const phoneValidationReEx = "^[+0-9][0-9]{6,17}$";
  const emailValidationReEx = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
  let isValid = true;
  const errors = [];

  // Validate statusName
  if (!formData.statusName || formData.statusName.trim() === '') {
    isValid = false;
    Alert.alert("Error!", "Status Name cannot be empty", [{ text: "Ok" }], {
      cancelable: false
    });
  }

  // Validate email if email toggle is on and validation is required
  if (validateEmail && formData.emailToggle) {
    if (!formData.email || formData.email.trim() === '') {
      isValid = false;      
      Alert.alert("Error!", "Please enter valid email addresses.", [{ text: "Ok" }], {
        cancelable: false
      });
    } else {
      const emailArray = formData.email.split(',').map(email => email.trim());
      const invalidEmails = emailArray.filter(email => email === '' || !new RegExp(emailValidationReEx).test(email));

      if (invalidEmails.length > 0) {
        isValid = false;
        Alert.alert("Error!", `Please enter valid email addresses. Invalid: ${invalidEmails.join(', ')}`, [{ text: "Ok" }], {
          cancelable: false
        });
      }
    }
  }

  // Validate SMS number if SMS toggle is on and validation is required
  if (validateSms && formData.smsToggle) {
    // Sanitize the phone number: remove all non-digit characters and leading zeros
    const cleanSmsNumber = (formData.smsNumber || "")
      .replace(/[^0-9]/g, "") // Remove all non-digit characters
      .replace(/^0+/, "");    // Remove leading zeros
    if (!cleanSmsNumber || cleanSmsNumber.trim() === '') {
      isValid = false;
      Alert.alert("Error!", "SMS Number must be a valid 10-digit number", [{ text: "Ok" }], {
        cancelable: false
      });
    } else {
      const phoneValidationPattern = new RegExp(phoneValidationReEx);
      if (!phoneValidationPattern.test(cleanSmsNumber)) {
        isValid = false;
        Alert.alert("Error!", "SMS Number must be a valid phone number", [{ text: "Ok" }], {
          cancelable: false
        });
      }
    }
  }

  // Validate transfer number if transfer toggle is on and validation is required
  if (validateTransfer && formData.transferToggle) {
    // Sanitize the phone number: remove spaces and leading zeros
    const cleanTransferNumber = (formData.transferNumber || "")
      .replace(/[^0-9]/g, "") // Remove all non-digit characters
      .replace(/^0+/, "");    // Remove leading zeros
    if (!cleanTransferNumber || cleanTransferNumber.trim() === '') {
      isValid = false;
      Alert.alert("Error!", "Transfer Number must be a valid 10-digit number", [{ text: "Ok" }], {
        cancelable: false
      });   
    } else {
      const phoneValidationPattern = new RegExp(phoneValidationReEx);
      if (!phoneValidationPattern.test(cleanTransferNumber)) {
        isValid = false;
        Alert.alert("Error!", "Transfer Number must be a valid 10-digit number", [{ text: "Ok" }], {
          cancelable: false
        });
      }
    }
  }

  return {
    isValid,
    errors
  };
};

export function getNationalNumber(rawNumber, countryObj) {
  if (!rawNumber) return { national: '', country: countryObj.cca2, countryCallingCode: countryObj.callingCode[0] };
  let cleanNumber = (rawNumber + '').replace(/[^0-9+]/g, '');
  if (!cleanNumber.startsWith('+')) {
    cleanNumber = '+' + cleanNumber;
  }
  const phoneObj = parsePhoneNumberFromString(cleanNumber);
  if (phoneObj) {
    return {
      national: phoneObj.nationalNumber,
      country: phoneObj.country,
      countryCallingCode: phoneObj.countryCallingCode,
    };
  }
  return { national: cleanNumber.replace(/^\+/, ''), country: countryObj.cca2, countryCallingCode: countryObj.callingCode[0] };
}

/**
 * Validates contact information including first name, last name, phone number, and email
 * @param {Object} contactData - The contact data object containing all fields
 * @returns {Object} - Object containing validation status and error messages
 */
export const validateContact = (contactData) => {
  const phoneValidationReEx = "^[+0-9][0-9]{6,17}$";
  const emailValidationReEx = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
  let isValid = true;
  const errors = [];

    // Phone number validation (only if present)
    if (contactData.phoneNumber && contactData.phoneNumber.trim() !== '') {
      const phoneValidationPattern = new RegExp(phoneValidationReEx);
      if (!phoneValidationPattern.test(contactData.phoneNumber.trim())) {
        isValid = false;
        Alert.alert("Error!", "Phone Number must be a valid 10-digit number", [{ text: "Ok" }], {
          cancelable: false
        });
      }
    }
   // Last name validation
   if (!contactData.lastName || contactData.lastName.trim() === '') {
    isValid = false;
    Alert.alert("Error!", "Last name is required", [{ text: "Ok" }], {
      cancelable: false
    });
  }
  // First name validation
  if (!contactData.firstName || contactData.firstName.trim() === '') {
    isValid = false;
    Alert.alert("Error!", "First name is required", [{ text: "Ok" }], {
      cancelable: false
    });
  }

  // Email validation (only if present)
  if (contactData.email && contactData.email.trim() !== '') {
    const emailArray = contactData.email.split(',').map(email => email.trim());
    const invalidEmails = emailArray.filter(email => email === '' || !new RegExp(emailValidationReEx).test(email));
    if (invalidEmails.length > 0) {
      isValid = false;
      Alert.alert("Error!", `Please enter valid email addresses. Invalid: ${invalidEmails.join(', ')}`, [{ text: "Ok" }], {
        cancelable: false
      });
    }
  }

  return {
    isValid,
    errors
  };
};
