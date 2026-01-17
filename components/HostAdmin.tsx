import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useUser, Guest } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext'; 
import { useAppConfig, AppContent, AppConfig } from '../context/AppConfigContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { uploadImage } from '../services/storageService';
import { askHostAssistant } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    LayoutDashboard, Users, Radio, Palette, Settings, 
    Calendar, Utensils, Bed, Mountain, LogOut, X, Sun, Moon,
    Plus, Search, Edit, Trash2, Check, Upload, Image as ImageIcon,
    Loader2, Bell, MapPin, ChevronRight, Save, Filter, Lock,
    Download, List, LayoutGrid, Phone, Globe, MessageSquare, Info, UserCircle2,
    ArrowUpDown, ChevronUp, ChevronDown, Clock, Star, ExternalLink, ChefHat, Tag,
    Send, Mail, Smartphone, History, Timer, Trash, Copy, Layout, FileText, Quote, Sparkles,
    Film, Link, Terminal, Fingerprint, Camera, Layers, ArrowLeft, Instagram, Twitter, Facebook, DollarSign, Plane,
    MoreHorizontal, Eye, EyeOff, ArrowUp, ArrowDown, Columns, Hash, Code, Shield, Table as TableIcon, AlertTriangle,
    GlassWater, Wine, Zap, Scroll, GraduationCap, Gem, Waves, ThermometerSun, Umbrella, ShoppingBag, Music, Rainbow,
    Heart, Landmark, MessageCircle, ZoomIn, ZoomOut, Maximize, Bot
} from 'lucide-react';
import { Button } from './Button';
import { HostDock, AdminApp } from './HostDock';
import { WelcomeTour } from './WelcomeTour';

interface HostAdminProps {
  onSwitchToGuest?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

type GuestFilter = 'All' | 'Confirmed' | 'Pending' | 'Declined';

// --- SHARED UI COMPONENTS ---

const FieldEditor = ({ label, value, onChange, type = "text", className = "" }: any) => (
    <div className={`space-y-1.5 ${className}`}>
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 ml-1">{label}</label>
        {type === 'textarea' ? (
            <textarea 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all min-h-[80px] text-gray-900 dark:text-white placeholder-gray-400 text-sm font-sans"
            />
        ) : type === 'number' ? (
            <input 
                type="number" 
                value={value || 0} 
                onChange={e => onChange(parseFloat(e.target.value))} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all text-gray-900 dark:text-white placeholder-gray-400 text-sm font-sans"
            />
        ) : (
            <input 
                type="text" 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all text-gray-900 dark:text-white placeholder-gray-400 text-sm font-sans"
            />
        )}
    </div>
);

const ImageFieldEditor = ({ label, value, onChange, className = "" }: any) => {
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async (file: File | undefined) => {
        if (!file) return;
        setIsUploading(true);
        try {
            const url = await uploadImage(file, 'admin_uploads');
            onChange(url);
        } catch (e: any) {
            console.error("Upload failed", e);
            alert(`Upload failed: ${e.message}`);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className={className}>
            <FieldEditor label={label} value={value} onChange={onChange} />
            <div className="mt-2 flex items-center gap-3">
                 {value && (
                    <div className="relative group shrink-0">
                        <img src={value} className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200 dark:border-gray-700" alt="Preview" />
                        <div className="absolute inset-0 bg-black/10 rounded-lg ring-1 ring-inset ring-black/10" />
                    </div>
                 )}
                 <label className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors bg-white dark:bg-gray-900/50 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e.target.files?.[0])} />
                    {isUploading ? <Loader2 size={14} className="animate-spin text-med-terracotta"/> : <Upload size={14} className="text-gray-500" />}
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">{isUploading ? 'Uploading...' : 'Choose File'}</span>
                 </label>
            </div>
        </div>
    );
};

