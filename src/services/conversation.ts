// Conversation service for DermaGPT
import { getToken } from './auth';

const API_BASE_URL = 'http://98.88.20.2:8000';

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at?: string;
  // Add other fields that your backend returns
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  messages: ConversationMessage[];
  created_at: string;
  updated_at?: string;
}

export interface CreateConversationRequest {
  title: string;
}

/**
 * Get all conversations for the current user
 */
export async function getConversations(): Promise<Conversation[]> {
  const token = getToken();
  
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}/conversations`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    const error = await response.json().catch(() => ({ detail: 'Failed to fetch conversations' }));
    throw new Error(error.detail || 'Failed to fetch conversations');
  }

  const data = await response.json();
  console.log('Conversations response from backend:', data);
  
  // Handle different response formats
  // If backend returns { conversations: [...] } instead of [...]
  if (data && data.conversations && Array.isArray(data.conversations)) {
    return data.conversations;
  }
  
  // If backend returns array directly
  if (Array.isArray(data)) {
    return data;
  }
  
  // If no conversations exist, return empty array
  console.warn('Unexpected conversations format:', data);
  return [];
}

/**
 * Create a new conversation
 */
export async function createConversation(title: string): Promise<Conversation> {
  const token = getToken();
  
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}/conversations/new`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    const error = await response.json().catch(() => ({ detail: 'Failed to create conversation' }));
    throw new Error(error.detail || 'Failed to create conversation');
  }

  return response.json();
}

/**
 * Get a specific conversation with all its messages
 */
export async function getConversation(conversationId: string): Promise<ConversationDetail> {
  const token = getToken();
  
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    const error = await response.json().catch(() => ({ detail: 'Failed to fetch conversation' }));
    throw new Error(error.detail || 'Failed to fetch conversation');
  }

  return response.json();
}

/**
 * Delete a conversation
 */
export async function deleteConversation(conversationId: string): Promise<void> {
  const token = getToken();
  
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    if (response.status === 404) {
      throw new Error('404: Conversation not found or already deleted');
    }
    const error = await response.json().catch(() => ({ detail: 'Failed to delete conversation' }));
    throw new Error(error.detail || `Failed to delete conversation (${response.status})`);
  }
}

