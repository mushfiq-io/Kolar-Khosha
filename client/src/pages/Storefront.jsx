import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { formatBDT } from '../../../shared/format.js';
import { recommendOutfit } from '../lib/colorEngine.js';

export default function Storefront() {
  const { products, navigate, addToCart, setStudioBase, user, notify, canPurchase, canSell, isAdmin } = useApp();
  const [baseSlug, setBaseSlug] = useState('kantha-overshirt');

  const baseOptions = useMemo(
    () => products.filter((p) => p.category === 'tops' && p.stock > 0).slice(0, 4),
    [products]
  );
  const base = baseOptions.find((p) => p.slug === baseSlug) || baseOptions[0];

  const recommendation = useMemo(() => {
    if (!base) return null;
    return recommendOutfit(base.dominant_hex, products, 'complementary', base.id);
  }, [base, products]);

  const fullFit = useMemo(() => {
    if (!base || !recommendation) return [];
    return [base,
      recommendation.slots.bottoms.best,
      recommendation.slots.footwear.best,
      recommendation.slots.accessories.best,
    ].filter(Boolean);
  }, [base, recommendation]);

  const featured = useMemo(() => {
    const slugs = ['kantha-overshirt', 'turmeric-jacket', 'indigo-cargo', 'kantha-bucket-hat'];
    return slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean);
  }, [products]);

  const addFullFit = async () => {
    if (!user) { notify('Log in to add a full fit to your bag.', 'info'); return; }
    for (const item of fullFit) {
      const ok = await addToCart(item.id, 1);
      if (!ok) return;
    }
  };

  return (
    <div className="flex flex-col gap-section">
      {/* Hero + Live Fit Matcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center gap-gutter-lg">
          <span className="self-start px-3 py-1 rounded-full bg-light-secondary-container border-2 border-ink-border font-mono text-mono-sm uppercase">
            Nokshi Craft × Gen-Z Fit Engine
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Stitch your story. Match your fire.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl">
            Kantha-stitched streetwear with a color-theory brain. Pick a base piece or drop in something from your own closet and get a full fit built around its real dominant hex.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            <button type="button" onClick={() => navigate('studio')} className="kk-btn-primary">
              <span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span>
              Build Your Fit
            </button>
            <button type="button" onClick={() => navigate('catalog')} className="kk-btn-pill py-3 px-gutter-lg">
              Shop All Drops
            </button>
          </div>

          {/* Live Fit Matcher */}
          <div className="kk-card p-gutter-lg flex flex-col gap-gutter-md mt-2">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Live Fit Matcher</h2>
              <span className="kk-hex px-2.5 py-1 rounded-full bg-light-surface-variant border border-ink-border">
                {base?.dominant_hex || '#B83B24'}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pick a base piece — we pair it with Complementary color-theory picks in real time.
            </p>
            <div className="flex flex-wrap gap-gutter-sm">
              {baseOptions.map((p) => (
                <button key={p.id} type="button" onClick={() => setBaseSlug(p.slug)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full border-2 border-ink-border transition-colors ${
                    base?.id === p.id ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container'
                  }`}>
                  <img src={p.image_url} alt="" className="w-7 h-7 rounded-full border border-ink-border object-cover" />
                  <span className="font-label text-label-sm">{p.name}</span>
                  <span className="kk-hex text-[10px] opacity-80">{p.dominant_hex}</span>
                </button>
              ))}
            </div>
            {recommendation && (
              <div className="grid grid-cols-3 gap-gutter-sm">
                {[
                  recommendation.slots.bottoms.best,
                  recommendation.slots.footwear.best,
                  recommendation.slots.accessories.best,
                ].filter(Boolean).map((item) => (
                  <div key={item.id} className="rounded-md border-2 border-ink-border bg-light-surface-container-low p-2 flex flex-col gap-1">
                    <img src={item.image_url} alt={item.name} className="w-full h-20 rounded object-cover border border-ink-border" />
                    <span className="font-label text-label-sm truncate">{item.name}</span>
                    <span className="kk-hex text-light-on-surface-variant">{item.dominant_hex} · {item.matchPercent}%</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between gap-gutter-md flex-wrap">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Complete 4-piece fit <strong className="font-label text-label-md text-light-on-surface tabular-nums">{formatBDT(fullFit.reduce((s, p) => s + p.price_bdt, 0))}</strong>
              </span>
              {canPurchase ? (
                <button type="button" onClick={addFullFit} className="kk-btn-primary py-2 px-gutter-lg">Add Full Fit</button>
              ) : (
                <span className="kk-hex px-3 py-1.5 rounded-full bg-light-surface-container-lowest border-2 border-ink-border uppercase">
                  Read-Only Preview
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="kk-card h-full overflow-hidden relative min-h-[420px]">
            <img src="/images/hero.png" alt="KolarKhosha streetwear editorial" className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-4 right-4 p-3 rounded-md bg-light-surface-container-lowest/95 border-2 border-ink-border flex items-center justify-between gap-2">
              <div>
                <div className="font-headline text-headline-sm">Fresh Drop 01</div>
                <div className="font-body text-body-sm text-light-on-surface-variant">Handcrafted in Dhaka · Limited run</div>
              </div>
              <span className="kk-hex px-2 py-1 rounded-full bg-light-secondary-container border border-ink-border">#B83B24</span>
            </div>
          </div>
        </div>
      </section>

      {/* Role-aware craft / dashboard callout */}
      <section className="rounded-lg bg-light-tertiary text-light-on-tertiary border-2 border-ink-border shadow-[4px_4px_0_0_#1C1C18] p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-1 max-w-2xl">
          <span className="font-mono text-mono-sm uppercase opacity-80">
            {canSell ? 'KolarKhosha Atelier Program' : 'Nokshi Kantha × Color Theory'}
          </span>
          <h2 className="font-headline text-headline-lg">
            {canSell ? (isAdmin ? 'Global Store Command' : 'Manage Your Atelier Drops') : 'Every Piece Has a Hex'}
          </h2>
          <p className="font-body text-body-md opacity-90">
            {canSell
              ? (isAdmin
                ? 'Review store-wide analytics, all orders and conversations, and manage account roles from the Admin Dashboard.'
                : 'Tag your garments with dominant hex codes, check products sold and live stock, track orders, and chat with buyers from the Seller Dashboard.')
              : 'Pick any hex-tagged piece or upload a photo from your closet — FitBuilder uses real color theory to complete the look.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => (canSell ? navigate(isAdmin ? 'admin' : 'seller') : navigate('studio'))}
          className="px-gutter-lg py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-ink-border shadow-[4px_4px_0_0_#1C1C18] font-label text-label-lg hover:bg-light-secondary-container transition-colors"
        >
          {canSell ? (isAdmin ? 'Open Admin Dashboard' : 'Open Seller Dashboard') : 'Try the Outfit Studio'}
        </button>
      </section>

      {/* Fresh off the Loom */}
      <section className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface">Fresh off the Loom</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">Core pieces stitched with Nokshi Kantha craft and tagged by dominant hex.</p>
          </div>
          <button type="button" onClick={() => navigate('catalog')} className="kk-btn-pill">View All {products.length} Drops →</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} onMatch={() => { setStudioBase(p); navigate('studio'); }} />
          ))}
        </div>
      </section>
    </div>
  );
}
