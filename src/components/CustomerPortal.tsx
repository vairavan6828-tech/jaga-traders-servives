import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, Academy, SportsStore, Product, Notification, ServiceConfig, PickupDropDetails } from '../types';
import {
  Search, MapPin, Star, Calendar, Clock, ShoppingCart, User, Plus, Minus,
  Sparkles, ShieldCheck, ChevronRight, CheckCircle2, ChevronLeft, CreditCard,
  Gift, FileText, Bell, Check, X, Award, AlertCircle, Wrench, Dumbbell, Play, RefreshCw, Send, HelpCircle
} from 'lucide-react';

interface CustomerPortalProps {
  orders: Order[];
  academies: Academy[];
  stores: SportsStore[];
  products: Product[];
  notifications: Notification[];
  onRefresh: () => void;
  onRefreshNotifications: () => void;
}

export default function CustomerPortal({
  orders,
  academies,
  stores,
  products,
  notifications,
  onRefresh,
  onRefreshNotifications
}: CustomerPortalProps) {
  // Navigation states
  const [activeTab, setActiveTab] = useState<'home' | 'book' | 'discovery' | 'shop' | 'dashboard'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Shopping Cart state
  const [productCart, setProductCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [shoppingCartOpen, setShoppingCartOpen] = useState(false);

  // Restringing configurator state
  const [racketBrand, setRacketBrand] = useState('Yonex');
  const [racketModel, setRacketModel] = useState('Astrox 88D Pro');
  const [selectedStringBrand, setSelectedStringBrand] = useState('Yonex');
  const [selectedStringModel, setSelectedStringModel] = useState('BG80 Power');
  const [tensionMain, setTensionMain] = useState(25);
  const [tensionCross, setTensionCross] = useState(26);
  const [playerLevel, setPlayerLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Professional'>('Intermediate');
  const [playingPreference, setPlayingPreference] = useState<'Power' | 'Control' | 'Balanced' | 'Defensive' | 'Offensive'>('Balanced');
  const [additionalNotes, setWithAdditionalNotes] = useState('');

  // Surcharges / Promo
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);

  // Notification panel
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Booking / Checkout Wizard Step
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [justBookedOrder, setJustBookedOrder] = useState<Order | null>(null);

  // Address and pickup schedule fields
  const [billingName, setBillingName] = useState('Vairavan S');
  const [billingPhone, setBillingPhone] = useState('+91 94432 68281');
  const [billingEmail, setBillingEmail] = useState('vairavan6828@gmail.com');
  const [shippingAddress, setShippingAddress] = useState('142 Ground Floor, Race Course Road');
  const [shippingCity, setShippingCity] = useState('Coimbatore');
  const [shippingPincode, setShippingPincode] = useState('641018');
  const [pickupDate, setPickupDate] = useState('2026-06-04');
  const [pickupTime, setPickupTime] = useState('10:00 AM - 12:00 PM');
  const [deliveryPreference, setDeliveryPreference] = useState<'Standard Delivery' | 'Express Delivery' | 'Same-Day Service'>('Express Delivery');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Google Pay' | 'Credit Card' | 'Cash on Delivery'>('UPI');

  // Trigger mark read on opening notification dropdown
  const markNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/read', { method: 'POST' });
      onRefreshNotifications();
    } catch (err) {
      console.warn('Failed notifications mark read', err);
    }
  };

  const handleOpenNotificationMenu = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      markNotificationsRead();
    }
  };

  // String catalog with detailed analytics
  const availableStrings = [
    { brand: 'Yonex', model: 'BG80 Power', type: 'Repulsion Power', thickness: '0.68mm', price: 850, rating: 4.9, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' },
    { brand: 'Yonex', model: 'Exbolt 65', type: 'Durability Speed', thickness: '0.65mm', price: 900, rating: 4.8, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' },
    { brand: 'Yonex', model: 'Aerobite Hybrid', type: 'Heavy Control Bite', thickness: '0.67mm/0.61mm', price: 1100, rating: 4.9, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' },
    { brand: 'Yonex', model: 'BG65 Durability', type: 'Infinite Durability', thickness: '0.70mm', price: 550, rating: 4.6, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' },
    { brand: 'Li-Ning', model: 'No.1 Core', type: 'High Bounce Repulsion', thickness: '0.65mm', price: 800, rating: 4.7, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' },
    { brand: 'Victor', model: 'VBS-66 Nano', type: 'Clean Elastic Feedback', thickness: '0.66mm', price: 750, rating: 4.5, image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200' }
  ];

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'JAGA100') {
      setPromoApplied(true);
      setPromoDiscount(100);
    } else {
      alert('Invalid Promo Code. Try "JAGA100" to get ₹100 discount!');
    }
  };

  const calculateCustomizationPricing = () => {
    const stringData = availableStrings.find(s => s.model === selectedStringModel) || { price: 550 };
    const baseService = 350;
    const tierMultiplier = playerLevel === 'Professional' ? 1.5 :
                           playerLevel === 'Advanced' ? 1.25 :
                           playerLevel === 'Intermediate' ? 1.0 : 0.85;

    const deliveryCost = deliveryPreference === 'Express Delivery' ? 150 :
                         deliveryPreference === 'Same-Day Service' ? 250 : 60;

    let subtotal = Math.round(baseService * tierMultiplier) + stringData.price + deliveryCost;
    let discount = promoApplied ? 100 : 0;
    
    // Add cart product totals
    let productTotal = 0;
    productCart.forEach(item => {
      productTotal += item.product.price * item.quantity;
    });

    return {
      serviceLabor: Math.round(baseService * tierMultiplier),
      stringCost: stringData.price,
      deliveryCost,
      productTotal,
      subtotal: subtotal + productTotal,
      total: Math.max(0, subtotal + productTotal - discount),
      discount
    };
  };

  const priceMetrics = calculateCustomizationPricing();

  // Add marketplace item to cart
  const handleAddToCart = (product: Product) => {
    setProductCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setShoppingCartOpen(true);
  };

  const handleRemoveFromCart = (productId: string) => {
    setProductCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setProductCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  // Submit flow over REST Express Backend
  const handleCheckoutSubmit = async () => {
    setIsSubmittingBooking(true);
    try {
      const configPayload: ServiceConfig = {
        racketBrand,
        racketModel,
        stringBrand: selectedStringBrand,
        stringModel: selectedStringModel,
        tensionMain,
        tensionCross,
        playerLevel,
        playingPreference,
        additionalNotes
      };

      const pickupPayload: PickupDropDetails = {
        name: billingName,
        mobileNumber: billingPhone,
        email: billingEmail,
        address: shippingAddress,
        city: shippingCity,
        pincode: shippingPincode,
        preferredPickupDate: pickupDate,
        preferredPickupTime: pickupTime,
        deliveryPreference
      };

      const cartItemsPayload = productCart.map(item => ({
        id: item.product.id,
        name: item.product.name,
        category: item.product.category,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image
      }));

      const pricingPayload = {
        promoApplied,
        discount: priceMetrics.discount
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: configPayload,
          pickup: pickupPayload,
          cartItems: cartItemsPayload,
          pricing: pricingPayload,
          payment: {
            method: paymentMethod,
            promoApplied
          }
        })
      });

      if (res.ok) {
        const createdOrder = await res.json();
        setJustBookedOrder(createdOrder);
        setCheckoutStep(5); // Success step
        onRefresh(); // Refresh general state
        setProductCart([]); // clear cart
      } else {
        alert('Could not process racket reservation. Please double check values.');
      }
    } catch (err) {
      console.error('Error booking order:', err);
      alert('Network error connecting to Jaga Traders laboratory.');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="font-sans text-neutral-200 bg-brand-black min-h-screen relative" id="customer-portal-root">
      
      {/* HUD Header Bar */}
      <header className="bg-brand-charcoal border-b border-brand-light-grey/80 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30" id="client-lobby-header">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="golden-navy-neon font-display font-extrabold text-xl tracking-wider leading-none">JAGA TRADERS</span>
            <span className="hidden md:inline-block bg-brand-light-grey text-neutral-400 font-mono text-[9px] px-2 py-0.5 rounded leading-none font-semibold">PREMIUM LAB</span>
          </div>
          
          {/* Cover All India - Active ONLY in Coimbatore selection bar */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-black/80 border border-brand-light-grey/80 text-[10px] font-medium" title="National coverage selector">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-neutral-400 font-mono text-[9px]">Region:</span>
            <select
              value={shippingCity}
              onChange={(e) => {
                const selectedCity = e.target.value;
                if (selectedCity !== 'Coimbatore') {
                  alert(`📍 All India Coverage Notice:\nLive express collection slots are currently active exclusively in Coimbatore.\n\nServices in ${selectedCity} are launching soon! We locked your choice to Coimbatore to continue checkout seamlessly.`);
                  setShippingCity('Coimbatore');
                }
              }}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-[10px]"
            >
              <option value="Coimbatore" className="bg-brand-black text-white">Coimbatore (Live)</option>
              <option value="All over India" className="bg-brand-black text-white font-semibold" disabled>-- All Over India --</option>
              <option value="Chennai" className="bg-brand-black text-white">Chennai (Coming Soon)</option>
              <option value="Bangalore" className="bg-brand-black text-white">Bangalore (Coming Soon)</option>
              <option value="Mumbai" className="bg-brand-black text-white">Mumbai (Coming Soon)</option>
              <option value="Delhi" className="bg-brand-black text-white">Delhi (Coming Soon)</option>
            </select>
          </div>
        </div>

        {/* Floating Navigation Menu inside Header */}
        <nav className="hidden lg:flex items-center gap-6 text-xs uppercase font-medium tracking-widest text-neutral-400">
          <button onClick={() => setActiveTab('home')} className={`hover:text-neon-yellow transition-all ${activeTab === 'home' ? 'text-neon-yellow font-extrabold font-display' : ''}`}>Home</button>
          <button onClick={() => { setActiveTab('book'); setCheckoutStep(1); }} className={`hover:text-neon-yellow transition-all ${activeTab === 'book' ? 'text-neon-yellow font-extrabold font-display' : ''}`}>Stringer Configurator</button>
          <button onClick={() => setActiveTab('discovery')} className={`hover:text-neon-yellow transition-all ${activeTab === 'discovery' ? 'text-neon-yellow font-extrabold font-display' : ''}`}>Nearby Academies</button>
          <button onClick={() => setActiveTab('shop')} className={`hover:text-neon-yellow transition-all ${activeTab === 'shop' ? 'text-neon-yellow font-extrabold font-display' : ''}`}>Sports Marketplace</button>
          <button onClick={() => setActiveTab('dashboard')} className={`hover:text-neon-yellow transition-all ${activeTab === 'dashboard' ? 'text-neon-yellow font-extrabold font-display' : ''}`}>Dashboard Hub</button>
        </nav>

        {/* Right side interactions */}
        <div className="flex items-center gap-4">
          
          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={handleOpenNotificationMenu}
              className="p-2 bg-brand-grey border border-brand-light-grey hover:bg-brand-light-grey rounded-xl relative transition-all"
              id="notification-bell-btn"
            >
              <Bell className="w-4 h-4 text-neutral-100" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-neon-yellow w-4 h-4 rounded-full text-[9px] font-bold text-brand-black flex items-center justify-center animate-pulse border border-brand-black">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Menu overlay list */}
            {showNotifications && (
              <div className="absolute right-0 mt-2.5 w-80 bg-brand-charcoal border border-brand-light-grey rounded-2xl shadow-2xl p-4 space-y-3 z-50 glow-blue animate-fade-in" id="alerts-panel">
                <div className="flex justify-between items-center border-b border-brand-light-grey/80 pb-2">
                  <h4 className="font-display font-bold text-xs text-white">Live Operations Log</h4>
                  <button onClick={() => setShowNotifications(false)} className="text-neutral-500 hover:text-white"><X className="w-3.5 h-3.5" /></button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-2.5 bg-brand-black/40 hover:bg-brand-black border border-brand-light-grey/60 rounded-xl space-y-1 transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-neon-yellow font-semibold font-display">{n.title}</span>
                        <span className="text-[9px] text-neutral-500 font-mono">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-tight">{n.message}</p>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <div className="text-center py-6 text-xs text-neutral-500">No alerts on register.</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart Icon Trigger */}
          <button
            onClick={() => setShoppingCartOpen(true)}
            className="p-2 bg-brand-grey border border-brand-light-grey hover:bg-brand-light-grey rounded-xl flex items-center gap-1.5 transition-all text-xs"
            id="cart-overlay-trigger"
          >
            <ShoppingCart className="w-4 h-4 text-neutral-100" />
            <span className="font-mono text-neon-yellow font-bold">{productCart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </button>

          {/* Quick profile switch trigger */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 text-xs bg-neon-yellow/10 border border-neon-yellow/30 text-neon-yellow px-3.5 py-1.5 rounded-xl font-medium"
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden md:inline-block">Hi, Vairavan S</span>
          </button>
        </div>
      </header>

      {/* Main Canvas Segment */}
      <main className="pb-16" id="client-viewport">
        <AnimatePresence mode="wait">
          
          {/* ==========================================
              TAB: HOME (CINEMATIC)
              ========================================== */}
          {activeTab === 'home' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-12"
              key="tab-home"
            >
              {/* Hero Section */}
              <section className="relative h-[480px] flex items-center justify-center overflow-hidden border-b border-brand-light-grey bg-radial from-neutral-900 via-brand-black to-brand-black p-4">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1617529497471-9218633359c0?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-brand-black/90"></div>
                
                {/* Hero HUD Overlay styling */}
                <div className="text-center max-w-3xl space-y-6 relative z-10 p-6 glass-panel rounded-3xl glow-blue border-white/5">
                  <span className="text-neon-yellow font-mono text-xs tracking-widest uppercase inline-block bg-neon-yellow/10 border border-neon-yellow/20 px-3 py-1 rounded-full">
                    Precise Mechanics • Tournament Calibration
                  </span>
                  <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white uppercase neon-gradient-title">
                    The Ultimate Restringing Ecosystem
                  </h1>
                  <p className="text-sm md:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed">
                    Restore high rebound power. Custom Yonex Protech 8 digital calibrations, stenciling, expert frame diagnostics, and swift door-to-door transits in Coimbatore.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => { setActiveTab('book'); setCheckoutStep(1); }}
                      className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black py-3 px-6 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider transition-all scale-100 active:scale-95 glow-yellow flex items-center gap-1.5 cursor-pointer"
                      id="hero-book-btn"
                    >
                      <Sparkles className="w-4 h-4 text-brand-black" />
                      <span>Configure Setup</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('discovery')}
                      className="bg-brand-grey hover:bg-brand-light-grey border border-brand-light-grey py-3 px-6 rounded-xl text-neutral-300 hover:text-white font-medium text-xs tracking-wider transition-all"
                    >
                      Browse Academies
                    </button>
                  </div>
                </div>
              </section>

              {/* Service Categories Grid */}
              <section className="max-w-6xl mx-auto px-4 space-y-6">
                <div className="text-center md:text-left space-y-1">
                  <span className="text-electric-blue font-mono font-bold text-xs uppercase tracking-wider">Calibration Services</span>
                  <h2 className="font-display font-bold text-2xl tracking-tight">Tailored Badminton Services</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" id="home-service-categories">
                  {[
                    { id: 'book_restring', label: 'Racket Restringing', desc: 'Electronic pullers', icon: Wrench, color: 'text-neon-yellow border-neon-yellow/35 bg-neon-yellow/5' },
                    { id: 'string_replace', label: 'String Replacement', desc: 'Yonex BG core matching', icon: Sparkles, color: 'text-electric-blue border-electric-blue/30 bg-electric-blue/5' },
                    { id: 'grip_replace', label: 'Grip Wrapping', desc: 'Super tack wrappers', icon: Dumbbell, color: 'text-purple-400 border-purple-400/30 bg-purple-400/5' },
                    { id: 'frame_repair', label: 'Frame Alignments', desc: 'Cold welding repairs', icon: Award, color: 'text-rose-400 border-rose-400/30 bg-rose-400/5' },
                    { id: 'maintenance', label: 'Tech Maintenance', desc: 'Grommets replacement', icon: CheckCircle2, color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
                    { id: 'customization', label: 'Balancing Tuner', desc: 'Lead weight additions', icon: Play, color: 'text-amber-400 border-amber-400/30 bg-amber-400/5' }
                  ].map((category) => (
                    <button
                      key={category.id}
                      onClick={() => { setActiveTab('book'); setCheckoutStep(1); }}
                      className={`border p-4.5 rounded-2xl text-center space-y-3 cursor-pointer hover:scale-[1.03] transition-all flex flex-col items-center justify-between h-40 ${category.color}`}
                    >
                      <category.icon className="w-8 h-8 opacity-90" />
                      <div>
                        <h4 className="font-display font-bold text-xs text-white leading-tight">{category.label}</h4>
                        <p className="text-[10px] text-neutral-400 mt-1 leading-none">{category.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Popular setups & Featured items */}
              <section className="bg-brand-charcoal py-12 border-y border-brand-light-grey">
                <div className="max-w-6xl mx-auto px-4 space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-neon-yellow font-mono text-xs uppercase block">Recommended Setups</span>
                      <h3 className="font-display font-bold text-xl">Popular String Configurations</h3>
                    </div>
                    <button onClick={() => { setActiveTab('book'); }} className="text-xs text-electric-blue hover:underline flex items-center gap-1 font-medium">
                      <span>Launcher Restringing Console</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="home-setups">
                    {[
                      { title: 'The Power Sledge combo', string: 'Yonex BG80 Power (26 LBS)', benefit: 'Repulsion smash speed + hard snap feedback', level: 'Advanced to Elite', pricing: '₹850 labor inclusive', bg: 'border-l-4 border-neon-yellow' },
                      { title: 'The Crisp Touch layout', string: 'Yonex Exbolt 65 (24 LBS)', benefit: '0.65mm micro durability check + control bite', level: 'Club Level', pricing: '₹900 labor inclusive', bg: 'border-l-4 border-electric-blue' },
                      { title: 'The Hybrid Double calibration', string: 'Aerobite Boost Setup (28 LBS)', benefit: 'Polyurethane coating on Mains for raw spin cut', level: 'Professional Athletes', pricing: '₹1100 labor inclusive', bg: 'border-l-4 border-purple-400' }
                    ].map((setup, idx) => (
                      <div key={idx} className={`bg-brand-black p-5 rounded-2xl border border-brand-light-grey/80 space-y-3 ${setup.bg}`}>
                        <span className="text-[10px] text-neutral-400 uppercase font-mono bg-brand-light-grey px-2 py-0.5 rounded w-max block">
                          {setup.level}
                        </span>
                        <h4 className="font-display font-bold text-sm text-neutral-100">{setup.title}</h4>
                        <p className="text-xs text-neutral-300 font-mono text-neon-yellow">{setup.string}</p>
                        <p className="text-xs text-neutral-400">{setup.benefit}</p>
                        <p className="text-xs text-neutral-500 font-bold border-t border-brand-light-grey/40 pt-2">{setup.pricing}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Swiggy-Style Nearby Discovery Row Preview */}
              <section className="max-w-6xl mx-auto px-4 space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-purple-400 font-mono text-xs uppercase block">Nearby Discovery</span>
                    <h3 className="font-display font-bold text-xl">Top Academies & Certified Restring Shops</h3>
                  </div>
                  <button onClick={() => { setActiveTab('discovery'); }} className="text-xs text-electric-blue hover:underline">
                    View Complete GPS Map
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="home-discovery-previews">
                  {/* Select Academy card */}
                  <div className="bg-brand-charcoal border border-brand-light-grey/80 p-5 rounded-2xl flex gap-4 hover:border-neon-yellow/30 transition-all cursor-pointer" onClick={() => setActiveTab('discovery')}>
                    <img src={academies[0]?.image} className="w-20 h-20 md:w-28 md:h-28 rounded-xl object-cover flex-shrink-0" alt="" />
                    <div className="space-y-1.5 flex-1 select-none">
                      <div className="flex items-center gap-1 bg-neon-yellow/10 border border-neon-yellow/20 px-2 py-0.5 rounded text-[9px] text-neon-yellow w-max uppercase font-semibold font-mono">
                        <Award className="w-3 h-3" />
                        <span>Elite Training Spot</span>
                      </div>
                      <h4 className="font-display font-bold text-sm md:text-base text-white">{academies[0]?.name}</h4>
                      <p className="text-[11px] text-neutral-400">{academies[0]?.location}</p>
                      <div className="flex items-center gap-3 text-xs pt-1">
                        <span className="text-neon-yellow font-bold flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-current" /> {academies[0]?.rating}</span>
                        <span className="text-neutral-500 font-mono">{academies[0]?.distance} away</span>
                      </div>
                    </div>
                  </div>

                  {/* Select Store card */}
                  <div className="bg-brand-charcoal border border-brand-light-grey/80 p-5 rounded-2xl flex gap-4 hover:border-electric-blue/30 transition-all cursor-pointer" onClick={() => setActiveTab('discovery')}>
                    <img src={stores[0]?.image} className="w-20 h-20 md:w-28 md:h-28 rounded-xl object-cover flex-shrink-0" alt="" />
                    <div className="space-y-1.5 flex-1 select-none">
                      <div className="flex items-center gap-1 bg-electric-blue/10 border border-electric-blue/20 px-2 py-0.5 rounded text-[9px] text-electric-blue w-max uppercase font-semibold font-mono">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Yonex Certified Lab</span>
                      </div>
                      <h4 className="font-display font-bold text-sm md:text-base text-white">{stores[0]?.name}</h4>
                      <p className="text-[11px] text-neutral-400">Services: {stores[0]?.availableServices.slice(0, 2).join(', ')}</p>
                      <div className="flex items-center gap-3 text-xs pt-1">
                        <span className="text-neon-yellow font-bold flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-current" /> {stores[0]?.rating}</span>
                        <span className="text-neutral-500 font-mono">{stores[0]?.distance} away</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Why choose us banner */}
              <section className="bg-brand-charcoal py-10 border-t border-brand-light-grey">
                <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-neon-yellow/10 border border-neon-yellow/20 text-neon-yellow flex items-center justify-center mx-auto text-sm font-bold">1</div>
                    <h5 className="font-bold text-white text-sm">Yonex-Certified Technicians</h5>
                    <p className="text-xs text-neutral-400">Calibration checked on industrial electronic string pulling machinery.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-electric-blue/10 border border-electric-blue/20 text-electric-blue flex items-center justify-center mx-auto text-sm font-bold">2</div>
                    <h5 className="font-bold text-white text-sm">Genuine String Stocks</h5>
                    <p className="text-xs text-neutral-450">Guaranteed 100% genuine string structures directly imported.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 text-purple-400 flex items-center justify-center mx-auto text-sm font-bold">3</div>
                    <h5 className="font-bold text-white text-sm">Express Transit Support</h5>
                    <p className="text-xs text-neutral-400">Live tracker-enabled courier assigned to collect racket from your doorstep.</p>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* ==========================================
              TAB: RESTRICTION/STRING CONFIGURATOR WIZARD (Swiggy / Amazon styled Step wizard)
              ========================================== */}
          {activeTab === 'book' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="max-w-4xl mx-auto px-4 py-8 space-y-8"
              key="tab-book"
            >
              {/* Wizard Nav Steps UI */}
              <div className="flex justify-between items-center bg-brand-charcoal border border-brand-light-grey/80 p-4 rounded-2xl shadow-xl">
                {[
                  { num: 1, title: 'Racket & Strings' },
                  { num: 2, title: 'Pickup Schedule' },
                  { num: 3, title: 'Overview Review' },
                  { num: 4, title: 'Secure Payment' },
                  { num: 5, title: 'Success!' }
                ].map((step) => (
                  <div key={step.num} className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono border ${
                      checkoutStep === step.num
                        ? 'bg-neon-yellow text-brand-black border-neon-yellow'
                        : checkoutStep > step.num
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-900/50'
                        : 'bg-brand-grey text-neutral-500 border-brand-light-grey'
                    }`}>
                      {checkoutStep > step.num ? <Check className="w-4 h-4" /> : step.num}
                    </div>
                    <span className={`hidden md:inline-block text-xs font-display font-medium ${
                      checkoutStep === step.num ? 'text-white font-bold' : 'text-neutral-500'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                ))}
              </div>

              {/* Wizard Content container */}
              <div className="bg-brand-charcoal border border-brand-light-grey p-6 rounded-2xl shadow-2xl relative overflow-hidden">
                
                {/* STEP 1: Racket Configuration */}
                {checkoutStep === 1 && (
                  <div className="space-y-6" id="racket-strings-config">
                    <div className="border-b border-brand-light-grey pb-3">
                      <h3 className="font-display font-bold text-lg text-white">Racket Frame & String Calibrations</h3>
                      <p className="text-xs text-neutral-400">Submit parameters to customize high-performance rebound power.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Brand and Model */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs uppercase font-mono tracking-wider text-neutral-400">Racket Brand</label>
                          <select
                            value={racketBrand}
                            onChange={(e) => setRacketBrand(e.target.value)}
                            className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-neon-yellow transition-all"
                          >
                            <option value="Yonex">Yonex (Japan precision)</option>
                            <option value="Li-Ning">Li-Ning (Carbon core)</option>
                            <option value="Victor">Victor (Speed tech)</option>
                            <option value="Apacs">Apacs (Economic extreme)</option>
                            <option value="Babolat">Babolat (French design)</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs uppercase font-mono tracking-wider text-neutral-400">Racket Frame Model</label>
                          <input
                            type="text"
                            value={racketModel}
                            onChange={(e) => setRacketModel(e.target.value)}
                            placeholder="E.g., Astrox 100 ZZ / Halbertec 8000"
                            className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-neon-yellow transition-all"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-xs uppercase font-mono tracking-wider text-neutral-400">Player Level</label>
                            <select
                              value={playerLevel}
                              onChange={(e) => setPlayerLevel(e.target.value as any)}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-neon-yellow"
                            >
                              <option value="Beginner">Beginner (18-21 lbs advice)</option>
                              <option value="Intermediate">Intermediate (22-25 lbs advice)</option>
                              <option value="Advanced">Advanced (26-29 lbs advice)</option>
                              <option value="Professional">Professional (30-36 lbs extreme)</option>
                            </select>
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs uppercase font-mono tracking-wider text-neutral-400">Playing Preference</label>
                            <select
                              value={playingPreference}
                              onChange={(e) => setPlayingPreference(e.target.value as any)}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-neon-yellow"
                            >
                              <option value="Balanced">Balanced play</option>
                              <option value="Power">Power (Heavy head smashes)</option>
                              <option value="Control">Control (Tight net shots)</option>
                              <option value="Defensive">Defensive maneuvers</option>
                              <option value="Offensive">Offensive rapid speed</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* String Core selection list */}
                      <div className="space-y-4">
                        <label className="text-xs uppercase font-mono tracking-wider text-neutral-400 block">Select Premium Core String</label>
                        <div className="grid grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
                          {availableStrings.map((s) => (
                            <button
                              key={s.model}
                              type="button"
                              onClick={() => { setSelectedStringBrand(s.brand); setSelectedStringModel(s.model); }}
                              className={`border p-3 rounded-xl hover:scale-[1.01] transition-all flex flex-col justify-between items-start text-left h-28 cursor-pointer ${
                                selectedStringModel === s.model
                                  ? 'border-neon-yellow bg-neon-yellow/5'
                                  : 'border-brand-light-grey bg-brand-black/40'
                              }`}
                            >
                              <div className="w-full flex justify-between items-center">
                                <span className="text-[10px] uppercase font-mono text-neutral-550">{s.brand}</span>
                                {selectedStringModel === s.model && <Check className="w-3.5 h-3.5 text-neon-yellow" />}
                              </div>
                              <div>
                                <h4 className="font-bold text-xs text-white leading-tight mt-1">{s.model}</h4>
                                <p className="text-[9px] text-neutral-400 mt-0.5 font-mono">{s.type}</p>
                              </div>
                              <span className="text-xs font-mono font-extrabold text-neon-yellow mt-1">₹{s.price}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Dual Sliders for Tension */}
                    <div className="bg-brand-black/40 border border-brand-light-grey/60 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <label className="uppercase font-mono text-neutral-400">Main Tension (Horizontal LBS)</label>
                          <span className="font-mono text-neon-yellow font-extrabold bg-neon-yellow/10 px-2 py-0.5 rounded border border-neon-yellow/20">
                            {tensionMain} LBS
                          </span>
                        </div>
                        <input
                          type="range"
                          min="18"
                          max="36"
                          value={tensionMain}
                          onChange={(e) => setTensionMain(Number(e.target.value))}
                          className="w-full accent-neon-yellow h-1 bg-brand-light-grey rounded-lg"
                        />
                        <p className="text-[10px] text-neutral-500">Tension checks balance head frame alignment dynamics.</p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <label className="uppercase font-mono text-neutral-400">Cross Tension (Vertical LBS)</label>
                          <span className="font-mono text-neon-yellow font-extrabold bg-neon-yellow/10 px-2 py-0.5 rounded border border-neon-yellow/20">
                            {tensionCross} LBS
                          </span>
                        </div>
                        <input
                          type="range"
                          min="18"
                          max="36"
                          value={tensionCross}
                          onChange={(e) => setTensionCross(Number(e.target.value))}
                          className="w-full accent-neon-yellow h-1 bg-brand-light-grey rounded-lg"
                        />
                        <p className="text-[10px] text-neutral-400 font-sans italic text-electric-blue">
                          Pro Advice: Keep cross tension 1-2 lbs higher than main to maintain racket shape.
                        </p>
                      </div>
                    </div>

                    {/* Special instruction text */}
                    <div className="space-y-2">
                      <label className="text-xs uppercase font-mono text-neutral-400">Custom Labor instructions (Knot structure / ink stencils)</label>
                      <input
                        type="text"
                        value={additionalNotes}
                        onChange={(e) => setWithAdditionalNotes(e.target.value)}
                        placeholder="E.g., Please apply white stencil logo. Enforce standard Pro knots."
                        className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-neon-yellow"
                      />
                    </div>

                    {/* Step Controls */}
                    <div className="flex justify-between border-t border-brand-light-grey pt-4">
                      <span className="text-xs text-neutral-500 font-mono mt-2">Stage 1 of 4</span>
                      <button
                        onClick={() => setCheckoutStep(2)}
                        className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black px-6 py-2.5 rounded-xl font-display font-semibold text-xs tracking-wider uppercase transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <span>Schedule Pickup</span>
                        <ChevronRight className="w-4 h-4 text-brand-black" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Address and Pickup Date */}
                {checkoutStep === 2 && (
                  <div className="space-y-6" id="pickup-management-section">
                    <div className="border-b border-brand-light-grey pb-3">
                      <h3 className="font-display font-bold text-lg text-white">Pickup Location & Logistics</h3>
                      <p className="text-xs text-neutral-400">Submit parameters to customize home transit schedules.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Address detail form */}
                      <div className="space-y-4">
                        <h4 className="text-xs uppercase font-mono tracking-wider text-neon-yellow">Shipping details</h4>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-mono text-neutral-400">Full Name</label>
                          <input
                            type="text"
                            value={billingName}
                            onChange={(e) => setBillingName(e.target.value)}
                            className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-neon-yellow"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase font-mono text-neutral-400">Email Address</label>
                            <input
                              type="email"
                              value={billingEmail}
                              onChange={(e) => setBillingEmail(e.target.value)}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-neon-yellow"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase font-mono text-neutral-400">Mobile Number</label>
                            <input
                              type="text"
                              value={billingPhone}
                              onChange={(e) => setBillingPhone(e.target.value)}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-neon-yellow"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-mono text-neutral-400">Complete Address</label>
                          <input
                            type="text"
                            value={shippingAddress}
                            onChange={(e) => setShippingAddress(e.target.value)}
                            className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-neon-yellow"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase font-mono text-neutral-400">City (Active: Coimbatore)</label>
                            <select
                              value={shippingCity}
                              onChange={(e) => {
                                const selectedCity = e.target.value;
                                if (selectedCity !== 'Coimbatore') {
                                  alert(`📍 All India Coverage Notice:\nLive express collection slots are currently active exclusively in Coimbatore.\n\nServices in ${selectedCity} are launching soon! We locked your choice to Coimbatore to continue checkout.`);
                                  setShippingCity('Coimbatore');
                                }
                              }}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-neon-yellow cursor-pointer"
                            >
                              <option value="Coimbatore">Coimbatore (Active)</option>
                              <option value="Chennai">Chennai (Onboarding)</option>
                              <option value="Bangalore">Bangalore (Onboarding)</option>
                              <option value="Mumbai">Mumbai (Onboarding)</option>
                              <option value="Delhi">Delhi (Onboarding)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase font-mono text-neutral-400">Pincode</label>
                            <input
                              type="text"
                              value={shippingPincode}
                              onChange={(e) => setShippingPincode(e.target.value)}
                              className="w-full bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Date details and logistics */}
                      <div className="space-y-4">
                        <h4 className="text-xs uppercase font-mono tracking-wider text-neon-yellow font-bold">Courier & Slot Preference</h4>
                        
                        {/* Interactive Date Selectors */}
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-mono text-neutral-400 block">Select Preferred Date</label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {[
                              { date: '2026-06-04', label: 'Tomorrow (June 4)', desc: 'Thursday' },
                              { date: '2026-06-05', label: 'Friday (June 5)', desc: 'Fast Track' },
                              { date: '2026-06-06', label: 'Saturday (June 6)', desc: 'Weekend Tech' },
                              { date: '2026-06-08', label: 'Monday (June 8)', desc: 'Premium Slot' },
                              { date: '2026-06-09', label: 'Tuesday (June 9)', desc: 'Express Slot' },
                              { date: '2026-06-10', label: 'Wednesday (June 10)', desc: 'Budget Slot' }
                            ].map((slot) => (
                              <button
                                key={slot.date}
                                type="button"
                                onClick={() => setPickupDate(slot.date)}
                                className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                  pickupDate === slot.date
                                    ? 'border-neon-yellow bg-neon-yellow/10 text-white font-bold'
                                    : 'border-brand-light-grey/80 bg-brand-black/40 text-neutral-300 hover:bg-brand-light-grey'
                                }`}
                              >
                                <span className="text-[10px] font-bold font-display">{slot.label}</span>
                                <span className="text-[8px] text-neutral-500 mt-0.5 block font-mono">{slot.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Time Slot Picker */}
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-mono text-neutral-400 block">Select Hour Window (Slots)</label>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-center">
                            {[
                              { val: '08:00 AM - 10:00 AM', label: '08:00 AM - 10:00 AM', tag: 'Early Morning' },
                              { val: '10:00 AM - 12:00 PM', label: '10:00 AM - 12:00 PM', tag: 'Premium Morning' },
                              { val: '12:00 PM - 02:00 PM', label: '12:00 PM - 02:00 PM', tag: 'Lunch Hour' },
                              { val: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM', tag: 'Afternoon' },
                              { val: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM', tag: 'Late Afternoon' },
                              { val: '06:00 PM - 08:00 PM', label: '06:00 PM - 08:00 PM', tag: 'Prime Evening' }
                            ].map((slot) => (
                              <button
                                key={slot.val}
                                type="button"
                                onClick={() => setPickupTime(slot.val)}
                                className={`py-1.5 px-2 rounded-xl border text-[10px] transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                                  pickupTime === slot.val
                                    ? 'border-electric-blue bg-electric-blue/10 text-white font-bold font-mono'
                                    : 'border-brand-light-grey/80 bg-brand-black/40 text-neutral-300 hover:bg-brand-light-grey'
                                }`}
                              >
                                <span className="font-mono text-[9px]">{slot.label}</span>
                                <span className={`text-[7px] tracking-wide uppercase px-1 rounded ${
                                  pickupTime === slot.val ? 'bg-electric-blue/20 text-electric-blue' : 'text-neutral-500 bg-brand-light-grey/30'
                                }`}>{slot.tag}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-[10px] uppercase font-mono text-neutral-400 block">Transit Speed Tier</label>
                          {[
                            { id: 'Standard Delivery', price: '₹60', desc: 'Ships 2-3 standard working days' },
                            { id: 'Express Delivery', price: '₹150', desc: 'Secure transit next-day guaranteed. Thermal shielding bag included.' },
                            { id: 'Same-Day Service', price: '₹250', desc: 'Urgent Coimbatore central dispatch. Handover done within 8 hours.' }
                          ].map((tier) => (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setDeliveryPreference(tier.id as any)}
                              className={`w-full border p-3 rounded-xl hover:scale-[1.005] transition-all text-left flex justify-between items-center cursor-pointer ${
                                deliveryPreference === tier.id
                                  ? 'border-electric-blue bg-electric-blue/5'
                                  : 'border-brand-light-grey bg-brand-black/40'
                              }`}
                            >
                              <div>
                                <h5 className="font-bold text-xs text-white">{tier.id}</h5>
                                <p className="text-[10px] text-neutral-400 mt-0.5">{tier.desc}</p>
                              </div>
                              <span className="font-mono text-xs font-extrabold text-electric-blue">{tier.price}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Step Controls */}
                    <div className="flex justify-between border-t border-brand-light-grey/80 pt-4">
                      <button
                        onClick={() => setCheckoutStep(1)}
                        className="bg-brand-grey border border-brand-light-grey text-neutral-300 hover:text-white px-5 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Strings Setup</span>
                      </button>
                      <button
                        onClick={() => setCheckoutStep(3)}
                        className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black px-6 py-2.5 rounded-xl font-display font-semibold text-xs uppercase transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <span>Check Setup Summary</span>
                        <ChevronRight className="w-4 h-4 text-brand-black" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Review summary */}
                {checkoutStep === 3 && (
                  <div className="space-y-6" id="review-setup-restring">
                    <div className="border-b border-brand-light-grey pb-3">
                      <h3 className="font-display font-bold text-lg text-white">Review Summary & Auxiliary Specs</h3>
                      <p className="text-xs text-neutral-400">Ensure values are correct before dynamic calibrations.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Restring Summary */}
                      <div className="bg-brand-black/50 border border-brand-light-grey/80 p-5 rounded-2xl space-y-4">
                        <span className="text-[10px] uppercase font-mono text-neon-yellow tracking-widest block">Racket Configured Specifications</span>
                        
                        <div className="space-y-2 text-xs text-neutral-300">
                          <div><span className="text-neutral-500 font-mono">FRAME:</span> <strong className="text-white text-sm">{racketBrand} {racketModel}</strong></div>
                          <div><span className="text-neutral-500 font-mono">STRING MODEL:</span> <strong className="text-white">{selectedStringBrand} {selectedStringModel}</strong></div>
                          <div><span className="text-neutral-500 font-mono">TENSION APPLIED:</span> <strong className="text-neon-yellow text-sm font-mono">{tensionMain} / {tensionCross} LBS</strong></div>
                          <div><span className="text-neutral-500 font-mono">PREFS / LEVEL:</span> <strong className="text-white">{playingPreference} • {playerLevel}</strong></div>
                          {additionalNotes && (
                            <div className="bg-[#111] p-2.5 rounded border border-neutral-800 text-[11px] mt-1 italic text-neutral-400">
                              "Notes: {additionalNotes}"
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Product Cart inside Review */}
                      <div className="bg-brand-black/50 border border-brand-light-grey/80 p-5 rounded-2xl space-y-4">
                        <span className="text-[10px] uppercase font-mono text-electric-blue tracking-widest block">Linked Marketplace items ({productCart.length})</span>
                        
                        <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
                          {productCart.map((item) => (
                            <div key={item.product.id} className="flex gap-3 justify-between items-center text-xs">
                              <img src={item.product.image} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt="" />
                              <div className="flex-1">
                                <h5 className="font-bold text-white line-clamp-1">{item.product.name}</h5>
                                <p className="text-[10px] text-neutral-400">Qty: {item.quantity} | ₹{item.product.price} each</p>
                              </div>
                              <span className="font-mono text-white font-extrabold">₹{item.product.price * item.quantity}</span>
                            </div>
                          ))}
                          {productCart.length === 0 && (
                            <div className="text-center py-6 text-xs text-neutral-500 italic pr-4">
                              No marketplace goods linked. Restringing Labor is standalone.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Step Controls */}
                    <div className="flex justify-between border-t border-brand-light-grey/80 pt-4">
                      <button
                        onClick={() => setCheckoutStep(2)}
                        className="bg-brand-grey border border-brand-light-grey text-neutral-300 hover:text-white px-5 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Logistics Address</span>
                      </button>
                      <button
                        onClick={() => setCheckoutStep(4)}
                        className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black px-6 py-2.5 rounded-xl font-display font-semibold text-xs tracking-wider uppercase transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <span>Checkout Secure Package</span>
                        <ChevronRight className="w-4 h-4 text-brand-black" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: Financial Payment Selector */}
                {checkoutStep === 4 && (
                  <div className="space-y-6" id=" checkout-secure-payment">
                    <div className="border-b border-brand-light-grey pb-3">
                      <h3 className="font-display font-bold text-lg text-white">Payment Options & Promotional Coupons</h3>
                      <p className="text-xs text-neutral-400">Secure sports-tech gateways integration simulation.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left: Financial summary bill */}
                      <div className="bg-brand-black/50 border border-brand-light-grey/80 p-5 rounded-2xl space-y-4">
                        <span className="text-[10px] uppercase font-mono text-neon-yellow tracking-widest block">Receipt Specifications</span>
                        
                        <div className="space-y-2.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Racket restringing labor ({playerLevel} multiplier):</span>
                            <span className="font-mono text-white">₹{priceMetrics.serviceLabor}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Core String wire ({selectedStringBrand} {selectedStringModel}):</span>
                            <span className="font-mono text-white">₹{priceMetrics.stringCost}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Express delivery & thermal protect bag charge:</span>
                            <span className="font-mono text-white">₹{priceMetrics.deliveryCost}</span>
                          </div>
                          {priceMetrics.productTotal > 0 && (
                            <div className="flex justify-between text-electric-blue">
                              <span>Marketplace inventory total:</span>
                              <span className="font-mono">₹{priceMetrics.productTotal}</span>
                            </div>
                          )}
                          {promoApplied && (
                            <div className="flex justify-between text-neon-yellow font-bold">
                              <span>Promo couponApplied (JAGA100):</span>
                              <span className="font-mono">-₹{priceMetrics.discount}</span>
                            </div>
                          )}
                          
                          <div className="border-t border-brand-light-grey/80 pt-3 flex justify-between text-sm">
                            <strong className="text-neutral-200">Total payable (inclusive taxes):</strong>
                            <strong className="font-mono text-neon-yellow text-base font-extrabold text-lg">₹{priceMetrics.total}</strong>
                          </div>
                        </div>

                        {/* Promo application trigger */}
                        <div className="space-y-2 pt-2 border-t border-brand-light-grey/40">
                          <label className="text-[10px] uppercase font-mono text-neutral-400">Apply Promo Code</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              placeholder="Try JAGA100..."
                              className="flex-1 bg-brand-black border border-brand-light-grey rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={handleApplyPromo}
                              className="bg-brand-light-grey text-neutral-200 hover:text-white hover:bg-brand-grey px-4 rounded-xl text-xs transition-all"
                            >
                              Apply
                            </button>
                          </div>
                          {promoApplied && (
                            <p className="text-[10px] text-neon-yellow flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>₹100 Cash discount applied! Code: JAGA100</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: Payment Modes selection list */}
                      <div className="space-y-4">
                        <label className="text-xs uppercase font-mono tracking-wider text-neutral-400 block">Select Gateways</label>
                        {[
                          { id: 'UPI', desc: 'Google Pay, PhonePe, Paytm, BHIM' },
                          { id: 'Credit Card', desc: 'Secure visa, mastercard, checkout' },
                          { id: 'Cash on Delivery', desc: 'Collect on racket transit handoff' }
                        ].map((method) => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id as any)}
                            className={`w-full border p-3.5 rounded-xl hover:scale-[1.005] transition-all text-left flex justify-between items-center cursor-pointer ${
                              paymentMethod === method.id
                                ? 'border-neon-yellow bg-neon-yellow/5'
                                : 'border-brand-light-grey bg-brand-black/40'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <CreditCard className="w-4 h-4 text-neutral-400" />
                              <div>
                                <h5 className="font-bold text-xs text-white">{method.id}</h5>
                                <p className="text-[10px] text-neutral-400 mt-0.5">{method.desc}</p>
                              </div>
                            </div>
                            {paymentMethod === method.id && (
                              <div className="w-4 h-4 rounded-full bg-neon-yellow text-brand-black flex items-center justify-center">
                                <Check className="w-3 h-3 text-brand-black font-extrabold" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Step Controls */}
                    <div className="flex justify-between border-t border-brand-light-grey/80 pt-4">
                      <button
                        onClick={() => setCheckoutStep(3)}
                        className="bg-brand-grey border border-brand-light-grey text-neutral-300 hover:text-white px-5 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all"
                        disabled={isSubmittingBooking}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Specs Review</span>
                      </button>
                      <button
                        onClick={handleCheckoutSubmit}
                        className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black px-8 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all scale-100 active:scale-95 flex items-center gap-1.5 cursor-pointer glow-yellow"
                        disabled={isSubmittingBooking}
                        id="submit-checkout-btn"
                      >
                        {isSubmittingBooking ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Processing Calibrations...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4 text-brand-black" />
                            <span>Book & Calibrate Setup</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: Success state */}
                {checkoutStep === 5 && justBookedOrder && (
                  <div className="text-center py-8 space-y-6" id="checkout-success-view">
                    <div className="w-16 h-16 rounded-full bg-neon-yellow/10 border border-neon-yellow/30 flex items-center justify-center mx-auto glow-yellow">
                      <CheckCircle2 className="w-10 h-10 text-neon-yellow" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display font-extrabold text-2xl text-white tracking-tight uppercase">Order Registered successfully!</h3>
                      <p className="text-sm text-neutral-300 max-w-lg mx-auto">
                        Hi <strong>{justBookedOrder.customerName}</strong>, your Astrox calibration specifications have been locked in Coimbatore restringing database.
                      </p>
                      <p className="text-xs text-neutral-450 font-mono">Invoice reference: {justBookedOrder.invoiceNumber}</p>
                    </div>

                    {/* Highlight ticket cards */}
                    <div className="bg-brand-black/50 border border-brand-light-grey/80 max-w-sm mx-auto p-4.5 rounded-xl space-y-3.5 text-xs text-left">
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Document ID:</span>
                        <strong className="text-white">{justBookedOrder.id.toUpperCase()}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Tension lock:</span>
                        <strong className="text-neon-yellow font-mono">{justBookedOrder.config.tensionMain} x {justBookedOrder.config.tensionCross} LBS</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Core string wire:</span>
                        <strong className="text-white">{justBookedOrder.config.stringModel}</strong>
                      </div>
                      <div className="flex justify-between border-t border-brand-light-grey/40 pt-2 text-neutral-300">
                        <span>Courier arrival slot:</span>
                        <strong className="text-emerald-400 font-mono">{justBookedOrder.pickup.preferredPickupDate} ({justBookedOrder.pickup.preferredPickupTime})</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => { setActiveTab('dashboard'); }}
                        className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black font-display font-semibold text-xs tracking-wider uppercase px-5 py-3 rounded-xl transition-all scale-100 active:scale-95 cursor-pointer glow-yellow"
                        id="success-track-btn"
                      >
                        Track with Swiggy-like Monitor
                      </button>
                      <a
                        href={`/api/invoices/${justBookedOrder.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-brand-grey border border-brand-light-grey text-neutral-300 hover:text-white font-medium text-xs tracking-wider px-5 py-3 rounded-xl transition-all flex items-center gap-1"
                      >
                        <FileText className="w-4 h-4 text-neutral-400" />
                        <span>Download PDF Invoice</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB: DISCOVERY LISTING MAPS (Swiggy / Amazon styled lists)
              ========================================== */}
          {activeTab === 'discovery' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="max-w-6xl mx-auto px-4 py-8 space-y-8"
              key="tab-discovery"
            >
              {/* Header */}
              <div className="border-b border-brand-light-grey pb-5 flex flex-col md:flex-row justify-between items-start md:items-end gap-3">
                <div>
                  <span className="text-neon-yellow font-mono text-xs uppercase block">Swiggy-Style Map Radar</span>
                  <h2 className="font-display font-bold text-2.5xl tracking-tight">Nearby Discovery Central</h2>
                </div>

                {/* Quick Search */}
                <div className="bg-brand-charcoal border border-brand-light-grey/80 rounded-xl px-3 py-1.5 flex items-center gap-2 w-full max-w-sm">
                  <Search className="w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search academy or sports store..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none flex-1"
                  />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="text-neutral-500 hover:text-white"><X className="w-3.5 h-3.5" /></button>}
                </div>
              </div>

              {/* Academies listings */}
              <div className="space-y-6" id=" academies-directory-listings">
                <div className="flex items-center gap-2 border-b border-brand-light-grey/60 pb-2">
                  <Dumbbell className="w-5 h-5 text-neon-yellow" />
                  <h3 className="font-display font-bold text-lg text-white">Certified Badminton Training Academies ({academies.length})</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {academies
                    .filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.location.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((ac) => (
                      <div key={ac.id} className="bg-brand-charcoal border border-brand-light-grey rounded-2xl overflow-hidden hover:scale-[1.01] transition-all flex flex-col">
                        <img src={ac.image} className="h-44 w-full object-cover" alt={ac.name} />
                        <div className="p-5 flex-1 space-y-3 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <h4 className="font-display font-bold text-base text-white">{ac.name}</h4>
                            <p className="text-xs text-neutral-400 leading-normal line-clamp-2">{ac.details}</p>
                            <p className="text-xs text-neutral-550 flex items-center gap-1 pt-1"><MapPin className="w-3.5 h-3.5 text-neutral-450" /> {ac.location}</p>
                          </div>

                          <div className="bg-brand-black/30 p-3 rounded-xl space-y-1 text-xs">
                            <span className="text-[10px] uppercase font-mono text-neutral-500">Coaching Tiers Available</span>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {ac.coachingLevels.map((lvl) => (
                                <span key={lvl} className="bg-brand-light-grey text-[10px] text-neutral-300 px-2 py-0.5 rounded-md">
                                  {lvl}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-xs pt-1">
                            <span className="text-neon-yellow font-extrabold flex items-center gap-0.5 font-mono"><Star className="w-4 h-4 fill-current text-neon-yellow" /> {ac.rating}</span>
                            <span className="text-neutral-500 font-bold font-mono bg-brand-black px-2.5 py-1 rounded-lg border border-brand-light-grey">{ac.distance} away</span>
                          </div>

                          <a
                            href={`tel:${ac.contact}`}
                            className="bg-brand-light-grey border border-transparent text-center hover:bg-neutral-800 text-white font-medium py-2 rounded-xl text-xs transition-all inline-block w-full"
                          >
                            Contact: {ac.contact}
                          </a>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Certified sports Stores listings */}
              <div className="space-y-6" id="stores-directory-listings">
                <div className="flex items-center gap-2 border-b border-brand-light-grey/60 pb-2">
                  <ShoppingCart className="w-5 h-5 text-electric-blue" />
                  <h3 className="font-display font-bold text-lg text-white">Nearby Specialized Badminton Stores ({stores.length})</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {stores
                    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.details.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((st) => (
                      <div key={st.id} className="bg-brand-charcoal border border-brand-light-grey rounded-2xl overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between">
                        <div>
                          <img src={st.image} className="h-44 w-full object-cover" alt={st.name} />
                          <div className="p-5 space-y-3">
                            <div className="space-y-1">
                              <h4 className="font-display font-bold text-base text-white">{st.name}</h4>
                              <p className="text-xs text-neutral-450 leading-relaxed font-sans mt-1">{st.details}</p>
                            </div>

                            <div className="bg-brand-black/30 p-3 rounded-xl border border-brand-light-grey/80 space-y-1.5 text-xs">
                              <span className="text-[10px] uppercase font-mono text-neutral-500">In-house service utilities</span>
                              <div className="flex flex-wrap gap-1 pt-1">
                                {st.availableServices.map((serve) => (
                                  <span key={serve} className="bg-brand-grey text-[10px] text-neutral-300 px-2 py-0.5 rounded border border-brand-light-grey font-mono">
                                    {serve}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="px-5 pb-5 space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-neon-yellow font-extrabold flex items-center gap-0.5 font-mono"><Star className="w-4 h-4 fill-current text-neon-yellow" /> {st.rating}</span>
                            <span className="text-neutral-400 font-bold font-mono">{st.distance}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => { setActiveTab('shop'); }}
                            className="bg-electric-blue hover:bg-opacity-90 text-white font-semibold py-2.5 rounded-xl text-xs transition-all w-full flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Browse Shop Inventory</span>
                            <ChevronRight className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB: SPORTS MARKETPLACE SHOP (Future Ready)
              ========================================== */}
          {activeTab === 'shop' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="max-w-6xl mx-auto px-4 py-8 space-y-8"
              key="tab-shop"
            >
              {/* Marketplace head info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-brand-light-grey pb-5 gap-3">
                <div>
                  <span className="text-electric-blue font-mono text-xs uppercase block">Raw Dynamic equipment</span>
                  <h2 className="font-display font-bold text-2.5xl tracking-tight">Future-Ready Marketplace Shop</h2>
                </div>
                
                {/* Search */}
                <div className="bg-brand-charcoal border border-brand-light-grey rounded-xl px-3.5 py-2 flex items-center gap-2 w-full max-w-sm">
                  <Search className="w-3.5 h-3.5 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Search premium rackets, shoes, bags..."
                    className="bg-transparent text-xs text-white focus:outline-none flex-1"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Categorization controls */}
              <div className="flex flex-wrap gap-2 pt-2 border-b border-brand-light-grey/40 pb-4">
                {['All Goods', 'Rackets', 'Strings', 'Shoes', 'Grips'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setSearchQuery(cat === 'All Goods' ? '' : cat); }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                      (cat === 'All Goods' && !searchQuery) || searchQuery === cat
                        ? 'bg-neon-yellow text-brand-black font-semibold shadow glow-yellow'
                        : 'bg-brand-charcoal border border-brand-light-grey text-neutral-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Custom Vendor Catalog Listings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="marketplace-product-grid">
                {products
                  .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((p) => (
                    <div key={p.id} className="bg-brand-charcoal border border-brand-light-grey rounded-2xl overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between">
                      <div>
                        <div className="relative">
                          <img src={p.image} className="w-full h-48 object-cover" alt={p.name} />
                          <span className="absolute top-3 left-3 bg-brand-black/80 backdrop-blur border border-white/5 text-[9px] font-mono text-neutral-350 px-2.5 py-0.5 rounded">
                            {p.category}
                          </span>
                        </div>
                        
                        <div className="p-5 space-y-2">
                          <span className="text-[10px] text-neutral-550 block font-mono">Store: {p.storeName}</span>
                          <h4 className="font-display font-bold text-sm text-neutral-105 line-clamp-1">{p.name}</h4>
                          <p className="text-xs text-neutral-400 leading-relaxed font-sans line-clamp-2">{p.description}</p>
                          
                          <div className="flex items-center gap-2 pt-1 text-xs">
                            <span className="text-neon-yellow font-bold flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-current" /> {p.rating}</span>
                            <span className="text-neutral-500 font-mono">({p.stock} units in stock)</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 border-t border-brand-light-grey/40 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xl font-bold font-mono text-white">₹{p.price.toLocaleString()}</span>
                          <span className="text-[10px] text-neutral-500 line-through">₹{p.originalPrice.toLocaleString()}</span>
                        </div>

                        <button
                          onClick={() => handleAddToCart(p)}
                          className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black font-display font-semibold text-xs tracking-wider uppercase px-4 py-2.5 rounded-xl transition-all scale-100 active:scale-95 flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 text-brand-black" />
                          <span>Add to Shopping Cart</span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB: CUSTOMER DASHBOARD & LIVE TIMELINE (Swiggy styled)
              ========================================== */}
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="max-w-5xl mx-auto px-4 py-8 space-y-8"
              key="tab-dashboard"
            >
              {/* Dashboard header */}
              <div className="border-b border-brand-light-grey pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
                <div>
                  <span className="text-neon-yellow font-mono text-xs uppercase block">Active Portal</span>
                  <h2 className="font-display font-bold text-2.5xl tracking-tight">Customer Dashboard</h2>
                </div>
                <div className="text-[11px] font-mono text-neutral-500">EMAIL LINKED: {billingEmail}</div>
              </div>

              {/* Active list items */}
              <div className="space-y-6" id="dashboard-orders-list">
                <div className="flex items-center gap-2">
                  <Play className="w-4.5 h-4.5 text-neon-yellow rotate-90" />
                  <h3 className="font-display font-bold text-base uppercase text-neutral-100">Racket Customization Orders ({orders.length})</h3>
                </div>

                {orders.map((order) => (
                  <div key={order.id} className="bg-brand-charcoal border border-brand-light-grey p-6 rounded-3xl space-y-6 shadow-2xl relative glow-blue">
                    
                    {/* Header Info */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-brand-light-grey/85 pb-4 gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-brand-grey text-neutral-300 font-mono text-xs px-2.5 py-1 rounded-lg border border-brand-light-grey uppercase font-bold">
                            ORDER ID: {order.id.toUpperCase()}
                          </span>
                          <span className="text-[11px] text-neutral-500 font-mono">{order.invoiceNumber}</span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-2">
                          Racket: <strong className="text-white">{order.config.racketBrand} {order.config.racketModel}</strong> | Core String: {order.config.stringModel}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 uppercase font-mono block">Estimated completion:</span>
                        <strong className="text-white text-xs font-mono font-medium">{order.estimatedCompletionTime}</strong>
                        
                        {/* Print Invoice routing trigger */}
                        <a
                          href={`/api/invoices/${order.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 text-xs text-neon-yellow hover:underline flex items-center justify-end gap-1 font-semibold"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Official Invoice PDF</span>
                        </a>
                      </div>
                    </div>

                    {/* Timeline Checkpoints (Swiggy themed) */}
                    <div className="space-y-4">
                      <span className="text-[10px] uppercase font-mono text-neutral-500 block">Live Tracker Progress</span>
                      
                      {/* Grid representation of progress stages */}
                      <div className="grid grid-cols-3 md:grid-cols-9 gap-2 text-center text-[10px] font-sans" id="shipping-timeline">
                        {[
                          'Request Received',
                          'Pickup Scheduled',
                          'Picked Up',
                          'Under Inspection',
                          'Restringing In Progress',
                          'Quality Check',
                          'Ready for Dispatch',
                          'Out for Delivery',
                          'Delivered'
                        ].map((step, idx) => {
                          const isActive = idx === order.currentStepIndex;
                          const isDone = idx < order.currentStepIndex;
                          return (
                            <div key={step} className={`p-2.5 rounded-xl border flex flex-col justify-between items-center min-h-[75px] transition-all ${
                              isActive
                                ? 'bg-electric-blue/15 border-electric-blue text-white font-bold'
                                : isDone
                                ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400'
                                : 'bg-brand-black/30 border-brand-light-grey/45 text-neutral-500'
                            }`}>
                              <span className="font-mono font-extrabold block text-xs">{idx + 1}</span>
                              <span className="leading-tight block mt-1 line-clamp-2">{step}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Meta details contacts */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-brand-light-grey/85 text-xs">
                      <div>
                        <span className="text-neutral-500 uppercase font-mono text-[9px] block">Shipping Destination</span>
                        <p className="text-neutral-200 mt-1">{order.pickup.address}</p>
                        <p className="text-neutral-400">{order.pickup.city} - {order.pickup.pincode}</p>
                      </div>
                      
                      <div>
                        <span className="text-purple-400 uppercase font-mono text-[9px] block">Calibration Lab Staff</span>
                        <p className="text-neutral-200 mt-1"><strong>{order.assignedTechnician}</strong></p>
                        <p className="text-[11px] text-neutral-450 mt-0.5">Dual-magnifier laser alignment system active</p>
                      </div>

                      <div>
                        <span className="text-emerald-400 uppercase font-mono text-[9px] block">Logistics Partner</span>
                        <p className="text-neutral-200 mt-1"><strong>{order.assignedDelivery}</strong></p>
                        <p className="text-[11px] text-neutral-450 mt-0.5">Assigned Transit Partner Coimbatore</p>
                      </div>
                    </div>

                    {/* Financial details bar */}
                    <div className="flex justify-between items-center bg-brand-black/40 border border-brand-light-grey px-4.5 py-3 rounded-2xl">
                      <div className="text-xs text-neutral-400 font-sans">
                        <span>Payment Status:</span>
                        <strong className={`ml-1 px-2 py-0.5 rounded font-bold font-mono text-[10px] ${
                          order.paymentStatus === 'Paid' ? 'bg-emerald-950/60 text-emerald-405 border border-emerald-900/40' : 'bg-amber-950/60 text-amber-405 border border-amber-900/40'
                        }`}>
                          {order.paymentStatus} via {order.paymentMethod}
                        </strong>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 font-mono">Invoice Pricing total:</span>
                        <strong className="text-neon-yellow font-mono text-base block font-extrabold text-lg">₹{order.totalPrice}</strong>
                      </div>
                    </div>

                    {/* Logs List in Accordion styled display */}
                    <div className="space-y-2 border-t border-brand-light-grey/60 pt-4">
                      <span className="text-[10px] text-neutral-500 uppercase font-mono tracking-wider">Historical Checkpoint Logs</span>
                      <div className="space-y-1 bg-[#111] p-3.5 rounded-2xl border border-neutral-800">
                        {order.historyLogs.map((log, lidx) => (
                          <div key={lidx} className="flex justify-between text-xs py-0.5 text-neutral-400">
                            <span>• {log.status}: "{log.note}"</span>
                            <span className="text-[10px] text-neutral-500 font-mono">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                {orders.length === 0 && (
                  <div className="bg-brand-charcoal/30 border border-brand-light-grey border-dashed rounded-3xl p-16 text-center text-neutral-500 max-w-md mx-auto space-y-4">
                    <Award className="w-12 h-12 text-neutral-700 mx-auto" />
                    <p className="text-sm">No racket configurations logged to database under your email yet.</p>
                    <button
                      onClick={() => { setActiveTab('book'); setCheckoutStep(1); }}
                      className="bg-neon-yellow text-brand-black text-xs font-semibold py-2.5 px-6 rounded-xl shadow glow-yellow uppercase tracking-wider"
                    >
                      Book First Restringing
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ==========================================
          SLIDEOUT PANEL: SHOPPING CART (Amazon Style)
          ========================================== */}
      <AnimatePresence>
        {shoppingCartOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-md h-full bg-brand-charcoal border-l border-brand-light-grey p-6 flex flex-col justify-between shadow-2xl relative"
            >
              {/* Head */}
              <div className="flex justify-between items-center border-b border-brand-light-grey/80 pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-neon-yellow" />
                  <h3 className="font-display font-bold text-lg text-white">Your Shopping Cart</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShoppingCartOpen(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-brand-grey"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items listing */}
              <div className="flex-1 overflow-y-auto py-6 space-y-4">
                {productCart.map((item) => (
                  <div key={item.product.id} className="bg-brand-black/50 border border-brand-light-grey/60 p-3.5 rounded-xl flex gap-3 justify-between items-center">
                    <img src={item.product.image} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" alt="" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-white line-clamp-1">{item.product.name}</h4>
                      <p className="text-[10px] text-neutral-550 block font-mono">{item.product.storeName}</p>
                      <span className="font-mono text-neon-yellow font-extrabold text-xs">₹{item.product.price} each</span>
                    </div>

                    <div className="flex flex-col items-end gap-2 pr-1">
                      <div className="flex items-center gap-2 bg-brand-grey border border-brand-light-grey/60 px-2 py-0.5 rounded-lg text-xs">
                        <button onClick={() => handleUpdateCartQuantity(item.product.id, -1)} className="text-neutral-400 hover:text-white p-0.5"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="font-mono text-white text-xs">{item.quantity}</span>
                        <button onClick={() => handleUpdateCartQuantity(item.product.id, 1)} className="text-neutral-400 hover:text-white p-0.5"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <button onClick={() => handleRemoveFromCart(item.product.id)} className="text-[10px] text-rose-500 hover:underline">Remove</button>
                    </div>
                  </div>
                ))}

                {productCart.length === 0 && (
                  <div className="text-center py-20 text-xs text-neutral-500 italic space-y-2">
                    <ShoppingCart className="w-10 h-10 mx-auto text-neutral-700" />
                    <p>Your accessory inventory shopping cart is empty.</p>
                    <button
                      onClick={() => { setShoppingCartOpen(false); setActiveTab('shop'); }}
                      className="text-xs text-electric-blue hover:underline font-bold"
                    >
                      Browse Future-Ready Marketplace
                    </button>
                  </div>
                )}
              </div>

              {/* pricing details and dynamic link */}
              <div className="border-t border-brand-light-grey/85 pt-4 space-y-4">
                <div className="flex justify-between text-xs text-neutral-300">
                  <span>Cart Items total:</span>
                  <span className="font-mono text-white">₹{productCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)}</span>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => { setShoppingCartOpen(false); setActiveTab('book'); setCheckoutStep(3); }}
                    className="w-full bg-neon-yellow hover:bg-neon-yellow-hover disabled:opacity-50 text-brand-black text-center font-display font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all scale-100 active:scale-95 glow-yellow flex items-center justify-center gap-1.5"
                    disabled={productCart.length === 0}
                    id="checkout-restring-cart-btn"
                  >
                    <span>Proceed to Setup checkout</span>
                    <ChevronRight className="w-4 h-4 text-brand-black" />
                  </button>
                  <p className="text-center text-[10px] text-neutral-500 font-sans leading-none">
                    Tension calibrations labor can be combined with goods standard shipping.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
