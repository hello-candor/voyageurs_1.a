
import React, { useState, useEffect, useRef } from 'react';
import { 
  Map, 
  Calendar, 
  CreditCard, 
  Users, 
  MessageSquare, 
  CheckCircle, 
  Menu, 
  X, 
  ChevronRight, 
  Star, 
  Plane, 
  Plus, 
  Heart, 
  Share2, 
  ArrowRight, 
  Smartphone, 
  Wine, 
  Sun, 
  Umbrella, 
  Landmark, 
  Sparkles, 
  Shield, 
  ArrowUp, 
  Moon, 
  Sailboat, 
  Lock, 
  Mail, 
  Briefcase, 
  PartyPopper, 
  Palmtree, 
  GraduationCap, 
  Facebook, 
  Twitter, 
  Instagram, 
  DollarSign, 
  ChevronDown, 
  Compass, 
  Anchor, 
  Send, 
  Bot, 
  Wand2, 
  Check, 
  Globe, 
  Binoculars, 
  Loader2, 
  Quote,
  ExternalLink
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { TermsModal } from './TermsModal';
import { AboutUsModal } from './AboutUsModal';
import { FeatureBreakdownModal } from './FeatureBreakdownModal';

const GOOGLE_CLIENT_ID = "436751288359-kg1n1timqtrdr1damc19fertgocs8paf.apps.googleusercontent.com";

// --- Marketing Specific AI Instruction ---
const MARKETING_SYSTEM_INSTRUCTION = `
You are "Céleste", the sophisticated AI spokesperson for the Voyageurs travel app. 
Your goal is to help visitors understand why Voyageurs is the premier platform for high-end group travel coordination.

KEY RULES:
1. **APP FOCUS ONLY**: You are an expert on the Voyageurs app itself (features, pricing, philosophy).
2. **NO PRIVATE TRIP DATA**: You do NOT know anything about specific individual trips. If a user asks about "Bryan's Birthday", "Alex's Escape", or any specific event, politely explain that you are a general platform assistant and those events are private to their respective hosts and invited guests.
3. **PRICING EXPERT**: You know the tiers: Leisure ($0), Professional ($10/mo), and Business ($75/mo).
4. **FEATURE HIGHLIGHTS**: Discuss the AI Concierge, Budget Estimator, Guest Matchmaker, and Expense Ledger.
5. **TONE**: Chic, Mediterranean, welcoming, and concise (under 80 words).
6. **GROUNDING**: Use Google Search for general travel questions (e.g., "Best time to visit France") but always relate it back to how Voyageurs can help organize such a trip.
`;

// --- Gemini API Helper ---
const callMarketingGemini = async (prompt: string, history: any[] = []) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const contents = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    
    contents.push({
      role: 'user',
      parts: [{ text: prompt }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: {
        systemInstruction: MARKETING_SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text;
    const sources: any[] = [];
    
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
            if (!sources.some(s => s.uri === chunk.web?.uri)) {
                sources.push({ title: chunk.web.title, uri: chunk.web.uri });
            }
        }
      });
    }

    return { text: text || "I apologize, the connection is currently misty.", sources };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "I apologize, I am currently navigating offline. Please try again later.", sources: [] };
  }
};

// --- Styles & Assets ---

const Styles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@300;400;500;600&display=swap');

    /* Scrollbar for the app demo */
    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }
    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    
    .font-heading { font-family: 'Cormorant Garamond', serif; }
    .font-body { font-family: 'Montserrat', sans-serif; }
    
    .bg-paper-texture {
        background-color: #F5F2EB;
    }
  `}</style>
);

// --- Custom Logo Component ---
const Logo = ({ className = "w-10 h-10", dark = false }) => (
  <div className={`relative flex items-center justify-center rounded-full ${dark ? 'bg-white border-2 border-med-blue dark:border-white' : 'bg-[#1E4472] border-2 border-med-terracotta'} shadow-lg ${className}`}>
    <Sailboat className={`${dark ? 'text-med-blue' : 'text-white'} w-[60%] h-[60%]`} strokeWidth={1.5} />
  </div>
);

// --- Reusable UI Components ---

const ButtonComp = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  onClick, 
  icon: Icon, 
  disabled = false,
  size = 'md',
  isLoading = false
}: any) => {
  const baseStyle = "inline-flex items-center justify-center font-bold tracking-widest uppercase transition-all duration-300 font-body relative overflow-hidden group rounded-full active:scale-95";
  
  const sizes = {
      sm: "px-6 py-2.5 text-[10px]",
      md: "px-8 py-3.5 text-xs",
      lg: "px-10 py-4 text-sm"
  };

  const variants = {
    // UPDATED: Use dark terracotta (#C25E3E) in dark mode to avoid yellow tones
    primary: "bg-[#E2923D] dark:bg-[#C25E3E] text-white hover:bg-[#d17e2b] dark:hover:bg-[#A04028] shadow-xl hover:shadow-2xl shadow-[#E2923D]/20 dark:shadow-none border border-transparent",
    secondary: "bg-transparent border border-med-terracotta text-med-terracotta hover:bg-med-terracotta hover:text-white dark:hover:text-white transition-all",
    terracotta: "bg-med-terracotta text-white hover:bg-[#c56143] shadow-xl hover:shadow-2xl shadow-med-terracotta/20",
    white: "bg-white dark:bg-slate-800 text-med-blue dark:text-white hover:bg-gray-100 dark:hover:bg-slate-700 shadow-xl",
    ghost: "text-med-blue dark:text-white hover:bg-med-blue/5 dark:hover:bg-white/10"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={disabled || isLoading ? undefined : onClick}
      disabled={disabled || isLoading}
    >
      <span className="relative z-10 flex items-center">
        {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
        {children}
        {!isLoading && Icon && <Icon className={`ml-2 transition-transform group-hover:translate-x-1 ${size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'}`} />}
      </span>
    </button>
  );
};

