import React from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { addTransaction } from '../db/sqlite';
import { useExpenseStore } from '../store/useStore';
import { useNavigation } from '@react-navigation/native';

const AddExpense = () => {
  const navigation = useNavigation();
  const refreshData = useExpenseStore(state => state.refreshData);

  return (
    <View style={styles.container}>
      <Formik
        initialValues={{ amount: '', category: '', description: '' }}
        validationSchema={Yup.object({
          amount: Yup.number().required('Required').positive(),
          category: Yup.string().required('Required'),
        })}
        onSubmit={async (values) => {
          await addTransaction(
            parseFloat(values.amount), 'DEBIT', new Date().toISOString(), 'Manual', values.description, values.category
          );
          await refreshData();
          navigation.goBack();
        }}
      >
        {({ handleChange, handleSubmit, values, errors }) => (
          <View>
            <Text style={styles.label}>Amount</Text>
            <TextInput style={styles.input} keyboardType="numeric" onChangeText={handleChange('amount')} value={values.amount} />
            
            <Text style={styles.label}>Category</Text>
            <TextInput style={styles.input} onChangeText={handleChange('category')} value={values.category} />

            <Button title="Save Expense" onPress={() => handleSubmit()} color="#2980b9" />
          </View>
        )}
      </Formik>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  label: { marginTop: 15, marginBottom: 5, fontWeight: 'bold' },
  
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 5 },
});

export default AddExpense;