import { BookOpen, Search, Bell, User } from "lucide-react";

export const Header = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0a0a16]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0a0a16]/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6">
          <a className="flex items-center gap-2 font-bold text-xl text-white" href="#">
            <div className="rounded-lg bg-blue-600 p-1.5">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span>StudyHub</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
            <a className="hover:text-white transition-colors" href="#">Community</a>
            <a className="text-white border-b-2 border-blue-500 pb-5 pt-5" href="#">Classroom</a>
            <a className="hover:text-white transition-colors" href="#">Products</a>
            <a className="hover:text-white transition-colors" href="#">Calendar</a>
            <a className="hover:text-white transition-colors" href="#">Assignments</a>
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="text-gray-400 hover:text-white transition-colors">
            <Search className="h-5 w-5" />
          </button>
          <button className="text-gray-400 hover:text-white transition-colors relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#0a0a16]" />
          </button>
          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-white">Guest Student</p>
              <p className="text-[10px] text-gray-500">ID: {Math.floor(Math.random() * 900000) + 100000}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-gray-800 flex items-center justify-center border border-white/10">
              <User className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