const ArrayEditor = ({ label, items, onChange, itemTemplate, itemRenderer }: any) => {
    const handleAdd = () => {
        onChange([...items, { ...itemTemplate, id: Date.now().toString() }]);
    };

    const handleRemove = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        onChange(newItems);
    };

    const handleItemChange = (index: number, newItem: any) => {
        const newItems = [...items];
        newItems[index] = newItem;
        onChange(newItems);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{label}</label>
                <button onClick={handleAdd} className="text-xs text-med-blue dark:text-blue-300 font-bold hover:underline flex items-center gap-1">
                    <Plus size={12} /> Add Item
                </button>
            </div>
            <div className="space-y-4">
                {items.map((item: any, idx: number) => (
                    <div key={item.id || idx} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 relative group">
                        <button onClick={() => handleRemove(idx)} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={14} />
                        </button>
                        {itemRenderer(item, (val: any) => handleItemChange(idx, val))}
                    </div>
                ))}
            </div>
        </div>
    );
};

const HostSplitLayout = ({ children, preview, onSave, onPublish, isDirty, isPublishing }: any) => {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 overflow-hidden">
            <div className="flex items-center justify-between px-8 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
                <h3 className="font-serif text-2xl text-med-blue dark:text-white">Experience Builder</h3>
                <div className="flex gap-3">
                    <Button variant="ghost" size="sm" onClick={onSave} disabled={!isDirty}>
                        Save Draft
                    </Button>
                    <Button variant="primary" size="sm" onClick={onPublish} isLoading={isPublishing} disabled={!isDirty}>
                        Publish Live
                    </Button>
                </div>
            </div>
            <div className="flex-1 flex overflow-hidden">
                <div className="w-1/2 border-r border-gray-100 dark:border-gray-800 p-8 overflow-y-auto">
                    {children}
                </div>
                <div className="w-1/2 bg-gray-50 dark:bg-black/20 flex items-center justify-center p-8 relative">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                        <Smartphone size={300} strokeWidth={0.5} />
                    </div>
                    <div className="relative z-10 w-[300px] h-[600px] bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border-4 border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col">
                        {preview}
                    </div>
                </div>
            </div>
        </div>
    );
};

