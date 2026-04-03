import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { signalRService } from '../services/signalr';

interface UserProfile {
  id: number;
  username: string;
  role: string;
}

interface AuthContextData {
  isLoading: boolean;
  userToken: string | null;
  profile: UserProfile | null;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        setUserToken(token);
        // Will fetch profile but don't block
        api.get('/auth/profile').then(res => setProfile(res.data)).catch(console.error);
        signalRService.startConnection();
      }
    } catch (e) {
      console.error('Failed to load token', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: any) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', data);
      // Depending on API response, assuming res.data.token or direct string
      const token = typeof res.data === 'string' ? res.data : res.data?.token;
      if (token) {
        await AsyncStorage.setItem('userToken', token);
        setUserToken(token);
        await fetchProfile();
        signalRService.startConnection();
      } else {
        throw new Error('No token returned');
      }
    } catch (err: any) {
      console.error(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      await api.post('/auth/register', data);
    } catch (err: any) {
      console.error(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('userToken');
      setUserToken(null);
      setProfile(null);
      signalRService.stopConnection();
    } catch (e) {
      console.error('Logout error', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setProfile(res.data);
    } catch (e) {
      console.error('Fetch profile error', e);
    }
  };

  return (
    <AuthContext.Provider value={{ isLoading, userToken, profile, login, register, logout, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