const SectionHeading = ({ badge, title, subtitle, align = 'center', light = false }: any) => (
    <div className={`mb-16 ${align === 'center' ? 'text-center mx-auto max-w-4xl' : 'max-w-2xl'}`}>
      {badge && (
          <div className={`flex items-center gap-4 mb-6 ${align === 'center' ? 'justify-center' : 'justify-start'}`}>
              <div className={`h-px w-8 ${light ? 'bg-white' : 'bg-med-terracotta dark:bg-[#C25E3E]'}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${light ? 'text-white' : 'text-med-terracotta dark:text-[#C25E3E]'}`}>
                  {badge}
              </span>
              {align === 'center' && (
                  <div className={`h-px w-8 ${light ? 'bg-white' : 'bg-med-terracotta dark:bg-[#C25E3E]'}`}></div>
              )}
          </div>
      )}
      <h2 className={`text-5xl md:text-6xl font-heading font-light leading-tight mb-6 ${light ? 'text-white' : 'text-med-blue dark:text-blue-100'}`}>
        {title.split('*').map((part: string, i: number) => 
            i % 2 === 1 ? <span key={i} className="italic text-med-terracotta dark:text-[#C25E3E]">{part}</span> : part
        )}
      </h2>
      {subtitle && (
        <p className={`text-lg font-light leading-relaxed ${light ? 'text-white/70' : 'text-slate-600 dark:text-slate-400'}`}>
          {subtitle}
        </p>
      )}
    </div>
);

