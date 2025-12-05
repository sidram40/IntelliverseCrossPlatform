import { API_AUTHENTICATION,apiBaseUrl } from '../config/commonConfig';
import axios from 'axios';
import { Store } from '../redux/store';

  
  const baseUrl = "https://appapi.intelliverse.com/api/";
  const baseUrlForCall = "http://appapi.intelliverse.com/api/";
  const capanicusLoginApiUrl = "https://appapi.intelliverse.com/api/GAS/auth/login";
  const contactAddApiUrl = baseUrl + "contact/add";
  const callHistoryApiUrl = baseUrl + "GAS/calls/history";
  const SmsEnableUrl = baseUrl + "GAS/customer/sms-enable";
  const forgetPasswordApi = baseUrl + "GAS/auth/forgot-password";
  const pushNotification = baseUrl + "GAS/notification/update";
  const singleDetail = baseUrl + "GAS/status/get-single-detail";
  const getStatus = baseUrl + "GAS/notification/get-status";
  const sipCallregister = "https://appapi.intelliverse.com/api/user/credentials"; //baseUrl + "user/credentials";
  const newNotes = baseUrl + "GAS/notification/new-notes";
  const logoutApiUrl = baseUrl + "GAS/user/logout";
  const notificationReadUrl = baseUrl + "GAS/notification/update-call-note-read";
  
const appLoginApiUrl = apiBaseUrl + "api/GAS?action=customerlogin";
const HomeListApiUrl = apiBaseUrl + "api/GAS?action=CustomerSearchNotes";
const StatusListApiUrl = apiBaseUrl + "api/GAS?action=GetStatus";
const AddUpdateStatusUrl = apiBaseUrl + "api/GAS?action=AddUpdateStatus";
const deleteStatusUrl = apiBaseUrl + "api/GAS?action=DeleteStatusById";
const ProfileApiUrl = apiBaseUrl + "api/GAS?action=GetCustomerProfileInfo";
const GetAIVRLookUpApiUrl = apiBaseUrl + "api/GAS?action=GetAivrLookups";
const UpdateProfile = apiBaseUrl + "api/GAS?action=UpdateCustomerProfileInfo";
const GetChatsUrl = apiBaseUrl + "api/GAS?action=GetChats";
const GetChatMessagesUrl = apiBaseUrl + "api/GAS?action=GetChatMessages";
const GetContactApiUrl = apiBaseUrl + "api/GAS?action=GetContacts";
const GetNoteListApiUrl = apiBaseUrl + "api/GAS?action=GetNotes";
const SendSmsApiUrl = apiBaseUrl + "api/GAS?action=SendSms"; 
const MessageUsUrl = apiBaseUrl + "api/GAS?action=createSupportNote";
const GetContactinfoApiUrl = apiBaseUrl + "api/GAS?action=GetContactDetails";
const GetFeaturesApiUrl = apiBaseUrl + "api/GAS?action=getProductFeatures";
const notificationUnreadCountUrl = apiBaseUrl + "api/GAS?action=updateActivityStatus";
const SaveContactApiUrl = apiBaseUrl + "api/GAS?action=addUpdateContact";
export { appLoginApiUrl };
export const forgetPassword = async (UserName) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(forgetPasswordApi, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          UserName,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const loginApi = async (UserName, Password, DeviceType, DeviceToken) => {
    const response = await fetch(appLoginApiUrl, {
        method: "POST",
            headers: {
                  Accept: "application/json",
                        "Content-Type": "application/json",
                            },
                                body: JSON.stringify({
                                      ApiAuthentication: API_AUTHENTICATION,
                                            details: {
                                                    userName: UserName,
                                                            password: Password,
                                                                    ipAddress: ""
                                                                          }
                                                                              }),
                                                                                })
                                                                                  const result = await response.json();
                                                                                    return result;
                                                                                    };


export const capanicusloginApi = async (UserName, Password, DeviceType, DeviceToken) => {
  console.log('inside capanicusloginApi api', UserName, Password, DeviceType, DeviceToken)
 const response = await fetch(capanicusLoginApiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      UserName: UserName,
      Password: Password,
      DeviceType: DeviceType,
      DeviceToken: ""
    }),
  })
  const result = await response.json();
  return result;
};

  export const getProductFeatures = async (subscriberProductId) => {
    console.log("getProductFeatures subscriberProductId", subscriberProductId);

    const requestBody = {
      ApiAuthentication: API_AUTHENTICATION,
      details: {
        "subscriberProductId": String(subscriberProductId),
        "featureCategory": "FEATURE"
      }
    };

    console.log("getProductFeatures request payload", requestBody);

    const response = await fetch(GetFeaturesApiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const result = await response.json();
    console.log("getProductFeatures result", result);
    return result;
  };

 
 
 export const GetContactinfoApi = async (contactId) => {
   const response = await fetch(GetContactinfoApiUrl, {
     method: "POST",
     headers: {
       Accept: "application/json",
       "Content-Type": "application/json",
     },
     body: JSON.stringify({
       ApiAuthentication: API_AUTHENTICATION,
       details: {
         "contactId": String(contactId),
       }
     }),
   })
   const result = await response.json();
   return result;
 };


export const HomeListSearch = async (subscriberProductId, SearchBy, SearchType, PageNumber) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(HomeListApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": { 
            "subscriberProductId": subscriberProductId,
            "fromDate": "",
            "toDate": "",
            "startNumber": String(PageNumber), // Convert to string
            "batchSize": "20",
            "searchString": SearchBy,
            "sortOption": "",
            "orderOption": ""
          }
        }),
      });
      const jsonResponse = await response.json();
     // console.log("jsonResponse in searchString: ",jsonResponse);
      resolve(jsonResponse);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const MessageUsApi = async (mailBody, subscriberId, subscriberProductId) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(MessageUsUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({          
          ApiAuthentication: API_AUTHENTICATION,
          "details": { 
            "subscriberId": subscriberId,
            "subscriberProductId": subscriberProductId,
            "note": mailBody
            }
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const GetContactApi = async (subscriberProductId) => {
  try {
    const response = await fetch(GetContactApiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ 
        ApiAuthentication: API_AUTHENTICATION,
        "details": {
          "subscriberProductId": subscriberProductId,  
        }
      }),
    });
      const json = await response.json();
    return json;    
  } catch (error) {
    console.log("error=>", error);
    return {
      errorCode: '1',
      errorMessage: 'Failed to fetch contacts'
    };
  }
};


