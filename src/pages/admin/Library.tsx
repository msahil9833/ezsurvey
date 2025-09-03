// src/pages/admin/Library.tsx
import React from 'react';
import { BookOpenIcon, PlusIcon } from '@heroicons/react/24/outline';

const Library: React.FC = () => {
  return (
    <div className="px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Question Library</h1>
          <p className="text-lg text-gray-600">Reusable questions and survey components</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <BookOpenIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Question Library Coming Soon</h3>
          <p className="text-gray-600 mb-6">Build and manage reusable question sets for faster survey creation.</p>
          <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
            <PlusIcon className="h-4 w-4 mr-2 inline" />
            Create Question Set
          </button>
        </div>
      </div>
    </div>
  );
};

export default Library;