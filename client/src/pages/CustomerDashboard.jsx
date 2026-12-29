import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT } from '../../../shared/format.js';
import { KpiCard } from '../components/DashboardWidgets.jsx';

export default function CustomerDashboard() {
  const { user, cart, setQty, removeFromCart, navigate, setDrawer, notify } = useApp();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user?.role !== 'customer') return;
    let live = true;
    api('/orders').then((d) => { if (live) setOrders(d.orders); }).catch(() => {});
    return () => { live = false; };
  }, [user?.id]);

  if (user && user.role !== 'customer') {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <h1 className="font-headline text-headline-lg">Customer dashboard only</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          This bag dashboard belongs to customer accounts. Switch to your {user.role} dashboard.
        </p>
        <button type="button" onClick={() => navigate(user.role)} className="kk-btn-primary">Go to {user.role} dashboard</button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-mono-sm uppercase text-light-primary">Customer Workspace</span>
        <h1 className="font-headline text-headline-lg">Your Bag &amp; Fits</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Log in or create a customer account to fill your bag, build color-harmony fits, and track deliveries.
        </p>
        <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary">Log In / Register</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-mono-sm uppercase text-light-primary">Customer Dashboard</span>
          <h1 className="font-headline text-display-md text-light-on-surface mt-1">Your Bag, {user.name.split(' ')[0]}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Review your pieces, check out, and follow every parcel from Placed to Delivered.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          <button type="button" onClick={() => navigate('studio')} className="kk-btn-pill">Build Another Fit</button>
          <button type="button" onClick={() => navigate('catalog')} className="kk-btn-pill">Browse Catalog</button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-gutter-lg">
        <KpiCard label="ITEMS IN BAG" value={cart.count} hint={`${cart.items.length} distinct drops`} />
        <KpiCard label="BAG TOTAL" value={formatBDT(cart.total)} hint={`Includes ${formatBDT(cart.shipping)} shipping`} tone="primary" />
        <KpiCard label="ORDERS PLACED" value={orders.length} hint="All time" tone="success" />
        <KpiCard label="ACCOUNT ROLE" value="Customer" hint="Full shopping access" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <section className="lg:col-span-7 kk-card p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between pb-gutter-sm border-b-2 border-ink-border">
            <h2 className="font-headline text-headline-md">Shopping Bag</h2>
            <span className="kk-hex text-light-on-surface-variant">{cart.count} PIECES</span>
          </div>
          {cart.items.length === 0 ? (
            <div className="p-gutter-xl rounded-lg border-2 border-dashed border-ink-border text-center flex flex-col items-center gap-gutter-md">
              <p className="font-body text-body-md text-light-on-surface-variant">Your bag is empty. Build a fit in the Outfit Studio or browse the catalog.</p>
              <button type="button" onClick={() => navigate('studio')} className="kk-btn-primary">Build a Fit</button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                {cart.items.map((item) => (
                  <div key={item.productId} className="p-3 rounded-md border-2 border-ink-border bg-light-surface-container-low flex flex-wrap items-center gap-3">
                    <img src={item.imageUrl} alt={item.name} className="w-14 h-14 rounded border-2 border-ink-border object-cover" />
                    <div className="flex-1 min-w-[140px]">
                      <div className="font-headline text-headline-sm">{item.name}</div>
                      <div className="kk-hex text-light-on-surface-variant">{item.dominantHex} · {formatBDT(item.priceBdt)} each</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => setQty(item.productId, item.qty - 1)} className="w-8 h-8 rounded-full border-2 border-ink-border font-label">−</button>
                      <span className="font-mono text-mono-md tabular-nums w-6 text-center">{item.qty}</span>
                      <button type="button" aria-label={`Increase ${item.name}`} onClick={() => setQty(item.productId, item.qty + 1)} className="w-8 h-8 rounded-full border-2 border-ink-border font-label">+</button>
                    </div>
                    <span className="font-mono text-mono-md tabular-nums min-w-[76px] text-right">{formatBDT(item.lineTotal)}</span>
                    <button type="button" onClick={() => removeFromCart(item.productId)} className="font-label text-label-sm text-light-error hover:underline">Remove</button>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-ink-border pt-gutter-md flex flex-col gap-1.5">
                <div className="flex justify-between font-body text-body-sm text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums">{formatBDT(cart.subtotal)}</span></div>
                <div className="flex justify-between font-body text-body-sm text-light-on-surface-variant"><span>Shipping</span><span className="tabular-nums">{formatBDT(cart.shipping)}</span></div>
                <div className="flex justify-between font-headline text-headline-md pt-1"><span>Total</span><span className="tabular-nums">{formatBDT(cart.total)}</span></div>
                <button type="button" onClick={() => navigate('checkout')} className="kk-btn-primary w-full mt-2">Proceed to Checkout</button>
              </div>
            </>
          )}
        </section>

        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="kk-card p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">Recent Orders</h2>
              <button type="button" onClick={() => navigate('orders')} className="font-label text-label-sm text-light-primary hover:underline">Full tracking →</button>
            </div>
            {orders.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">No orders yet.</p>
            ) : orders.slice(0, 4).map((o) => (
              <div key={o.id} className="p-3 rounded-md border-2 border-ink-border bg-light-surface-container-low flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-mono-sm">{o.order_code}</div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">{o.items.length} items · {o.created_at}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container border border-ink-border font-label text-label-sm">{o.status}</span>
                  <span className="font-mono text-mono-sm tabular-nums">{formatBDT(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-light-secondary-container border-2 border-ink-border shadow-[4px_4px_0_0_#1C1C18] p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm uppercase">FitBuilder Tip</span>
            <h3 className="font-headline text-headline-sm">Start with a hex, finish with a fit.</h3>
            <p className="font-body text-body-sm">Upload a photo from your closet or pick a store base to get Complementary, Analogous, or Monochrome recommendations.</p>
            <button type="button" onClick={() => navigate('studio')} className="kk-btn-pill self-start py-2 px-gutter-md">Open Outfit Studio</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
