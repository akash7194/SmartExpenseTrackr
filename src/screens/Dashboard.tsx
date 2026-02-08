import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { PieChart } from 'react-native-gifted-charts'; 
import { useExpenseStore } from '../store/useStore';
import { useNavigation } from '@react-navigation/native';
import { requestSmsPermission, fetchSMS, parseSms } from '../utils/smsParser'; // Import your utils
import { addTransaction } from '../db/sqlite'; // Import DB function

const Dashboard = () => {
  const { balance, transactions, refreshData } = useExpenseStore();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAndProcessSMS();
  }, []);

  const loadAndProcessSMS = async () => {
    setLoading(true);
    
    // 1. Ask Permission
    const hasPermission = await requestSmsPermission();
    if (!hasPermission) {
      Alert.alert("Permission Denied", "Cannot read SMS without permission.");
      setLoading(false);
      return;
    }

    try {
      // 2. Fetch Last 20 SMS
      const messages = await fetchSMS();
      console.log(`Processing ${messages.length} messages...`);

      let newCount = 0;

      // 3. Loop through messages and parse them
      for (const msg of messages) {
        const parsed = parseSms(msg.body); // Extract amount & type
        
        if (parsed) {
          // 4. Save to Database (if valid expense)
          // Note: In a real app, you'd check for duplicates here using msg.id
          await addTransaction(
            parsed.amount,
            parsed.type,
            msg.date, // Use SMS date
            "SMS Import", // Bank Name (or parse from sender)
            msg.body,
            "Uncategorized"
          );
          newCount++;
        }
      }

      if (newCount > 0) {
        Alert.alert("Sync Complete", `Found ${newCount} new transactions from SMS!`);
        // 5. Refresh UI
        await refreshData();
      }

    } catch (e) {
      console.error("Failed to sync SMS:", e);
    } finally {
      setLoading(false);
    }
  };

  // Prepare Chart Data
  // 1. Calculate Totals
  const totalIncome = transactions
    .filter(t => t.type === 'CREDIT')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'DEBIT')
    .reduce((sum, t) => sum + t.amount, 0);

  // 2. Prepare Data for Pie Chart (Green vs Red)
  const pieData = [
    { value: totalIncome, color: '#2ecc71', text: 'Inc', shiftTextX: 10 }, // Green
    { value: totalExpense, color: '#e74c3c', text: 'Exp', shiftTextX: -10 }, // Red
  ];

  // 3. Handle Empty State (Show Gray Circle if no data)
  const chartData = (totalIncome === 0 && totalExpense === 0) 
    ? [{ value: 1, color: '#E0E0E0' }] 
    : pieData;
  return (
    <ScrollView style={styles.container}>
        {/* --- NEW TOP HEADER --- */}
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.username}>User</Text>
        </View>
        
        {/* Top Right ADD Button */}
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => navigation.navigate('AddExpense')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      {/* Balance Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Current Balance</Text>
        <Text style={[styles.balance, { color: balance >= 0 ? '#2ecc71' : '#e74c3c' }]}>
          ₹ {balance.toFixed(2)}
        </Text>
        <Text style={{fontSize: 12, color: 'gray', marginTop: 5}}>
          {loading ? "Syncing SMS..." : "Up to date"}
        </Text>
      </View>

      {/* Chart Section */}
      <Text style={styles.sectionTitle}>Expense Analysis</Text>
      <View style={styles.chartContainer}>
        <PieChart 
          data={chartData} 
          donut 
          radius={80} 
          innerRadius={60} 
          centerLabelComponent={() => <Text style={{fontSize: 12}}>Spend</Text>}
        />
      </View>

      {/* Recent Transactions */}
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      {transactions.slice(0, 5).map((t, i) => (
        <View key={i} style={styles.row}>
          <View>
             <Text style={styles.cat}>{t.category || "Expense"}</Text>
             <Text style={{fontSize: 10, color: 'gray'}}>{new Date(parseInt(t.date)).toLocaleDateString()}</Text>
          </View>
          <Text style={{ color: t.type === 'CREDIT' ? 'green' : 'red', fontWeight: 'bold' }}>
             {t.type === 'CREDIT' ? '+' : '-'} ₹{t.amount}
          </Text>
        </View>
      ))}

      {/* Manual Add Button
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AddExpense')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity> */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 20 },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  greeting: { fontSize: 16, color: '#7f8c8d' },
  username: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50' },
  addButton: {
    backgroundColor: '#2980b9',
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  addButtonText: {
    color: 'white',
    fontSize: 28,
    marginTop: -2, // Center the + sign visually
  },
  card: { backgroundColor: 'white', padding: 20, borderRadius: 15, alignItems: 'center', marginBottom: 20, elevation: 5 },
  label: { fontSize: 14, color: '#7f8c8d' },
  balance: { fontSize: 32, fontWeight: 'bold', marginTop: 5 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#2c3e50' },
  chartContainer: { alignItems: 'center', marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: 'white', marginBottom: 10, borderRadius: 10 },
  cat: { fontSize: 16, fontWeight: '500' },
  fab: { position: 'absolute', bottom: 20, right: 10, width: 60, height: 60, borderRadius: 30, backgroundColor: '#2980b9', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  fabText: { color: 'white', fontSize: 30 }
});

export default Dashboard;