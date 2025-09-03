// src/mockData/index.ts

import { User, Organization, Survey, Response } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Generate 10 organizations
export const generateOrganizations = (count: number = 10): Organization[] => {
  return Array(count).fill(null).map((_, index) => {
    const usersCount = Math.floor(Math.random() * 20) + 1;
    const surveysCount = Math.floor(Math.random() * 15);
    const responsesCount = surveysCount * (Math.floor(Math.random() * 50) + 10);
    
    return {
      id: uuidv4(),
      name: `NGO Organization ${index + 1}`,
      description: `Description for NGO Organization ${index + 1}`,
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      status: Math.random() > 0.2 ? 'active' : (Math.random() > 0.5 ? 'pending' : 'suspended'),
      subscriptionPlan: Math.random() > 0.6 ? 'free' : (Math.random() > 0.5 ? 'pro' : 'premium'),
      subscriptionEnd: new Date(Date.now() + Math.floor(Math.random() * 10000000000)).toISOString(),
      usersCount,
      surveysCount,
      responsesCount
    };
  });
};

// Generate users for each organization
export const generateUsers = (organizations: Organization[]): User[] => {
  let users: User[] = [];
  
  // Add super admin
  users.push({
    id: uuidv4(),
    name: 'Super Admin',
    email: 'superadmin@ezsurveys.com',
    role: 'super_admin',
    createdAt: new Date(Date.now() - 15000000000).toISOString(),
    lastLogin: new Date(Date.now() - 100000).toISOString(),
    status: 'active'
  });
  
  // Add users for each organization
  organizations.forEach(org => {
    // Create admin
    users.push({
      id: uuidv4(),
      name: `Admin ${org.name}`,
      email: `admin_${org.id}@example.com`,
      role: 'admin',
      orgId: org.id,
      createdAt: org.createdAt,
      lastLogin: new Date(Date.now() - Math.floor(Math.random() * 5000000)).toISOString(),
      status: 'active'
    });
    
    // Create other users
    for (let i = 0; i < org.usersCount - 1; i++) {
      users.push({
        id: uuidv4(),
        name: `User ${i + 1} (${org.name})`,
        email: `user${i+1}_${org.id}@example.com`,
        role: Math.random() > 0.3 ? 'editor' : 'viewer',
        orgId: org.id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 8000000000)).toISOString(),
        lastLogin: Math.random() > 0.2 ? new Date(Date.now() - Math.floor(Math.random() * 5000000)).toISOString() : undefined,
        status: Math.random() > 0.1 ? 'active' : (Math.random() > 0.5 ? 'pending' : 'suspended')
      });
    }
  });
  
  return users;
};

// Generate surveys for each organization
export const generateSurveys = (organizations: Organization[]): Survey[] => {
  let surveys: Survey[] = [];
  
  organizations.forEach(org => {
    for (let i = 0; i < org.surveysCount; i++) {
      const responsesCount = Math.floor(Math.random() * 50) + 5;
      const completedResponses = Math.floor(responsesCount * (Math.random() * 0.5 + 0.5));
      
      surveys.push({
        id: uuidv4(),
        orgId: org.id,
        title: `Survey ${i + 1} for ${org.name}`,
        description: `Description for survey ${i + 1}`,
        status: Math.random() > 0.3 ? 'active' : (Math.random() > 0.5 ? 'draft' : 'closed'),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 5000000000)).toISOString(),
        lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString(),
        responsesCount,
        completionRate: (completedResponses / responsesCount) * 100
      });
    }
  });
  
  return surveys;
};
