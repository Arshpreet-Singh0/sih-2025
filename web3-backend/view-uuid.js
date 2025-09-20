require('dotenv').config();

// This simulates how your smart contract generates UUIDs
function simulateUUID(touristAddress, ipfsCID, nonce = 1) {
    const crypto = require('crypto');

    // This mimics your contract's generateUUID function
    const timestamp = Math.floor(Date.now() / 1000);
    const difficulty = "0x1"; // Simulated block difficulty

    const data = `${timestamp}${difficulty}${touristAddress}${ipfsCID}${nonce}`;
    const hash = crypto.createHash('sha256').update(data).digest('hex');

    // Take first 32 characters (16 bytes) and add 0x prefix
    const uuid = '0x' + hash.substring(0, 32);

    return uuid;
}

console.log('🔍 UUID Format Examples:\n');

// Example UUIDs based on your data
const examples = [
    {
        address: '0x1234567890123456789012345678901234567890',
        ipfsCID: 'QmSQt3doG8tJCmCmmzkoqAyCEQsouL787WNy39dyhVwD73',
        name: 'Arsh Somal'
    },
    {
        address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        ipfsCID: 'QmYdzBv7qQScE316DXJWCvBvdFu73ZgKQSU95bgNifJY4T',
        name: 'AuthTest User'
    }
];

examples.forEach((example, index) => {
    const uuid = simulateUUID(example.address, example.ipfsCID, index + 1);
    console.log(`${index + 1}. ${example.name}:`);
    console.log(`   UUID: ${uuid}`);
    console.log(`   Length: ${uuid.length} characters`);
    console.log(`   Format: 0x + ${uuid.length - 2} hex chars`);
    console.log('');
});

console.log('📋 UUID Characteristics:');
console.log('   • Always starts with "0x"');
console.log('   • Followed by 32 hexadecimal characters (0-9, a-f)');
console.log('   • Total length: 34 characters');
console.log('   • Unique for each tourist registration');
console.log('   • Generated from: timestamp + difficulty + address + IPFS CID + nonce');

console.log('\n🔗 Check your real UUIDs at:');
console.log('   Transaction 1: https://sepolia.etherscan.io/tx/0x86e6b771f8ced0c99a5c8c37234da56496c2b651117a08075752499f0c92345b');
console.log('   Transaction 2: https://sepolia.etherscan.io/tx/0x83b3e79687c98dc25f76499c6598ed2a1f215dba7ff1dd3df0dce8e364b91996');
console.log('   Look in the "Logs" section for TouristRegistered events!');