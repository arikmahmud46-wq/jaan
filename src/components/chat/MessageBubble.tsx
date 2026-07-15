import { useState, useRef, useEffect } from "react";
import { Message, useChat } from "../../context/ChatContext";
import { format } from "date-fns";
import { Trash2, Reply, Edit3 } from "lucide-react";
import { cn } from "../../utils/cn";

export interface MessageBubbleProps {
  message: Message;
  isMe: boolean;
  showAvatar: boolean;
  onReply: () => void;
}

export const MessageBubble = ({ message, isMe, showAvatar, onReply }: MessageBubbleProps) => {
  const { deleteMessage, messages, setEditingMessage, sendMessage } = useChat();
  const [showMobileActions, setShowMobileActions] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const repliedMessage = message.replyToId ? messages.find(m => m.id === message.replyToId) : null;

  // Close actions menu when clicking outside
  useEffect(() => {
    if (!showMobileActions) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMobileActions(false);
      }
    };
    const handleTouchOutside = (event: TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMobileActions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleTouchOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleTouchOutside);
    };
  }, [showMobileActions]);

  const handleBubbleClick = (e: React.MouseEvent) => {
    if (message.isDeleted) return;
    
    const target = e.target as HTMLElement;
    if (target.closest('audio') || target.closest('button') || target.closest('a')) {
      return;
    }
    
    setShowMobileActions((prev) => !prev);
  };

  return (
    <div className={cn("flex w-full group mb-1", isMe ? "justify-end" : "justify-start")}>
      {!isMe && showAvatar ? (
         <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-pink-600 p-[2px] mr-2 self-end select-none">
           <div className="w-full h-full rounded-full bg-gray-900 border-2 border-black" />
         </div>
      ) : !isMe && !showAvatar ? (
        <div className="w-8 mr-2" /> 
      ) : null}

      <div className="flex flex-col max-w-[65%] md:max-w-[70%] relative">
        {repliedMessage && (
           <div className="text-[10px] text-gray-400 mb-1 ml-2 bg-gray-800/50 p-2 rounded-lg self-start border-l-2 border-gray-600 flex items-center gap-2 max-w-full truncate">
             <Reply className="w-3 h-3" />
             <span className="truncate">
               {repliedMessage.isDeleted ? "Deleted message" : 
                repliedMessage.type === 'image' ? "Image" :
                repliedMessage.type === 'audio' ? "Audio" :
                repliedMessage.content}
             </span>
           </div>
        )}

        <div className="relative">
          <div 
            onClick={handleBubbleClick}
            className={cn(
              "px-4 py-2 rounded-2xl break-words relative cursor-pointer select-none md:select-text",
              isMe ? "bg-blue-600 text-white rounded-br-sm" : "bg-[#262626] text-white rounded-bl-sm",
              message.isDeleted && "bg-transparent border border-red-900/50 text-gray-500 italic",
              message.status === 'failed' && "border border-red-500/30"
            )}
          >
            {message.isDeleted ? (
              <span>Message unsent</span>
            ) : message.type === "image" ? (
               <img src={message.content} alt="Shared" className="max-w-full rounded-lg" referrerPolicy="no-referrer" />
            ) : message.type === "audio" ? (
               <div className="flex items-center gap-2 min-w-[200px]">
                  <audio controls src={message.content} className="w-full h-8" />
               </div>
            ) : (
              <span>{message.content}</span>
            )}
          </div>

          {/* Actions Menu (Reply / Edit / Delete) */}
          {!message.isDeleted && (
              <div 
                ref={menuRef}
                className={cn(
                  "absolute flex gap-1.5 bg-[#1c1c1e] md:bg-black/90 backdrop-blur-md rounded-full p-1 z-30 border border-gray-800 transition-all duration-150 shadow-xl",
                  "top-1/2 -translate-y-1/2",
                  isMe ? "right-full mr-2" : "left-full ml-2",
                  showMobileActions 
                    ? "opacity-100 scale-100 pointer-events-auto" 
                    : "opacity-0 scale-95 pointer-events-none md:group-hover:opacity-100 md:group-hover:scale-100 md:group-hover:pointer-events-auto"
                )}
              >
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onReply();
                      setShowMobileActions(false);
                    }} 
                    className="p-1 hover:text-blue-400 text-gray-300 transition-colors" 
                    title="Reply"
                  >
                      <Reply className="w-3.5 h-3.5" />
                  </button>
                  {isMe && message.type === 'text' && message.status !== 'sending' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingMessage(message);
                          setShowMobileActions(false);
                        }} 
                        className="p-1 hover:text-yellow-400 text-gray-300 transition-colors" 
                        title="Edit"
                      >
                          <Edit3 className="w-3.5 h-3.5" />
                      </button>
                  )}
                  {isMe && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMessage(message.id);
                          setShowMobileActions(false);
                        }} 
                        className="p-1 hover:text-red-400 text-gray-300 transition-colors" 
                        title="Delete"
                      >
                          <Trash2 className="w-3.5 h-3.5" />
                      </button>
                  )}
              </div>
          )}
        </div>
        
        {/* Timestamp & Status Feedback */}
        <div className={cn(
          "flex items-center gap-1.5 mt-1 opacity-0 group-hover:opacity-100 transition-opacity select-none",
          isMe ? "justify-end" : "justify-start"
        )}>
          {message.isEdited && (
            <span className="text-[9px] text-gray-500 font-medium">(edited)</span>
          )}
          <span className="text-[10px] text-gray-500">
            {format(message.timestamp, "h:mm a")}
          </span>
          {isMe && (
            <span 
              className={cn(
                "text-[9px] font-bold",
                message.status === 'sending' && "text-blue-400 animate-pulse",
                message.status === 'failed' && "text-red-500 cursor-pointer hover:underline"
              )}
              onClick={() => {
                if (message.status === 'failed') {
                  deleteMessage(message.id);
                  sendMessage(message.content, message.type, message.replyToId);
                }
              }}
            >
              {message.status === 'sending' && "· Sending"}
              {message.status === 'failed' && "· Failed (Tap to retry)"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
