// src/layouts/SuperAdminLayout.tsx - PRODUCTION READY LAYOUT

import React, { useState } from 'react';
import { 
  Bars3Icon, 
  XMarkIcon,
  BuildingOfficeIcon,
  UsersIcon,
  ChartBarIcon,
  CreditCardIcon,
  Cog6ToothIcon,
  GlobeAltIcon,
  ServerIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SuperAdminLayoutProps {
  children: React.ReactNode;
}

const SuperAdminLayout: React.FC<SuperAdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  // ✅ Super Admin Navigation with SurveyJS Pro Features
  const navigation = [
    { 
      name: 'System Dashboard', 
      href: '/super-admin', 
      icon: ChartBarIcon,
      description: 'Platform overview & KPIs'
    },
    { 
      name: 'Organizations', 
      href: '/super-admin/organizations', 
      icon: BuildingOfficeIcon,
      description: 'Manage all organizations'
    },
    { 
      name: 'Users Management', 
      href: '/super-admin/users', 
      icon: UsersIcon,
      description: 'Cross-organization user control'
    },
    // { 
    //   name: 'System Analytics', 
    //   href: '/super-admin/analytics', 
    //   icon: ChartBarIcon,
    //   description: 'Platform-wide insights'
    // },
    { 
      name: 'Plans & Billing', 
      href: '/super-admin/plans', 
      icon: CreditCardIcon,
      description: 'Subscription management'
    },
    // { 
    //   name: 'System Settings', 
    //   href: '/super-admin/settings', 
    //   icon: Cog6ToothIcon,
    //   description: 'Global configurations'
    // },
    // { 
    //   name: 'API Management', 
    //   href: '/super-admin/api', 
    //   icon: ServerIcon,
    //   description: 'API keys & monitoring'
    // },
  ];

  const isCurrentPath = (href: string) => {
    if (href === '/super-admin') {
      return location.pathname === '/super-admin';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex overflow-hidden">
      {/* ✅ Mobile Sidebar Overlay */}
      <div className={`${sidebarOpen ? 'block' : 'hidden'} fixed inset-0 z-40 md:hidden`}>
        <div className="fixed inset-0 bg-slate-900 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
      </div>

      {/* ✅ Sidebar with Premium Purple Gradient */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-purple-900 via-purple-800 to-indigo-900 transform md:translate-x-0 md:static md:inset-0 transition duration-300 ease-in-out md:transition-none shadow-2xl`}>
        
        {/* ✅ Header */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-purple-700">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                <ShieldCheckIcon className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-3">
              <h1 className="text-xl font-bold text-white">Super Admin</h1>
              <p className="text-purple-200 text-sm">System Control Panel</p>
            </div>
          </div>
          <button
            className="md:hidden rounded-lg text-purple-200 hover:text-white hover:bg-purple-700 focus:outline-none focus:bg-purple-700 p-2 transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* ✅ Navigation */}
        <nav className="mt-6 flex-1 px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const current = isCurrentPath(item.href);
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`${
                  current
                    ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white border-r-4 border-yellow-400 shadow-lg'
                    : 'text-purple-200 hover:bg-gradient-to-r hover:from-purple-700 hover:to-purple-600 hover:text-white'
                } group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 transform hover:scale-105`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className={`${current ? 'text-yellow-300' : 'text-purple-400 group-hover:text-purple-200'} mr-4 flex-shrink-0 h-5 w-5`} />
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className={`text-xs ${current ? 'text-purple-100' : 'text-purple-300'}`}>
                    {item.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* ✅ System Status */}
        <div className="px-4 py-4 border-t border-purple-700">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-3 mb-4">
            <div className="flex items-center">
              <div className="h-3 w-3 bg-white rounded-full animate-pulse mr-3"></div>
              <div>
                <p className="text-white font-medium text-sm">System Status</p>
                <p className="text-green-100 text-xs">All services operational</p>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ User Profile */}
        <div className="flex-shrink-0 flex border-t border-purple-700 p-4">
          <div className="flex items-center w-full">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {user?.firstName?.charAt(0) || 'S'}
                </span>
              </div>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-white">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-purple-300">Super Administrator</p>
            </div>
            <button
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => logout()}
              className="ml-3 text-purple-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-purple-700"
              title="Logout"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Main Content Area */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* ✅ Top Navigation Bar */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow-sm border-b border-slate-200">
          <button
            className="px-4 border-r border-slate-200 text-slate-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-purple-500 md:hidden hover:bg-slate-50"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="h-6 w-6" />
          </button>

          <div className="flex-1 px-6 flex justify-between items-center">
            <div className="flex-1 flex items-center">
              <h1 className="text-2xl font-bold text-slate-900">
                {navigation.find(item => isCurrentPath(item.href))?.name || 'Super Admin Panel'}
              </h1>
              <div className="ml-4 px-3 py-1 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full">
                <span className="text-purple-800 text-xs font-medium">SYSTEM ADMIN</span>
              </div>
            </div>
            
            <div className="ml-4 flex items-center md:ml-6 space-x-6">
              {/* ✅ System Health Indicator */}
              <div className="flex items-center space-x-2 text-sm text-slate-600">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">System Online</span>
              </div>
              
              {/* ✅ Quick Stats */}
            
              
              {/* ✅ Current Date */}
              <div className="text-sm text-slate-500 hidden md:block">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: 'short', 
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ✅ Page Content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
