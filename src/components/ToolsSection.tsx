import { Calculator, Ruler, PenTool, Cat } from "lucide-react";

interface ToolsSectionProps {
  onMeowClick: () => void;
}

export const ToolsSection = ({ onMeowClick }: ToolsSectionProps) => {
  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold text-white mb-8">Study Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group p-6 rounded-2xl bg-[#0f111a] border border-white/5 hover:border-blue-500/50 transition-all hover:shadow-lg cursor-pointer">
          <div className="h-12 w-12 rounded-xl bg-blue-900/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Calculator className="w-6 h-6 text-blue-400" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Interactive Calculators</h3>
          <p className="text-gray-400 text-sm">Advanced scientific & graphing tools</p>
        </div>

        <div className="group p-6 rounded-2xl bg-[#0f111a] border border-white/5 hover:border-emerald-500/50 transition-all hover:shadow-lg cursor-pointer">
          <div className="h-12 w-12 rounded-xl bg-emerald-900/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Ruler className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Measurement Tools</h3>
          <p className="text-gray-400 text-sm">Virtual rulers & protractors</p>
        </div>

        <div className="group p-6 rounded-2xl bg-[#0f111a] border border-white/5 hover:border-purple-500/50 transition-all hover:shadow-lg cursor-pointer">
          <div className="h-12 w-12 rounded-xl bg-purple-900/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <PenTool className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Drawing Instruments</h3>
          <p className="text-gray-400 text-sm">Geometric construction tools</p>
        </div>

        <div 
          onClick={onMeowClick}
          className="group p-6 rounded-2xl bg-[#0f111a] border border-white/5 hover:border-pink-500/50 transition-all hover:shadow-lg cursor-pointer relative overflow-hidden"
        >
           <div className="absolute inset-0 bg-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="h-12 w-12 rounded-xl bg-pink-900/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform relative z-10">
            <Cat className="w-6 h-6 text-pink-400" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2 relative z-10">Meow</h3>
          <p className="text-gray-400 text-sm relative z-10">Connect with study partners secretly</p>
        </div>
      </div>
    </section>
  );
};
