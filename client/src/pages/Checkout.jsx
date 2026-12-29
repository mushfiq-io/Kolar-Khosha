import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT } from '../../../shared/format.js';

export default function Checkout() {
  const { user, cart, refreshCart, navigate, setDrawer, notify } = useApp();
  const [form, setForm] = useState({
    shippingName: user?.name || '',
    shippingPhone: user?.phone || '',
    shippingAddress: user?.address || '',
    shippingCity: 'Dhaka',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/29',
    cvc: '123',
    simulateFailure: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user && user.role !== 'customer') {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <h1 className="font-headline text-headline-lg">Checkout is customer-only</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Seller and admin accounts operate dashboards and cannot purchase products.
        </p>
        <button type="button" onClick={() => navigate(user.role)} className="kk-btn-primary">Back to {user.role} dashboard</button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <h1 className="font-headline text-headline-lg">Checkout</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Log in to complete your order and track its delivery.</p>
        <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary">Log In to Checkout</button>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <h1 className="font-headline text-headline-lg">Your bag is empty</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Add a few drops or generate a full fit before checking out.</p>
        <button type="button" onClick={() => navigate('studio')} className="kk-btn-primary">Build a Fit</button>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const payload = {
        shippingName: form.shippingName,
        shippingPhone: form.shippingPhone,
        shippingAddress: form.shippingAddress,
        shippingCity: form.shippingCity,
        cardNumber: form.cardNumber.replace(/\s+/g, ''),
        expiry: form.expiry,
        cvc: form.cvc,
        simulateFailure: form.simulateFailure,
      };
      const data = await api('/orders', { method: 'POST', body: payload });
      await refreshCart();
      notify(`Order ${data.order.order_code} placed · ${data.paymentRef}`);
      navigate('orders');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div>
        <h1 className="font-headline text-display-md text-light-on-surface">Checkout</h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Shipping details + sandbox payment. No real charges are made.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form onSubmit={submit} className="lg:col-span-7 kk-card p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm">1. Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Full Name</span>
                <input required className="kk-input" value={form.shippingName} onChange={(e) => setForm({ ...form, shippingName: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Phone</span>
                <input required className="kk-input" value={form.shippingPhone} onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })} />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Street Address</span>
              <input required className="kk-input" value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">City</span>
              <input required className="kk-input" value={form.shippingCity} onChange={(e) => setForm({ ...form, shippingCity: e.target.value })} />
            </label>
          </section>

          <section className="border-t-2 border-ink-border pt-gutter-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm">2. Sandbox Payment</h2>
              <span className="kk-hex px-2 py-0.5 rounded-full bg-light-secondary-container border border-ink-border">TEST MODE</span>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Card Number</span>
              <input required inputMode="numeric" className="kk-input kk-hex" value={form.cardNumber} onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Expiry (MM/YY)</span>
                <input required className="kk-input kk-hex" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">CVC</span>
                <input required inputMode="numeric" className="kk-input kk-hex" value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value })} />
              </label>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.simulateFailure} onChange={(e) => setForm({ ...form, simulateFailure: e.target.checked })} className="w-4 h-4 accent-light-primary" />
              <span className="font-body text-body-sm text-light-on-surface-variant">Simulate declined payment (test error handling)</span>
            </label>
            {error && <div className="p-3 rounded-md border-2 border-light-error bg-light-error-container text-light-on-error-container font-body text-body-sm">{error}</div>}
          </section>

          <button type="submit" disabled={busy} className="kk-btn-primary w-full">
            {busy ? 'Processing sandbox payment…' : `Pay ${formatBDT(cart.total)} & Place Order`}
          </button>
        </form>

        <aside className="lg:col-span-5 kk-card p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">Order Summary</h2>
          <div className="flex flex-col gap-2">
            {cart.items.map((item) => (
              <div key={item.productId} className="p-2.5 rounded-md border-2 border-ink-border bg-light-surface-container-low flex items-center gap-3">
                <img src={item.imageUrl} alt="" className="w-12 h-12 rounded border border-ink-border object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-label text-label-md truncate">{item.name} × {item.qty}</div>
                  <div className="kk-hex text-light-on-surface-variant">{item.dominantHex}</div>
                </div>
                <span className="font-mono text-mono-sm tabular-nums">{formatBDT(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="border-t-2 border-ink-border pt-3 flex flex-col gap-1.5 font-body text-body-sm">
            <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatBDT(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{formatBDT(cart.shipping)}</span></div>
            <div className="flex justify-between font-headline text-headline-sm pt-2 border-t border-ink-border"><span>Total</span><span className="tabular-nums">{formatBDT(cart.total)}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
