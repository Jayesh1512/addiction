import { ethers } from 'ethers';
import walletService from './WalletService';

class ContractService {
  private contractAddress: string = '';
  private contract: any = null;
  private simulationMode: boolean = true; // For Expo, we'll use simulation mode

  // Simplified ABI with just the functions we need
  private abi = [
    "function createCommitment(uint256 amount, uint256 duration, string appToAvoid) external",
    "function completeCommitment() external",
    "function getCommitment(address user) external view returns (address, uint256, uint256, uint256, uint256, bool, uint8, string, uint256)"
  ];

  setContractAddress(address: string): void {
    this.contractAddress = address;
  }

  async initializeContract(): Promise<boolean> {
    if (this.simulationMode) {
      console.log('Contract initialized in simulation mode');
      return true;
    }
    
    try {
      const signer = walletService.getSigner();
      if (!signer) {
        console.error('No signer available');
        return false;
      }
      
      this.contract = new ethers.Contract(this.contractAddress, this.abi, signer);
      return true;
    } catch (error) {
      console.error('Error initializing contract:', error);
      return false;
    }
  }

  async createCommitment(amount: string, duration: number, appToAvoid: string): Promise<boolean> {
    if (this.simulationMode) {
      console.log(`Simulated commitment created: ${amount} ETH for ${duration} days to avoid ${appToAvoid}`);
      return true;
    }
    
    try {
      await this.initializeContract();
      if (!this.contract) {
        return false;
      }
      
      const amountInWei = ethers.parseEther(amount);
      const tx = await this.contract.createCommitment(amountInWei, duration * 86400, appToAvoid);
      await tx.wait();
      return true;
    } catch (error) {
      console.error('Error creating commitment:', error);
      return false;
    }
  }

  async completeCommitment(): Promise<boolean> {
    if (this.simulationMode) {
      console.log('Simulated commitment completed');
      return true;
    }
    
    try {
      await this.initializeContract();
      if (!this.contract) {
        return false;
      }
      
      const tx = await this.contract.completeCommitment();
      await tx.wait();
      return true;
    } catch (error) {
      console.error('Error completing commitment:', error);
      return false;
    }
  }

  async getCommitment(userAddress?: string): Promise<any> {
    if (this.simulationMode) {
      // Return simulated commitment data
      return {
        user: userAddress || walletService.getAddress(),
        amount: ethers.parseEther('0.5'),
        startTime: Math.floor(Date.now() / 1000) - 86400,
        endTime: Math.floor(Date.now() / 1000) + 6 * 86400,
        duration: 7 * 86400,
        isActive: true,
        status: 0, // Active
        appToAvoid: 'Instagram',
        gracePeriodEnd: Math.floor(Date.now() / 1000) + 7 * 86400
      };
    }
    
    try {
      await this.initializeContract();
      if (!this.contract) {
        return null;
      }
      
      const address = userAddress || walletService.getAddress();
      if (!address) {
        return null;
      }
      
      const result = await this.contract.getCommitment(address);
      
      return {
        user: result[0],
        amount: result[1],
        startTime: Number(result[2]),
        endTime: Number(result[3]),
        duration: Number(result[4]),
        isActive: result[5],
        status: Number(result[6]),
        appToAvoid: result[7],
        gracePeriodEnd: Number(result[8])
      };
    } catch (error) {
      console.error('Error getting commitment:', error);
      return null;
    }
  }
}

export default new ContractService();