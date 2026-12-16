import {
  Package,
  CheckCircle2,
  FileEdit,
  FolderTree,
  Users,
  UserPlus,
  ShoppingBag,
  Clock,
  Truck,
  XCircle,
  IndianRupee,
  MessageSquareQuote,
} from 'lucide-react';

// ── Hero Overview Cards (Top 2-Column Spotlight) ─────────────────────────────
export const HERO_CARDS = [
  {
    key: 'totalRevenue',
    label: 'Total Revenue',
    subtitle: 'Gross store earnings across all orders',
    badge: 'Revenue',
    icon: IndianRupee,
    color: '#059669',
    bg: '#ecfdf5',
    borderTint: '#a7f3d0',
    isCurrency: true,
    to: '/admin/orders',
  },
  {
    key: 'totalOrders',
    label: 'Total Orders',
    subtitle: 'Complete fulfillment pipeline overview',
    badge: 'Orders',
    icon: ShoppingBag,
    color: '#4f46e5',
    bg: '#eef2ff',
    borderTint: '#c7d2fe',
    to: '/admin/orders',
  },
];

// ── Organized Stat Card Groups (12 Cards = 3 × 4 Symmetrical Grid) ───────────
export const STAT_SECTIONS = [
  {
    id: 'orders',
    title: 'Order Pipeline',
    description: 'Live fulfillment breakdown across order stages',
    cards: [
      {
        key: 'pendingOrders',
        label: 'Pending Orders',
        subtitle: 'Awaiting confirmation & packing',
        tag: 'Fulfillment',
        icon: Clock,
        color: '#d97706',
        bg: '#fffbeb',
        ratioOf: 'totalOrders',
        ratioLabel: 'of orders',
        to: '/admin/orders',
      },
      {
        key: 'shippedOrders',
        label: 'Shipped Orders',
        subtitle: 'Dispatched & currently in transit',
        tag: 'Logistics',
        icon: Truck,
        color: '#0284c7',
        bg: '#f0f9ff',
        ratioOf: 'totalOrders',
        ratioLabel: 'of orders',
        to: '/admin/orders',
      },
      {
        key: 'deliveredOrders',
        label: 'Delivered Orders',
        subtitle: 'Successfully completed deliveries',
        tag: 'Completed',
        icon: CheckCircle2,
        color: '#16a34a',
        bg: '#f0fdf4',
        ratioOf: 'totalOrders',
        ratioLabel: 'success rate',
        to: '/admin/orders',
      },
      {
        key: 'cancelledOrders',
        label: 'Cancelled Orders',
        subtitle: 'Voided or customer-cancelled',
        tag: 'Returns',
        icon: XCircle,
        color: '#dc2626',
        bg: '#fef2f2',
        ratioOf: 'totalOrders',
        ratioLabel: 'cancel rate',
        to: '/admin/orders',
      },
    ],
  },
  {
    id: 'catalog',
    title: 'Catalog & Inventory',
    description: 'Master products, storefront visibility, and categories',
    cards: [
      {
        key: 'totalProducts',
        label: 'Total Products',
        subtitle: 'All master SKUs in catalog',
        tag: 'Inventory',
        icon: Package,
        color: '#2563eb',
        bg: '#eff6ff',
        to: '/admin/products',
      },
      {
        key: 'totalPublishedProducts',
        label: 'Live Products',
        subtitle: 'Published & visible on storefront',
        tag: 'Active',
        icon: CheckCircle2,
        color: '#059669',
        bg: '#ecfdf5',
        ratioOf: 'totalProducts',
        ratioLabel: 'live share',
        to: '/admin/products',
      },
      {
        key: 'totalDraftProducts',
        label: 'Draft Products',
        subtitle: 'Unpublished items in preparation',
        tag: 'Staging',
        icon: FileEdit,
        color: '#d97706',
        bg: '#fffbeb',
        ratioOf: 'totalProducts',
        ratioLabel: 'draft share',
        to: '/admin/products',
      },
      {
        key: 'totalCategories',
        label: 'Categories',
        subtitle: 'Active store taxonomy collections',
        tag: 'Taxonomy',
        icon: FolderTree,
        color: '#7c3aed',
        bg: '#f5f3ff',
        to: '/admin/categories',
      },
    ],
  },
  {
    id: 'customers',
    title: 'Customers & Reviews',
    description: 'User acquisition, engagement, and moderation queue',
    cards: [
      {
        key: 'pendingReviewsCount',
        label: 'Pending Reviews',
        subtitle: 'Customer ratings awaiting approval',
        tag: 'Moderation',
        icon: MessageSquareQuote,
        color: '#ea580c',
        bg: '#fff7ed',
        hasInfo: true,
        tooltip: 'Customer reviews awaiting moderation (Click to review)',
        to: '/admin/reviews',
      },
      {
        key: 'totalRegisteredUsers',
        label: 'Registered Users',
        subtitle: 'Verified customer accounts',
        tag: 'Accounts',
        icon: Users,
        color: '#0284c7',
        bg: '#f0f9ff',
        to: '/admin/users',
      },
      {
        key: 'totalActiveRegisteredUsers',
        label: 'Active Users (30d)',
        subtitle: 'Logged in within last 30 days',
        tag: 'Engagement',
        icon: Users,
        color: '#0d9488',
        bg: '#f0fdfa',
        ratioOf: 'totalRegisteredUsers',
        ratioLabel: 'active rate',
        hasInfo: true,
        tooltip: 'Customers who logged in during the last 30 days',
        to: '/admin/users',
      },
      {
        key: 'totalGuestUsers',
        label: 'Guest Customers',
        subtitle: 'One-time checkout shoppers',
        tag: 'Checkout',
        icon: UserPlus,
        color: '#ca8a04',
        bg: '#fefce8',
      },
    ],
  },
];

// Flat export preserved for compatibility
export const STAT_CARDS = [
  ...HERO_CARDS,
  ...STAT_SECTIONS.flatMap((section) => section.cards),
];

// ── Order Pipeline Segments (for Total Orders mini bar) ──────────────────────
export const ORDER_BREAKDOWN_SEGMENTS = [
  { key: 'deliveredOrders', label: 'Delivered', color: '#16a34a' },
  { key: 'shippedOrders', label: 'Shipped', color: '#0284c7' },
  { key: 'pendingOrders', label: 'Pending', color: '#f59e0b' },
  { key: 'cancelledOrders', label: 'Cancelled', color: '#dc2626' },
];

// ── Formatting Helpers ───────────────────────────────────────────────────────
export function formatCount(value) {
  return Number(value || 0).toLocaleString('en-IN');
}

export function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

export function formatStatValue(value, isCurrency = false) {
  return isCurrency ? formatCurrency(value) : formatCount(value);
}

export function computeRatio(part, total) {
  const numPart = Number(part || 0);
  const numTotal = Number(total || 0);
  if (numTotal <= 0 || numPart <= 0) return 0;
  return Math.min(100, Math.round((numPart / numTotal) * 100));
}
