// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TouristVerification {

    struct Tourist {
        string touristID;
        string tripHash;
        string ipfsCID;
        uint256 tripStart;
        uint256 tripEnd;
        address touristAddress;
        bool isActive;
        bool emergencyAccess;
    }

    struct EmergencyRequest {
        string touristID;
        address requester;
        uint256 timestamp;
        uint8 approvalCount;
        mapping(address => bool) approvals;
        bool executed;
    }

    mapping(string => Tourist) public tourists;
    mapping(address => string) public addressToTouristID;
    mapping(string => EmergencyRequest) public emergencyRequests;
    mapping(address => bool) public verificationAgents;

    address public owner;
    uint8 public constant REQUIRED_APPROVALS = 3;

    event TouristRegistered(string indexed touristID, address indexed touristAddress, string ipfsCID);
    event TripStarted(string indexed touristID, uint256 timestamp);
    event TripEnded(string indexed touristID, uint256 timestamp);
    event EmergencyAccessRequested(string indexed emergencyID, string indexed touristID, address requester);
    event EmergencyAccessApproved(string indexed emergencyID, address indexed approver);
    event EmergencyAccessGranted(string indexed emergencyID, string indexed touristID);
    event TouristVerified(string indexed touristID, address indexed verifier);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyVerificationAgent() {
        require(verificationAgents[msg.sender], "Only verification agents can call this function");
        _;
    }

    modifier onlyTourist(string memory _touristID) {
        require(tourists[_touristID].touristAddress == msg.sender, "Only tourist can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
        verificationAgents[msg.sender] = true;
    }

    function addVerificationAgent(address _agent) external onlyOwner {
        verificationAgents[_agent] = true;
    }

    function removeVerificationAgent(address _agent) external onlyOwner {
        verificationAgents[_agent] = false;
    }

    function registerTourist(
        string memory _touristID,
        string memory _tripHash,
        string memory _ipfsCID,
        uint256 _tripStart,
        uint256 _tripEnd,
        address _touristAddress
    ) external returns (string memory) {
        require(_tripStart < _tripEnd, "Invalid trip dates");
        require(bytes(_tripHash).length > 0, "Trip hash cannot be empty");
        require(bytes(_ipfsCID).length > 0, "IPFS CID cannot be empty");
        require(bytes(_touristID).length > 0, "Tourist ID cannot be empty");
        require(_touristAddress != address(0), "Invalid tourist address");
        require(tourists[_touristID].touristAddress == address(0), "Tourist ID already exists");

        tourists[_touristID] = Tourist({
            touristID: _touristID,
            tripHash: _tripHash,
            ipfsCID: _ipfsCID,
            tripStart: _tripStart,
            tripEnd: _tripEnd,
            touristAddress: _touristAddress,
            isActive: true,
            emergencyAccess: false
        });

        addressToTouristID[_touristAddress] = _touristID;

        emit TouristRegistered(_touristID, _touristAddress, _ipfsCID);
        return _touristID;
    }

    function startTrip(string memory _touristID) external onlyTourist(_touristID) {
        require(tourists[_touristID].isActive, "Tourist not active");
        require(block.timestamp >= tourists[_touristID].tripStart, "Trip not started yet");
        require(block.timestamp <= tourists[_touristID].tripEnd, "Trip has expired");

        emit TripStarted(_touristID, block.timestamp);
    }

    function endTrip(string memory _touristID) external onlyTourist(_touristID) {
        require(tourists[_touristID].isActive, "Tourist not active");

        tourists[_touristID].isActive = false;
        emit TripEnded(_touristID, block.timestamp);
    }

    function verifyTourist(string memory _touristID) external onlyVerificationAgent returns (bool) {
        require(tourists[_touristID].touristAddress != address(0), "Tourist does not exist");
        require(tourists[_touristID].isActive, "Tourist not active");
        require(block.timestamp >= tourists[_touristID].tripStart, "Trip not started");
        require(block.timestamp <= tourists[_touristID].tripEnd, "Trip has expired");

        emit TouristVerified(_touristID, msg.sender);
        return true;
    }

    function getTouristData(string memory _touristID) external view returns (
        string memory touristID,
        string memory tripHash,
        string memory ipfsCID,
        uint256 tripStart,
        uint256 tripEnd,
        address touristAddress,
        bool isActive,
        bool emergencyAccess
    ) {
        require(
            tourists[_touristID].touristAddress == msg.sender ||
            verificationAgents[msg.sender],
            "Not authorized to view tourist data"
        );

        Tourist memory tourist = tourists[_touristID];
        return (
            tourist.touristID,
            tourist.tripHash,
            tourist.ipfsCID,
            tourist.tripStart,
            tourist.tripEnd,
            tourist.touristAddress,
            tourist.isActive,
            tourist.emergencyAccess
        );
    }

    function requestEmergencyAccess(string memory _touristID, string memory _emergencyID) external onlyVerificationAgent returns (string memory) {
        require(tourists[_touristID].touristAddress != address(0), "Tourist does not exist");
        require(!tourists[_touristID].emergencyAccess, "Emergency access already granted");
        require(bytes(_emergencyID).length > 0, "Emergency ID cannot be empty");
        require(emergencyRequests[_emergencyID].requester == address(0), "Emergency ID already exists");

        EmergencyRequest storage request = emergencyRequests[_emergencyID];
        request.touristID = _touristID;
        request.requester = msg.sender;
        request.timestamp = block.timestamp;
        request.approvalCount = 1;
        request.approvals[msg.sender] = true;
        request.executed = false;

        emit EmergencyAccessRequested(_emergencyID, _touristID, msg.sender);

        if (request.approvalCount >= REQUIRED_APPROVALS) {
            _executeEmergencyAccess(_emergencyID);
        }

        return _emergencyID;
    }

    function approveEmergencyAccess(string memory _emergencyID) external onlyVerificationAgent {
        EmergencyRequest storage request = emergencyRequests[_emergencyID];
        require(!request.executed, "Emergency request already executed");
        require(!request.approvals[msg.sender], "Already approved by this agent");
        require(block.timestamp <= request.timestamp + 24 hours, "Emergency request expired");

        request.approvals[msg.sender] = true;
        request.approvalCount++;

        emit EmergencyAccessApproved(_emergencyID, msg.sender);

        if (request.approvalCount >= REQUIRED_APPROVALS) {
            _executeEmergencyAccess(_emergencyID);
        }
    }

    function _executeEmergencyAccess(string memory _emergencyID) internal {
        EmergencyRequest storage request = emergencyRequests[_emergencyID];
        require(!request.executed, "Emergency request already executed");

        request.executed = true;
        tourists[request.touristID].emergencyAccess = true;

        emit EmergencyAccessGranted(_emergencyID, request.touristID);
    }

    function getTouristByAddress(address _touristAddress) external view returns (string memory) {
        return addressToTouristID[_touristAddress];
    }

    function isTouristActive(string memory _touristID) external view returns (bool) {
        return tourists[_touristID].isActive &&
               block.timestamp >= tourists[_touristID].tripStart &&
               block.timestamp <= tourists[_touristID].tripEnd;
    }

    function hasEmergencyAccess(string memory _touristID) external view returns (bool) {
        return tourists[_touristID].emergencyAccess;
    }

    function getEmergencyRequestStatus(string memory _emergencyID) external view returns (
        string memory touristID,
        address requester,
        uint256 timestamp,
        uint8 approvalCount,
        bool executed
    ) {
        EmergencyRequest storage request = emergencyRequests[_emergencyID];
        return (
            request.touristID,
            request.requester,
            request.timestamp,
            request.approvalCount,
            request.executed
        );
    }
}