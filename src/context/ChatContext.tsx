import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";

export type Message = {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: "text" | "audio" | "image";
  timestamp: number;
  replyToId?: string;
  isDeleted?: boolean;
  status?: "sending" | "sent" | "failed";
  isEdited?: boolean;
};

export type User = {
  id: string;
  name: string;
};

interface ChatContextType {
  user: User;
  messages: Message[];
  sendMessage: (content: string, type?: "text" | "audio" | "image", replyToId?: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  editMessage: (id: string, content: string) => Promise<void>;
  friendId: string | null;
  setFriendId: (id: string | null) => void;
  unreadCount: number;
  clearUnread: () => void;
  isLoading: boolean;
  isChatOpen: boolean;
  setIsChatOpen: (isOpen: boolean) => void;
  requestNotificationPermission: () => void;
  
  // Advanced features
  isConnected: boolean;
  hasMoreOlder: boolean;
  isLoadingOlder: boolean;
  loadOlderMessages: () => Promise<void>;
  editingMessage: Message | null;
  setEditingMessage: (msg: Message | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const isRoomId = (id: string) => id.startsWith("room_");

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user] = useState<User>(() => {
    const saved = localStorage.getItem("studyhub_user");
    const newId = `guest_${uuidv4().slice(0, 8)}`; 
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (!parsed.id) return { id: newId, name: newId };
            return parsed;
        } catch {
            return { id: newId, name: newId };
        }
    }
    const newUser = { id: newId, name: newId };
    localStorage.setItem("studyhub_user", JSON.stringify(newUser));
    return newUser;
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [friendId, setFriendId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Advanced States
  const [isConnected, setIsConnected] = useState(true);
  const [hasMoreOlder, setHasMoreOlder] = useState(true);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  // Offline / Outbox queue state
  const [pendingMessages, setPendingMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(`studyhub_pending_${user.id}`);
    return saved ? JSON.parse(saved) : [];
  });

  // Refs for tracking state safely in asynchronous operations
  const friendIdRef = useRef(friendId);
  const isChatOpenRef = useRef(isChatOpen);
  const userRef = useRef(user);
  const unreadCountRef = useRef(unreadCount);
  const lastFetchedTimestampRef = useRef<number>(0);
  const pendingMessagesRef = useRef<Message[]>(pendingMessages);

  useEffect(() => {
    friendIdRef.current = friendId;
  }, [friendId]);

  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
    if (isChatOpen) {
        setUnreadCount(0);
        document.title = "StudyHub - Master Mathematics";
    }
  }, [isChatOpen]);

  useEffect(() => {
    unreadCountRef.current = unreadCount;
    if (unreadCount > 0 && !isChatOpen) {
        document.title = `(Meow ${unreadCount}) StudyHub`;
    } else if (unreadCount === 0) {
        document.title = "StudyHub - Master Mathematics";
    }
  }, [unreadCount, isChatOpen]);

  useEffect(() => {
    pendingMessagesRef.current = pendingMessages;
    localStorage.setItem(`studyhub_pending_${user.id}`, JSON.stringify(pendingMessages));
  }, [pendingMessages, user.id]);

  const requestNotificationPermission = () => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  };

  // Helper: Merges and deduplicates messages by ID, sorting by timestamp
  const mergeMessages = (current: Message[], incoming: Message[]): Message[] => {
    const map = new Map<string, Message>();
    current.forEach(msg => map.set(msg.id, msg));
    incoming.forEach(msg => {
      const existing = map.get(msg.id);
      if (existing) {
        map.set(msg.id, {
          ...existing,
          ...msg,
          // Retain 'sending' state until server explicitly broadcasts or responds
          status: existing.status === 'sending' && msg.status !== 'sending' ? msg.status : existing.status,
        });
      } else {
        map.set(msg.id, msg);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  };

  // Cursor-based Pagination: Load older messages
  const loadOlderMessages = async () => {
    if (isLoadingOlder || !hasMoreOlder || !friendId) return;
    setIsLoadingOlder(true);
    try {
      const oldestMsg = messages[0];
      if (!oldestMsg) {
        setHasMoreOlder(false);
        setIsLoadingOlder(false);
        return;
      }
      const oldestDateStr = new Date(oldestMsg.timestamp).toISOString();

      let query = supabase
        .from('messages')
        .select('*')
        .lt('created_at', oldestDateStr)
        .order('created_at', { ascending: false })
        .limit(30);

      if (isRoomId(friendId)) {
        query = query.eq('receiver_id', friendId);
      } else {
        query = query.or(`and(sender_id.eq.${user.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${user.id})`);
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error fetching older messages:', error);
      } else if (data) {
        if (data.length < 30) {
          setHasMoreOlder(false);
        }
        const mappedOlder: Message[] = data.map((msg: any) => ({
          id: msg.id,
          senderId: msg.sender_id,
          receiverId: msg.receiver_id,
          content: msg.content,
          type: msg.type as "text" | "audio" | "image",
          timestamp: new Date(msg.created_at).getTime(),
          replyToId: msg.reply_to_id,
          isDeleted: msg.is_deleted,
          status: 'sent'
        }));
        setMessages(prev => mergeMessages(mappedOlder, prev));
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoadingOlder(false);
    }
  };

  // Sync missing messages since the last known timestamp (incremental)
  const syncMissedMessages = async () => {
    const currentFriendId = friendIdRef.current;
    if (!currentFriendId || lastFetchedTimestampRef.current === 0) return;

    try {
      const lastDateStr = new Date(lastFetchedTimestampRef.current).toISOString();
      let query = supabase
        .from('messages')
        .select('*')
        .gt('created_at', lastDateStr)
        .order('created_at', { ascending: true });

      if (isRoomId(currentFriendId)) {
        query = query.eq('receiver_id', currentFriendId);
      } else {
        query = query.or(`and(sender_id.eq.${user.id},receiver_id.eq.${currentFriendId}),and(sender_id.eq.${currentFriendId},receiver_id.eq.${user.id})`);
      }

      const { data, error } = await query;
      if (error) {
        console.error('Sync error:', error);
      } else if (data && data.length > 0) {
        const syncedMessages: Message[] = data.map((msg: any) => ({
          id: msg.id,
          senderId: msg.sender_id,
          receiverId: msg.receiver_id,
          content: msg.content,
          type: msg.type as "text" | "audio" | "image",
          timestamp: new Date(msg.created_at).getTime(),
          replyToId: msg.reply_to_id,
          isDeleted: msg.is_deleted,
          status: 'sent'
        }));
        
        setMessages(prev => mergeMessages(prev, syncedMessages));
        
        const newestTs = Math.max(...syncedMessages.map(m => m.timestamp));
        if (newestTs > lastFetchedTimestampRef.current) {
          lastFetchedTimestampRef.current = newestTs;
        }
      }
    } catch (err) {
      console.error('Error syncing:', err);
    }
  };

  // Flush pending messages in the background
  const flushPendingMessages = async () => {
    if (pendingMessagesRef.current.length === 0) return;
    const toSend = [...pendingMessagesRef.current];

    for (const msg of toSend) {
      try {
        const newMessageRow = {
          id: msg.id,
          sender_id: msg.senderId,
          receiver_id: msg.receiverId,
          content: msg.content,
          type: msg.type,
          reply_to_id: msg.replyToId,
          is_deleted: false,
        };

        const { error } = await supabase.from('messages').insert(newMessageRow);

        if (!error) {
          // Success: remove from pending list and update locally
          setPendingMessages(prev => prev.filter(m => m.id !== msg.id));
          setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'sent' } : m));
        } else {
          console.error('Error inserting pending message:', error);
        }
      } catch (err) {
        console.error('Failed to flush pending message:', err);
      }
    }
  };

  // Flush pending messages on online event
  useEffect(() => {
    const handleOnline = () => {
      setIsConnected(true);
      toast.success("Connected online! Syncing messages...");
      syncMissedMessages();
      flushPendingMessages();
    };

    const handleOffline = () => {
      setIsConnected(false);
      toast.error("You are offline. Outgoing messages will queue.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Fetch initial messages when friendId changes
  useEffect(() => {
    if (!friendId) {
      setMessages([]);
      setHasMoreOlder(false);
      return;
    }

    const fetchLatest = async () => {
      setIsLoading(true);
      setHasMoreOlder(true);
      try {
        let query = supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(30);

        if (isRoomId(friendId)) {
          query = query.eq('receiver_id', friendId);
        } else {
          query = query.or(`and(sender_id.eq.${user.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${user.id})`);
        }

        const { data, error } = await query;

        if (error) {
          console.error('Error fetching latest messages:', error);
          toast.error('Failed to load messages');
        } else if (data) {
          if (data.length < 30) {
            setHasMoreOlder(false);
          }
          const mappedMessages: Message[] = data.reverse().map((msg: any) => ({
            id: msg.id,
            senderId: msg.sender_id,
            receiverId: msg.receiver_id,
            content: msg.content,
            type: msg.type as "text" | "audio" | "image",
            timestamp: new Date(msg.created_at).getTime(),
            replyToId: msg.reply_to_id,
            isDeleted: msg.is_deleted,
            status: 'sent'
          }));

          // Mix in any local pending messages relevant to this conversation
          const relevantPending = pendingMessagesRef.current.filter(m => 
            isRoomId(friendId) 
              ? m.receiverId === friendId 
              : ((m.senderId === user.id && m.receiverId === friendId) || (m.senderId === friendId && m.receiverId === user.id))
          );

          const finalMessages = mergeMessages(mappedMessages, relevantPending);
          setMessages(finalMessages);

          if (finalMessages.length > 0) {
            const maxTs = Math.max(...finalMessages.filter(m => m.status !== 'sending').map(m => m.timestamp));
            lastFetchedTimestampRef.current = maxTs > 0 ? maxTs : Date.now();
          } else {
            lastFetchedTimestampRef.current = Date.now();
          }
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLatest();
  }, [friendId, user.id]);

  // Real-time PostgreSQL subscription with sync triggers
  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout | null = null;
    let channel: any = null;

    const createSubscription = () => {
      if (channel) {
        try {
          supabase.removeChannel(channel);
        } catch (e) {
          console.error("Error removing channel:", e);
        }
      }

      const uniqueChannelId = `messages_sub_${uuidv4().slice(0, 8)}`;
      channel = supabase
        .channel(uniqueChannelId)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'messages',
          },
          (payload) => {
            const currentFriendId = friendIdRef.current;
            const currentUser = userRef.current;
            const chatOpen = isChatOpenRef.current;

            if (payload.eventType === 'INSERT') {
              const newMsg = payload.new;
              
              const isRelevant = !!currentFriendId && (
                isRoomId(currentFriendId)
                  ? newMsg.receiver_id === currentFriendId
                  : (
                      (newMsg.sender_id === currentUser.id && newMsg.receiver_id === currentFriendId) ||
                      (newMsg.sender_id === currentFriendId && newMsg.receiver_id === currentUser.id)
                    )
              );

              const mappedMsg: Message = {
                id: newMsg.id,
                senderId: newMsg.sender_id,
                receiverId: newMsg.receiver_id,
                content: newMsg.content,
                type: newMsg.type as "text" | "audio" | "image",
                timestamp: new Date(newMsg.created_at).getTime(),
                replyToId: newMsg.reply_to_id,
                isDeleted: newMsg.is_deleted,
                status: 'sent'
              };

              if (isRelevant) {
                setMessages((prev) => mergeMessages(prev, [mappedMsg]));
                if (mappedMsg.timestamp > lastFetchedTimestampRef.current) {
                  lastFetchedTimestampRef.current = mappedMsg.timestamp;
                }
              }

              // Background Notifications for other users
              if (newMsg.receiver_id === currentUser.id && newMsg.sender_id !== currentUser.id) {
                const isChattingWithSender = (chatOpen && currentFriendId === newMsg.sender_id);
                const isHidden = document.hidden;
                
                if (!isChattingWithSender || isHidden) {
                    const newCount = unreadCountRef.current + 1;
                    unreadCountRef.current = newCount;
                    setUnreadCount(newCount);

                    // Push Notification
                    if ("Notification" in window && Notification.permission === "granted") {
                      const title = `meow`;
                      const options = {
                        body: `meow`,
                        icon: "/icon.svg",
                        tag: "studyhub-chat",
                        vibrate: [200, 100, 200]
                      };

                      if ('serviceWorker' in navigator) {
                        navigator.serviceWorker.ready.then(registration => {
                          registration.showNotification(title, options);
                        });
                      } else {
                        new Notification(title, options);
                      }
                    }

                    // Inside UI Toast
                    toast.custom((t) => (
                        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-sm bg-[#1c1c1e] shadow-lg rounded-full pointer-events-auto flex items-center justify-center border border-gray-800 px-6 py-2`}>
                          <p className="text-sm font-semibold text-white tracking-wide animate-pulse">
                            meow 🐾
                          </p>
                        </div>
                    ), { duration: 3000 });
                }
              }

            } else if (payload.eventType === 'UPDATE') {
              const updatedMsg = payload.new;
              setMessages(prev => prev.map(msg => {
                  if (msg.id === updatedMsg.id) {
                      return {
                         ...msg,
                         content: updatedMsg.content,
                         isDeleted: updatedMsg.is_deleted,
                         isEdited: !updatedMsg.is_deleted // If not deleted, it was edited
                      };
                  }
                  return msg;
              }));
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setIsConnected(true);
            syncMissedMessages();
            flushPendingMessages();
          } else {
            setIsConnected(false);
            if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              if (reconnectTimeout) clearTimeout(reconnectTimeout);
              reconnectTimeout = setTimeout(() => {
                createSubscription();
              }, 3000); // Exponential backoff or simple reconnect schedule
            }
          }
        });
    };

    createSubscription();

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (channel) {
        try {
          supabase.removeChannel(channel);
        } catch (e) {
          console.error("Error cleaning up channel on unmount:", e);
        }
      }
    };
  }, []); 

  // Send message helper (Optimistic, offline queueing)
  const sendMessage = async (content: string, type: "text" | "audio" | "image" = "text", replyToId?: string) => {
    if (!friendId) {
        toast.error("No active chat!");
        return;
    }

    const clientGeneratedId = uuidv4();
    const optimisticMessage: Message = {
      id: clientGeneratedId,
      senderId: user.id,
      receiverId: friendId,
      content,
      type,
      timestamp: Date.now(),
      replyToId,
      isDeleted: false,
      status: 'sending'
    };

    // Render instantly in the UI
    setMessages(prev => mergeMessages(prev, [optimisticMessage]));

    const newMessageRow = {
      id: clientGeneratedId,
      sender_id: user.id,
      receiver_id: friendId,
      content,
      type,
      reply_to_id: replyToId,
      is_deleted: false,
    };

    try {
      const { error } = await supabase.from('messages').insert(newMessageRow);

      if (error) {
        console.error('Error sending message:', error);
        
        // Flag local message as failed
        setMessages(prev => prev.map(m => m.id === clientGeneratedId ? { ...m, status: 'failed' } : m));
        
        // Add to offline pending messages
        setPendingMessages(prev => [...prev, optimisticMessage]);
        toast.error('Offline / sending failed. Will retry automatically.');
      } else {
        // Flag local message as sent
        setMessages(prev => prev.map(m => m.id === clientGeneratedId ? { ...m, status: 'sent' } : m));
        lastFetchedTimestampRef.current = Math.max(lastFetchedTimestampRef.current, optimisticMessage.timestamp);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.map(m => m.id === clientGeneratedId ? { ...m, status: 'failed' } : m));
      setPendingMessages(prev => [...prev, optimisticMessage]);
    }
  };

  // Edit message helper
  const editMessage = async (id: string, content: string) => {
    // Optimistic UI update
    setMessages(prev => prev.map(msg => msg.id === id ? { ...msg, content, isEdited: true } : msg));

    try {
      const { error } = await supabase
        .from('messages')
        .update({ content })
        .eq('id', id);

      if (error) {
        console.error('Error editing message:', error);
        toast.error('Failed to edit message');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Soft delete message helper
  const deleteMessage = async (id: string) => {
    // Optimistic UI update
    setMessages(prev => prev.map(msg => msg.id === id ? { ...msg, isDeleted: true, content: 'Message unsent' } : msg));

    try {
      const { error } = await supabase
          .from('messages')
          .update({ is_deleted: true, content: 'Message unsent' })
          .eq('id', id);
          
      if (error) {
          console.error('Error deleting message:', error);
          toast.error('Failed to delete message');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const clearUnread = () => setUnreadCount(0);

  return (
    <ChatContext.Provider
      value={{
        user,
        messages,
        sendMessage,
        deleteMessage,
        editMessage,
        friendId,
        setFriendId,
        unreadCount,
        clearUnread,
        isLoading,
        isChatOpen,
        setIsChatOpen,
        requestNotificationPermission,
        
        // Advanced
        isConnected,
        hasMoreOlder,
        isLoadingOlder,
        loadOlderMessages,
        editingMessage,
        setEditingMessage
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
};
