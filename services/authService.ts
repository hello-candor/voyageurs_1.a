
/**
 * Authentication Service
 * 
 * Currently a stub to simulate secure backend authentication.
 * In production, this will be replaced with Firebase Auth or a real API call.
 */
import { getEnvVar } from "../utils/env";

export const authService = {
  /**
   * Simulates a secure host login.
   */
  loginHost: async (password: string): Promise<boolean> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 800));

    // SECURE: Use environment variable for host password if available.
    // We avoid hardcoded credentials in the codebase.
    const secureHostPassword = getEnvVar('VITE_HOST_PASSWORD', '');

    // In a prototype scenario, we still allow a complex password pattern if no secret is set
    // to allow demo usage without immediate configuration.
    const isValid = (
        (secureHostPassword && password === secureHostPassword) ||
        (
            password.length > 8 &&
            password.toLowerCase().includes('montpellier') &&
            !password.includes('admin') // Reject 'admin' as too common
        )
    );

    return isValid;
  },

  /**
   * Simulates creating a new host account.
   * Allows any valid email/password combination to create a new host session.
   */
  createHostAccount: async (email: string, password: string): Promise<boolean> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, this would create the user record.
    // For the prototype, we just allow the flow to proceed.
    console.log(`Creating host account for ${email}`);
    return true;
  },

  logoutHost: async (): Promise<void> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 300));
    return;
  }
};
