// src/components/auth/AcceptInvite.tsx - NEW FILE
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  SparklesIcon,
  BuildingOfficeIcon,
  UserIcon,
  ExclamationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

interface InvitationData {
  id: string;
  email: string;
  role: string;
  organizationName: string;
  inviterName: string;
  message?: string;
  expiresAt: string;
}

const AcceptInvite: React.FC = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accepting, setAccepting] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: ''
  });
useEffect(() => {
  const verifyInvitation = async () => {
    try {
      console.log('🔍 Verifying token:', token);
      
      // 🔥 FIXED: Use correct API endpoint
      const response = await fetch(`https://ezsurveys-backend-latest.vercel.app/api/team/verify-invite/${token}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📡 API Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Invitation data:', data);
        setInvitation(data.invitation);
      } else {
        const errorData = await response.json();
        console.log('❌ API Error:', errorData);
        setError(errorData.message || 'Invalid invitation');
      }
    } catch (err) {
      console.error('❌ Network error:', err);
      setError('Failed to verify invitation');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    verifyInvitation();
  }
}, [token]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

 const handleAcceptInvite = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (formData.password !== formData.confirmPassword) {
    setError('Passwords do not match');
    return;
  }

  if (formData.password.length < 8) {
    setError('Password must be at least 8 characters');
    return;
  }

  setAccepting(true);
  setError('');

  try {
    console.log('🚀 Submitting invitation acceptance...');
    
    // 🔥 FIXED: Use correct backend URL
    const response = await fetch('https://ezsurveys-backend-latest.vercel.app/api/team/accept-invite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password
      })
    });

    console.log('📡 Accept API Response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Invitation accepted successfully:', data);
      
      // Store auth data
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      localStorage.setItem('authOrganization', JSON.stringify(data.organization));
      
      // Redirect to dashboard
      navigate('/admin');
      
    } else {
      const errorData = await response.json();
      console.log('❌ Accept API Error:', errorData);
      setError(errorData.message || 'Failed to accept invitation');
    }
  } catch (err) {
    console.error('❌ Network error:', err);
    setError('Network error. Please try again.');
  } finally {
    setAccepting(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying invitation...</p>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ExclamationCircleIcon className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Invitation</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
            <SparklesIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            You're Invited!
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Join {invitation?.organizationName} on EZSurveys
          </p>
        </div>

        {/* Invitation Details */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6 mb-6">
          <div className="flex items-center mb-4">
            <BuildingOfficeIcon className="h-5 w-5 text-indigo-600 mr-2" />
            <span className="font-medium text-gray-900">{invitation?.organizationName}</span>
          </div>
          
          <div className="flex items-center mb-4">
            <UserIcon className="h-5 w-5 text-indigo-600 mr-2" />
            <span className="text-gray-700">Role: <strong className="capitalize">{invitation?.role}</strong></span>
          </div>
          
          <div className="text-sm text-gray-600">
            <p><strong>Invited by:</strong> {invitation?.inviterName}</p>
            <p><strong>Email:</strong> {invitation?.email}</p>
          </div>
          
          {invitation?.message && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Message:</strong> "{invitation.message}"
              </p>
            </div>
          )}
        </div>

        {/* Registration Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Complete Your Account</h2>
          
          <form onSubmit={handleAcceptInvite} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                minLength={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <button
              type="submit"
              disabled={accepting}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {accepting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Joining Organization...
                </div>
              ) : (
                'Accept Invitation & Join'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AcceptInvite;
