import { Plus, MessageSquare, Trash2, User, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { motion } from 'motion/react';
import { Chat } from '../App';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface SidebarProps {
  chats: Chat[];
  currentChatId: string;
  user: { name: string; email?: string };
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onLogout: () => void;
}

export function Sidebar({ chats, currentChatId, user, onSelectChat, onNewChat, onDeleteChat, onLogout }: SidebarProps) {
  return (
    <div className="w-full lg:w-80 h-full bg-gradient-to-b from-emerald-900 to-teal-900 text-white flex flex-col border-r border-emerald-700">
      {/* Header with New Chat Button */}
      <div className="p-4 border-b border-emerald-700/50">
        <Button
          onClick={onNewChat}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-6 flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-emerald-500/50"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </Button>
      </div>

      {/* Chat History */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-2">
          {chats.map((chat, index) => (
            <motion.div
              key={chat.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative group"
            >
              <button
                onClick={() => onSelectChat(chat.id)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                  currentChatId === chat.id
                    ? 'bg-emerald-600 shadow-lg'
                    : 'bg-emerald-800/50 hover:bg-emerald-700/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm">{chat.title}</p>
                    <p className="text-xs text-emerald-300 mt-1">
                      {chat.messages.length} messages
                    </p>
                  </div>
                </div>
              </button>
              {currentChatId === chat.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-500 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      {/* User Profile at Bottom */}
      <div className="p-4 border-t border-emerald-700/50 space-y-2">
        <div className="flex items-center gap-3 p-3 bg-emerald-800/50 rounded-xl">
          <Avatar className="w-10 h-10 border-2 border-emerald-400">
            <AvatarImage src="" />
            <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-400 text-emerald-900">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="truncate">{user.name}</p>
            <p className="text-xs text-emerald-300 truncate">{user.email || 'DermaGPT User'}</p>
          </div>
        </div>
        <Button
          onClick={onLogout}
          variant="ghost"
          className="w-full text-white hover:bg-emerald-800/50 rounded-xl flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </Button>
      </div>
    </div>
  );
}