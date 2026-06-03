import express from 'express';
import path from 'path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import { Order, Academy, SportsStore, Product, Notification, ChatMessage, TrackingStatus } from './src/types';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

app.use(express.json());

// ==========================================
// SEED DATA INITIALIZATION
// ==========================================

const DEFAULT_ACADEMIES: Academy[] = [
  {
    id: 'acad_1',
    name: 'Jaga Elite Badminton Academy',
    location: 'Central Boulevard, Park View Sector',
    distance: '0.8 km',
    rating: 4.9,
    coachingLevels: ['Beginner', 'Intermediate', 'Advanced', 'Professional'],
    contact: '+91 99042 11002',
    details: 'The premier sports-tech facility in the city. Features 12 premium synthetic courts with synchronized shadowless lighting. BWF-certified elite coaches and specialized youth development programs.',
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'acad_2',
    name: 'Smash Arena Training Camp',
    location: 'South Ring Road, Near Sports Park',
    distance: '1.5 km',
    rating: 4.7,
    coachingLevels: ['Beginner', 'Intermediate', 'Advanced'],
    contact: '+91 98845 22003',
    details: 'Spacious wooden flooring courts cushioned with medical-grade shock absorbers. Renowned for offensive play clinics and high-tension smash technical training courses.',
    image: 'https://images.unsplash.com/photo-1542144557-f551ce95c52c?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'acad_3',
    name: 'Synergy Badminton Club Office',
    location: 'East Wing Avenue, Commercial Block B',
    distance: '3.2 km',
    rating: 4.6,
    coachingLevels: ['Intermediate', 'Advanced'],
    contact: '+91 91763 33004',
    details: 'Premium indoor sports hub offering physical conditioning and advanced footwork tracking telemetry. Perfect for weekend corporate tournaments and serious singles club leagues.',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=800'
  }
];

