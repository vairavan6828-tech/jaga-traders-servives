import { useState, useEffect } from 'react';
import { UserRole, Order, Academy, SportsStore, Product, Notification } from './types';
import RoleSwitcher from './components/RoleSwitcher';
import CustomerPortal from './components/CustomerPortal';
import AdminPortal from './components/AdminPortal';
import TechnicianPortal from './components/TechnicianPortal';
import DeliveryPortal from './components/DeliveryPortal';
import SupportChat from './components/SupportChat';
import { RefreshCw, Zap } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [orders, setOrders] = useState<Order[]>([]);
  const [academies, setAcademies] = useState<Academy[]>([]);
  const [stores, setStores] = useState<SportsStore[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize theme based on user device mode
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    }
    return 'dark';
  });

  // Automatically track changes in the client's OS / Device theme mode
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Update root HTML class for responsive styles
  useEffect(() => {
    const doc = document.documentElement;
    if (theme === 'dark') {
      doc.classList.add('dark');
      doc.classList.remove('light');
    } else {
      doc.classList.add('light');
      doc.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    fetchInitialData();
    // Setup background syncer to make multi-terminal state changes updates immediately
    const interval = setInterval(fetchOrdersOnly, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch discovery metadata (Academies, Stores, Products)
      const discRes = await fetch('/api/discovery');
      if (discRes.ok) {
        const discData = await discRes.json();
        setAcademies(discData.academies || []);
        setStores(discData.stores || []);
        setProducts(discData.products || []);
      }

      // 2. Fetch Active service orders
      const orderRes = await fetch('/api/orders');
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrders(orderData || []);
      }

      // 3. Fetch Operations Notifications logs
      const notifRes = await fetch('/api/notifications');
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData || []);
      }

    } catch (err) {
      console.error('System error fetching Jaga database values:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrdersOnly = async () => {
    try {
      const orderRes = await fetch('/api/orders');
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrders(orderData || []);
      }
    } catch (err) {
      console.warn('Background sync failed silently:', err);
    }
  };

  const fetchNotificationsOnly = async () => {
    try {
      const notifRes = await fetch('/api/notifications');
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData || []);
      }
    } catch (err) {
      console.warn('Notifications background sync failed:', err);
    }
  };

  // Switch display name by role inside chat
  const getSimUserName = () => {
    if (currentRole === 'admin') return 'Jaga Admin Unit';
    if (currentRole === 'technician') return 'Vikram Prasad (Pro Tech)';
    if (currentRole === 'delivery') return 'Dev Kumar (Fast Rider)';
    return 'Vairavan S (Customer)';
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0B0B0B] text-white font-sans gap-4" id="init-preloader">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-neutral-800 border-t-neon-yellow animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-6 h-6 text-neon-yellow animate-pulse" />
          </div>
        </div>
        <div className="text-center">
          <h1 className="font-display font-extrabold text-2xl tracking-wider text-transparent bg-clip-text golden-navy-neon leading-relaxed">JAGA TRADERS CORE</h1>
          <p className="text-xs text-neutral-500 font-mono tracking-wide mt-2">Connecting to Coimbatore sports restringing network...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 flex flex-col font-sans relative ${theme === 'dark' ? 'bg-[#0B0B0B] text-neutral-200' : 'bg-[#F3F4F6] text-neutral-800'}`}>
      
      {/* Portait-Effect Cinematic Background Wallpaper layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
        {/* Soft, blurred color backdrop */}
        <div 
          className="absolute inset-0 bg-cover bg-center filter blur-3xl opacity-[0.08] dark:opacity-[0.14] scale-110 transition-all duration-700" 
          style={{ backgroundImage: `url('/src/assets/images/jaga_bg_portrait_1780485520682.png')` }}
        />
        {/* Authentic portrait-aspect centralized graphic card backdrop (Portrait Effect in center) */}
        <div 
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] md:max-w-[560px] lg:max-w-[620px] bg-no-repeat bg-contain bg-center opacity-[0.07] dark:opacity-[0.12] transition-all duration-700"
          style={{ backgroundImage: `url('/src/assets/images/jaga_bg_portrait_1780485520682.png')` }}
        />
      </div>

      {/* Main interactive overlays inside the canvas layout */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* HUD Header switch */}
        <RoleSwitcher
          currentRole={currentRole}
          onChangeRole={(role) => setCurrentRole(role)}
          orders={orders}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {/* Render selected view with full interactive synchronization props */}
        <div className="flex-1 overflow-x-hidden">
          {currentRole === 'customer' && (
            <CustomerPortal
              orders={orders}
              academies={academies}
              stores={stores}
              products={products}
              notifications={notifications}
              onRefresh={fetchOrdersOnly}
              onRefreshNotifications={fetchNotificationsOnly}
            />
          )}

          {currentRole === 'admin' && (
            <AdminPortal
              orders={orders}
              academies={academies}
              stores={stores}
              onRefresh={fetchOrdersOnly}
            />
          )}

          {currentRole === 'technician' && (
            <TechnicianPortal
              orders={orders}
              onRefresh={fetchOrdersOnly}
            />
          )}

          {currentRole === 'delivery' && (
            <DeliveryPortal
              orders={orders}
              onRefresh={fetchOrdersOnly}
            />
          )}
        </div>
      </div>

      {/* Persistent global live helpdesk chat */}
      <SupportChat
        currentRole={currentRole}
        userName={getSimUserName()}
      />
    </div>
  );
}
