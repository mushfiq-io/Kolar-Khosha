import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT } from '../../../shared/format.js';
import { RevenueTrend, CategoryDonut, TopProducts, StatusBars } from '../lib/Charts.jsx';
import { KpiCard, InventoryTable, OrderQueue, ChatPanel } from '../components/DashboardWidgets.jsx';

const API = '/api/admin';
const ROLES = ['customer', 'seller', 'admin'];

export default function AdminDashboard() {
  const { user, setDrawer, isAdmin, notify } = useApp();
  const [panel, setPanel] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const loadWorkspace = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [a, p, o, u] = await Promise.all([
        api(`${API}/analytics`), api(`${API}/products`), api(`${API}/orders`), api(`${API}/users`),
      ]);
      setAnalytics(a);
      setProducts(p.products);
      setOrders(o.orders);
      setUsers(u.users);
    } catch (err) { notify(err.message, 'error'); }
  }, [isAdmin, notify]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);

  const changeRole = async (target, role) => {
    try {
      const data = await api(`${API}/users/${target.id}/role`, { method: 'PATCH', body: { role } });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, role: data.user.role } : u)));
      notify(`${target.name} is now ${role}.`);
    } catch (err) { notify(err.message, 'error'); }
  };

  if (!isAdmin) {
    return (
      <div className="kk-card p-gutter-xl max-w-2xl mx-auto flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-mono-sm uppercase text-light-primary">Role-gated workspace</span>
        <h1 className="font-headline text-headline-lg">Admin Dashboard</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          The Admin Dashboard is restricted to admin accounts. Customer and seller accounts cannot access user &amp; role management.
        </p>
        <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary">Log In As Admin</button>
      </div>
    );
  }

  const stats = analytics?.stats;

  return (
    <div className="flex flex-col md:flex-row gap-gutter-xl items-start">
      <aside className="w-full md:w-64 shrink-0 kk-card p-gutter-md flex md:flex-col gap-2">
        <div className="pb-gutter-sm border-b-2 border-ink-border mb-1">
          <div className="font-headline text-headline-sm">Admin Navigation</div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant uppercase">{user.role} · {user.name}</div>
        </div>
        {[
          { id: 'overview', label: 'Global Overview', icon: 'dashboard' },
          { id: 'catalog', label: 'All Products', icon: 'inventory_2' },
          { id: 'orders', label: 'All Orders', icon: 'local_shipping' },
          { id: 'users', label: 'Users & Roles', icon: 'manage_accounts' },
          { id: 'messages', label: 'All Conversations', icon: 'chat_bubble' },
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
          <span className="font-mono text-mono-sm uppercase text-light-primary">Admin Dashboard</span>
          <h1 className="font-headline text-display-md text-light-on-surface mt-1">Store Command Center</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Global analytics, catalog and order oversight, user role management, and all conversations.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
          <KpiCard label="30-DAY REVENUE" value={formatBDT(stats?.revenue30Days || 0)} hint={`${stats?.orderCount30Days || 0} orders in window`} tone="primary" />
          <KpiCard label="TOTAL ORDERS" value={stats?.orderCount || 0} hint={`${stats?.unitsSold || 0} units sold all time`} tone="success" />
          <KpiCard label="COMMUNITY" value={`${analytics?.roles?.customer || 0} / ${analytics?.roles?.seller || 0}`} hint="Customers / Sellers" />
          <KpiCard label="STOCK ALERTS" value={`${stats?.lowStock?.length || 0} Low`} hint={`${stats?.activeSkus || 0} active SKUs · ${stats?.stockUnits || 0} units`} tone="warning" />
        </section>

        {panel === 'overview' && (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
              <div className="xl:col-span-8 kk-card p-gutter-lg"><RevenueTrend data={analytics?.revenueTrend} /></div>
              <div className="xl:col-span-4 kk-card p-gutter-lg"><CategoryDonut data={analytics?.categorySplit} /></div>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
              <div className="xl:col-span-7 kk-card p-gutter-lg"><TopProducts data={analytics?.topProducts} /></div>
              <div className="xl:col-span-5 kk-card p-gutter-lg"><StatusBars data={analytics?.statusBreakdown} /></div>
            </div>
          </>
        )}

        {panel === 'catalog' && <InventoryTable products={products} apiPrefix={API} onMutate={loadWorkspace} />}
        {panel === 'orders' && <OrderQueue orders={orders} apiPrefix={API} onMutate={loadWorkspace} />}

        {panel === 'users' && (
          <section className="kk-card overflow-hidden">
            <div className="p-gutter-md bg-light-surface-container border-b-2 border-ink-border flex items-center justify-between">
              <h2 className="font-headline text-headline-sm">Users &amp; Role Management</h2>
              <span className="kk-hex text-light-on-surface-variant">{users.length} ACCOUNTS</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b-2 border-ink-border">
                  <tr>
                    {['Account', 'Email', 'Orders', 'Lifetime Spend', 'Role'].map((h) => (
                      <th key={h} scope="col" className="px-gutter-md py-3 font-label text-label-md whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-md py-3 font-body text-body-md">{u.name}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm">{u.email}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm tabular-nums">{u.orders}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm tabular-nums">{formatBDT(u.spent)}</td>
                      <td className="px-gutter-md py-3">
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          onChange={(e) => changeRole(u, e.target.value)}
                          className="px-3 py-1.5 rounded-full border-2 border-ink-border bg-light-surface-container-lowest font-label text-label-sm capitalize"
                        >
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {panel === 'messages' && <ChatPanel title="All Store Conversations" />}
      </main>
    </div>
  );
}