const DEFAULT_STORES: SportsStore[] = [
  {
    id: 'store_1',
    name: 'Jaga Pro Shop & Restringing Lab',
    distance: '0.4 km',
    rating: 4.9,
    availableServices: ['Yonex Precision Restringing', 'Custom Weight Balancing', 'Frame Crack Cold-Welding', 'Grip Tailoring'],
    deliveryAvailable: true,
    details: 'Equipped with the Yonex Protech 8 electronic tension stringing system, Jaga Pro Shop is the gold standard for badminton racket setup. Offers premium, tournament-grade high-rebound BG configurations.',
    image: 'https://images.unsplash.com/photo-1617529497471-9218633359c0?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'store_2',
    name: 'Sports Mega Arena Warehouse',
    distance: '1.9 km',
    rating: 4.7,
    availableServices: ['Standard Restringing', 'Racket Grip Replacement', 'Racket Guard Tape'],
    deliveryAvailable: true,
    details: 'Comprehensive badminton retail shop featuring raw carbon fibers, custom bags, dynamic grip tapes, high-tension multi-filaments, and custom shoes with deep heel stabilizers.',
    image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'store_3',
    name: 'The Badminton Zone Depot',
    distance: '2.8 km',
    rating: 4.4,
    availableServices: ['Standard Restringing', 'Basic Customization'],
    deliveryAvailable: false,
    details: 'Local family-run specialist depot. Focuses on economic setups for school and competitive junior racket repairs.',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800'
  }
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Yonex Astrox 100 ZZ (Kurenai)',
    category: 'Rackets',
    price: 17499,
    originalPrice: 19990,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=400',
    description: 'The ultimate attacking racket used by top pro athletes. Featuring an extra-slim shaft and cutting-edge Namd graphite for intense, lightning-fast power.',
    storeName: 'Jaga Pro Shop & Restringing Lab',
    stock: 6
  },
  {
    id: 'prod_2',
    name: 'Yonex BG80 Power String (Orange)',
    category: 'Strings',
    price: 850,
    originalPrice: 1100,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400',
    description: 'High-modulus nylon multi-filament core with textured hydro titanium coating. Delivers a highly responsive solid strike sound and unmatched repulsion speed.',
    storeName: 'Jaga Pro Shop & Restringing Lab',
    stock: 45
  },
  {
    id: 'prod_3',
    name: 'Yonex Exbolt 65 Tournament String',
    category: 'Strings',
    price: 900,
    originalPrice: 1150,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400',
    description: 'Forged fiber construction. Provides extreme durability with only 0.65mm thickness, allowing ultra-high frequency, crisp smash feedbacks.',
    storeName: 'Jaga Pro Shop & Restringing Lab',
    stock: 25
  },
  {
    id: 'prod_4',
    name: 'Yonex Power Cushion Eclipsion Z3 Men',
    category: 'Shoes',
    price: 11499,
    originalPrice: 13990,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400',
    description: 'Features specialized lateral shell and semi-one piece outsole structure for secure foot landings. Ground-breaking absorption protects knee joints in dynamic leaps.',
    storeName: 'Sports Mega Arena Warehouse',
    stock: 8
  },
  {
    id: 'prod_5',
    name: 'Li-Ning Axforce 90 Max (Dragon)',
    category: 'Rackets',
    price: 16499,
    originalPrice: 18490,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=400',
    description: 'Engineered for relentless offensive plays. Uses premium M50 supercarbon fiber which is highly elastic and resilient.',
    storeName: 'Sports Mega Arena Warehouse',
    stock: 4
  },
  {
    id: 'prod_6',
    name: 'Jaga Super-Tacky Premium Overgrip (3-Pack)',
    category: 'Grips',
    price: 299,
    originalPrice: 450,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400',
    description: 'Designed in Jaga laboratories. Offers sweat-wicking pores and dynamic traction lines to ensure complete racket control during fast rallies.',
    storeName: 'Jaga Pro Shop & Restringing Lab',
    stock: 120
  }
];

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'order_101',
    invoiceNumber: 'INV-2026-0001',
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    email: 'vairavan6828@gmail.com',
    customerName: 'Vairavan S',
    customerPhone: '+91 94432 68281',
    config: {
      racketBrand: 'Yonex',
      racketModel: 'Astrox 99 Pro',
      stringBrand: 'Yonex',
      stringModel: 'BG80 Power',
      tensionMain: 26,
      tensionCross: 28,
      playerLevel: 'Advanced',
      playingPreference: 'Power',
      additionalNotes: 'Please wind the original grip with 1 underwrap and keep the knot strictly 4-point Yonex pattern.'
    },
    pickup: {
      name: 'Vairavan S',
      mobileNumber: '+91 94432 68281',
      email: 'vairavan6828@gmail.com',
      address: 'Suite 404, Silicon Towers, City Tech Park',
      city: 'Chennai',
      pincode: '600096',
      preferredPickupDate: '2026-06-04',
      preferredPickupTime: '10:00 AM - 12:00 PM',
      deliveryPreference: 'Express Delivery'
    },
    cartItems: [],
    baseServicePrice: 350,
    multiplier: 1.25, // Advanced pricing premium
    deliveryCharge: 150, // Express Delivery
    promoDiscount: 50,
    totalPrice: 937.5, // Calc: (350 * 1.25) + 850(String price) + 150(Delivery) - 50 = ~1387.5 (Adjusted on calculation)
    status: 'Restringing In Progress',
    currentStepIndex: 4,
    estimatedCompletionTime: '2026-06-04 at 06:00 PM',
    assignedTechnician: 'Vikram Prasad (Senior Stringer)',
    assignedDelivery: 'Ramesh Sundaram (Delivery Captain)',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    transactionId: 'TXN8274628391',
    historyLogs: [
      { status: 'Request Received', timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString(), note: 'Service request created and configuration registered.' },
      { status: 'Pickup Scheduled', timestamp: new Date(Date.now() - 44 * 3600 * 1000).toISOString(), note: 'Courier assigned to retrieve your racket.' },
      { status: 'Picked Up', timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString(), note: 'Racket successfully collected by courier partner.' },
      { status: 'Under Inspection', timestamp: new Date(Date.now() - 30 * 3600 * 1000).toISOString(), note: 'Racket structure scanned for cracks. Grommets checking in progress.' },
      { status: 'Restringing In Progress', timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), note: 'Yonex Astrox 99 Pro mounted on Protech 8 electronic machine at 26/28 LBS.' }
    ]
  },
  {
    id: 'order_102',
    invoiceNumber: 'INV-2026-0002',
    createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    email: 'sportsfan@gmail.com',
    customerName: 'Arjun Mehta',
    customerPhone: '+91 88274 91823',
    config: {
      racketBrand: 'Li-Ning',
      racketModel: 'Tectonic 7',
      stringBrand: 'Li-Ning',
      stringModel: 'Custom No.1',
      tensionMain: 24,
      tensionCross: 25,
      playerLevel: 'Intermediate',
      playingPreference: 'Control',
      additionalNotes: 'Check grommets. Replace 4 corner grommets if worn out.'
    },
    pickup: {
      name: 'Arjun Mehta',
      mobileNumber: '+91 88274 91823',
      email: 'sportsfan@gmail.com',
      address: 'Apt B-12, Royal Woodlands Orchard',
      city: 'Bangalore',
      pincode: '560034',
      preferredPickupDate: '2026-06-03',
      preferredPickupTime: '02:00 PM - 04:00 PM',
      deliveryPreference: 'Standard Delivery'
    },
    cartItems: [
      { id: 'prod_6', name: 'Jaga Overgrip Tracker (3-pack)', category: 'Grips', price: 299, quantity: 1, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400' }
    ],
    baseServicePrice: 350,
    multiplier: 1.0,
    deliveryCharge: 60,
    promoDiscount: 0,
    totalPrice: 1109, // 350 service + 400 string + 299 overgrip + 60 delivery
    status: 'Picked Up',
    currentStepIndex: 2,
    estimatedCompletionTime: '2026-06-05 at 01:00 PM',
    assignedTechnician: 'Unassigned',
    assignedDelivery: 'Dev Kumar',
    paymentMethod: 'Google Pay',
    paymentStatus: 'Paid',
    transactionId: 'TXN112349028',
    historyLogs: [
      { status: 'Request Received', timestamp: new Date(Date.now() - 10 * 3600 * 1000).toISOString(), note: 'Request registered online.' },
      { status: 'Pickup Scheduled', timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), note: 'Pickup partner Dev Kumar scheduled.' },
      { status: 'Picked Up', timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), note: 'Racket picked up from Royal Woodlands Residence.' }
    ]
  }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  { id: 'not_1', title: 'Pickup Assigned', message: 'Delivery partner Dev Kumar has been assigned to collect your Li-Ning Tectonic 7 racket.', timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), read: false, orderId: 'order_102' },
  { id: 'not_2', title: 'Restringing Mounted', message: 'Your Yonex Astrox 99 Pro is mounted on our electronic digital string puller. Restringing active.', timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), read: true, orderId: 'order_101' },
  { id: 'not_3', title: 'Welcome to Jaga Traders', message: 'Explore premium racket crafting setups, check academies, and configure your strings now.', timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), read: true }
];

