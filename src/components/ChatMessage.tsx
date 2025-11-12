import React from 'react';
import { motion } from 'motion/react';
import { Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatMessageProps {
  message: Message;
  index: number;
}

export function ChatMessage({ message, index }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`flex gap-3 lg:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex gap-3 lg:gap-4 max-w-[85%] lg:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div
          className={`flex-shrink-0 w-9 h-9 lg:w-11 lg:h-11 rounded-full flex items-center justify-center shadow-lg ${
            isUser
              ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
              : 'bg-gradient-to-br from-emerald-500 to-teal-600'
          }`}
        >
          {isUser ? (
            <User className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
          ) : (
            <Bot className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
          )}
        </div>

        {/* Message Content */}
        <div className="flex flex-col gap-1">
          <div
            className={`px-4 py-3 lg:px-5 lg:py-3.5 rounded-2xl ${
              isUser
                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md rounded-br-sm'
                : 'bg-white text-gray-800 border border-slate-200 shadow-sm rounded-bl-sm'
            }`}
          >
            {isUser ? (
              // User messages - simple text display
              <p className="whitespace-pre-wrap leading-relaxed text-sm lg:text-base">{message.content}</p>
            ) : (
              // AI messages - render markdown with beautiful styling
              <div className="prose prose-sm lg:prose-base max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Paragraphs
                    p: ({ children }) => (
                      <p className="mb-3 last:mb-0 leading-relaxed text-gray-800">{children}</p>
                    ),
                    // Headings
                    h1: ({ children }) => (
                      <h1 className="text-xl lg:text-2xl font-bold mb-3 mt-4 first:mt-0 text-gray-900">{children}</h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-lg lg:text-xl font-bold mb-2 mt-3 first:mt-0 text-gray-900">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-base lg:text-lg font-semibold mb-2 mt-3 first:mt-0 text-gray-900">{children}</h3>
                    ),
                    // Lists
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside mb-3 space-y-1.5 text-gray-800">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside mb-3 space-y-1.5 text-gray-800">{children}</ol>
                    ),
                    li: ({ children }) => (
                      <li className="leading-relaxed ml-1">{children}</li>
                    ),
                    // Code blocks
                    code: ({ inline, children, ...props }: any) => {
                      return inline ? (
                        <code className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                          {children}
                        </code>
                      ) : (
                        <code className="block bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto text-sm font-mono my-2" {...props}>
                          {children}
                        </code>
                      );
                    },
                    // Blockquotes
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-emerald-500 pl-4 italic my-3 text-gray-700">
                        {children}
                      </blockquote>
                    ),
                    // Links
                    a: ({ children, href }) => (
                      <a href={href} className="text-emerald-600 hover:text-emerald-700 underline" target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                    // Strong/Bold
                    strong: ({ children }) => (
                      <strong className="font-bold text-gray-900">{children}</strong>
                    ),
                    // Emphasis/Italic
                    em: ({ children }) => (
                      <em className="italic text-gray-800">{children}</em>
                    ),
                    // Horizontal rule
                    hr: () => (
                      <hr className="my-4 border-gray-300" />
                    ),
                    // Tables
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-3">
                        <table className="min-w-full border-collapse border border-slate-300">{children}</table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-emerald-50">{children}</thead>
                    ),
                    th: ({ children }) => (
                      <th className="border border-slate-300 px-3 py-2 text-left font-semibold text-gray-900">{children}</th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-slate-300 px-3 py-2 text-gray-800">{children}</td>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>
          <span className={`text-xs text-gray-400 px-2 ${isUser ? 'text-right' : 'text-left'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}