export const GetNotesApi = async (contactId) => {
  const payload = {
    ApiAuthentication: API_AUTHENTICATION,
    details: {
      contactId: String(contactId)
    }
  };
  console.log("GetNotesApi request payload:", payload);
  
  try {
    const response = await fetch(GetNoteListApiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
        
    const json = await response.json();
    console.log("GetNotesApi json", json);
    return json;    
  } catch (error) {
    console.log("error=>", error);
  }
};



export const FetchMessagesAPI = async (chatId) => {
  try {
    const response = await fetch(GetChatMessagesUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
     // body: JSON.stringify(data),
      body: JSON.stringify({
        ApiAuthentication: API_AUTHENTICATION,
        "details": {
          "chatId": chatId
        }
      }),
    });
    const json = await response.json();
    console.log("FetchMessagesAPI response ",json);
    return json;
  } catch (error) {
    console.log("error=>", error);
  }
};

export const EnableSmsApi = async (CustomerId) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(SmsEnableUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          CustomerId: CustomerId,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const GetChats = async (requestBody) => {
  console.log("inside GetChats: ",requestBody);
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(GetChatsUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            "serviceNumber": requestBody.serviceNumber,
            "sender":requestBody.phoneNumber
          }
        }),
      });
      const json = await response.json();
      console.log("GetChats response: ",json);
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};


export const ProfileApi = async (subscriberProductId) => {
  console.log("inside ProfileApi: ",subscriberProductId);
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(ProfileApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            "subscriberProductId": subscriberProductId
          }
        }),
      });
      const json = await response.json();
      console.log("ProfileApi response: ",json);
      resolve(json);
    } catch (error) { 
      reject(error);
    }
  });
  return promise;
};


