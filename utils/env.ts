/**
 * Environment variable utility for safe access across Vite and Node.js environments.
 */

export const getEnvVar = (key: string, defaultValue: string = ""): string => {
  // 1. Try Vite standard (import.meta.env)
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      // @ts-ignore
      return import.meta.env[key];
    }
  } catch (e) {
    // ignore
  }

  // 2. Fallback to process.env (for local/testing/proxy/Node compat)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key] as string;
    }
  } catch (e) {
    // ignore
  }

  return defaultValue;
};
