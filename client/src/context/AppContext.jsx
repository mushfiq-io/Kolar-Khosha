import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../lib/api.js';

const AppContext = createContext(null);
const PAGES = ['storefront', 'studio', 'catalog', 'customer', 'seller', 'admin', 'orders', 'checkout'];

function homeFor(user) {
  if (user?.role === 'seller') return 'seller';
  if (user?.role === 'admin') return 'admin';
  if (user?.role === 'customer') return 'customer';
  return 'storefront';
}

function allowedPages(user) {
  switch (user?.role) {
    case 'customer':
      return ['storefront', 'studio', 'catalog', 'customer', 'orders', 'checkout'];
    case 'seller':
      return ['seller', 'storefront', 'studio', 'catalog'];
    case 'admin':
      return ['admin', 'storefront', 'studio', 'catalog'];
    default:
      return ['storefront', 'studio', 'catalog'];
  }
}

function pageFromHash(user) {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const allowed = allowedPages(user);
  return allowed.includes(raw) ? raw : homeFor(user);
}

export function AppProvider({ children }) {
  const [page, setPage] = useState(() => pageFromHash(null));
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], count: 0, subtotal: 0, shipping: 0, total: 0 });
  const [drawer, setDrawer] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [studioBase, setStudioBase] = useState(null);

  const [threads, setThreads] = useState([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [activePartner, setActivePartner] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [typingPartner, setTypingPartner] = useState(null);

  const socketRef = useRef(null);
  const activePartnerRef = useRef(null);
  const userRef = useRef(null);
  activePartnerRef.current = activePartner;
  userRef.current = user;

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const navigate = useCallback((next) => {
    if (!PAGES.includes(next)) return;
    const target = allowedPages(userRef.current).includes(next) ? next : homeFor(userRef.current);
    if (window.location.hash === '#/' + target) setPage(target);
    else window.location.hash = '#/' + target;
    setDrawer(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onHash = () => {
      const next = pageFromHash(userRef.current);
      if (window.location.hash !== '#/' + next) window.location.hash = '#/' + next;
      setPage(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const data = await api('/products');
      setProducts(data.products);
    } catch (err) { notify(err.message, 'error'); }
  }, [notify]);

  const refreshCart = useCallback(async () => {
    if (userRef.current?.role !== 'customer') {
      setCart({ items: [], count: 0, subtotal: 0, shipping: 0, total: 0 });
      return;
    }
    try {
      const data = await api('/cart');
      setCart(data.cart);
    } catch {
      setCart({ items: [], count: 0, subtotal: 0, shipping: 0, total: 0 });
    }
  }, []);

  const refreshThreads = useCallback(async () => {
    try {
      const data = await api('/messages/threads');
      setThreads(data.threads);
      setUnreadTotal(data.unreadTotal);
    } catch { /* ignore when logged out */ }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const me = await api('/auth/me');
        userRef.current = me.user;
        setUser(me.user);
        const next = pageFromHash(me.user);
        if (window.location.hash !== '#/' + next) window.location.hash = '#/' + next;
        setPage(next);
      } catch {
        userRef.current = null;
        setUser(null);
        const next = pageFromHash(null);
        if (window.location.hash !== '#/' + next) window.location.hash = '#/' + next;
        setPage(next);
      }
      await Promise.all([refreshProducts(), refreshCart()]);
      setBooting(false);
    })();
  }, [refreshProducts, refreshCart]);

  // Real-time Socket.io connection, authenticated via httpOnly JWT cookie.
  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setThreads([]);
      setUnreadTotal(0);
      setChatMessages([]);
      setActivePartner(null);
      return;
    }
    refreshThreads();
    const socket = io({ withCredentials: true, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('message:new', (message) => {
      const partner = activePartnerRef.current;
      const involvesPartner = partner && (
        message.senderId === partner.id ||
        (message.recipientId === user.id && message.senderId === partner.id)
      );
      if (partner && involvesPartner) {
        setChatMessages((prev) => prev.some((m) => m.id === message.id) ? prev : [...prev, message]);
        if (message.senderId === partner.id) {
          api(`/messages/read?with=${partner.id}`).catch(() => {});
        }
      }
      if (message.senderId !== user.id) {
        notify(`${message.senderName}: ${message.body.slice(0, 48)}${message.body.length > 48 ? '…' : ''}`, 'info');
      }
      refreshThreads();
    });

    socket.on('typing', ({ senderId, typing }) => {
      setTypingPartner(typing ? senderId : null);
    });

    return () => { socket.disconnect(); socketRef.current = null; };
  }, [user?.id, refreshThreads, notify]);

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    userRef.current = data.user;
    setUser(data.user);
    await refreshCart();
    navigate(homeFor(data.user));
    notify(`Welcome back, ${data.user.name.split(' ')[0]}!`);
    return data.user;
  }, [refreshCart, navigate, notify]);

  const register = useCallback(async (payload) => {
    const data = await api('/auth/register', { method: 'POST', body: payload });
    userRef.current = data.user;
    setUser(data.user);
    await refreshCart();
    navigate('customer');
    notify('Account created. Welcome to KolarKhosha!');
    return data.user;
  }, [refreshCart, navigate, notify]);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    userRef.current = null;
    setUser(null);
    setDrawer(null);
    navigate('storefront');
    notify('Logged out. See you at the next drop!', 'info');
  }, [navigate, notify]);

  const updateProfile = useCallback(async (payload) => {
    const data = await api('/auth/profile', { method: 'PATCH', body: payload });
    setUser(data.user);
    notify('Profile updated.');
    return data.user;
  }, [notify]);

  const canPurchase = !user || user.role === 'customer';
  const canShop = user?.role === 'customer';
  const canSell = user?.role === 'seller' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  const addToCart = useCallback(async (productId, qty = 1) => {
    if (userRef.current?.role !== 'customer') {
      if (userRef.current) {
        notify('Seller and admin accounts cannot purchase products.', 'error');
        return false;
      }
      setDrawer('auth');
      notify('Log in to fill your bag.', 'info');
      return false;
    }
    try {
      const data = await api('/cart', { method: 'POST', body: { productId, qty } });
      setCart(data.cart);
      setDrawer('cart');
      notify('Added to your bag.');
      return true;
    } catch (err) { notify(err.message, 'error'); return false; }
  }, [notify]);

  const setQty = useCallback(async (productId, qty) => {
    try {
      const data = await api(`/cart/${productId}`, { method: 'PATCH', body: { qty } });
      setCart(data.cart);
    } catch (err) { notify(err.message, 'error'); }
  }, [notify]);

  const removeFromCart = useCallback(async (productId) => {
    try {
      const data = await api(`/cart/${productId}`, { method: 'DELETE' });
      setCart(data.cart);
    } catch (err) { notify(err.message, 'error'); }
  }, [notify]);

  const openThread = useCallback(async (partner) => {
    setActivePartner(partner);
    setChatMessages([]);
    try {
      const data = await api(`/messages/history?with=${partner.id}`);
      setChatMessages(data.messages);
      await api(`/messages/read?with=${partner.id}`, { method: 'PATCH' });
      await refreshThreads();
    } catch (err) { notify(err.message, 'error'); }
  }, [refreshThreads, notify]);

  const sendMessage = useCallback(async (recipientId, body) => {
    if (!user) { setDrawer('auth'); return false; }
    const text = body.trim();
    if (!text) return false;
    const socket = socketRef.current;
    if (socket?.connected) {
      return new Promise((resolve) => {
        socket.emit('message:send', { recipientId, body: text }, (ack) => {
          if (ack?.error) { notify(ack.error, 'error'); resolve(false); }
          else {
            if (!chatMessages.some((m) => m.id === ack?.message?.id)) {
              setChatMessages((prev) => [...prev, ack.message]);
            }
            refreshThreads();
            resolve(true);
          }
        });
      });
    }
    try {
      const data = await api('/messages', { method: 'POST', body: { recipientId, body: text } });
      setChatMessages((prev) => [...prev, data.message]);
      refreshThreads();
      return true;
    } catch (err) { notify(err.message, 'error'); return false; }
  }, [user, chatMessages, refreshThreads, notify]);

  const notifyTyping = useCallback((recipientId, typing) => {
    socketRef.current?.emit('typing', { recipientId, typing });
  }, []);

  const value = {
    page, navigate, user, booting, products, refreshProducts,
    canPurchase, canShop, canSell, isAdmin,
    cart, refreshCart, addToCart, setQty, removeFromCart,
    drawer, setDrawer, toasts, notify, studioBase, setStudioBase,
    login, register, logout, updateProfile,
    threads, unreadTotal, activePartner, chatMessages, typingPartner,
    openThread, sendMessage, notifyTyping, refreshThreads,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
