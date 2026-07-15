import { useState } from "react";
import { X, Copy, ChevronLeft, MessageSquare, Bell } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { ChatWindow } from "./ChatWindow";
import toast from "react-hot-toast";

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatModal = ({ isOpen, onClose }: ChatModalProps) => {
  const { user, friendId, setFriendId } = useChat();
  const [inputFriendId, setInputFriendId] = useState("");

  if (!isOpen) return null;

  const getDisplayName = (id: string) => {
    if (id.startsWith("room_")) {
      // Turn "room_general_study" back into "General Study"
      return id
        .slice("room_".length)
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
    // Guest IDs already include the "guest_" prefix, so don't add it again.
    return id.length > 16 ? `${id.slice(0, 16)}…` : id;
  };

  const isRoom = friendId?.startsWith("room_") ?? false;

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.id);
    toast.success("ID copied to clipboard!");
  };

  const handleConnect = () => {
    if (!inputFriendId.trim()) {
      toast.error("Please enter a User ID");
      return;
    }
    if (inputFriendId === user.id) {
      toast.error("You cannot chat with yourself (in this mode)");
      return;
    }
    setFriendId(inputFriendId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm bg-black/40">
      <div className="w-full h-full md:max-w-md md:h-[80vh] bg-[#000000] md:rounded-3xl shadow-2xl md:border border-gray-800 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300 fixed md:relative inset-0 md:inset-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-[#000000]">
          {friendId ? (
             <div className="flex items-center gap-3">
               <button onClick={() => setFriendId(null)} className="text-white hover:bg-gray-800 p-1 rounded-full">
                 <ChevronLeft className="w-6 h-6" />
               </button>
               <div className="flex items-center gap-2">
                 {isRoom ? (
                   <div className="w-8 h-8 rounded-full bg-blue-900/30 flex items-center justify-center text-blue-400 font-bold">#</div>
                 ) : (
                   <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-pink-600 p-[2px]">
                     <div className="w-full h-full rounded-full bg-gray-900 border-2 border-black" />
                   </div>
                 )}
                 <div>
                   <h3 className="text-white font-semibold text-sm">{getDisplayName(friendId)}</h3>
                   <p className="text-gray-400 text-xs">{isRoom ? "Public room" : "Active now"}</p>
                 </div>
               </div>
             </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">
                 <MessageSquare className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold">StudyHub Chat</h3>
                <p className="text-gray-400 text-xs">Select a room</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (!("Notification" in window)) {
                  toast.error("Notifications not supported");
                  return;
                }
                
                Notification.requestPermission().then((permission) => {
                  if (permission === "granted") {
                    toast.success("Notifications enabled!");
                    
                    const title = "Notifications Enabled";
                    const options = {
                      body: "You will now receive alerts for new messages!",
                      icon: "/icon.svg",
                      vibrate: [200, 100, 200]
                    };

                    if ('serviceWorker' in navigator) {
                       navigator.serviceWorker.ready.then(registration => {
                         registration.showNotification(title, options);
                       });
                    } else {
                       new Notification(title, options);
                    }
                  } else {
                     toast.error("Notifications denied");
                  }
                });
              }}
              className="p-2 text-gray-400 hover:text-blue-400 hover:bg-white/5 rounded-full transition-all"
              title="Enable Notifications"
            >
              <Bell className="w-5 h-5" />
            </button>
            <button 
              onClick={onClose} 
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-full transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative bg-black">
          {friendId ? (
            <ChatWindow />
          ) : (
            <div className="p-6 h-full overflow-y-auto">
              <div className="mb-8">
                <h2 className="text-white font-bold text-xl mb-4">Join a Study Room</h2>
                
                <div className="bg-[#1c1c1e] rounded-xl p-4 mb-6 border border-gray-800">
                  <p className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Your Unique ID</p>
                  <div className="flex items-center gap-2 bg-black rounded-lg p-3 border border-gray-800">
                    <code className="text-blue-400 flex-1 font-mono text-sm">{user.id}</code>
                    <button onClick={handleCopyId} className="text-gray-400 hover:text-white">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Connect with User</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputFriendId}
                      onChange={(e) => setInputFriendId(e.target.value)}
                      placeholder="Paste friend's ID..."
                      className="flex-1 bg-[#1c1c1e] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 border border-gray-800 placeholder-gray-600"
                    />
                    <button
                      onClick={handleConnect}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-xl text-sm transition-colors"
                    >
                      Chat
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-3">Public Rooms</p>
                <div className="space-y-2">
                  {["General Study", "Mathematics", "Physics Lab", "Chill Zone"].map((room) => (
                    <button
                      key={room}
                      onClick={() => setFriendId(`room_${room.replace(/\s+/g, '_').toLowerCase()}`)}
                      className="w-full flex items-center gap-3 p-4 rounded-xl bg-[#1c1c1e] hover:bg-[#2c2c2e] transition-colors border border-gray-800 text-left group"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-900/20 flex items-center justify-center text-blue-400 font-bold group-hover:scale-110 transition-transform">#</div>
                      <span className="text-white font-medium flex-1">{room}</span>
                      <UsersIcon className="w-4 h-4 text-gray-600" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const UsersIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