export const AivrLookUpApi = async (subscriberProductId) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(GetAIVRLookUpApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            
          }
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const MessageApi = async (subscriberProductId, localPayloadTime, searchType, startNumber, extra) => {
  const dateRange = getDateRange(localPayloadTime);
 const promise = new Promise(async (resolve, reject) => {
     try {
      const response = await fetch(HomeListApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            "subscriberProductId": subscriberProductId,
            "fromDate": dateRange.startDate,
            "toDate": dateRange.endDate,
            "startNumber": String(startNumber), // Convert to string,
            "batchSize": "30",
            "searchString": "",
            "sortOption": "",
            "orderOption": ""
          }
        }),
      });
      const json = await response.json();
      //console.log("MessageApi>>>> response.result", json);
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const statusListApi = async (subscriberProductId) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(StatusListApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            "subscriberProductId": subscriberProductId
          }
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const DeleteStatus = async (statusId) => {
  try {
    const response = await fetch(deleteStatusUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ApiAuthentication: API_AUTHENTICATION,
        "details": {
          "statusId": statusId
        }
      }),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.log(error);
  }
};

export const _insert_update_Status = async (param) => {

  try {
    const response = await fetch(AddUpdateStatusUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ApiAuthentication: API_AUTHENTICATION,
        "details": {
          "callTransferNumber": param.CallTransferNumber,
          "createdBy": "",
          "subscriberProductId": param.CustomerId,
          "email": param.Email,
          "statusId": param.Id,
          "isActive": param.IsActive,
          "isCallOn": param.IsCallOn,
          "isEmailOn": param.IsEmailOn,
          "isSMSOn": param.IsSMSOn,
          "smsNumber": param.SMSNumber,
          "statusName": param.StatusName
        }
      }),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.log("update api error----", error);
  }
};

export const listChatAdd = async (
  customerId,
  url,
  data = { PageNumber: 1 },
  method = "POST"
) => {
  const apiUrl = baseUrl + url;
  let headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  const body = { RecordCount: 30, customerId, ...data };
  let _additional = {
    method,
    headers,
    body: JSON.stringify(body),
  };
  try {
    const response = await fetch(apiUrl, _additional);
    console.log(response, "respone278");
    const data = await response.json();
    console.log(data, "279====>");
    return data;
  } catch (error) {
    console.log("error==>", error);
  }
};

export const sendMsg = async (object) => {
 console.log("sendMsg : ", object);
 const userDetails = Store.getState()?.userDetails || {};
 console.log("userDetails?.serviceNumber", userDetails?.serviceNumber);
 
  const requestBody = {
    ApiAuthentication: API_AUTHENTICATION,
    details: {
      from: object.from,
      to: object.to,
      body: object.text,
    },
  };
  
  console.log("requestBody: ", requestBody);
  const config = {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  };

  try {
    const response = await axios.post(SendSmsApiUrl, requestBody, config).then((data) => {
     // console.log("send message response: ", response);
      console.log(response, "296=====>");
      return data.status;
    });

    return response;
  } catch (err) {
    console.log("🚀 ~ file: API.js:237 ~ sendMsg ~ err", err);
  }
};

export const _onCallDisconnect = async (param) => {
  console.log("_onCallDisconnect --------> param", param);
  const callcut = baseUrlForCall + "GAS/calls/create-call-log";
  const response = await fetch(callcut, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(param),
  });
};

export const contactAddApi = async (token, firstname, lastname, phone) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(contactAddApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstname: firstname,
          lastname: lastname,
          phone: phone,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const callHistoryApi = async (customerId) => {
  try {
    const response = await fetch(callHistoryApiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ customerId }),
    });
    const json = await response.json();
    return json;
  } catch (error) {
    console.log("error=>", error);
  }
};

export const UpdateProfileApi = async (data) => {
  console.log("calling UpdateProfileApi and data is >>>>>>>> ",data);
  try {
    const response = await fetch(UpdateProfile, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
     // body: JSON.stringify(data),
      body: JSON.stringify({
        ApiAuthentication: API_AUTHENTICATION,
        "details": data,      
      }),
    });
    const json = await response.json();
    console.log("UpdateProfileApi response ",json);
    return json;
  } catch (error) {
    console.log("error=>", error);
  }
};

export const saveContactApi = async (data) => {
 try {
    const response = await fetch(SaveContactApiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ApiAuthentication: API_AUTHENTICATION,
        "details": data,      
      }),
    });
    const json = await response.json();
    console.log("saveContactApi response ",json);
    return json;
  } catch (error) {
    console.log("error=>", error);
  }
};

