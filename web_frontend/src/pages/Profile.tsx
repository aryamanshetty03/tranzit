import React, { useState } from "react";
import { ArrowLeft, Camera, Mail, Phone, Shield, Bell, LogOut, User as UserIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const Profile = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "Alex Doe",
        email: "alex.doe@example.com",
        phone: "+1 (555) 123-4567"
    });

    return (
        <div className="min-h-screen bg-[#0f172a] font-inter text-white p-4">
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-8 pt-2"
            >
                <button onClick={() => navigate(-1)} className="p-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-xl font-outfit font-bold">Profile</h1>
                <div className="w-10" /> {/* Spacer */}
            </motion.header>

            <div className="flex flex-col items-center mb-8 relative">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-24 h-24 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-3xl font-bold shadow-2xl shadow-purple-500/20 mb-3"
                >
                    AD
                </motion.div>
                <button className="absolute bottom-12 right-[calc(50%-45px)] p-2 bg-slate-800 rounded-full border border-white/20 text-blue-400 hover:bg-slate-700 transition-colors">
                    <Camera size={16} />
                </button>
                <h2 className="text-2xl font-semibold">{formData.name}</h2>
                <p className="text-slate-400 text-sm">Gold Member</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4 mb-8"
            >
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                    <UserIcon className="text-slate-400" size={20} />
                    <div className="flex-1">
                        <p className="text-xs text-slate-500">Full Name</p>
                        <input
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="bg-transparent w-full outline-none font-medium"
                        />
                    </div>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                    <Mail className="text-slate-400" size={20} />
                    <div className="flex-1">
                        <p className="text-xs text-slate-500">Email</p>
                        <input
                            value={formData.email}
                            readOnly
                            className="bg-transparent w-full outline-none font-medium text-slate-300"
                        />
                    </div>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                    <Phone className="text-slate-400" size={20} />
                    <div className="flex-1">
                        <p className="text-xs text-slate-500">Phone</p>
                        <input
                            value={formData.phone}
                            readOnly
                            className="bg-transparent w-full outline-none font-medium text-slate-300"
                        />
                    </div>
                </div>
            </motion.div>

            <div className="space-y-2">
                {['Notifications', 'Privacy & Security', 'Help & Support'].map((item, i) => (
                    <motion.button
                        key={item}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + (i * 0.1) }}
                        className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-between transition-colors group"
                    >
                        <div className="flex items-center gap-3">
                            {i === 0 ? <Bell size={20} /> : i === 1 ? <Shield size={20} /> : <div className="w-5" />}
                            <span>{item}</span>
                        </div>
                        <ArrowLeft size={16} className="rotate-180 text-slate-500 group-hover:text-white transition-colors" />
                    </motion.button>
                ))}

                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="w-full mt-6 p-4 text-red-400 flex items-center justify-center gap-2 hover:bg-red-500/10 rounded-2xl transition-colors"
                >
                    <LogOut size={20} />
                    Log Out
                </motion.button>
            </div>
        </div>
    );
};

export default Profile;
