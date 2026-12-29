import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT } from '../../../shared/format.js';
import { RevenueTrend, CategoryDonut, TopProducts, StatusBars } from '../lib/Charts.jsx';
import { KpiCard, InventoryTable, OrderQueue, ChatPanel } from '../components/DashboardWidgets.jsx';

const API = '/api/seller';

export default function SellerHub() {
  const { user, setDrawer, canSell, notify } = useApp();
  const [panel, setPanel] = useState('overview');
  const [charts, setCharts] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadWorkspace = useCallback(async () => {
    if (!canSell) return;
    try {
      const [c, p, o] = await Promise.all([
        api(`${API}/charts`), api(`${API}/products`), api(`${API}/orders`),
      ]);
      setCharts(c);
      setProducts(p.products);
      setOrders(o.orders);
    } catch (err) { notify(err.message, 'error'); }
  }, [canSell, notify]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);

  if (!canSell) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-mono-sm uppercase text-light-primary">Role-gated workspace</span>
        <h1 className="font-headline text-headline-lg">Seller Dashboard</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          The Seller Dashboard is available only to seller and admin accounts. Customer accounts cannot access seller tools.
        </p>
        <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary">Log In As Seller / Admin</button>
      </div>
    );
  }

  const stats = charts?.stats;
  const sold = charts?.productsSold || [];

  return (
    <div className="flex flex-col md:flex-row gap-gutter-xl items-start">
      <aside className="w-full md:w-64 shrink-0 kk-card p-gutter-md flex md:flex-col gap-2">
        <div className="pb-gutter-sm border-b-2 border-ink-border mb-1">
          <div className="font-headline text-headline-sm">Seller Navigation</div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant uppercase">{user.role} · {user.name}</div>
        </div>
        {[
          { id: 'overview', label: 'Overview & Charts', icon: 'monitoring' },
          { id: 'inventory', label: 'Current Stock', icon: 'inventory_2' },
          { id: 'orders', label: 'Orders', icon: 'local_shipping' },
          { id: 'messages', label: 'Buyer Messages', icon: 'chat_bubble' },
        ].map((item) => (
          <button key={item.id} type="button" onClick={() => setPanel(item.id)}
            className={`w-full text-left px-gutter-md py-2.5 rounded-full font-label text-label-md flex items-center gap-gutter-sm border-2 transition-colors ${
              panel === item.id
                ? 'bg-light-primary text-light-on-primary border-ink-border'
                : 'border-transparent text-light-on-surface hover:bg-light-surface-container-highest'
            }`}>
            <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </aside>

      <main className="flex-1 w-full flex flex-col gap-gutter-xl min-w-0">
        <div>
          <span className="font-mono text-mono-sm uppercase text-light-primary">Seller Dashboard</span>
          <h1 className="font-headline text-display-md text-light-on-surface mt-1">Atelier Performance</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Sales stats, products sold, revenue charts, and live stock for the shared KolarKhosha catalog.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
          <KpiCard label="30-DAY REVENUE" value={formatBDT(stats?.revenue30Days || 0)} hint={`${stats?.orderCount30Days || 0} orders in window`} tone="primary" />
          <KpiCard label="UNITS SOLD" value={stats?.unitsSold || 0} hint={`${stats?.unitsSold30Days || 0} in last 30 days`} tone="success" />
          <KpiCard label="AVG ORDER VALUE" value={formatBDT(stats?.avgOrderValue || 0)} hint={`Fit conversion ${stats?.studioConversion || 0}%`} />
          <KpiCard label="STOCK ALERTS" value={`${stats?.lowStock?.length || 0} Low`} hint={`${stats?.stockUnits || 0} total units across ${stats?.activeSkus || 0} SKUs`} tone="warning" />
        </section>

        {panel === 'overview' && (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
              <div className="xl:col-span-8 kk-card p-gutter-lg"><RevenueTrend data={charts?.revenueTrend} /></div>
              <div className="xl:col-span-4 kk-card p-gutter-lg"><CategoryDonut data={charts?.categorySplit} /></div>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
              <div className="xl:col-span-7 kk-card p-gutter-lg"><TopProducts data={charts?.topProducts} /></div>
              <div className="xl:col-span-5 kk-card p-gutter-lg"><StatusBars data={charts?.statusBreakdown} /></div>
            </div>

            <section className="kk-card overflow-hidden">
              <div className="p-gutter-md bg-light-surface-container border-b-2 border-ink-border">
                <h2 className="font-headline text-headline-sm">Products Sold &amp; Current Stock</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b-2 border-ink-border">
                    <tr>
                      {['Product', 'Hex', 'Units Sold', 'Revenue', 'In Stock'].map((h) => (
                        <th key={h} scope="col" className="px-gutter-md py-3 font-label text-label-md whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {sold.slice(0, 10).map((p) => (
                      <tr key={p.id} className="hover:bg-light-surface-container-low">
                        <td className="px-gutter-md py-3 flex items-center gap-2">
                          <img src={p.imageUrl} alt="" className="w-8 h-8 rounded border border-ink-border object-cover" />
                          <span className="font-body text-body-md">{p.name}</span>
                        </td>
                        <td className="px-gutter-md py-3 kk-hex">
                          <span className="inline-block w-3.5 h-3.5 rounded-full border border-ink-border mr-2 align-middle" style={{ backgroundColor: p.dominantHex }} />
                          {p.dominantHex}
                        </td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm tabular-nums">{p.unitsSold}</td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm tabular-nums">{formatBDT(p.revenue)}</td>
                        <td className={`px-gutter-md py-3 font-mono text-mono-sm tabular-nums ${p.stock < 10 ? 'text-warning font-semibold' : 'text-success'}`}>{p.stock} left</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {panel === 'inventory' && <InventoryTable products={products} apiPrefix={API} onMutate={loadWorkspace} />}
        {panel === 'orders' && <OrderQueue orders={orders} apiPrefix={API} onMutate={loadWorkspace} />}
        {panel === 'messages' && <ChatPanel title="Buyer Inquiries" />}
      </main>
    </div>
  );
}
