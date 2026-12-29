import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { formatBDT, CATEGORIES, ORDER_STATUSES } from '../../../shared/format.js';

const EMPTY_FORM = {
  name: '', category: 'tops', dominantHex: '#B83B24', stock: 25, priceBdt: 5000,
  imageUrl: '', description: '',
};

export function KpiCard({ label, value, hint, tone = 'default' }) {
  const toneClass = tone === 'primary' ? 'text-light-primary'
    : tone === 'warning' ? 'text-warning'
      : tone === 'success' ? 'text-success'
        : 'text-light-on-surface';
  return (
    <div className="kk-card p-gutter-lg flex flex-col gap-1">
      <span className="font-label text-label-sm text-light-on-surface-variant">{label}</span>
      <span className={`font-headline text-headline-lg tabular-nums ${toneClass}`}>{value}</span>
      <span className="font-body text-body-sm text-light-on-surface-variant truncate">{hint}</span>
    </div>
  );
}

export function ProductModal({ initial, apiPrefix, onClose, onSaved }) {
  const { notify } = useApp();
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const isEdit = Boolean(initial?.editId);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name: form.name, category: form.category, dominantHex: form.dominantHex,
        stock: Number(form.stock), priceBdt: Number(form.priceBdt),
        imageUrl: form.imageUrl || undefined, description: form.description || undefined,
      };
      if (isEdit) await api(`${apiPrefix}/products/${initial.editId}`, { method: 'PATCH', body: payload });
      else await api(`${apiPrefix}/products`, { method: 'POST', body: payload });
      notify(isEdit ? 'Drop updated.' : 'New drop published.');
      onSaved();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={save} className="w-full max-w-md kk-card shadow-[6px_6px_0_0_#1C1C18] p-gutter-lg flex flex-col gap-gutter-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md">{isEdit ? 'Edit Drop' : 'Add New Drop'}</h2>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full border-2 border-ink-border flex items-center justify-center">✕</button>
        </div>
        <input required placeholder="Product Name (e.g., Nokshi Bucket Hat)" className="kk-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <select className="kk-input capitalize" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required pattern="^#[0-9A-Fa-f]{6}$" title="Use #RRGGBB" placeholder="#HEX" className="kk-input kk-hex" value={form.dominantHex} onChange={(e) => setForm({ ...form, dominantHex: e.target.value.toUpperCase() })} />
          <input required type="number" min="0" placeholder="Stock" className="kk-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <input required type="number" min="100" placeholder="Price ৳" className="kk-input" value={form.priceBdt} onChange={(e) => setForm({ ...form, priceBdt: e.target.value })} />
        </div>
        <input placeholder="Image URL (optional — defaults to generated flat-lay)" className="kk-input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
        <input placeholder="Short description" className="kk-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit" disabled={busy} className="kk-btn-primary w-full">{busy ? 'Saving…' : isEdit ? 'Save Changes' : 'Publish Drop'}</button>
      </form>
    </div>
  );
}

