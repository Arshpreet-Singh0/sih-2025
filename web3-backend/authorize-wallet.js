require('dotenv').config();
const { ethers } = require('ethers');

// You need the OWNER's private key for this - NOT the API private key
const OWNER_PRIVATE_KEY = "YOUR_OWNER_PRIVATE_KEY_HERE"; // Replace with actual owner key

const contractABI = [
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "_node",
                "type": "address"
            }
        ],
        "name": "addAuthorizedNode",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
];

async function authorizeAPIWallet() {
    try {
        console.log('🔧 Authorizing API wallet...');

        // Connect with OWNER wallet (not API wallet)
        const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const ownerWallet = new ethers.Wallet(OWNER_PRIVATE_KEY, provider);

        const contract = new ethers.Contract(
            process.env.CONTRACT_ADDRESS,
            contractABI,
            ownerWallet
        );

        // API wallet address to authorize
        const apiWalletAddress = "0x1aD48a7D47D495558b973015eb2f31163045De5f";

        console.log('Contract Address:', process.env.CONTRACT_ADDRESS);
        console.log('Owner Address:', ownerWallet.address);
        console.log('API Wallet to Authorize:', apiWalletAddress);

        // Call addAuthorizedNode
        const tx = await contract.addAuthorizedNode(apiWalletAddress);
        console.log('🚀 Transaction submitted:', tx.hash);

        // Wait for confirmation
        const receipt = await tx.wait();
        console.log('✅ Authorization successful!');
        console.log('Block Number:', receipt.blockNumber);
        console.log('Gas Used:', receipt.gasUsed.toString());

    } catch (error) {
        console.error('❌ Authorization failed:', error.message);
    }
}

// Uncomment the line below and add the owner private key to run
// authorizeAPIWallet();

console.log(`
📋 To authorize your API wallet:

1. Replace OWNER_PRIVATE_KEY with your contract owner's private key
2. Uncomment the last line
3. Run: node authorize-wallet.js

Alternatively, use Remix or Etherscan with the contract owner wallet.

API Wallet to Authorize: 0x1aD48a7D47D495558b973015eb2f31163045De5f
Contract Address: ${process.env.CONTRACT_ADDRESS}
`);