export const pushNotificationUpdate = async (my) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(pushNotification, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Id: my.id,
          Value: my.value,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const getPushNoificationStatus = async (my) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(getStatus, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Id: my.id,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const getSingleStatusDetail = async (id) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(singleDetail, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Id: id,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const getSipCallregister = async (id) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(sipCallregister, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: id,
        }),
      });
      const json = await response.json();

      // console.log("sip_credentials", json);
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

/*export const getSipCallregister = async (subscriberProductId) => {
  console.log("getSipCallregister -----------", subscriberProductId);
  const promise = new Promise(async (resolve, reject) => {
    try {
    /*
      const response = await fetch(sipCallregister, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ApiAuthentication: API_AUTHENTICATION,
          "details": {
            "subscriberProductId": subscriberProductId,
            "customerId": id
          }
      }),
      });
      
     // const json = await response.json();
     
     const json = {
        success: true,
        data: {
          wss_url: "ws://10.75.250.112:5090",
          password: "1234",
          userName: "",
          contactHost: "10.75.250.112:5090"
        }
      };

      // console.log("sip_credentials", json);
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
}; */

export const getNewNotes = async (mydata) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(newNotes, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mydata,
        }),
      });
      const json = await response.json();
      resolve(json);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const LogoutApi = async (subscriberProductId, DeviceType, token, deviceToken) => {
  console.log("Calling LogoutApi and logoutApiUrl is ",logoutApiUrl,"subscriberProductId:",subscriberProductId);
  const response = await fetch(logoutApiUrl, {
   /* method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      "ApiAuthentication": {
        "cust_id": "108",
        "cust_name": "GAS",
        "cust_pass": "intelliGAS01"
      },
      "details": {
        "subscriberProductId":subscriberProductId,
        "DeviceType": DeviceType,
        "DeviceToken": token
      }
    }), */
  }); 
   response ={ 
    "success": true,
    "message": "Success"
  }
 /* const result = response.json();
  console.log("Logout response result, ",result); */
  const result = await response.json(); // ✅ Need to await the JSON response
  console.log("Logout response result: ", result);
  return result;
};

export const NotificationUnreadApi = async (subscriberId,activityId) => {
  const response = await fetch(notificationUnreadCountUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ApiAuthentication: API_AUTHENTICATION,
      "details": {
        "activityId": "29108443752864CAE060140A6F023DA3",
        "subscriberId": subscriberId
      }
    }),
  });
  const result = await response.json();
  console.log("NotificationUnreadApi result", result);
  return result;
};

export const NotificationReadApi = async (CustomerId) => {
  const response = await fetch(notificationReadUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Id: CustomerId,
    }),
  });
  const result = await response.json();
  return result;
};

  function getDateRange(key) {
    const today = new Date();
    let startDate, endDate;

    switch (key) {
        case "today":
            startDate = new Date(today);
            endDate = new Date(today);
            break;

        case "yesterday":
            startDate = new Date(today);
            startDate.setDate(today.getDate() - 1);
            endDate = new Date(startDate);
            break;

        case "last_week":
            startDate = new Date(today);
            startDate.setDate(today.getDate() - 6);
            endDate = new Date(today);
            break;

        case "this_month":
            startDate = new Date(today.getFullYear(), today.getMonth(), 1);
            endDate = new Date(today);
            break;

        case "last_month":
            startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            endDate = new Date(today.getFullYear(), today.getMonth(), 0);
            break;

        case "all_time":
            startDate = new Date(2000, 0, 1); // Assuming 'all time' starts from UNIX epoch
            endDate = new Date(today);
            break;
        case "test":
            startDate = new Date(2000, 0, 1); // Assuming 'all time' starts from UNIX epoch
            endDate = new Date(today);
            break;
        default:
            throw new Error("Invalid key");
    }

    return {
        startDate: formatDate(startDate),
        endDate: formatDate(endDate)
    };
  }

  // Helper function to format date as MM/DD/YYYY
  function formatDate(date) {
    const mm = String(date.getMonth() + 1).padStart(2, "0"); // Month is zero-based
    const dd = String(date.getDate()).padStart(2, "0");
    const yyyy = date.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }
