import React, { useEffect, useState, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useColorScheme,
  Linking,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AppStyles from "../../../styles/AppStyles";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import NetInfo from "@react-native-community/netinfo";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useDispatch, useSelector } from "react-redux";
import {
  setResponse,
} from "../../../redux/actions";
import CommonHeader from "../../CommonHeader/CommonHeader";
import { GetNotesApi,GetContactinfoApi,NotificationUnreadApi } from "../../../utils/API";
import { formatPhoneNumber } from "../../../utils/CommonFunctions";
const ContactDetails = ({ route }) => {  
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const isDarkMode = useColorScheme() === 'dark';
  const { contact } = route.params;
  const [activeTab, setActiveTab] = React.useState('Info');
  const [notes, setNotes] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [isLoading, setLoading] = useState(false);
  const isSmsEnabled = useSelector((state) => state?.isSmsEnabled);
  const userDetails = useSelector((state) => state?.userDetails);
  const isResponse = useSelector((state) => state.isResponse);
  const isPhoneEnabled = useSelector((state) => state?.isPhoneEnabled);
  useFocusEffect(
    React.useCallback(() => {
      if (contact?.isFromCallNotes === "CallNotes") {       
        setActiveTab('Notes');
        NotificationUnread();
        fetchNotes();
      } else {
        setActiveTab('Info');
        getContactInfo();
      }
      
      return () => {
        console.log("Screen unfocused - Last contactId:", contact.contactId);
      };
    }, [contact])
  );

  const getContactInfo = () => {
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        GetContactinfoApi(contact.contactId)
          .then((response) => {
           if (response?.result) {
              console.log("Contact info data to be set:", {
                contactName: response.result.contactName,
                phoneNumber: response.result.phoneNumber,
                email: response.result.email,
                companyName: response.result.companyName,
                numberOfCalles: response.result.numberOfCalles,
                lastCalled: response.result.lastCalled,
                addressLine1: response.result.addressLine1,
                addressLine2: response.result.addressLine2,
                city: response.result.city,
                state: response.result.state,
                country: response.result.country,
                zipcode: response.result.zipcode,
                note: response.result.notes
              });
              setContactInfo(response.result);
              // Log after state update using useEffect
            } else {
              console.log("No contact info data received, setting empty state");
              setContactInfo("");
            }
          })
          .catch(error => {
            console.error("Error fetching contactInfo:", error);
            setContactInfo("");
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        console.log("No internet connection, setting empty state");
        setContactInfo("");
        setLoading(false);
      }
    });
  };

  // Add this useEffect to log contactInfo changes
  useEffect(() => {
  }, [contactInfo]);

  //update Redux snap shot for customer searchNotes(noteList) for this contact Id to activityState ="c"
  const updateReduxActivityState=(contactId, activtyState)=>{
  //  console.log("updateReduxActivityState:: contactId: ",contactId, " activtyState: ",activtyState);
    dispatch(setResponse(isResponse?.noteList?.map(note => 
      note?.contactId === contactId 
        ? { ...note, activityState: activtyState }
        : note
    )));
  }

  const NotificationUnread = () => {
    // If activityStatus is 'C', return early without doing anything
    if (contact?.activityState === 'C') {
      return;
    }      
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {        
        NotificationUnreadApi(contact.activityId,userDetails.subscriberId)
          .then((response) => {
            if (response?.result) {
            } else {
              console.log("Error fetching notes:" );
            }
          })
          .catch(error => {
            console.error("Error fetching notes:", error);
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        console.log("No internet connection");
        setLoading(false);
      }
    });
  };
 
  const fetchNotes = () => {
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {        
        GetNotesApi(contact.contactId)
          .then((response) => {
            if (response?.result?.noteList) {
              setNotes(response.result.noteList );
                //update Redux snap shot for customer searchNotes for this contact Id to activityState ="c"
              updateReduxActivityState(contact.contactId, 'C');
            } else {
              setNotes("");
            }
          })
          .catch(error => {
            console.error("Error fetching notes:", error);
            setNotes("");
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        console.log("No internet connection");
        setNotes("");
        setLoading(false);
      }
    });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'Notes') {
      fetchNotes();
    } else {
      getContactInfo();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');

    return `${month}/${day}/${year} ${formattedHours}:${minutes} ${ampm}`;
  };

  const handleMessagePress = (phoneNumber) => {
    console.log("handleMessagePress phoneNumber", phoneNumber);
    if (phoneNumber) {
      navigation.navigate("MessageView", {
        to: phoneNumber
      });
    }
  };

  // Add this useEffect to watch for route.params changes
  useEffect(() => {
    if (route.params?.contact) {
      // Force a refresh of contact info when contact params change
      if (activeTab === 'Info') {
        getContactInfo();
      } else {
        fetchNotes();
      }
    }
  }, [route.params?.contact]);

  const callFunction = (item) => {
    console.log("callFunction : ", item);
    if (item?.phoneNumber.length <= 9) {
      if (Platform.OS === "android") {
        ToastAndroid.show(
          "Please enter valid phone number.",
          ToastAndroid.SHORT
        );
      } else {
        Alert.alert("Please enter valid phone number.");
      }
    } else {
      const callDetails = {
        contact_name: item?.FirstName,
        contact: item?.phoneNumber,
      };
      navigation.navigate("CallScreen", callDetails);
    }
  };
  
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "#ECECEC" }}
    >
      <View
        style={{
          backgroundColor: isDarkMode ? "black" : "white",
          height: hp("7.2%"),
        }}
      >
        <CommonHeader navigation={navigation} notifiy={true} />
      </View>
      
      {/* Info/Notes Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
        >
          <Image
            style={styles.backIcon}
            source={require("../../../images/left-arrow.png")}
          />
        </TouchableOpacity>
        <View style={styles.tabButtonsContainer}>
          <TouchableOpacity 
            style={[
              styles.tabButton,
              activeTab === 'Info' && styles.activeTab
            ]}
            onPress={() => handleTabChange('Info')}
          >
            <Text style={[styles.tabText, activeTab === 'Info' && styles.activeTabText]}>Info</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.tabButtonRight,
              activeTab === 'Notes' && styles.activeTab
            ]}
            onPress={() => handleTabChange('Notes')}
          >
            <Text style={[styles.tabText, activeTab === 'Notes' && styles.activeTabText]}>Call Notes</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Scrollable Content */}
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={true}
      >
        {/* Profile Container */}
        <View style={[styles.tabContainer, styles.profileSection]}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#1C74B6" />
          ) : (
            <>
              <View style={styles.avatarContainer}>
                <Image
                  style={styles.avatar}
                  source={require("../../../images/avatar.png")}
                  resizeMode="stretch"
                />
              </View>
              
              <View style={styles.nameContainer}>
                <Text style={styles.nameText}>
                  {contact?.isFromCallNotes === "CallNotes" 
                    ? (contact?.caller || 'N/A')
                    : (contactInfo.contactName || 'N/A')
                  }
                </Text>
                <Text style={styles.lastCalledText}>Last called: {formatDate(contactInfo.lastCalled)}</Text>
                <View style={styles.iconsContainer}>
                  {isPhoneEnabled === "Y" || isPhoneEnabled === "Y_" && (
                    <TouchableOpacity style={styles.iconButton} 
                    onPress={() => callFunction(contactInfo)}>
                      <Image source={require("../../../images/call.png")} style={styles.icon} />
                    </TouchableOpacity>
                  )}
                  {contactInfo.email && (
                    <TouchableOpacity style={styles.iconButton} onPress={() => Linking.openURL(`mailto:${contactInfo.email}`)}>
                      <Image source={require("../../../images/msg.png")} style={styles.icon} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('NewContact', { contact: contactInfo })}>
                  <Image source={require("../../../images/editicon.png")} style={styles.icon} />
                  </TouchableOpacity>
                  {(isSmsEnabled === "Y" || isSmsEnabled === "Y_") && (
                    <TouchableOpacity 
                      style={styles.iconButton}
                      onPress={() => handleMessagePress(contactInfo.phoneNumber)}
                    >
                      <Image source={require("../../../images/comment.png")} style={styles.icon} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </>
          )}
        </View>

        {activeTab === 'Info' ? (
          <View style={styles.detailsContainer}>
            <View style={[styles.tabContainer, styles.infoSection]}>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Phone Number</Text>
                <Text style={styles.value}>{formatPhoneNumber(contactInfo.phoneNumber) || 'N/A'}</Text>
              </View>
            </View>

            <View style={[styles.tabContainer, styles.infoSection]}>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{contactInfo.email || 'N/A'}</Text>
              </View>
            </View>
            <View style={[styles.tabContainer, styles.infoSection]}>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Company</Text>
                <Text style={styles.value}>{contactInfo.companyName || 'N/A'}</Text>
              </View>
            </View>
            <View style={[styles.tabContainer, styles.infoSection]}>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Number of Calls</Text>
                <Text style={styles.value}>{contactInfo.numberOfCalles || '0'}</Text>
              </View>
            </View>

            {(contactInfo.addressLine1 || contactInfo.addressLine2 || contactInfo.city || contactInfo.state || contactInfo.country || contactInfo.zipcode) && (
              <View style={[styles.tabContainer, styles.infoSection]}>
                <View style={styles.infoContent}>
                  <Text style={styles.label}>Address</Text>
                  <Text style={styles.value}>
                    {[
                      contactInfo.addressLine1,
                      contactInfo.addressLine2,
                      contactInfo.city,
                      contactInfo.state,
                      contactInfo.country,
                      contactInfo.zipcode
                    ].filter(Boolean).join(', ') || 'N/A'}
                  </Text>
                </View>
              </View>
            )}

            <View style={[styles.tabContainer, styles.infoSection]}>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Notes</Text>
                <Text style={styles.value} numberOfLines={0}>{contactInfo.notes || 'N/A'}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.detailsContainer}>
            <View style={[styles.tabContainer, styles.notesContainer]}>
              <View style={styles.infoContent}>
                <Text style={styles.notesHeader}>Call Notes</Text>
                {notes && notes.length > 0 ? (
                  notes.map((note, index) => (
                    <View key={index} style={styles.noteItem}>
                      <Text 
                        style={styles.noteText} 
                        numberOfLines={0}
                      >
                        {note.textNote}
                      </Text>
                      <Text style={styles.noteTimestamp}>
                        {formatDate(note.lastCalled)}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noNotesText}>No call notes available</Text>
                )}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoItem = ({ label, value }) => (
  <View style={styles.infoItem}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  detailsContainer: {
    flex: 1,
    paddingBottom: 20,
  },
  notesContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 10,
    marginTop: 10,
    padding: 15,
    flexDirection: 'column',
  },
  noteItem: {
    backgroundColor: '#3e77ab',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    width: '100%',
  },
  noteText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  noteTimestamp: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'right',
    opacity: 0.8,
  },
  notesHeader: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 12,
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  avatarContainer: {
    flex: 0.15,
    alignItems: 'center',
  },
  nameContainer: {
    flex: 0.85,
    paddingLeft: 15,
  },
  nameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  lastCalledText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  iconsContainer: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 5,
  },
  iconButton: {
    padding: 5,
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: '#1C74B6',
  },
  avatar: {
    width: 20,
    height: 20,
    padding: 5,
    marginTop: -30,
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },
  infoSection: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 10,
    marginTop: 10,
  },
  infoContent: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 10,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginVertical: 10,
    position: 'relative',
    height: 40,
  },
  tabButtonsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  backButton: {
    padding: 8,
    position: 'absolute',
    left: 10,
    zIndex: 1,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: '#666',
  },
  tabButton: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: -1,
  },
  tabButtonRight: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeTab: {
    backgroundColor: '#1C74B6',
  },
  tabText: {
    color: '#444',
    fontSize: 16,
  },
  activeTabText: {
    color: '#fff',
  },
  noNotesText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 0,
  },
});

export default ContactDetails;
