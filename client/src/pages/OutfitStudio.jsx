import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { extractDominantHex, recommendOutfit } from '../lib/colorEngine.js';
import { formatBDT } from '../../../shared/format.js';

const MODES = [
  { id: 'complementary', label: 'Complementary', hint: 'Opposite-wheel contrast' },
  { id: 'analogous', label: 'Analogous', hint: 'Adjacent tonal flow' },
  { id: 'monochrome', label: 'Monochrome', hint: 'One hue, layered values' },
];

const SLOT_LABELS = { bottoms: 'Bottom', footwear: 'Shoes', accessories: 'Accessory' };

export default function OutfitStudio() {
  const { products, studioBase, addToCart, user, setDrawer, notify, refreshCart, canPurchase } = useApp();
  const [base, setBase] = useState(null);
  const [mode, setMode] = useState('complementary');
  const [swaps, setSwaps] = useState({ bottoms: 0, footwear: 0, accessories: 0 });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const previewUrlRef = useRef(null);

  useEffect(() => {
    if (studioBase) {
      setBase({ type: 'catalog', product: studioBase, img: studioBase.image_url, hex: studioBase.dominant_hex });
      setSwaps({ bottoms: 0, footwear: 0, accessories: 0 });
    }
  }, [studioBase]);

  useEffect(() => {
    if (!base && products.length) {
      const first = products.find((p) => p.slug === 'kantha-overshirt') || products[0];
      setBase({ type: 'catalog', product: first, img: first.image_url, hex: first.dominant_hex });
    }
  }, [products, base]);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  const baseOptions = useMemo(() => products.filter((p) => p.category === 'tops' && p.stock > 0).slice(0, 6), [products]);
  const recommendation = useMemo(() => {
    if (!base || !products.length) return null;
    return recommendOutfit(base.hex, products, mode, base.product?.id ?? null);
  }, [base, products, mode]);

  const picks = useMemo(() => {
    if (!recommendation) return {};
    const out = {};
    for (const slot of ['bottoms', 'footwear', 'accessories']) {
      const entry = recommendation.slots[slot];
      const options = [entry.best, ...entry.alternatives].filter(Boolean);
      out[slot] = { options, selected: options[swaps[slot] % options.length] || null };
    }
    return out;
  }, [recommendation, swaps]);

  const fullFit = [base?.product, picks.bottoms?.selected, picks.footwear?.selected, picks.accessories?.selected].filter(Boolean);
  const fullPrice = fullFit.reduce((s, p) => s + p.price_bdt, 0);

  const selectBase = (product) => {
    setBase({ type: 'catalog', product, img: product.image_url, hex: product.dominant_hex });
    setSwaps({ bottoms: 0, footwear: 0, accessories: 0 });
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { hex, palette } = await extractDominantHex(file);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const url = URL.createObjectURL(file);
      previewUrlRef.current = url;
      setBase({ type: 'upload', img: url, hex, palette, fileName: file.name });
      setSwaps({ bottoms: 0, footwear: 0, accessories: 0 });
      notify(`Dominant color extracted: ${hex}`, 'info');

      if (user?.role === 'customer') {
        const form = new FormData();
        form.append('photo', file);
        form.append('dominantHex', hex);
        await api('/uploads', { method: 'POST', body: form });
      }
    } catch (err) {
      notify(err.message || 'Could not read that photo.', 'error');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addFullFit = async () => {
    if (!canPurchase) return;
    if (!user) { notify('Log in to add a full fit to your bag.', 'info'); setDrawer('auth'); return; }
    try {
      for (const item of fullFit) {
        await api('/cart', { method: 'POST', body: { productId: item.id, qty: 1 } });
      }
      await refreshCart();
      setDrawer('cart');
      notify(`${fullFit.length}-piece fit added to your bag.`);
    } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-end justify-between gap-gutter-lg">
        <div>
          <h1 className="font-headline text-display-md text-light-on-surface">Color-Harmony Outfit Studio</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-3xl">
            Pick a KolarKhosha base piece or upload a photo from your closet. Our engine extracts its dominant hex and matches bottoms, shoes, and accessories using real color theory.
          </p>
        </div>
        <span className="kk-hex px-3 py-1.5 rounded-full bg-light-surface-container-lowest border-2 border-ink-border">
          {recommendation ? `${recommendation.matchPercent}% ENGINE MATCH` : 'ENGINE READY'}
        </span>
      </div>

      {/* Color Theory Mode Tabs */}
      <div role="tablist" aria-label="Color theory mode" className="flex flex-wrap items-center gap-gutter-xs p-1 rounded-full bg-light-surface-container border-2 border-ink-border self-start">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="tab" aria-selected={mode === m.id}
            title={m.hint}
            onClick={() => { setMode(m.id); setSwaps({ bottoms: 0, footwear: 0, accessories: 0 }); }}
            className={`px-gutter-md py-2 rounded-full font-label text-label-md transition-colors ${
              mode === m.id ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface hover:bg-light-surface-container-highest'
            }`}>
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Step 1: Base Piece */}
        <section className="lg:col-span-4 kk-card p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">1. Base Piece</h2>

          {base && (
            <div className="rounded-md border-2 border-ink-border bg-light-surface-container-low overflow-hidden">
              <img src={base.img} alt={base.product?.name || 'Your uploaded piece'} className="w-full h-56 object-cover border-b-2 border-ink-border" />
              <div className="p-3 flex flex-col gap-1">
                <div className="font-headline text-headline-sm">{base.product?.name || 'Your Uploaded Piece'}</div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  {base.type === 'catalog' ? `Store Catalog · ${formatBDT(base.product.price_bdt)}` : 'Closet Upload · Canvas k-means extracted'}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-5 h-5 rounded-full border-2 border-ink-border shrink-0" style={{ backgroundColor: base.hex }} />
                  <span className="kk-hex text-mono-md text-light-on-surface">{base.hex}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">DOMINANT HEX</span>
                </div>
                {base.palette?.length > 1 && (
                  <div className="flex gap-1 pt-1">
                    {base.palette.map((c) => (
                      <span key={c} title={c} className="w-6 h-4 rounded-sm border border-ink-border" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleUpload} className="hidden" />
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="kk-btn-pill w-full py-3">
            <span className="material-symbols-outlined" aria-hidden="true">upload</span>
            {busy ? 'Extracting dominant hex…' : 'Upload From Your Closet'}
          </button>

          <div className="border-t-2 border-ink-border pt-gutter-md flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Or pick a store base</span>
            <div className="grid grid-cols-3 gap-2">
              {baseOptions.map((p) => (
                <button key={p.id} type="button" onClick={() => selectBase(p)}
                  className={`rounded-md border-2 border-ink-border overflow-hidden text-left transition-transform duration-state-change hover:-translate-y-0.5 ${
                    base?.product?.id === p.id ? 'ring-2 ring-accent bg-light-secondary-container' : 'bg-light-surface-container-low'
                  }`}>
                  <img src={p.image_url} alt={p.name} className="w-full h-16 object-cover border-b-2 border-ink-border" />
                  <div className="p-1.5">
                    <div className="font-label text-label-sm truncate">{p.name}</div>
                    <div className="kk-hex text-[10px] text-light-on-surface-variant">{p.dominant_hex}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Step 2: Recommended Complete Fit */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <div className="kk-card p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm uppercase text-light-primary">
                  {mode} ENGINE · {recommendation?.matchPercent || 0}% MATCH
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5">Recommended Complete Fit</h2>
              </div>
              <div className="flex gap-1">
                {[base?.hex, picks.bottoms?.selected?.dominant_hex, picks.footwear?.selected?.dominant_hex, picks.accessories?.selected?.dominant_hex]
                  .filter(Boolean).map((c, i) => (
                    <span key={i} title={c} className="w-8 h-8 rounded-md border-2 border-ink-border" style={{ backgroundColor: c }} />
                  ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {['bottoms', 'footwear', 'accessories'].map((slot) => {
                const pick = picks[slot]?.selected;
                const optionIndex = swaps[slot] % Math.max(1, picks[slot]?.options.length || 1);
                if (!pick) return null;
                return (
                  <article key={slot} className="rounded-lg border-2 border-ink-border bg-light-surface-container-lowest overflow-hidden flex flex-col">
                    <div className="relative h-44 border-b-2 border-ink-border bg-light-surface-container-low">
                      <img src={pick.image_url} alt={pick.name} className="w-full h-full object-cover" />
                      <span className="kk-hex absolute top-2 left-2 px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-ink-border">
                        {pick.dominant_hex}
                      </span>
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary border border-ink-border font-mono text-mono-sm">
                        {pick.matchPercent}%
                      </span>
                    </div>
                    <div className="p-3 flex flex-col gap-1 flex-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">{SLOT_LABELS[slot]}</span>
                      <h3 className="font-headline text-headline-sm text-light-on-surface">{pick.name}</h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant flex-1">{pick.reason}</p>
                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="font-label text-label-md tabular-nums">{formatBDT(pick.price_bdt)}</span>
                        <div className="flex gap-1">
                          {canPurchase && (
                            <button type="button" title="Add piece" onClick={() => addToCart(pick.id, 1)} className="px-2.5 py-1 rounded-full bg-light-primary text-light-on-primary border border-ink-border font-label text-label-sm">Add</button>
                          )}
                          <button
                            type="button"
                            title="Swap piece"
                            disabled={picks[slot].options.length < 2}
                            onClick={() => setSwaps((s) => ({ ...s, [slot]: s[slot] + 1 }))}
                            className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface border border-ink-border font-label text-label-sm disabled:opacity-40"
                          >
                            Swap {picks[slot].options.length > 1 ? `(${optionIndex + 1}/${picks[slot].options.length})` : ''}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="border-t-2 border-ink-border pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <div className="font-label text-label-sm text-light-on-surface-variant">COMPLETE FIT TOTAL</div>
                <div className="font-headline text-headline-lg tabular-nums">{formatBDT(fullPrice)}</div>
              </div>
              {canPurchase ? (
                <button type="button" onClick={addFullFit} className="kk-btn-primary">
                  <span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span>
                  Add Full Fit
                </button>
              ) : (
                <span className="kk-hex px-3 py-2 rounded-full bg-light-surface-container-lowest border-2 border-ink-border uppercase">
                  Read-Only Fit Preview
                </span>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