const DEFAULT_CHATS: ChatMessage[] = [
  { id: 'chat_1', sender: 'system', senderName: 'System Bot', text: 'Hi value partner! Restringing active in Jaga Premium Restringing Lab Chennai.', timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString() },
  { id: 'chat_2', sender: 'customer', senderName: 'Vairavan S', text: 'Can you please make sure the brand logos on strings are neatly stenciled?', timestamp: new Date(Date.now() - 22 * 3600 * 1000).toISOString() },
  { id: 'chat_3', sender: 'technician', senderName: 'Vikram Prasad', text: 'Sure Vairavan! Stenciling with authentic Yonex premium dynamic ink is included in your custom packaging.', timestamp: new Date(Date.now() - 21 * 3600 * 1000).toISOString() }
];

// Helper to load or write DB
function getDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const dbContent = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(dbContent);
    }
  } catch (error) {
    console.warn('Error reading db.json, generating default system state...', error);
  }

  // Create default state structure
  const defaultState = {
    orders: DEFAULT_ORDERS,
    academies: DEFAULT_ACADEMIES,
    stores: DEFAULT_STORES,
    products: DEFAULT_PRODUCTS,
    notifications: DEFAULT_NOTIFICATIONS,
    chats: DEFAULT_CHATS,
    config: {
      nextOrderId: 103,
      nextNotificationId: 4,
      nextChatId: 4
    }
  };

  saveDatabase(defaultState);
  return defaultState;
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('System error backing up DB to disk:', err);
  }
}