const HostAssistantModal = ({ onClose, context }: { onClose: () => void, context: string }) => {
    const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
        { role: 'model', text: "Hello! I am your co-pilot. I can help you draft announcements, suggest itinerary ideas, or analyze your guest list." }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsLoading(true);

        try {
            const history = messages.map(m => ({ role: m.role, text: m.text }));
            const response = await askHostAssistant(userMsg, context, history);
            setMessages(prev => [...prev, { role: 'model', text: response.text }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'model', text: "I encountered an error processing your request." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-gray-900 w-full max-w-lg h-[600px] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-med-blue text-white rounded-xl shadow-md">
                            <Sparkles size={18} />
                        </div>
                        <div>
                            <h3 className="font-bold text-med-blue dark:text-white">Host Assistant</h3>
                            <p className="text-[10px] uppercase tracking-widest text-gray-500">Powered by Gemini</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-950" ref={scrollRef}>
                    {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-med-blue text-white rounded-br-none' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-bl-none border border-gray-100 dark:border-gray-700'}`}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2 text-gray-500 text-xs">
                                <Loader2 size={12} className="animate-spin" /> Thinking...
                            </div>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex gap-2">
                    <input 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask for suggestions..." 
                        className="flex-1 p-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 transition-all dark:text-white"
                        autoFocus
                    />
                    <button type="submit" disabled={!input.trim() || isLoading} className="p-3 bg-med-blue text-white rounded-xl hover:bg-med-blue/90 transition-colors disabled:opacity-50">
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- APP IMPLEMENTATIONS ---

const DashboardApp = ({ allGuests, onLaunch, config }: any) => {
    const stats = useMemo(() => {
        const total = allGuests.reduce((acc: number, g: any) => acc + (g.guestsCount || 1), 0);
        const confirmed = allGuests.filter((g: any) => g.status === 'Confirmed').reduce((acc: number, g: any) => acc + (g.guestsCount || 1), 0);
        return { total, confirmed };
    }, [allGuests]);

    // Host Journey Steps
    const steps = [
        { id: 'setup', label: 'Identity', desc: 'Configure app name & visuals.', app: 'build', sub: 'identity', isComplete: config.appName !== "Voyageurs" },
        { id: 'content', label: 'Itinerary', desc: 'Build the agenda & activities.', app: 'build', sub: 'agenda', isComplete: config.content.agenda.length > 0 },
        { id: 'guests', label: 'Guest List', desc: 'Import or add your guests.', app: 'guests', isComplete: allGuests.length > 3 }, 
        { id: 'launch', label: 'Broadcast', desc: 'Send invites & welcome.', app: 'communications', isComplete: false },
    ];

    const activeStep = steps.find(s => !s.isComplete) || steps[steps.length - 1];

    return (
        <div className="p-8 h-full overflow-y-auto scrollbar-hide text-med-blue dark:text-white">
            <h2 className="text-3xl font-serif mb-6">Event Dashboard</h2>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-5 transition-all">
                    <div className="p-4 bg-blue-500/20 text-blue-500 rounded-2xl">
                        <Users size={28} />
                    </div>
                    <div>
                        <p className="text-4xl font-serif font-bold mb-1">{stats.total}</p>
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Total Guests</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-5 transition-all">
                    <div className="p-4 bg-med-olive/20 text-med-olive rounded-2xl">
                        <Check size={28} />
                    </div>
                    <div>
                        <p className="text-4xl font-serif font-bold mb-1">{stats.confirmed}</p>
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Confirmed</span>
                    </div>
                </div>
            </div>

            {/* Journey Stepper */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm mb-8">
                <h3 className="font-serif text-xl mb-6 flex items-center gap-2">
                    <MapPin size={20} className="text-med-terracotta" /> Planning Journey
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {steps.map((step, idx) => (
                        <button 
                            key={step.id} 
                            onClick={() => onLaunch(step.app, step.sub)}
                            className={`p-4 rounded-2xl border transition-all text-left group ${
                                step.isComplete 
                                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                                : activeStep.id === step.id 
                                    ? 'bg-med-blue text-white border-med-blue shadow-lg' 
                                    : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-med-blue/30'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider">{idx + 1}. {step.label}</span>
                                {step.isComplete && <Check size={14} className="text-green-600 dark:text-green-400" />}
                            </div>
                            <p className={`text-[10px] leading-relaxed ${activeStep.id === step.id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                                {step.desc}
                            </p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Guest List', icon: Users, app: 'guests', color: 'text-pink-500 bg-pink-50 dark:bg-pink-900/20' },
                    { label: 'Broadcast', icon: Radio, app: 'communications', color: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-900/20' },
                    { label: 'Global ID', icon: Fingerprint, app: 'build', ctx: 'identity', color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
                    { label: 'System', icon: Settings, app: 'setup', color: 'text-gray-500 bg-gray-50 dark:bg-gray-800' }
                ].map(action => (
                    <button 
                        key={action.label}
                        onClick={() => onLaunch(action.app as AdminApp, action.ctx)}
                        className={`p-4 rounded-2xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all flex flex-col items-center gap-3 group ${action.color.split(' ')[1]}`}
                    >
                        <action.icon size={24} className={`${action.color.split(' ')[0]} group-hover:scale-110 transition-transform`} />
                        <span className="text-xs font-bold uppercase tracking-wider">{action.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const GuestsApp = ({ allGuests, onAdd, onBulkAdd, onDelete, onUpdateGuest }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<GuestFilter>('All');
    const [isAddMode, setIsAddMode] = useState(false);
    const [newGuestEmail, setNewGuestEmail] = useState('');
    const [newGuestName, setNewGuestName] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addNotification } = useNotification();

    const filteredGuests = useMemo(() => {
        return allGuests.filter((g: any) => {
            const matchesSearch = g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  g.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFilter = filter === 'All' || g.status === filter;
            return matchesSearch && matchesFilter;
        });
    }, [allGuests, searchTerm, filter]);

    const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        const reader = new FileReader();
        reader.onload = (event) => {
            const csv = event.target?.result as string;
            const lines = csv.split('\n');
            const newGuests: Partial<Guest>[] = [];
            
            lines.forEach(line => {
                const [name, email] = line.split(',').map(s => s.trim());
                if (name && email && email.includes('@')) {
                    newGuests.push({ name, email, status: 'Pending', guestsCount: 1 });
                }
            });

            onBulkAdd(newGuests);
            setIsImporting(false);
            addNotification(`Imported ${newGuests.length} guests successfully.`, 'success');
        };
        reader.readAsText(file);
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newGuestEmail && newGuestName) {
            onAdd({ email: newGuestEmail, name: newGuestName, status: 'Pending', guestsCount: 1 });
            setNewGuestEmail('');
            setNewGuestName('');
            setIsAddMode(false);
            addNotification('Guest added successfully', 'success');
        }
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-serif">Guest List</h2>
                    <div className="flex gap-2">
                        <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleCSVUpload} />
                        <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} isLoading={isImporting} icon={Upload}>Import CSV</Button>
                        <Button variant="primary" size="sm" onClick={() => setIsAddMode(true)} icon={Plus}>Add Guest</Button>
                    </div>
                </div>
                
                <div className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search guests..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-med-blue/20 outline-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        {(['All', 'Confirmed', 'Pending', 'Declined'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${filter === f ? 'bg-med-blue text-white border-med-blue' : 'bg-transparent border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-400'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                {isAddMode && (
                    <form onSubmit={handleAddSubmit} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 animate-in slide-in-from-top-2">
                        <h4 className="text-xs font-bold uppercase text-gray-400 mb-3">New Guest</h4>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <input autoFocus type="text" placeholder="Full Name" value={newGuestName} onChange={e => setNewGuestName(e.target.value)} className="p-2 bg-white dark:bg-gray-900 rounded-lg text-sm border border-gray-200 dark:border-gray-700" />
                            <input type="email" placeholder="Email Address" value={newGuestEmail} onChange={e => setNewGuestEmail(e.target.value)} className="p-2 bg-white dark:bg-gray-900 rounded-lg text-sm border border-gray-200 dark:border-gray-700" />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddMode(false)}>Cancel</Button>
                            <Button type="submit" variant="primary" size="sm">Save Guest</Button>
                        </div>
                    </form>
                )}

                <div className="space-y-3">
                    {filteredGuests.map((guest: any) => (
                        <div key={guest.id} className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl hover:shadow-md transition-all group">
                            <div className="flex items-center gap-4">
                                <div className={`w-2 h-2 rounded-full ${guest.status === 'Confirmed' ? 'bg-green-500' : guest.status === 'Declined' ? 'bg-red-500' : 'bg-amber-500'}`} />
                                <div>
                                    <p className="font-bold text-sm text-gray-900 dark:text-white">{guest.name}</p>
                                    <p className="text-xs text-gray-500">{guest.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${guest.status === 'Confirmed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}`}>
                                    {guest.status}
                                </span>
                                <button onClick={() => onDelete(guest.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const CommsApp = () => {
    const { scheduleBroadcast } = useChat();
    const { addNotification } = useNotification();
    const [message, setMessage] = useState('');
    const [audience, setAudience] = useState('All');
    const [channels, setChannels] = useState(['app']);
    const [isSending, setIsSending] = useState(false);

    const handleSend = () => {
        if (!message.trim()) return;
        setIsSending(true);
        setTimeout(() => {
            scheduleBroadcast(message, audience, channels);
            setIsSending(false);
            setMessage('');
            addNotification(`Broadcast sent to ${audience} guests.`, 'success');
        }, 1000);
    };

    const toggleChannel = (c: string) => {
        setChannels(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 p-8">
            <h3 className="font-serif text-2xl text-med-blue dark:text-white mb-6">Broadcast Center</h3>
            
            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Audience</label>
                    <div className="flex flex-wrap gap-2">
                        {['All', 'Confirmed', 'Pending'].map(opt => (
                            <button 
                                key={opt}
                                onClick={() => setAudience(opt)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${audience === opt ? 'bg-med-blue text-white border-med-blue' : 'bg-gray-50 dark:bg-gray-800 text-gray-500 border-transparent hover:border-gray-300'}`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Message</label>
                    <textarea 
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        placeholder="Type your announcement here..."
                        className="w-full h-40 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl outline-none focus:ring-2 focus:ring-med-blue/20 resize-none text-sm dark:text-white"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Channels</label>
                    <div className="flex gap-3">
                        <button onClick={() => toggleChannel('app')} className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all flex-1 justify-center ${channels.includes('app') ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 text-blue-600 dark:text-blue-300' : 'bg-gray-50 dark:bg-gray-800 border-transparent text-gray-400'}`}>
                            <Bell size={16} /> In-App
                        </button>
                        <button onClick={() => toggleChannel('email')} className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all flex-1 justify-center ${channels.includes('email') ? 'bg-orange-50 dark:bg-orange-900/30 border-orange-200 text-orange-600 dark:text-orange-300' : 'bg-gray-50 dark:bg-gray-800 border-transparent text-gray-400'}`}>
                            <Mail size={16} /> Email
                        </button>
                    </div>
                </div>

                <div className="pt-4">
                    <Button fullWidth size="lg" variant="action" onClick={handleSend} isLoading={isSending} disabled={!message}>
                        Send Broadcast
                    </Button>
                </div>
            </div>
        </div>
    );
};

const BuilderApp = ({ subTab, setSubTab, page, setPage, config, updateContent, updateConfig }: any) => {
    const { addNotification } = useNotification();
    const [draftConfig, setDraftConfig] = useState<AppConfig | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);

    useEffect(() => {
        if (config) {
            setDraftConfig(JSON.parse(JSON.stringify(config)));
        }
    }, [config]);

    const handleFieldChange = (section: keyof AppConfig, key: string, value: any) => {
        if (!draftConfig) return;
        setDraftConfig(prev => {
            if (!prev) return null;
            return {
                ...prev,
                [section]: typeof prev[section] === 'object' && !Array.isArray(prev[section]) 
                    ? { ...prev[section], [key]: value }
                    : value
            }
        });
        setIsDirty(true);
    };

    const handleDeepUpdate = (path: string[], value: any) => {
        if (!draftConfig) return;
        setDraftConfig(prev => {
            if (!prev) return null;
            const newConfig = { ...prev };
            let current: any = newConfig;
            for (let i = 0; i < path.length - 1; i++) {
                current = current[path[i]];
            }
            current[path[path.length - 1]] = value;
            return newConfig;
        });
        setIsDirty(true);
    };

    const handlePublish = async () => {
        if (!draftConfig) return;
        setIsPublishing(true);
        try {
            await updateConfig({
                appName: draftConfig.appName,
                destination: draftConfig.destination,
                occasion: draftConfig.occasion,
                heroImage: draftConfig.heroImage,
                welcomeMessage: draftConfig.welcomeMessage
            });
            await updateContent('landing', draftConfig.content.landing);
            await updateContent('agenda', draftConfig.content.agenda);
            
            setIsDirty(false);
            addNotification("Changes published live.", "success");
        } catch (e) {
            console.error(e);
            addNotification("Failed to publish.", "error");
        } finally {
            setIsPublishing(false);
        }
    };

    if (!draftConfig) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;

    const renderEditor = () => {
        switch(page) {
            case 'identity':
                return (
                    <div className="space-y-6">
                        <FieldEditor label="Event Name" value={draftConfig.appName} onChange={(v: string) => handleFieldChange('appName' as any, '', v)} />
                        <FieldEditor label="Destination" value={draftConfig.destination} onChange={(v: string) => handleFieldChange('destination' as any, '', v)} />
                        <FieldEditor label="Occasion" value={draftConfig.occasion} onChange={(v: string) => handleFieldChange('occasion' as any, '', v)} />
                        <FieldEditor label="Welcome Message" value={draftConfig.welcomeMessage} onChange={(v: string) => handleFieldChange('welcomeMessage' as any, '', v)} />
                        <ImageFieldEditor label="Hero Image" value={draftConfig.heroImage} onChange={(v: string) => handleFieldChange('heroImage' as any, '', v)} />
                    </div>
                );
            case 'landing':
                return (
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Landing Page Content</h3>
                        <FieldEditor label="Title" value={draftConfig.content.landing.title} onChange={(v: string) => handleDeepUpdate(['content', 'landing', 'title'], v)} />
                        <FieldEditor label="Subtitle" value={draftConfig.content.landing.subtitle} onChange={(v: string) => handleDeepUpdate(['content', 'landing', 'subtitle'], v)} />
                        <FieldEditor label="Quote" type="textarea" value={draftConfig.content.landing.quote} onChange={(v: string) => handleDeepUpdate(['content', 'landing', 'quote'], v)} />
                    </div>
                );
            case 'agenda':
                return (
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Itinerary Events</h3>
                        <ArrayEditor 
                            label="Events" 
                            items={draftConfig.content.agenda} 
                            onChange={(items: any[]) => handleDeepUpdate(['content', 'agenda'], items)}
                            itemTemplate={{ id: '', title: 'New Event', day: 'Friday', time: '12:00', location: '', description: '', isOfficial: true, iconName: 'Star' }}
                            itemRenderer={(item: any, onChange: (val: any) => void) => (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <FieldEditor label="Title" value={item.title} onChange={(v: string) => onChange({...item, title: v})} />
                                        <FieldEditor label="Location" value={item.location} onChange={(v: string) => onChange({...item, location: v})} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <FieldEditor label="Day" value={item.day} onChange={(v: string) => onChange({...item, day: v})} />
                                        <FieldEditor label="Time" value={item.time} onChange={(v: string) => onChange({...item, time: v})} />
                                    </div>
                                    <FieldEditor label="Description" type="textarea" value={item.description} onChange={(v: string) => onChange({...item, description: v})} />
                                </div>
                            )}
                        />
                    </div>
                );
            default: return <div>Select a section to edit.</div>;
        }
    };

    return (
        <HostSplitLayout 
            preview={
                <div className="p-8 text-center text-gray-400">
                    <Smartphone size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Live Preview Active</p>
                </div>
            } 
            onSave={() => setIsDirty(false)}
            onPublish={handlePublish}
            isDirty={isDirty}
            isPublishing={isPublishing}
        >
            <div className="mb-8 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {[
                    { id: 'identity', label: 'Identity', icon: Fingerprint },
                    { id: 'landing', label: 'Landing', icon: Layout },
                    { id: 'agenda', label: 'Agenda', icon: Calendar },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setPage(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all whitespace-nowrap ${
                            page === tab.id 
                            ? 'bg-med-blue text-white border-med-blue shadow-md' 
                            : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                        }`}
                    >
                        <tab.icon size={14} />
                        <span className="text-xs font-bold uppercase tracking-wide">{tab.label}</span>
                    </button>
                ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {renderEditor()}
            </div>
        </HostSplitLayout>
    );
};

const SetupApp = ({ config, toggleModule, toggleAI }: any) => {
    return (
        <div className="p-8 h-full overflow-y-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
            <h3 className="font-serif text-3xl mb-8">System Configuration</h3>
            
            <div className="space-y-8">
                <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-2">Intelligence</h4>
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <p className="font-bold">Céleste AI Concierge</p>
                                <p className="text-xs text-gray-500">Allow AI to answer guest questions.</p>
                            </div>
                        </div>
                        <button 
                            onClick={toggleAI}
                            className={`w-12 h-7 rounded-full relative transition-colors ${config.enableAI ? 'bg-med-blue' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${config.enableAI ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-2">App Modules</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {config.modules.map((mod: any) => (
                            <div key={mod.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                                <span className="font-medium text-sm">{mod.label}</span>
                                <button 
                                    onClick={() => toggleModule(mod.id)}
                                    className={`w-10 h-6 rounded-full relative transition-colors ${mod.isEnabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${mod.isEnabled ? 'translate-x-5' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const HostAdmin: React.FC<HostAdminProps> = ({ onSwitchToGuest, isOpen, onClose }) => {
  const { allGuests, addGuest, deleteGuest, bulkAddGuests, updateAnyGuest } = useUser();
  const { isHost, loginHost, logoutHost, isLoading: isAuthLoading, error: authError } = useAuth();
  const { config, updateConfig, toggleModule, toggleAI, updateContent } = useAppConfig();
  const { theme, toggleTheme } = useTheme();
  const [activeApp, setActiveApp] = useState<AdminApp>('dashboard');
  const [password, setPassword] = useState('');
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [builderPage, setBuilderPage] = useState('identity'); // Tracks sub-page for builder

  const isVisible = typeof isOpen !== 'undefined' ? isOpen : true;

  // On mount check tour
  useEffect(() => {
    if (isHost && !localStorage.getItem('host_tour_seen')) {
        setTimeout(() => setIsTourOpen(true), 1000);
    }
  }, [isHost]);

  const handleLaunchApp = (app: AdminApp, context?: any) => {
      setActiveApp(app);
      if (app === 'build' && context) {
          if (['identity', 'landing', 'agenda'].includes(context)) {
              setBuilderPage(context);
          }
      }
  };

  const handleSignOut = async () => {
      await logoutHost();
      if (onClose) onClose();
  };

  const renderActiveApp = () => {
      switch (activeApp) {
          case 'dashboard':
              return <DashboardApp config={config} allGuests={allGuests} onLaunch={handleLaunchApp} />;
          case 'guests':
              return <GuestsApp allGuests={allGuests} onAdd={addGuest} onBulkAdd={bulkAddGuests} onDelete={deleteGuest} onUpdateGuest={updateAnyGuest} />;
          case 'communications':
              return <CommsApp />;
          case 'build':
              return <BuilderApp subTab={'experience'} setSubTab={() => {}} page={builderPage} setPage={setBuilderPage} config={config} updateContent={updateContent} updateConfig={updateConfig} />;
          case 'setup':
              return <SetupApp config={config} updateConfig={updateConfig} toggleModule={toggleModule} toggleAI={toggleAI} />;
          default:
              return <div className="p-10 text-center text-white">Select an app from the dock.</div>;
      }
  };

  if (!isVisible) return null;

  // Login Screen
  if (!isHost) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950 z-[500] animate-in fade-in duration-500">
            <div className="w-full max-w-sm p-8 bg-gray-900 border border-gray-800 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-20 h-20 bg-gray-800 text-med-terracotta rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-gray-700">
                    <Lock size={32} />
                </div>
                <h2 className="text-3xl font-serif text-white mb-2">Host Access</h2>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-8">Secure Environment</p>
                <form onSubmit={(e) => { e.preventDefault(); loginHost(password); }} className="space-y-4">
                    <input 
                        type="password" 
                        autoFocus
                        placeholder="Enter Passkey" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        className="w-full bg-black/20 border border-gray-700 text-white rounded-xl py-4 px-6 outline-none focus:border-med-terracotta transition-all text-center text-lg font-bold tracking-widest placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-600"
                    />
                    {authError && <p className="text-red-500 text-xs font-bold">{authError}</p>}
                    <Button type="submit" fullWidth variant="action" isLoading={isAuthLoading}>Authenticate</Button>
                </form>
                <button onClick={onClose} className="mt-6 text-gray-500 hover:text-white text-xs underline">Return to Guest View</button>
            </div>
        </div>
      );
  }

  return (
    <div className="absolute inset-0 bg-slate-950 font-sans overflow-hidden select-none">
        
        {/* Layer 0: Wallpaper Background */}
        <div className="fixed inset-0 z-0 pointer-events-none">
            <div 
                className="absolute inset-0 bg-cover bg-center transition-all duration-[1.2s] ease-out opacity-60 scale-105"
                style={{ 
                    backgroundImage: "url('https://images.unsplash.com/photo-1512403913063-e380f68288ce?q=80&w=1920&auto=format&fit=crop')", 
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-med-blue/60 via-slate-900/80 to-black/90" />
        </div>

        {/* Layer 1: Top Bar */}
        <div id="host-top-bar" className="absolute top-0 left-0 right-0 h-16 md:h-20 flex items-center justify-between px-6 z-50">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-med-terracotta backdrop-blur-md">
                    <LayoutDashboard size={20} />
                </div>
                <div>
                    <h1 className="text-white font-serif text-xl leading-none">Voyageurs Admin</h1>
                    <p className="text-[10px] text-gray-300 uppercase tracking-widest mt-1">Host Console</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <button 
                    id="host-exit-btn" 
                    onClick={onClose} 
                    className="flex items-center justify-center p-2 md:px-4 md:py-2 rounded-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 backdrop-blur-md transition-all group"
                    title="Return to Guest View"
                >
                    <Eye size={16} className="md:mr-2" />
                    <span className="hidden md:inline text-[10px] font-bold uppercase tracking-widest">Guest Hub</span>
                </button>

                <div className="h-6 w-px bg-white/10 mx-1" />

                <button onClick={() => setIsAssistantOpen(!isAssistantOpen)} className={`p-3 rounded-full transition-all backdrop-blur-md ${isAssistantOpen ? 'bg-med-blue text-white' : 'bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 text-med-terracotta'}`}>
                    <Sparkles size={18} />
                </button>
                <button onClick={toggleTheme} className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-full text-white transition-all backdrop-blur-md">
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                
                <div className="h-6 w-px bg-white/10 mx-1" />

                <button onClick={handleSignOut} className="p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-full text-red-400 hover:text-red-200 transition-all backdrop-blur-md" title="Sign Out">
                    <LogOut size={18} />
                </button>
                
                {isAssistantOpen && (
                    <HostAssistantModal onClose={() => setIsAssistantOpen(false)} context={`Event: ${config.appName}`} />
                )}
            </div>
        </div>

        {/* Layer 2: Main Active App Container */}
        <div className="absolute inset-0 z-10 pt-20 pb-32 px-4 md:px-8 pointer-events-none flex items-center justify-center">
             <AnimatePresence mode='wait'>
                <motion.div 
                    key={activeApp}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full max-w-[1600px] h-full bg-white/95 dark:bg-gray-950/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 dark:border-gray-800 overflow-hidden pointer-events-auto"
                >
                    {renderActiveApp()}
                </motion.div>
             </AnimatePresence>
        </div>

        {/* Layer 3: Dock */}
        <div className="absolute bottom-0 left-0 right-0 z-50">
            <HostDock 
                activeApp={activeApp}
                onLaunchApp={handleLaunchApp}
                onClose={onClose}
                onLogout={handleSignOut}
            />
        </div>

        <WelcomeTour 
            isOpen={isTourOpen} 
            onClose={() => { 
                setIsTourOpen(false); 
                localStorage.setItem('host_tour_seen', 'true'); 
            }} 
            type="host" 
        />
    </div>
  );
};