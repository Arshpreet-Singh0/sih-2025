const validateUUID = (uuid) => {
    if (!uuid || typeof uuid !== 'string') {
        return false;
    }

    // Check for TID format (TID- followed by 16 hex chars, dash, then 16 hex chars)
    const tidPattern = /^TID-[a-fA-F0-9]{16}-[a-fA-F0-9]{16}$/;

    // Check for legacy hex string format (0x followed by 32 hex characters)
    const hexPattern = /^0x[a-fA-F0-9]{32}$/;

    return tidPattern.test(uuid) || (hexPattern.test(uuid) && uuid.length === 34);
};

const validateEthereumAddress = (address) => {
    if (!address || typeof address !== 'string') {
        return false;
    }

    // Check for valid Ethereum address format
    const ethPattern = /^0x[a-fA-F0-9]{40}$/;
    return ethPattern.test(address) && address.length === 42;
};

const validateDate = (dateString) => {
    if (!dateString) return false;

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
};

const validateDateRange = (startDate, endDate) => {
    if (!validateDate(startDate) || !validateDate(endDate)) {
        return false;
    }

    return new Date(startDate) < new Date(endDate);
};

const validateTravelData = (data, requireAddress = false) => {
    const errors = [];

    // Required fields
    if (!data.firstName || data.firstName.trim() === '') {
        errors.push('First name is required');
    }
    if (!data.imageurl) {
        errors.push('Image is required');
    }

    if (!data.startDate) {
        errors.push('Start date is required');
    } else if (!validateDate(data.startDate)) {
        errors.push('Invalid start date format');
    }

    if (!data.endDate) {
        errors.push('End date is required');
    } else if (!validateDate(data.endDate)) {
        errors.push('Invalid end date format');
    }

    if (data.startDate && data.endDate && !validateDateRange(data.startDate, data.endDate)) {
        errors.push('Start date must be before end date');
    }

    // Optional address validation
    if (requireAddress) {
        if (!data.touristAddress || !validateEthereumAddress(data.touristAddress)) {
            errors.push('Valid Ethereum address is required');
        }
    } else if (data.touristAddress && !validateEthereumAddress(data.touristAddress)) {
        errors.push('Invalid Ethereum address format (if provided)');
    }

    // Optional fields validation
    if (data.aadharCard && (data.aadharCard.trim() === '' || data.aadharCard.length < 12)) {
        errors.push('Invalid Aadhar card format');
    }

    if (data.passport && data.passport.trim() === '') {
        errors.push('Invalid passport format');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

module.exports = {
    validateUUID,
    validateEthereumAddress,
    validateDate,
    validateDateRange,
    validateTravelData
};