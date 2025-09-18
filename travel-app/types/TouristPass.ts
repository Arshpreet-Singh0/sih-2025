export interface TouristPass {
  id: string;
  blockchainId: string;
  name: string;
  photo: string;
  documentType: 'passport' | 'aadhar';
  documentNumber: string;
  travelItinerary: string;
  startDate: string;
  endDate: string;
  emergencyContacts: EmergencyContact[];
  isActive: boolean;
  createdAt: string;
  qrCode: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phoneNumber: string;
  relationship: string;
}

export interface PassFormData {
  name: string;
  photo: string;
  documentType: 'passport' | 'aadhar';
  documentNumber: string;
  travelItinerary: string;
  startDate: string;
  endDate: string;
  emergencyContacts: EmergencyContact[];
}