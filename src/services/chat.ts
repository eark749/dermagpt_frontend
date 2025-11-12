// Chat service for DermaGPT
import { getToken } from './auth';

const API_BASE_URL = 'http://98.88.20.2:8000';

export interface ChatRequest {
  query: string;
  session_id: string;
}

export interface ChatResponse {
  response: string;
  // Add other fields that your backend returns
}

/**
 * Send a message to DermaGPT and get a response
 * @param query - The user's question/message
 * @param sessionId - Unique session identifier for the chat
 */
export async function sendMessage(query: string, sessionId: string): Promise<string> {
  const token = getToken();
  
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const requestBody = {
    query,
    session_id: sessionId,
  };

  console.log('Sending chat request:', requestBody);

  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    
    // Log detailed error information
    const errorText = await response.text();
    console.error('Chat API error:', response.status, errorText);
    
    try {
      const error = JSON.parse(errorText);
      throw new Error(error.detail || error.message || 'Failed to get response from DermaGPT');
    } catch {
      throw new Error(`Server error (${response.status}): ${errorText || 'Failed to get response'}`);
    }
  }

  const data: ChatResponse = await response.json();
  console.log('Received chat response:', data);
  return data.response;
}

