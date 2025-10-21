import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import walletService from '../services/WalletService';
import contractService from '../services/ContractService';

const WalletConnect = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set contract address
    contractService.setContractAddress('0x5FbDB2315678afecb367f032d93F642f64180aa3');
  }, []);

  const connectWallet = async () => {
    setLoading(true);
    try {
      const result = await walletService.connectWallet();
      if (result.success && result.address) {
        setIsConnected(true);
        setAddress(result.address);
        const bal = await walletService.getBalance();
        setBalance(bal);
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    setLoading(true);
    try {
      await walletService.disconnectWallet();
      setIsConnected(false);
      setAddress(null);
      setBalance(null);
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {isConnected ? (
        <View style={styles.connectedContainer}>
          <Text style={styles.addressText}>Connected: {address?.substring(0, 6)}...{address?.substring(address.length - 4)}</Text>
          <Text style={styles.balanceText}>Balance: {balance} ETH</Text>
          <TouchableOpacity 
            style={styles.disconnectButton} 
            onPress={disconnectWallet}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Disconnect Wallet</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.connectButton} 
          onPress={connectWallet}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Connecting...' : 'Connect Wallet'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginVertical: 10,
  },
  connectedContainer: {
    alignItems: 'center',
  },
  addressText: {
    fontSize: 16,
    marginBottom: 8,
  },
  balanceText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  connectButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disconnectButton: {
    backgroundColor: '#f44336',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WalletConnect;