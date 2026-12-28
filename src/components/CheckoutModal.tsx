import { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Smartphone, X } from 'lucide-react';
import { formatInr } from '../data/fitnessData';
import { SupplementProduct } from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface CheckoutModalProps {
  product: SupplementProduct | null;
  onClose: () => void;
  onConfirmOrder: (product: SupplementProduct, method: 'UPI' | 'Card' | 'Net Banking') => void;
}

export function CheckoutModal({ product, onClose, onConfirmOrder }: CheckoutModalProps) {
  const [method, setMethod] = useState<'UPI' | 'Card' | 'Net Banking'>('UPI');
  const [upiId, setUpiId] = useState('athlete@upi');
  const [confirmed, setConfirmed] = useState(false);

  if (!product) return null;

  function handlePay() {
    if (!product) return;
    onConfirmOrder(product, method);
    setConfirmed(true);
  }

  function handleDone() {
    setConfirmed(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-brand/80 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest rounded-xl max-w-md w-full border border-light-outline-variant overflow-hidden shadow-2xl">
        <header className="bg-navy-brand text-light-on-primary px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-headline text-base font-bold">Razorpay Secure Checkout</h2>
            <p className="font-mono text-xs text-lime-brand tabular-nums">
              {formatInr(product.priceInr)} · Incl. taxes
            </p>
          </div>
          <button
            type="button"
            onClick={handleDone}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-full hover:bg-dark-surface-container flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {confirmed ? (
          <div className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-lime-brand text-on-lime-brand flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-xl font-bold text-light-on-surface">
                Order Recorded
              </h3>
              <p className="font-body text-sm text-light-on-surface-variant mt-1">
                {product.name} ({formatInr(product.priceInr)}) via {method} has been added to your
                order log and synced with inventory.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDone}
              className="w-full py-3 rounded-full bg-navy-brand text-lime-brand font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="p-6 flex flex-col gap-5">
            <div className="flex items-center gap-4 pb-4 border-b border-light-surface-container-low">
              <ImageWithFallback
                src={product.image}
                alt={product.name}
                fallbackLabel={product.name}
                className="w-16 h-16 rounded-md object-cover bg-light-surface-container-low shrink-0"
              />
              <div>
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  {product.name}
                </h3>
                <p className="font-mono text-xs text-light-on-surface-variant">
                  {product.servingMeta}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Select payment method
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['UPI', 'Card', 'Net Banking'] as const).map((opt) => {
                  const Icon =
                    opt === 'UPI' ? Smartphone : opt === 'Card' ? CreditCard : Landmark;
                  const active = method === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMethod(opt)}
                      className={`py-2.5 px-2 rounded-md border flex flex-col items-center gap-1 font-label text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-navy-brand text-light-on-primary border-navy-brand'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {method === 'UPI' && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  UPI ID
                </span>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@upi"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant font-mono text-sm text-light-on-surface"
                />
              </label>
            )}

            <button
              type="button"
              onClick={handlePay}
              className="w-full py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Confirm {formatInr(product.priceInr)} via {method}
            </button>
            <p className="text-center font-mono text-[11px] text-light-on-surface-variant">
              Sandbox checkout preview · No real charge will be processed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
