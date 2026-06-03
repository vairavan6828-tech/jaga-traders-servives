import { useState } from 'react';
import { Order, TrackingStatus } from '../types';
import { Truck, MapPin, Phone, HelpCircle, CheckSquare, ShieldCheck, Box, RefreshCw } from 'lucide-react';

interface DeliveryPortalProps {
  orders: Order[];
  onRefresh: () => void;
}

export default function DeliveryPortal({ orders, onRefresh }: DeliveryPortalProps) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  // Filter orders assigned directly to delivery partner or show all active deliveries for testing ease
  // Active deliveries are pre-complete stages
  const activeDeliveries = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Request Received' && o.status !== 'Pickup Scheduled');
  const scheduledPickups = orders.filter(o => o.status === 'Pickup Scheduled' || o.status === 'Request Received');

  const updateStatus = async (orderId: string, nextStatus: TrackingStatus, customNote?: string, addPayStatus?: boolean) => {
    setIsUpdating(orderId);
    try {
      const payload: any = {
        status: nextStatus,
        statusNote: customNote || `Racket dispatch status advanced to: ${nextStatus}.`
      };
      if (addPayStatus) {
        payload.paymentStatus = 'Paid';
      }
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error('Error shifting delivery status:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  const acceptJob = async (orderId: string) => {
    setIsUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedDelivery: 'Dev Kumar',
          status: 'Pickup Scheduled',
          statusNote: 'Delivery Captain Dev Kumar claimed your transit booking and scheduled pickup.'
        })
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error('Error accepting transit booking:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 font-sans text-white bg-brand-black min-h-screen" id="delivery-partner-portal-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-brand-light-grey pb-5">
        <div>
          <span className="text-emerald-400 font-mono text-xs tracking-widest uppercase">Doorstep Logistics Network</span>
          <h2 className="font-display font-bold text-3xl tracking-tight mt-1">Delivery Captain Dashboard</h2>
        </div>
        <button
          onClick={onRefresh}
          className="bg-brand-charcoal hover:bg-brand-light-grey text-xs border border-brand-light-grey px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all text-neutral-300"
        >
          <RefreshCw className="w-4.5 h-4.5" />
          <span>Refresh Routes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Transits Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h3 className="font-display font-medium text-sm tracking-widest uppercase text-emerald-400">Dispatch Checkpoints ({activeDeliveries.length})</h3>
          </div>

          {activeDeliveries.map(o => (
            <div key={o.id} className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl space-y-4 hover:scale-[1.005] transition-all relative">
              <span className="absolute right-4 top-4 text-xs font-mono bg-brand-black px-2 py-0.5 border border-brand-light-grey rounded text-neutral-400 uppercase">
                {o.id.toUpperCase()}
              </span>

              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-900/60 flex items-center justify-center flex-shrink-0">
                  <Box className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-200">{o.config.racketBrand} {o.config.racketModel}</h4>
                  <p className="text-xs text-neutral-400">Recipient: <strong>{o.customerName}</strong></p>
                  <p className="text-[11px] text-neutral-500 font-mono mt-0.5">Assigned Courier: {o.assignedDelivery}</p>
                </div>
              </div>

              {/* Delivery meta details */}
              <div className="bg-brand-black/40 border border-brand-light-grey/60 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] text-neutral-500 font-mono uppercase block">Delivery Address</span>
                    <p className="text-neutral-200">{o.pickup.address}, {o.pickup.city} - {o.pickup.pincode}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 pt-1 border-t border-brand-light-grey/40">
                  <Phone className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] text-neutral-500 font-mono uppercase block">Contact Phone</span>
                    <a href={`tel:${o.customerPhone}`} className="text-emerald-400 font-semibold hover:underline block mt-0.5">{o.customerPhone}</a>
                  </div>
                </div>
              </div>

              {/* COD collections banner */}
              <div className="bg-emerald-950/20 border border-emerald-900/45 p-3 rounded-xl flex items-center justify-between text-xs text-emerald-300">
                <span>Charge to collect (COD Check):</span>
                <strong className="text-base text-neon-yellow font-mono font-extrabold">₹{o.totalPrice}</strong>
              </div>

              {/* Action stage transitions */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase text-neutral-500 block">Dispatch Actions</label>
                <div className="flex flex-wrap gap-2">
                  {/* Transition pickup scheduled to collect racket */}
                  {o.status === 'Pickup Scheduled' && (
                    <button
                      onClick={() => updateStatus(o.id, 'Picked Up', 'Customer racket collected from delivery point and safely checked.')}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                      disabled={isUpdating === o.id}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Mark Picked Up / Collected</span>
                    </button>
                  )}

                  {/* Transition dispatch ready to out for delivery */}
                  {o.status === 'Ready for Dispatch' && (
                    <button
                      onClick={() => updateStatus(o.id, 'Out for Delivery', 'Sealed protective custom package is out for door-to-door delivery with dispatch mate.')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                      disabled={isUpdating === o.id}
                    >
                      <Truck className="w-4 h-4" />
                      <span>Ship Out / Dispatch Out</span>
                    </button>
                  )}

                  {/* Transition out for delivery to delivered, update COD to Paid */}
                  {o.status === 'Out for Delivery' && (
                    <button
                      onClick={() => updateStatus(o.id, 'Delivered', 'Racket delivered safely to customer. Calibration stencils reviewed, customer happy.', true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-brand-black bg-neon-yellow hover:bg-neon-yellow-hover font-display font-extrabold px-5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer glow-yellow"
                      disabled={isUpdating === o.id}
                    >
                      <CheckSquare className="w-4 h-4 text-brand-black" />
                      <span>Conclude & Confirm Delivery Handoff</span>
                    </button>
                  )}

                  {/* Fallback indicator */}
                  {!['Pickup Scheduled', 'Ready for Dispatch', 'Out for Delivery'].includes(o.status) && (
                    <span className="text-[11px] text-neutral-400 bg-brand-black/50 px-3.5 py-2 rounded-lg border border-brand-light-grey">
                      Calibration state: <strong className="text-white">{o.status}</strong>. Standard procedure waits for lab technician processes.
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {activeDeliveries.length === 0 && (
            <div className="bg-brand-charcoal/40 border border-brand-light-grey border-dashed rounded-xl p-8 text-center text-xs text-neutral-500">
              No active transits assigned yet. Check scheduled queue.
            </div>
          )}
        </div>

        {/* Scheduled / Unassigned Transit Jobs */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-purple-400 animate-pulse" />
            <h3 className="font-display font-medium text-sm tracking-widest uppercase text-purple-400">Incoming Pickup Queue ({scheduledPickups.length})</h3>
          </div>

          {scheduledPickups.map(o => (
            <div key={o.id} className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl space-y-3 hover:scale-[1.005] transition-all relative">
              <span className="absolute right-4 top-4 text-[10px] text-neutral-500 font-mono">ID: {o.id.toUpperCase()}</span>
              
              <div>
                <h4 className="font-bold text-white text-xs">{o.customerName} - {o.pickup.city || 'Chennai'}</h4>
                <p className="text-[11px] text-neutral-400">Preferred: {o.pickup.preferredPickupDate} at {o.pickup.preferredPickupTime}</p>
                <p className="text-[11px] text-neutral-400 mt-1">Route pincode: <strong>{o.pickup.pincode}</strong> | Preference: {o.pickup.deliveryPreference}</p>
              </div>

              <div className="bg-brand-black/30 p-3 rounded-lg border border-brand-light-grey/80 flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-neutral-500 uppercase block font-mono">Assigned Partner</span>
                  <strong className="text-white text-xs">{o.assignedDelivery}</strong>
                </div>
                {o.assignedDelivery === 'Scheduling Partner...' ? (
                  <button
                    onClick={() => acceptJob(o.id)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all cursor-pointer"
                    disabled={isUpdating === o.id}
                  >
                    Accept Route
                  </button>
                ) : (
                  <button
                    onClick={() => updateStatus(o.id, 'Picked Up', 'Courier successfully completed the physical collection.')}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                    disabled={isUpdating === o.id}
                  >
                    Collect Package
                  </button>
                )}
              </div>
            </div>
          ))}

          {scheduledPickups.length === 0 && (
            <div className="bg-brand-charcoal/40 border border-brand-light-grey border-dashed rounded-xl p-8 text-center text-xs text-neutral-500">
              No scheduled pickups found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
