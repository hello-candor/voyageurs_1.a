
import React, { useState, useEffect } from 'react';
import { 
    Sparkles, MapPin, Calendar, Users, ArrowRight, 
    UserCircle2, Mail, Check, LogOut, Loader2 
} from 'lucide-react';
import { useAppConfig } from '../context/AppConfigContext';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { DEFAULT_CONFIG } from '../data/defaults';
import { isValidEmail } from '../utils/validation';

interface HostOnboardingProps {
    onComplete: () => void;
}

type Step = 'event' | 'logistics' | 'host';

export const HostOnboarding: React.FC<HostOnboardingProps> = ({ onComplete }) => {
    const { updateConfig } = useAppConfig();
    const { login: updateUserProfile, user } = useUser();
    const { logoutHost } = useAuth();
    
    const [currentStep, setCurrentStep] = useState<Step>('event');
    const [isFinishing, setIsFinishing] = useState(false);
    
    // Consolidated Form State
    const [formData, setFormData] = useState({
        appName: "Bryan's 40th",
        destination: "Montpellier",
        occasion: "Birthday Celebration",
        startDate: "",
        endDate: "",
        guestCount: 15,
        hostName: "",
        hostEmail: ""
    });

    // Auto-fill email if available from previous auth context
    useEffect(() => {
        if (user?.email) {
            setFormData(prev => ({ ...prev, hostEmail: user.email, hostName: user.name }));
        }
    }, [user]);

    const handleNext = () => {
        if (currentStep === 'event') setCurrentStep('logistics');
        else if (currentStep === 'logistics') setCurrentStep('host');
    };

    const handleBack = () => {
        if (currentStep === 'logistics') setCurrentStep('event');
        else if (currentStep === 'host') setCurrentStep('logistics');
    };

    const handleFinish = async () => {
        setIsFinishing(true);

        try {
            // 1. Create the Host User Profile
            // We do this first so the user object exists in context
            updateUserProfile(
                formData.hostName, 
                formData.hostEmail, 
                1, 
                'Confirmed', 
                '', 
                '', 
                {}, 
                { shareSocial: true, sharePhone: true, shareInterests: true, publicRegistry: true }
            );

            // 2. Configure the App
            // Use await to ensure config is written before transitioning, but catch errors to avoid hanging
            await updateConfig({
                appName: formData.appName,
                destination: formData.destination,
                occasion: formData.occasion,
                welcomeMessage: `Welcome to ${formData.destination}`,
                enableAI: true, // Default to enabled for hosts
                modules: DEFAULT_CONFIG.modules
            });
            
        } catch (error) {
            console.error("Onboarding configuration error:", error);
            // Even if config update fails (e.g. offline), we proceed to the app
        } finally {
            // Ensure we always exit the loading state
            setTimeout(() => {
                setIsFinishing(false);
                onComplete();
            }, 800); // Small aesthetic delay
        }
    };

    const handleSignOut = async () => {
        await logoutHost();
        window.location.reload();
    };

    const ProgressBar = ({ step }: { step: number }) => (
        <div className="flex gap-2 mb-8">
            {[1, 2, 3].map(i => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-med-terracotta' : 'bg-gray-100 dark:bg-gray-800'}`} />
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6 font-sans relative">
            
            {/* Subtle Sign Out for getting unstuck */}
            <button 
                onClick={handleSignOut}
                className="absolute top-8 right-8 text-gray-400 hover:text-red-500 transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
            >
                <LogOut size={14} /> Sign Out
            </button>

            {/* STEP 1: EVENT IDENTITY */}
            {currentStep === 'event' && (
                <div className="max-w-md w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <ProgressBar step={1} />
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-med-blue text-white rounded-3xl flex items-center justify-center mx-auto shadow-2xl rotate-3 mb-6">
                            <Sparkles size={32} />
                        </div>
                        <h1 className="font-serif text-4xl md:text-5xl text-med-blue dark:text-white leading-tight mb-2">
                            Design Your<br/>
                            <span className="italic text-med-terracotta">Experience.</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-xs mx-auto">
                            Let's set the stage for your guests. What are we celebrating?
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2 group">
                            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1 group-focus-within:text-med-blue transition-colors">Event Name</label>
                            <input 
                                type="text" 
                                value={formData.appName}
                                onChange={e => setFormData({...formData, appName: e.target.value})}
                                className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-lg font-serif"
                                placeholder="e.g. Bryan's 40th"
                                autoFocus
                            />
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1 flex items-center gap-2 group-focus-within:text-med-blue transition-colors">
                                <MapPin size={12} /> Destination
                            </label>
                            <input 
                                type="text" 
                                value={formData.destination}
                                onChange={e => setFormData({...formData, destination: e.target.value})}
                                className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-base font-medium"
                                placeholder="e.g. Montpellier"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Occasion Type</label>
                            <select 
                                value={formData.occasion}
                                onChange={e => setFormData({...formData, occasion: e.target.value})}
                                className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-sm font-medium appearance-none cursor-pointer"
                            >
                                <option>Birthday Celebration</option>
                                <option>Wedding Weekend</option>
                                <option>Corporate Retreat</option>
                                <option>Family Reunion</option>
                                <option>Group Getaway</option>
                            </select>
                        </div>

                        <div className="pt-4">
                            <Button onClick={handleNext} size="lg" fullWidth disabled={!formData.appName || !formData.destination}>
                                Continue <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 2: LOGISTICS */}
            {currentStep === 'logistics' && (
                <div className="max-w-md w-full animate-in fade-in slide-in-from-right-8 duration-500">
                    <ProgressBar step={2} />
                    <div className="mb-8">
                        <h2 className="font-serif text-3xl text-med-blue dark:text-white mb-2">Logistics</h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">When & How Many?</p>
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Arrival</label>
                                <input 
                                    type="date" 
                                    value={formData.startDate}
                                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Departure</label>
                                <input 
                                    type="date" 
                                    value={formData.endDate}
                                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1 flex items-center gap-2">
                                <Users size={12} /> Estimated Guest Count
                            </label>
                            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-2xl">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-xs text-gray-500">Intimate</span>
                                    <span className="font-serif text-3xl text-med-blue dark:text-white font-bold">{formData.guestCount}</span>
                                    <span className="text-xs text-gray-500">Grand</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="5" 
                                    max="150" 
                                    step="5"
                                    value={formData.guestCount}
                                    onChange={e => setFormData({...formData, guestCount: parseInt(e.target.value)})}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-med-terracotta"
                                />
                            </div>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <Button onClick={handleBack} variant="ghost" className="flex-1">Back</Button>
                            <Button onClick={handleNext} variant="primary" className="flex-[2]" disabled={!formData.startDate}>Next Step</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 3: HOST IDENTITY (Confirmation) */}
            {currentStep === 'host' && (
                <div className="max-w-md w-full animate-in fade-in slide-in-from-right-8 duration-500">
                    <ProgressBar step={3} />
                    <div className="mb-8">
                        <h2 className="font-serif text-3xl text-med-blue dark:text-white mb-2">Host Profile</h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">This is how you appear to guests</p>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2 group">
                            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1 flex items-center gap-2 group-focus-within:text-med-blue transition-colors">
                                <UserCircle2 size={12} /> Full Name
                            </label>
                            <input 
                                type="text" 
                                value={formData.hostName}
                                onChange={e => setFormData({...formData, hostName: e.target.value})}
                                className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-terracotta/20 transition-all dark:text-white text-lg font-sans"
                                placeholder="Jean Dupont"
                            />
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1 flex items-center gap-2 group-focus-within:text-med-blue transition-colors">
                                <Mail size={12} /> Email Address
                            </label>
                            <input 
                                type="email" 
                                value={formData.hostEmail}
                                onChange={e => setFormData({...formData, hostEmail: e.target.value})}
                                className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl outline-none focus:ring-2 focus:ring-med-terracotta/20 transition-all dark:text-white text-lg font-sans"
                                placeholder="host@example.com"
                            />
                        </div>

                        <div className="bg-med-blue/5 dark:bg-blue-900/10 p-4 rounded-xl border border-med-blue/10 dark:border-blue-800/30 flex items-start gap-3">
                            <div className="p-2 bg-med-blue text-white rounded-lg shadow-sm mt-0.5">
                                <Check size={14} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-med-blue dark:text-white mb-1">Host Privileges</p>
                                <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed">
                                    You will have full access to the Command Center to manage the guest list, itinerary, and budget.
                                </p>
                            </div>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <Button onClick={handleBack} variant="ghost" className="flex-1">Back</Button>
                            <Button 
                                onClick={handleFinish} 
                                variant="action" 
                                className="flex-[2]" 
                                isLoading={isFinishing}
                                loadingText="Creating Hub..."
                                disabled={!formData.hostName || !isValidEmail(formData.hostEmail)}
                            >
                                Finalize Setup
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};
