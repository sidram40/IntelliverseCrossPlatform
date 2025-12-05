import {
  USERDETAILS,
  SETSTATUSLIST,
  SETHOMEDETAILSLIST,
  SETINDIVIDUALIST,
  CALLHISTORYLIST,
  MESSAGELIST,
  GROUPCHATLIST,
  PROFILELIST,
  SAVEPROFILELIST,
  LOGINDETAILS,
  UPDSTATUS,
  GETSIP,
  GETTOGGLE,
  DEVICETOKEN,
  RESPONSE,
  MESSAGEDATA,
  ISFLOATINGBTN,
  NOTIFICATIONCOUNT,
  NOTIFICATIONLIST,
  CONTACTLIST,
  HOME_INFO,
  LOGOUT,
  SMS_STATUS,
  AIVRLOOKUPS,
  FEATURES,
  IS_SMS_ENABLED,
  IS_PHONE_ENABLED,
  SUPPORTED_COUNTRIES,
  DEFAULT_COUNTRY,
  ALL_COUNTRIES,
  CUSTOMER_ID,
} from "./actionTypes";

export function setAivrLookups(data) {
  return {
    type: AIVRLOOKUPS,
    data: data,
  };
}
export function setIsSmsEnabled(data) {
  return {
    type: IS_SMS_ENABLED,
    data: data,
  };
}
export function setIsPhoneEnabled(data) {
  return {
    type: IS_PHONE_ENABLED,
    data: data,
  };
}
export function setUserDetails(data) {
  return {
    type: USERDETAILS,
    data: data,
  };
}

export function setSmsStatusData(data) {
  return {
    type: SMS_STATUS,
    data: data,
  };
}
export function setFeatures(data) {
  return {
    type: FEATURES,
    data: data,
  };
}
export function setStatusList(data) {
  return {
    type: SETSTATUSLIST,
    data: data,
  };
}
export function setHomeDetailsList(data) {
  return {
    type: SETHOMEDETAILSLIST,
    data: data,
  };
}

export function setIndiviualList(data) {
  return {
    type: SETINDIVIDUALIST,
    data: data,
  };
}

export function setCallHistoryList(data) {
  return {
    type: CALLHISTORYLIST,
    data: data,
  };
}

export function setMessageList(data) {
  return {
    type: MESSAGELIST,
    data: data,
  };
}

export function setGroupChatList(data) {
  return {
    type: GROUPCHATLIST,
    data: data,
  };
}
export function setProfileList(data) {
  return {
    type: PROFILELIST,
    data: data,
  };
}
export function saveProfileList(data) {
  return {
    type: SAVEPROFILELIST,
    data: data,
  };
}
export function setLoginDeatils(data) {
  return {
    type: LOGINDETAILS,
    data: data,
  };
}
export function setUpdStatus(data) {
  return {
    type: UPDSTATUS,
    data: data,
  };
}

export function setSipData(data) {
  return {
    type: GETSIP,
    data: data,
  };
}

export function setToggle(data) {
  return {
    type: GETTOGGLE,
    data: data,
  };
}

export function setToken(data) {

  return {
    type: DEVICETOKEN,
    data: data,
  };
}

export function setResponse(data) {
  return {
    type: RESPONSE,
    data: data,
  };
}
export function setHomeInfo(data) 
{
  return {
    type: HOME_INFO,
    data,
  };
} 
export function setObjectData(data) {
  return {
    type: MESSAGEDATA,
    data: data,
  };
}

export function setFloatingBtn(data) {
  return {
    type: ISFLOATINGBTN,
    data: data,
  };
}

export function setNotificationCount(data) {
  return {
    type: NOTIFICATIONCOUNT,
    data: data,
  };
}

export function setNotificationList(data) {
  return {
    type: NOTIFICATIONLIST,
    data: data,
  };
}
export function setSaveContactList(data) {
  return {
    type: CONTACTLIST,
    data: data,
  };
}

export function setLogout(data) {
  return {
    type: LOGOUT,
    data: data,
  };
}

export const logout = () => {
  return (dispatch) => {
    dispatch(setIsSmsEnabled(null));
    // Clear other necessary states
  };
};

export function setSupportedCountries(data) {
  return {
    type: SUPPORTED_COUNTRIES,
    data: data,
  };
}

export function setDefaultCountry(data) {
  return {
    type: DEFAULT_COUNTRY,
    data: data,
  };
}

export function setAllCountries(data) {
  return {
    type: ALL_COUNTRIES,
    data: data,
  };
}

export function setCustomerId(data) {
  return {
    type: CUSTOMER_ID,
    data: data,
  };
}
