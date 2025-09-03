// src/components/layouts/DashboardLayout.tsx

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  BuildingOfficeIcon,
  UsersIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userRole: 'super_admin' | 'admin'| 'editor' | 'viewer';
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, userRole }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  
  const superAdminNavigation = [
    { name: 'Dashboard', href: '/super-admin', icon: HomeIcon },
    { name: 'Organizations', href: '/super-admin/organizations', icon: BuildingOfficeIcon },
    { name: 'Users', href: '/super-admin/users', icon: UsersIcon },
    { name: 'Subscriptions', href: '/super-admin/subscriptions', icon: DocumentTextIcon },
    { name: 'Settings', href: '/super-admin/settings', icon: Cog6ToothIcon },
  ];
  
  const adminNavigation = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Surveys', href: '/admin/surveys', icon: DocumentTextIcon },
    { name: 'Users', href: '/admin/users', icon: UsersIcon },
    { name: 'Reports', href: '/admin/reports', icon: BuildingOfficeIcon },
    { name: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
  ];
  
  const navigation = userRole === 'super_admin' ? superAdminNavigation : adminNavigation;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`} role="dialog" aria-modal="true">
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" aria-hidden="true" onClick={() => setSidebarOpen(false)}></div>
        
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-primary-700">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sr-only">Close sidebar</span>
              <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </button>
          </div>
          
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-white text-xl font-bold">EZSURVEYS</h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => {
                const current = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-base font-medium rounded-md ${
                      current ? 'bg-primary-800 text-white' : 'text-white hover:bg-primary-600'
                    }`}
                  >
                    <item.icon
                      className={`mr-4 flex-shrink-0 h-6 w-6 ${
                        current ? 'text-white' : 'text-primary-300'
                      }`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-primary-800 p-4">
            <button className="flex-shrink-0 group block">
              <div className="flex items-center">
                <div className="ml-3">
                  <p className="text-base font-medium text-white group-hover:text-primary-100">
                    {userRole === 'super_admin' ? 'Super Admin' : 'Admin'}
                  </p>
                  <p className="text-sm font-medium text-primary-300 group-hover:text-primary-100">
                    Log out
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
      
      {/* Static sidebar for desktop */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-primary-700">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-white text-xl font-bold">EZSURVEYS</h1>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const current = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                      current ? 'bg-primary-800 text-white' : 'text-white hover:bg-primary-600'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        current ? 'text-white' : 'text-primary-300'
                      }`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-primary-800 p-4">
            <button className="flex-shrink-0 w-full group block">
              <div className="flex items-center">
                <div className="inline-block h-9 w-9 rounded-full bg-primary-500 text-white text-center leading-9">
                  {userRole === 'super_admin' ? 'S' : 'A'}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white group-hover:text-primary-100">
                    {userRole === 'super_admin' ? 'Super Admin' : 'Admin'}
                  </p>
                  <div className="flex items-center text-xs font-medium text-primary-300 group-hover:text-primary-100">
                    <ArrowLeftOnRectangleIcon className="mr-1 h-4 w-4" />
                    Log out
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
      
      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-50">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        
        <main className="flex-1 pb-10">
          {/* Page header */}
          <div className="bg-white shadow">
            <div className="px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">
                  {userRole === 'super_admin' ? 'EZSURVEYS Super Admin' : 'EZSURVEYS Admin'}
                </h1>
                <div>
                  <span className="px-3 py-1 rounded-full text-xs uppercase tracking-wider font-semibold bg-green-100 text-green-800">
                    {userRole === 'super_admin' ? 'Super Admin' : 'Admin'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
