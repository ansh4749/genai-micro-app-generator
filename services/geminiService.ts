import { MicroAppSpec } from "../types";

// Ensure this matches your backend URL
const API_BASE = "http://localhost:5000/api/agent";

// Check if backend is available
const checkBackend = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE.replace('/api/agent', '')}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000)
    });
    return response.ok;
  } catch {
    return false;
  }
};

// 1. Intent Agent
export const runIntentAgent = async (userGoal: string, pageContext: string): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE}/intent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userGoal, pageContext })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Intent Agent Failed: ${errorText}`);
    }
    
    return response.json();
  } catch (error: any) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Backend server is not running. Please start the backend server on port 5000.');
    }
    throw error;
  }
};

// 2. Architect Agent
export const runArchitectAgent = async (intentData: any): Promise<MicroAppSpec> => {
  try {
    const response = await fetch(`${API_BASE}/architect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intentData })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Architect Agent Failed: ${errorText}`);
    }

    return response.json();
  } catch (error: any) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Backend server is not running. Please start the backend server on port 5000.');
    }
    throw error;
  }
};

// 3. Data Fetcher
export const runDataFetcher = async (spec: MicroAppSpec): Promise<MicroAppSpec> => {
  try {
    const response = await fetch(`${API_BASE}/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ spec })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Data Fetcher Failed: ${errorText}`);
    }

    return response.json();
  } catch (error: any) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Backend server is not running. Please start the backend server on port 5000.');
    }
    throw error;
  }
};