import SmsAndroid from 'react-native-get-sms-android';
import { PermissionsAndroid, Platform, Alert } from 'react-native';

// --- Part 1: Request Permission ---
export const requestSmsPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
          console.log("🚀 Starting SMS Fedfdftch...");
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        {
          title: "SMS Permission Needed",
          message: "This app needs access to your SMS to track expenses automatically.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK"
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true; // iOS or other platforms
};

// --- Part 2: Fetch SMS ---
export const fetchSMS = (): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    console.log("🚀 Starting SMS Fetch...");

    // Filter configuration
    const filter = {
      box: 'inbox', 
      maxCount: 200, // Fetch last 20 messages
    };

    SmsAndroid.list(
      JSON.stringify(filter),
      (fail) => {
        console.error("❌ Failed to fetch SMS:", fail);
        Alert.alert("Error", "Could not read SMS: " + fail);
        reject(fail);
      },
      (count, smsList) => {
        console.log("✅ SMS Fetch Success!");
        console.log("Count:", count);
        
        const arr = JSON.parse(smsList);
        
        // Debugging Alert (Remove this later if it gets annoying)
        if (arr.length === 0) {
          Alert.alert("Inbox Empty", "No SMS found. Please send a test SMS to the emulator!");
        } else {
          console.log("Latest SMS:", arr[0].body);
        }

        // Map raw SMS to a cleaner format
        const messages = arr.map((sms: any) => ({
          id: sms._id,
          body: sms.body,
          date: sms.date,
          sender: sms.address
        }));
        
        resolve(messages);
      },
    );
  });
};

// --- Part 3: Parse Logic (Extract Money) ---
export const parseSms = (body: string) => {
  // Regex to find amounts like "Rs. 500" or "INR 500.00"
  const amountRegex = /(?:Rs\.?|INR|MRP)\.?\s*([\d,]+\.?\d*)/i;
  const match = body.match(amountRegex);
  
  if (!match) return null;

  const amount = parseFloat(match[1].replace(/,/g, ''));
  const isDebit = /debited|spent|paid|purchase/i.test(body);
  const isCredit = /credited|received|deposited/i.test(body);

  if (!isDebit && !isCredit) return null;

  return {
    amount,
    type: isDebit ? 'DEBIT' : 'CREDIT',
    date: new Date().toISOString(),
  };
};

// import SmsAndroid from 'react-native-get-sms-android';
// import { PermissionsAndroid, Platform } from 'react-native';

// export const requestSmsPermission = async () => {
//   if (Platform.OS === 'android') {
//     try {
//       const granted = await PermissionsAndroid.request(
//         PermissionsAndroid.PERMISSIONS.READ_SMS,
//         {
//           title: "SMS Permission",
//           message: "App needs access to read bank SMS for tracking expenses.",
//           buttonNeutral: "Ask Me Later",
//           buttonNegative: "Cancel",
//           buttonPositive: "OK"
//         }
//       );
//       return granted === PermissionsAndroid.RESULTS.GRANTED;
//     } catch (err) {
//       console.warn(err);
//       return false;
//     }
//   }
//   return false;
// };

// export const parseSms = (body: string) => {
//   // Regex to find amounts like "Rs. 500" or "INR 500.00"
//   const amountRegex = /(?:Rs\.?|INR|MRP)\.?\s*([\d,]+\.?\d*)/i;
//   const match = body.match(amountRegex);
  
//   if (!match) return null;

//   const amount = parseFloat(match[1].replace(/,/g, ''));
//   const isDebit = /debited|spent|paid|purchase/i.test(body);
//   const isCredit = /credited|received|deposited/i.test(body);

//   if (!isDebit && !isCredit) return null;

//   return {
//     amount,
//     type: isDebit ? 'DEBIT' : 'CREDIT',
//     date: new Date().toISOString(),
//   };
// };