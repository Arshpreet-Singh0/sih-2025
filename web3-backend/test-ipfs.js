require('dotenv').config();
const IPFSService = require('./ipfsService');

async function testIPFS() {
    const ipfsService = new IPFSService();

    const sampleTravelData = {
        firstName: 'John',
        lastName: 'Doe',
        aadharCard: '1234-5678-9012',
        passport: 'A12345678',
        startDate: '2024-01-15',
        endDate: '2024-01-25'
    };

    try {
        console.log('Testing IPFS upload...');

        ipfsService.validateTravelData(sampleTravelData);
        console.log('✅ Data validation passed');

        const formattedData = ipfsService.formatTravelData(sampleTravelData);
        console.log('✅ Data formatted:', formattedData);

        const uploadResult = await ipfsService.uploadToIPFS(formattedData);
        console.log('✅ Upload successful:', uploadResult);

        console.log('Testing IPFS retrieval...');
        const retrievalResult = await ipfsService.getFromIPFS(uploadResult.cid);
        console.log('✅ Retrieval successful:', retrievalResult);

        console.log('\n=== Test Results ===');
        console.log('Original data:', formattedData);
        console.log('Retrieved data:', retrievalResult.data);
        console.log('Data matches:', JSON.stringify(formattedData) === JSON.stringify(retrievalResult.data));

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testIPFS();