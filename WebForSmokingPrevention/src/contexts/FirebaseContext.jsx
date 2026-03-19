import { createContext, useContext, useEffect, useState } from 'react';
import {
  apiFetch,
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth
} from '../utils/api';

const FirebaseContext = createContext(null);

export const useFirebase = () => {
  return useContext(FirebaseContext);
};

export const FirebaseProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserData = async () => {
    const response = await apiFetch('/auth/me', { auth: true });
    return response.data;
  };

  const refreshCurrentUser = async () => {
    const storedAuth = getStoredAuth();

    if (!storedAuth.token) {
      setLoading(false);
      return null;
    }

    try {
      setToken(storedAuth.token);
      const user = await getUserData();
      setCurrentUser(user);
      setStoredAuth({ token: storedAuth.token, user });
      return user;
    } catch {
      clearStoredAuth();
      setToken(null);
      setCurrentUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCurrentUser();
  }, []);

  const signup = async (email, password, userData) => {
    const response = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: userData.username,
        email,
        password,
        age: userData.age,
        gender: userData.gender,
        location: userData.location
      })
    });

    setStoredAuth({ token: response.token, user: response.user });
    setToken(response.token);
    setCurrentUser(response.user);

    return response;
  };

  const login = async (email, password) => {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    setStoredAuth({ token: response.token, user: response.user });
    setToken(response.token);
    setCurrentUser(response.user);

    return response;
  };

  const logout = () => {
    clearStoredAuth();
    setToken(null);
    setCurrentUser(null);
    return Promise.resolve();
  };

  const updateUserData = async (updates) => {
    const response = await apiFetch('/auth/updateprofile', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(updates)
    });

    const updatedUser = response.data;
    const nextToken = token || getStoredAuth().token;
    setStoredAuth({ token: nextToken, user: updatedUser });
    setCurrentUser(updatedUser);

    return updatedUser;
  };

  const unsupportedRealtimeApi = async () => {
    throw new Error('Realtime Firebase operations are disabled. Use backend APIs instead.');
  };

  const forgotPassword = async (email) => {
    await apiFetch('/auth/forgotpassword', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  };

  const resetPassword = async (token, password) => {
    const response = await apiFetch(`/auth/resetpassword/${token}`, {
      method: 'PUT',
      body: JSON.stringify({ password })
    });
    setStoredAuth({ token: response.token, user: response.user });
    setToken(response.token);
    setCurrentUser(response.user);
    return response;
  };

  const value = {
    currentUser,
    token,
    app: null,
    signup,
    login,
    logout,
    getUserData,
    updateUserData,
    refreshCurrentUser,
    forgotPassword,
    resetPassword,
    setData: unsupportedRealtimeApi,
    pushData: unsupportedRealtimeApi,
    updateData: unsupportedRealtimeApi,
    removeData: unsupportedRealtimeApi,
    subscribeToData: unsupportedRealtimeApi,
    isAuthenticated: Boolean(currentUser)
  };

  return (
    <FirebaseContext.Provider value={value}>
      {!loading && children}
    </FirebaseContext.Provider>
  );
};
