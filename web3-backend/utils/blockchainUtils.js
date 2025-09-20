const { ethers } = require('ethers');

class BlockchainUtils {
    constructor() {
        this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        this.contractAddress = process.env.CONTRACT_ADDRESS;

        // TouristRegistered event signature
        this.touristRegisteredTopic = ethers.id('TouristRegistered(string,address,string)');
    }

    async extractUUIDFromTransaction(transactionHash) {
        try {
            // Get transaction receipt
            const receipt = await this.provider.getTransactionReceipt(transactionHash);

            if (!receipt) {
                throw new Error('Transaction not found or not mined yet');
            }

            if (receipt.status === 0) {
                throw new Error('Transaction failed');
            }

            // Find TouristRegistered event in logs
            const touristRegisteredLog = receipt.logs.find(log =>
                log.address.toLowerCase() === this.contractAddress.toLowerCase() &&
                log.topics[0] === this.touristRegisteredTopic
            );

            if (!touristRegisteredLog) {
                throw new Error('TouristRegistered event not found in transaction logs');
            }

            // Decode the event data
            const iface = new ethers.Interface([
                'event TouristRegistered(string indexed touristID, address indexed touristAddress, string ipfsCID)'
            ]);

            const decodedEvent = iface.parseLog(touristRegisteredLog);

            return {
                touristID: decodedEvent.args.touristID,
                touristAddress: decodedEvent.args.touristAddress,
                ipfsCID: decodedEvent.args.ipfsCID,
                blockNumber: receipt.blockNumber,
                transactionHash: receipt.hash,
                gasUsed: receipt.gasUsed.toString(),
                effectiveGasPrice: receipt.effectiveGasPrice?.toString() || 'N/A'
            };

        } catch (error) {
            throw new Error(`Failed to extract UUID from transaction: ${error.message}`);
        }
    }

    async getTransactionDetails(transactionHash) {
        try {
            const [transaction, receipt] = await Promise.all([
                this.provider.getTransaction(transactionHash),
                this.provider.getTransactionReceipt(transactionHash)
            ]);

            if (!transaction) {
                throw new Error('Transaction not found');
            }

            return {
                hash: transaction.hash,
                from: transaction.from,
                to: transaction.to,
                value: ethers.formatEther(transaction.value),
                gasLimit: transaction.gasLimit.toString(),
                gasPrice: transaction.gasPrice?.toString() || 'N/A',
                nonce: transaction.nonce,
                blockNumber: transaction.blockNumber,
                blockHash: transaction.blockHash,
                status: receipt ? (receipt.status === 1 ? 'success' : 'failed') : 'pending',
                gasUsed: receipt?.gasUsed.toString() || 'N/A'
            };

        } catch (error) {
            throw new Error(`Failed to get transaction details: ${error.message}`);
        }
    }

    async getAllTouristRegisteredEvents(fromBlock = 'earliest', toBlock = 'latest') {
        try {
            const filter = {
                address: this.contractAddress,
                topics: [this.touristRegisteredTopic],
                fromBlock,
                toBlock
            };

            const logs = await this.provider.getLogs(filter);

            const iface = new ethers.Interface([
                'event TouristRegistered(string indexed touristID, address indexed touristAddress, string ipfsCID)'
            ]);

            return logs.map(log => {
                const decodedEvent = iface.parseLog(log);
                return {
                    touristID: decodedEvent.args.touristID,
                    touristAddress: decodedEvent.args.touristAddress,
                    ipfsCID: decodedEvent.args.ipfsCID,
                    blockNumber: log.blockNumber,
                    transactionHash: log.transactionHash,
                    logIndex: log.logIndex
                };
            });

        } catch (error) {
            throw new Error(`Failed to get tourist events: ${error.message}`);
        }
    }
}

module.exports = BlockchainUtils;