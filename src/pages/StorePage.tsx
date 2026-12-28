import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Info,
  Loader2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatInr, STORE_PRODUCTS } from '../data/catalog';
import {
  fetchCart,
  fetchOrders,
  recordOrder,
  removeCartItem,
  saveCartItem,
} from '../lib/firestoreService';
import { CartItemRecord, OrderRecord, SupplementProduct } from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

const CATEGORIES = ['All', 'Protein', 'Strength', 'Vitamins', 'Snacks'] as const;

export function StorePage() {
  const { user, isEmailVerified } = useAuth();
  const [tab, setTab] = useState<'shop' | 'orders'>('shop');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedProduct, setSelectedProduct] = useState<SupplementProduct | null>(null);
  const [cart, setCart] = useState<CartItemRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Net Banking'>('UPI');
  const [processing, setProcessing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadStoreData = useCallback(async () => {
    if (!user || !isEmailVerified) return;
    try {
      const [c, o] = await Promise.all([fetchCart(user.uid), fetchOrders(user.uid)]);
      setCart(c);
      setOrders(o);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load cart or orders.');
    }
  }, [user, isEmailVerified]);

  useEffect(() => {
    void loadStoreData();
  }, [loadStoreData]);

  const filtered = STORE_PRODUCTS.filter(
    (p) => category === 'All' || p.category === category
  );

  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.priceInr * i.qty, 0);

  const handleAddToCart = async (product: SupplementProduct) => {
    if (!user || !isEmailVerified) {
      setNotice('Sign in and verify your email address to add items to your saved cart.');
      return;
    }
    const existing = cart.find((c) => c.productId === product.id);
    const nextItem: CartItemRecord = {
      productId: product.id,
      name: product.name,
      priceInr: product.priceInr,
      qty: existing ? Math.min(20, existing.qty + 1) : 1,
    };
    await saveCartItem(user.uid, nextItem);
    await loadStoreData();
    setCartOpen(true);
  };

  const handleQty = async (item: CartItemRecord, delta: number) => {
    if (!user || !isEmailVerified) return;
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      await removeCartItem(user.uid, item.productId);
    } else {
      await saveCartItem(user.uid, { ...item, qty: Math.min(20, nextQty) });
    }
    await loadStoreData();
  };

  const handleCheckout = async () => {
    if (!user || !isEmailVerified || cart.length === 0) return;
    setProcessing(true);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountInr: cartTotal,
          paymentMethod,
          itemsCount: cartCount,
        }),
      });
      const data = (await res.json()) as {
        orderNumber?: string;
        paymentMode?: 'sandbox' | 'live';
        status?: 'recorded_sandbox' | 'pending';
        message?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Checkout request failed.');

      const orderNumber = data.orderNumber || `HF-${Date.now().toString().slice(-6)}`;
      const paymentMode = data.paymentMode || 'sandbox';
      const status = data.status || 'recorded_sandbox';

      await recordOrder(user.uid, {
        orderNumber,
        itemsSummary: cart.map((c) => `${c.name} ×${c.qty}`).join(', '),
        itemsCount: cartCount,
        totalInr: cartTotal,
        paymentMethod,
        paymentMode,
        status,
      });

      // Clear cart
      await Promise.all(cart.map((c) => removeCartItem(user.uid, c.productId)));
      await loadStoreData();
      setCheckoutOpen(false);
      setCartOpen(false);
      setTab('orders');
      setNotice(
        data.message ||
          `Order ${orderNumber} recorded in ${paymentMode === 'sandbox' ? 'Sandbox Mode (no real charge)' : 'live pending state'}.`
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline font-bold text-2xl text-navy-brand">Supplement Store</h2>
          <p className="text-sm text-light-on-surface-variant">
            Explore lab-verified essentials, inspect nutrition labels, and manage saved orders.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex p-1 rounded-xl bg-light-surface-container border border-light-outline-variant">
            <button
              type="button"
              onClick={() => setTab('shop')}
              className={`px-3 py-1.5 rounded-lg text-xs font-label font-semibold cursor-pointer ${
                tab === 'shop' ? 'bg-navy-brand text-lime-brand' : 'text-light-on-surface-variant'
              }`}
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-label font-semibold cursor-pointer ${
                tab === 'orders' ? 'bg-navy-brand text-lime-brand' : 'text-light-on-surface-variant'
              }`}
            >
              Orders ({orders.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-brand text-lime-brand font-label text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4" />
            Cart ({cartCount})
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'shop' && (
        <>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-label font-semibold cursor-pointer ${
                  category === c
                    ? 'bg-lime-brand text-on-lime-brand'
                    : 'bg-white border border-light-outline-variant text-navy-brand hover:bg-light-surface-container'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-navy-brand overflow-hidden">
                  <ImageWithFallback
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={p.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[11px] font-label font-semibold uppercase mb-1.5">
                    <span className="text-light-secondary">{p.category}</span>
                    <span className="text-success">{p.badge}</span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-navy-brand">{p.name}</h3>
                  <p className="text-xs font-mono text-light-on-surface-variant mt-0.5">
                    {p.servingMeta}
                  </p>
                  <p className="text-sm text-light-on-surface-variant mt-2 flex-1">
                    {p.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-lg text-navy-brand tabular-nums">
                      {formatInr(p.priceInr)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(p)}
                        className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs font-label font-semibold text-navy-brand hover:bg-light-surface-container cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAddToCart(p)}
                        className="px-3 py-2 rounded-lg bg-navy-brand text-lime-brand text-xs font-label font-bold hover:opacity-90 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          {orders.length === 0 ? (
            <div className="py-14 text-center text-sm text-light-on-surface-variant">
              <Package className="w-8 h-8 mx-auto mb-2 text-light-outline" />
              <p>No orders recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-navy-brand">
                        {o.orderNumber}
                      </td>
                      <td className="py-3 px-4 text-xs">{o.itemsSummary}</td>
                      <td className="py-3 px-4 text-xs">{o.paymentMethod}</td>
                      <td className="py-3 px-4 text-xs">
                        {o.status === 'recorded_sandbox'
                          ? 'Sandbox Order (No Charge)'
                          : o.status === 'paid'
                          ? 'Paid'
                          : 'Pending Verification'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                        {formatInr(o.totalInr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-label font-bold uppercase text-light-secondary">
                  {selectedProduct.category} &middot; {selectedProduct.badge}
                </p>
                <h3 className="font-headline font-bold text-2xl text-navy-brand mt-0.5">
                  {selectedProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-light-on-surface-variant">{selectedProduct.description}</p>
            <div>
              <h4 className="font-label font-bold text-xs uppercase text-navy-brand mb-2">
                Ingredients
              </h4>
              <ul className="text-xs text-light-on-surface-variant space-y-1">
                {selectedProduct.ingredients.map((ing) => (
                  <li key={ing}>&bull; {ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-label font-bold text-xs uppercase text-navy-brand mb-2">
                Nutrition Facts (per serving)
              </h4>
              <div className="border border-light-outline-variant rounded-xl divide-y divide-light-outline-variant text-xs">
                {selectedProduct.nutritionFacts.map((nf) => (
                  <div key={nf.label} className="px-3.5 py-2 flex justify-between">
                    <span className="text-light-on-surface-variant">{nf.label}</span>
                    <span className="font-mono font-bold text-navy-brand tabular-nums">
                      {nf.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-light-on-surface-variant">
              General dietary supplement information only. Not intended to diagnose, treat, cure, or
              prevent any disease.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
              <span className="font-mono font-bold text-2xl text-navy-brand tabular-nums">
                {formatInr(selectedProduct.priceInr)}
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleAddToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-light-outline-variant flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-navy-brand inline-flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> Your Cart ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-lg hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 divide-y divide-light-outline-variant">
              {cart.length === 0 ? (
                <p className="text-sm text-light-on-surface-variant text-center py-12">
                  Your cart is currently empty.
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-navy-brand">{item.name}</p>
                      <p className="text-xs font-mono text-light-on-surface-variant tabular-nums">
                        {formatInr(item.priceInr)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleQty(item, -1)}
                        className="p-1 rounded border border-light-outline-variant cursor-pointer"
                      >
                        {item.qty === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleQty(item, 1)}
                        className="p-1 rounded border border-light-outline-variant cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-light-outline-variant space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-light-on-surface-variant">Total</span>
                <span className="font-mono font-bold text-xl text-navy-brand tabular-nums">
                  {formatInr(cartTotal)}
                </span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setCheckoutOpen(true)}
                className="w-full py-3 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-xl text-navy-brand">Checkout Summary</h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1 rounded-lg hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-warning" />
              <p>
                <strong>Sandbox Checkout Notice:</strong> When live Razorpay keys are not
                configured on the server, orders are recorded safely as{' '}
                <em>Sandbox Mode — no real charge</em>. No card numbers are collected or stored.
              </p>
            </div>

            <div>
              <label className="block text-xs font-label font-semibold mb-2">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {(['UPI', 'Card', 'Net Banking'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 rounded-lg text-xs font-label font-semibold border cursor-pointer ${
                      paymentMethod === m
                        ? 'bg-navy-brand text-lime-brand border-navy-brand'
                        : 'border-light-outline-variant text-navy-brand'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
              <span className="text-sm text-light-on-surface-variant">Order Total</span>
              <span className="font-mono font-bold text-xl text-navy-brand tabular-nums">
                {formatInr(cartTotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={() => void handleCheckout()}
              className="w-full py-3 rounded-xl bg-navy-brand text-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Confirm Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
