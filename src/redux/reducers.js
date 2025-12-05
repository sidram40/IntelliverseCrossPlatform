import {
  USERDETAILS,
  SETSTATUSLIST,
  SETHOMEDETAILSLIST,
  INDIVIDUALIST,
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
  FEATURES,
  IS_SMS_ENABLED, 
  IS_PHONE_ENABLED,
  SUPPORTED_COUNTRIES,
  DEFAULT_COUNTRY,
  ALL_COUNTRIES,
  CUSTOMER_ID,
} from "./actionTypes";
const STORE_NAME = "CTSRedux";

const initialState = {
  loginDetails: {},
  userDetails: {},
  customerId: "",
  SMS_STATUS: "",
  features: {},
  isSmsEnabled: "",
  supportedCountries: [],
  defaultCountry: "",
  allCountries: [],
  voiceMailList: [],
  setHomeDetailsList: [],
  callHistoryList: [],
  messageList: [],
  groupChatList: [],
  setStatus: [],
  setindividuallist: [],
  setProfile: [], 
  saveprofilelist: [],
  updStatus: "",
  sipData: {},
  toggle: false,
  deviceToken: "",
  isResponse: "",
  message: "Today",
  current: "today",
  objectData: [],
  messageDetails: {},
  isFloatingBtn: true,
  eventsDetails: { key: "today", label: "Today" },
  notificationCount: undefined,
  notificationList: {},
  contactsList: [],
  home: {
    label: "Today",
    key: "test",
    page: 1,
    loader: "true",
    startNumber: 1,
  },
};
const root_reducer = (state = initialState, action) => {
  switch (action.type) {
    case USERDETAILS:
      return {
        ...state,
        userDetails: action.data,
      };
    case CUSTOMER_ID:
      return {
        ...state,
        customerId: action.data,
      };
    case IS_SMS_ENABLED:
      return {
        ...state,
        isSmsEnabled: action.data,
      };
    case IS_PHONE_ENABLED:
      return {
        ...state,
        isPhoneEnabled: action.data,
      };
    case SMS_STATUS:
      return {
        ...state,
        smsStatusData: action.data,
      };
    case FEATURES:
      return {
        ...state,
        features: action.data,
      };
    case LOGINDETAILS:
      return {
        ...state,
        loginDetails: action.data,
      };
    case SETSTATUSLIST:
      return {
        ...state,
        setStatus: action.data,
      };
    case PROFILELIST:
      return {
        ...state,
        setProfile: action.data,
      };
    case SETHOMEDETAILSLIST:
      return {
        ...state,
        setHomeDetailsList: action.data,
      };
    case INDIVIDUALIST:
      return {
        ...state,
        setindividuallist: action.data,
      };

    case CALLHISTORYLIST:
      return {
        ...state,
        callHistoryList: action.data,
      };

    case MESSAGELIST:
      return {
        ...state,
        messageList: action.data,
      };

    case GROUPCHATLIST:
      return {
        ...state,
        groupChatList: action.data,
      };
    case SAVEPROFILELIST:
      return {
        ...state,
        saveprofilelist: action.data,
      };
    case UPDSTATUS:
      return {
        ...state,
        updStatus: action.data,
      };
    case GETSIP:
      return {
        ...state,
        sipData: action.data,
      };
    case GETTOGGLE:
      return {
        ...state,
        toggle: action.data,
      };
    case DEVICETOKEN:
      return {
        ...state,
        deviceToken: action.data,
      };
    case RESPONSE:
      return {
        ...state,
        isResponse: action.data,
      };

      case HOME_INFO:
        return {
          ...state,
          home: {
            ...state.home, 
            label: action.data.label ?? state.home.label,
            key: action.data.key ?? state.home.key,
            page: action.data.page ?? state.home.page,
            loader: action.data.loader ?? state.home.loader,
            startNumber: action.data.startNumber ?? state.home.startNumber, 
          },
        };
      
    case MESSAGEDATA:
      return {
        ...state,
        objectData: action.data,
      };
    case ISFLOATINGBTN:
      return {
        ...state,
        isFloatingBtn: action.data,
      };
    case NOTIFICATIONCOUNT:
      return {
        ...state,
        notificationCount: action.data,
      };
    case NOTIFICATIONLIST:
      return {
        ...state,
        notificationList: action.data,
      };
    case CONTACTLIST:
      return {
        ...state,
        contactsList: action.data,
      };
    case LOGOUT:
      return {
        ...initialState,
      };
    case SUPPORTED_COUNTRIES:
      return {
        ...state,
        supportedCountries: action.data,
      };
    case DEFAULT_COUNTRY:
      return {
        ...state,
        defaultCountry: action.data,
      };
    case ALL_COUNTRIES:
      return {
        ...state,
        allCountries: action.data,
      };
    default:
      return state;
  }
};
export default root_reducer;
