import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WEB3_API_URL } from '@/constants/constant';
import axios from 'axios';

interface Pass {
  id: number;
  touristID: string;
  tripHash: string;
  ipfsCID: string;
  fileName: string;
  status: string;
  userId: number;
}

interface PassDetails {
  name: string;
  startDate: string;
  endDate: string;
}

interface PassData {
  pass: Pass;
  details: PassDetails; // keeping your key spelling same as API
}

interface PassContextType {
  passData: PassData | null;
  fetchPass: () => Promise<void>;
  clearPass: () => Promise<void>;
}

export const PassContext = createContext<PassContextType | undefined>(
  undefined
);

export const PassProvider = ({ children }: { children: ReactNode }) => {
  const [passData, setPassData] = useState<PassData | null>(null);

//   Load pass from storage on app start
  useEffect(() => {
    // const loadPass = async () => {
    //   const storedPass = await AsyncStorage.getItem('passData');
    //   if (storedPass) {
    //     setPassData(JSON.parse(storedPass));
    //   }
    // };
    fetchPass();
  }, []);

  // Fetch pass from backend
  const fetchPass = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) return;
      const res = await axios.get(`${WEB3_API_URL}/api/tourist`, {
        headers: { Authorization: `Bearer ${storedToken}` },
      });
      
      if(res.data?.success){
        setPassData(res?.data);
      }
      console.log(res?.data);
      
    //   await AsyncStorage.setItem('passData', JSON.stringify(res?.data?.pass));
    } catch (error) {
      console.error('Error fetching pass:', error);
    }
  };

  // Clear pass from storage
  const clearPass = async () => {
    console.log("ouyjghvyj");
    
    setPassData(null);
    await AsyncStorage.removeItem('passData');
  };

  return (
    <PassContext.Provider value={{ passData, fetchPass, clearPass }}>
      {children}
    </PassContext.Provider>
  );
};