// --- AI Concierge Widget ---
const MarketingConcierge = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<any[]>([
        { role: 'model', text: "Bonjour! I am Céleste. How can I help you discover Voyageurs today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsLoading(true);

        const response = await callMarketingGemini(userMsg, messages);
        
        setMessages(prev => [...prev, { role: 'model', text: response.text, sources: response.sources }]);
        setIsLoading(false);
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100] font-body">
            <AnimatePresence>
                {isOpen && (
                    <div className="absolute bottom-20 right-0 w-[90vw] md:w-96 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/20 dark:border-slate-800 overflow-hidden flex flex-col h-[500px] animate-in slide-in-from-bottom-4 duration-500">
                        {/* Header */}
                        <div className="p-6 bg-paper-texture dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-med-blue rounded-full flex items-center justify-center text-white shadow-lg"><Sparkles size={18} /></div>
                                <div>
                                    <h4 className="font-heading text-lg text-med-blue dark:text-white leading-none">Céleste</h4>
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mt-1">Voyageurs Guide</p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-med-terracotta dark:hover:text-[#C25E3E]"><X size={20} /></button>
                        </div>

                        {/* Messages */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${m.role === 'user' ? 'bg-med-blue text-white rounded-br-none' : 'bg-paper-texture dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-bl-none shadow-sm border border-white/50'}`}>
                                        <p className="whitespace-pre-wrap">{m.text}</p>
                                        {m.sources && m.sources.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 space-y-1.5">
                                                <p className="text-[8px] font-bold uppercase tracking-widest text-gray-400">Sources</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {m.sources.map((s: any, j: number) => (
                                                        <a key={j} href={s.uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-2 py-0.5 bg-black/5 dark:bg-white/5 rounded text-[8px] hover:bg-med-terracotta/10 transition-colors">
                                                            <ExternalLink size={8} /> <span className="truncate max-w-[100px]">{s.title}</span>
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-paper-texture dark:bg-slate-800 p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                                        <Loader2 size={12} className="animate-spin text-med-terracotta dark:text-[#C25E3E]" />
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Thinking...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex gap-2">
                            <input 
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Ask about features, pricing..." 
                                className="flex-1 bg-paper-texture dark:bg-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:ring-1 focus:ring-med-terracotta/20 dark:text-white"
                            />
                            <button type="submit" disabled={!input.trim() || isLoading} className="p-3 bg-med-blue text-white rounded-xl hover:bg-med-terracotta dark:hover:bg-[#C25E3E] transition-all disabled:opacity-50"><Send size={16}/></button>
                        </form>
                    </div>
                )}
            </AnimatePresence>

            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-500 hover:scale-110 active:scale-95 group relative z-[110] 
                ${isOpen ? 'bg-med-terracotta dark:bg-[#C25E3E] rotate-90' : 'bg-med-blue dark:bg-[#C25E3E] hover:bg-med-terracotta dark:hover:bg-[#A04028]'}`}
            >
                {isOpen ? <X size={24} /> : (
                    <>
                        <Sparkles size={24} className="group-hover:animate-pulse" />
                        <span className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[8px] font-bold flex items-center justify-center animate-bounce shadow-md ${isOpen ? 'bg-white text-med-terracotta dark:text-[#C25E3E]' : 'bg-med-terracotta dark:bg-white text-white dark:text-[#C25E3E]'}`}>Bonjour!</span>
                    </>
                )}
            </button>
        </div>
    );
};

// --- Auth Form Component ---
const AuthForm = ({ onBack, onComplete, initialMode = 'signup' }: { onBack: () => void, onComplete: () => void, initialMode?: 'signup' | 'login' }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { loginHost } = useAuth();
  const { login: guestLogin, loginWithGoogle } = useUser();
  const { addNotification } = useNotification();

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        addNotification("Google Sign-In simulated for demo.", "info");
        onComplete();
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
        // Special Case: Host Login check
        const isHostAttempt = email.includes('admin') || email.includes('host') || email.includes('bryan');
        
        if (isHostAttempt) {
            const success = await loginHost(password);
            if (success) {
                onComplete();
                return;
            } else {
                setError("Invalid host credentials. Are you trying to join as a guest?");
                setIsLoading(false);
                return;
            }
        }

        // Standard Case: Guest Signup/Login
        if (!isLogin && !name) {
            setError("Please enter your name for your profile.");
            setIsLoading(false);
            return;
        }

        // Mock Guest logic: Any email works in this prototype
        guestLogin(name || email.split('@')[0], email, 1, 'Pending', '', '');
        onComplete();
        
    } catch (err: any) {
        setError(err.message || "An error occurred during authentication.");
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] dark:bg-slate-950 flex items-center justify-center p-4 font-body bg-paper-texture relative">
       <button onClick={onBack} className="absolute top-8 left-8 p-3 bg-white dark:bg-slate-900 rounded-full shadow-lg text-slate-400 hover:text-med-blue dark:hover:text-white transition-all"><ArrowRight className="rotate-180 w-6 h-6" /></button>
       <div className="w-full max-w-md bg-white dark:bg-slate-900 p-12 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800">
          <div className="text-center mb-10">
            <Logo className="w-16 h-16 mx-auto mb-6" />
            <h2 className="text-4xl font-heading italic text-med-blue dark:text-white mb-2">{isLogin ? 'Welcome Back' : 'Join the Party'}</h2>
            <p className="text-xs font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E]">Voyageurs</p>
          </div>

          <div className="space-y-4 mb-8">
              <ButtonComp variant="secondary" className="w-full" onClick={handleGoogleLogin} icon={Globe}>Continue with Google</ButtonComp>
              <div className="relative flex items-center justify-center py-4">
                  <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                  <span className="bg-white dark:bg-slate-900 px-3 text-[9px] uppercase font-bold text-slate-300 absolute">Or</span>
              </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
             {error && (
                 <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl text-xs text-red-500 font-bold animate-in shake">
                     {error}
                 </div>
             )}
             
             {!isLogin && (
                 <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-1 focus:ring-med-terracotta transition-all text-med-blue dark:text-white" placeholder="Jean Dupont" />
                 </div>
             )}

             <div className="space-y-2">
               <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email</label>
               <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-1 focus:ring-med-terracotta transition-all text-med-blue dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600" placeholder="name@example.com" />
             </div>

             <div className="space-y-2">
               <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Password / Passkey</label>
               <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-1 focus:ring-med-terracotta transition-all text-med-blue dark:text-white" placeholder="••••••" />
             </div>

             <ButtonComp 
                type="submit" 
                className="w-full py-4 shadow-xl" 
                isLoading={isLoading}
             >
                {isLogin ? 'Enter Hub' : 'Create Account'}
             </ButtonComp>
          </form>

          <p className="text-center text-xs text-slate-400 mt-8 cursor-pointer hover:text-med-blue dark:hover:text-white" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Need an account? Sign Up" : "Have an account? Log In"}
          </p>
       </div>
    </div>
  );
};

// --- Navbar Section ---
const Navbar = ({ onAuth, onLogin }: { onAuth: () => void, onLogin: () => void }) => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 top-0 left-0 transition-all duration-500 px-4 ${
        scrolled 
        ? 'py-3 bg-white/70 dark:bg-[#0f172a]/70 backdrop-blur-xl border-b border-med-blue/10 dark:border-white/5 shadow-lg shadow-black/5' 
        : 'py-6 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
            <Logo className="w-10 h-10" />
            <div className="flex flex-col">
              <span className="font-heading text-2xl font-bold text-med-blue dark:text-white leading-none">Voyageurs</span>
              <span className="text-[8px] uppercase tracking-[0.3em] text-med-terracotta dark:text-[#C25E3E] font-bold">Travel Together</span>
            </div>
        </div>
        
        <div className={`hidden md:flex items-center gap-8 px-8 py-3 rounded-full border transition-all duration-500 ${
            scrolled 
            ? 'bg-transparent border-transparent shadow-none backdrop-blur-none' 
            : 'bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border-med-blue/10 dark:border-white/10 shadow-sm'
        }`}>
            <a href="#features" className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-med-blue dark:hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-med-blue dark:hover:text-white transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border border-med-blue/10 dark:border-white/10 shadow-sm text-slate-500 dark:text-slate-400 hover:text-med-blue dark:hover:text-white transition-colors"
            aria-label="Toggle theme"
          >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <ButtonComp onClick={onLogin} variant="secondary" size="sm">Login</ButtonComp>
          <ButtonComp onClick={onAuth} size="sm">Start Planning</ButtonComp>
        </div>
      </div>
    </nav>
  );
};

// --- Main Export ---

export const MarketingPage = ({ onHostLogin, onPrivacyClick, onTermsClick }: any) => {
  const [view, setView] = useState<'landing' | 'auth'>('landing');
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);

  // Explicitly override title on mount for marketing view
  useEffect(() => {
    document.title = "Voyageurs... for Better Group Travel";
  }, []);

  const handleAuth = (mode: 'signup' | 'login' = 'signup') => {
      setAuthMode(mode);
      setView('auth');
  };

  if (view === 'auth') {
      return (
        <>
            <Styles />
            <AuthForm 
                onBack={() => setView('landing')} 
                onComplete={() => {
                    // Force state sync by not doing a full hard reload if possible, 
                    // or let UserContext handle the redirect.
                    window.location.href = '/'; 
                }} 
                initialMode={authMode} 
            />
        </>
      );
  }

  return (
    <div className="font-body bg-[#F5F2EB] dark:bg-[#0f172a] text-slate-800 dark:text-slate-200 selection:bg-med-terracotta selection:text-white transition-colors duration-300 relative">
      <Styles />
      <Navbar 
        onAuth={() => handleAuth('signup')} 
        onLogin={() => handleAuth('login')}
      />
      
      {/* 1. Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden min-h-screen flex flex-col justify-center">
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-16">
                
                {/* Text Side */}
                <div className="lg:w-1/2 text-center lg:text-left">
                    <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                        <div className="h-px w-8 bg-med-terracotta dark:bg-[#C25E3E]"></div>
                        <span className="text-med-terracotta dark:text-[#C25E3E] font-bold uppercase tracking-[0.2em] text-[10px]">Upgraded Group Travel</span>
                    </div>
                    <h1 className="text-6xl md:text-8xl font-heading font-light text-med-blue dark:text-blue-100 mb-8 leading-[0.9]">
                        Less planning, <br/>
                        <span className="italic text-med-terracotta dark:text-[#C25E3E]">more connecting.</span>
                    </h1>
                    <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-lg mx-auto lg:mx-0 font-light leading-relaxed">
                        The seamless way to coordinate your group getaway. Voyageurs replaces the chaos planning a large event so you can get back to what you love: exploring the world together.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                        <ButtonComp onClick={() => handleAuth('signup')} icon={ArrowRight}>Start Planning</ButtonComp>
                    </div>
                </div>

                {/* Visual Side */}
                <div className="lg:w-1/2 relative h-[600px] w-full">
                    {/* Floating Card */}
                    <div className="absolute top-1/2 left-0 z-20 bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white dark:border-slate-800 transform -translate-y-1/2 -translate-x-12 hidden lg:block animate-in slide-in-from-left-8 duration-1000 delay-300">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-med-terracotta dark:bg-[#C25E3E] rounded-full flex items-center justify-center text-white shadow-lg shadow-med-terracotta/30">
                                <CheckCircle size={24} />
                            </div>
                            <div>
                                <p className="font-heading text-2xl text-med-blue dark:text-white leading-none">Montpellier</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mt-1">Sept 18 - 22 • Secured</p>
                            </div>
                        </div>
                    </div>

                    {/* Image Grid */}
                    <div className="absolute top-0 right-0 w-4/5 h-4/5 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white dark:border-slate-800 transform rotate-3 z-10">
                        <img src="https://images.unsplash.com/photo-1659882751335-43e664461e6d?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" className="w-full h-full object-cover" alt="Mediterranean street scene" />
                    </div>
                    <div className="absolute bottom-0 left-8 w-3/5 h-3/5 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white dark:border-slate-800 transform -rotate-6 z-0">
                        <img src="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" className="w-full h-full object-cover" alt="Friends celebrating" />
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* 2. Philosophy Section */}
      <section className="py-24 bg-white dark:bg-[#1e293b]">
        <div className="container mx-auto px-4 max-w-7xl text-center">
            <SectionHeading 
                badge="The Philosophy"
                title="Elevate the *Experience*."
                subtitle="Hosting a destination wedding, a milestone birthday, or a corporate retreat is a massive undertaking. It typically involves managing a chaotic ecosystem of disparate tools—email chains, spreadsheet trackers, chat apps, and payment platforms. Voyageurs eliminates this friction by unifying every aspect of the journey. We provide a single, immersive environment that empowers hosts to orchestrate the perfect event, giving guests a polished, branded digital experience that begins the moment they receive their invite."
            />
        </div>
      </section>

      {/* 3. Target Audience Section (Moved Up) */}
      <section className="py-32 bg-[#1E4472] dark:bg-[#0f172a] relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-16">
                <div className="lg:w-1/2 text-white">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-px w-8 bg-med-terracotta dark:bg-[#C25E3E]"></div>
                        <span className="text-med-terracotta dark:text-[#C25E3E] font-bold uppercase tracking-[0.2em] text-xs">The Guest List</span>
                    </div>
                    <h2 className="text-6xl font-heading font-light mb-8"><span className="italic text-med-terracotta dark:text-[#C25E3E]">Your Best</span> Friends, Family, <br/>Colleagues.</h2>
                    
                    <div className="space-y-8 mt-12">
                        {[
                            { icon: PartyPopper, title: "Group Celebrations", desc: "Milestone birthdays, bachelor parties, and family reunions." },
                            { icon: Briefcase, title: "Retreats", desc: "Executive workshops and team-building off-sites." },
                            { icon: GraduationCap, title: "Intellectual Journeys", desc: "Architecture tours and culinary explorations." }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-6">
                                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-med-terracotta dark:text-[#C25E3E] border border-white/10">
                                    <item.icon size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold uppercase tracking-widest text-xs mb-1">{item.title}</h4>
                                    <p className="text-white/60 font-light text-sm">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="lg:w-1/2 relative h-[600px] w-full">
                    {/* Visual overlap design */}
                    <div className="absolute top-0 left-0 w-4/5 h-4/5 rounded-[3rem] overflow-hidden border-8 border-white/10 dark:border-slate-800/50 shadow-2xl transform -rotate-6 z-0 will-change-transform">
                        <img src="https://images.unsplash.com/photo-1474925558543-e7a5f06e733e?q=80&w=1170&auto=format&fit=crop" className="w-full h-full object-cover opacity-60 mix-blend-overlay" alt="Friends jumping into water" />
                        <div className="absolute inset-0 bg-[#1E4472]/40 mix-blend-multiply"></div>
                    </div>
                    <div className="absolute bottom-0 right-4 w-3/5 h-3/5 rounded-[3rem] overflow-hidden border-8 border-white/20 dark:border-slate-800 shadow-2xl transform rotate-12 z-10 will-change-transform">
                        <img src="https://images.unsplash.com/photo-1536607961765-592e80bcc19e?q=80&w=1170&auto=format&fit=crop" className="w-full h-full object-cover" alt="Group celebrating" />
                    </div>
                    <div className="absolute bottom-[-30px] left-1/2 -translate-x-1/2 z-20 bg-white/10 dark:bg-slate-900/10 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl max-w-xs border border-white/20 dark:border-white/10 text-center">
                        <div className="w-10 h-1 bg-med-terracotta dark:bg-[#C25E3E] mb-4 mx-auto"></div>
                        <p className="font-heading text-2xl text-white italic leading-relaxed drop-shadow-sm">"Finally, an app that understands group dynamics."</p>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* 4. Features Section (Moved Down) */}
      <section id="features" className="py-24 bg-[#F5F2EB] dark:bg-slate-950 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-med-terracotta/20 to-transparent"></div>
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
            <SectionHeading badge="The Ecosystem" title="Elegantly *Powerful*." />
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {[
                    { icon: Smartphone, title: "Your Trip, Your Device", desc: "Access Voyageurs from any device. Open the map, chat with the group, and check the itinerary simultaneously in a sleek, card-based interface." },
                    { icon: Compass, title: "Plan Before You Book", desc: "Unsure about the cost? Use our Trip Planner and Budget Estimator to build your itinerary. See the total estimated cost per person before you commit." },
                    { icon: Bot, title: "Meet Céleste, Your AI", desc: "Your personal AI concierge. Ask questions like \"Where is dinner?\" or \"Is this venue accessible?\" Céleste understands the specific context of your event." },
                    { icon: DollarSign, title: "Frictionless Finance", desc: "Eliminate the friction of shared costs. Scan receipts instantly, split bills among specific guests, and track settlements in real-time." },
                    { icon: Binoculars, title: "Curated Discovery", desc: "Curated local discovery. Move beyond generic reviews with a dedicated guide featuring the Host's hand-picked recommendations and hidden gems." },
                    { icon: Users, title: "Guest Matchmaker", desc: "Intelligent guest matching. Céleste suggests connections based on shared interests, helping your guests find their tribe before they arrive." }
                ].map((item, i) => (
                    <div key={i} className="group relative p-8 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-black/50 hover:-translate-y-2 overflow-hidden flex flex-col h-full cursor-default">
                        {/* Decorative Gradient Blob */}
                        <div className="absolute -right-20 -top-20 w-64 h-64 bg-med-terracotta/5 rounded-full blur-3xl group-hover:bg-med-terracotta/10 group-hover:scale-150 transition-all duration-700 pointer-events-none"></div>

                        <div className="relative z-10 flex flex-col h-full">
                            {/* Icon Header */}
                            <div className="mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-[#F5F2EB] dark:bg-slate-800 flex items-center justify-center text-med-terracotta group-hover:bg-med-terracotta group-hover:text-white transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:shadow-med-terracotta/30 ring-1 ring-black/5 dark:ring-white/5">
                                    <item.icon size={28} strokeWidth={1.5} />
                                </div>
                            </div>

                            {/* Content */}
                            <h3 className="font-heading text-2xl text-med-blue dark:text-white italic mb-4 pr-8">{item.title}</h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light">{item.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* 5. Pricing Section */}
      <Pricing 
        onAuth={() => handleAuth('signup')} 
        onCompareFeatures={() => setShowFeatures(true)}
      />

      {/* 6. Testimonial Section */}
      <Testimonial />

      {/* 7. Footer Section */}
      <Footer 
        onAuth={() => handleAuth('login')} 
        onHost={onHostLogin} 
        onPrivacy={() => setShowPrivacy(true)} 
        onTerms={() => setShowTerms(true)}
        onAbout={() => setShowAbout(true)} 
      />

      <PrivacyPolicyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
      <AboutUsModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
      <FeatureBreakdownModal isOpen={showFeatures} onClose={() => setShowFeatures(false)} />
      
      {/* Floating AI Marketing Assistant */}
      <MarketingConcierge />
    </div>
  );
};

// --- Sub-components for better organization ---

const Pricing = ({ onAuth, onCompareFeatures }: { onAuth: () => void, onCompareFeatures: () => void }) => {
    const [billing, setBilling] = useState<'monthly' | 'annually'>('monthly');
    const [selectedPlan, setSelectedPlan] = useState<'leisure' | 'professional' | 'business'>('professional');

    return (
        <section id="pricing" className="py-24 bg-white dark:bg-[#0f172a]">
            <div className="container mx-auto px-4 max-w-7xl">
                <SectionHeading badge="Membership" title="Simply *Affordable*." align="center" />
                
                <div className="flex justify-center mb-16">
                    <div className="bg-[#F5F2EB] dark:bg-slate-800 p-1 rounded-full flex gap-1 shadow-inner border border-slate-100 dark:border-slate-700">
                        <button onClick={() => setBilling('monthly')} className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${billing === 'monthly' ? 'bg-white dark:bg-slate-700 shadow-sm text-med-blue dark:text-white ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-500 dark:hover:text-slate-300'}`}>Monthly</button>
                        <button onClick={() => setBilling('annually')} className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${billing === 'annually' ? 'bg-med-blue dark:bg-blue-600 shadow-sm text-white' : 'text-slate-400 hover:text-slate-500 dark:hover:text-slate-300'}`}>Annually <span className="text-med-terracotta dark:text-[#C25E3E] text-[8px] ml-1 font-extrabold">SAVE</span></button>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 lg:gap-8 max-w-7xl mx-auto items-center mb-12">
                    {/* Explorer / Leisure */}
                    <div 
                        onClick={() => setSelectedPlan('leisure')}
                        className={`bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border transition-all duration-500 cursor-pointer relative group ${
                            selectedPlan === 'leisure' 
                            ? 'border-med-terracotta dark:border-[#C25E3E] shadow-2xl scale-105 z-10 md:-translate-y-4 ring-1 ring-med-terracotta/20' 
                            : 'border-slate-100 dark:border-gray-700 hover:border-med-terracotta/50 dark:hover:border-[#C25E3E]/50 hover:shadow-xl opacity-80 hover:opacity-100 hover:scale-[1.02]'
                        }`}
                    >
                        <h3 className="font-heading text-2xl italic text-med-blue dark:text-white">The Explorer</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Leisure</p>
                        <div className="text-4xl font-heading mb-6 dark:text-white">$0</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-8 h-8">Collaborative tools for friends, families, and casual groups.</p>
                        <div className="space-y-3 mb-8">
                            {['1 Trip • Up to 10 Guests', 'Visual Drag-and-Drop Itinerary', 'Céleste AI Concierge', 'Smart Budget Estimator', 'Mobile App', 'Group Chat & Polling Suite'].map(f => (
                                <div key={f} className="flex gap-3 text-xs text-slate-600 dark:text-slate-300"><Check size={14} className="text-med-blue dark:text-blue-400 shrink-0" /> {f}</div>
                            ))}
                        </div>
                        <div className="pt-4">
                            <ButtonComp variant={selectedPlan === 'leisure' ? "primary" : "secondary"} onClick={onAuth} fullWidth size="sm">Start Planning</ButtonComp>
                        </div>
                    </div>

                    {/* Connoisseur / Professional */}
                    <div 
                        onClick={() => setSelectedPlan('professional')}
                        className={`bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border transition-all duration-500 cursor-pointer relative group ${
                            selectedPlan === 'professional' 
                            ? 'border-med-terracotta dark:border-[#C25E3E] shadow-2xl scale-105 z-10 md:-translate-y-4 ring-1 ring-med-terracotta/20' 
                            : 'border-slate-100 dark:border-gray-700 hover:border-med-terracotta/50 dark:hover:border-[#C25E3E]/50 hover:shadow-xl opacity-80 hover:opacity-100 hover:scale-[1.02]'
                        }`}
                    >
                        <div className={`absolute -top-3 right-8 bg-med-terracotta dark:bg-[#C25E3E] text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md transition-opacity duration-300 ${selectedPlan === 'professional' ? 'opacity-100' : 'opacity-0'}`}>Best Value</div>
                        <h3 className="font-heading text-3xl italic text-med-blue dark:text-white">The Connoisseur</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Professional</p>
                        <div className="text-5xl font-heading mb-2 dark:text-white">
                            {billing === 'monthly' ? '$10' : '$99'}
                            <span className="text-lg text-slate-400">{billing === 'monthly' ? '/MO' : '/YR'}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-8 h-8">Advanced automation for power planners and solo creators.</p>
                        <div className="space-y-4 mb-10">
                            {['3 Simultaneous Trips • Up to 25 Guests', 'Everything in Leisure', 'Receipt Scanning & Expense Reconciliation', 'Offline Map & Itinerary Access', 'Céleste AI Concierge with Matchmaker', 'Track Guest Flight & Train Arrivals'].map(f => (
                                <div key={f} className="flex gap-3 text-xs font-medium text-slate-700 dark:text-slate-300"><Check size={14} className="text-med-terracotta dark:text-[#C25E3E] shrink-0" /> {f}</div>
                            ))}
                        </div>
                        <ButtonComp variant={selectedPlan === 'professional' ? "primary" : "secondary"} onClick={onAuth} fullWidth>Start Planning</ButtonComp>
                    </div>

                    {/* Artisan / Business */}
                    <div 
                        onClick={() => setSelectedPlan('business')}
                        className={`bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border transition-all duration-500 cursor-pointer relative group ${
                            selectedPlan === 'business' 
                            ? 'border-med-terracotta dark:border-[#C25E3E] shadow-2xl scale-105 z-10 md:-translate-y-4 ring-1 ring-med-terracotta/20' 
                            : 'border-slate-100 dark:border-gray-700 hover:border-med-terracotta/50 dark:hover:border-[#C25E3E]/50 hover:shadow-xl opacity-80 hover:opacity-100 hover:scale-[1.02]'
                        }`}
                    >
                        <h3 className="font-heading text-2xl italic text-med-blue dark:text-white">The Artisan</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Business</p>
                        <div className="text-4xl font-heading mb-6 dark:text-white">
                            {billing === 'monthly' ? '$75' : '$699'}
                            <span className="text-lg text-slate-400">{billing === 'monthly' ? '/MO' : '/YR'}</span>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 mb-6 h-6">Scalable tools for travel agencies, retreat leaders, and brands.</p>
                        <div className="space-y-3 mb-8">
                            {['Unlimited Trips • Up to 100 Guests', 'Everything in Professional', 'White-Label Client Portal', 'Custom Branded Proposals', 'Team Collaboration & Roles', 'Broadcast Messaging'].map(f => (
                                <div key={f} className="flex gap-3 text-xs text-slate-600 dark:text-slate-400"><Check size={14} className="text-slate-400 shrink-0" /> {f}</div>
                            ))}
                        </div>
                        <div className="pt-4">
                            <ButtonComp variant={selectedPlan === 'business' ? "primary" : "secondary"} onClick={onAuth} fullWidth size="sm">Contact Sales</ButtonComp>
                        </div>
                    </div>
                </div>

                <div className="text-center">
                    <button onClick={onCompareFeatures} className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-med-terracotta transition-colors border-b border-transparent hover:border-med-terracotta pb-0.5">
                        View Full Feature Breakdown
                    </button>
                </div>
            </div>
        </section>
    );
};

const Testimonial = () => {
    const testimonial = {
        quote: "Voyageurs transformed how our group travels. The AI concierge and instant expense splitting removed all the friction, leaving us with only the joy of the journey.",
        author: "Alex Baxter",
        initials: "AB"
    };

    return (
        <section className="py-40 relative text-center overflow-hidden bg-[#F5F2EB] dark:bg-slate-950 min-h-[60vh] flex items-center">
            <div 
                className="absolute inset-0 z-0 bg-cover bg-center opacity-10 dark:opacity-80 mix-blend-multiply dark:mix-blend-overlay transition-opacity duration-700"
                style={{ backgroundImage: `url('https://images.unsplash.com/photo-1581653457757-76313ebe5dfe?q=80&w=1170&auto=format&fit=crop')` }}
            />
            
            <div className="container mx-auto px-4 max-w-5xl relative z-10">
                <div className="flex flex-col items-center max-w-4xl mx-auto">
                    <blockquote className="text-4xl md:text-6xl font-heading font-light italic text-med-blue dark:text-white leading-[1.1] mb-12 drop-shadow-sm">
                        "{testimonial.quote}"
                    </blockquote>
                    <div className="flex items-center justify-center gap-6">
                        <div className="w-16 h-16 bg-med-blue dark:bg-blue-600 rounded-full text-white flex items-center justify-center text-lg font-bold font-heading shadow-xl ring-4 ring-white/10">
                            {testimonial.initials}
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-bold uppercase tracking-[0.2em] text-med-blue dark:text-blue-200">
                                {testimonial.author}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

const Footer = ({ onAuth, onHost, onPrivacy, onTerms, onAbout }: any) => (
    <footer className="bg-[#0f172a] text-white py-24 border-t border-white/5">
        <div className="container mx-auto px-4 max-w-7xl">
            <div className="grid md:grid-cols-5 gap-12 mb-20">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-3 mb-6">
                        <Logo className="w-8 h-8" />
                        <div className="flex flex-col">
                            <span className="font-heading text-2xl italic">Voyageurs</span>
                            <span className="text-[8px] uppercase tracking-[0.3em] text-med-terracotta dark:text-[#C25E3E] font-bold">Travel Together</span>
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm max-w-sm leading-relaxed mb-8">
                        The modern standard for group travel coordination. Built for those who seek to explore the world together, without the chaos.
                    </p>
                    <div className="flex gap-4">
                        {[Instagram, Twitter, Facebook].map((Icon, i) => (
                            <div key={i} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-med-terracotta transition-colors cursor-pointer text-white/60 hover:text-white">
                                <Icon size={14} />
                            </div>
                        ))}
                    </div>
                </div>
                
                <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Product</h4>
                    <ul className="space-y-4 text-xs text-slate-400">
                        <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                        <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Testimonials</a></li>
                        {/* Removed Install App Link */}
                    </ul>
                </div>

                <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Company</h4>
                    <ul className="space-y-4 text-xs text-slate-400">
                        <li><button onClick={onAbout} className="hover:text-white transition-colors">About Us</button></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-med-terracotta dark:text-[#C25E3E] mb-6">Login</h4>
                    <ul className="space-y-4 text-xs text-slate-400">
                        <li><button onClick={onAuth} className="hover:text-white transition-colors">Guest</button></li>
                        <li><button onClick={onHost} className="hover:text-white transition-colors">Host</button></li>
                    </ul>
                </div>
            </div>
            
            <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-600 uppercase tracking-widest font-bold">
                <div className="flex gap-6">
                    <button onClick={onPrivacy} className="hover:text-white transition-colors">Privacy Policy</button>
                    <button onClick={onTerms} className="hover:text-white transition-colors">Terms of Service</button>
                </div>
                <div className="mt-4 md:mt-0">© 2026 Candor Digital Group. All rights reserved.</div>
                <div className="mt-4 md:mt-0 flex items-center gap-1">Designed with <Heart size={10} className="text-red-500 fill-red-500" /> in Chicago</div>
            </div>
        </div>
    </footer>
);
