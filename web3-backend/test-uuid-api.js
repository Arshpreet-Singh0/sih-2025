require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

// Test data
const testData = {
    firstName: 'Alice',
    lastName: 'Johnson',
    aadharCard: '1234-5678-9012-3456',
    passport: 'P12345678',
    startDate: '2024-02-01',
    endDate: '2024-02-15',
    touristAddress: '0x1234567890123456789012345678901234567890'
};

let createdTouristID = null;

async function testAPI() {
    console.log('🧪 Testing UUID-based Tourist Verification API\n');

    try {
        // Test 1: Health Check
        console.log('1️⃣ Testing Health Check...');
        const healthResponse = await axios.get(`${BASE_URL}/health`);
        console.log('✅ Health Check:', healthResponse.data.success);
        console.log('📊 Features:', JSON.stringify(healthResponse.data.data.features, null, 2));
        console.log();

        // Test 2: Create Travel Record
        console.log('2️⃣ Testing Travel Record Creation...');
        const createResponse = await axios.post(`${BASE_URL}/travel/create`, testData);
        console.log('✅ Travel Record Created:', createResponse.data.success);

        if (createResponse.data.success) {
            createdTouristID = createResponse.data.data.touristID;
            console.log('🆔 Generated UUID:', createdTouristID);
            console.log('📝 IPFS CID:', createResponse.data.data.ipfsCID);
            console.log('🔗 Transaction Hash:', createResponse.data.data.transactionHash);
        }
        console.log();

        if (!createdTouristID) {
            throw new Error('Failed to create tourist record');
        }

        // Test 3: Get Tourist Data by UUID
        console.log('3️⃣ Testing Get Tourist Data by UUID...');
        const touristResponse = await axios.get(`${BASE_URL}/tourist/${createdTouristID}`);
        console.log('✅ Tourist Data Retrieved:', touristResponse.data.success);
        console.log('📋 Tourist ID:', touristResponse.data.data.touristID);
        console.log('🏠 Address:', touristResponse.data.data.touristAddress);
        console.log();

        // Test 4: Get Tourist by Address
        console.log('4️⃣ Testing Get Tourist by Address...');
        const addressResponse = await axios.get(`${BASE_URL}/tourist/address/${testData.touristAddress}`);
        console.log('✅ Tourist by Address:', addressResponse.data.success);
        console.log('🆔 Found UUID:', addressResponse.data.data.touristID);
        console.log();

        // Test 5: Check Tourist Status
        console.log('5️⃣ Testing Tourist Active Status...');
        const statusResponse = await axios.get(`${BASE_URL}/tourist/${createdTouristID}/active`);
        console.log('✅ Status Check:', statusResponse.data.success);
        console.log('🟢 Is Active:', statusResponse.data.data.isActive);
        console.log('📊 Status:', statusResponse.data.data.status);
        console.log();

        // Test 6: Get Complete Travel Details
        console.log('6️⃣ Testing Complete Travel Details...');
        const detailsResponse = await axios.get(`${BASE_URL}/travel/${createdTouristID}/details`);
        console.log('✅ Travel Details Retrieved:', detailsResponse.data.success);
        console.log('👤 Personal Details:', JSON.stringify(detailsResponse.data.data.personalDetails, null, 2));
        console.log('📅 Trip Dates:', JSON.stringify(detailsResponse.data.data.tripDates, null, 2));
        console.log();

        // Test 7: Direct IPFS Access
        console.log('7️⃣ Testing Direct IPFS Access...');
        const ipfsCID = createResponse.data.data.ipfsCID;
        const ipfsResponse = await axios.get(`${BASE_URL}/ipfs/${ipfsCID}`);
        console.log('✅ IPFS Data Retrieved:', ipfsResponse.data.success);
        console.log('📄 IPFS CID:', ipfsResponse.data.data.cid);
        console.log('🌐 Gateway URL:', ipfsResponse.data.data.gatewayURL);
        console.log();

        // Test 8: Verify Tourist
        console.log('8️⃣ Testing Tourist Verification...');
        const verifyResponse = await axios.post(`${BASE_URL}/tourist/${createdTouristID}/verify`, {});
        console.log('✅ Tourist Verified:', verifyResponse.data.success);
        console.log('✨ Verification Result:', verifyResponse.data.data.verified);
        console.log();

        console.log('🎉 All tests completed successfully!');
        console.log('📈 Summary:');
        console.log(`   - Tourist UUID: ${createdTouristID}`);
        console.log(`   - IPFS CID: ${ipfsCID}`);
        console.log(`   - Address: ${testData.touristAddress}`);

    } catch (error) {
        console.error('❌ Test failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
    }
}

// Test validation functions
async function testValidation() {
    console.log('\\n🔍 Testing Validation...');

    try {
        // Test invalid UUID
        console.log('Testing invalid UUID...');
        await axios.get(`${BASE_URL}/tourist/invalid-uuid`);
    } catch (error) {
        console.log('✅ Invalid UUID rejected:', error.response.status === 400);
    }

    try {
        // Test invalid address
        console.log('Testing invalid address...');
        await axios.get(`${BASE_URL}/tourist/address/invalid-address`);
    } catch (error) {
        console.log('✅ Invalid address rejected:', error.response.status === 400);
    }

    try {
        // Test incomplete travel data
        console.log('Testing incomplete travel data...');
        await axios.post(`${BASE_URL}/travel/create`, { firstName: 'Test' });
    } catch (error) {
        console.log('✅ Incomplete data rejected:', error.response.status === 400);
    }
}

if (require.main === module) {
    console.log('Starting API tests...');
    console.log('Make sure the server is running on port 3000\\n');

    setTimeout(async () => {
        await testAPI();
        await testValidation();
        console.log('\\n✨ Testing complete!');
    }, 1000);
}

module.exports = { testAPI, testValidation };