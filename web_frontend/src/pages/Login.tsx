import React, { useState } from 'react';
import { Phone, ArrowRight, Loader2, KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GlassContainer = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`backdrop-blur-md bg-white/90 border border-white/50 rounded-2xl shadow-lg ${className}`}>
        {children}
    </div>
);

const Login = () => {
    const navigate = useNavigate();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [showOtp, setShowOtp] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: phoneNumber })
            });
            const data = await res.json();
            if (res.ok) {
                alert(`Login successful! OTP: ${data.otp}`);
                setShowOtp(true);
            } else {
                alert(`Error: ${data.error || 'Login failed'}`);
            }
        } catch (err) {
            alert('Failed to connect to backend. Is it running?');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate OTP verification (Frontend only for now as requested)
        setTimeout(() => {
            setLoading(false);
            if (otp.length >= 4) {
                navigate('/home');
            } else {
                alert('Please enter a valid OTP');
            }
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-inter text-slate-900">
            <GlassContainer className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="font-outfit text-3xl font-bold text-slate-900 mb-2">TranzIT</h1>
                    <p className="text-slate-500">Your ride, your way.</p>
                </div>

                {!showOtp ? (
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                                Phone Number
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <Phone size={18} />
                                </div>
                                <input
                                    type="tel"
                                    id="phone"
                                    required
                                    placeholder="+1 (555) 000-0000"
                                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all outline-none"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin mr-2" size={20} />
                            ) : (
                                <span className="flex items-center">
                                    Continue <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </span>
                            )}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="space-y-2">
                            <label htmlFor="otp" className="block text-sm font-medium text-slate-700">
                                Enter Verification Code
                            </label>
                            <p className="text-xs text-slate-400 mb-2">Sent to {phoneNumber}</p>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <KeyRound size={18} />
                                </div>
                                <input
                                    type="text"
                                    id="otp"
                                    required
                                    placeholder="• • • • • •"
                                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all outline-none tracking-widest text-lg"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    maxLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-100"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin mr-2" size={20} />
                            ) : (
                                <span>Verify & Login</span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowOtp(false)}
                            className="w-full text-sm text-slate-500 hover:text-slate-700 py-2"
                        >
                            Change Phone Number
                        </button>
                    </form>
                )}

                <div className="mt-8 text-center">
                    <p className="text-xs text-slate-400">
                        By continuing, you successfully agree to our Terms of Service.
                    </p>
                </div>
            </GlassContainer>
        </div>
    );
};

export default Login;
