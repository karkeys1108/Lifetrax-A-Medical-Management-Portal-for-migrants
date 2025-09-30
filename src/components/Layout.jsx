import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Calendar, 
  User, 
  LogOut,
  Activity,
  Menu,
  Bell,
  MapPin
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      path: '/dashboard',
      allowedRoles: ['admin', 'doctor']
    },
    { 
      icon: Users, 
      label: 'Migrants', 
      path: '/migrants',
      allowedRoles: ['admin', 'doctor']
    },
    { 
      icon: Building2, 
      label: 'Hospitals', 
      path: '/hospitals',
      allowedRoles: ['admin', 'doctor']
    },
    { 
      icon: Calendar, 
      label: 'Medical Camps', 
      path: '/camps',
      allowedRoles: ['admin', 'doctor']
    },
    { 
      icon: MapPin, 
      label: 'Hotspots', 
      path: '/hotspots',
      allowedRoles: ['admin', 'doctor']
    }
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.allowedRoles.includes(user?.role)
  );

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">
        {/* Professional Sidebar Navigation */}
        <nav className="w-64 bg-white border-r border-gray-200 shadow-lg min-h-screen fixed left-0 top-0 z-30 hidden lg:block">
          <div className="p-6">
            {/* Navigation Brand */}
            <div className="mb-8 pb-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-gray-800 font-bold text-lg">LifeTrax</h2>
                  <p className="text-gray-500 text-xs">Medical Management</p>
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <div className="space-y-2">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-300 group ${
                      isActive
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                        : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-green-600'}`} />
                    <span className="font-medium">{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* User Profile Section */}
            <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
              <div className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50">
                <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">{user?.name?.charAt(0) || 'U'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-800 text-sm font-medium truncate">{user?.name}</p>
                  <p className="text-gray-500 text-xs">{user?.role}</p>
                </div>
              </div>
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Compact Sidebar for Medium Screens */}
        <nav className="w-16 bg-white border-r border-gray-200 shadow-lg min-h-screen fixed left-0 top-0 z-30 hidden md:block lg:hidden">
          <div className="p-4 flex flex-col h-full">
            <div className="flex-1 space-y-3">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <div key={item.path} className="relative group">
                    <button
                      onClick={() => handleNavigation(item.path)}
                      className={`w-full flex items-center justify-center p-3 rounded-xl transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                          : 'text-gray-500 hover:bg-green-50 hover:text-green-600'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </button>
                    
                    {/* Tooltip */}
                    <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-3 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl">
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* User Profile & Logout */}
            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div className="relative group">
                <div className="w-full flex items-center justify-center p-3 rounded-xl bg-gray-50">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">{user?.name?.charAt(0) || 'U'}</span>
                  </div>
                </div>
                <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-3 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl">
                  {user?.name} ({user?.role})
                </div>
              </div>
              
              <div className="relative group">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center p-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300"
                >
                  <LogOut className="h-6 w-6" />
                </button>
                <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-3 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl">
                  Logout
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content - Professional Layout */}
        <main className="flex-1 bg-gray-50 overflow-hidden ml-0 md:ml-16 lg:ml-64 transition-all duration-300 w-full">
          <div className="min-h-screen p-3 sm:p-4 md:p-4 lg:p-6 pb-20 md:pb-8 w-full max-w-none">
            <div className="w-full h-full">
              <div className="space-y-4 sm:space-y-6 w-full">
                {children}
              </div>
            </div>
          </div>
        </main>

        {/* Professional Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 shadow-2xl z-50 safe-area-inset-bottom">
          <div className="flex justify-around py-2 px-1 max-w-md mx-auto">
            {filteredMenuItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex flex-col items-center justify-center p-2 sm:p-3 rounded-xl transition-all duration-300 min-w-0 flex-1 mx-0.5 ${
                    isActive
                      ? 'bg-gradient-to-t from-green-500 to-green-400 text-white shadow-lg'
                      : 'text-gray-600 hover:text-green-500 hover:bg-green-50'
                  }`}
                >
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                  <span className={`text-xs mt-1 font-medium truncate max-w-full ${isActive ? 'text-white' : 'text-gray-600'}`}>
                    {item.label.split(' ')[0]}
                  </span>
                  {isActive && <div className="w-1 h-1 bg-white rounded-full mt-0.5"></div>}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Layout;