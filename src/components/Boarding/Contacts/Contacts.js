import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useColorScheme,
  TextInput,
} from "react-native";
import AppStyles from "../../../styles/AppStyles";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import Colors from "../../../utils/Colors";
import { GetContactApi } from "../../../utils/API";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import CommonHeader from "../../CommonHeader/CommonHeader";
import NetInfo from "@react-native-community/netinfo";

const Contacts = () => {
  const navigation = useNavigation();
  const isDarkMode = useColorScheme() === 'dark';
  
  

  const [isLoading, setLoading] = useState(false);
  const [contactDataApi, setContactDataApi] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const userDetails = useSelector((state) => state?.userDetails);
  const [PageNumber, setPageNumber] = useState(1);
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");


  useFocusEffect(
    useCallback(() => {
      GetContactApiHit();
    }, [PageNumber])
  );

  const contactView = (contact) => {
    if (!contact) {
      console.warn("Invalid contact data");
      return;
    }
    
    navigation.navigate('ContactDetails', {
      contact: {
        contactId: contact?.contactId || ''
        // name: contact?.contactName || 'N/A',
        // lastCalledDate: contact?.lastCalled || 'N/A',
        // phoneNumber: contact?.phoneNumber || 'N/A',
        // email: contact?.email || 'N/A',
        // company: contact?.companyName || 'N/A',
        // numberOfCalls: contact?.numberOfCalles || '0'
      },
      resetTab: 'info',
    });
  };


  const GetContactApiHit = () => {
    setLoading(true);
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        const subscriberProductId = userDetails?.subscriberProductId;
        GetContactApi(subscriberProductId)
          .then((response) => {
            console.log("GetContactApi response", response);
            if (response?.errorCode === '0' && response?.result?.contactList) {
              // Ensure the data is in array format
              const contacts = Array.isArray(response.result.contactList) 
                ? response.result.contactList 
                : [];
              setContactDataApi(contacts);
              setFilteredContacts(contacts); // Initialize filtered contacts with all contacts
            } else {
              console.log("No contacts found or error in response");
              setContactDataApi([]);
              setFilteredContacts([]);
            }
            setLoading(false);
          })
          .catch(error => {
            console.error("Error fetching contacts:", error);
            setContactDataApi([]);
            setFilteredContacts([]);
            setLoading(false);
          });
      } else {
        console.log("No internet connection");
        setContactDataApi([]);
        setFilteredContacts([]);
        setLoading(false);
      }
    });
  };

  
  const getDisplayDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Format time
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const timeString = `${formattedHours}:${formattedMinutes} ${ampm}`;
    
    if (diffDays <= 7) {
      if (diffDays === 0) return `Today ${timeString}`;
      if (diffDays === 1) return `Yesterday ${timeString}`;
      
      // Get abbreviated day name for messages within a week
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return `${days[date.getDay()]} ${timeString}`;
    }
    return `${date.toLocaleDateString()} ${timeString}`;
  };

  const handleSearch = (text) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredContacts(contactDataApi);
    } else {
      const filtered = contactDataApi.filter(contact => 
        contact.contactName?.toLowerCase().includes(text.toLowerCase()) ||
        contact.phoneNumber?.includes(text) ||
        contact.email?.toLowerCase().includes(text.toLowerCase()) ||
        contact.companyName?.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredContacts(filtered);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => {
        contactView({
          contactId: item?.contactId,
          contactName: item?.contactName,
          lastCalled: item?.lastCalled,
          phoneNumber: item?.phoneNumber,
          email: item?.email,
          companyName: item?.companyName,
          numberOfCalles: item?.numberOfCalles
        });
      }}
    >
      <View style={[styles.flatListMainBox]}>
        <View style={[styles.flatListRow]}>
          <View style={[styles.flatListCircle]}>
            <Image
              style={{ height: 20, width: 20 }}
              source={require("../../../images/avatar.png")}
              resizeMode="stretch"
            />
          </View>
          <View style={[styles.flatListColumn]}>
            <Text style={[AppStyles.blackBoldText]}>
              {item?.contactName || 'No Name'}
            </Text>
            <Text
              style={[
                AppStyles.grayBigText,
                {
                  marginTop: 2,
                  width: "90%",
                },
              ]}
            >
              Last Called - {getDisplayDate(item?.lastCalled)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

 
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
        <CommonHeader 
          navigation={navigation} 
          notifiy={true} 
          contactsList={contactDataApi}
          onSearchResults={setFilteredContacts}
          userDetails={userDetails}
        />
      </View>
      <View style={{ flex: 1, backgroundColor: isDarkMode ? "black" : "white" }}>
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
            {showSearch ? (
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  placeholder="Search contacts..."
                  placeholderTextColor="#aaa"
                  value={searchText}
                  onChangeText={handleSearch}
                  style={{
                    flex: 1,
                    height: 40,
                    backgroundColor: "white",
                    borderRadius: 20,
                    paddingHorizontal: 15,
                    color: "black",
                    fontSize: 14,
                  }}
                  autoFocus={true}
                />
                <TouchableOpacity
                  style={{ marginLeft: 10 }}
                  onPress={() => {
                    setShowSearch(false);
                    setSearchText("");
                    setFilteredContacts(contactDataApi);
                  }}
                >
                  <Image
                    source={require("../../../images/cross.png")}
                    style={{ width: 12, height: 12, tintColor: "white" }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={{ width: 100 }} />
                
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Text
                    style={{
                      color: "#FFFFFF",
                      textAlign: "center",
                      fontSize: 18,
                      fontWeight: "bold",
                    }}
                  >
                    Contacts
                  </Text>
                </View>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', width: 100 }}>
                  <TouchableOpacity
                    style={{
                      height: 50,
                      width: 50,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={() => navigation.navigate('NewContact', { 
                      "contactType": "ADD_CONTACT",
                      "key": Date.now()
                    })}
                  >
                    <Image
                      style={{ height: 14, width: 14 }}
                      source={require("../../../images/plus.png")}
                    />
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    onPress={() => setShowSearch(true)}
                    style={{
                      padding: 8,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Image
                      source={require("../../../images/search-icon.png")}
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: "white",
                        resizeMode: "contain"
                      }}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>

        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Loading contacts...</Text>
          </View>
        ) : filteredContacts.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>No contacts found</Text>
          </View>
        ) : (
          <FlatList
            style={{ marginBottom: 10 }}
            data={filteredContacts}
            renderItem={renderItem}
            keyExtractor={(_, index) => index.toString()}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flatListMainBox: {
    width: "94%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    margin: "1%",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },
  flatListRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flatListColumn: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  flatListCircle: {
    width: 60,
    height: 60,
    margin: 10,
    borderRadius: 30,
    elevation: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "rgba(56, 56, 56, 0.4)",
    shadowOpacity: 1,
    shadowRadius: 3,
    shadowOffset: {
      height: 1,
      width: 1,
    },
  },
});

export default Contacts;
