import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('lifetrax_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      // Check for main admin credentials
      if (credentials.email === 'lifetraxadmin@mail.com' && credentials.password === 'lifetrsx@123') {
        const mockUser = {
          id: '1',
          email: credentials.email,
          name: 'LifeTrax Admin',
          role: 'admin',
          hospital: 'Kerala Health Department',
          licenseNumber: 'ADMIN001',
          permissions: ['add_migrant', 'add_hospital', 'manage_camps', 'view_hotspots', 'manage_users']
        };
        
        setUser(mockUser);
        localStorage.setItem('lifetrax_user', JSON.stringify(mockUser));
        return { success: true, user: mockUser };
      }
      
      // Mock doctor credentials for testing
      const mockUser = {
        id: Date.now().toString(),
        email: credentials.email,
        name: 'Dr. ' + credentials.email.split('@')[0],
        role: 'doctor',
        hospital: 'Government Medical College, Kerala',
        licenseNumber: 'KER' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        permissions: ['view_migrants', 'update_health_records', 'view_camps', 'view_hotspots']
      };
      
      setUser(mockUser);
      localStorage.setItem('lifetrax_user', JSON.stringify(mockUser));
      return { success: true, user: mockUser };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      // TODO: Replace with actual API call
      const newUser = {
        id: Date.now().toString(),
        ...userData,
        role: 'doctor',
        permissions: ['view_migrants', 'update_health_records', 'view_camps', 'view_hotspots']
      };
      
      setUser(newUser);
      localStorage.setItem('lifetrax_user', JSON.stringify(newUser));
      return { success: true, user: newUser };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lifetrax_user');
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};