// Jaga Traders - Type Definitions

export type UserRole = 'customer' | 'admin' | 'technician' | 'delivery';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

export type TrackingStatus =
  | 'Request Received'
  | 'Pickup Scheduled'
  | 'Picked Up'
  | 'Under Inspection'
  | 'Restringing In Progress'
  | 'Quality Check'
  | 'Ready for Dispatch'
  | 'Out for Delivery'
  | 'Delivered';

export interface ServiceConfig {
  racketBrand: string;
  racketModel: string;
  stringBrand: string;
  stringModel: string;
  tensionMain: number; // LBS
  tensionCross: number; // LBS
  playerLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
  playingPreference: 'Power' | 'Control' | 'Balanced' | 'Defensive' | 'Offensive';
  additionalNotes: string;
}

export interface PickupDropDetails {
  name: string;
  mobileNumber: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  preferredPickupDate: string;
  preferredPickupTime: string;
  deliveryPreference: 'Standard Delivery' | 'Express Delivery' | 'Same-Day Service';
}

export interface Order {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  updatedAt: string;
  
  // Customer details
  email: string;
  customerName: string;
  customerPhone: string;
  
  // Configuration
  config: ServiceConfig;
  
  // Pickup and Delivery
  pickup: PickupDropDetails;
  
  // Services & Products State
  cartItems: {
    id: string;
    name: string;
    category: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  
  // Pricing
  baseServicePrice: number;
  multiplier: number;
  deliveryCharge: number;
  promoDiscount: number;
  totalPrice: number;
  
  // Workflow Tracker
  status: TrackingStatus;
  currentStepIndex: number; // 0 to 8
  estimatedCompletionTime: string;
  
  // Assignment details
  assignedTechnician: string; // Id/Name of assigned technician 
  assignedDelivery: string; // Id/Name of assigned delivery partner
  
  // Payment Mode
  paymentMethod: 'UPI' | 'Google Pay' | 'PhonePe' | 'Paytm' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Cash on Delivery';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  transactionId?: string;
  
  // Internal Updates & Log
  historyLogs: {
    status: TrackingStatus;
    timestamp: string;
    note: string;
  }[];
}

export interface Academy {
  id: string;
  name: string;
  location: string;
  distance: string;
  rating: number;
  coachingLevels: string[];
  contact: string;
  details: string;
  image: string;
}

export interface SportsStore {
  id: string;
  name: string;
  distance: string;
  rating: number;
  availableServices: string[];
  deliveryAvailable: boolean;
  details: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  image: string;
  description: string;
  storeName: string;
  stock: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  orderId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'system' | 'technician' | 'delivery';
  senderName: string;
  text: string;
  timestamp: string;
}
