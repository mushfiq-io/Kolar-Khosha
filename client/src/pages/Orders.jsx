import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT, ORDER_STATUSES } from '../../../shared/format.js';

export default function Orders() {
  const { user, setDrawer, navigate, notify } = useApp();
  const [orders, setOrders] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    let live = true;
    setLoading(true);
    api(`/orders${showAll ? '?all=1' : ''}`)
      .then((d) => { if (live) setOrders(d.orders); })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [user?.id, showAll, notify]);

  if (!user) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <h1 className="font-headline text-headline-lg">Track Your Orders</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Log in to see your past parcels and live delivery status.</p>
        <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary">Log In</button>
      </div>
    );
  }

  const canViewAll = ['seller', 'admin'].includes(user.role);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-md text-light-on-surface">Orders &amp; Tracking</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Follow every parcel from Placed to Delivered.
          </p>
        </div>
        {canViewAll && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="kk-btn-pill">
            {showAll ? 'My Orders Only' : 'View All Store Orders'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="kk-card p-gutter-xl font-body text-body-md text-light-on-surface-variant">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="kk-card p-gutter-xl flex flex-col items-start gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant">No orders here yet. Time to build your first full fit.</p>
          <button type="button" onClick={() => navigate('catalog')} className="kk-btn-primary">Shop All Drops</button>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {orders.map((order) => {
            const activeIndex = ORDER_STATUSES.indexOf(order.status);
            return (
              <article key={order.id} className="kk-card p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b-2 border-ink-border">
                  <div>
                    <div className="font-mono text-mono-md text-light-on-surface">{order.order_code}</div>
                    <div className="font-body text-body-sm text-light-on-surface-variant">
                      {order.created_at} · {order.shipping_name} · {order.payment_ref}
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary border-2 border-ink-border font-label text-label-sm">
                      {order.status}
                    </span>
                    <span className="font-headline text-headline-sm tabular-nums">{formatBDT(order.total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ORDER_STATUSES.map((step, idx) => (
                    <div key={step} className={`p-2.5 rounded-md border-2 border-ink-border font-label text-label-sm flex items-center gap-2 ${
                      idx <= activeIndex ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {idx <= activeIndex ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      {step}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 rounded-md border border-ink-border bg-light-surface-container-low">
                      <img src={item.image_snapshot} alt="" className="w-10 h-10 rounded border border-ink-border object-cover" />
                      <span className="font-body text-body-md flex-1">{item.name_snapshot} × {item.qty}</span>
                      <span className="kk-hex text-light-on-surface-variant">{item.hex_snapshot}</span>
                      <span className="font-mono text-mono-sm tabular-nums">{formatBDT(item.price_bdt * item.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-between gap-2 font-body text-body-sm text-light-on-surface-variant border-t-2 border-ink-border pt-2">
                  <span>Ship to: {order.shipping_address}, {order.shipping_city} · {order.shipping_phone}</span>
                  <span>Subtotal {formatBDT(order.subtotal)} + Shipping {formatBDT(order.shipping)}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
