import React, { useRef, useEffect } from "react";
import { useChat, Message } from "../../context/ChatContext";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";

export const ChatWindow = () => {
  const { 
    messages, 
    user, 
    isLoading, 
    isConnected, 
    hasMoreOlder, 
    isLoadingOlder, 
    loadOlderMessages 
  } = useChat();
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [replyingTo, setReplyingTo] = React.useState<Message | undefined>(undefined);

  const sortedMessages = [...messages].sort((a, b) => a.timestamp - b.timestamp);

  // Auto scroll to bottom on initial render
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [friendIdForScrollReset(sortedMessages)]);

  // Scroll to bottom when replying
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [replyingTo]);

  // Keep track of message count to detect new outgoing/incoming messages
  const prevMessagesCountRef = useRef(sortedMessages.length);
  useEffect(() => {
    if (sortedMessages.length > prevMessagesCountRef.current) {
      const container = scrollContainerRef.current;
      if (container) {
        // Only auto scroll to bottom if user is already near the bottom
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 300;
        if (isNearBottom) {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }
    prevMessagesCountRef.current = sortedMessages.length;
  }, [sortedMessages.length]);

  // Prevent scroll jumps when fetching older pages
  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    if (container.scrollTop < 30 && hasMoreOlder && !isLoadingOlder && !isLoading) {
      const prevScrollHeight = container.scrollHeight;
      const prevScrollTop = container.scrollTop;

      await loadOlderMessages();

      // Maintain scroll position perfectly
      setTimeout(() => {
        if (container) {
          container.scrollTop = container.scrollHeight - prevScrollHeight + prevScrollTop;
        }
      }, 10);
    }
  };

  // Helper to trigger initial scroll reset on friend change
  function friendIdForScrollReset(msgs: Message[]) {
    if (msgs.length === 0) return "";
    return msgs[0].receiverId + "_" + msgs[0].senderId;
  }

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Offline Status Alert */}
      {!isConnected && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-400 text-xs py-1.5 px-3 text-center animate-pulse select-none font-medium">
          Offline Mode — messages will sync when connection returns
        </div>
      )}

      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent"
      >
        {/* Older messages loading spinner */}
        {isLoadingOlder && (
          <div className="flex items-center justify-center py-2 text-gray-500">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
            <span className="text-xs">Loading older messages...</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs">Loading messages...</p>
          </div>
        ) : sortedMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
            <p className="text-sm">No messages yet.</p>
            <p className="text-xs">Say Hi!</p>
          </div>
        ) : (
          sortedMessages.map((msg, index) => {
            const isMe = msg.senderId === user.id;
            const showAvatar = !isMe && (index === 0 || sortedMessages[index - 1].senderId !== msg.senderId);
            return (
              <MessageBubble
                key={msg.id}
                message={msg}
                isMe={isMe}
                showAvatar={showAvatar}
                onReply={() => setReplyingTo(msg)}
              />
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      
      <ChatInput 
        replyingTo={replyingTo} 
        onCancelReply={() => setReplyingTo(undefined)} 
      />
    </div>
  );
};
