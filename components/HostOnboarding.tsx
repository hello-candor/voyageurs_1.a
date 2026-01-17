
import React, { useState, useEffect } from 'react';
import { 
    ShieldCheck, ArrowRight, Sparkles, MapPin, Type, 
    Calendar, Image as ImageIcon, Layout, CheckCircle, 
    ChevronLeft, Settings, Cpu, User, Mail, Users, Plane, 
    CreditCard, Crown, Check, AlertCircle, Lock
} from 'lucide-react';
import { useAppConfig } from '../context/AppConfigContext';
import { useUser } from '../context/UserContext';
import { Button } from './Button';
import { DEFAULT_CONFIG } from '../data/defaults';

interface HostOnboardingProps {
    onComplete: () => void;
}

type Step = 'profile' | 'logistics' | 'identity' | 'plan' | 'payment';
type PlanTier = 'leisure' | 'professional' | 'business';

export const HostOnboarding: React.FC<HostOnboardingProps> = ({ onComplete }) => {
    const { updateConfig } = useAppConfig();
    const { user, login: updateUserProfile } = useUser(); // Used to set host profile
    
    // 1. Initialize State from Context
    const initialNameParts = (user?.name || '').split(' ');
    const initialFirstName = initialNameParts[0] || '';
    const initialLastName = initialNameParts.slice(1).join(' ') || '';
    const initialEmail = user?.email || '';

    // If we have user data, we can skip the profile step initially
    const startStep: Step = (initialFirstName && initialEmail) ? 'logistics' : 'profile';

    const [currentStep, setCurrentStep] = useState<Step>(startStep);
    const [isLoading, setIsLoading] = useState(false);
    
    // Form State
    const [hostData, setHostData] = useState({
        firstName: initialFirstName,
        lastName: initialLastName,
        email: initialEmail
    });

    const [logistics, setLogistics] = useState({
        guestCount: 15,
        startDate: '',
        endDate: '',
        tripCount: '1' // '1', '3', 'unlimited'
    });

    const [identity, setIdentity] = useState({
        appName: "",
        destination: "",
        occasion: "Birthday Celebration",
        welcomeMessage: "Welcome to the celebration.",
        heroImage: "https://images.unsplash.com/photo-1512403913063-e380f68288ce?q=80&w=1920&auto=format&fit=crop"
    });

    const [selectedPlan, setSelectedPlan] = useState<PlanTier>('professional');
    
    const [payment, setPayment] = useState({
        ccNumber: '',
        expiry: '',
        cvc: '',
        name: ''
    });

    // 2. Reactive State Sync: Update hostData if user context loads asynchronously
    useEffect(() => {
        if (user && (!hostData.firstName || !hostData.email)) {
            const parts = (user.name || '').split(' ');
            const first = parts[0] || '';
            const last = parts.slice(1).join(' ') || '';
            
            setHostData({
                firstName: first,
                lastName: last,
                email: user.email || ''
            });
        }
    }, [user, currentStep, hostData.firstName, hostData.email]);

    // 3. Smart Defaults: Auto-fill App Name based on Host Name
    useEffect(() => {
        if (hostData.firstName && !identity.appName) {
            setIdentity(prev => ({ 
                ...prev, 
                appName: `${hostData.firstName}'s Celebration` 
            }));
        }
    }, [hostData.firstName]); 

    // 4. Smart Defaults: Sync Payment Name with Host Name
    useEffect(() => {
        if (currentStep === 'payment' && !payment.name) {
            setPayment(prev => ({ 
                ...prev, 
                name: `${hostData.firstName} ${hostData.lastName}`.trim() 
            }));
        }
    }, [currentStep, hostData]);

    const steps: { id: Step; label: string; icon: any }[] = [
        { id: 'profile', label: 'Host', icon: User },
        { id: 'logistics', label: 'Logistics', icon: Calendar },
        { id: 'identity', label: 'Identity', icon: Sparkles },
        { id: 'plan', label: 'Select Plan', icon: Crown },
        { id: 'payment', label: 'Checkout', icon: CreditCard },
    ];

    const currentStepIndex = steps.findIndex(s => s.id === currentStep);
    const progress = ((currentStepIndex + 1) / steps.length) * 100;

    // Logic to recommend plan based on logistics
    useEffect(() => {
        if (logistics.guestCount > 25 || logistics.tripCount === 'unlimited') {
            setSelectedPlan('business');
        } else if (logistics.guestCount > 10 || logistics.tripCount === '3') {
            setSelectedPlan('professional');
        } else {
            setSelectedPlan('leisure');
        }
    }, [logistics.guestCount, logistics.tripCount]);

    const handleNext = () => {
        if (currentStepIndex < steps.length - 1) {
            // Skip payment if free plan
            if (currentStep === 'plan' && selectedPlan === 'leisure') {
                handleSubmit();
            } else {
                setCurrentStep(steps[currentStepIndex + 1].id);
            }
        } else {
            handleSubmit();
        }
    };

    const handleBack = () => {
        if (currentStepIndex > 0) {
            setCurrentStep(steps[currentStepIndex - 1].id);
        }
    };

    const handleSubmit = async () => {
        if (isLoading) return;
        setIsLoading(true);
        
        try {
            // 1. Update Host Profile in Context
            const fullName = `${hostData.firstName} ${hostData.lastName}`;
            updateUserProfile(fullName, hostData.email, 1, 'Confirmed', '', '', {}, { shareSocial: true, sharePhone: true, shareInterests: true, publicRegistry: true });

            // 2. Simulate processing time
            await new Promise(resolve => setTimeout(resolve, 2000));

            // 3. Update App Configuration (Race against timeout to prevent hanging)
            const configUpdate = updateConfig({
                appName: identity.appName || `${hostData.firstName}'s Trip`,
                destination: identity.destination || 'Montpellier',
                occasion: identity.occasion,
                welcomeMessage: identity.welcomeMessage,
                heroImage: identity.heroImage,
                enableAI: selectedPlan !== 'leisure', 
                modules: DEFAULT_CONFIG.modules 
            });
            
            // Allow max 5 seconds for cloud sync, then proceed regardless
            const timeout = new Promise(resolve => setTimeout(resolve, 5000));
            await Promise.race([configUpdate, timeout]);

        } catch (error) {
            console.error("Onboarding setup error", error);
        } finally {
            setIsLoading(false);
            onComplete();
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6 font-sans">
            <div className="w-full max-w-lg bg-white dark:bg-black rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 p-8 md:p-12 relative overflow-hidden">
                
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 h-1.5 bg-gray-100 dark:bg-gray-900 w-full">
                    <div 
                        className="h-full bg-med-terracotta transition-all duration-500 ease-out" 
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Header */}
                <div className="flex justify-between items-center mb-10 mt-2">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-med-blue/10 dark:bg-blue-500/20 text-med-blue dark:text-blue-300 rounded-xl flex items-center justify-center">
                            {React.createElement(steps[currentStepIndex].icon, { size: 20 })}
                         </div>
                         <div>
                             <h2 className="font-serif text-2xl text-med-blue dark:text-white leading-none">{steps[currentStepIndex].label}</h2>
                             <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">Step {currentStepIndex + 1} of {steps.length}</p>
                         </div>
                    </div>
                </div>

                {/* Step Content */}
                <div className="min-h-[320px]">
                    {currentStep === 'profile' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="font-serif text-3xl text-med-blue dark:text-white">Host Profile</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-widest mt-2">Who is organizing this event?</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">First Name</label>
                                    <input 
                                        type="text" 
                                        value={hostData.firstName}
                                        onChange={e => setHostData({...hostData, firstName: e.target.value})}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white"
                                        placeholder="Jean"
                                        autoFocus
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Last Name</label>
                                    <input 
                                        type="text" 
                                        value={hostData.lastName}
                                        onChange={e => setHostData({...hostData, lastName: e.target.value})}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white"
                                        placeholder="Dupont"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input 
                                        type="email" 
                                        value={hostData.email}
                                        onChange={e => setHostData({...hostData, email: e.target.value})}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white"
                                        placeholder="host@example.com"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 'logistics' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="font-serif text-3xl text-med-blue dark:text-white">Event Logistics</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-widest mt-2">Help us size your server</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1 flex items-center gap-2">
                                    <Users size={12} /> Expected Guest Count
                                </label>
                                <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl">
                                    <input 
                                        type="range" 
                                        min="1" 
                                        max="150" 
                                        value={logistics.guestCount}
                                        onChange={e => setLogistics({...logistics, guestCount: parseInt(e.target.value)})}
                                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-med-blue"
                                    />
                                    <span className="font-serif text-2xl font-bold text-med-blue dark:text-white min-w-[3ch] text-right">{logistics.guestCount}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Arrival</label>
                                    <input 
                                        type="date" 
                                        value={logistics.startDate}
                                        onChange={e => setLogistics({...logistics, startDate: e.target.value})}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-sm"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Departure</label>
                                    <input 
                                        type="date" 
                                        value={logistics.endDate}
                                        onChange={e => setLogistics({...logistics, endDate: e.target.value})}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">How many trips are you planning?</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['1', '3', 'unlimited'].map(opt => (
                                        <button
                                            key={opt}
                                            onClick={() => setLogistics({...logistics, tripCount: opt})}
                                            className={`py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${logistics.tripCount === opt ? 'bg-med-blue text-white border-med-blue' : 'bg-white dark:bg-gray-900 text-gray-500 border-gray-200 dark:border-gray-800'}`}
                                        >
                                            {opt === 'unlimited' ? '∞' : opt} {opt === '1' ? 'Trip' : 'Trips'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 'identity' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="font-serif text-3xl text-med-blue dark:text-white">Event Identity</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-widest mt-2">What are we celebrating?</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">App Name</label>
                                <input 
                                    type="text" 
                                    value={identity.appName}
                                    onChange={e => setIdentity({...identity, appName: e.target.value})}
                                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white font-serif text-lg"
                                    placeholder="e.g. Bryan's 40th"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Destination</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input 
                                        type="text" 
                                        value={identity.destination}
                                        onChange={e => setIdentity({...identity, destination: e.target.value})}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white"
                                        placeholder="e.g. Montpellier"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Occasion Type</label>
                                <select 
                                    value={identity.occasion}
                                    onChange={e => setIdentity({...identity, occasion: e.target.value})}
                                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-none outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white font-medium text-sm appearance-none cursor-pointer"
                                >
                                    <option>Birthday Celebration</option>
                                    <option>Wedding Weekend</option>
                                    <option>Corporate Retreat</option>
                                    <option>Family Reunion</option>
                                    <option>Group Getaway</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {currentStep === 'plan' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-6">
                                <h3 className="font-serif text-3xl text-med-blue dark:text-white">Choose Your Plan</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-widest mt-2">Based on {logistics.guestCount} guests</p>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {/* Leisure */}
                                <div 
                                    onClick={() => setSelectedPlan('leisure')}
                                    className={`relative p-5 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${selectedPlan === 'leisure' ? 'border-med-blue bg-med-blue/5' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 opacity-60 hover:opacity-100'}`}
                                >
                                    <div>
                                        <h4 className="font-serif text-lg text-med-blue dark:text-white">Leisure</h4>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">Up to 10 Guests • 1 Trip</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-bold text-xl dark:text-white">Free</span>
                                    </div>
                                </div>

                                {/* Professional */}
                                <div 
                                    onClick={() => setSelectedPlan('professional')}
                                    className={`relative p-5 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${selectedPlan === 'professional' ? 'border-med-terracotta bg-med-terracotta/5 shadow-lg scale-105 z-10' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 opacity-60 hover:opacity-100'}`}
                                >
                                    {logistics.guestCount > 10 && logistics.guestCount <= 25 && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-med-terracotta text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                                            Recommended for you
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-serif text-xl text-med-blue dark:text-white flex items-center gap-2">Professional <Sparkles size={14} className="text-med-terracotta" /></h4>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">Up to 25 Guests • 3 Trips</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-bold text-xl text-med-terracotta">$10</span>
                                        <span className="text-[9px] text-gray-400 block">/mo</span>
                                    </div>
                                </div>

                                {/* Business */}
                                <div 
                                    onClick={() => setSelectedPlan('business')}
                                    className={`relative p-5 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${selectedPlan === 'business' ? 'border-med-olive bg-med-olive/5 shadow-lg scale-105 z-10' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 opacity-60 hover:opacity-100'}`}
                                >
                                    {(logistics.guestCount > 25 || logistics.tripCount === 'unlimited') && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-med-olive text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                                            Recommended for you
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-serif text-lg text-med-blue dark:text-white">Business</h4>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">Unlimited Guests & Trips</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-bold text-xl dark:text-white">$75</span>
                                        <span className="text-[9px] text-gray-400 block">/mo</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 'payment' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-med-terracotta text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                                    <Lock size={24} />
                                </div>
                                <h3 className="font-serif text-3xl text-med-blue dark:text-white">Secure Checkout</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-widest mt-2">
                                    {selectedPlan === 'professional' ? '$10.00 / month' : '$75.00 / month'}
                                </p>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Card Number</label>
                                    <div className="relative">
                                        <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input 
                                            type="text" 
                                            placeholder="0000 0000 0000 0000"
                                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-med-terracotta/20 dark:text-white font-mono"
                                            value={payment.ccNumber}
                                            onChange={(e) => setPayment({...payment, ccNumber: e.target.value})}
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Expiry</label>
                                        <input 
                                            type="text" 
                                            placeholder="MM/YY"
                                            className="w-full p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-med-terracotta/20 dark:text-white font-mono text-center"
                                            value={payment.expiry}
                                            onChange={(e) => setPayment({...payment, expiry: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">CVC</label>
                                        <input 
                                            type="text" 
                                            placeholder="123"
                                            className="w-full p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-med-terracotta/20 dark:text-white font-mono text-center"
                                            value={payment.cvc}
                                            onChange={(e) => setPayment({...payment, cvc: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Cardholder Name</label>
                                    <input 
                                        type="text" 
                                        placeholder="Name on Card"
                                        className="w-full p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-med-terracotta/20 dark:text-white"
                                        value={payment.name}
                                        onChange={(e) => setPayment({...payment, name: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-center gap-2 text-[9px] text-gray-400 uppercase tracking-widest">
                                <Lock size={10} /> Encrypted Transaction (Mock)
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Navigation */}
                <div className="flex items-center gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                    {currentStepIndex > 0 && (
                        <Button variant="ghost" onClick={handleBack} className="w-12 h-12 p-0 rounded-full flex items-center justify-center shrink-0">
                            <ChevronLeft size={20} />
                        </Button>
                    )}
                    
                    {currentStep === 'payment' && (
                         <Button 
                            variant="ghost" 
                            onClick={handleSubmit} 
                            disabled={isLoading}
                            className="text-gray-400 hover:text-med-blue dark:text-gray-500 dark:hover:text-white"
                        >
                            Skip for now
                        </Button>
                    )}

                    <Button 
                        onClick={handleNext} 
                        fullWidth={currentStep !== 'payment'} 
                        className={currentStep === 'payment' ? 'flex-1' : ''}
                        size="lg" 
                        variant={currentStep === 'payment' || (currentStep === 'plan' && selectedPlan === 'leisure') ? 'action' : 'primary'}
                        isLoading={isLoading}
                        loadingText="Configuring..."
                        disabled={
                            (currentStep === 'profile' && (!hostData.firstName || !hostData.email)) ||
                            (currentStep === 'logistics' && !logistics.startDate) ||
                            (currentStep === 'identity' && !identity.appName) ||
                            (currentStep === 'payment' && !payment.ccNumber)
                        }
                    >
                        {currentStep === 'payment' ? 'Complete Purchase' : (currentStep === 'plan' && selectedPlan === 'leisure') ? 'Complete Setup' : 'Next Step'} 
                        {currentStep !== 'payment' && !(currentStep === 'plan' && selectedPlan === 'leisure') && <ArrowRight size={16} className="ml-2" />}
                    </Button>
                </div>

            </div>
        </div>
    );
};
