import { Home, Zap, ShoppingCart, UtensilsCrossed, Car, RefreshCw, MoreHorizontal } from 'lucide-react';

export const CATEGORIES = [
  { value: 'rent', label: 'Rent', icon: Home, color: '#6366f1' },
  { value: 'utilities', label: 'Utilities', icon: Zap, color: '#f59e0b' },
  { value: 'groceries', label: 'Groceries', icon: ShoppingCart, color: '#10b981' },
  { value: 'food', label: 'Food', icon: UtensilsCrossed, color: '#ef4444' },
  { value: 'travel', label: 'Travel', icon: Car, color: '#3b82f6' },
  { value: 'subscription', label: 'Subscription', icon: RefreshCw, color: '#8b5cf6' },
  { value: 'other', label: 'Other', icon: MoreHorizontal, color: '#6b7280' },
];

export function getCategoryMeta(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
}
