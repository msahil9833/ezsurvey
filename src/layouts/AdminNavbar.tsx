import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  RectangleStackIcon,
  ChartBarIcon,
  BookOpenIcon,
  UsersIcon,
  BellIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  CogIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  SparklesIcon,
  Bars3Icon,
  XMarkIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const AdminNavbar: React.FC = () => {
  const { user, organization, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 🎯 NAVIGATION ITEMS
  const navigationItems = [
    {
      name: 'Surveys',
      href: '/admin/surveys',
      icon: DocumentTextIcon,
      current: location.pathname.startsWith('/admin/surveys')
    },
    {
      name: 'Templates',
      href: '/admin/templates',
      icon: RectangleStackIcon,
      current: location.pathname.startsWith('/admin/templates'),
      badge: 'NEW'
    },
    {
      name: 'Analytics',
      href: '/admin/analytics',
      icon: ChartBarIcon,
      current: location.pathname.startsWith('/admin/analytics')
    },
  ];

  // ✅ UPGRADE BUTTON LOGIC - Show only for trial users
  const shouldShowUpgradeButton = () => {
    // Don't show for SuperAdmin
    if (user?.role === 'superAdmin') {
      return false;
    }
    
    // Show only if organization is on trial or no active subscription
    return (
      organization?.plan === 'trial' || 
      organization?.subscriptionStatus === 'trialing' ||
      organization?.isTrialActive === true ||
      !organization?.subscriptionStatus ||
      organization?.subscriptionStatus === 'inactive'
    );
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUpgrade = () => {
    navigate('/admin/upgrade');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/admin/surveys?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleUpgradeClick = () => {
    navigate('/admin/upgrade');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          {/* 🎯 LEFT SIDE - LOGO + NAVIGATION */}
          <div className="flex items-center">
            {/* Professional Logo - COMPACT */}
            <div className="flex-shrink-0 flex items-center">
              <div className="h-7 w-7 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">E</span>
              </div>
              <div className="ml-2">
                <span className="text-lg font-bold text-gray-900">EzSurvey</span>
                {/* ✅ DYNAMIC PLAN INDICATOR */}
                <span className={`ml-1 text-xs font-medium ${
                  organization?.subscriptionStatus === 'active' 
                    ? 'text-green-600' 
                    : 'text-gray-500'
                }`}>
                  {organization?.subscriptionStatus === 'active' 
                    ? organization?.currentPlanLevel?.toUpperCase() || 'PRO'
                    : 'TRIAL'
                  }
                </span>
              </div>
            </div>

            {/* 🎯 MAIN NAVIGATION - COMPACT */}
            <div className="hidden md:ml-6 md:flex md:space-x-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`relative flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    item.current
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="h-4 w-4 mr-1.5" />
                  {item.name}
                  {item.badge && (
                    <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* 🎯 RIGHT SIDE - COMPACT */}
          <div className="flex items-center space-x-3">
            {/* Search - COMPACT */}
            <div className="hidden lg:block">
              <form onSubmit={handleSearch} className="relative">
                <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search surveys..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-56 pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </form>
            </div>

            {/* ✅ CONDITIONAL UPGRADE BUTTON - Only show for trial users */}
            {shouldShowUpgradeButton() && (
              <button
                onClick={handleUpgradeClick}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <StarIcon className="h-4 w-4 mr-2" />
                Upgrade
              </button>
            )}

            {/* ✅ PAID PLAN INDICATOR - Show for active subscribers */}
            {!shouldShowUpgradeButton() && organization?.subscriptionStatus === 'active' && (
              <div className="hidden sm:flex items-center px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                <span className="text-xs font-medium text-green-800">
                  {organization?.currentPlanLevel?.charAt(0).toUpperCase() + 
                   organization?.currentPlanLevel?.slice(1) || 'Professional'} Active
                </span>
              </div>
            )}

            {/* 🎯 USER DROPDOWN - COMPACT */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="h-7 w-7 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-medium text-xs">
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900 truncate max-w-24">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 truncate max-w-24">{organization?.name}</p>
                </div>
                <ChevronDownIcon className="h-4 w-4 text-gray-400" />
              </button>

              {/* Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      <div className="flex items-center mt-1">
                        <p className="text-xs text-indigo-600 capitalize font-medium">{user?.role}</p>
                        {organization?.subscriptionStatus === 'active' && (
                          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {organization?.currentPlanLevel || 'Pro'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Menu Items */}
                    <Link
                      to="/admin/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <UserIcon className="h-4 w-4 mr-3" />
                      Profile
                    </Link>
                    <Link
                      to="/admin/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <CogIcon className="h-4 w-4 mr-3" />
                      Settings
                    </Link>
                    
                    {/* ✅ BILLING MENU ITEM - Show for paid users */}
                    {organization?.subscriptionStatus === 'active' && (
                      <Link
                        to="/admin/billing"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <SparklesIcon className="h-4 w-4 mr-3" />
                        Billing
                      </Link>
                    )}
                    
                    {/* ✅ UPGRADE MENU ITEM - Show for trial users */}
                    {shouldShowUpgradeButton() && (
                      <Link
                        to="/admin/upgrade"
                        className="flex items-center px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 border-t border-gray-100"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <StarIcon className="h-4 w-4 mr-3" />
                        Upgrade Plan
                      </Link>
                    )}
                    
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 border-t border-gray-100"
                    >
                      <ArrowRightOnRectangleIcon className="h-4 w-4 mr-3" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"
            >
              {mobileMenuOpen ? (
                <XMarkIcon className="h-5 w-5" />
              ) : (
                <Bars3Icon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                  item.current
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon className="h-4 w-4 mr-3" />
                {item.name}
                {item.badge && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
            
            {/* ✅ MOBILE UPGRADE BUTTON */}
            {shouldShowUpgradeButton() && (
              <button
                onClick={() => {
                  handleUpgradeClick();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center w-full px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-md border-t border-gray-200 mt-2"
              >
                <StarIcon className="h-4 w-4 mr-3" />
                Upgrade Plan
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default AdminNavbar;
