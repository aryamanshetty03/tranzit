import React from "react";
import { ArrowLeft, Plus, CreditCard, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const Wallet = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#0f172a] font-inter text-white p-4">
            <motion.header
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4 mb-6 pt-2"
            >
                <button onClick={() => navigate(-1)} className="p-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-outfit font-bold">Wallet</h1>
            </motion.header>

            {/* Balance Card */}
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gradient-to-br from-blue-600 to-purple-600 p-6 rounded-3xl shadow-xl shadow-blue-900/20 mb-8 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
                <p className="text-blue-100 text-sm font-medium mb-1">Total Balance</p>
                <h2 className="text-4xl font-bold mb-6">$1,250.00</h2>
                <div className="flex gap-3">
                    <button className="flex-1 bg-white/20 backdrop-blur-md py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-white/30 transition-colors">
                        <Plus size={18} /> Top Up
                    </button>
                    <button className="flex-1 bg-black/20 backdrop-blur-md py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-black/30 transition-colors">
                        <CreditCard size={18} /> Withdraw
                    </button>
                </div>
            </motion.div>

            <h3 className="font-semibold text-lg mb-4 pl-1">Recent Transactions</h3>

            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + (i * 0.1) }}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-full ${i === 2 ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white'}`}>
                                {i === 2 ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                            </div>
                            <div>
                                <p className="font-medium text-sm">{i === 2 ? "Top Up" : "Ride Payment"}</p>
                                <p className="text-xs text-slate-400">Today, 2:30 PM</p>
                            </div>
                        </div>
                        <span className={`font-semibold ${i === 2 ? 'text-green-400' : 'text-white'}`}>
                            {i === 2 ? "+$50.00" : "-$24.50"}
                        </span>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Wallet;
