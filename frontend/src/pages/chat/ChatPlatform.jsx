import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCheck,
  Clock,
  MessageSquare,
  Search,
  Send,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../lib/auth';
import {
  getConversations,
  getMessages,
  markMessagesRead,
  sendMessage,
} from '../../api/messageApi';

export default function ChatPlatform({ onBack, onToggleSidebar }) {
  const { user, role } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [search, setSearch] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [chatError, setChatError] = useState('');

  const messagesEndRef = useRef(null);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const fetchConversations = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoadingConvs(true);
    try {
      const res = await getConversations();
      const list = res?.data?.data || [];
      setConversations(list);

      if (list.length > 0) {
        if (!activeIdRef.current || !list.some((c) => c.id === activeIdRef.current)) {
          setActiveId(list[0].id);
        }
      } else {
        setActiveId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      if (!isSilent) setLoadingConvs(false);
    }
  }, []);

  const fetchActiveMessages = useCallback(
    async (mentorshipId, isSilent = false) => {
      if (!mentorshipId) return;
      if (!isSilent) setLoadingMessages(true);
      try {
        const res = await getMessages(mentorshipId);
        const msgs = res?.data?.data || [];
        setMessages(msgs);
        setConversations((prev) =>
          prev.map((c) => (c.id === mentorshipId ? { ...c, unreadCount: 0 } : c))
        );
        if (!isSilent) setTimeout(() => scrollToBottom(false), 50);
      } catch (err) {
        console.error('Failed to load messages:', err);
      } finally {
        if (!isSilent) setLoadingMessages(false);
      }
    },
    [scrollToBottom]
  );

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (activeId) {
      fetchActiveMessages(activeId, false);
      markMessagesRead(activeId).catch(() => {});
    } else {
      setMessages([]);
    }
  }, [activeId, fetchActiveMessages]);

  useEffect(() => {
    const msgInterval = setInterval(() => {
      if (activeIdRef.current) fetchActiveMessages(activeIdRef.current, true);
    }, 3000);
    const convInterval = setInterval(() => {
      fetchConversations(true);
    }, 10000);
    return () => {
      clearInterval(msgInterval);
      clearInterval(convInterval);
    };
  }, [fetchActiveMessages, fetchConversations]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchConversations(false);
      if (activeIdRef.current) await fetchActiveMessages(activeIdRef.current, false);
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || !activeId || sending) return;

    const currentConv = conversations.find((c) => c.id === activeId);
    if (!currentConv) return;

    const currentUserId = user?.id || user?._id;
    const tempId = `temp-${Date.now()}`;
    const optimistic = {
      _id: tempId,
      mentorshipId: activeId,
      senderId: currentUserId,
      receiverId: currentConv.partner?.id,
      text: trimmed,
      createdAt: new Date().toISOString(),
      read: false,
      isOptimistic: true,
    };

    setMessages((prev) => [...prev, optimistic]);
    setInputText('');
    setChatError('');
    setSending(true);
    setTimeout(() => scrollToBottom(true), 30);

    try {
      const res = await sendMessage(activeId, trimmed);
      const savedMessage = res?.data?.data;
      if (savedMessage) {
        setMessages((prev) => prev.map((m) => (m._id === tempId ? savedMessage : m)));
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? {
                ...c,
                lastMessage: savedMessage || {
                  text: trimmed,
                  senderId: currentUserId,
                  createdAt: new Date().toISOString(),
                },
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m._id !== tempId));
      setChatError(
        err.response?.data?.error || 'Failed to send message. Ensure mentorship is active.'
      );
    } finally {
      setSending(false);
      setTimeout(() => scrollToBottom(true), 50);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeId);
  const filteredConvs = conversations.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      (c.partner?.name || '').toLowerCase().includes(q) ||
      (c.domain || '').toLowerCase().includes(q)
    );
  });

  const currentUserId = String(user?.id || user?._id || '');

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] flex flex-col h-screen">
      <Header
        title={role === 'alumni' ? 'Scholar Direct Correspondence' : 'Alumni Mentor Messages'}
        subtitle="Scoped 1-on-1 real-time threads tied to active mentorship tracks"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={handleRefresh}
        isRefreshing={refreshing}
      />

      <main className="flex-1 min-h-0 p-4 sm:p-6 max-w-7xl w-full mx-auto">
        {loadingConvs ? (
          <LoadingSpinner message="Loading encrypted mentorship threads..." />
        ) : conversations.length === 0 ? (
          <div className="surface-card p-12 text-center space-y-2 max-w-lg mx-auto mt-10">
            <MessageSquare className="w-8 h-8 text-[#C9A46B] mx-auto" />
            <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
              No Active Conversations Yet
            </h2>
            <p className="text-xs text-[#827A6E] leading-relaxed">
              Conversations unlock automatically once a mentorship request is accepted.
            </p>
          </div>
        ) : (
          <div className="surface-card h-[calc(100vh-140px)] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#C9A46B]/16 flex flex-col bg-[#12100E] min-h-0">
              <div className="p-3 border-b border-[#C9A46B]/14 bg-[#151311]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter threads..."
                    className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#C9A46B]/20 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-[#C9A46B]/10">
                {filteredConvs.map((conv) => {
                  const selected = conv.id === activeId;
                  return (
                    <button
                      type="button"
                      key={conv.id}
                      onClick={() => setActiveId(conv.id)}
                      className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1B1815] border-l-2 border-[#C9A46B]'
                          : 'hover:bg-[#161412]'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial font-bold text-sm flex items-center justify-center shrink-0">
                        {(conv.partner?.name || 'M').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-editorial text-base text-[#F5EFE6] truncate">
                            {conv.partner?.name || 'Mentor Partner'}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="font-mono-data text-[10px] px-1.5 py-0.5 rounded-full bg-[#C9A46B] text-[#0D0C0B] font-bold">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-[#C9A46B] truncate">
                          {conv.domain || 'Mentorship Track'}
                        </div>
                        <p className="text-[11px] text-[#827A6E] truncate mt-0.5">
                          {conv.lastMessage?.text || 'Start the conversation...'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="md:col-span-8 flex flex-col bg-[#151311] min-h-0">
              {activeConversation ? (
                <>
                  <div className="px-5 py-3.5 border-b border-[#C9A46B]/14 flex items-center justify-between gap-3 bg-[#181512]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#3C7F5D] text-[#F5EFE6] font-serif-editorial font-bold text-sm flex items-center justify-center shrink-0">
                        {(activeConversation.partner?.name || 'M').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-serif-editorial text-lg text-[#F5EFE6] truncate flex items-center gap-1.5">
                          <span>{activeConversation.partner?.name}</span>
                          <UserCheck className="w-3.5 h-3.5 text-[#7FD1A6]" />
                        </div>
                        <p className="text-[10px] text-[#C9A46B] uppercase tracking-wider truncate">
                          {activeConversation.domain || 'Mentorship'} · Active Track
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#0E0D0B]">
                    {loadingMessages ? (
                      <div className="text-center py-8 text-xs text-[#827A6E]">
                        Loading messages...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-10 text-xs text-[#827A6E]">
                        No messages yet. Introduce yourself and align on session goals.
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const mine = String(msg.senderId?._id || msg.senderId) === currentUserId;
                        return (
                          <div
                            key={msg._id}
                            className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                                mine
                                  ? 'bg-[#C9A46B] text-[#0D0C0B] font-medium'
                                  : 'bg-[#191613] border border-[#C9A46B]/18 text-[#F5EFE6]'
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                              <div
                                className={`mt-1 flex items-center justify-end gap-1 font-mono-data text-[10px] ${
                                  mine ? 'text-[#2C2417]' : 'text-[#827A6E]'
                                }`}
                              >
                                <span>
                                  {msg.createdAt
                                    ? new Date(msg.createdAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })
                                    : ''}
                                </span>
                                {mine &&
                                  (msg.isOptimistic ? (
                                    <Clock className="w-3 h-3" />
                                  ) : (
                                    <CheckCheck className="w-3 h-3" />
                                  ))}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {chatError && (
                    <div className="px-4 py-2 bg-[#C85A5A]/12 border-t border-[#C85A5A]/30 text-xs text-[#F4B4B4] flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{chatError}</span>
                    </div>
                  )}

                  <form
                    onSubmit={handleSendMessage}
                    className="p-3.5 border-t border-[#C9A46B]/14 bg-[#181512] flex items-center gap-2.5"
                  >
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 h-10 px-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#11100E] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim() || sending}
                      className="liquid-glass-btn inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5 text-[#E2C899]" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-[#827A6E]">
                  Select a conversation thread to start messaging.
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
