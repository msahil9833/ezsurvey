// src/pages/admin/SurveyResponses.tsx - PRODUCTION READY RESPONSE VIEWER
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeftIcon,
  DocumentTextIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  UserIcon,
  ChartBarIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import surveyAPI, { Survey } from '../../api/surveyAPI';

interface SurveyResponse {
  id: string;
  answers: any;
  isComplete: boolean;
  completedAt: string | null;
  createdAt: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: any;
}

interface ResponseStats {
  totalResponses: number;
  completedResponses: number;
  completionRate: number;
  averageTime: number;
  lastResponseAt?: string;
}

const SurveyResponses: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { organization } = useAuth();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [stats, setStats] = useState<ResponseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponse | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const responsesPerPage = 10;

  useEffect(() => {
    if (id) {
      loadSurveyAndResponses();
    }
  }, [id]);

  const loadSurveyAndResponses = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load survey details and responses in parallel
      const [surveyData, responsesData, statsData] = await Promise.all([
        surveyAPI.getSurvey(id!),
        surveyAPI.getSurveyResponses(id!),
        surveyAPI.getSurveyStats(id!)
      ]);

      setSurvey(surveyData.data);
      setResponses(responsesData.data);
      setStats(statsData.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load survey responses');
      console.error('Error loading responses:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter responses based on completion status
  const filteredResponses = responses.filter(response => {
    if (filter === 'completed') return response.isComplete;
    if (filter === 'incomplete') return !response.isComplete;
    return true;
  });

  // Paginate responses
  const totalPages = Math.ceil(filteredResponses.length / responsesPerPage);
  const paginatedResponses = filteredResponses.slice(
    (currentPage - 1) * responsesPerPage,
    currentPage * responsesPerPage
  );

  const handleExportCSV = async () => {
    try {
      const csvData = await surveyAPI.exportResponses(id!, 'csv');
      
      // Create and download CSV file
      const blob = new Blob([csvData.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${survey?.title}_responses_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      showNotification('Responses exported successfully', 'success');
    } catch (error) {
      showNotification('Failed to export responses', 'error');
    }
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    const colors = { success: '#10B981', error: '#EF4444' };
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 12px 16px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 300px;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.parentNode?.removeChild(toast), 4000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getResponsePreview = (answers: any) => {
    const keys = Object.keys(answers).slice(0, 2);
    return keys.map(key => `${key}: ${String(answers[key]).substring(0, 50)}`).join(', ');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading responses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/admin/surveys')}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Back to Surveys
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/admin/surveys')}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Surveys
              </button>
              <div className="h-6 border-l border-gray-300"></div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{survey?.title}</h1>
                <p className="text-sm text-gray-600">Survey Responses for {organization?.name}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleExportCSV}
                className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 transition-colors"
              >
                <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                Export CSV
              </button>
              <Link
                to={`/admin/surveys/${id}/edit`}
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
              >
                <DocumentTextIcon className="h-4 w-4 mr-2" />
                Edit Survey
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{stats.totalResponses}</p>
              <p className="text-sm text-gray-600">Total Responses</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.completedResponses}</p>
              <p className="text-sm text-gray-600">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-600">{stats.completionRate.toFixed(1)}%</p>
              <p className="text-sm text-gray-600">Completion Rate</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.averageTime.toFixed(1)}m</p>
              <p className="text-sm text-gray-600">Avg. Time</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <FunnelIcon className="h-5 w-5 text-gray-400" />
            <div className="flex space-x-2">
              {[
                { key: 'all', label: 'All Responses', count: responses.length },
                { key: 'completed', label: 'Completed', count: responses.filter(r => r.isComplete).length },
                { key: 'incomplete', label: 'Incomplete', count: responses.filter(r => !r.isComplete).length }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setFilter(tab.key as any);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    filter === tab.key
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Showing {paginatedResponses.length} of {filteredResponses.length} responses
          </p>
        </div>
      </div>

      {/* Responses List */}
      <div className="p-6">
        {paginatedResponses.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No responses yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filter === 'all' 
                ? 'No one has submitted this survey yet.' 
                : `No ${filter} responses found.`}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {paginatedResponses.map((response) => (
                  <li key={response.id}>
                    <div className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Response #{response.id.substring(0, 8)}
                              </p>
                              <div className="flex items-center mt-1 text-sm text-gray-500">
                                <CalendarIcon className="h-4 w-4 mr-1" />
                                <span>{formatDate(response.createdAt)}</span>
                                {response.isComplete && response.completedAt && (
                                  <>
                                    <span className="mx-2">•</span>
                                    <span>Completed: {formatDate(response.completedAt)}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${
                                  response.isComplete
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {response.isComplete ? 'Completed' : 'In Progress'}
                              </span>
                              <button
                                onClick={() => setSelectedResponse(response)}
                                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                title="View Details"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm text-gray-600 truncate">
                              {getResponsePreview(response.answers)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex justify-center">
                <div className="flex space-x-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 text-sm rounded ${
                        page === currentPage
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Response Detail Modal */}
      {selectedResponse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Response Details
                </h3>
                <button
                  onClick={() => setSelectedResponse(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                {Object.entries(selectedResponse.answers).map(([question, answer]) => (
                  <div key={question} className="border-b border-gray-100 pb-3">
                    <p className="font-medium text-gray-900 mb-1">{question}</p>
                    <p className="text-gray-700">
                      {Array.isArray(answer) ? answer.join(', ') : String(answer)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SurveyResponses;
