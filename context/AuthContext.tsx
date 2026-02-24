import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { auth, rtdb } from '../services/firebase';
import firebase from 'firebase/compat/app';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children?: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to Firebase Auth state changes
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch user details from Realtime Database
          const snapshot = await rtdb.ref(`users/${firebaseUser.uid}`).once('value');
          if (snapshot.exists()) {
            setUser(snapshot.val());
          } else {
            // Handle case where auth exists but DB profile doesn't (rare)
            setUser(null);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (userData: User) => {
    // State update is handled by onAuthStateChanged, 
    // but for immediate UI feedback we can set it here if needed.
    // However, sticking to the listener source of truth is safer.
    setUser(userData);
  };

  const logout = async () => {
    await auth.signOut();
    setUser(null);
    localStorage.removeItem('nexus_active_session');
  };

  const updateUser = async (userData: User) => {
    setUser(userData);
    // Ideally, this should update DB too, but we assume the caller handles DB update
    // We just update local state for UI responsiveness
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};