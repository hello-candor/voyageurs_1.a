
import React, { useState, useMemo, useEffect, Suspense, useCallback, useRef } from 'react';
import { useUser, Guest } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext'; 
import { useAppConfig, AppContent, AppConfig } from '../context/AppConfigContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { uploadImage } from '../services/storageService';
import { askHostAssistant } from '../services/geminiService';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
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
    Heart, Landmark, MessageCircle, ZoomIn, ZoomOut, Maximize
} from 'lucide-react';
import { Button } from './Button';
import { HostDock, AdminApp } from './HostDock';
import { WebOSCard } from './WebOSCard';
import { EmptyState } from './EmptyState';
import { SegmentedControl } from './SegmentedControl';
import { SlidingPaneLayout } from './SlidingPaneLayout';
import { WelcomeTour } from './WelcomeTour';

interface HostAdminProps {
  onSwitchToGuest?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

interface WindowInstance {
    id: string;
    app: AdminApp;
    title: string;
    key: number;
    props?: any;
}

interface CardStack {
    id: string;
    cards: WindowInstance[];
}

interface WebOSState {
    stacks: CardStack[];
    activeStackId: string | null;
}

type GuestFilter = 'All' | 'Confirmed' | 'Pending' | 'Declined';
type ViewMode = 'grid' | 'table';

const PREVIEW_ICON_MAP: Record<string, any> = {
    Calendar, GlassWater, Sun, Star, Clock, MapPin, Wine, Heart, Users, MessageCircle,
    Landmark, Mountain, Sparkles, Zap, Scroll, GraduationCap, Palette, Gem, 
    Waves, ThermometerSun, Utensils, Moon, Umbrella, ShoppingBag, Music, Shield
};

function getAppTitle(app: AdminApp): string {
    switch(app) {
        case 'dashboard': return 'Command Center';
        case 'guests': return 'Guest List';
        case 'communications': return 'Broadcast';
        case 'build': return 'Experience Builder';
        case 'setup': return 'System Config';
        default: return 'App';
    }
}

const FieldEditor = ({ label, value, onChange, type = "text", className = "" }: any) => (
    <div className={`space-y-1.5 ${className}`}>
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">{label}</label>
        {type === 'textarea' ? (
            <textarea 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all min-h-[80px] text-gray-900 dark:text-white placeholder-gray-400 text-sm"
            />
        ) : type === 'number' ? (
            <input 
                type="number" 
                value={value || 0} 
                onChange={e => onChange(parseFloat(e.target.value))} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all text-gray-900 dark:text-white placeholder-gray-400 text-sm"
            />
        ) : (
            <input 
                type="text" 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-med-blue/20 focus:border-med-blue transition-all text-gray-900 dark:text-white placeholder-gray-400 text-sm"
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

const ArrayEditor = ({ label, items, onChange, itemRenderer, itemTemplate }: { label: string, items: any[], onChange: (val: any[]) => void, itemRenderer: (item: any, onChange: (val: any) => void) => React.ReactNode, itemTemplate: any }) => {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    const handleItemChange = (index: number, newValue: any) => {
        const newItems = [...items];
        newItems[index] = newValue;
        onChange(newItems);
    };

    const handleDelete = (index: number) => {
        const newItems = items.filter((_, i) => i !== index);
        onChange(newItems);
        if (expandedIndex === index) setExpandedIndex(null);
    };

    const handleAdd = () => {
        onChange([...items, { ...itemTemplate, id: `new-${Date.now()}` }]);
        setExpandedIndex(items.length); // Open the new item
    };

    // Helper to extract a display title for collapsed state
    const getItemTitle = (item: any) => {
        return item.title || item.name || item.label || item.id || "Untitled Item";
    };

    return (
        <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">{label} ({items.length})</label>
                <button onClick={handleAdd} className="text-[10px] font-bold uppercase tracking-wider text-med-blue hover:text-med-terracotta flex items-center gap-1">
                    <Plus size={12} /> Add
                </button>
            </div>
            
            <div className="space-y-2">
                {items.map((item, idx) => {
                    const isExpanded = expandedIndex === idx;
                    return (
                        <div key={idx} className={`bg-white dark:bg-gray-900 rounded-xl border transition-all duration-300 overflow-hidden ${isExpanded ? 'border-med-blue/30 ring-1 ring-med-blue/10 shadow-lg' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                            
                            {/* Header / Summary */}
                            <div 
                                className="flex items-center justify-between p-3 cursor-pointer bg-gray-50/50 dark:bg-gray-800/30 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors"
                                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-1 rounded-md transition-transform duration-300 ${isExpanded ? 'rotate-90 text-med-blue' : 'text-gray-400'}`}>
                                        <ChevronRight size={14} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{getItemTitle(item)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleDelete(idx); }}
                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>

                            {/* Expanded Content */}
                            {isExpanded && (
                                <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50 animate-in slide-in-from-top-2 duration-200">
                                    {itemRenderer(item, (val) => handleItemChange(idx, val))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            {items.length === 0 && (
                <div className="text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                    <p className="text-xs text-gray-400 mb-2">List is empty</p>
                    <Button size="sm" variant="secondary" onClick={handleAdd}>Add Item</Button>
                </div>
            )}
        </div>
    );
};

const HeroPreview = ({ config }: { config: any }) => (
    <div className="relative w-full h-full min-h-[500px] overflow-hidden bg-med-blue group">
      <div 
          className="absolute inset-0 bg-cover bg-center z-0 scale-105"
          style={{ backgroundImage: `url('${config.heroImage}')`, backgroundPosition: 'center 40%' }}
      />
      <div className="absolute inset-0 bg-med-blue/30 mix-blend-multiply z-10"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-med-blue via-transparent to-transparent z-10"></div>

      <div className="relative z-20 h-full flex flex-col justify-end pb-24 px-6 w-full">
        <div className="flex items-center gap-3 text-med-terracotta mb-4 font-bold uppercase tracking-[0.3em] text-[8px] opacity-90">
            <span className="w-6 h-[2px] bg-med-terracotta shadow-lg"></span>
            <span className="drop-shadow-lg text-white">Une Invitation</span>
        </div>
        
        <h1 className="flex flex-col gap-1 mb-6 drop-shadow-2xl">
            <span className="font-serif text-4xl text-white leading-[0.85] tracking-tight">
                {config.welcomeMessage.split(' ').slice(0, 2).join(' ')}
            </span>
            <span className="font-serif italic text-3xl text-med-terracotta font-light leading-[0.9] ml-1">
                {config.welcomeMessage.split(' ').slice(2).join(' ')}
            </span>
        </h1>

        <div className="flex flex-col gap-4 items-start">
            <div className="flex items-center gap-3 px-4 py-2.5 border border-white/10 rounded-full bg-white/10 backdrop-blur-xl text-white/90 shadow-2xl">
                <div className="flex flex-col items-start border-r border-white/20 pr-3">
                    <div className="flex items-center gap-1.5 mb-0.5">
                        <Sparkles size={8} className="text-med-terracotta" />
                        <span className="text-[7px] font-bold uppercase tracking-widest text-med-terracotta/90">Occasion</span>
                    </div>
                    <span className="text-[10px] font-serif italic whitespace-nowrap">{config.appName}</span>
                </div>
                <div className="flex flex-col items-start">
                    <div className="flex items-center gap-1.5 mb-0.5">
                        <MapPin size={8} className="text-med-terracotta" />
                        <span className="text-[7px] font-bold uppercase tracking-widest text-med-terracotta/90">Loc</span>
                    </div>
                    <span className="text-[10px] font-serif italic whitespace-nowrap">{config.destination}</span>
                </div>
            </div>
        </div>
      </div>
    </div>
);

const LandingPreview = ({ config }: { config: any }) => {
    const content = config.content.landing;
    const sections = content.infoSections;
    
    return (
        <div className="w-full h-full bg-med-sand dark:bg-slate-900 overflow-y-auto relative">
            <div className="p-6 pb-24">
                <div className="mb-8">
                    <span className="text-med-terracotta font-bold uppercase tracking-[0.2em] text-[8px] block mb-2">{content.subtitle}</span>
                    <h2 className="font-serif text-3xl text-med-blue dark:text-white leading-none mb-4">
                        {config.destination}:<br/><span className="italic text-med-terracotta">{content.title}</span>
                    </h2>
                    <div className="relative pl-4 border-l-2 border-med-terracotta/30 py-1 mb-6">
                        <p className="font-serif text-xs text-med-blue dark:text-blue-100 leading-relaxed italic">
                            "{content.quote}"
                        </p>
                    </div>
                </div>

                {/* Info Sections Preview */}
                <div className="space-y-8">
                    {sections.map((section: any, idx: number) => (
                        <div key={idx} className="space-y-4">
                            <h3 className="font-serif text-lg text-med-blue dark:text-white">{section.title}</h3>
                            <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">{section.description}</p>
                            
                            {/* Items Carousel Preview */}
                            <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                                {section.items?.map((item: any, i: number) => {
                                    const Icon = PREVIEW_ICON_MAP[item.iconName] || Sparkles;
                                    return (
                                        <div key={i} className="min-w-[140px] bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
                                            <div className="h-20 relative overflow-hidden">
                                                <img src={item.image} className="w-full h-full object-cover" />
                                                <div className="absolute top-2 left-2 bg-white/90 p-1 rounded-lg text-med-blue">
                                                    <Icon size={10} />
                                                </div>
                                            </div>
                                            <div className="p-3">
                                                <div className="text-[10px] font-bold text-med-blue dark:text-white mb-1 truncate">{item.title}</div>
                                                <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{item.desc}</p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const CelebrationPreview = ({ config }: { config: any }) => {
    const content = config.content.celebration;
    
    return (
        <div className="w-full h-full bg-white dark:bg-slate-900 overflow-y-auto">
            <div className="p-6 pb-24">
                <span className="text-med-terracotta font-bold uppercase tracking-[0.2em] text-[8px] block mb-2">{content.subtitle}</span>
                <h2 className="font-serif text-3xl text-med-blue dark:text-white mb-6 leading-none">
                    {content.title}
                </h2>
                
                <div className="space-y-4">
                    {content.tabs.map((tab: any, idx: number) => (
                        <div key={idx} className="bg-med-sand dark:bg-gray-800 p-5 rounded-[1.5rem] border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                            <div className="relative z-10 space-y-3">
                                <div className="flex gap-3 items-start">
                                    <Quote className="text-med-terracotta rotate-180 shrink-0 w-6 h-6" />
                                    <div>
                                        <h3 className="font-serif text-xl text-med-blue dark:text-white mb-1">{tab.title}</h3>
                                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed font-serif text-xs italic">
                                            "{tab.quote}"
                                        </p>
                                    </div>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                                    <img src={tab.image} className="w-full h-28 rounded-xl object-cover mb-3 shadow-sm" />
                                    <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-4">
                                        {tab.text}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// --- UPDATED PREVIEW COMPONENT ---
const GalleryPreview = ({ config }: { config: any }) => {
    const content = config.content.gallery;
    const [activeTab, setActiveTab] = useState(content.collections[0]?.id);

    // Effect to ensure a valid active tab is set, especially if collections update
    useEffect(() => {
        if ((!activeTab && content.collections.length > 0) || (activeTab && !content.collections.find((c: any) => c.id === activeTab))) {
            setActiveTab(content.collections[0]?.id);
        }
    }, [content.collections, activeTab]);
    
    // Fallback if collection not found
    const activeCol = content.collections.find((c: any) => c.id === activeTab) || content.collections[0];

    return (
        <div className="w-full h-full bg-med-sand dark:bg-slate-900 overflow-y-auto">
            <div className="p-6 pb-24">
                <span className="text-med-terracotta font-bold uppercase tracking-[0.2em] text-[8px] block mb-2">{content.subtitle}</span>
                <h2 className="font-serif text-3xl text-med-blue dark:text-white mb-4 leading-none">
                    {content.title}
                </h2>
                <div className="relative pl-3 border-l-2 border-med-terracotta/30 py-1 mb-6">
                    <p className="font-serif text-sm text-med-blue dark:text-blue-100 leading-relaxed italic">
                        "{content.quote}"
                    </p>
                </div>

                {/* Tab Navigation for Collections */}
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-2 snap-x">
                     {content.collections.map((col: any) => {
                         const isActive = activeTab === col.id;
                         return (
                             <button 
                                key={col.id}
                                onClick={() => setActiveTab(col.id)}
                                className={`px-3 py-1.5 rounded-full text-[8px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border snap-center ${isActive ? 'bg-med-blue text-white border-med-blue shadow-md' : 'bg-white dark:bg-gray-800 text-gray-500 border-gray-200 dark:border-gray-700 hover:border-med-blue/30'}`}
                             >
                                 {col.title}
                             </button>
                         )
                     })}
                </div>

                {activeCol && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300" key={activeCol.id}>
                        <div className="bg-white/50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                            <h3 className="text-base font-serif text-med-blue dark:text-white mb-1 flex items-center gap-2">
                                {activeCol.title}
                                <span className="text-[8px] font-sans font-bold uppercase tracking-widest text-gray-400 border border-gray-200 dark:border-gray-700 px-2 py-0.5 rounded-full">{activeCol.subtitle}</span>
                            </h3>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed">{activeCol.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                            {activeCol.images.map((img: any, i: number) => (
                                <div key={i} className={`relative rounded-xl overflow-hidden shadow-sm aspect-square group bg-gray-200`}>
                                    <img src={img.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                                        <p className="text-white text-[8px] font-bold truncate">{img.caption}</p>
                                    </div>
                                </div>
                            ))}
                            {activeCol.images.length === 0 && (
                                <div className="col-span-2 py-8 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-gray-400 text-[10px] flex flex-col items-center justify-center gap-2">
                                    <ImageIcon size={20} className="opacity-30" />
                                    No images in this collection yet.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const AgendaPreview = ({ items }: { items: any[] }) => (
    <div className="w-full h-full bg-white dark:bg-slate-900 overflow-y-auto p-4 pb-32">
        <h3 className="font-serif text-xl text-med-blue dark:text-white mb-6 px-2">Itinerary</h3>
        <div className="relative pl-4 border-l border-gray-200 dark:border-gray-800 space-y-6">
            {items.map((event: any, i: number) => {
                const Icon = PREVIEW_ICON_MAP[event.iconName] || Star;
                return (
                    <div key={i} className="relative">
                        <div className="absolute -left-[21px] top-0 w-2.5 h-2.5 rounded-full bg-white dark:bg-gray-900 border-2 border-med-terracotta z-10" />
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-med-terracotta text-white px-2 py-0.5 rounded text-[7px] font-bold uppercase">{event.day}</span>
                            <span className="text-[9px] font-bold text-gray-400">{event.time}</span>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm">
                            <div className="h-20 relative">
                                <img src={event.image} className="w-full h-full object-cover" />
                                <div className="absolute bottom-2 left-3 text-white flex items-center gap-1">
                                    <Icon size={10} className="text-med-terracotta" />
                                    <span className="text-[8px] font-bold uppercase tracking-widest">{event.subtitle}</span>
                                </div>
                            </div>
                            <div className="p-3">
                                <h4 className="font-serif text-base text-med-blue dark:text-white leading-tight mb-1">{event.title}</h4>
                                <div className="flex items-center gap-1 text-med-terracotta mb-2">
                                    <MapPin size={8} /> <span className="text-[8px] font-bold uppercase">{event.location}</span>
                                </div>
                                <p className="text-[9px] text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3">{event.description}</p>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    </div>
);

const ActivityPreview = ({ items }: { items: any[] }) => (
    <div className="w-full h-full bg-med-sand dark:bg-slate-900 overflow-y-auto p-4 pb-32">
        <h3 className="font-serif text-xl text-med-blue dark:text-white mb-6 px-2">Discover</h3>
        <div className="grid grid-cols-1 gap-3">
            {items.map((item: any, i: number) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
                    <div className="h-24 relative">
                        <img src={item.image} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 flex gap-1">
                            {item.tags?.slice(0,2).map((t: string, idx: number) => (
                                <span key={idx} className="bg-white/90 backdrop-blur px-2 py-0.5 rounded text-[7px] font-bold uppercase text-med-blue">{t}</span>
                            ))}
                        </div>
                    </div>
                    <div className="p-3">
                        <div className="flex justify-between items-start mb-1">
                            <h4 className="font-serif text-base leading-none">{item.name}</h4>
                            <span className="text-[10px] font-bold text-med-blue">${item.baseCost || item.cost || 50}</span>
                        </div>
                        <p className="text-[9px] text-gray-500 line-clamp-2 mb-2">{item.description}</p>
                        {item.rating && (
                            <div className="flex items-center gap-1 text-yellow-500 text-[8px] font-bold">
                                <Star size={8} fill="currentColor" /> {item.rating}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const HostSplitLayout = ({ children, preview, onSave, onPublish, isDirty, isPublishing }: any) => {
  const [scale, setScale] = useState(0.9);

  return (
    <div className="flex h-full flex-col md:flex-row overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Editor Pane */}
      <div className="flex-1 flex flex-col h-full border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-10 relative">
         <div className="flex-1 overflow-y-auto p-6 md:p-8">
            {children}
         </div>
         {/* Action Bar */}
         <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between shrink-0 gap-4">
            <div className="text-xs text-gray-400 font-mono flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isDirty ? 'bg-amber-500' : 'bg-green-500'}`} />
                {isDirty ? 'Unsaved Changes' : 'All saved'}
            </div>
            <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={onSave} disabled={!isDirty || isPublishing}>Save Draft</Button>
                <Button variant="action" size="sm" onClick={onPublish} isLoading={isPublishing} loadingText="Publishing...">
                    {isPublishing ? 'Syncing...' : 'Publish Live'}
                </Button>
            </div>
         </div>
      </div>
      
      {/* Preview Pane - Realistic iPhone Mockup */}
      <div className="hidden md:flex w-1/2 lg:w-[45%] bg-slate-100 dark:bg-[#0B0F17] flex-col items-center justify-center relative overflow-hidden border-l border-white/10 shadow-inner p-8">
         
         {/* Preview Toolbar */}
         <div className="absolute top-6 left-0 right-0 flex justify-center items-center gap-4 z-20 pointer-events-none">
             <div className="bg-white/90 dark:bg-gray-800/90 text-med-blue dark:text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full backdrop-blur-md shadow-sm border border-gray-200 dark:border-gray-700 flex items-center gap-2 pointer-events-auto">
                <Eye size={12} /> Live Preview
             </div>
             
             <div className="bg-white/90 dark:bg-gray-800/90 rounded-full backdrop-blur-md shadow-sm border border-gray-200 dark:border-gray-700 flex items-center p-1 gap-1 pointer-events-auto">
                <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 transition-colors" title="Zoom Out">
                    <ZoomOut size={14} />
                </button>
                <span className="text-[10px] font-mono w-8 text-center text-gray-500 dark:text-gray-400">{Math.round(scale * 100)}%</span>
                <button onClick={() => setScale(s => Math.min(1.5, s + 0.1))} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 transition-colors" title="Zoom In">
                    <ZoomIn size={14} />
                </button>
                <div className="w-px h-3 bg-gray-300 dark:bg-gray-600 mx-1" />
                <button onClick={() => setScale(0.9)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 transition-colors" title="Reset Zoom">
                    <Maximize size={14} />
                </button>
             </div>
         </div>
         
         {/* Phone Container - Scalable Wrapper */}
         <div 
            className="transition-transform duration-300 ease-out origin-center"
            style={{ transform: `scale(${scale})` }}
         >
             <div 
                className="relative h-[812px] w-[375px] shrink-0 bg-black rounded-[3.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.25)] border-[8px] border-black ring-1 ring-gray-800 overflow-hidden select-none"
             >
                {/* Physical Buttons */}
                <div className="absolute top-24 -left-[10px] w-[3px] h-6 bg-gray-800 rounded-l-md" /> {/* Mute */}
                <div className="absolute top-36 -left-[10px] w-[3px] h-12 bg-gray-800 rounded-l-md" /> {/* Volume Up */}
                <div className="absolute top-52 -left-[10px] w-[3px] h-12 bg-gray-800 rounded-l-md" /> {/* Volume Down */}
                <div className="absolute top-40 -right-[10px] w-[3px] h-16 bg-gray-800 rounded-r-md" /> {/* Power */}

                {/* Screen Area */}
                <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden relative border border-gray-800 overflow-x-hidden">
                    
                    {/* Dynamic Island / Notch */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-50 flex justify-center items-center">
                        <div className="w-16 h-3 rounded-full bg-black" /> 
                    </div>

                    {/* Status Bar Mock */}
                    <div className="absolute top-0 left-0 right-0 h-12 z-40 flex justify-between items-start pt-3 px-6 text-[10px] font-bold text-black/80 dark:text-white/80 pointer-events-none mix-blend-difference">
                        <span className="text-white mix-blend-difference">9:41</span>
                        <div className="flex gap-1 text-white mix-blend-difference">
                            <div className="w-3.5 h-2.5 bg-current rounded-[2px]" />
                            <div className="w-3.5 h-2.5 bg-current rounded-[2px]" />
                            <div className="w-4.5 h-2.5 border border-current rounded-[2px] flex items-center p-px">
                                <div className="w-full h-full bg-current rounded-[1px]" />
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="h-full w-full overflow-y-auto scrollbar-hide pt-safe pb-safe max-w-full overflow-x-hidden">
                        {preview}
                    </div>

                    {/* Home Indicator */}
                    <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-black/20 dark:bg-white/20 rounded-full z-50 pointer-events-none backdrop-invert" />
                </div>
             </div>
         </div>
      </div>
    </div>
  )
};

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
        { id: 'guests', label: 'Guest List', desc: 'Import or add your guests.', app: 'guests', isComplete: allGuests.length > 3 }, // Arbitrary threshold
        { id: 'launch', label: 'Broadcast', desc: 'Send invites & welcome.', app: 'communications', isComplete: false },
    ];

    const activeStep = steps.find(s => !s.isComplete) || steps[steps.length - 1];

    return (
        <div className="p-8 h-full overflow-y-auto bg-gray-50/50 dark:bg-black/20">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-serif text-med-blue dark:text-white">Command Center</h2>
                <div className="px-3 py-1 bg-med-blue/10 text-med-blue rounded-full text-xs font-bold uppercase tracking-widest">
                    Host Mode
                </div>
            </div>

            {/* Journey Stepper Widget */}
            <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-med-blue/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <h3 className="font-bold text-lg mb-6 text-med-blue dark:text-white flex items-center gap-2 relative z-10">
                    <MapPin size={18} className="text-med-terracotta" /> Event Setup Journey
                </h3>

                <div className="flex justify-between items-center relative z-10">
                    {steps.map((step, idx) => {
                        const isActive = activeStep.id === step.id;
                        const isPast = step.isComplete;
                        
                        return (
                            <div key={step.id} className="flex-1 flex flex-col items-center gap-3 relative group cursor-pointer" onClick={() => onLaunch(step.app, step.sub)}>
                                {/* Connecting Line */}
                                {idx < steps.length - 1 && (
                                    <div className={`absolute top-4 left-[50%] w-full h-0.5 -z-10 ${isPast ? 'bg-med-olive' : 'bg-gray-200 dark:bg-gray-800'}`} />
                                )}
                                
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                                    isPast ? 'bg-med-olive border-med-olive text-white' : 
                                    isActive ? 'bg-white border-med-terracotta text-med-terracotta shadow-lg scale-110' : 
                                    'bg-gray-100 border-gray-200 text-gray-400'
                                }`}>
                                    {isPast ? <Check size={14} strokeWidth={3} /> : <span>{idx + 1}</span>}
                                </div>
                                
                                <div className="text-center">
                                    <span className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${isActive ? 'text-med-blue dark:text-white' : 'text-gray-400'}`}>{step.label}</span>
                                    <span className="hidden md:block text-[9px] text-gray-400 max-w-[80px] leading-tight">{step.desc}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-2xl">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-serif font-bold text-gray-900 dark:text-white">{stats.total}</p>
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Total Guests</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-2xl">
                        <Check size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-serif font-bold text-gray-900 dark:text-white">{stats.confirmed}</p>
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Confirmed</span>
                    </div>
                </div>
            </div>

            <h3 className="text-lg font-bold text-med-blue dark:text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Guest List', icon: Users, app: 'guests' },
                    { label: 'Broadcast', icon: Radio, app: 'communications' },
                    { label: 'Global ID', icon: Fingerprint, app: 'build', ctx: 'identity' },
                    { label: 'System', icon: Settings, app: 'setup' }
                ].map(action => (
                    <button 
                        key={action.label}
                        onClick={() => onLaunch(action.app as AdminApp, action.ctx)}
                        className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-med-blue/30 shadow-sm hover:shadow-md transition-all flex flex-col items-center gap-3 group"
                    >
                        <action.icon size={20} className="text-gray-400 group-hover:text-med-blue transition-colors" />
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300 group-hover:text-med-blue">{action.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const GuestsApp = ({ allGuests, onAdd, onBulkAdd, onDelete, onUpdateGuest }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<GuestFilter>('All');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });
    const [isImporting, setIsImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const filteredGuests = useMemo(() => {
        let filtered = allGuests.filter((g: any) => 
            g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            g.email.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (filterStatus !== 'All') {
            filtered = filtered.filter((g: any) => g.status === filterStatus);
        }

        return filtered.sort((a: any, b: any) => {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];
            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [allGuests, searchTerm, filterStatus, sortConfig]);

    const handleSort = (key: string) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            const lines = text.split('\n');
            const guestsToAdd: any[] = [];
            
            // Skip header if present (heuristic)
            const startIndex = lines[0].toLowerCase().includes('email') ? 1 : 0;

            for (let i = startIndex; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                // Expect CSV: Name,Email,Count,Status
                const parts = line.split(',');
                if (parts.length >= 2) {
                    guestsToAdd.push({
                        name: parts[0].trim(),
                        email: parts[1].trim(),
                        guestsCount: parts[2] ? parseInt(parts[2].trim()) : 1,
                        status: parts[3]?.trim() || 'Pending'
                    });
                }
            }

            if (guestsToAdd.length > 0 && onBulkAdd) {
                onBulkAdd(guestsToAdd);
                alert(`Imported ${guestsToAdd.length} guests successfully.`);
            }
            setIsImporting(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        };
        reader.readAsText(file);
    };

    const handleExportCSV = () => {
        const headers = ['Name', 'Email', 'Status', 'Guests', 'Dietary', 'Note', 'Code'];
        const rows = filteredGuests.map((g: any) => [
            `"${g.name}"`, 
            `"${g.email}"`, 
            g.status, 
            g.guestsCount, 
            `"${g.dietary || ''}"`, 
            `"${g.note || ''}"`,
            g.invitationCode || ''
        ]);
        
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "voyageurs_guest_list.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50/50 dark:bg-black/20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h3 className="text-2xl font-serif text-med-blue dark:text-white">Guest Manifest</h3>
                    <p className="text-xs text-gray-500 mt-1">{filteredGuests.length} guests showing • {allGuests.filter((g: any) => g.status === 'Confirmed').length} Confirmed</p>
                </div>
                <div className="flex gap-2">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImportCSV} 
                        className="hidden" 
                        accept=".csv" 
                    />
                    <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()} isLoading={isImporting}>
                        <Upload size={14} className="mr-2"/> Import CSV
                    </Button>
                    <Button size="sm" variant="secondary" onClick={handleExportCSV}>
                        <Download size={14} className="mr-2"/> Export
                    </Button>
                    <Button size="sm" onClick={() => alert('Feature coming: Manual Add Modal')}>
                        <Plus size={14} className="mr-2"/> Add Guest
                    </Button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Search by name or email..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-1 focus:ring-med-blue dark:text-white text-sm"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                    {(['All', 'Confirmed', 'Pending', 'Declined'] as GuestFilter[]).map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border whitespace-nowrap transition-all ${
                                filterStatus === status 
                                ? 'bg-med-blue text-white border-med-blue' 
                                : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-med-blue/30'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-t-xl border-b border-gray-200 dark:border-gray-700 text-[10px] font-bold uppercase tracking-widest text-gray-500 select-none">
                <div className="col-span-5 md:col-span-4 cursor-pointer hover:text-med-blue flex items-center gap-1" onClick={() => handleSort('name')}>
                    Guest {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />)}
                </div>
                <div className="col-span-3 md:col-span-2 cursor-pointer hover:text-med-blue flex items-center gap-1" onClick={() => handleSort('status')}>
                    Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />)}
                </div>
                <div className="col-span-2 hidden md:block cursor-pointer hover:text-med-blue flex items-center gap-1" onClick={() => handleSort('guestsCount')}>
                    Party {sortConfig.key === 'guestsCount' && (sortConfig.direction === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />)}
                </div>
                <div className="col-span-2 hidden md:block">Invited</div>
                <div className="col-span-4 md:col-span-2 text-right">Actions</div>
            </div>

            {/* Table Body */}
            <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900 border border-t-0 border-gray-200 dark:border-gray-700 rounded-b-xl">
                {filteredGuests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                        <Users size={24} className="mb-2 opacity-20" />
                        <p className="text-sm">No guests found</p>
                    </div>
                ) : (
                    filteredGuests.map((guest: any) => (
                        <div key={guest.id} className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-gray-100 dark:border-gray-800 items-center hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                            
                            {/* Name & Avatar */}
                            <div className="col-span-5 md:col-span-4 flex items-center gap-3 overflow-hidden">
                                <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0 overflow-hidden">
                                    <img src={guest.img} className="w-full h-full object-cover" alt="" onError={(e) => (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${guest.name}&background=random`} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{guest.name}</p>
                                    <p className="text-[10px] text-gray-400 truncate">{guest.email}</p>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="col-span-3 md:col-span-2">
                                <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                                    guest.status === 'Confirmed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                    guest.status === 'Declined' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                }`}>
                                    {guest.status}
                                </span>
                            </div>

                            {/* Party Size (Desktop) */}
                            <div className="col-span-2 hidden md:flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 font-mono">
                                <Users size={12} className="text-gray-400" /> {guest.guestsCount}
                            </div>

                            {/* Code (Desktop) */}
                            <div className="col-span-2 hidden md:block text-xs font-mono text-gray-500">
                                {guest.invitationCode || '-'}
                            </div>

                            {/* Actions */}
                            <div className="col-span-4 md:col-span-2 flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                <button className="p-1.5 text-gray-400 hover:text-med-blue hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit Guest">
                                    <Edit size={14} />
                                </button>
                                <button 
                                    onClick={() => onDelete(guest.id)} 
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" 
                                    title="Delete Guest"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const CommsApp = () => {
    const { scheduleBroadcast } = useChat();
    const [message, setMessage] = useState('');
    
    const handleSend = () => {
        scheduleBroadcast(message, 'All', ['app'], undefined, 'Host Announcement');
        setMessage('');
        alert('Broadcast Sent');
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <h3 className="text-2xl font-serif text-med-blue dark:text-white mb-6">Broadcast</h3>
            <div className="flex-1">
                <label className="text-xs font-bold uppercase text-gray-400">Message All Guests</label>
                <textarea 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full h-40 p-4 mt-2 bg-gray-50 dark:bg-gray-800 rounded-xl outline-none focus:ring-1 focus:ring-med-blue resize-none dark:text-white"
                    placeholder="Type your announcement..."
                />
            </div>
            <Button onClick={handleSend} fullWidth variant="action">Send Broadcast</Button>
        </div>
    );
};

const SetupApp = ({ config, updateConfig, toggleModule, toggleAI }: any) => {
    return (
        <div className="p-6 h-full overflow-y-auto">
            <h3 className="text-2xl font-serif text-med-blue dark:text-white mb-6">Configuration</h3>
            
            <div className="space-y-6">
                <div className="space-y-2">
                    <h4 className="font-bold text-gray-900 dark:text-white">AI Concierge</h4>
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                        <span className="dark:text-white">Enable Céleste AI</span>
                        <button onClick={toggleAI} className={`w-10 h-6 rounded-full relative transition-colors ${config.enableAI ? 'bg-green-500' : 'bg-gray-300'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${config.enableAI ? 'left-5' : 'left-1'}`} />
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <h4 className="font-bold text-gray-900 dark:text-white">Modules</h4>
                    {config.modules.map((mod: any) => (
                        <div key={mod.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                            <div>
                                <p className="text-sm font-bold dark:text-white">{mod.label}</p>
                                <p className="text-xs text-gray-500">{mod.description}</p>
                            </div>
                            <button onClick={() => toggleModule(mod.id)} className={`w-10 h-6 rounded-full relative transition-colors shrink-0 ${mod.isEnabled ? 'bg-med-blue' : 'bg-gray-300'}`}>
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${mod.isEnabled ? 'left-5' : 'left-1'}`} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const BuilderApp = ({ subTab, setSubTab, page, setPage, config, updateContent, updateConfig }: any) => {
    const [draftConfig, setDraftConfig] = useState(config);
    const [isDirty, setIsDirty] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);

    useEffect(() => {
        setDraftConfig(config);
    }, [config.id]);

    const wrappedUpdateConfig = (data: any) => {
        setIsDirty(true);
        setDraftConfig((prev: any) => ({ ...prev, ...data }));
    };

    const wrappedUpdateContent = (key: string, data: any) => {
        setIsDirty(true);
        setDraftConfig((prev: any) => ({ ...prev, content: { ...prev.content, [key]: data } }));
    };

    const handleSave = () => {
        // Just keeping local state dirty but saved in memory for session
        alert("Draft Saved locally. Click 'Publish' to make live.");
    };

    const handlePublish = async () => {
        setIsPublishing(true);
        
        try {
            await updateConfig({ 
                appName: draftConfig.appName, 
                destination: draftConfig.destination, 
                welcomeMessage: draftConfig.welcomeMessage, 
                heroImage: draftConfig.heroImage 
            });
            await updateContent('landing', draftConfig.content.landing);
            await updateContent('celebration', draftConfig.content.celebration);
            await updateContent('gallery', draftConfig.content.gallery);
            await updateContent('agenda', draftConfig.content.agenda);
            await updateContent('activities', draftConfig.content.activities);
            
            setIsDirty(false);
            alert("Changes Synced to Cloud. All guests will see updates immediately.");
        } catch (e: any) {
            console.error(e);
            alert(`Failed to publish changes: ${e.message}`);
        } finally {
            setIsPublishing(false);
        }
    };

    // --- TEMPLATES FOR ARRAYS ---
    const infoSectionTemplate = {
        id: `section-${Date.now()}`,
        tabLabel: "New Tab",
        tabIcon: "Sparkles",
        tabDesc: "Short Desc",
        title: "Section Title",
        description: "Section Description",
        stats: [{ label: "Stat", value: "100" }],
        items: []
    };

    const infoItemTemplate = {
        title: "New Item",
        desc: "Description here.",
        image: "https://images.unsplash.com/photo-1522582324369-2dfc36bd9275?q=80&w=800",
        iconName: "Star"
    };

    const galleryCollectionTemplate = {
        id: `col-${Date.now()}`,
        title: "Collection",
        subtitle: "Subtitle",
        description: "Description",
        iconName: "Camera",
        images: []
    };

    const galleryImageTemplate = {
        url: "https://images.unsplash.com/photo-1522582324369-2dfc36bd9275?q=80&w=800",
        alt: "Image Alt",
        caption: "Caption",
        description: "Details"
    };

    const celebrationTabTemplate = {
        id: `tab-${Date.now()}`,
        label: "Tab Name",
        subtitle: "Subtitle",
        iconName: "Heart",
        title: "Title",
        quote: "Inspiring Quote",
        text: "Main Content Text",
        image: "https://images.unsplash.com/photo-1522582324369-2dfc36bd9275?q=80&w=800"
    };

    let editorContent = null;
    let previewContent = null;

    if (subTab === 'experience') {
        editorContent = (
            <div className="space-y-6">
                <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-100 dark:border-gray-800 scrollbar-hide">
                    {['identity', 'landing', 'celebration', 'gallery'].map(p => (
                        <button key={p} onClick={() => setPage(p)} className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${page === p ? 'bg-med-blue text-white' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>{p}</button>
                    ))}
                </div>
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 pb-12">
                    
                    {/* IDENTITY EDITOR */}
                    {page === 'identity' && (
                        <div className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                            <FieldEditor label="App Name" value={draftConfig.appName} onChange={(v: string) => wrappedUpdateConfig({ appName: v })} />
                            <FieldEditor label="Destination" value={draftConfig.destination} onChange={(v: string) => wrappedUpdateConfig({ destination: v })} />
                            <FieldEditor label="Welcome Message" value={draftConfig.welcomeMessage} onChange={(v: string) => wrappedUpdateConfig({ welcomeMessage: v })} type="textarea" />
                            <ImageFieldEditor label="Hero Image" value={draftConfig.heroImage} onChange={(v: string) => wrappedUpdateConfig({ heroImage: v })} />
                        </div>
                    )}

                    {/* LANDING PAGE EDITOR (Deep Nested) */}
                    {page === 'landing' && (
                        <div className="space-y-8">
                            <div className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-med-blue dark:text-white">Hero Content</h3>
                                <FieldEditor label="Title" value={draftConfig.content.landing.title} onChange={(v: string) => wrappedUpdateContent('landing', { ...draftConfig.content.landing, title: v })} />
                                <FieldEditor label="Subtitle" value={draftConfig.content.landing.subtitle} onChange={(v: string) => wrappedUpdateContent('landing', { ...draftConfig.content.landing, subtitle: v })} />
                                <FieldEditor label="Quote" value={draftConfig.content.landing.quote} onChange={(v: string) => wrappedUpdateContent('landing', { ...draftConfig.content.landing, quote: v })} type="textarea" />
                            </div>

                            <ArrayEditor 
                                label="Info Sections (Tabs)"
                                items={draftConfig.content.landing.infoSections}
                                onChange={(newItems) => wrappedUpdateContent('landing', { ...draftConfig.content.landing, infoSections: newItems })}
                                itemTemplate={infoSectionTemplate}
                                itemRenderer={(section: any, onSectionChange) => (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <FieldEditor label="Tab Label" value={section.tabLabel} onChange={(v: string) => onSectionChange({...section, tabLabel: v})} />
                                            <FieldEditor label="Tab Desc" value={section.tabDesc} onChange={(v: string) => onSectionChange({...section, tabDesc: v})} />
                                            <FieldEditor label="Title" value={section.title} onChange={(v: string) => onSectionChange({...section, title: v})} />
                                            <FieldEditor label="Icon Name" value={section.tabIcon} onChange={(v: string) => onSectionChange({...section, tabIcon: v})} />
                                        </div>
                                        <FieldEditor label="Description" value={section.description} onChange={(v: string) => onSectionChange({...section, description: v})} type="textarea" />
                                        
                                        {/* Nested Carousel Items */}
                                        <div className="pl-4 border-l-2 border-gray-100 dark:border-gray-700">
                                            <ArrayEditor
                                                label="Carousel Items"
                                                items={section.items}
                                                onChange={(newItems) => onSectionChange({...section, items: newItems})}
                                                itemTemplate={infoItemTemplate}
                                                itemRenderer={(item: any, onItemChange) => (
                                                    <div className="space-y-4">
                                                        <FieldEditor label="Title" value={item.title} onChange={(v: string) => onItemChange({...item, title: v})} />
                                                        <FieldEditor label="Description" value={item.desc} onChange={(v: string) => onItemChange({...item, desc: v})} type="textarea" />
                                                        <ImageFieldEditor label="Image" value={item.image} onChange={(v: string) => onItemChange({...item, image: v})} />
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                )}
                            />
                        </div>
                    )}

                    {/* CELEBRATION EDITOR */}
                    {page === 'celebration' && (
                         <div className="space-y-8">
                             <div className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-med-blue dark:text-white">Main Header</h3>
                                <FieldEditor label="Title" value={draftConfig.content.celebration.title} onChange={(v: string) => wrappedUpdateContent('celebration', { ...draftConfig.content.celebration, title: v })} />
                                <FieldEditor label="Subtitle" value={draftConfig.content.celebration.subtitle} onChange={(v: string) => wrappedUpdateContent('celebration', { ...draftConfig.content.celebration, subtitle: v })} />
                                <FieldEditor label="Quote" value={draftConfig.content.celebration.quote} onChange={(v: string) => wrappedUpdateContent('celebration', { ...draftConfig.content.celebration, quote: v })} type="textarea" />
                             </div>

                             <ArrayEditor
                                label="Content Tabs"
                                items={draftConfig.content.celebration.tabs}
                                onChange={(newItems) => wrappedUpdateContent('celebration', { ...draftConfig.content.celebration, tabs: newItems })}
                                itemTemplate={celebrationTabTemplate}
                                itemRenderer={(tab: any, onTabChange) => (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <FieldEditor label="Tab ID" value={tab.id} onChange={(v: string) => onTabChange({...tab, id: v})} />
                                            <FieldEditor label="Label" value={tab.label} onChange={(v: string) => onTabChange({...tab, label: v})} />
                                            <FieldEditor label="Title" value={tab.title} onChange={(v: string) => onTabChange({...tab, title: v})} />
                                            <FieldEditor label="Subtitle" value={tab.subtitle} onChange={(v: string) => onTabChange({...tab, subtitle: v})} />
                                        </div>
                                        <FieldEditor label="Quote" value={tab.quote} onChange={(v: string) => onTabChange({...tab, quote: v})} type="textarea" />
                                        <FieldEditor label="Body Text" value={tab.text} onChange={(v: string) => onTabChange({...tab, text: v})} type="textarea" />
                                        <ImageFieldEditor label="Featured Image" value={tab.image} onChange={(v: string) => onTabChange({...tab, image: v})} />
                                    </div>
                                )}
                             />
                         </div>
                    )}

                    {/* GALLERY EDITOR (Deep Nested) */}
                    {page === 'gallery' && (
                         <div className="space-y-8">
                             <div className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-med-blue dark:text-white">Gallery Header</h3>
                                <FieldEditor label="Title" value={draftConfig.content.gallery.title} onChange={(v: string) => wrappedUpdateContent('gallery', { ...draftConfig.content.gallery, title: v })} />
                                <FieldEditor label="Subtitle" value={draftConfig.content.gallery.subtitle} onChange={(v: string) => wrappedUpdateContent('gallery', { ...draftConfig.content.gallery, subtitle: v })} />
                                <FieldEditor label="Quote" value={draftConfig.content.gallery.quote} onChange={(v: string) => wrappedUpdateContent('gallery', { ...draftConfig.content.gallery, quote: v })} type="textarea" />
                             </div>

                             <ArrayEditor
                                label="Collections"
                                items={draftConfig.content.gallery.collections}
                                onChange={(newItems) => wrappedUpdateContent('gallery', { ...draftConfig.content.gallery, collections: newItems })}
                                itemTemplate={galleryCollectionTemplate}
                                itemRenderer={(col: any, onColChange) => (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <FieldEditor label="ID" value={col.id} onChange={(v: string) => onColChange({...col, id: v})} />
                                            <FieldEditor label="Title" value={col.title} onChange={(v: string) => onColChange({...col, title: v})} />
                                            <FieldEditor label="Subtitle" value={col.subtitle} onChange={(v: string) => onColChange({...col, subtitle: v})} />
                                            <FieldEditor label="Icon" value={col.iconName} onChange={(v: string) => onColChange({...col, iconName: v})} />
                                        </div>
                                        <FieldEditor label="Description" value={col.description} onChange={(v: string) => onColChange({...col, description: v})} type="textarea" />
                                        
                                        {/* Nested Image List */}
                                        <div className="pl-4 border-l-2 border-gray-100 dark:border-gray-700">
                                            <ArrayEditor
                                                label="Images"
                                                items={col.images}
                                                onChange={(newItems) => onColChange({...col, images: newItems})}
                                                itemTemplate={galleryImageTemplate}
                                                itemRenderer={(img: any, onImgChange) => (
                                                    <div className="space-y-4">
                                                        <ImageFieldEditor label="Photo" value={img.url} onChange={(v: string) => onImgChange({...img, url: v})} />
                                                        <FieldEditor label="Caption" value={img.caption} onChange={(v: string) => onImgChange({...img, caption: v})} />
                                                        <FieldEditor label="Description" value={img.description} onChange={(v: string) => onImgChange({...img, description: v})} type="textarea" />
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                )}
                             />
                         </div>
                    )}
                </div>
            </div>
        );
        
        if (page === 'identity') previewContent = <HeroPreview config={draftConfig} />;
        else if (page === 'landing') previewContent = <LandingPreview config={draftConfig} />;
        else if (page === 'celebration') previewContent = <CelebrationPreview config={draftConfig} />;
        else previewContent = <GalleryPreview config={draftConfig} />;

    } else if (subTab === 'agenda') {
        const agendaTemplate = {
            id: `event-${Date.now()}`,
            title: "New Event",
            day: "Friday",
            time: "12:00 PM",
            location: "TBD",
            description: "Event details...",
            image: "https://images.unsplash.com/photo-1522582324369-2dfc36bd9275?q=80&w=800&auto=format&fit=crop",
            iconName: "Star",
            isOfficial: true
        };

        editorContent = (
            <ArrayEditor
                label="Agenda Events"
                items={draftConfig.content.agenda}
                onChange={(newItems) => wrappedUpdateContent('agenda', newItems)}
                itemTemplate={agendaTemplate}
                itemRenderer={(evt: any, onChange) => (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FieldEditor label="Title" value={evt.title} onChange={(v: string) => onChange({...evt, title: v})} />
                            <FieldEditor label="Day" value={evt.day} onChange={(v: string) => onChange({...evt, day: v})} />
                            <FieldEditor label="Time" value={evt.time} onChange={(v: string) => onChange({...evt, time: v})} />
                            <FieldEditor label="Location" value={evt.location} onChange={(v: string) => onChange({...evt, location: v})} />
                        </div>
                        <FieldEditor label="Description" value={evt.description} onChange={(v: string) => onChange({...evt, description: v})} type="textarea" />
                        <ImageFieldEditor label="Image" value={evt.image} onChange={(v: string) => onChange({...evt, image: v})} />
                    </div>
                )}
            />
        );
        previewContent = <AgendaPreview items={draftConfig.content.agenda} />;
    } else if (subTab === 'activities') {
        const activityTemplate = {
            id: `act-${Date.now()}`,
            name: "New Activity",
            category: "activity",
            description: "Short description...",
            image: "https://images.unsplash.com/photo-1522582324369-2dfc36bd9275?q=80&w=800&auto=format&fit=crop",
            tags: ["New"],
            baseCost: 0
        };

        editorContent = (
            <ArrayEditor
                label="Activity Items"
                items={draftConfig.content.activities}
                onChange={(newItems) => wrappedUpdateContent('activities', newItems)}
                itemTemplate={activityTemplate}
                itemRenderer={(act: any, onChange) => (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FieldEditor label="Name" value={act.name} onChange={(v: string) => onChange({...act, name: v})} />
                            <FieldEditor label="Category" value={act.category} onChange={(v: string) => onChange({...act, category: v})} />
                            <FieldEditor label="Cost" value={act.baseCost} onChange={(v: number) => onChange({...act, baseCost: v})} type="number" />
                        </div>
                        <FieldEditor label="Description" value={act.description} onChange={(v: string) => onChange({...act, description: v})} type="textarea" />
                        <ImageFieldEditor label="Image" value={act.image} onChange={(v: string) => onChange({...act, image: v})} />
                    </div>
                )}
            />
        );
        previewContent = <ActivityPreview items={draftConfig.content.activities} />;
    } else {
        editorContent = <div className="p-4 text-center text-gray-400">Select a section</div>;
        previewContent = null;
    }

    return (
        <HostSplitLayout 
            preview={previewContent} 
            onSave={handleSave} 
            onPublish={handlePublish} 
            isDirty={isDirty}
            isPublishing={isPublishing}
        >
            <h2 className="text-3xl font-serif text-med-blue dark:text-white mb-6 capitalize">{subTab === 'experience' ? `${page} Builder` : `${subTab} Builder`}</h2>
            {editorContent}
        </HostSplitLayout>
    );
};

const HostAssistantModal = ({ onClose, context }: { onClose: () => void, context: string }) => {
    const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
        { role: 'model', text: "Ready to assist with event management. What's on your mind?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsLoading(true);

        const response = await askHostAssistant(userMsg, context, messages);
        setMessages(prev => [...prev, { role: 'model', text: response.text }]);
        setIsLoading(false);
    };

    return (
        <div className="absolute top-20 right-8 w-96 h-[500px] bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 flex flex-col z-50 animate-in slide-in-from-top-4 fade-in duration-300">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-black/20 rounded-t-[2rem]">
                <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-med-terracotta" />
                    <span className="font-serif text-lg text-med-blue dark:text-white">Host Assistant</span>
                </div>
                <button onClick={onClose} className="p-2 text-gray-400 hover:text-med-terracotta transition-colors"><X size={16} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-med-blue text-white rounded-br-none' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-bl-none'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none">
                            <Loader2 size={16} className="animate-spin text-med-terracotta" />
                        </div>
                    </div>
                )}
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                <input 
                    className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-2 text-xs outline-none focus:ring-1 focus:ring-med-blue dark:text-white"
                    placeholder="Ask about guests, tasks..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" disabled={isLoading || !input.trim()} className="p-2 bg-med-blue text-white rounded-xl hover:bg-med-blue/90 disabled:opacity-50"><Send size={14} /></button>
            </form>
        </div>
    );
};

export const HostAdmin: React.FC<HostAdminProps> = ({ onSwitchToGuest, isOpen, onClose }) => {
  const { allGuests, addGuest, deleteGuest, bulkAddGuests, updateAnyGuest } = useUser();
  const { isHost, loginHost, logoutHost, isLoading: isAuthLoading, error: authError } = useAuth();
  const { config, updateConfig, toggleModule, toggleAI, updateContent } = useAppConfig();
  const { theme, toggleTheme } = useTheme();
  const { addNotification } = useNotification();

  const [webOS, setWebOS] = useState<WebOSState>({ stacks: [], activeStackId: null });
  const [isOverviewMode, setIsOverviewMode] = useState(false);
  const [password, setPassword] = useState('');
  
  const [builderTab, setBuilderTab] = useState('experience');
  const [builderPage, setBuilderPage] = useState('identity');
  const { stacks, activeStackId } = webOS;
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const isVisible = typeof isOpen !== 'undefined' ? isOpen : true;

  // Initial Tour Check
  useEffect(() => {
    if (isHost) {
        const seen = localStorage.getItem('host_tour_seen');
        if (!seen) {
            setTimeout(() => setIsTourOpen(true), 1000);
        }
    }
  }, [isHost]);

  // Keyboard shortcut for overview mode.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && stacks.length > 0) {
            setIsOverviewMode(prev => !prev);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stacks.length]);


  const launchApp = useCallback((app: AdminApp, context?: any) => {
    // 1. Force the UI out of Overview Mode immediately
    setIsOverviewMode(false);

    // 2. Handle Builder Context (Side Effects)
    if (app === 'build' && context) {
      if (['identity', 'landing', 'celebration', 'gallery'].includes(context)) {
        setBuilderTab('experience');
        setBuilderPage(context);
      } else {
        setBuilderTab(context);
      }
    }

    // 3. Update WebOS State (Pure Calculation)
    setWebOS(current => {
      // Check if app is already active/open in ANY stack
      const existingStack = current.stacks.find(s => s.cards.some(c => c.app === app));

      if (existingStack) {
        // Just focus the existing stack
        return {
            ...current,
            activeStackId: existingStack.id
        };
      }

      // Create new stack for the app if it doesn't exist
      const timestamp = Date.now();
      const newStackId = `stack-${timestamp}`;
      const newStack: CardStack = {
          id: newStackId,
          cards: [{
              id: `${app}-${timestamp}`,
              app,
              title: getAppTitle(app),
              key: timestamp,
              props: context
          }]
      };

      return {
          stacks: [...current.stacks, newStack],
          activeStackId: newStackId
      };
    });
  }, []); 

  const closeCard = useCallback((stackId: string, cardId: string) => {
      setWebOS(prevWebOS => {
          const newStacks = prevWebOS.stacks.map(stack => {
              if (stack.id !== stackId) return stack;
              return { ...stack, cards: stack.cards.filter(c => c.id !== cardId) };
          }).filter(stack => stack.cards.length > 0);

          let newActiveStackId = prevWebOS.activeStackId;
          // If the active stack was closed, default to last available or null
          if (!newStacks.find(s => s.id === prevWebOS.activeStackId)) {
              newActiveStackId = newStacks.length > 0 ? newStacks[newStacks.length - 1].id : null;
          }
          
          return {
              stacks: newStacks,
              activeStackId: newActiveStackId
          };
      });
  }, []);

  const handleToggleOverview = useCallback(() => {
    if (stacks.length > 0) {
        setIsOverviewMode(prev => !prev);
    }
  }, [stacks]);

  const handleSignOut = async () => {
      await logoutHost();
      if (onClose) onClose();
  };

  const renderApp = (app: AdminApp, props?: any) => {
      switch (app) {
          case 'dashboard':
              return <DashboardApp config={config} allGuests={allGuests} onLaunch={(a: AdminApp, c: any) => launchApp(a, c)} />;
          case 'guests':
              return (
                  <GuestsApp 
                    allGuests={allGuests} 
                    onAdd={addGuest}
                    onBulkAdd={bulkAddGuests}
                    onDelete={deleteGuest}
                    onUpdateGuest={updateAnyGuest}
                  />
              );
          case 'communications':
              return <CommsApp />;
          case 'build':
              return (
                  <BuilderApp 
                    subTab={builderTab}
                    setSubTab={setBuilderTab}
                    page={builderPage}
                    setPage={setBuilderPage}
                    config={config}
                    updateContent={updateContent}
                    updateConfig={updateConfig}
                  />
              );
          case 'setup':
              return <SetupApp config={config} updateConfig={updateConfig} toggleModule={toggleModule} toggleAI={toggleAI} />;
          default: return null;
      }
  };

  const getAssistantContext = () => {
      return `
        Event Name: ${config.appName}
        Destination: ${config.destination}
        Total Guests: ${allGuests.length}
        Confirmed: ${allGuests.filter(g => g.status === 'Confirmed').length}
        Pending: ${allGuests.filter(g => g.status === 'Pending').length}
        Declined: ${allGuests.filter(g => g.status === 'Declined').length}
        Guest List: ${JSON.stringify(allGuests.map(g => ({ name: g.name, status: g.status, dietary: g.dietary })))}
      `;
  };

  if (!isVisible) return null;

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

  const activeStackIndex = activeStackId ? stacks.findIndex(s => s.id === activeStackId) : 0;
  const activeApp = activeStackId ? stacks.find(s => s.id === activeStackId)?.cards[0].app || null : null;

  return (
    <div className="absolute inset-0 bg-slate-950 font-sans overflow-hidden">
        {/* Host Welcome Tour */}
        <WelcomeTour 
            isOpen={isTourOpen} 
            onClose={() => { 
                setIsTourOpen(false); 
                localStorage.setItem('host_tour_seen', 'true'); 
            }} 
            type="host" 
        />

        {/* Layer 2: Top Bar */}
        <div id="host-top-bar" className="absolute top-0 left-0 right-0 h-20 flex items-center justify-between px-8 z-50 pointer-events-none">
            <div className="flex items-center gap-3 pointer-events-auto">
                <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-med-terracotta backdrop-blur-md">
                    <LayoutDashboard size={20} />
                </div>
                <div>
                    <h1 className="text-white font-serif text-xl leading-none">Voyageurs Admin</h1>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Host Console</p>
                </div>
            </div>
            <div className="flex items-center gap-3 pointer-events-auto relative">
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
                    <HostAssistantModal onClose={() => setIsAssistantOpen(false)} context={getAssistantContext()} />
                )}
            </div>
        </div>

        {/* Layer 3: Main App Area */}
        <div className={`relative z-10 w-full h-full flex flex-col items-center justify-start pt-24 pb-32 overflow-hidden transition-all duration-500 ${isOverviewMode ? 'scale-95' : ''}`}>
            <div 
                className="relative w-full md:w-[95vw] max-w-[1600px] h-full flex-shrink-0 mx-auto transition-transform duration-500"
                style={{ transform: isOverviewMode ? `translateX(calc(50vw - 50% - ${activeStackIndex * 280}px))` : `translateX(0)` }}
            >
                {stacks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in-95 duration-500">
                        <EmptyState icon={LayoutDashboard} title="System Ready" message="Select an app from the dock to begin managing your event." className="max-w-md text-white/50" />
                    </div>
                ) : (
                    stacks.map((stack, stackIdx) => (
                        <div key={stack.id} className="absolute inset-0">
                            {stack.cards.map((card, cardIdx) => (
                                <WebOSCard 
                                    key={card.key}
                                    id={card.id}
                                    title={card.title}
                                    isActive={webOS.activeStackId === stack.id}
                                    isOverview={isOverviewMode}
                                    index={stackIdx}
                                    activeIndex={activeStackIndex}
                                    stackIndex={cardIdx}
                                    stackSize={stack.cards.length}
                                    onClose={() => closeCard(stack.id, card.id)}
                                    onFocus={() => { 
                                        setIsOverviewMode(false);
                                        setWebOS(prev => ({...prev, activeStackId: stack.id })); 
                                    }}
                                >
                                    <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-med-terracotta" /></div>}>
                                        {renderApp(card.app, card.props)}
                                    </Suspense>
                                </WebOSCard>
                            ))}
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Overview Pill - Trigger for Multitasking */}
        <div className="absolute bottom-2 left-0 right-0 z-[500] flex justify-center pb-safe pointer-events-none">
            <motion.div 
                id="host-overview-pill"
                className="pointer-events-auto w-36 h-2 md:w-48 md:h-2.5 bg-white/20 hover:bg-white/40 active:bg-white rounded-full cursor-pointer backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.2)] border border-white/10 transition-all duration-300"
                onClick={handleToggleOverview}
                whileTap={{ scale: 0.95 }}
            />
        </div>

        {/* Layer 4: Dock - GUARANTEED TOP LAYER */}
        <div className="absolute bottom-0 left-0 right-0 z-[400]">
            <HostDock 
                activeApp={isOverviewMode ? null : activeApp}
                onLaunchApp={launchApp}
                onClose={onClose}
                onLogout={onSwitchToGuest || onClose}
            />
        </div>
    </div>
  );
};