export function InventoryTable({ products, apiPrefix, onMutate, compact = false }) {
  const { notify } = useApp();
  const [modal, setModal] = useState(null);
  const active = products.filter((p) => p.active);

  const adjustStock = async (p, delta) => {
    try {
      await api(`${apiPrefix}/products/${p.id}`, { method: 'PATCH', body: { stock: Math.max(0, p.stock + delta) } });
      onMutate();
    } catch (err) { notify(err.message, 'error'); }
  };

  const removeProduct = async (p) => {
    if (!window.confirm(`Remove ${p.name} from the live catalog?`)) return;
    try {
      await api(`${apiPrefix}/products/${p.id}`, { method: 'DELETE' });
      notify(`${p.name} removed from catalog.`);
      onMutate();
    } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <section className="kk-card overflow-hidden">
      <div className="p-gutter-md bg-light-surface-container border-b-2 border-ink-border flex items-center justify-between gap-2">
        <h2 className="font-headline text-headline-sm">Current Stock &amp; Inventory</h2>
        <div className="flex items-center gap-gutter-sm">
          <span className="kk-hex text-light-on-surface-variant">{active.length} SKUs</span>
          <button type="button" onClick={() => setModal({ ...EMPTY_FORM })} className="kk-btn-primary py-1.5 px-3 text-label-sm">+ Add Drop</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b-2 border-ink-border">
            <tr>
              {['Product', 'Dominant Hex', 'Stock', 'Price', 'Actions'].map((h) => (
                <th key={h} scope="col" className="px-gutter-md py-3 font-label text-label-md whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {(compact ? [...active].sort((a, b) => a.stock - b.stock).slice(0, 8) : active).map((p) => (
              <tr key={p.id} className="hover:bg-light-surface-container-low">
                <td className="px-gutter-md py-3.5 flex items-center gap-2">
                  <img src={p.image_url} alt="" className="w-9 h-9 rounded border border-ink-border object-cover" />
                  <div>
                    <div className="font-body text-body-md text-light-on-surface">{p.name}</div>
                    <div className="font-body text-body-sm text-light-on-surface-variant capitalize">{p.category}</div>
                  </div>
                </td>
                <td className="px-gutter-md py-3.5">
                  <span className="flex items-center gap-2 kk-hex text-light-on-surface">
                    <span className="w-4 h-4 rounded-full border border-ink-border" style={{ backgroundColor: p.dominant_hex }} />
                    {p.dominant_hex}
                  </span>
                </td>
                <td className={`px-gutter-md py-3.5 font-body text-body-md tabular-nums ${p.stock < 10 ? 'text-warning font-semibold' : 'text-success'}`}>
                  {p.stock} left
                </td>
                <td className="px-gutter-md py-3.5 font-body text-body-md tabular-nums">{formatBDT(p.price_bdt)}</td>
                <td className="px-gutter-md py-3.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onClick={() => adjustStock(p, 5)} className="px-2.5 py-1 rounded-full border border-ink-border font-label text-label-sm hover:bg-light-secondary-container">+5 Stock</button>
                    <button type="button" onClick={() => setModal({
                      editId: p.id, name: p.name, category: p.category, dominantHex: p.dominant_hex,
                      stock: p.stock, priceBdt: p.price_bdt, imageUrl: p.image_url, description: p.description || '',
                    })} className="px-2.5 py-1 rounded-full border border-ink-border font-label text-label-sm hover:bg-light-surface-container">Edit</button>
                    <button type="button" onClick={() => removeProduct(p)} className="px-2.5 py-1 rounded-full border border-ink-border font-label text-label-sm text-light-error hover:bg-light-error-container">Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <ProductModal initial={modal} apiPrefix={apiPrefix} onClose={() => setModal(null)} onSaved={() => { setModal(null); onMutate(); }} />}
    </section>
  );
}

export function OrderQueue({ orders, apiPrefix, onMutate, limit }) {
  const { notify } = useApp();
  const setStatus = async (code, status) => {
    try {
      await api(`${apiPrefix}/orders/${code}/status`, { method: 'PATCH', body: { status } });
      notify(`${code} marked ${status}.`);
      onMutate();
    } catch (err) { notify(err.message, 'error'); }
  };
  const rows = limit ? orders.slice(0, limit) : orders;

  return (
    <section className="kk-card p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-sm">Order Fulfillment Queue</h2>
        <span className="kk-hex text-light-on-surface-variant">{orders.length} orders</span>
      </div>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant">No orders yet.</p>
      ) : rows.map((o) => (
        <div key={o.id} className="p-gutter-md rounded-md border-2 border-ink-border bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <div className="font-mono text-mono-md text-light-on-surface">{o.order_code} · {o.shipping_name} · {o.shipping_city}</div>
            <div className="font-body text-body-sm text-light-on-surface-variant">
              {o.items.map((i) => `${i.name_snapshot} × ${i.qty}`).join(' + ')} ({formatBDT(o.total)})
            </div>
            <div className="font-body text-body-sm text-light-on-surface-variant">{o.created_at} · {o.payment_ref}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full font-label text-label-sm border border-ink-border ${
              o.status === 'Delivered' ? 'bg-success text-on-success' : 'bg-light-secondary-container text-light-on-secondary-container'
            }`}>{o.status}</span>
            <select
              aria-label={`Status for ${o.order_code}`}
              value={o.status}
              onChange={(e) => setStatus(o.order_code, e.target.value)}
              className="px-2 py-1.5 rounded-full border-2 border-ink-border bg-light-surface-container-lowest font-label text-label-sm"
            >
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      ))}
    </section>
  );
}

export function ChatPanel({ title = 'Buyer Inquiries' }) {
  const { user, threads, activePartner, chatMessages, openThread, sendMessage, typingPartner, notifyTyping } = useApp();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (threads.length && !activePartner) openThread(threads[0].partner);
  }, [threads, activePartner, openThread]);

  const submit = async (e) => {
    e.preventDefault();
    if (!activePartner || !draft.trim()) return;
    const text = draft; setDraft('');
    const ok = await sendMessage(activePartner.id, text);
    if (!ok) setDraft(text);
  };

  return (
    <section className="kk-card p-gutter-lg flex flex-col gap-gutter-md">
      <h2 className="font-headline text-headline-sm">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {threads.map((t) => (
          <button key={t.threadKey} type="button" onClick={() => openThread(t.partner)}
            className={`px-3 py-1.5 rounded-full border-2 border-ink-border font-label text-label-sm ${
              activePartner?.id === t.partner.id ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low'
            }`}>
            {t.partner.name} · {t.partner.role}{t.unread > 0 ? ` (${t.unread})` : ''}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 min-h-[200px] max-h-[380px] overflow-y-auto p-3 rounded-md border-2 border-ink-border bg-light-surface-container-low">
        {!activePartner ? <p className="font-body text-body-sm text-light-on-surface-variant">Select a conversation.</p>
          : chatMessages.length === 0 ? <p className="font-body text-body-sm text-light-on-surface-variant">No messages with {activePartner.name} yet.</p>
            : chatMessages.map((m) => (
              <div key={m.id} className={`max-w-[85%] px-3 py-2 rounded-md border-2 border-ink-border font-body text-body-sm ${
                m.senderId === user?.id ? 'self-end bg-light-surface-variant' : 'self-start bg-light-surface-container-lowest'
              }`}>
                <div className="font-label text-label-sm text-light-primary">{m.senderName} · {m.senderRole}</div>
                <div>{m.body}</div>
              </div>
            ))}
        {typingPartner && activePartner?.id === typingPartner && (
          <span className="font-body text-body-sm italic text-light-on-surface-variant">{activePartner.name.split(' ')[0]} is typing…</span>
        )}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input value={draft} onChange={(e) => { setDraft(e.target.value); notifyTyping(activePartner?.id, Boolean(e.target.value)); }}
          disabled={!activePartner} placeholder={activePartner ? `Reply to ${activePartner.name.split(' ')[0]}...` : 'Select a conversation'}
          className="kk-input rounded-full flex-1" />
        <button type="submit" disabled={!activePartner || !draft.trim()} className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary border-2 border-ink-border font-label text-label-md disabled:opacity-50">Send Reply</button>
      </form>
    </section>
  );
}
