import { useState, useRef, useEffect } from "react";
import { Smile, Image as ImageIcon, Mic, Send, X, Edit3 } from "lucide-react";
import EmojiPicker, { Theme } from "emoji-picker-react";
import { useChat, Message } from "../../context/ChatContext";
import toast from "react-hot-toast";

interface ChatInputProps {
  replyingTo?: Message;
  onCancelReply?: () => void;
}

export const ChatInput = ({ replyingTo, onCancelReply }: ChatInputProps) => {
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const { sendMessage, editingMessage, setEditingMessage, editMessage } = useChat();
  
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Prefill text when editing a message
  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.content);
      inputRef.current?.focus();
    } else {
      setText("");
    }
  }, [editingMessage]);

  const handleSend = () => {
    if (!text.trim()) return;
    
    if (editingMessage) {
      editMessage(editingMessage.id, text);
      setEditingMessage(null);
    } else {
      sendMessage(text, "text", replyingTo?.id);
      onCancelReply?.();
    }
    
    setText("");
    setShowEmoji(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emojiData: any) => {
    setText((prev) => prev + emojiData.emoji);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          sendMessage(base64Audio, "audio", replyingTo?.id);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const cancelRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
          const recorder = mediaRecorderRef.current;
          audioChunksRef.current = [];
          recorder.onstop = () => {
              recorder.stream.getTracks().forEach(track => track.stop());
          };
          recorder.stop();
          setIsRecording(false);
          if (timerRef.current) clearInterval(timerRef.current);
      }
  };

  const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleImageClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e: any) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error("File too large (max 5MB)");
                return;
            }
            const reader = new FileReader();
            reader.onload = (readerEvent) => {
                sendMessage(readerEvent.target?.result as string, "image", replyingTo?.id);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
  };

  return (
    <div className="p-3 bg-black border-t border-gray-800 relative z-20">
      {/* Reply Banner */}
      {replyingTo && !editingMessage && (
        <div className="flex items-center justify-between bg-gray-900/50 p-2 rounded-t-lg mb-2 border-l-2 border-blue-500 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <div className="text-xs text-gray-400 truncate max-w-[80%]">
            Replying to <span className="font-bold text-gray-300">User</span>: {replyingTo.content.substring(0, 30)}...
          </div>
          <button onClick={onCancelReply}>
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      )}

      {/* Editing Banner */}
      {editingMessage && (
        <div className="flex items-center justify-between bg-gray-900/50 p-2 rounded-t-lg mb-2 border-l-2 border-yellow-500 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <div className="text-xs text-gray-400 truncate max-w-[80%] flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5 text-yellow-500" />
            <span>Editing message:</span>
            <span className="font-bold text-gray-300 truncate max-w-[150px]">
              {editingMessage.content.substring(0, 30)}
            </span>
          </div>
          <button onClick={() => setEditingMessage(null)}>
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      )}

      {showEmoji && (
        <div className="absolute bottom-16 right-4 z-30">
          <EmojiPicker onEmojiClick={handleEmojiClick} theme={"dark" as Theme} />
        </div>
      )}

      <div className="flex items-center gap-2 bg-[#1c1c1e] rounded-full p-1 pl-4 border border-gray-800">
        {isRecording ? (
             <div className="flex-1 flex items-center justify-between px-2">
                 <div className="flex items-center gap-2">
                     <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                     <span className="text-white font-mono text-sm">{formatTime(recordingTime)}</span>
                 </div>
                 <div className="flex items-center gap-2">
                     <button onClick={cancelRecording} className="p-2 text-gray-400 hover:text-white text-xs font-bold uppercase">Cancel</button>
                     <button onClick={stopRecording} className="p-2 bg-blue-600 rounded-full text-white hover:bg-blue-700">
                         <Send className="w-4 h-4" />
                     </button>
                 </div>
             </div>
        ) : (
            <>
                <button onClick={handleImageClick} className="p-2 text-white hover:bg-gray-800 rounded-full transition-colors">
                <ImageIcon className="w-5 h-5" />
                </button>
                
                <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={editingMessage ? "Edit message..." : "Message..."}
                className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
                />

                {text.trim() ? (
                <button onClick={handleSend} className="p-2 text-blue-500 hover:text-blue-400 font-bold text-sm transition-colors">
                    {editingMessage ? "Save" : "Send"}
                </button>
                ) : (
                <>
                    <button onClick={() => setShowEmoji(!showEmoji)} className="p-2 text-white hover:bg-gray-800 rounded-full transition-colors">
                    <Smile className="w-5 h-5" />
                    </button>
                    <button onClick={startRecording} className="p-2 text-white hover:bg-gray-800 rounded-full transition-colors">
                    <Mic className="w-5 h-5" />
                    </button>
                </>
                )}
            </>
        )}
      </div>
    </div>
  );
};
