# Tourist Verification Web2 Backend

A Node.js Express backend for interacting with the TouristVerification smart contract.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Copy `.env.example` to `.env` and fill in your values:
```
PRIVATE_KEY=your_private_key_here
RPC_URL=https://sepolia.infura.io/v3/your_infura_project_id
CONTRACT_ADDRESS=your_deployed_contract_address_here
PORT=3000
NODE_ENV=development
```

3. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

## API Endpoints

### Getter Endpoints (Read Data)

- `GET /api/health` - Health check
- `GET /api/tourist/:touristID` - Get tourist data by ID
- `GET /api/tourist/address/:address` - Get tourist ID by Ethereum address
- `GET /api/tourist/:touristID/active` - Check if tourist is active

### Setter Endpoints (Write Data)

- `POST /api/tourist/register` - Register a new tourist
- `POST /api/tourist/:touristID/verify` - Verify a tourist

## Example Usage

### Get Tourist Data
```bash
curl http://localhost:3000/api/tourist/1
```

### Register Tourist
```bash
curl -X POST http://localhost:3000/api/tourist/register \
  -H "Content-Type: application/json" \
  -d '{
    "tripHash": "hash123",
    "ipfsCID": "QmTest123",
    "tripStart": 1640995200,
    "tripEnd": 1641081600,
    "touristAddress": "0x742d35Cc6C4C4D2C8e72B19ca7A45e0Fd0b4B3e8"
  }'
```

### Verify Tourist
```bash
curl -X POST http://localhost:3000/api/tourist/1/verify
```

## Security Notes

- Keep your private key secure and never commit it to version control
- Use environment variables for sensitive configuration
- The backend uses your private key to sign all transactions