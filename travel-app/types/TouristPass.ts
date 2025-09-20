interface PassData {
  pass: {
    id: number;
    touristID: string;
    tripHash: string;
    ipfsCID: string;
    fileName: string;
    status: string;
    userId: number;
  };
  details: {
    name: string;
    startDate: string;
    endDate: string;
  };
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