import { MapPin, Menu, Search, User, Car, Package, Clock, Navigation, History, Wallet, Settings, LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const GlassCard = ({ children, className = "", delay = 0 }: GlassCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    className={`backdrop-blur-xl bg-slate-900/40 border border-white/10 rounded-3xl shadow-xl ${className}`}
  >
    {children}
  </motion.div>
);

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  color?: string;
}

const ActionButton = ({ icon: Icon, label, onClick, color = "bg-slate-800/50" }: ActionButtonProps) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-4 ${color} backdrop-blur-md border border-white/10 text-white rounded-2xl shadow-lg transition-all`}
  >
    <div className="mb-2 p-2 bg-white/10 rounded-full">
      <Icon size={24} className="text-blue-300" />
    </div>
    <span className="text-xs font-medium tracking-wide">{label}</span>
  </motion.button>
);

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0f172a] font-inter text-white relative overflow-hidden">
      {/* Dynamic Background Map Placeholder */}
      <div className="absolute inset-0 z-0 opacity-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(14,165,233,0.1),transparent_70%)]" />
        {/* Abstract Map Lines */}
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Simulated Routes */}
          <motion.path
            d="M 50 800 Q 150 400 400 300 T 800 100"
            fill="none"
            stroke="url(#gradient-line)"
            strokeWidth="3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 3, ease: "easeInOut" }}
          />
          <defs>
            <linearGradient id="gradient-line" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 flex flex-col h-screen p-4">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 pt-2"
        >
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="p-3 bg-white/5 backdrop-blur-md rounded-full border border-white/10"
          >
            <Menu size={24} className="text-slate-300" />
          </motion.button>

          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
            <MapPin size={16} className="text-blue-400" />
            <span className="text-sm font-medium">New York, NY</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/profile')}
            className="p-3 bg-white/5 backdrop-blur-md rounded-full border border-white/10"
          >
            <User size={24} className="text-slate-300" />
          </motion.button>
        </motion.header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-6">
          {/* Search Card */}
          <GlassCard delay={0.1} className="p-6">
            <h2 className="text-2xl font-outfit font-bold mb-1">
              Where to?
            </h2>
            <div className="relative mt-4 group">
              <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Search destination"
                className="w-full pl-12 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-4 mt-6 overflow-x-auto pb-2 scrollbar-hide">
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg border border-white/5 whitespace-nowrap">
                <div className="w-2 h-2 rounded-full bg-blue-400" />
                <span className="text-sm text-slate-300">Home</span>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg border border-white/5 whitespace-nowrap">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <span className="text-sm text-slate-300">Work</span>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg border border-white/5 whitespace-nowrap">
                <div className="w-2 h-2 rounded-full bg-pink-400" />
                <span className="text-sm text-slate-300">Gym</span>
              </div>
            </div>
          </GlassCard>

          {/* Service Grid */}
          <div className="grid grid-cols-3 gap-3">
            <ActionButton
              icon={Car}
              label="Ride"
              onClick={() => { }}
              color="bg-blue-600/80 hover:bg-blue-600"
            />
            <ActionButton
              icon={Package}
              label="Package"
              onClick={() => { }}
            />
            <ActionButton
              icon={Clock}
              label="Rentals"
              onClick={() => { }}
            />
          </div>

          <div className="flex-1" /> {/* Spacer */}

          {/* Recent Activity / Bottom Sheet */}
          <GlassCard delay={0.2} className="p-5 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Recent Rides</h3>
              <button onClick={() => navigate('/history')} className="text-xs text-blue-400 font-medium hover:text-blue-300">View All</button>
            </div>

            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-xl transition-colors cursor-pointer group">
                  <div className="p-2 bg-white/5 rounded-full group-hover:bg-blue-500/20 transition-colors">
                    <Navigation size={20} className="text-slate-400 group-hover:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">Mars Central Station</h4>
                    <p className="text-xs text-slate-500">12 mi • $24.50</p>
                  </div>
                  <div className="text-xs text-slate-500">
                    2h ago
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Bottom Navigation */}
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="absolute bottom-0 left-0 right-0 p-4 bg-black/40 backdrop-blur-xl border-t border-white/5 flex justify-around items-center z-50 rounded-t-3xl"
        >
          <button className="flex flex-col items-center gap-1 text-blue-400">
            <Navigation size={24} />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          <button onClick={() => navigate('/wallet')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors">
            <Wallet size={24} />
            <span className="text-[10px] font-medium">Wallet</span>
          </button>
          <button onClick={() => navigate('/history')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors">
            <History size={24} />
            <span className="text-[10px] font-medium">Activity</span>
          </button>
          <button onClick={() => navigate('/profile')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors">
            <Settings size={24} />
            <span className="text-[10px] font-medium">Settings</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;
