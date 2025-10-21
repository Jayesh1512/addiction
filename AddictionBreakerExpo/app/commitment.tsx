import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { ethers } from 'ethers';
import contractService from '../src/services/ContractService';
import walletService from '../src/services/WalletService';

export default function CommitmentScreen() {
  const [commitment, setCommitment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCommitment();
  }, []);

  const fetchCommitment = async () => {
    setLoading(true);
    try {
      if (!walletService.isWalletConnected()) {
        setError('Please connect your wallet first');
        setLoading(false);
        return;
      }

      const data = await contractService.getCommitment();
      setCommitment(data);
    } catch (error) {
      console.error('Error fetching commitment:', error);
      setError('Failed to fetch commitment data');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteCommitment = async () => {
    setCompleting(true);
    setError('');
    setSuccess('');
    
    try {
      const result = await contractService.completeCommitment();
      if (result) {
        setSuccess('Commitment completed successfully!');
        // Refresh commitment data
        await fetchCommitment();
      } else {
        setError('Failed to complete commitment');
      }
    } catch (error) {
      console.error('Error completing commitment:', error);
      setError('An error occurred while completing commitment');
    } finally {
      setCompleting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const formatAmount = (amount: any) => {
    if (!amount) return '0';
    // Convert from wei to ETH
    try {
      return ethers.formatEther(amount.toString());
    } catch (error) {
      return amount.toString();
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 0: return 'Active';
      case 1: return 'Completed';
      case 2: return 'Failed';
      default: return 'Unknown';
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading commitment data...</Text>
      </View>
    );
  }

  if (error && !commitment) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!commitment) {
    return (
      <View style={styles.container}>
        <Text style={styles.noCommitmentText}>You don't have any active commitments</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Create Commitment</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Commitment</Text>
      
      <View style={styles.commitmentCard}>
        <Text style={styles.cardTitle}>Commitment Details</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>{formatAmount(commitment.amount)} ETH</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>App to Avoid:</Text>
          <Text style={styles.detailValue}>{commitment.appToAvoid}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Start Date:</Text>
          <Text style={styles.detailValue}>{formatDate(commitment.startTime)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>End Date:</Text>
          <Text style={styles.detailValue}>{formatDate(commitment.endTime)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <Text style={[
            styles.detailValue,
            commitment.status === 0 ? styles.activeStatus :
            commitment.status === 1 ? styles.completedStatus :
            styles.failedStatus
          ]}>
            {getStatusText(commitment.status)}
          </Text>
        </View>
      </View>
      
      {commitment.status === 0 && (
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleCompleteCommitment}
          disabled={completing}
        >
          <Text style={styles.buttonText}>
            {completing ? 'Completing...' : 'Complete Commitment'}
          </Text>
        </TouchableOpacity>
      )}
      
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {success ? <Text style={styles.successText}>{success}</Text> : null}
      
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    marginTop: 60,
    color: '#333',
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginVertical: 20,
  },
  successText: {
    color: 'green',
    textAlign: 'center',
    marginVertical: 20,
  },
  noCommitmentText: {
    fontSize: 18,
    textAlign: 'center',
    marginVertical: 20,
  },
  commitmentCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  activeStatus: {
    color: '#2196F3',
  },
  completedStatus: {
    color: '#4CAF50',
  },
  failedStatus: {
    color: '#f44336',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  completeButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#607D8B',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});