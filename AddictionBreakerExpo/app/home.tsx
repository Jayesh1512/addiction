import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import WalletConnect from '../src/components/WalletConnect';
import contractService from '../src/services/ContractService';

export default function HomeScreen() {
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('');
  const [appToAvoid, setAppToAvoid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCreateCommitment = async () => {
    if (!amount || !duration || !appToAvoid) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await contractService.createCommitment(
        amount,
        parseInt(duration),
        appToAvoid
      );

      if (result) {
        setSuccess('Commitment created successfully!');
        setAmount('');
        setDuration('');
        setAppToAvoid('');
      } else {
        setError('Failed to create commitment');
      }
    } catch (error) {
      console.error('Error creating commitment:', error);
      setError('An error occurred while creating commitment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Addiction Breaker</Text>
      <Text style={styles.subtitle}>Break your addiction with blockchain commitment</Text>
      
      <WalletConnect />
      
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Create New Commitment</Text>
        
        <Text style={styles.label}>Amount (ETH)</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.1"
          keyboardType="decimal-pad"
        />
        
        <Text style={styles.label}>Duration (days)</Text>
        <TextInput
          style={styles.input}
          value={duration}
          onChangeText={setDuration}
          placeholder="7"
          keyboardType="number-pad"
        />
        
        <Text style={styles.label}>App to Avoid</Text>
        <TextInput
          style={styles.input}
          value={appToAvoid}
          onChangeText={setAppToAvoid}
          placeholder="Instagram, TikTok, etc."
        />
        
        <TouchableOpacity
          style={styles.button}
          onPress={handleCreateCommitment}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Creating...' : 'Create Commitment'}
          </Text>
        </TouchableOpacity>
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <Text style={styles.successText}>{success}</Text> : null}
      </View>
      
      <TouchableOpacity
        style={styles.viewButton}
        onPress={() => router.push('/commitment')}
      >
        <Text style={styles.buttonText}>View My Commitment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 60,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  formContainer: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginVertical: 16,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  viewButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    marginTop: 16,
    textAlign: 'center',
  },
  successText: {
    color: 'green',
    marginTop: 16,
    textAlign: 'center',
  },
});