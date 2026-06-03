import { useState } from 'react';
import { Order, TrackingStatus } from '../types';
import { Wrench, ShieldCheck, CheckSquare, Zap, FileText, Clipboard, Star } from 'lucide-react';

interface TechnicianPortalProps {
  orders: Order[];
  onRefresh: () => void;
}

export default function TechnicianPortal({ orders, onRefresh }: TechnicianPortalProps) {
  const [techNoteText, setTechNoteText] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  // Filter orders assigned specifically to technician Vikram/Suresh or all if unassigned (for testing convenience)
  // Let's list orders that are assigned to technicians, but also let them pick any if none are assigned so they don't get stuck!
  const myOrders = orders.filter(o => o.assignedTechnician !== 'Unassigned' && o.status !== 'Delivered');
  const unassignedOrders = orders.filter(o => o.assignedTechnician === 'Unassigned' && o.status !== 'Delivered');

  const updateStatus = async (orderId: string, nextStatus: TrackingStatus, customNote?: string) => {
    setIsUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          statusNote: customNote || `Racket calibration phase changed to: ${nextStatus} by laboratory technician.`
        })
      });
      if (res.ok) {
        onRefresh();
        setTechNoteText('');
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  const claimOrder = async (orderId: string) => {
    setIsUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedTechnician: 'Vikram Prasad (Senior Stringer)',
          statusNote: 'Technician Vikram Prasad claimed this racket in our calibration lab.'
        })
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error('Error claiming order:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 font-sans text-white bg-brand-black min-h-screen" id="technician-portal-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-brand-light-grey pb-5">
        <div>
          <span className="text-electric-blue font-mono text-xs tracking-widest uppercase">Precision Service Laboratory</span>
          <h2 className="font-display font-bold text-3xl tracking-tight mt-1">Stringer Workbench</h2>
        </div>
        <div className="bg-brand-charcoal text-electric-blue text-xs px-3.5 py-2 rounded-xl border border-electric-blue/20 font-mono flex items-center gap-2">
          <Wrench className="w-4 h-4 text-electric-blue" />
          <span>TECHNICIAN LEVEL: SENIOR DIGITAL ANCHOR</span>
        </div>
      </div>

      {myOrders.length === 0 && unassignedOrders.length === 0 ? (
        <div className="bg-brand-charcoal border border-brand-light-grey rounded-2xl p-12 text-center text-neutral-400 space-y-3">
          <Clipboard className="w-8 h-8 mx-auto text-neutral-600" />
          <p className="text-sm">No active rackets under calibration queue.</p>
          <p className="text-xs text-neutral-500">Go to Customer mode, select "Book Racket Restringing", schedule pick up to populate the queue.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Assigned Rackets Column (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display font-medium text-sm tracking-widest uppercase text-electric-blue">My Active Work Bench ({myOrders.length})</h3>
            
            {myOrders.map(o => (
              <div key={o.id} className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl space-y-4 relative overflow-hidden glow-blue">
                <div className="absolute right-4 top-4 bg-brand-black border border-brand-light-grey px-3 py-1 rounded text-[10px] text-neutral-400 font-mono uppercase">
                  {o.id.toUpperCase()}
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-electric-blue/10 border border-electric-blue/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-electric-blue" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base">{o.config.racketBrand} {o.config.racketModel}</h4>
                    <p className="text-xs text-neutral-400">Owner: {o.customerName} | Tension: {o.config.tensionMain}/{o.config.tensionCross} LBS</p>
                  </div>
                </div>

                {/* Tech specifications panel */}
                <div className="bg-brand-black/40 border border-brand-light-grey/80 p-4 rounded-xl space-y-2 text-xs">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500 block">Mechanical Requirements</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div><span className="text-neutral-400">String Line:</span> <strong className="text-white">{o.config.stringBrand} {o.config.stringModel}</strong></div>
                    <div><span className="text-neutral-400">Player Expertise:</span> <strong className="text-white">{o.config.playerLevel}</strong></div>
                    <div><span className="text-neutral-400">Game Layout:</span> <strong className="text-white">{o.config.playingPreference}</strong></div>
                    <div><span className="text-neutral-400">Tension Level:</span> <strong className="text-neon-yellow font-mono">{o.config.tensionMain} / {o.config.tensionCross} LBS</strong></div>
                  </div>
                  {o.config.additionalNotes && (
                    <div className="pt-2 text-[10px] text-neutral-400 border-t border-brand-light-grey mt-2">
                      <strong>Custom Instructions:</strong> "{o.config.additionalNotes}"
                    </div>
                  )}
                </div>

                {/* Workflow step editor */}
                <div className="space-y-3">
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block">Calibration Workflow Pipeline</label>
                  
                  <div className="flex flex-wrap gap-2">
                    {/* Step 1: Start Inspection */}
                    {o.status === 'Picked Up' && (
                      <button
                        onClick={() => updateStatus(o.id, 'Under Inspection', 'Racket check-in logged. Carbon framework inspected under dual magnification. Integrity confirmed.')}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                        disabled={isUpdating === o.id}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Begin structural inspect</span>
                      </button>
                    )}

                    {/* Step 2: Begin Restringing */}
                    {o.status === 'Under Inspection' && (
                      <button
                        onClick={() => updateStatus(o.id, 'Restringing In Progress', `Rigid-mounted Astrox on Protech-8. Drawing new ${o.config.stringModel} string core pulling at ${o.config.tensionMain} LBS.`)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                        disabled={isUpdating === o.id}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Initiate actual stringing</span>
                      </button>
                    )}

                    {/* Step 3: Qual Check */}
                    {o.status === 'Restringing In Progress' && (
                      <button
                        onClick={() => updateStatus(o.id, 'Quality Check', 'Restringing concluded. Standard tension check with dynamic diagnostic hammer complete. Logo stencil sprayed.')}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                        disabled={isUpdating === o.id}
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Seal Quality Check & Stencil Logo</span>
                      </button>
                    )}

                    {/* Step 4: Dispatch Ready */}
                    {o.status === 'Quality Check' && (
                      <button
                        onClick={() => updateStatus(o.id, 'Ready for Dispatch', 'Racket sealed in carbon protect thermal cover bag. Handed over to packaging hub for dispatch.')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                        disabled={isUpdating === o.id}
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Conclude Calibration & Protect Pack</span>
                      </button>
                    )}

                    {/* Final Status tracker info */}
                    {['Ready for Dispatch', 'Out for Delivery', 'Delivered'].includes(o.status) && (
                      <span className="text-xs text-neutral-400 bg-brand-black px-3.5 py-1.5 rounded-lg border border-brand-light-grey">
                        Passed Lab QA. Status is now managed by Delivery Partner.
                      </span>
                    )}
                  </div>
                </div>

                {/* Logging Field */}
                <div className="border-t border-brand-light-grey pt-4 flex gap-2">
                  <input
                    type="text"
                    value={techNoteText}
                    onChange={(e) => setTechNoteText(e.target.value)}
                    placeholder="Add precise workshop log (e.g. digital gauge measured 26.2 LBS...)"
                    className="flex-1 bg-brand-black border border-brand-light-grey px-3 py-2 text-xs rounded-xl focus:border-electric-blue focus:outline-none placeholder-neutral-600 text-white"
                  />
                  <button
                    onClick={() => {
                      if (!techNoteText.trim()) return;
                      updateStatus(o.id, o.status, techNoteText);
                    }}
                    className="bg-brand-light-grey hover:bg-brand-grey border border-brand-light-grey text-xs font-bold px-4 rounded-xl hover:text-white"
                  >
                    Post Workshop Log
                  </button>
                </div>
              </div>
            ))}

            {myOrders.length === 0 && (
              <div className="bg-brand-charcoal/40 border border-brand-light-grey border-dashed rounded-xl p-8 text-center text-xs text-neutral-500">
                You do not have any items assigned. Drag and claim an incoming racket from the queue panel on the right.
              </div>
            )}
          </div>

          {/* Incoming Lab Queue (Right col) */}
          <div className="space-y-4">
            <h3 className="font-display font-medium text-sm tracking-widest uppercase text-neon-yellow">Incoming Racket Pool ({unassignedOrders.length})</h3>
            
            {unassignedOrders.map(o => (
              <div key={o.id} className="bg-brand-charcoal border border-brand-light-grey p-4 rounded-xl space-y-3 relative hover:scale-[1.01] transition-all">
                <span className="text-[10px] text-neutral-500 font-mono block">DATE: {new Date(o.createdAt).toLocaleDateString()}</span>
                
                <div>
                  <h4 className="font-bold text-white text-xs">{o.config.racketBrand} {o.config.racketModel}</h4>
                  <p className="text-[11px] text-neutral-400">Target tension: {o.config.tensionMain}/{o.config.tensionCross} LBS | Pref: {o.config.playingPreference}</p>
                </div>

                <div className="flex justify-between items-center bg-brand-black/40 p-2.5 rounded-lg border border-brand-light-grey">
                  <div>
                    <span className="text-[9px] text-neutral-500 uppercase block font-mono">Stage Status</span>
                    <strong className="text-white text-xs">{o.status}</strong>
                  </div>
                  <button
                    onClick={() => claimOrder(o.id)}
                    className="bg-neon-yellow hover:bg-neon-yellow-hover text-brand-black text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                    disabled={isUpdating === o.id}
                  >
                    <span>Claim Racket</span>
                  </button>
                </div>
              </div>
            ))}

            {unassignedOrders.length === 0 && (
              <div className="bg-brand-charcoal/40 border border-brand-light-grey border-dashed rounded-xl p-6 text-center text-xs text-neutral-500">
                No tickets waiting in queue.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
