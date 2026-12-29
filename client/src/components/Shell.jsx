import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatBDT } from '../../../shared/format.js';

function BrandMark() {
  return (
    <span className="w-10 h-10 rounded-full bg-light-secondary-container border-2 border-ink-border flex items-center justify-center shadow-[2px_2px_0_0_#1C1C18] shrink-0">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 17C8 17 14 14 17 6C18 9 18 15 13 19C9 21 6 19 5 17Z" fill="#96230E" stroke="#1C1C18" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 15L11 13M12 12L14 10" stroke="#FDF9F3" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

const CUSTOMER_NAV = [
  { id: 'storefront', label: 'Storefront' },
  { id: 'studio', label: 'Outfit Studio' },
  { id: 'catalog', label: 'Catalog' },
  { id: 'customer', label: 'My Bag' },
];

const SELLER_NAV = [
  { id: 'seller', label: 'Seller Dashboard' },
  { id: 'storefront', label: 'Preview Store' },
  { id: 'catalog', label: 'Preview Catalog' },
  { id: 'studio', label: 'Fit Preview' },
];

const ADMIN_NAV = [
  { id: 'admin', label: 'Admin Dashboard' },
  { id: 'storefront', label: 'Preview Store' },
  { id: 'catalog', label: 'Preview Catalog' },
  { id: 'studio', label: 'Fit Preview' },
];

function navFor(user) {
  if (user?.role === 'seller') return SELLER_NAV;
  if (user?.role === 'admin') return ADMIN_NAV;
  return CUSTOMER_NAV;
}

function Header() {
  const { page, navigate, user, cart, unreadTotal, setDrawer, canPurchase } = useApp();
  const NAV = navFor(user);
  const dashboardPage = user?.role === 'seller' ? 'seller' : user?.role === 'admin' ? 'admin' : 'storefront';

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b-2 border-ink-border">
      <div className="max-w-shell mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        <a href={`#/${dashboardPage}`} onClick={(e) => { e.preventDefault(); navigate(dashboardPage); }} className="flex items-center gap-gutter-sm shrink-0">
          <BrandMark />
          <span className="font-headline text-headline-sm text-light-on-surface">KolarKhosha</span>
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xs p-1 rounded-full bg-light-surface-container border-2 border-ink-border">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={page === item.id ? 'page' : undefined}
              className={`px-gutter-md py-1.5 rounded-full font-label text-label-md transition-colors ${
                page === item.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-highest'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {user?.role === 'customer' && (
            <button type="button" onClick={() => navigate('orders')} className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-ink-border font-label text-label-md hover:bg-light-surface-container-low transition-colors">
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">local_shipping</span>
              <span>Orders</span>
            </button>
          )}
          {user && user.role !== 'customer' && (
            <span className="hidden lg:inline-flex px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary border-2 border-ink-border font-mono text-mono-sm uppercase">
              {user.role} workspace
            </span>
          )}
          <button type="button" onClick={() => setDrawer('chat')} aria-label="Open seller and support messages" className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-ink-border hover:bg-light-secondary-container transition-colors">
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">chat_bubble</span>
            {unreadTotal > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm flex items-center justify-center border border-ink-border">
                {unreadTotal}
              </span>
            )}
          </button>
          <button type="button" onClick={() => setDrawer(user ? 'account' : 'auth')} aria-label="Account and profile" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-ink-border hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">person</span>
          </button>
          {canPurchase && (
            <button
              type="button"
              onClick={() => (user ? setDrawer('cart') : navigate('customer'))}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-ink-border shadow-[3px_3px_0_0_#1C1C18] hover:bg-accent transition-colors"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">shopping_bag</span>
              <span className="font-label text-label-md tabular-nums">Bag ({cart.count})</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center gap-gutter-xs px-page-margin pb-3 overflow-x-auto">
        {NAV.map((item) => (
          <button key={item.id} type="button" onClick={() => navigate(item.id)}
            className={`px-3 py-1.5 rounded-full border-2 border-ink-border font-label text-label-sm shrink-0 ${
              page === item.id ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface'
            }`}>
            {item.label}
          </button>
        ))}
        {user?.role === 'customer' && (
          <button type="button" onClick={() => navigate('orders')}
            className="px-3 py-1.5 rounded-full border-2 border-ink-border bg-light-surface-container-low font-label text-label-sm shrink-0">
            Orders
          </button>
        )}
      </nav>
    </header>
  );
}

function Footer() {
  const { navigate, setDrawer, user } = useApp();
  const dashboard = user?.role === 'seller' ? 'seller' : user?.role === 'admin' ? 'admin' : 'customer';
  const dashboardLabel = user?.role === 'seller' ? 'Seller Dashboard' : user?.role === 'admin' ? 'Admin Dashboard' : 'My Bag & Dashboard';
  return (
    <footer className="bg-light-surface-container border-t-2 border-ink-border mt-auto">
      <div className="max-w-shell mx-auto px-page-margin py-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-headline text-headline-sm text-light-on-surface">KolarKhosha</span>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-xs">
            Bangla Nokshi Kantha craft meets Gen-Z color-theory streetwear. Designed in Dhaka, worn everywhere.
          </p>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">Explore</span>
          <button type="button" onClick={() => navigate('studio')} className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Color-Harmony Outfit Studio</button>
          <button type="button" onClick={() => navigate('catalog')} className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Full Product Catalog</button>
          <button type="button" onClick={() => navigate(dashboard)} className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">{dashboardLabel}</button>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">Customer Care</span>
          <button type="button" onClick={() => navigate(user?.role === 'customer' ? 'orders' : dashboard)} className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Track Your Order</button>
          <button type="button" onClick={() => setDrawer('chat')} className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Message Support / Sellers</button>
        </div>
      </div>
    </footer>
  );
}

function CartDrawer() {
  const { cart, setQty, removeFromCart, setDrawer, navigate } = useApp();
  return (
    <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex justify-end" onClick={() => setDrawer(null)}>
      <div className="w-full max-w-md h-full bg-light-surface border-l-2 border-ink-border p-gutter-lg flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-gutter-sm border-b-2 border-ink-border">
          <h2 className="font-headline text-headline-md">Your Bag</h2>
          <button type="button" onClick={() => setDrawer(null)} className="w-9 h-9 rounded-full border-2 border-ink-border flex items-center justify-center" aria-label="Close bag">✕</button>
        </div>
        <div className="flex-1 py-4 flex flex-col gap-2 overflow-y-auto">
          {cart.items.length === 0 ? (
            <div className="p-gutter-lg rounded-lg border-2 border-dashed border-ink-border text-center font-body text-body-sm text-light-on-surface-variant">
              Your bag is empty. Build a fit in the Outfit Studio or browse the Catalog.
            </div>
          ) : cart.items.map((item) => (
            <div key={item.productId} className="p-3 rounded-md border-2 border-ink-border bg-light-surface-container-lowest flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded border-2 border-ink-border object-cover" />
                  <div>
                    <div className="font-label text-label-md">{item.name}</div>
                    <div className="kk-hex text-light-on-surface-variant">{item.dominantHex}</div>
                  </div>
                </div>
                <span className="font-mono text-mono-sm tabular-nums">{formatBDT(item.lineTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setQty(item.productId, item.qty - 1)} className="w-7 h-7 rounded-full border-2 border-ink-border font-label text-label-md">−</button>
                  <span className="font-mono text-mono-sm tabular-nums w-6 text-center">{item.qty}</span>
                  <button type="button" onClick={() => setQty(item.productId, item.qty + 1)} className="w-7 h-7 rounded-full border-2 border-ink-border font-label text-label-md">+</button>
                </div>
                <button type="button" onClick={() => removeFromCart(item.productId)} className="font-label text-label-sm text-light-error hover:underline">Remove</button>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t-2 border-ink-border pt-4 flex flex-col gap-2">
          <div className="flex justify-between font-body text-body-sm text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums">{formatBDT(cart.subtotal)}</span></div>
          <div className="flex justify-between font-body text-body-sm text-light-on-surface-variant"><span>Shipping</span><span className="tabular-nums">{formatBDT(cart.shipping)}</span></div>
          <div className="flex justify-between font-headline text-headline-sm"><span>Total</span><span className="tabular-nums">{formatBDT(cart.total)}</span></div>
          <button type="button" disabled={!cart.items.length} onClick={() => navigate('checkout')} className="kk-btn-primary w-full mt-2">Checkout</button>
        </div>
      </div>
    </div>
  );
}

function ChatDrawer() {
  const { user, setDrawer, threads, activePartner, chatMessages, openThread, sendMessage, typingPartner, notifyTyping, notify } = useApp();
  const [draft, setDraft] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [chatMessages.length, typingPartner]);

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex justify-end" onClick={() => setDrawer(null)}>
        <div className="w-full max-w-md h-full bg-light-surface border-l-2 border-ink-border p-gutter-lg" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between mb-4">
            <h2 className="font-headline text-headline-sm">KolarKhosha Live Chat</h2>
            <button type="button" onClick={() => setDrawer(null)}>✕</button>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant mb-4">Log in to message sellers and support about sizing, drops, or your order.</p>
          <button type="button" onClick={() => setDrawer('auth')} className="kk-btn-primary w-full">Log In to Chat</button>
        </div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!activePartner || !draft.trim()) return;
    const text = draft;
    setDraft('');
    const ok = await sendMessage(activePartner.id, text);
    if (!ok) setDraft(text);
  };

  return (
    <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex justify-end" onClick={() => setDrawer(null)}>
      <div className="w-full max-w-md h-full bg-light-surface border-l-2 border-ink-border p-gutter-lg flex flex-col gap-gutter-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-gutter-sm border-b-2 border-ink-border">
          <h2 className="font-headline text-headline-sm">KolarKhosha Live Chat</h2>
          <button type="button" onClick={() => setDrawer(null)} className="w-9 h-9 rounded-full border-2 border-ink-border flex items-center justify-center" aria-label="Close chat">✕</button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {threads.map((t) => (
            <button key={t.threadKey} type="button" onClick={() => openThread(t.partner)}
              className={`px-3 py-1.5 rounded-full border-2 border-ink-border font-label text-label-sm shrink-0 flex items-center gap-1.5 ${
                activePartner?.id === t.partner.id ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface'
              }`}>
              {t.partner.name.split(' ')[0]}
              {t.unread > 0 && <span className="font-mono text-mono-sm">{t.unread}</span>}
            </button>
          ))}
        </div>

        <div ref={listRef} className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1">
          {!activePartner ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">Select a conversation to start chatting. Sellers are online to help with sizing.</p>
          ) : chatMessages.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">No messages yet — say hello to {activePartner.name.split(' ')[0]}!</p>
          ) : chatMessages.map((m) => {
            const mine = m.senderId === user.id;
            return (
              <div key={m.id} className={`max-w-[85%] px-3 py-2 rounded-md border-2 border-ink-border font-body text-body-sm ${
                mine ? 'self-end bg-light-surface-variant' : 'self-start bg-light-surface-container-lowest'
              }`}>
                <div className="font-label text-label-sm text-light-primary mb-0.5">{m.senderName} · {m.senderRole}</div>
                <div>{m.body}</div>
              </div>
            );
          })}
          {activePartner && typingPartner === activePartner.id && (
            <span className="font-body text-body-sm text-light-on-surface-variant italic">{activePartner.name.split(' ')[0]} is typing…</span>
          )}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => { setDraft(e.target.value); notifyTyping(activePartner?.id, Boolean(e.target.value)); }}
            disabled={!activePartner}
            placeholder={activePartner ? `Message ${activePartner.name.split(' ')[0]}...` : 'Select a thread first'}
            className="kk-input rounded-full flex-1"
            maxLength={1000}
          />
          <button type="submit" disabled={!activePartner || !draft.trim()} className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary border-2 border-ink-border font-label text-label-md disabled:opacity-50">Send</button>
        </form>
      </div>
    </div>
  );
}

function AuthModal() {
  const { setDrawer, login, register, user, logout, updateProfile, notify } = useApp();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
      setDrawer(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const fillDemo = (role) => {
    setMode('login');
    setForm((f) => ({ ...f, email: `${role}@kolarkhosha.test`, password: 'Kantha2026!' }));
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4" onClick={() => setDrawer(null)}>
      <div className="w-full max-w-md kk-card p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md">{user ? 'Your Account' : mode === 'login' ? 'Log In' : 'Join KolarKhosha'}</h2>
          <button type="button" onClick={() => setDrawer(null)} className="w-8 h-8 rounded-full border-2 border-ink-border flex items-center justify-center">✕</button>
        </div>

        {user ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="p-3 rounded-md border-2 border-ink-border bg-light-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-headline text-headline-sm">{user.name}</div>
                <div className="font-body text-body-sm text-light-on-surface-variant">{user.email}</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary border-2 border-ink-border font-label text-label-sm uppercase">{user.role}</span>
            </div>
            <ProfileForm user={user} onSave={updateProfile} />
            <button type="button" onClick={() => { logout(); setDrawer(null); }} className="kk-btn-pill text-light-error w-full">Log Out</button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              {['login', 'register'].map((m) => (
                <button key={m} type="button" onClick={() => { setMode(m); setError(''); }}
                  className={`flex-1 py-2 rounded-full border-2 border-ink-border font-label text-label-md ${
                    mode === m ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low'
                  }`}>
                  {m === 'login' ? 'Log In' : 'Register'}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="flex flex-col gap-3">
              {mode === 'register' && (
                <input required placeholder="Full Name" className="kk-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              )}
              <input required type="email" placeholder="Email" className="kk-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required type="password" minLength={mode === 'register' ? 8 : 1} placeholder="Password" className="kk-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {mode === 'register' && (
                <>
                  <input placeholder="Phone (optional)" className="kk-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  <input placeholder="Address (optional)" className="kk-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </>
              )}
              {error && <div className="p-2 rounded border-2 border-light-error bg-light-error-container text-light-on-error-container font-body text-body-sm">{error}</div>}
              <button type="submit" disabled={busy} className="kk-btn-primary w-full">{busy ? 'Please wait…' : mode === 'login' ? 'Log In' : 'Create Customer Account'}</button>
            </form>
            <div className="border-t-2 border-ink-border pt-3 flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">DEMO QUICK-FILL · PASSWORD Kantha2026!</span>
              <div className="flex flex-wrap gap-2">
                {['customer', 'seller', 'admin'].map((role) => (
                  <button key={role} type="button" onClick={() => fillDemo(role)} className="kk-btn-pill capitalize">
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ProfileForm({ user, onSave }) {
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '' });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col gap-2">
      <span className="font-label text-label-md">Edit Profile</span>
      <input className="kk-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" />
      <input className="kk-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" />
      <input className="kk-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" />
      <button type="submit" className="kk-btn-pill w-full">Save Changes</button>
    </form>
  );
}

function ToastStack() {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div key={t.id} className={`px-4 py-3 rounded-lg border-2 border-ink-border shadow-[4px_4px_0_0_#1C1C18] font-body text-body-sm ${
          t.type === 'error' ? 'bg-light-error-container text-light-on-error-container'
            : t.type === 'info' ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'bg-light-surface-container-lowest text-light-on-surface'
        }`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

export default function Shell({ children }) {
  const { drawer, canPurchase } = useApp();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-shell mx-auto px-page-margin py-gutter-xl">{children}</main>
      <Footer />
      {drawer === 'cart' && canPurchase && <CartDrawer />}
      {drawer === 'chat' && <ChatDrawer />}
      {(drawer === 'auth' || drawer === 'account') && <AuthModal />}
      <ToastStack />
    </div>
  );
}
