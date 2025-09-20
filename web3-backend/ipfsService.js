const axios = require('axios');
const FormData = require('form-data');
const crypto = require('crypto');

class IPFSService {
    constructor() {
        this.apiKey = process.env.QUICKNODE_API_KEY || 'QN_511668521062437c8e33cf35aa07870a';
        this.baseURL = 'https://api.quicknode.com/ipfs/rest/v1';
        this.gatewayURL = 'https://travel-tourism.quicknode-ipfs.com/ipfs';
    }

    generateTouristID(personalData) {
        const timestamp = Date.now();
        const randomBytes = crypto.randomBytes(8).toString('hex');
        const dataHash = crypto
            .createHash('sha256')
            .update(JSON.stringify(personalData) + timestamp)
            .digest('hex')
            .substring(0, 16);

        return `TID-${dataHash}-${randomBytes}`;
    }

    async uploadToIPFS(data) {
        try {
            const jsonData = JSON.stringify(data, null, 2);
            const formData = new FormData();

            const fileName = `travel-data-${Date.now()}.json`;

            formData.append('Body', Buffer.from(jsonData), fileName);
            formData.append('Key', fileName);
            formData.append('ContentType', 'application/json');

            const response = await axios.post(`${this.baseURL}/s3/put-object`, formData, {
                headers: {
                    'x-api-key': this.apiKey,
                    ...formData.getHeaders()
                }
            });

            return {
                success: true,
                cid: response.data.pin.cid,
                size: response.data.pin.size,
                fileName: fileName,
                gatewayURL: `${this.gatewayURL}/${response.data.pin.cid}`
            };
        } catch (error) {
            console.error('IPFS upload error:', error.response?.data || error.message);
            throw new Error(`Failed to upload to IPFS: ${error.response?.data?.message || error.message}`);
        }
    }

    async getFromIPFS(cid) {
        try {
            const response = await axios.get(`${this.gatewayURL}/${cid}`, {
                timeout: 10000
            });

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('IPFS retrieval error:', error.message);
            throw new Error(`Failed to retrieve from IPFS: ${error.message}`);
        }
    }

    validateTravelData(data) {
        const required = ['firstName', 'lastName', 'startDate', 'endDate'];
        const missing = required.filter(field => !data[field]);

        if (missing.length > 0) {
            throw new Error(`Missing required fields: ${missing.join(', ')}`);
        }

        if (new Date(data.startDate) >= new Date(data.endDate)) {
            throw new Error('Start date must be before end date');
        }

        return true;
    }

    formatTravelData(data) {
        const formattedData = {
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            startDate: data.startDate,
            endDate: data.endDate,
            createdAt: new Date().toISOString()
        };

        if (data.aadharCard) {
            formattedData.aadharCard = data.aadharCard.trim();
        }

        if (data.passport) {
            formattedData.passport = data.passport.trim();
        }

        return formattedData;
    }
}

module.exports = IPFSService;