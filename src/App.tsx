import { Header } from "./components/Header";
import { CourseCard } from "./components/CourseCard";
import { ToolsSection } from "./components/ToolsSection";
import { ChatModal } from "./components/chat/ChatModal";
import { ChatProvider, useChat } from "./context/ChatContext";
import { Toaster } from "react-hot-toast";

function Dashboard() {
  const { isChatOpen, setIsChatOpen } = useChat();

  return (
    <div className="min-h-screen bg-[#05050a] text-white selection:bg-blue-500/30">
      <Toaster position="top-center" toastOptions={{
        style: {
          background: '#1c1c1e',
          color: '#fff',
          border: '1px solid #333',
        },
      }}/>
      
      <Header />

      <main className="container px-4 md:px-6 py-8 pb-32">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900/20 via-[#0a0a16] to-[#0a0a16] border border-white/5 p-8 md:p-12 mb-12">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
            <svg viewBox="0 0 400 400" className="w-full h-full text-blue-500 animate-[spin_60s_linear_infinite]">
               <circle cx="200" cy="200" r="100" stroke="currentColor" strokeWidth="2" fill="none" />
               <path d="M200 100 L300 300 L100 300 Z" stroke="currentColor" strokeWidth="2" fill="none" />
               <rect x="150" y="150" width="100" height="100" stroke="currentColor" strokeWidth="2" fill="none" transform="rotate(45 200 200)" />
            </svg>
          </div>

          <div className="relative z-10 max-w-2xl">
            <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6">
              NEW COURSE AVAILABLE
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Mathematics</span> & Science
            </h1>
            <p className="text-gray-400 text-lg mb-8 max-w-lg">
              Join thousands of students learning advanced calculus, algebra, and physics with our interactive tools and real-time simulations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-all hover:scale-105 active:scale-95">
                Start Learning
              </button>
              <button className="bg-white/5 hover:bg-white/10 text-white font-bold py-3 px-8 rounded-xl border border-white/10 transition-all">
                View Syllabus
              </button>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">All Courses</h2>
            <a href="#" className="text-blue-400 hover:text-blue-300 text-sm font-medium">View All</a>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CourseCard
              title="Mathematics Mastery"
              category="Advanced Calculus & Algebra"
              rating={4.9}
              students="12,500"
              duration="48 hours"
              price={2999}
              isBestseller={true}
            />
            <CourseCard
              title="Physics Fundamentals"
              category="Mechanics & Thermodynamics"
              rating={4.8}
              students="8,300"
              duration="52 hours"
              price={3999}
              isBestseller={true}
            />
            <CourseCard
              title="Chemistry Lab Pro"
              category="Organic & Inorganic Chemistry"
              rating={4.7}
              students="6,700"
              duration="45 hours"
              price={2999}
              isBestseller={true}
            />
          </div>
        </div>

        {/* Tools Section (with Chat Trigger) */}
        <ToolsSection onMeowClick={() => setIsChatOpen(true)} />
        
      </main>

      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <ChatProvider>
      <Dashboard />
    </ChatProvider>
  );
}

export default App;