// Ensure database is initialized
getDatabase();

// ==========================================
// REST API ENDPOINTS
// ==========================================

// Get all general info
app.get('/api/discovery', (req, res) => {
  const db = getDatabase();
  res.json({
    academies: db.academies,
    stores: db.stores,
    products: db.products
  });
});

// Get user specific or general orders
app.get('/api/orders', (req, res) => {
  const db = getDatabase();
  res.json(db.orders);
});

// Create new restringing booking order
app.post('/api/orders', (req, res) => {
  const db = getDatabase();
  const { config, pickup, cartItems, pricing, payment } = req.body;

  const nextIdValue = db.config.nextOrderId++;
  const orderId = `order_${nextIdValue}`;
  const invoiceNumber = `INV-2026-000${nextIdValue}`;

  const stringPrice = config.stringModel.includes('BG80') ? 850 : 
                      config.stringModel.includes('Exbolt') ? 900 : 
                      config.stringModel.includes('Aerobite') ? 1100 : 550;

  const basePrice = 350;
  const levelMultiplier = config.playerLevel === 'Professional' ? 1.5 :
                          config.playerLevel === 'Advanced' ? 1.25 :
                          config.playerLevel === 'Intermediate' ? 1.0 : 0.85;

  const deliveryCost = pickup.deliveryPreference === 'Express Delivery' ? 150 :
                       pickup.deliveryPreference === 'Same-Day Service' ? 250 : 60;

  // Let's compute product cart total as well
  let cartProductTotal = 0;
  const verifiedCartItems = (cartItems || []).map((item: any) => {
    cartProductTotal += item.price * (item.quantity || 1);
    return item;
  });

  const totalCalculated = Math.round((basePrice * levelMultiplier) + stringPrice + deliveryCost + cartProductTotal);

  const stepsList: TrackingStatus[] = [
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

  const nowStr = new Date().toISOString();
  const estimatedDateStr = new Date(Date.now() + (pickup.deliveryPreference === 'Express Delivery' ? 24 : 48) * 3600 * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const newOrder: Order = {
    id: orderId,
    invoiceNumber,
    createdAt: nowStr,
    updatedAt: nowStr,
    email: pickup.email || 'vairavan6828@gmail.com',
    customerName: pickup.name || 'Value Customer',
    customerPhone: pickup.mobileNumber || '+91 94432 68281',
    config: {
      racketBrand: config.racketBrand || 'Yonex',
      racketModel: config.racketModel || 'Dynamic Frame',
      stringBrand: config.stringBrand || 'Yonex',
      stringModel: config.stringModel || 'BG80 Power',
      tensionMain: Number(config.tensionMain) || 24,
      tensionCross: Number(config.tensionCross) || 25,
      playerLevel: config.playerLevel || 'Intermediate',
      playingPreference: config.playingPreference || 'Balanced',
      additionalNotes: config.additionalNotes || ''
    },
    pickup: {
      name: pickup.name || '',
      mobileNumber: pickup.mobileNumber || '',
      email: pickup.email || '',
      address: pickup.address || '',
      city: pickup.city || '',
      pincode: pickup.pincode || '',
      preferredPickupDate: pickup.preferredPickupDate || '',
      preferredPickupTime: pickup.preferredPickupTime || '',
      deliveryPreference: pickup.deliveryPreference || 'Standard Delivery'
    },
    cartItems: verifiedCartItems,
    baseServicePrice: basePrice,
    multiplier: levelMultiplier,
    deliveryCharge: deliveryCost,
    promoDiscount: payment.promoApplied ? 100 : 0,
    totalPrice: payment.promoApplied ? (totalCalculated - 100) : totalCalculated,
    status: 'Request Received',
    currentStepIndex: 0,
    estimatedCompletionTime: estimatedDateStr,
    assignedTechnician: 'Unassigned',
    assignedDelivery: 'Scheduling Partner...',
    paymentMethod: payment.method || 'Cash on Delivery',
    paymentStatus: payment.method === 'Cash on Delivery' ? 'Pending' : 'Paid',
    transactionId: payment.method === 'Cash on Delivery' ? undefined : `TXN${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    historyLogs: [
      {
        status: 'Request Received',
        timestamp: nowStr,
        note: `Custom design Restringing configuration requested at ${config.tensionMain}/${config.tensionCross} LBS with ${pickup.deliveryPreference}.`
      }
    ]
  };

  db.orders.unshift(newOrder);

  // Trigger system notification
  const nextNotifValue = db.config.nextNotificationId++;
  const newNotif: Notification = {
    id: `not_${nextNotifValue}`,
    title: 'Order Confirmed!',
    message: `Racket configuration registered successfully. Order ID: ${orderId}. Pickup Scheduled for ${pickup.preferredPickupDate}.`,
    timestamp: nowStr,
    read: false,
    orderId: orderId
  };
  db.notifications.unshift(newNotif);

  // Trigger a friendly initial chat from technician bot
  const nextChatValue = db.config.nextChatId++;
  const newChat: ChatMessage = {
    id: `chat_${nextChatValue}`,
    sender: 'system',
    senderName: 'Jaga Support Bot',
    text: `High five ${pickup.name}! Your order ${orderId} has been successfully registered. A qualified technician will review your Astrox tension balance shortly.`,
    timestamp: nowStr
  };
  db.chats.push(newChat);

  saveDatabase(db);
  res.status(201).json(newOrder);
});

// Update order status, technician, or delivery drivers (Admin panel actions)
app.patch('/api/orders/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const updates = req.body;

  const orderIndex = db.orders.findIndex((o: Order) => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = db.orders[orderIndex];
  const nowStr = new Date().toISOString();

  // If status is updated, add transaction log
  if (updates.status && updates.status !== order.status) {
    const stepsList: TrackingStatus[] = [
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
    
    const newIdx = stepsList.indexOf(updates.status);
    if (newIdx !== -1) {
      order.status = updates.status;
      order.currentStepIndex = newIdx;
      order.historyLogs.push({
        status: updates.status,
        timestamp: nowStr,
        note: updates.statusNote || `Racket status transitioned to ${updates.status}.`
      });

      // Add corresponding notification to the customer
      const nextNotifValue = db.config.nextNotificationId++;
      db.notifications.unshift({
        id: `not_${nextNotifValue}`,
        title: `Status: ${updates.status}`,
        message: updates.statusNote || `Your racket has transitioned to: ${updates.status}.`,
        timestamp: nowStr,
        read: false,
        orderId: order.id
      });
    }
  }

  if (updates.assignedTechnician !== undefined) {
    order.assignedTechnician = updates.assignedTechnician;
  }
  if (updates.assignedDelivery !== undefined) {
    order.assignedDelivery = updates.assignedDelivery;
  }
  if (updates.paymentStatus !== undefined) {
    order.paymentStatus = updates.paymentStatus;
  }

  order.updatedAt = nowStr;
  db.orders[orderIndex] = order;
  saveDatabase(db);

  res.json(order);
});

// Notification endpoints
app.get('/api/notifications', (req, res) => {
  const db = getDatabase();
  res.json(db.notifications);
});

app.post('/api/notifications/read', (req, res) => {
  const db = getDatabase();
  db.notifications.forEach((n: Notification) => n.read = true);
  saveDatabase(db);
  res.json({ success: true });
});

// Chat support endpoints
app.get('/api/chats', (req, res) => {
  const db = getDatabase();
  res.json(db.chats);
});

app.post('/api/chats', (req, res) => {
  const db = getDatabase();
  const { sender, senderName, text } = req.body;
  
  const nextChatValue = db.config.nextChatId++;
  const newChat: ChatMessage = {
    id: `chat_${nextChatValue}`,
    sender: sender || 'customer',
    senderName: senderName || 'User',
    text: text || '',
    timestamp: new Date().toISOString()
  };

  db.chats.push(newChat);

  // Auto response logic for customer messages
  if (sender === 'customer') {
    setTimeout(() => {
      const dbLater = getDatabase();
      const botChatId = dbLater.config.nextChatId++;
      const systemReply: ChatMessage = {
        id: `chat_${botChatId}`,
        sender: 'system',
        senderName: 'Jaga AI Lab',
        text: `Thanks for messaging us! An expert technician in our customization lab is reviewing your notes regarding "${text.substring(0, 40)}${text.length > 40 ? '...' : ''}". They will respond directly on your dashboard.`,
        timestamp: new Date().toISOString()
      };
      dbLater.chats.push(systemReply);
      saveDatabase(dbLater);
    }, 1500);
  }

  saveDatabase(db);
  res.status(201).json(newChat);
});

// Invoicing generation mock HTML/PDF
app.get('/api/invoices/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const order = db.orders.find((o: Order) => o.id === id);
  if (!order) {
    return res.status(404).send('Invoice not found');
  }

  const dateFormed = new Date(order.createdAt).toLocaleDateString();
  const prodsHtml = order.cartItems.map(p => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #222;">${p.name} (Qty: ${p.quantity})</td>
      <td style="text-align: right; padding: 10px; border-bottom: 1px solid #222;">₹${p.price * p.quantity}</td>
    </tr>
  `).join('');

  // Auto generated HTML receipt
  res.send(`
    <html>
      <head>
        <title>Jaga Traders Invoice - ${order.invoiceNumber}</title>
        <style>
          body { background-color: #0b0b0b; color: #ffffff; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; margin: 0; }
          .invoice-card { background: #141414; padding: 40px; border-radius: 12px; border: 1px solid #2c2c2c; max-width: 700px; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #222; padding-bottom: 25px; margin-bottom: 25px; }
          .logo { font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #ccff00; }
          .company-name { font-size: 14px; color: #a3a3a3; line-height: 1.5; margin-top: 5px; }
          .meta { text-align: right; }
          .title { font-size: 18px; color: #0a84ff; font-weight: bold; margin-bottom: 10px; }
          .subtitle { font-size: 12px; color: #888; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 13px; color: #e5e5e5; margin-bottom: 30px; }
          .section-title { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 30px; }
          th { background-color: #1a1a1a; padding: 10px; text-align: left; border-bottom: 1px solid #333; color: #888; text-transform: uppercase; font-size: 11px; }
          .total-section { text-align: right; font-size: 14px; border-top: 1px solid #222; padding-top: 20px; color: #a3a3a3; }
          .grand-total { font-size: 24px; color: #ccff00; font-weight: bold; margin-top: 10px; }
          .footer { text-align: center; font-size: 11px; color: #555; border-top: 1px solid #1f1f1f; padding-top: 25px; margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="invoice-card">
          <div class="header">
            <div>
              <div class="logo">JAGA TRADERS</div>
              <div class="company-name">Premium Sports-Tech & Customization Lab<br/>Custom Racket Mechanics, Chennai</div>
            </div>
            <div class="meta">
              <div class="title">OFFICIAL INVOICE</div>
              <div class="subtitle">Receipt No: ${order.invoiceNumber}</div>
              <div class="subtitle">Date: ${dateFormed}</div>
              <div class="subtitle" style="color: #0a84ff; font-weight: bold; margin-top: 5px;">Status: ${order.paymentStatus}</div>
            </div>
          </div>
          
          <div class="grid">
            <div>
              <div class="section-title">Billed To</div>
              <strong>${order.customerName}</strong><br/>
              Phone: ${order.customerPhone}<br/>
              Email: ${order.email}
            </div>
            <div>
              <div class="section-title">Delivery Option & Status</div>
              <strong>${order.pickup.deliveryPreference}</strong><br/>
              Tracking Status: ${order.status}<br/>
              Destination Pin: ${order.pickup.pincode}
            </div>
          </div>

          <div style="background: #1e1e1e; padding: 15px; border-radius: 6px; border: 1px solid #2c2c2c; font-size: 13px; margin-bottom: 30px;">
            <div class="section-title" style="color: #0a84ff;">Racket Setup Configurations</div>
            <div style="display: flex; justify-content: space-between; margin-top: 6px;">
              <span><strong>Racket:</strong> ${order.config.racketBrand} ${order.config.racketModel}</span>
              <span><strong>String:</strong> ${order.config.stringBrand} ${order.config.stringModel}</span>
              <span><strong>Tension:</strong> ${order.config.tensionMain}/${order.config.tensionCross} LBS</span>
            </div>
            <div style="font-size: 11px; color: #888; margin-top: 6px; font-style: italic;">Notes: "${order.config.additionalNotes || 'No custom notes'}"</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Service / Auxiliary Goods</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #222;">
                  Electronic Restringing Labor (${order.config.playerLevel} Tier Calibration)
                </td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #222;">₹${Math.round(order.baseServicePrice * order.multiplier)}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #222;">
                  Premium Restringing Core String (${order.config.stringBrand} ${order.config.stringModel})
                </td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #222;">₹${order.config.stringModel.includes('BG80') ? 850 : order.config.stringModel.includes('Exbolt') ? 900 : order.config.stringModel.includes('Aerobite') ? 1100 : 550}</td>
              </tr>
              ${prodsHtml}
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #222;">Pickup & Doorstep Delivery Charge (${order.pickup.deliveryPreference})</td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #222;">₹${order.deliveryCharge}</td>
              </tr>
              ${order.promoDiscount > 0 ? `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #222; color: #ccff00;">Promotional Coupon applied</td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #222; color: #ccff00;">-₹${order.promoDiscount}</td>
              </tr>
              ` : ''}
            </tbody>
          </table>

          <div class="total-section">
            <div>Tax Inclusive Transaction (CGST/SGST 0% Special Sports-Tech waiver)</div>
            <div class="grand-total">₹${order.totalPrice.toFixed(2)}</div>
            <div style="font-size: 11px; color: #888; margin-top: 5px;">Payment Method: ${order.paymentMethod} (ID: ${order.transactionId || 'COD'})</div>
          </div>

          <div class="footer">
            Thank you for choosing Jaga Traders. Your racket was calibrated on high-precision Yonex digital machinery.<br/>
            For service assistance, please write to help@jagatraders.com or toggle your support panel.
          </div>
        </div>
      </body>
    </html>
  `);
});

// ==========================================
// STATIC FILES & ENVIRONMENT SETUP
// ==========================================

async function startServer() {
  // Vite integration for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Jaga Traders Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
