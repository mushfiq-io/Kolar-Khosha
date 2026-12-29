import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatBDT } from '../../../shared/format.js';

export default function ProductCard({ product, onMatch }) {
  const { addToCart, navigate, setStudioBase, canPurchase } = useApp();
  const lowStock = product.stock < 10;

  return (
    <article className="kk-card kk-card-hover h-full flex flex-col justify-between overflow-hidden">
      <div>
        <div className="relative h-56 border-b-2 border-ink-border bg-light-surface-container-low overflow-hidden">
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
          <span className="kk-hex absolute top-3 left-3 px-2.5 py-1 rounded-full bg-light-surface-container-lowest border border-ink-border text-light-on-surface">
            {product.dominant_hex}
          </span>
          <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full border border-ink-border font-label text-label-sm tabular-nums ${
            lowStock ? 'bg-warning text-on-warning' : 'bg-light-surface-container-lowest text-light-on-surface'
          }`}>
            {product.stock} left
          </span>
        </div>
        <div className="p-gutter-md flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-headline text-headline-sm text-light-on-surface">{product.name}</h3>
            <span className="font-label text-label-lg text-light-on-surface tabular-nums whitespace-nowrap">
              {formatBDT(product.price_bdt)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {product.rating.toFixed(1)} ★ · {product.category}
            </p>
          </div>
        </div>
      </div>
      <footer className="p-gutter-md pt-0 flex items-center gap-gutter-sm">
        {canPurchase ? (
          <button
            type="button"
            onClick={() => addToCart(product.id, 1)}
            className="flex-1 py-2 px-3 rounded-full bg-light-primary text-light-on-primary border-2 border-ink-border font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Add to Bag
          </button>
        ) : (
          <span className="flex-1 py-2 px-3 rounded-full bg-light-surface-container-low text-light-on-surface-variant border-2 border-ink-border font-mono text-mono-sm text-center uppercase">
            Preview Only
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setStudioBase(product);
            if (onMatch) onMatch(product);
            else navigate('studio');
          }}
          className="py-2 px-3 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-ink-border font-label text-label-md hover:bg-light-secondary-container transition-colors"
        >
          Match
        </button>
      </footer>
    </article>
  );
}
