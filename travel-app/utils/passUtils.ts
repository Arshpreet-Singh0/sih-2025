import { TouristPass, PassFormData } from '@/types/TouristPass';

// Generate a blockchain-like unique ID
export const generateBlockchainId = (): string => {
  const chars = '0123456789abcdef';
  let result = '0x';
  for (let i = 0; i < 40; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
};

// Generate QR code data
export const generateQRCodeData = (pass: TouristPass): string => {
  return JSON.stringify({
    id: pass.id,
    blockchainId: pass.blockchainId,
    name: pass.name,
    documentType: pass.documentType,
    documentNumber: pass.documentNumber,
    startDate: pass.startDate,
    endDate: pass.endDate,
    isActive: pass.isActive,
    verificationUrl: `https://tourist-safety.gov.in/verify/${pass.blockchainId}`,
  });
};

// Create tourist pass from form data
export const createTouristPass = (formData: PassFormData): TouristPass => {
  const id = Date.now().toString();
  const blockchainId = generateBlockchainId();
  
  const pass: TouristPass = {
    id,
    blockchainId,
    name: formData.name,
    photo: formData.photo,
    documentType: formData.documentType,
    documentNumber: formData.documentNumber,
    travelItinerary: formData.travelItinerary,
    startDate: formData.startDate,
    endDate: formData.endDate,
    emergencyContacts: formData.emergencyContacts,
    isActive: true,
    createdAt: new Date().toISOString(),
    qrCode: '',
  };

  // Generate QR code data
  pass.qrCode = generateQRCodeData(pass);
  
  return pass;
};

// Check if pass is active
export const isPassActive = (pass: TouristPass): boolean => {
  const now = new Date();
  const endDate = new Date(pass.endDate);
  return endDate > now && pass.isActive;
};

// Get days remaining
export const getDaysRemaining = (pass: TouristPass): number => {
  const now = new Date();
  const endDate = new Date(pass.endDate);
  const diffTime = endDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};