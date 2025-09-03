// utils/forceLogout.ts - FALLBACK OPTION
export const forceLogout = (message?: string) => {
  console.log('💥 FORCE LOGOUT TRIGGERED');
  
  // Clear everything
  localStorage.clear();
  sessionStorage.clear();
  
  // Force page reload to login
  const loginUrl = `/login${message ? `?message=${encodeURIComponent(message)}` : ''}`;
  window.location.href = loginUrl;
};

// Use in payment handler if normal logout fails:
// import { forceLogout } from '../utils/forceLogout';
// forceLogout('Professional plan activated! Please log in.');
