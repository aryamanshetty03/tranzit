import React from "react";
import { ArrowLeft, MapPin, Calendar, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const RideHistory = () => {
    const navigate = useNavigate();

    const rides = [
        { id: 1, to: "Mars Central Station", date: "Today, 10:30 AM", price: "$24.50", status: "Completed" },
        { id: 2, to: "Skyport Alpha", date: "Yesterday, 6:15 PM", price: "$18.20", status: "Completed" },
        { id: 3, to: "Downtown Hub", date: "Dec 12, 2:00 PM", price: "$32.00", status: "Cancelled" },
        { id: 4, to: "Neon City Mall", date: "Dec 10, 8:45 PM", price: "$15.50", status: "Completed" },
    ];

    return (
        <div className="min-h-screen bg-[#0f172a] font-inter text-white p-4">
            <motion.header
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4 mb-8 pt-2"
            >
                <button onClick={() => navigate(-1)} className="p-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-outfit font-bold">Your Rides</h1>
            </motion.header>

            <div className="space-y-4">
                {rides.map((ride, index) => (
                    <motion.div
                        key={ride.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-slate-800/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-center justify-between group hover:bg-slate-800/60 transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-full text-blue-400 group-hover:bg-blue-500/20 group-hover:scale-110 transition-all">
                                <MapPin size={20} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg">{ride.to}</h3>
                                <div className="flex items-center gap-2 text-slate-400 text-xs mt-1">
                                    <Calendar size={12} />
                                    <span>{ride.date}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-lg">{ride.price}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${ride.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {ride.status}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default RideHistory;
