import { API_URL } from '@/constants/constant';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

export const signup = async (name: string, email: string, password: string): Promise<AuthResponse> => {
  const res = await axios.post(`${API_URL}/signup`, { name, email, password });
  return res.data;
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const res = await axios.post(`${API_URL}/login`, { email, password });
  return res.data;
};
