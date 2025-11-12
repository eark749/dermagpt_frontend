import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { LoginScreen } from './components/LoginScreen';
import { Menu } from 'lucide-react';
import { Button } from './components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet';
import { SheetTitle } from './components/ui/sheet';
import { getToken, verifyToken, removeToken } from './services/auth';
import { 
  getConversations, 
  createConversation, 
  getConversation, 
  deleteConversation 
} from './services/conversation';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

export interface User {
  name: string;
  email?: string;
  avatar?: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string>('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const currentChat = chats.find(chat => chat.id === currentChatId);

  // Verify JWT token on mount and load conversations
  useEffect(() => {
    const checkAuth = async () => {
      const token = getToken();
      
      if (token) {
        try {
          const userData = await verifyToken(token);
          setUser({
            name: userData.username,
          });
        } catch (error) {
          // Token is invalid or expired, remove it
          console.error('Token verification failed:', error);
          removeToken();
        }
      }
      
      setIsAuthLoading(false);
    };

    checkAuth();
  }, []);

  // Load conversations when user is authenticated
  useEffect(() => {
    const loadConversations = async () => {
      if (!user) return;
      
      setIsLoadingConversations(true);
      try {
        const conversations = await getConversations();
        
        // Convert backend conversations to frontend Chat format
        const formattedChats: Chat[] = conversations.map(conv => ({
          id: String(conv.id),
          title: conv.title,
          messages: [],
          createdAt: new Date(conv.created_at),
        }));
        
        setChats(formattedChats);
        
        // Select the first chat if available and load its messages
        if (formattedChats.length > 0 && !currentChatId) {
          const firstChatId = formattedChats[0].id;
          setCurrentChatId(firstChatId);
          
          // Load messages for the first conversation
          try {
            const conversationDetail = await getConversation(firstChatId);
            
            // Convert backend messages to frontend Message format
            const formattedMessages: Message[] = conversationDetail.messages.map(msg => ({
              id: String(msg.id),
              role: msg.role,
              content: msg.content,
              timestamp: new Date(msg.timestamp),
            }));
            
            // Update the first chat with loaded messages
            setChats(prev => prev.map(c => 
              c.id === firstChatId 
                ? { ...c, messages: formattedMessages, title: conversationDetail.title }
                : c
            ));
          } catch (msgError) {
            console.error('Failed to load messages for first conversation:', msgError);
          }
        }
      } catch (error) {
        console.error('Failed to load conversations:', error);
        // If no conversations exist, create a default one
        handleCreateNewChat();
      } finally {
        setIsLoadingConversations(false);
      }
    };

    loadConversations();
  }, [user]);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
    setChats([]);
    setCurrentChatId('');
  };

  const handleCreateNewChat = async () => {
    try {
      // Create conversation via API - no fallback to local-only
      const newConversation = await createConversation('New Chat');
      
      const newChat: Chat = {
        id: String(newConversation.id),
        title: newConversation.title,
        messages: [],
        createdAt: new Date(newConversation.created_at),
      };
      
      setChats(prev => [newChat, ...prev]);
      setCurrentChatId(newChat.id);
      console.log('New conversation created with ID:', newChat.id);
    } catch (error) {
      console.error('Failed to create new chat:', error);
      alert('Failed to create new conversation. Please check your connection and try again.');
    }
  };

  const createNewChat = handleCreateNewChat;

  const updateChatMessages = async (chatId: string, messages: Message[]) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        // Auto-generate title from first user message
        const title = messages.length > 0 && chat.title === 'New Chat'
          ? messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? '...' : '')
          : chat.title;
        return { ...chat, messages, title };
      }
      return chat;
    }));
  };

  const handleSelectChat = async (chatId: string) => {
    setCurrentChatId(chatId);
    
    // Check if we already have messages loaded
    const chat = chats.find(c => c.id === chatId);
    if (chat && chat.messages.length === 0) {
      // Load conversation details from backend
      try {
        const conversationDetail = await getConversation(chatId);
        
        // Convert backend messages to frontend Message format
        const formattedMessages: Message[] = conversationDetail.messages.map(msg => ({
          id: String(msg.id),
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp),
        }));
        
        // Update the chat with loaded messages
        setChats(prev => prev.map(c => 
          c.id === chatId 
            ? { ...c, messages: formattedMessages, title: conversationDetail.title }
            : c
        ));
      } catch (error) {
        console.error('Failed to load conversation details:', error);
      }
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      // Delete from backend first
      await deleteConversation(chatId);
      console.log('Conversation deleted successfully from backend:', chatId);
      
      // Then remove from UI
      setChats(prev => {
        const filtered = prev.filter(chat => chat.id !== chatId);
        if (currentChatId === chatId) {
          if (filtered.length > 0) {
            setCurrentChatId(filtered[0].id);
          } else {
            // Will create a new chat after deletion
            setCurrentChatId('');
          }
        }
        return filtered;
      });

      // If no chats remain, create a new one
      if (chats.filter(c => c.id !== chatId).length === 0) {
        handleCreateNewChat();
      }
    } catch (error: any) {
      console.error('Failed to delete conversation:', error);
      alert(`Failed to delete conversation: ${error.message || 'Unknown error'}`);
    }
  };

  const deleteChat = handleDeleteChat;

  // Show loading state while checking authentication
  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login screen if user is not authenticated
  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Desktop Sidebar - hidden on mobile */}
      <div className="hidden lg:block">
        <Sidebar 
          chats={chats}
          currentChatId={currentChatId}
          user={user}
          onSelectChat={handleSelectChat}
          onNewChat={createNewChat}
          onDeleteChat={deleteChat}
          onLogout={handleLogout}
        />
      </div>

      {/* Mobile Sidebar - drawer/sheet */}
      <Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
        <SheetContent side="left" className="p-0 w-80 border-0" aria-describedby={undefined}>
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Sidebar 
            chats={chats}
            currentChatId={currentChatId}
            user={user}
            onSelectChat={(chatId) => {
              handleSelectChat(chatId);
              setIsMobileSidebarOpen(false);
            }}
            onNewChat={() => {
              createNewChat();
              setIsMobileSidebarOpen(false);
            }}
            onDeleteChat={deleteChat}
            onLogout={handleLogout}
          />
        </SheetContent>
      </Sheet>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header with Menu Button */}
        <div className="lg:hidden flex items-center gap-3 p-4 bg-white border-b border-slate-200">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="text-emerald-600"
          >
            <Menu className="w-6 h-6" />
          </Button>
          <h1 className="text-emerald-600">DermaGPT</h1>
        </div>

        <ChatArea 
          chat={currentChat}
          onUpdateMessages={(messages) => currentChat && updateChatMessages(currentChat.id, messages)}
        />
      </div>
    </div>
  );
}