
import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Page, Product } from './types';
import { PRODUCTS, CATEGORIES } from './constants';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All Divisions');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [cart, setCart] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const triggerActionLoader = (callback: () => void) => {
    setIsActionLoading(true);
    setTimeout(() => {
      callback();
      setIsActionLoading(false);
    }, 800);
  };

  const handleAiMessage = async () => {
    if (!aiInput.trim()) return;
    const userText = aiInput;
    setChatMessages(prev => [...prev, {role: 'user', text: userText}]);
    setAiInput('');
    setIsAiLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
          systemInstruction: `You are the OG Bullets Tactical AI Support. Help with crypto checkout and product specs. Mention 15% discount for Bitcoin.`
        }
      });
      setChatMessages(prev => [...prev, {role: 'ai', text: response.text || "Comms dry."}]);
    } catch (e) {
      setChatMessages(prev => [...prev, {role: 'ai', text: "Signal jammed."}]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const addToCart = (product: Product) => {
    triggerActionLoader(() => {
      setCart([...cart, product]);
    });
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const viewProduct = (product: Product) => {
    triggerActionLoader(() => {
      setSelectedProduct(product);
      setCurrentPage(Page.Shop);
      window.scrollTo(0, 0);
    });
  };

  const sortProducts = (items: Product[]) => {
    const sorted = [...items];
    switch (sortBy) {
      case 'price-low': return sorted.sort((a, b) => a.price - b.price);
      case 'price-high': return sorted.sort((a, b) => b.price - a.price);
      case 'alpha': return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default: return sorted;
    }
  };

  const filteredProducts = sortProducts(
    activeCategory === 'All Divisions' 
      ? PRODUCTS 
      : PRODUCTS.filter(p => p.category === activeCategory)
  );

  const renderContent = () => {
    switch (currentPage) {
      case Page.Home:
        return (
          <div className="space-y-0">
            <div className="min-h-[90vh] w-full flex flex-col items-center justify-center relative overflow-hidden bg-black py-20">
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img src="https://gunslinger.themerex.net/wp-content/uploads/2023/11/cat1-copyright.jpg" className="w-full h-full object-cover opacity-60 scale-105 animate-[pulse_10s_infinite]" alt="hero" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
              </div>
              <div className="relative z-10 text-center space-y-8 px-4 max-w-5xl">
                <div className="space-y-2">
                  <p className="text-[#b38728] font-black tracking-[0.5em] md:tracking-[1.2em] text-[10px] uppercase animate-pulse">Establishing Secure Armory Uplink...</p>
                  <h1 className="text-6xl md:text-[14rem] font-black tracking-tighter italic leading-none gold-gradient uppercase drop-shadow-[0_0_30px_rgba(179,135,40,0.5)]">OG BULLETS</h1>
                </div>
                <p className="text-lg md:text-xl text-gray-300 font-bold uppercase tracking-[0.2em] md:tracking-[0.4em] max-w-3xl mx-auto border-y border-gray-900 py-6 backdrop-blur-sm bg-black/10 px-4">
                  Tactical Precision. Decentralized Acquisition.
                </p>
                <div className="flex flex-col md:flex-row gap-6 justify-center pt-8">
                  <button onClick={() => setCurrentPage(Page.Shop)} className="gold-bg text-black font-black px-12 md:px-16 py-5 md:py-6 uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-[0_0_60px_rgba(179,135,40,0.4)]">Access Armory</button>
                  <a href="#custom-guns" className="border-2 border-white text-white font-black px-12 md:px-16 py-5 md:py-6 uppercase tracking-widest text-sm hover:bg-white hover:text-black transition-all backdrop-blur-md flex items-center justify-center">
                    <i className="fas fa-crown mr-3 animate-bounce"></i> Custom Gold Forge
                  </a>
                </div>
              </div>
            </div>

            <section id="custom-guns" className="py-20 md:py-32 bg-black border-y border-[#b38728]/20">
              <div className="max-w-7xl mx-auto px-4">
                <div className="mb-16 md:mb-20 space-y-4">
                  <h2 className="text-5xl md:text-6xl font-black italic uppercase tracking-tighter"><span className="gold-gradient">CUSTOM GOLD</span> GUNS</h2>
                  <p className="text-gray-500 font-bold text-[10px] md:text-xs uppercase tracking-[0.3em]">Hand-Polished 24K Masterpieces. Real Gold Plating Only.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                  {PRODUCTS.filter(p => p.category === 'Gold Plated').slice(0, 4).map(p => (
                    <div key={p.id} className="group relative cursor-pointer" onClick={() => viewProduct(p)}>
                      <div className="relative aspect-[3/4] bg-[#050505] border border-gray-900 p-1 overflow-hidden transition-all duration-500 group-hover:border-[#b38728] shadow-2xl">
                         <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 z-10"></div>
                         <img src={p.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={p.name} />
                         <div className="absolute top-4 left-4 z-20">
                            <span className="gold-bg text-black text-[8px] font-black px-3 py-1 uppercase tracking-widest italic shadow-lg">PRESTIGE</span>
                         </div>
                         <div className="absolute bottom-6 left-6 right-6 z-20 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                            <h3 className="text-lg md:text-xl font-black text-white uppercase italic tracking-tighter mb-1 leading-none">{p.name}</h3>
                            <p className="text-[#b38728] font-black italic text-lg">${p.price.toLocaleString()}</p>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        );

      case Page.Shop:
        if (selectedProduct) {
          const related = PRODUCTS.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id).slice(0, 3);
          return (
            <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 animate-fade-in">
              <button onClick={() => setSelectedProduct(null)} className="text-[#b38728] font-black text-xs uppercase mb-12 hover:underline tracking-[0.3em] flex items-center">
                <i className="fas fa-chevron-left mr-3"></i> Return to Inventory
              </button>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24 mb-32">
                <div className="bg-[#050505] p-1 border-2 border-gray-900 relative shadow-2xl overflow-hidden group">
                   <div className="overflow-hidden w-full aspect-square cursor-zoom-in">
                    <img src={selectedProduct.image} className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.6]" alt={selectedProduct.name} />
                   </div>
                   <button 
                    onClick={(e) => { e.stopPropagation(); toggleWishlist(selectedProduct.id); }}
                    className="absolute top-6 right-6 z-20 bg-black/50 p-4 rounded-full border border-gray-800 text-white hover:text-[#b38728] transition-colors"
                   >
                    <i className={`${wishlist.includes(selectedProduct.id) ? 'fas' : 'far'} fa-heart text-xl`}></i>
                   </button>
                </div>
                <div className="space-y-8 md:space-y-10">
                  <div>
                    <h2 className="text-5xl md:text-7xl font-black italic gold-gradient uppercase leading-none tracking-tighter">{selectedProduct.name}</h2>
                    <p className="text-[#b38728] font-bold text-[10px] md:text-xs mt-4 uppercase tracking-[0.4em]">Division: {selectedProduct.category}</p>
                  </div>
                  <div className="text-4xl md:text-5xl font-black text-white italic tracking-tighter">${selectedProduct.price.toLocaleString()}</div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button onClick={() => addToCart(selectedProduct)} className="flex-grow gold-bg text-black font-black py-6 md:py-7 uppercase tracking-widest shadow-2xl hover:brightness-110 transition-all text-sm">Add to Loadout</button>
                    <button 
                      onClick={() => toggleWishlist(selectedProduct.id)}
                      className={`flex items-center justify-center border-2 py-6 md:py-7 px-8 uppercase font-black text-xs tracking-widest transition-all ${wishlist.includes(selectedProduct.id) ? 'bg-[#b38728] text-black border-[#b38728]' : 'border-gray-800 text-gray-500 hover:text-white hover:border-white'}`}
                    >
                      <i className={`${wishlist.includes(selectedProduct.id) ? 'fas' : 'far'} fa-heart mr-3`}></i> {wishlist.includes(selectedProduct.id) ? 'Saved' : 'Wishlist'}
                    </button>
                  </div>
                </div>
              </div>
              {related.length > 0 && (
                <div className="space-y-12 border-t border-gray-900 pt-20">
                  <h3 className="text-4xl font-black italic gold-gradient uppercase tracking-tighter">RELATED <span className="text-white">HARDWARE</span></h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {related.map(p => (
                      <div key={p.id} className="bg-[#0d0d0d] border border-gray-900 p-1 hover:border-[#b38728] transition-all group cursor-pointer shadow-xl flex flex-col" onClick={() => viewProduct(p)}>
                        <div className="aspect-square overflow-hidden bg-black relative">
                          <img src={p.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt={p.name} />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white font-black text-[10px] uppercase tracking-[0.5em] border border-white/30 px-4 py-2 bg-black/50">View Unit</span>
                          </div>
                        </div>
                        <div className="p-6 bg-black/40">
                          <p className="text-[9px] font-black text-[#b38728] uppercase tracking-widest mb-2">{p.category}</p>
                          <h3 className="text-sm font-black text-gray-200 uppercase truncate mb-4">{p.name}</h3>
                          <p className="text-white font-black italic text-xl tracking-tighter">${p.price.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        }
        return (
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 md:py-20 space-y-12 relative">
            <div className="lg:hidden flex items-center justify-between bg-[#0a0a0a] border border-gray-800 p-4 mb-4">
               <button onClick={() => setIsMobileSidebarOpen(true)} className="text-[#b38728] font-black uppercase text-[11px] tracking-widest flex items-center">
                 <i className="fas fa-bars-staggered mr-3"></i> Select Division
               </button>
               <span className="text-gray-600 text-[9px] uppercase font-black">{activeCategory}</span>
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b-2 border-gray-900 pb-8">
              <div className="space-y-3">
                <h2 className="text-5xl md:text-6xl font-black italic gold-gradient uppercase tracking-tighter">THE ARMORY</h2>
                <p className="text-gray-500 text-[10px] md:text-xs uppercase font-bold tracking-[0.3em]">Operational Readiness Inventory.</p>
              </div>
              <div className="flex items-center gap-4 bg-black border border-gray-800 p-2">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-3">Sort By //</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-black text-white text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer py-2 pr-8 focus:text-[#b38728] transition-colors">
                  <option value="newest">Newest Arrival</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="alpha">A-Z Name</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-12">
              <aside className="hidden lg:block lg:w-64 space-y-8 shrink-0">
                <div className="bg-[#0a0a0a] border-l-4 border-[#b38728] p-6 shadow-xl sticky top-32">
                  <h3 className="text-xl font-black italic gold-gradient mb-6 tracking-tighter uppercase">Divisions //</h3>
                  <div className="flex flex-col space-y-2">
                    {CATEGORIES.map(cat => (
                      <button key={cat} onClick={() => { setActiveCategory(cat); window.scrollTo(0, 0); }} className={`text-left text-[11px] font-black uppercase tracking-widest py-3 px-4 border transition-all ${activeCategory === cat ? 'bg-[#b38728] text-black border-[#b38728]' : 'bg-black text-gray-500 border-gray-900 hover:border-gray-700 hover:text-white'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
              <div className={`fixed inset-0 z-[400] bg-black/95 transform transition-transform duration-500 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:hidden`}>
                <div className="w-3/4 h-full bg-[#050505] border-r border-[#b38728]/30 p-8 space-y-12 overflow-y-auto">
                  <div className="flex justify-between items-center">
                    <h3 className="text-3xl font-black italic gold-gradient uppercase tracking-tighter">Divisions</h3>
                    <button onClick={() => setIsMobileSidebarOpen(false)} className="text-[#b38728]"><i className="fas fa-times text-2xl"></i></button>
                  </div>
                  <div className="flex flex-col space-y-4">
                    {CATEGORIES.map(cat => (
                      <button key={cat} onClick={() => { setActiveCategory(cat); setIsMobileSidebarOpen(false); window.scrollTo(0, 0); }} className={`text-left text-sm font-black uppercase tracking-widest py-4 px-6 border ${activeCategory === cat ? 'bg-[#b38728] text-black border-[#b38728]' : 'bg-black text-gray-500 border-gray-800'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex-grow" onClick={() => setIsMobileSidebarOpen(false)}></div>
              </div>
              <div className="flex-grow">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                  {filteredProducts.map(p => (
                    <div key={p.id} className="bg-[#0d0d0d] border border-gray-900 p-1 hover:border-[#b38728] transition-all group cursor-pointer shadow-xl flex flex-col relative" onClick={() => viewProduct(p)}>
                      <button onClick={(e) => { e.stopPropagation(); toggleWishlist(p.id); }} className={`absolute top-4 right-4 z-20 p-2 bg-black/40 rounded transition-all hover:scale-110 ${wishlist.includes(p.id) ? 'text-[#b38728]' : 'text-gray-500'}`}>
                        <i className={`${wishlist.includes(p.id) ? 'fas' : 'far'} fa-heart`}></i>
                      </button>
                      <div className="aspect-square overflow-hidden bg-black relative">
                        <img src={p.image} className="w-full h-full object-cover transition-transform duration-1000 hover:scale-110" alt={p.name} />
                        {p.tag && <div className="absolute top-3 left-3 bg-white text-black text-[8px] px-2 py-0.5 font-black uppercase tracking-widest">{p.tag}</div>}
                      </div>
                      <div className="p-6 bg-black/40 flex-grow flex flex-col justify-between">
                        <div>
                          <p className="text-[9px] font-black text-[#b38728] uppercase tracking-widest mb-2">{p.category}</p>
                          <h3 className="text-sm font-black text-gray-200 uppercase truncate mb-4">{p.name}</h3>
                        </div>
                        <div className="flex justify-between items-end border-t border-gray-900 pt-4">
                          <p className="text-white font-black italic text-xl tracking-tighter">${p.price.toLocaleString()}</p>
                          <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} className="text-[10px] font-black uppercase bg-[#b38728] text-black px-4 py-2 hover:brightness-110 transition-all">+ Loadout</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case Page.Bitcoin:
        return (
          <div className="max-w-7xl mx-auto px-4 py-16 animate-fade-in space-y-24">
            <div className="text-center space-y-6">
              <h2 className="text-7xl font-black italic gold-gradient uppercase tracking-tighter">PURCHASE BITCOIN</h2>
              <p className="text-gray-400 font-bold uppercase tracking-[0.3em] max-w-2xl mx-auto">
                Secure your tactical assets with absolute privacy. Using Bitcoin with Simplex & Abra.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
              <div className="space-y-12">
                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">STEP 1: INITIALIZE <span className="gold-gradient">ABRA</span></h3>
                  <div className="bg-[#0a0a0a] border-l-4 border-[#b38728] p-8 space-y-4">
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest leading-loose">
                      Open your Abra app to your portfolio view. Tap '+Add Money' at the bottom of your screen. Select 'Visa/Mastercard'.
                    </p>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="aspect-[3/4] bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-700 text-[10px] font-black">ABRA_UI_PORTFOLIO</div>
                      <div className="aspect-[3/4] bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-700 text-[10px] font-black">ADD_MONEY_PROMPT</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">STEP 2: <span className="gold-gradient">SIMPLEX</span> UPLINK</h3>
                  <div className="bg-[#0a0a0a] border-l-4 border-[#b38728] p-8 space-y-4 text-sm text-gray-400 font-bold uppercase tracking-widest leading-loose">
                    <p>Copy your Bitcoin (BTC) address. Tap 'Buy bitcoin through Simplex'. You will be redirected to a secure landing page outside the app.</p>
                    <div className="bg-black/50 p-6 border border-gray-900 text-[#b38728] text-[11px]">
                      NOTE: Simplex sets the conversion rate. Purchase limits: $50 - $20,000 USD.
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-12">
                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">STEP 3: SECURE <span className="gold-gradient">VERIFICATION</span></h3>
                  <div className="bg-[#0a0a0a] border-l-4 border-[#b38728] p-8 space-y-6">
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest leading-loose">
                      Enter billing information. Verify email via 'Simplex Support' and phone via SMS. Complete the 2FA protocols to proceed.
                    </p>
                    <div className="flex items-center gap-6 p-4 bg-black/40 border border-gray-800">
                       <i className="fas fa-envelope-open-text text-3xl text-[#b38728]"></i>
                       <span className="text-[10px] text-white font-black tracking-widest">EMAIL CONFIRMATION REQUIRED</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">STEP 4: FINAL <span className="gold-gradient">ACQUISITION</span></h3>
                  <div className="bg-[#0a0a0a] border-l-4 border-[#b38728] p-8 space-y-4">
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest leading-loose">
                      Enter your debit/credit details (Personal cards only). Do not close browser during authorization. Funds usually reflect within 30-60 minutes.
                    </p>
                    <div className="bg-red-900/10 border border-red-900/50 p-4 text-[10px] text-red-500 font-black">
                      WARNING: ONCE APPROVED, TRANSACTIONS CANNOT BE CANCELED.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#050505] border border-gray-800 p-12 text-center space-y-8">
               <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">FEE <span className="gold-gradient">STRUCTURE</span></h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                 <div className="p-6 border border-gray-900 bg-black">
                   <p className="text-[#b38728] font-black text-2xl mb-2">$10.00 FLAT FEE</p>
                   <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">On all BTC purchases below $200</p>
                 </div>
                 <div className="p-6 border border-gray-900 bg-black">
                   <p className="text-[#b38728] font-black text-2xl mb-2">4% VARIABLE FEE</p>
                   <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">On all BTC purchases above $201</p>
                 </div>
               </div>
               <div className="pt-8">
                 <a href="https://www.simplex.com/submit-a-ticket/" target="_blank" className="gold-bg text-black font-black px-12 py-4 uppercase text-xs tracking-widest hover:brightness-110 transition-all">Submit Support Ticket</a>
               </div>
            </div>
          </div>
        );

      case Page.HowToPay:
        return (
          <div className="max-w-7xl mx-auto px-4 py-12 md:py-24 animate-fade-in space-y-24 md:space-y-32">
            <div className="text-center space-y-8">
              <h2 className="text-6xl md:text-8xl font-black italic gold-gradient uppercase tracking-tighter">PAYMENT PROTOCOLS</h2>
              <div className="flex justify-center gap-6 md:gap-12 border-y border-gray-900 py-10">
                <div className="text-center">
                  <i className="fab fa-bitcoin text-4xl md:text-5xl text-[#b38728] mb-4"></i>
                  <p className="text-[9px] md:text-[10px] font-black uppercase text-white tracking-[0.3em]">Bitcoin Protocol</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20">
              <div className="space-y-8">
                <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest">Training Footage: Tactical Logistics</h4>
                <div className="video-container">
                  <iframe src="https://www.youtube.com/embed/jhcYRj3sQaQ" title="Logistics" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                </div>
              </div>
              <div className="space-y-8">
                <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest">Training Footage: Operational Readiness</h4>
                <div className="video-container">
                  <iframe src="https://www.youtube.com/embed/pTYLxGeLUEk" title="Readiness" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                </div>
              </div>
            </div>
          </div>
        );

      case Page.Contact:
        return (
          <div className="max-w-7xl mx-auto px-4 py-12 md:py-24 animate-fade-in space-y-24 md:space-y-32">
             <div className="text-center space-y-8">
              <h2 className="text-6xl md:text-8xl font-black italic gold-gradient uppercase tracking-tighter">ESTABLISH COMMS</h2>
              <p className="text-[#b38728] font-black text-[10px] md:text-xs tracking-[0.5em] uppercase">San Antonio Division Command</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24">
               <div className="bg-[#0a0a0a] border border-gray-900 p-8 md:p-12 space-y-10 shadow-2xl relative overflow-hidden">
                  <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">SECURE <span className="gold-gradient">TERMINAL</span></h3>
                  <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert("SIGNAL SENT"); }}>
                    <div className="space-y-4">
                      <input type="text" className="w-full bg-black border border-gray-800 p-4 text-white text-[10px] font-black focus:border-[#b38728] outline-none uppercase tracking-widest" placeholder="OPERATOR NAME" required />
                      <input type="email" className="w-full bg-black border border-gray-800 p-4 text-white text-[10px] font-black focus:border-[#b38728] outline-none uppercase tracking-widest" placeholder="EMAIL@SIGNAL.NET" required />
                      <textarea rows={6} className="w-full bg-black border border-gray-800 p-4 text-white text-[10px] font-black focus:border-[#b38728] outline-none uppercase tracking-widest resize-none" placeholder="TRANSMIT MESSAGE..." required></textarea>
                    </div>
                    <button type="submit" className="w-full gold-bg text-black font-black py-6 uppercase tracking-widest hover:brightness-110 shadow-2xl transition-all">Send Signal</button>
                  </form>
               </div>
               <div className="bg-[#050505] border-2 border-gray-900 p-1 relative shadow-2xl aspect-square overflow-hidden group">
                  <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d222351.48151528642!2d-98.67544026601446!3d29.433246231005884!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x865c58af04d00eaf%3A0x856e13b1022122!2sSan%20Antonio%2C%20TX!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0, filter: 'grayscale(1) invert(1) contrast(1.2)' }} 
                  allowFullScreen={true} 
                  loading="lazy" 
                ></iframe>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="text-center py-40 font-black uppercase text-2xl gold-gradient">Signal Lost... Return to Base.</div>;
    }
  };

  return (
    <div className="min-h-screen camo-bg selection:bg-[#b38728] selection:text-black">
      {isActionLoading && (
        <div className="fixed inset-0 bg-black z-[250] flex flex-col items-center justify-center backdrop-blur-md">
           <i className="fas fa-life-ring text-[8rem] md:text-[12rem] text-[#b38728] animate-revolver"></i>
           <p className="mt-12 text-[#b38728] font-black tracking-[1em] text-[10px] md:text-sm uppercase animate-pulse">Establishing Signal...</p>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 bg-black/98 z-[300] flex items-center justify-center p-4 backdrop-blur-2xl">
          <div className="bg-[#0a0a0a] border-2 border-[#b38728] max-w-2xl w-full p-8 md:p-12 space-y-10 shadow-[0_0_150px_rgba(179,135,40,0.4)] relative">
            <button onClick={() => setShowCheckout(false)} className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"><i className="fas fa-times text-2xl md:text-3xl"></i></button>
            <h3 className="text-4xl md:text-5xl font-black gold-gradient italic uppercase text-center tracking-tighter">CHECKOUT</h3>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
               {cart.length === 0 ? (
                 <p className="text-center py-10 text-gray-700 font-black uppercase tracking-widest italic">Inventory empty.</p>
               ) : cart.map((item, idx) => (
                 <div key={idx} className="flex justify-between text-[10px] md:text-xs font-black text-white uppercase border-b border-gray-800 pb-3">
                    <span className="truncate pr-4">{item.name}</span>
                    <span className="text-[#b38728] shrink-0">${item.price.toLocaleString()}</span>
                 </div>
               ))}
            </div>
            {cart.length > 0 && (
              <>
                <div className="flex justify-between font-black text-white text-2xl md:text-3xl pt-6 border-t border-gray-800 tracking-tighter">
                  <span>DUE:</span>
                  <span className="gold-gradient">${cart.reduce((s, i) => s + i.price, 0).toLocaleString()}</span>
                </div>
                <button 
                  onClick={() => { setShowCheckout(false); setCurrentPage(Page.HowToPay); }}
                  className="w-full gold-bg text-black font-black py-6 uppercase text-xs tracking-[0.2em] shadow-lg hover:scale-[1.02] transition-all"
                >
                  INITIALIZE BTC TRANSFER (15% OFF)
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="tactical-overlay min-h-screen flex flex-col">
        <Navbar 
          currentPage={currentPage} 
          setPage={(p) => { 
            setSelectedProduct(null); 
            setCurrentPage(p); 
            window.scrollTo(0,0);
          }} 
          cartCount={cart.length} 
          onCartClick={() => setShowCheckout(true)} 
        />
        <main className="flex-grow">{renderContent()}</main>
        
        <div className={`fixed bottom-6 right-6 z-[200] transition-all duration-500 ${isAiOpen ? 'w-[320px] md:w-[400px] h-[500px] md:h-[600px]' : 'w-16 h-16'}`}>
          {!isAiOpen ? (
            <button onClick={() => setIsAiOpen(true)} className="w-full h-full gold-bg rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all border-4 border-black group">
              <i className="fas fa-headset text-black text-2xl group-hover:animate-pulse"></i>
            </button>
          ) : (
            <div className="w-full h-full bg-[#0a0a0a] border-2 border-[#b38728] rounded-2xl overflow-hidden flex flex-col shadow-2xl">
              <div className="gold-bg p-5 flex justify-between items-center text-black">
                <h4 className="font-black text-xs uppercase tracking-widest italic">Tactical AI Agent</h4>
                <button onClick={() => setIsAiOpen(false)}><i className="fas fa-times-circle text-xl"></i></button>
              </div>
              <div ref={scrollRef} className="flex-grow p-5 overflow-y-auto space-y-5 bg-black/80 scrollbar-hide">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 text-[10px] md:text-[11px] font-bold tracking-tight uppercase ${m.role === 'user' ? 'bg-[#b38728] text-black rounded-l-xl rounded-tr-xl' : 'bg-gray-900 text-white border border-gray-800 rounded-r-xl rounded-tl-xl'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {isAiLoading && <div className="text-[#b38728] text-[9px] font-black uppercase animate-pulse flex items-center"><i className="fas fa-spinner fa-spin mr-2"></i> Thinking...</div>}
              </div>
              <div className="p-4 bg-black border-t border-gray-900 flex gap-2">
                <input 
                  value={aiInput} 
                  onChange={e => setAiInput(e.target.value)} 
                  onKeyPress={e => e.key === 'Enter' && handleAiMessage()} 
                  className="flex-grow bg-[#050505] border border-gray-800 p-3 text-white text-[10px] font-bold focus:border-[#b38728] outline-none uppercase tracking-widest" 
                  placeholder="Signal..." 
                />
                <button onClick={handleAiMessage} className="gold-bg px-4 text-black hover:brightness-110 transition-all"><i className="fas fa-paper-plane"></i></button>
              </div>
            </div>
          )}
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default App;
