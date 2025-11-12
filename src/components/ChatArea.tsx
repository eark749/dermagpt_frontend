import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Send, Activity, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Message, Chat } from '../App';
import { sendMessage } from '../services/chat';
import { Alert, AlertDescription } from './ui/alert';

interface ChatAreaProps {
  chat?: Chat;
  onUpdateMessages: (messages: Message[]) => void;
}

const SUGGESTED_QUESTIONS = [
  "What causes acne and how can I treat it?",
  "How do I know if a mole is dangerous?",
  "What's the best skincare routine for dry skin?",
  "How can I prevent wrinkles and aging?"
];

export function ChatArea({ chat, onUpdateMessages }: ChatAreaProps) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = chat?.messages || [];

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (messageText?: string) => {
    if (!chat) return;
    
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    setError(null);
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    onUpdateMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      // Call the real API with query and session_id
      // Use chat.id as the session_id to maintain conversation context per chat
      // Ensure session_id is always a string
      const sessionId = String(chat.id);
      const responseText = await sendMessage(textToSend, sessionId);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: new Date()
      };
      onUpdateMessages([...newMessages, aiMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get response. Please try again.');
      
      // Still show an error message in chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again or contact support if the issue persists.',
        timestamp: new Date()
      };
      onUpdateMessages([...newMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-500">Select a chat to start</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full overflow-hidden">
      {/* Header - Hidden on mobile (using App.tsx mobile header instead) */}
      <div className="hidden lg:block bg-gradient-to-r from-emerald-600 to-teal-600 p-4 lg:p-6 text-white shadow-lg flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 lg:p-3 rounded-xl backdrop-blur-sm">
            <Activity className="w-5 h-5 lg:w-6 lg:h-6" />
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl">DermaGPT</h1>
            <p className="text-emerald-100 text-xs lg:text-sm">Your AI Dermatology Expert</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div ref={scrollRef} className="space-y-4 max-w-4xl mx-auto">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8 lg:py-12 px-4"
            >
              <div className="inline-block bg-gradient-to-br from-emerald-500 to-teal-500 p-3 lg:p-4 rounded-2xl mb-4 shadow-xl">
                <Activity className="w-10 h-10 lg:w-12 lg:h-12 text-white" />
              </div>
              <h2 className="text-xl lg:text-2xl text-gray-800 mb-2">Welcome to DermaGPT!</h2>
              <p className="text-sm lg:text-base text-gray-600 mb-6 max-w-md mx-auto">
                I'm your AI dermatology assistant. Ask me anything about skin health, conditions, and care!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {SUGGESTED_QUESTIONS.map((question, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => handleSend(question)}
                    className="text-left p-3 lg:p-4 bg-emerald-50 hover:bg-emerald-100 rounded-xl border-2 border-emerald-200 transition-all duration-300 hover:shadow-md hover:border-emerald-400 group"
                  >
                    <p className="text-xs lg:text-sm text-gray-700 group-hover:text-gray-900">{question}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          
          {messages.map((message, idx) => (
            <ChatMessage key={message.id} message={message} index={idx} />
          ))}
          
          {isTyping && <TypingIndicator />}
          
          {/* Invisible element to scroll to */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-3 lg:p-6 bg-slate-50 border-t border-slate-200 flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-2 lg:gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your skin concerns..."
              className="flex-1 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 bg-white py-4 lg:py-6 text-sm lg:text-base"
              disabled={isTyping}
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="rounded-xl px-4 lg:px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
            >
              <Send className="w-4 h-4 lg:w-5 lg:h-5" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2 lg:mt-3 text-center">
            This is an AI assistant. Always consult a licensed dermatologist for medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}