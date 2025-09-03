// src/config/surveyjs-license.ts
import { slk } from "survey-core";

// ✅ SurveyJS Pro License Activation
export const initializeSurveyJSLicense = () => {
  slk("ZTE3YzgxYjEtODU1Ny00YTY5LTgyMGEtNzMyNTY5NzYyMmIxOzE9MjAyNi0wNS0yNywyPTIwMjYtMDUtMjcsND0yMDI2LTA1LTI3");
  console.log("✅ SurveyJS Pro License Activated Successfully");
};

// ✅ Creator Configuration with Pro License
export const createProSurveyCreator = (options: any = {}) => {
  return {
    haveCommercialLicense: true, // Remove trial banner
    showLogicTab: true,          // Pro: Logic & Branching
    showTestSurveyTab: true,     // Pro: Survey testing
    showJSONEditorTab: true,     // Pro: JSON editing
    isAutoSave: true,            // Pro: Auto-save
    ...options
  };
};

// ✅ Export to make it a module (fixes TypeScript error)
export default { initializeSurveyJSLicense, createProSurveyCreator };
