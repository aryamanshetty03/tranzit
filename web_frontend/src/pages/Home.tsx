import React from 'react';
import { MapPin, Menu, Search, User, Car, Package, Clock } from 'lucide-react';

const Home = () => {
    return (
        <div className="min-h-screen bg-slate-50 font-inter text-slate-900 relative overflow-hidden">
            {/* Background Map Placeholder */}
            <div className="absolute inset-0 bg-slate-200 z-0 opacity-50 flex items-center justify-center">
                <div className="text-slate-400 text-center">
                    <MapPin size={48} className="mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-semibold tracking-wider">MAP VIEW PH</p>
                </div>
            </div>

            {/* Content Overlay */}
            <div className="relative z-10 flex flex-col h-screen">
                {/* Header */}
                <header className="p-4 flex items-center justify-between">
                    <button className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors">
                        <Menu size={24} className="text-slate-700" />
                    </button>
                    <div className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm">
                        <User size={24} className="text-slate-700" />
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 flex flex-col justify-end p-4 pb-8 space-y-4">

                    {/* Greeting Card */}
                    <div className="backdrop-blur-xl bg-white/70 border border-white/50 p-6 rounded-3xl shadow-lg">
                        <h2 className="text-2xl font-outfit font-bold text-slate-900">Good Morning,</h2>
                        <p className="text-slate-500">Where are you going today?</p>

                        <div className="mt-4 relative">
                            <Search className="absolute left-3 top-3.5 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search destination"
                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                            />
                        </div>
                    </div>

                    {/* Action Grid */}
                    <div className="grid grid-cols-3 gap-3">
                        <button className="flex flex-col items-center justify-center p-4 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">
                            <Car size={28} className="mb-2" />
                            <span className="text-xs font-semibold">Ride</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 bg-white/90 backdrop-blur-md border border-white/50 text-slate-700 rounded-2xl shadow hover:bg-white transition-all active:scale-95">
                            <Package size={28} className="mb-2 text-slate-900" />
                            <span className="text-xs font-semibold">Package</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 bg-white/90 backdrop-blur-md border border-white/50 text-slate-700 rounded-2xl shadow hover:bg-white transition-all active:scale-95">
                            <Clock size={28} className="mb-2 text-slate-900" />
                            <span className="text-xs font-semibold">Rentals</span>
                        </button>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default Home;
