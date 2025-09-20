const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();
const { PrismaClient } = require('./generated/prisma/client');
const isAuthenticated = require('./middlewares/isAuthenticated');
const prisma = new PrismaClient();
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");


const ContractService = require('./contractService');
const IPFSService = require('./ipfsService');
const BlockchainUtils = require('./utils/blockchainUtils');
const { validateUUID, validateEthereumAddress, validateTravelData } = require('./utils/validators');
const { successResponse, errorResponse, validationErrorResponse, notFoundResponse } = require('./utils/responseHelper');
const { default: axios } = require('axios');

const app = express();
const contractService = new ContractService();
const ipfsService = new IPFSService();
const blockchainUtils = new BlockchainUtils();

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

app.get('/api/tourist/:touristID', async (req, res) => {
    try {
        const { touristID } = req.params;

        if (!validateUUID(touristID)) {
            const error = validationErrorResponse(['Invalid tourist UUID format']);
            return res.status(error.statusCode).json(error);
        }

        const touristData = await contractService.getTouristData(touristID);

        if (!touristData.touristAddress || touristData.touristAddress === '0x0000000000000000000000000000000000000000') {
            const error = notFoundResponse('Tourist');
            return res.status(error.statusCode).json(error);
        }

        res.json(successResponse(touristData, 'Tourist data retrieved successfully'));
    } catch (error) {
        console.error('Error getting tourist data:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/tourist/address/:address', async (req, res) => {
    try {
        const { address } = req.params;

        if (!validateEthereumAddress(address)) {
            const error = validationErrorResponse(['Invalid Ethereum address format']);
            return res.status(error.statusCode).json(error);
        }

        const touristID = await contractService.getTouristByAddress(address);

        if (!touristID || touristID.trim() === '') {
            const error = notFoundResponse('Tourist with this address');
            return res.status(error.statusCode).json(error);
        }

        res.json(successResponse({ touristID, address }, 'Tourist ID retrieved successfully'));
    } catch (error) {
        console.error('Error getting tourist by address:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/tourist/:touristID/active', async (req, res) => {
    try {
        const { touristID } = req.params;

        if (!validateUUID(touristID)) {
            const error = validationErrorResponse(['Invalid tourist UUID format']);
            return res.status(error.statusCode).json(error);
        }

        const isActive = await contractService.isTouristActive(touristID);

        res.json(successResponse({
            touristID,
            isActive,
            status: isActive ? 'active' : 'inactive'
        }, 'Tourist status retrieved successfully'));
    } catch (error) {
        console.error('Error checking tourist active status:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/travel/:touristID/details', async (req, res) => {
    try {
        const { touristID } = req.params;

        if (!validateUUID(touristID)) {
            const error = validationErrorResponse(['Invalid tourist UUID format']);
            return res.status(error.statusCode).json(error);
        }

        const touristData = await contractService.getTouristData(touristID);

        if (!touristData.touristAddress || touristData.touristAddress === '0x0000000000000000000000000000000000000000') {
            const error = notFoundResponse('Tourist');
            return res.status(error.statusCode).json(error);
        }

        if (!touristData.ipfsCID) {
            const error = notFoundResponse('IPFS data for this tourist');
            return res.status(error.statusCode).json(error);
        }

        const ipfsData = await ipfsService.getFromIPFS(touristData.ipfsCID);

        const responseData = {
            touristID,
            blockchainData: {
                tripHash: touristData.tripHash,
                ipfsCID: touristData.ipfsCID,
                tripStart: touristData.tripStart,
                tripEnd: touristData.tripEnd,
                touristAddress: touristData.touristAddress,
                isActive: touristData.isActive,
                emergencyAccess: touristData.emergencyAccess
            },
            personalDetails: ipfsData.data,
            ipfsGatewayURL: `${ipfsService.gatewayURL}/${touristData.ipfsCID}`,
            tripDates: {
                startDate: new Date(parseInt(touristData.tripStart) * 1000).toISOString(),
                endDate: new Date(parseInt(touristData.tripEnd) * 1000).toISOString()
            }
        };

        res.json(successResponse(responseData, 'Complete travel details retrieved successfully'));
    } catch (error) {
        console.error('Error getting travel details:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/ipfs/:cid', async (req, res) => {
    try {
        const { cid } = req.params;

        if (!cid || cid.trim() === '') {
            const error = validationErrorResponse(['IPFS CID is required']);
            return res.status(error.statusCode).json(error);
        }

        const ipfsData = await ipfsService.getFromIPFS(cid);

        const responseData = {
            cid,
            data: ipfsData.data,
            gatewayURL: `${ipfsService.gatewayURL}/${cid}`,
            retrievedAt: new Date().toISOString()
        };

        res.json(successResponse(responseData, 'IPFS data retrieved successfully'));
    } catch (error) {
        console.error('Error retrieving IPFS data:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});
app.post('/api/travel/create', isAuthenticated, async (req, res) => {
    try {
        const travelData = req.body;
        const userId = req.userId; // assuming isAuthenticated middleware sets req.user

        // Validate input data
        const validation = validateTravelData(travelData, false);
        console.log(req.body.imageurl);
        
        if (!validation.isValid) {
            const error = validationErrorResponse(validation.errors);
            console.log(error);
            
            return res.status(error.statusCode).json(error);
        }

        // ✅ Check if active pass exists for this user
        const existingActivePass = await prisma.touristPass.findFirst({
            where: {
                userId
            }
        });

        console.log(existingActivePass);
        

        if (existingActivePass) {
            return res.status(400).json(
                errorResponse('An active tourist pass already exists. Please complete or close it before creating a new one.')
            );
        }

        // Format and upload to IPFS
        const formattedData = ipfsService.formatTravelData(travelData);

        // Generate tourist ID
        const touristID = ipfsService.generateTouristID(formattedData);

        // Upload to IPFS
        const ipfsResult = await ipfsService.uploadToIPFS(formattedData);

        // Generate trip hash
        const tripHash = require('crypto')
            .createHash('sha256')
            .update(JSON.stringify(formattedData))
            .digest('hex');

        if (!userId) {
  const error = validationErrorResponse(["User ID missing from token"]);
  return res.status(error.statusCode).json(error);
}

        // ✅ Save in DB
        const newPass = await prisma.touristPass.create({
            data: {
                touristID,
                tripHash,
                ipfsCID: ipfsResult.cid,
                fileName: ipfsResult.fileName,
                status: 'active',
                userId,
                emergencyContacts: {
                    create: travelData.emergencyContacts?.map(contact => ({
                        name: contact.name,
                        phone: contact.phone,
                        relation: contact.relation
                    })) || []
                }
            },
            include: { emergencyContacts: true }
        });

        let responseData = {
            touristID,
            tripHash,
            ipfsCID: ipfsResult.cid,
            ipfsGatewayURL: ipfsResult.gatewayURL,
            fileName: ipfsResult.fileName,
            personalDetails: formattedData,
            tripDates: {
                startDate: travelData.startDate,
                endDate: travelData.endDate
            },
            mode: 'ipfs-only',
            dbRecord: newPass
        };

        // If Ethereum address is provided, try blockchain registration
        if (travelData.touristAddress && validateEthereumAddress(travelData.touristAddress)) {
            try {
                const contractResult = await contractService.registerTourist(
                    touristID,
                    tripHash,
                    ipfsResult.cid,
                    Math.floor(new Date(travelData.startDate).getTime() / 1000),
                    Math.floor(new Date(travelData.endDate).getTime() / 1000),
                    travelData.touristAddress
                );

                responseData = {
                    ...responseData,
                    transactionHash: contractResult.transactionHash,
                    blockNumber: contractResult.blockNumber,
                    touristAddress: travelData.touristAddress,
                    mode: 'blockchain-integrated'
                };
            } catch (blockchainError) {
                console.warn('Blockchain registration failed, continuing with IPFS-only:', blockchainError.message);
                responseData.blockchainError = blockchainError.message;
                responseData.mode = 'ipfs-only-blockchain-failed';
            }
        }

        const statusCode = responseData.mode === 'blockchain-integrated' ? 201 : 200;
        const message =
            responseData.mode === 'blockchain-integrated'
                ? 'Travel record created and registered on blockchain successfully'
                : 'Travel record created and stored on IPFS + DB successfully';

        res.status(statusCode).json(successResponse(responseData, message));
    } catch (error) {
        console.error('Error creating travel record:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.post('/api/tourist/register', async (req, res) => {
    try {
        const { touristID, tripHash, ipfsCID, tripStart, tripEnd, touristAddress } = req.body;

        if (!touristID || !tripHash || !ipfsCID || !tripStart || !tripEnd || !touristAddress) {
            return res.status(400).json({
                success: false,
                error: 'All fields are required: touristID, tripHash, ipfsCID, tripStart, tripEnd, touristAddress'
            });
        }

        if (!touristAddress.startsWith('0x')) {
            return res.status(400).json({
                success: false,
                error: 'Invalid Ethereum address format'
            });
        }

        if (tripStart >= tripEnd) {
            return res.status(400).json({
                success: false,
                error: 'Trip start time must be before trip end time'
            });
        }

        const result = await contractService.registerTourist(
            touristID,
            tripHash,
            ipfsCID,
            parseInt(tripStart),
            parseInt(tripEnd),
            touristAddress
        );

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error registering tourist:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/tourist/:touristID/verify', async (req, res) => {
    try {
        const { touristID } = req.params;
        console.log(touristID);
        

        // if (!validateUUID(touristID)) {
        //     const error = validationErrorResponse(['Invalid tourist UUID format']);
        //     return res.status(error.statusCode).json(error);
        // }

        // const result = await contractService.verifyTourist(touristID);

        // const responseData = {
        //     touristID,
        //     verified: result,
        //     transactionHash: result.transactionHash,
        //     blockNumber: result.blockNumber,
        //     verificationTimestamp: new Date().toISOString()
        // };

         const pass = await prisma.touristPass.findFirst({
            where: {
                touristID
            }
        });

        if(!pass){
            return res.json({message : "no pass exist"});
        }
        console.log(pass);
        

        const ipfsData = await ipfsService.getFromIPFS(pass.ipfsCID);



        const responseData = {
            cid : pass.ipfsCID,
            data: ipfsData.data,
            gatewayURL: `${ipfsService.gatewayURL}/${pass?.ipfsCID}`,
            retrievedAt: new Date().toISOString()
        };


        res.json({pass, deatails : {
            name : `${ipfsData.data?.firstName} ${ipfsData.data?.lastName}`,
            startDate : ipfsData.data.startDate,
            endDate : ipfsData.data.endDate
        }});
    } catch (error) {
        console.error('Error verifying tourist:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});
app.get('/api/tourist', isAuthenticated, async (req, res) => {
    try {
        const userId = req.userId;
        

        // if (!validateUUID(touristID)) {
        //     const error = validationErrorResponse(['Invalid tourist UUID format']);
        //     return res.status(error.statusCode).json(error);
        // }

        // const result = await contractService.verifyTourist(touristID);

        // const responseData = {
        //     touristID,
        //     verified: result,
        //     transactionHash: result.transactionHash,
        //     blockNumber: result.blockNumber,
        //     verificationTimestamp: new Date().toISOString()
        // };

         const pass = await prisma.touristPass.findFirst({
            where: {
                userId
            }
        });

        console.log(pass);
        

        if(!pass){
            return res.json({message : "no pass exist", success : false});
        }
        console.log(pass);
        

        const ipfsData = await ipfsService.getFromIPFS(pass.ipfsCID);



        const responseData = {
            cid : pass.ipfsCID,
            data: ipfsData.data,
            gatewayURL: `${ipfsService.gatewayURL}/${pass?.ipfsCID}`,
            retrievedAt: new Date().toISOString()
        };


     res.json({
  pass: {
    ...pass
  },
  details: {
    name: `${ipfsData.data?.firstName} ${ipfsData.data?.lastName}`,
    startDate: ipfsData.data.startDate,
    endDate: ipfsData.data.endDate
  },
  success: true
});


    } catch (error) {
        console.error('Error verifying tourist:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});
// Blockchain UUID extraction endpoints
app.get('/api/transaction/:txHash/uuid', async (req, res) => {
    try {
        const { txHash } = req.params;

        if (!txHash || txHash.trim() === '' || !txHash.startsWith('0x')) {
            const error = validationErrorResponse(['Valid transaction hash is required (0x...)']);
            return res.status(error.statusCode).json(error);
        }

        const uuidData = await blockchainUtils.extractUUIDFromTransaction(txHash);

        res.json(successResponse(uuidData, 'UUID extracted from transaction successfully'));
    } catch (error) {
        console.error('Error extracting UUID from transaction:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/transaction/:txHash/details', async (req, res) => {
    try {
        const { txHash } = req.params;

        if (!txHash || txHash.trim() === '' || !txHash.startsWith('0x')) {
            const error = validationErrorResponse(['Valid transaction hash is required (0x...)']);
            return res.status(error.statusCode).json(error);
        }

        const transactionData = await blockchainUtils.getTransactionDetails(txHash);

        res.json(successResponse(transactionData, 'Transaction details retrieved successfully'));
    } catch (error) {
        console.error('Error getting transaction details:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/blockchain/events', async (req, res) => {
    try {
        const { fromBlock = 'earliest', toBlock = 'latest' } = req.query;

        const events = await blockchainUtils.getAllTouristRegisteredEvents(fromBlock, toBlock);

        const responseData = {
            events,
            count: events.length,
            fromBlock,
            toBlock
        };

        res.json(successResponse(responseData, 'Tourist registration events retrieved successfully'));
    } catch (error) {
        console.error('Error getting tourist events:', error);
        const errorRes = errorResponse(error);
        res.status(errorRes.statusCode).json(errorRes);
    }
});

app.get('/api/health', (req, res) => {
    const healthData = {
        status: 'healthy',
        version: '2.0.0',
        features: {
            uuidSupport: true,
            ipfsIntegration: true,
            blockchainIntegration: true,
            transactionTracking: true
        },
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    };

    res.json(successResponse(healthData, 'Tourist Verification API is running'));
});

const s3 = new S3Client({
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

app.post('/url', async (req, res) => {
  try {
    const { label, type } = req.body; // expecting one file info { label, type }
    console.log(req.body);
    

    if (!label || !type) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const command = new PutObjectCommand({
      Bucket: "fellowship-vlsid-bucket",
      Key: label,
      ContentType: type,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 600 });

    // final URL is the S3 object link (without presigned query params)
    const finalUrl = `https://${"fellowship-vlsid-bucket"}.s3.amazonaws.com/${label}`;
    console.log(uploadUrl);
    console.log(finalUrl);
    
    

    return res.json({
      uploadUrl, // use this to PUT the file
      finalUrl,  // store this in DB for later access
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error generating presigned URL" });
  }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Tourist Verification API server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
