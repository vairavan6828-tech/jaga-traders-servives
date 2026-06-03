import { useState, useEffect } from 'react';
import { Order, Academy, SportsStore, TrackingStatus } from '../types';
import { DollarSign, ShieldAlert, Users, Wrench, Truck, Eye, CheckCircle2, Download, AlertTriangle, Send, RefreshCw, BarChart3 } from 'lucide-react';

interface AdminPortalProps {
  orders: Order[];
  onRefresh: () => void;
  academies: Academy[];
  stores: SportsStore[];
}

export default function AdminPortal({ orders, onRefresh, academies, stores }: AdminPortalProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusNoteText, setStatusNoteText] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'analytics' | 'directories'>('orders');

  // Compute key stats
  const totalRevenue = orders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.totalPrice : sum, 0);
  const pendingAssignments = orders.filter(o => o.assignedTechnician === 'Unassigned').length;
  const deliveryInFlight = orders.filter(o => o.status === 'Out for Delivery' || o.status === 'Picked Up').length;
  const totalRacketsCurrentlyServiced = orders.filter(o => o.status !== 'Delivered').length;

  const handleUpdateOrder = async (orderId: string, payload: any) => {
    setIsUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onRefresh();
        setStatusNoteText('');
        if (selectedOrder?.id === orderId) {
          const updated = await res.json();
          setSelectedOrder(updated);
        }
      }
    } catch (err) {
      console.error('Error modifying order:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  const trackingSteps: TrackingStatus[] = [
    'Request Received',
    'Pickup Scheduled',
    'Picked Up',
    'Under Inspection',
    'Restringing In Progress',
    'Quality Check',
    'Ready for Dispatch',
    'Out for Delivery',
    'Delivered'
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans text-white bg-brand-black min-h-screen" id="admin-portal-root">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-brand-light-grey pb-5">
        <div>
          <span className="text-neon-yellow font-mono text-xs tracking-widest uppercase">Admin Command Center</span>
          <h2 className="font-display font-bold text-3xl tracking-tight mt-1">Management Portfolio</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { onRefresh(); }}
            className="flex items-center gap-1 bg-brand-grey border border-brand-light-grey hover:bg-brand-light-grey px-4 py-2 rounded-xl text-xs transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Force Synchronize</span>
          </button>
          <div className="bg-brand-charcoal text-neon-yellow text-xs px-3.5 py-2 rounded-xl border border-neon-yellow/20 font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-yellow animate-ping"></span>
            <span>ADMINISTRATOR ROOT (LIVE)</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-brand-light-grey/40 pb-0.5">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'orders' ? 'border-neon-yellow text-neon-yellow font-bold' : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          Active Services & Orders
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'analytics' ? 'border-neon-yellow text-neon-yellow font-bold' : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          Performance Analytics
        </button>
        <button
          onClick={() => setActiveTab('directories')}
          className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'directories' ? 'border-neon-yellow text-neon-yellow font-bold' : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          Managed Directories
        </button>
      </div>

      {activeTab === 'orders' && (
        <>
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="admin-stats-overview">
            <div className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl glow-yellow relative overflow-hidden">
              <div className="absolute right-4 top-4 text-neon-yellow/15">
                <DollarSign className="w-12 h-12" />
              </div>
              <p className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Verified Income</p>
              <h3 className="text-2xl font-display font-extrabold text-neon-yellow mt-2">₹{totalRevenue.toLocaleString()}</h3>
              <p className="text-[10px] text-neutral-500 mt-1">Excludes cash collections on pending handovers</p>
            </div>

            <div className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute right-4 top-4 text-electric-blue/15">
                <Wrench className="w-12 h-12" />
              </div>
              <p className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Unassigned Rackets</p>
              <h3 className="text-2xl font-display font-extrabold text-electric-blue mt-2">{pendingAssignments}</h3>
              <p className="text-[10px] text-neutral-500 mt-1">Needs skilled technician calibration</p>
            </div>

            <div className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute right-4 top-4 text-emerald-500/15">
                <Truck className="w-12 h-12" />
              </div>
              <p className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Pickups / Deliveries Active</p>
              <h3 className="text-2xl font-display font-extrabold text-emerald-400 mt-2">{deliveryInFlight}</h3>
              <p className="text-[10px] text-neutral-500 mt-1">Managed courier transits</p>
            </div>

            <div className="bg-brand-charcoal border border-brand-light-grey p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute right-4 top-4 text-purple-500/15">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <p className="text-xs text-neutral-400 font-mono uppercase tracking-wider">In-Progress Workload</p>
              <h3 className="text-2xl font-display font-extrabold text-purple-400 mt-2">{totalRacketsCurrentlyServiced}</h3>
              <p className="text-[10px] text-neutral-500 mt-1">Active lab restrings & repairs</p>
            </div>
          </div>

          {/* Core Table Grid */}
          <div className="bg-brand-charcoal border border-brand-light-grey rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-brand-black border-b border-brand-light-grey flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <h3 className="font-display font-bold text-sm tracking-wide">Dynamic Service Request Console</h3>
              <span className="text-xs text-neutral-400 font-mono">{orders.length} active documents found</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="admin-orders-table">
                <thead>
                  <tr className="border-b border-brand-light-grey text-[10px] uppercase font-mono tracking-wider text-neutral-400 bg-brand-black/30">
                    <th className="px-5 py-4">Doc / Name</th>
                    <th className="px-5 py-4">Racket Configuration</th>
                    <th className="px-5 py-4">Tension (Main/Cross)</th>
                    <th className="px-5 py-4">Financials</th>
                    <th className="px-5 py-4">Current Workflow Stage</th>
                    <th className="px-5 py-4">Lab / Courier Assignment</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-light-grey/60 text-xs">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-brand-grey/40 transition-all">
                      <td className="px-5 py-4">
                        <div className="font-bold text-neutral-100 flex items-center gap-1.5">
                          <span>{o.id.toUpperCase()}</span>
                          <span className="bg-brand-light-grey text-[10px] px-1.5 py-0.5 rounded text-neutral-300 font-mono font-normal">
                            {o.invoiceNumber}
                          </span>
                        </div>
                        <div className="text-neutral-400 text-[11px] mt-0.5 font-sans font-medium">{o.customerName}</div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-0.5">{o.customerPhone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-white">{o.config.racketBrand} {o.config.racketModel}</div>
                        <div className="text-[11px] text-neutral-400 mt-0.5">String: {o.config.stringBrand} {o.config.stringModel}</div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-0.5">Preference: {o.config.playingPreference} • {o.config.playerLevel}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-mono text-neon-yellow font-extrabold">{o.config.tensionMain} / {o.config.tensionCross} LBS</div>
                        <div className="text-[10px] text-neutral-400 mt-0.5">{o.pickup.deliveryPreference}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-extrabold font-mono text-white text-sm">₹{o.totalPrice}</div>
                        <div className={`text-[10px] font-bold mt-1 inline-block px-1.5 py-0.5 rounded ${
                          o.paymentStatus === 'Paid' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/50' : 'bg-amber-950/60 text-amber-400 border border-amber-900/40'
                        }`}>
                          {o.paymentStatus}
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-1">{o.paymentMethod}</div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${
                            o.status === 'Delivered' ? 'bg-emerald-500' :
                            o.status.includes('Progress') ? 'bg-purple-500 animate-pulse' :
                            o.status.includes('Scheduled') || o.status.includes('Inspection') ? 'bg-amber-500' : 'bg-electric-blue'
                          }`}></span>
                          <span className="font-semibold text-neutral-200">{o.status}</span>
                        </div>
                        {/* Status Select switcher */}
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrder(o.id, { status: e.target.value as TrackingStatus, statusNoteNote: `State modified via admin control dashboard.` })}
                          className="mt-2 bg-brand-black border border-brand-light-grey rounded-lg px-2 py-1 text-[11px] text-neutral-300 focus:outline-none focus:border-neon-yellow"
                        >
                          {trackingSteps.map(step => (
                            <option key={step} value={step}>{step}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap space-y-2">
                        {/* Technician Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-mono text-neutral-500">Assign Technician</label>
                          <select
                            value={o.assignedTechnician}
                            onChange={(e) => handleUpdateOrder(o.id, { assignedTechnician: e.target.value })}
                            className="bg-brand-black border border-brand-light-grey rounded-lg px-2 py-1 text-[11px] text-neutral-300 focus:outline-none focus:border-neon-yellow w-44"
                          >
                            <option value="Unassigned">Unassigned</option>
                            <option value="Vikram Prasad (Senior Stringer)">Vikram Prasad (Pro Lab)</option>
                            <option value="Suresh Nair (Expert Balance Master)">Suresh Nair (Balance Dept)</option>
                            <option value="Karthik Swamy (Frame Repair Tech)">Karthik Swamy (Repairs)</option>
                          </select>
                        </div>

                        {/* Delivery Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-mono text-neutral-500">Assign Courier</label>
                          <select
                            value={o.assignedDelivery}
                            onChange={(e) => handleUpdateOrder(o.id, { assignedDelivery: e.target.value })}
                            className="bg-brand-black border border-brand-light-grey rounded-lg px-2 py-1 text-[11px] text-neutral-300 focus:outline-none focus:border-neon-yellow w-44"
                          >
                            <option value="Scheduling Partner...">Scheduling Partner...</option>
                            <option value="Dev Kumar">Dev Kumar (Fast Transit)</option>
                            <option value="Ramesh Sundaram (Delivery Captain)">Ramesh Sundaram (Premium Captain)</option>
                            <option value="Vasanth J (Same-Day Rider)">Vasanth J (Same-Day Rider)</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedOrder(o)}
                            className="bg-brand-grey border border-brand-light-grey hover:bg-brand-light-grey text-neutral-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Inspect Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                          
                          <a
                            href={`/api/invoices/${o.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-neon-yellow/10 border border-neon-yellow/30 text-neon-yellow hover:bg-neon-yellow/20 px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1 font-semibold"
                            title="Print Invoice"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Invoice</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center p-12 text-neutral-500">
                        No service orders registered in Jaga Traders database yet. Create a racket configuration to populate the records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'analytics' && (
        <div className="bg-brand-charcoal border border-brand-light-grey rounded-2xl p-6 space-y-6" id="admin-analytics">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-neon-yellow" />
            <h3 className="font-display font-bold text-lg">Sales & Service Performance Metrics</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Graphic */}
            <div className="bg-brand-black/40 border border-brand-light-grey/80 rounded-xl p-5 space-y-4">
              <h4 className="text-xs uppercase font-mono tracking-wider text-neutral-400">Order Stage Densities</h4>
              <div className="space-y-3 pt-2">
                {trackingSteps.map(step => {
                  const num = orders.filter(o => o.status === step).length;
                  const ratio = orders.length > 0 ? (num / orders.length) * 100 : 0;
                  return (
                    <div key={step}>
                      <div className="flex justify-between text-xs text-neutral-300 font-medium mb-1">
                        <span>{step}</span>
                        <span className="font-mono text-neon-yellow">{num} ({Math.round(ratio)}%)</span>
                      </div>
                      <div className="w-full bg-brand-light-grey h-2 rounded-full overflow-hidden">
                        <div className="bg-electric-blue h-full" style={{ width: `${ratio}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right details */}
            <div className="space-y-4">
              <div className="bg-brand-black/40 border border-brand-light-grey/85 rounded-xl p-5">
                <h4 className="text-xs uppercase font-mono tracking-wider text-neutral-400 mb-3">Tension Preference breakdown</h4>
                <div className="grid grid-cols-3 gap-3">
                  {['Power', 'Control', 'Balanced'].map(pref => {
                    const count = orders.filter(o => o.config.playingPreference === pref).length;
                    return (
                      <div key={pref} className="bg-brand-grey border border-brand-light-grey p-3 rounded-lg text-center">
                        <span className="text-[10px] text-neutral-400 block font-mono">{pref}</span>
                        <span className="text-xl font-bold block text-white mt-1">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-brand-black/40 border border-brand-light-grey/85 rounded-xl p-5 text-sans text-xs leading-relaxed space-y-2">
                <h4 className="text-xs uppercase font-mono tracking-wider text-neutral-400">Automatic Invoicing Logic Report</h4>
                <p className="text-neutral-300">
                  Total service transactions are running strictly inclusive of pre-calculated technician multipliers (e.g. 1.25x for advanced restringing, 1.5x for tournament level) alongside express couriers surcharge values. No manual adjustments needed. All payments are tracked securely.
                </p>
                <div className="bg-[#111] p-3 rounded border border-neutral-800 font-mono text-[10px] text-purple-400 mt-2">
                  SECURE COMPLIANCE: GSTIN-33AGDJM191C1ZP • YONEX ENFORCED TENSION TOLERANCE: +/-0.2 LBS
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'directories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="admin-directories">
          {/* Managed Academies */}
          <div className="bg-brand-charcoal border border-brand-light-grey rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-sm tracking-wider uppercase border-b border-brand-light-grey pb-2 text-neon-yellow">
              Managed Sports Academies ({academies.length})
            </h3>
            <div className="space-y-3">
              {academies.map(ac => (
                <div key={ac.id} className="bg-brand-black/40 border border-brand-light-grey/50 p-3.5 rounded-xl flex gap-3">
                  <img src={ac.image} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" alt={ac.name} />
                  <div>
                    <h4 className="font-bold text-white text-xs">{ac.name}</h4>
                    <p className="text-[11px] text-neutral-400">{ac.location}</p>
                    <p className="text-[10px] text-neutral-500 font-mono mt-1">Coaches: {ac.coachingLevels.join(', ')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Managed Stores */}
          <div className="bg-brand-charcoal border border-brand-light-grey rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-sm tracking-wider uppercase border-b border-brand-light-grey pb-2 text-electric-blue">
              Managed Sports Stores ({stores.length})
            </h3>
            <div className="space-y-3">
              {stores.map(st => (
                <div key={st.id} className="bg-brand-black/40 border border-brand-light-grey/50 p-3.5 rounded-xl flex gap-3">
                  <img src={st.image} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" alt={st.name} />
                  <div>
                    <h4 className="font-bold text-white text-xs">{st.name}</h4>
                    <span className="text-[10px] bg-electric-blue/10 border border-electric-blue/30 text-electric-blue px-2 py-0.5 rounded font-mono block mt-1 w-max">
                      GPS Linked
                    </span>
                    <p className="text-[11px] text-neutral-400 mt-1">Services: {st.availableServices.join(', ')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Details Inspector Modal Overlay */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-charcoal border border-brand-light-grey w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl animate-scale-up" id="order-inspector-modal">
            <div className="bg-brand-black p-5 border-b border-brand-light-grey flex justify-between items-center">
              <div>
                <h4 className="font-display font-bold text-base text-white">Racket Specification Log</h4>
                <p className="text-xs text-neutral-400">ID: {selectedOrder.id} ({selectedOrder.invoiceNumber})</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-neutral-400 hover:text-white hover:bg-brand-grey px-3 py-1.5 rounded-lg text-xs"
              >
                Close Logs
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[450px] overflow-y-auto">
              {/* Customer summary */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-neutral-500 block uppercase font-mono text-[9px]">Contact Name</span>
                  <strong className="text-white">{selectedOrder.customerName}</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block uppercase font-mono text-[9px]">Phone</span>
                  <strong className="text-white">{selectedOrder.customerPhone}</strong>
                </div>
              </div>

              {/* Racket setup */}
              <div className="bg-brand-black/50 border border-brand-light-grey p-4 rounded-xl space-y-2 text-xs">
                <span className="text-electric-blue font-mono text-[10px] uppercase block">Racket Calibrations</span>
                <p><strong>Frame model:</strong> {selectedOrder.config.racketBrand} {selectedOrder.config.racketModel}</p>
                <p><strong>Proposed tension:</strong> {selectedOrder.config.tensionMain} lbs main / {selectedOrder.config.tensionCross} lbs cross</p>
                <p><strong>Chosen string core:</strong> {selectedOrder.config.stringBrand} {selectedOrder.config.stringModel}</p>
                <p><strong>Special requirements:</strong> "{selectedOrder.config.additionalNotes || 'None specify'}"</p>
              </div>

              {/* Address details */}
              <div className="bg-brand-black/50 border border-brand-light-grey p-4 rounded-xl space-y-2 text-xs">
                <span className="text-emerald-400 font-mono text-[10px] uppercase block">Pickup & Shipping Route</span>
                <p><strong>Pickup address:</strong> {selectedOrder.pickup.address}, {selectedOrder.pickup.city} - {selectedOrder.pickup.pincode}</p>
                <p><strong>Pickup scheduled window:</strong> {selectedOrder.pickup.preferredPickupDate} at {selectedOrder.pickup.preferredPickupTime}</p>
              </div>

              {/* History trail */}
              <div className="space-y-2.5">
                <span className="text-xs text-neutral-400 uppercase font-mono tracking-wider block">Interactive Log History</span>
                <div className="space-y-2">
                  {selectedOrder.historyLogs.map((log, i) => (
                    <div key={i} className="flex gap-2 text-xs border-l-2 border-brand-light-grey pl-3 pb-1">
                      <div>
                        <span className="text-[10px] text-neutral-500 font-mono block">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                        <strong className="text-white text-[11px]">{log.status}</strong>
                        <p className="text-neutral-300 text-[11px] mt-0.5">{log.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workflow Status Modifier */}
              <div className="border-t border-brand-light-grey/80 pt-4 space-y-2">
                <label className="text-[11px] uppercase font-mono text-neutral-400 block">Append Log Update Custom Action</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={statusNoteText}
                    onChange={(e) => setStatusNoteText(e.target.value)}
                    placeholder="Enter short custom note (e.g. Racket arrived check green)..."
                    className="flex-1 bg-brand-black border border-brand-light-grey rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-neon-yellow"
                  />
                  <button
                    onClick={() => {
                      if (!statusNoteText.trim()) return;
                      handleUpdateOrder(selectedOrder.id, {
                        status: selectedOrder.status,
                        statusNote: statusNoteText
                      });
                    }}
                    className="bg-neon-yellow text-brand-black px-4 py-2 rounded-xl text-xs font-bold hover:bg-neon-yellow-hover"
                  >
                    Post Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
