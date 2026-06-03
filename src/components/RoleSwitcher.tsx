import { useState, useEffect } from 'react';
import { UserRole, Order } from '../types';
import { ShieldCheck, User, Wrench, Truck, Zap, Sun, Moon } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  orders: Order[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function RoleSwitcher({ currentRole, onChangeRole, orders, theme, onToggleTheme }: RoleSwitcherProps) {
  // Compute basic metrics dynamically to flag user in HUD buttons
  const unassignedCount = orders.filter(o => o.assignedTechnician === 'Unassigned' || o.assignedDelivery === 'Scheduling Partner...').length;
  const techCount = orders.filter(o => o.status === 'Restringing In Progress' || o.status === 'Under Inspection').length;
  const dispatchCount = orders.filter(o => o.status === 'Ready for Dispatch' || o.status === 'Out for Delivery').length;

  return (
    <div className="w-full bg-brand-charcoal border-b border-brand-light-grey px-4 py-2 flex flex-col md:flex-row items-center justify-between gap-3 text-sans relative z-40" id="global-role-switcher">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-yellow-500 to-indigo-900 border border-yellow-300">
          <Zap className="w-4 h-4 text-yellow-300 font-extrabold animate-pulse" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-sm tracking-wider golden-navy-neon leading-none pb-0.5">JAGA TRADERS HUD</h1>
          <p className="text-[9px] text-neutral-400 font-mono">Premium Sports-Tech Multi-Role Sandbox</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Customer Role */}
        <button
          onClick={() => onChangeRole('customer')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
            currentRole === 'customer'
              ? 'bg-neutral-200 text-brand-black shadow-inner scale-100 dark:bg-white'
              : 'bg-brand-grey text-neutral-300 hover:bg-brand-light-grey hover:text-white border border-brand-light-grey/30'
          }`}
          id="role-customer-btn"
        >
          <User className="w-3.5 h-3.5" />
          <span>Customer Portal</span>
        </button>

        {/* Admin Role */}
        <button
          onClick={() => onChangeRole('admin')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all relative ${
            currentRole === 'admin'
              ? 'bg-amber-500 text-black shadow-inner scale-100 border border-amber-300'
              : 'bg-brand-grey text-neutral-300 hover:bg-brand-light-grey hover:text-white border border-brand-light-grey/30'
          }`}
          id="role-admin-btn"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Admin Controls</span>
          {unassignedCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-brand-black animate-pulse">
              {unassignedCount}
            </span>
          )}
        </button>

        {/* Technician Role */}
        <button
          onClick={() => onChangeRole('technician')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all relative ${
            currentRole === 'technician'
              ? 'bg-electric-blue text-white shadow-inner scale-100'
              : 'bg-brand-grey text-neutral-300 hover:bg-brand-light-grey hover:text-white border border-brand-light-grey/30'
          }`}
          id="role-technician-btn"
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Lab Technician</span>
          {techCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-electric-blue text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-brand-black">
              {techCount}
            </span>
          )}
        </button>

        {/* Delivery Partner Role */}
        <button
          onClick={() => onChangeRole('delivery')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all relative ${
            currentRole === 'delivery'
              ? 'bg-emerald-500 text-white shadow-inner scale-100'
              : 'bg-brand-grey text-neutral-300 hover:bg-brand-light-grey hover:text-white border border-brand-light-grey/30'
          }`}
          id="role-delivery-btn"
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Delivery Partner</span>
          {dispatchCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-brand-black">
              {dispatchCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex items-center gap-3">
        {/* Interactive Device Adaptive Theme Switcher */}
        <button
          onClick={onToggleTheme}
          className="flex items-center gap-1 text-[11px] font-mono tracking-tight bg-brand-grey text-neutral-300 hover:bg-brand-light-grey hover:text-white px-2.5 py-1 rounded-xl border border-brand-light-grey/60 transition-all cursor-pointer"
          title="Switch theme (defaults to system setting)"
        >
          {theme === 'dark' ? (
            <>
              <Moon className="w-3 h-3 text-indigo-400" />
              <span>Dark Theme</span>
            </>
          ) : (
            <>
              <Sun className="w-3 h-3 text-amber-500" />
              <span>Light Theme</span>
            </>
          )}
        </button>

        <div className="hidden lg:flex items-center gap-2 text-right border-l border-brand-light-grey pl-3">
          <span className="text-[10px] text-neutral-500 font-mono">Simulating:</span>
          <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/50">Coimbatore Live</span>
        </div>
      </div>
    </div>
  );
}
