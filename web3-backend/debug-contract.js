require('dotenv').config();
const { ethers } = require('ethers');

const contractABI = [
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
    }
];

async function debugContract() {
    try {
        const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const contract = new ethers.Contract(
            process.env.CONTRACT_ADDRESS,
            contractABI,
            provider
        );

        console.log('🔍 Debugging Contract...');
        console.log('Contract Address:', process.env.CONTRACT_ADDRESS);
        console.log('RPC URL:', process.env.RPC_URL);

        // Test the address we just used
        const testAddress = "0x1234567890123456789012345678901234567890";
        console.log('Testing address:', testAddress);

        const result = await contract.getTouristByAddress(testAddress);
        console.log('Result from contract:', result);
        console.log('Result type:', typeof result);
        console.log('Result length:', result.length);

    } catch (error) {
        console.error('Debug error:', error.message);
        console.error('Error details:', error);
    }
}

debugContract();