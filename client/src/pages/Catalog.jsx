import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORIES } from '../../../shared/format.js';

export default function Catalog() {
  const { products, setStudioBase, navigate } = useApp();
  const [category, setCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(12000);
  const [topRated, setTopRated] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (p.price_bdt > maxPrice) return false;
    if (topRated && p.rating < 4.9) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      if (!`${p.name} ${p.description} ${p.dominant_hex} ${p.category}`.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [products, category, maxPrice, topRated, query]);

  const reset = () => { setQuery(''); setMaxPrice(12000); setTopRated(false); setCategory('all'); };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-lg">
        <div>
          <h1 className="font-headline text-display-md text-light-on-surface">Shop All Drops</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Filter by category, price ceiling, rating, or search by garment &amp; hex code.
          </p>
        </div>
        <div className="w-full md:w-96">
          <label className="flex flex-col gap-1">
            <span className="sr-only">Search drops</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search overshirt, cargo, #B83B24..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-ink-border font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside className="lg:col-span-3 kk-card p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Filters</h2>
            <button type="button" onClick={reset} className="font-label text-label-sm text-light-primary hover:underline">Reset</button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">Category</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {['all', ...CATEGORIES].map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-full border-2 border-ink-border font-label text-label-sm capitalize ${
                    category === c ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container'
                  }`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">Max Price</span>
              <span className="kk-hex text-light-primary tabular-nums">৳{maxPrice.toLocaleString('en-US')}</span>
            </div>
            <input type="range" min="3000" max="12000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full" />
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">Minimum Rating</span>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={topRated} onChange={(e) => setTopRated(e.target.checked)} className="w-4 h-4 accent-light-primary" />
              <span className="font-body text-body-sm text-light-on-surface">4.9 ★ &amp; Up (Top Rated)</span>
            </label>
          </div>
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-gutter-md">
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">Showing {filtered.length} items</span>
          {filtered.length === 0 ? (
            <div className="kk-card p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
              No drops match those filters. Try a wider price ceiling or reset filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} onMatch={() => { setStudioBase(p); navigate('studio'); }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
