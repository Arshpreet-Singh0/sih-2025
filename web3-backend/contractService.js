const { ethers } = require('ethers');
require('dotenv').config();

const contractABI = [
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_agent",
				"type": "address"
			}
		],
		"name": "addVerificationAgent",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_emergencyID",
				"type": "string"
			}
		],
		"name": "approveEmergencyAccess",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "emergencyID",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "approver",
				"type": "address"
			}
		],
		"name": "EmergencyAccessApproved",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "emergencyID",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			}
		],
		"name": "EmergencyAccessGranted",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "emergencyID",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "requester",
				"type": "address"
			}
		],
		"name": "EmergencyAccessRequested",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "endTrip",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_tripHash",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_ipfsCID",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "_tripStart",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "_tripEnd",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "_touristAddress",
				"type": "address"
			}
		],
		"name": "registerTourist",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_agent",
				"type": "address"
			}
		],
		"name": "removeVerificationAgent",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_emergencyID",
				"type": "string"
			}
		],
		"name": "requestEmergencyAccess",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "startTrip",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "touristAddress",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "ipfsCID",
				"type": "string"
			}
		],
		"name": "TouristRegistered",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "verifier",
				"type": "address"
			}
		],
		"name": "TouristVerified",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "TripEnded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "TripStarted",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "verifyTourist",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "addressToTouristID",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"name": "emergencyRequests",
		"outputs": [
			{
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"internalType": "address",
				"name": "requester",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			},
			{
				"internalType": "uint8",
				"name": "approvalCount",
				"type": "uint8"
			},
			{
				"internalType": "bool",
				"name": "executed",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_emergencyID",
				"type": "string"
			}
		],
		"name": "getEmergencyRequestStatus",
		"outputs": [
			{
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"internalType": "address",
				"name": "requester",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			},
			{
				"internalType": "uint8",
				"name": "approvalCount",
				"type": "uint8"
			},
			{
				"internalType": "bool",
				"name": "executed",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_touristAddress",
				"type": "address"
			}
		],
		"name": "getTouristByAddress",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "getTouristData",
		"outputs": [
			{
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "tripHash",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "ipfsCID",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "tripStart",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "tripEnd",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "touristAddress",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "isActive",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "emergencyAccess",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "hasEmergencyAccess",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_touristID",
				"type": "string"
			}
		],
		"name": "isTouristActive",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "REQUIRED_APPROVALS",
		"outputs": [
			{
				"internalType": "uint8",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"name": "tourists",
		"outputs": [
			{
				"internalType": "string",
				"name": "touristID",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "tripHash",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "ipfsCID",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "tripStart",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "tripEnd",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "touristAddress",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "isActive",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "emergencyAccess",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "verificationAgents",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
]

class ContractService {
    constructor() {
        this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
        this.contract = new ethers.Contract(
            process.env.CONTRACT_ADDRESS,
            contractABI,
            this.wallet
        );
    }

    async getTouristData(touristID) {
        try {
            const result = await this.contract.getTouristData(touristID);
            return {
                touristID: result[0],
                tripHash: result[1],
                ipfsCID: result[2],
                tripStart: result[3].toString(),
                tripEnd: result[4].toString(),
                touristAddress: result[5],
                isActive: result[6],
                emergencyAccess: result[7]
            };
        } catch (error) {
            throw new Error(`Failed to get tourist data: ${error.message}`);
        }
    }

    async registerTourist(touristID, tripHash, ipfsCID, tripStart, tripEnd, touristAddress) {
        try {
            const tx = await this.contract.registerTourist(
                touristID,
                tripHash,
                ipfsCID,
                tripStart,
                tripEnd,
                touristAddress
            );
            const receipt = await tx.wait();

            // Try to parse events, but don't fail if not found
            let eventTouristID = null;

            for (const log of receipt.logs) {
                try {
                    const parsed = this.contract.interface.parseLog(log);
                    if (parsed.name === 'TouristRegistered' && parsed.args.touristID) {
                        eventTouristID = parsed.args.touristID;
                        break;
                    }
                } catch (e) {
                    // Continue if this log can't be parsed
                    continue;
                }
            }

            // Return success with the tourist ID we passed in
            return {
                touristID: touristID,
                transactionHash: tx.hash,
                blockNumber: receipt.blockNumber,
                status: 'success'
            };
        } catch (error) {
            throw new Error(`Failed to register tourist: ${error.message}`);
        }
    }

    async verifyTourist(touristID) {
        try {
            const tx = await this.contract.verifyTourist(touristID);
            const receipt = await tx.wait();
            return {
                success: true,
                transactionHash: tx.hash,
                blockNumber: receipt.blockNumber
            };
        } catch (error) {
            throw new Error(`Failed to verify tourist: ${error.message}`);
        }
    }

    async getTouristByAddress(address) {
        try {
            const touristID = await this.contract.getTouristByAddress(address);
            return touristID;
        } catch (error) {
            throw new Error(`Failed to get tourist by address: ${error.message}`);
        }
    }

    async isTouristActive(touristID) {
        try {
            const isActive = await this.contract.isTouristActive(touristID);
            return isActive;
        } catch (error) {
            throw new Error(`Failed to check tourist active status: ${error.message}`);
        }
    }
}

module.exports = ContractService;