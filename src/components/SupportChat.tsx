import { useState, useEffect, useRef, FormEvent } from 'react';
import { ChatMessage } from '../types';
import { MessageSquare, Send, X, ShieldAlert } from 'lucide-react';

interface SupportChatProps {
  currentRole: string;
  userName: string;
}

export default function SupportChat({ currentRole, userName }: SupportChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchChats();
      const interval = setInterval(fetchChats, 6000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchChats = async () => {
    try {
      const res = await fetch('/api/chats');
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Failed to load chats:', err);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsSending(true);
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: currentRole,
          senderName: userName,
          text: inputText
        })
      });

      if (res.ok) {
        const newMsg = await res.json();
        setMessages(prev => [...prev, newMsg]);
        setInputText('');
        
        // Fetch again shortly to catch automated replies
        setTimeout(fetchChats, 1600);
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans" id="restringing-support-chat">
      {/* Chat bubble button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-neon-yellow text-brand-black px-4 py-3 rounded-full font-display font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all glow-yellow border border-neon-yellow"
          id="chat-trigger-btn"
        >
          <MessageSquare className="w-5 h-5" />
          <span>Restringing Lab Chat</span>
        </button>
      )}

      {/* Actual Chat Window */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[480px] rounded-2xl bg-brand-charcoal border border-brand-light-grey shadow-2xl flex flex-col overflow-hidden glow-blue animate-fade-in">
          {/* Channel Header */}
          <div className="bg-brand-black p-4 border-b border-brand-light-grey flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-neon-yellow animate-pulse"></div>
              <div>
                <h4 className="font-display font-medium text-white text-sm">Jaga Restringing Lab</h4>
                <p className="text-xs text-neutral-400">Precision Calibrations Support</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-brand-grey transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Guidelines Banner */}
          <div className="bg-[#1a1300] px-4 py-2 border-b border-yellow-900/40 flex items-center gap-2 text-[11px] text-yellow-300">
            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Customize tension parameters, stencils, or knot options here.</span>
          </div>

          {/* Messages Display */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-brand-charcoal" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                <MessageSquare className="w-8 h-8 text-neutral-600" />
                <p className="text-sm text-neutral-400">No lab logs yet</p>
                <p className="text-xs text-neutral-500">Send a message to clarify custom racket stringing instructions!</p>
              </div>
            ) : (
              messages.map((m) => {
                const isMe = m.sender === currentRole;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-neutral-500 mb-0.5 px-1 font-mono">
                      {m.senderName} ({m.sender.toUpperCase()})
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs font-sans break-words ${
                        isMe
                          ? 'bg-electric-blue text-white rounded-tr-none'
                          : m.sender === 'system'
                          ? 'bg-neutral-800 text-neutral-200 rounded-tl-none border border-neutral-700'
                          : 'bg-brand-grey text-neutral-100 rounded-tl-none border border-brand-light-grey'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Text Input Block */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-brand-light-grey bg-brand-black flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="E.g., Blue paint stencil with cross knot..."
              className="flex-1 bg-brand-grey border border-brand-light-grey rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-electric-blue transition-all"
              id="chat-input-text"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              className="bg-electric-blue disabled:opacity-50 text-white p-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              id="send-chat-btn"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
