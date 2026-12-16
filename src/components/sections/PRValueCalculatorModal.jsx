import React, { useState, useEffect, useMemo } from 'react';
import { X, Zap, RefreshCw, Copy, CheckCircle2, BarChart3 } from 'lucide-react';

const NICHE_OPTIONS = [
  { value: 1.2, name: 'Finance & Business', label: 'Finance & Business (1.20x — Premium)' },
  { value: 1.15, name: 'Beauty & Skincare', label: 'Beauty & Skincare (1.15x — Tinggi)' },
  { value: 1.15, name: 'Corporate / Energy / B2B', label: 'Corporate / Energy / B2B (1.15x — Tinggi)' },
  { value: 1.1, name: 'Technology', label: 'Technology (1.10x — Komersial Kuat)' },
  { value: 1.1, name: 'Gaming', label: 'Gaming (1.10x — Komersial Kuat)' },
  { value: 1.07, name: 'Lifestyle & Fashion', label: 'Lifestyle & Fashion (1.07x — Solid)' },
  { value: 1.0, name: 'Food & Travel', label: 'Food & Travel (1.00x — Standar)' },
  { value: 0.95, name: 'General / Entertainment', label: 'General / Entertainment (0.95x — Mass Market)' }
];

const TIER_ROWS = [
  {
    id: 'nano',
    name: 'Nano Influencer',
    range: '1,000 – 10,000',
    income: '$10 – $100+',
    desc: 'Audiens sangat niche & personal, engagement tinggi.'
  },
  {
    id: 'micro',
    name: 'Micro Influencer',
    range: '10,000 – 100,000',
    income: '$100 – $500+',
    desc: 'Keseimbangan optimal antara jangkauan & konversi.'
  },
  {
    id: 'mid',
    name: 'Mid-Tier Influencer',
    range: '100,000 – 500,000',
    income: '$500 – $5,000+',
    desc: 'Jangkauan luas, sering digunakan untuk kampanye brand awareness.'
  },
  {
    id: 'macro',
    name: 'Macro Influencer',
    range: '500,000 – 1,000,000',
    income: '$5,000 – $10,000+',
    desc: 'Kreator mapan dengan daya tarik massal & kredibilitas tinggi.'
  },
  {
    id: 'mega',
    name: 'Mega Influencer',
    range: 'Lebih dari 1,000,000',
    income: '$10,000 – $100,000+',
    desc: 'Selebritas / tokoh publik, kontrak ambassador & multi-deliverables.'
  }
];

function parseRawNumber(val) {
  if (typeof val === 'number') return Number.isNaN(val) ? 0 : val;
  const cleaned = String(val || '').replace(/[^0-9]/g, '');
  const parsed = parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatUSD(amount, decimals = 0) {
  return (
    '$' +
    Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })
  );
}

function formatIDR(amount) {
  return 'Rp ' + Math.round(Number(amount)).toLocaleString('id-ID');
}

function formatByCurrency(usdVal, rate, currency) {
  return currency === 'USD' ? formatUSD(usdVal) : formatIDR(usdVal * rate);
}

function computePRMetrics(followers, avgLikes, nicheMultiplier) {
  const ER = followers > 0 ? (avgLikes / followers) * 100 : 0;
  const effectiveER = ER <= 15 ? ER : 15 + Math.sqrt(ER - 15) * 2;
  const baseValue = followers > 0 ? 0.05424 * Math.pow(followers, 0.79) : 0;
  const erMultiplier = 1 + 0.04 * effectiveER;
  const midUSD = baseValue * erMultiplier * nicheMultiplier;
  const minUSD = Math.round(midUSD * 0.8);
  const maxUSD = Math.round(midUSD * 1.2);
  const midRounded = Math.round(midUSD);

  return { ER, effectiveER, baseValue, erMultiplier, midUSD, minUSD, maxUSD, midRounded };
}

function getInfluencerTier(followers) {
  if (followers < 1000) {
    return { id: null, name: 'Starter / Emerging', range: '< 1.000 followers', benchmark: '< $10 / post' };
  } else if (followers < 10000) {
    return { id: 'nano', name: 'Nano Influencer', range: '1.000 – 9.999 followers', benchmark: '$10 – $100+ / post' };
  } else if (followers < 100000) {
    return { id: 'micro', name: 'Micro Influencer', range: '10.000 – 99.999 followers', benchmark: '$100 – $500+ / post' };
  } else if (followers < 500000) {
    return { id: 'mid', name: 'Mid-Tier Influencer', range: '100.000 – 499.999 followers', benchmark: '$500 – $5,000+ / post' };
  } else if (followers < 1000000) {
    return { id: 'macro', name: 'Macro Influencer', range: '500.000 – 999.999 followers', benchmark: '$5,000 – $10,000+ / post' };
  } else {
    return { id: 'mega', name: 'Mega Influencer', range: '≥ 1.000.000 followers', benchmark: '$10,000 – $100,000+ / post' };
  }
}

function getERStatus(er) {
  if (er < 1) {
    return { label: 'Rendah', bg: '#fff1f2', color: '#be123c', border: '#fecdd3', barColor: '#f43f5e' };
  } else if (er <= 3) {
    return { label: 'Rata-rata', bg: '#fffbeb', color: '#b45309', border: '#fde68a', barColor: '#f59e0b' };
  } else if (er <= 6) {
    return { label: 'Baik', bg: '#ecfdf5', color: '#047857', border: '#a7f3d0', barColor: '#10b981' };
  } else {
    return { label: 'Sangat Tinggi', bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe', barColor: '#4f46e5' };
  }
}

function getNichePowerLabel(mult) {
  if (mult >= 1.2) return 'Daya Jual Premium';
  if (mult >= 1.15) return 'Daya Jual Sangat Tinggi';
  if (mult >= 1.1) return 'Daya Jual Komersial Kuat';
  if (mult >= 1.05) return 'Daya Jual Solid';
  if (mult >= 1.0) return 'Daya Jual Standar';
  return 'Daya Jual Mass Market';
}

export function PRValueCalculatorModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('calculator');
  const [primaryCurrency, setPrimaryCurrency] = useState('USD');

  // Calculator state
  const [handle, setHandle] = useState('');
  const [nicheName, setNicheName] = useState('Gaming');
  const [followersStr, setFollowersStr] = useState('20,000');
  const [likesStr, setLikesStr] = useState('500');
  const [posts, setPosts] = useState(1);
  const [rateStr, setRateStr] = useState('16,000');
  const [simFactor, setSimFactor] = useState(2.0);

  // CPV Comparison state
  const [cpvA, setCpvA] = useState({ name: 'Creator A', followers: '100,000', views: '25,000', fee: '1,000' });
  const [cpvB, setCpvB] = useState({ name: 'Creator B', followers: '100,000', views: '80,000', fee: '1,000' });

  // Toast
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const selectedNiche = useMemo(
    () => NICHE_OPTIONS.find((n) => n.name === nicheName) || NICHE_OPTIONS[4],
    [nicheName]
  );

  const followers = parseRawNumber(followersStr);
  const avgLikes = parseRawNumber(likesStr);
  const rate = Math.max(1, parseRawNumber(rateStr) || 16000);
  const safePosts = Math.max(1, Number(posts) || 1);

  const calc = useMemo(
    () => computePRMetrics(followers, avgLikes, selectedNiche.value),
    [followers, avgLikes, selectedNiche.value]
  );

  const tier = useMemo(() => getInfluencerTier(followers), [followers]);
  const erStatus = useMemo(() => getERStatus(calc.ER), [calc.ER]);

  const simLikes = Math.round(avgLikes * simFactor);
  const simRes = useMemo(
    () => computePRMetrics(followers, simLikes, selectedNiche.value),
    [followers, simLikes, selectedNiche.value]
  );

  const maxMid = Math.max(calc.midRounded, simRes.midRounded, 1);
  const diffUSD = simRes.midRounded - calc.midRounded;
  const pctChange = calc.midRounded > 0 ? (diffUSD / calc.midRounded) * 100 : 0;

  const secCurrency = primaryCurrency === 'USD' ? 'IDR' : 'USD';
  const cleanHandle = handle.trim().replace(/^@/, '');

  const handleNumberChange = (setter) => (e) => {
    const raw = parseRawNumber(e.target.value);
    setter(e.target.value.trim() === '' ? '' : raw.toLocaleString('en-US'));
  };

  const applyPreset = (key) => {
    const presets = {
      gaming500: { handle: 'gaming_creator_a', followers: 20000, likes: 500, nicheName: 'Gaming' },
      gaming1500: { handle: 'gaming_creator_b', followers: 20000, likes: 1500, nicheName: 'Gaming' },
      jasmin: { handle: 'jasminsaario', followers: 870000, likes: 40000, nicheName: 'Lifestyle & Fashion' },
      mkbhd: { handle: 'mkbhd', followers: 4900000, likes: 107000, nicheName: 'Technology' }
    };
    const p = presets[key];
    if (!p) return;
    setHandle(p.handle);
    setFollowersStr(p.followers.toLocaleString('en-US'));
    setLikesStr(p.likes.toLocaleString('en-US'));
    setPosts(1);
    setNicheName(p.nicheName);
    showToast(`Preset "${p.handle}" dimuat`);
  };

  const copyReport = async () => {
    const displayHandle = cleanHandle ? `@${cleanHandle}` : '(Akun Instagram)';
    const text = [
      `=== RINGKASAN LAPORAN PR VALUE INSTAGRAM ===`,
      `Akun            : ${displayHandle}`,
      `Niche           : ${selectedNiche.name} (${selectedNiche.value.toFixed(2)}x)`,
      `Tier Influencer : ${tier.name}`,
      `Followers       : ${followers.toLocaleString('en-US')}`,
      `Avg Likes/Post  : ${avgLikes.toLocaleString('en-US')}`,
      `Engagement Rate : ${calc.ER.toFixed(2)}%`,
      `--------------------------------------------`,
      `PR Value / Post (USD) : ${formatUSD(calc.minUSD)} – ${formatUSD(calc.maxUSD)} (Mid: ${formatUSD(calc.midRounded)})`,
      `PR Value / Post (IDR) : ${formatIDR(calc.minUSD * rate)} – ${formatIDR(calc.maxUSD * rate)} (Mid: ${formatIDR(calc.midRounded * rate)})`,
      `Total Kampanye (${safePosts} Post):`,
      `  - USD : ${formatUSD(calc.minUSD * safePosts)} – ${formatUSD(calc.maxUSD * safePosts)}`,
      `  - IDR : ${formatIDR(calc.minUSD * safePosts * rate)} – ${formatIDR(calc.maxUSD * safePosts * rate)}`,
      `(Kurs acuan: Rp ${rate.toLocaleString('id-ID')} / USD)`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast('Berhasil disalin!');
    } catch (e) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('Berhasil disalin!');
      } catch (err) {
        showToast('Gagal menyalin teks.');
      }
      document.body.removeChild(textarea);
    }
  };

  // CPV computation
  const folA = parseRawNumber(cpvA.followers);
  const viewsA = parseRawNumber(cpvA.views);
  const feeA = parseRawNumber(cpvA.fee);
  const folB = parseRawNumber(cpvB.followers);
  const viewsB = parseRawNumber(cpvB.views);
  const feeB = parseRawNumber(cpvB.fee);

  const valCpvA = viewsA > 0 ? (feeA / viewsA) * 1000 : 0;
  const valCpvB = viewsB > 0 ? (feeB / viewsB) * 1000 : 0;
  const ratioA = folA > 0 ? (viewsA / folA) * 100 : 0;
  const ratioB = folB > 0 ? (viewsB / folB) * 100 : 0;

  const cpvValid = viewsA > 0 && viewsB > 0 && feeA > 0 && feeB > 0;
  const winner = !cpvValid
    ? null
    : Math.abs(valCpvA - valCpvB) < 0.01
    ? 'tie'
    : valCpvB < valCpvA
    ? 'B'
    : 'A';

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instagram PR Value & Engagement Calculator"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(0.5rem, 2vw, 1.5rem)'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '1240px',
          maxHeight: '92vh',
          backgroundColor: '#f8fafc',
          color: '#1e293b',
          borderRadius: '1.25rem',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)',
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
        }}
      >
        {/* Top Header */}
        <header
          style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid rgba(226, 232, 240, 0.9)',
            padding: '1rem 1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                flexShrink: 0
              }}
            >
              <BarChart3 size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                Instagram PR Value & Engagement Calculator
              </h2>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                Estimasi nilai komersial, Engagement Rate, & efisiensi CPV berbasis studi industri
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <nav
              style={{
                display: 'flex',
                backgroundColor: '#f1f5f9',
                padding: '4px',
                borderRadius: '12px',
                border: '1px solid rgba(226, 232, 240, 0.7)'
              }}
            >
              {[
                { id: 'calculator', label: 'Kalkulator PR Value' },
                { id: 'cpv', label: 'Komparasi CPV / Reels' },
                { id: 'methodology', label: 'Referensi Tier & Metodologi' }
              ].map((t) => {
                const isAct = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: isAct ? '700' : '500',
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: isAct ? '#ffffff' : 'transparent',
                      color: isAct ? '#4338ca' : '#475569',
                      boxShadow: isAct ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Kalkulator"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '9999px',
                backgroundColor: '#f1f5f9',
                border: '1px solid #e2e8f0',
                color: '#334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem 2rem 1.5rem' }}>
          {/* TAB 1: KALKULATOR PR VALUE */}
          {activeTab === 'calculator' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Preset Studi Kasus */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid rgba(226, 232, 240, 0.9)',
                  padding: '0.9rem 1.1rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '9999px',
                      backgroundColor: '#eef2ff',
                      color: '#4f46e5',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Zap size={13} />
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                    Preset Studi Kasus (1-Klik):
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {[
                    { key: 'gaming500', label: 'Gaming (500 Likes)' },
                    { key: 'gaming1500', label: 'Gaming (1.500 Likes)' },
                    { key: 'jasmin', label: 'Jasmin Saario (870K)' },
                    { key: 'mkbhd', label: 'Marques Brownlee (4.9M)' }
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => applyPreset(p.key)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: '#f8fafc',
                        color: '#334155',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer'
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main 2-Column Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: '1.25rem',
                  alignItems: 'start'
                }}
              >
                {/* LEFT PANEL: INPUTS */}
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid rgba(226, 232, 240, 0.9)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    boxShadow: '0 2px 15px -3px rgba(15, 23, 42, 0.05)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid #f1f5f9',
                      paddingBottom: '0.75rem'
                    }}
                  >
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                      Parameter Akun Instagram
                    </h3>
                    <div
                      style={{
                        display: 'inline-flex',
                        backgroundColor: '#f1f5f9',
                        padding: '3px',
                        borderRadius: '8px',
                        border: '1px solid rgba(226, 232, 240, 0.8)'
                      }}
                    >
                      {['USD', 'IDR'].map((c) => {
                        const isAct = primaryCurrency === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setPrimaryCurrency(c)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: isAct ? '700' : '500',
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: isAct ? '#ffffff' : 'transparent',
                              color: isAct ? '#4338ca' : '#475569'
                            }}
                          >
                            {c === 'USD' ? 'USD ($)' : 'IDR (Rp)'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Handle */}
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                      Nama Akun / Handle Instagram <span style={{ color: '#94a3b8', fontWeight: '400' }}>(opsional)</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '13px' }}>
                        @
                      </span>
                      <input
                        type="text"
                        value={handle}
                        onChange={(e) => setHandle(e.target.value)}
                        placeholder="akun_anda"
                        style={{
                          width: '100%',
                          padding: '0.6rem 0.75rem 0.6rem 1.9rem',
                          fontSize: '13px',
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          color: '#0f172a'
                        }}
                      />
                    </div>
                  </div>

                  {/* Niche */}
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                      Niche / Kategori Industri
                    </label>
                    <select
                      value={nicheName}
                      onChange={(e) => setNicheName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.75rem',
                        fontSize: '13px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        color: '#0f172a'
                      }}
                    >
                      {NICHE_OPTIONS.map((opt) => (
                        <option key={opt.name} value={opt.name}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Followers */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155' }}>Jumlah Followers</label>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: '#4f46e5' }}>
                        {followers.toLocaleString('en-US')}
                      </span>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={followersStr}
                      onChange={handleNumberChange(setFollowersStr)}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.75rem',
                        fontSize: '14px',
                        fontWeight: '700',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        color: '#0f172a'
                      }}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                      {[
                        { label: '10K', val: 10000 },
                        { label: '50K', val: 50000 },
                        { label: '100K', val: 100000 },
                        { label: '500K', val: 500000 },
                        { label: '1M', val: 1000000 }
                      ].map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => setFollowersStr(p.val.toLocaleString('en-US'))}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: '#f1f5f9',
                            color: '#475569',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Likes */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155' }}>Rata-rata Likes per Post</label>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>
                        {avgLikes.toLocaleString('en-US')}
                      </span>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={likesStr}
                      onChange={handleNumberChange(setLikesStr)}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.75rem',
                        fontSize: '14px',
                        fontWeight: '700',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        color: '#0f172a'
                      }}
                    />
                  </div>

                  {/* Posts & Exchange Rate */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                        Jumlah Publikasi / Post
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={posts}
                        onChange={(e) => setPosts(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.55rem 0.75rem',
                          fontSize: '13px',
                          fontWeight: '700',
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          color: '#0f172a'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                        Kurs USD ke IDR (Rp)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={rateStr}
                        onChange={handleNumberChange(setRateStr)}
                        style={{
                          width: '100%',
                          padding: '0.55rem 0.75rem',
                          fontSize: '13px',
                          fontWeight: '700',
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          color: '#0f172a'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* RIGHT PANEL: RESULTS */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Hero Result Card */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%)',
                      borderRadius: '16px',
                      padding: '1.5rem',
                      color: '#ffffff',
                      boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a5b4fc' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: '#34d399' }} />
                        Estimasi PR Value per Sponsored Post
                      </span>
                      {cleanHandle && (
                        <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.12)', color: '#e2e8f0' }}>
                          @{cleanHandle}
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', fontWeight: '800', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                      {formatByCurrency(calc.minUSD, rate, primaryCurrency)} – {formatByCurrency(calc.maxUSD, rate, primaryCurrency)}
                    </div>
                    <div style={{ fontSize: '14px', color: '#cbd5e1', marginTop: '6px', fontWeight: '500' }}>
                      {formatByCurrency(calc.minUSD, rate, secCurrency)} – {formatByCurrency(calc.maxUSD, rate, secCurrency)}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                      <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Nilai Tengah (Midpoint PR Value)</div>
                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#34d399', marginTop: '2px' }}>
                          {formatByCurrency(calc.midRounded, rate, primaryCurrency)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {formatByCurrency(calc.midRounded, rate, secCurrency)} / post
                        </div>
                      </div>
                      <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Total Kampanye ({safePosts} Post)</div>
                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#a5b4fc', marginTop: '2px' }}>
                          {formatByCurrency(calc.minUSD * safePosts, rate, primaryCurrency)} – {formatByCurrency(calc.maxUSD * safePosts, rate, primaryCurrency)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {formatByCurrency(calc.minUSD * safePosts, rate, secCurrency)} – {formatByCurrency(calc.maxUSD * safePosts, rate, secCurrency)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Key Metric Mini Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                    {/* ER Card */}
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '0.95rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>Engagement Rate</span>
                          <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: '700', backgroundColor: erStatus.bg, color: erStatus.color, border: `1px solid ${erStatus.border}` }}>
                            {erStatus.label}
                          </span>
                        </div>
                        <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                          {calc.ER.toFixed(2)}%
                        </div>
                      </div>
                      <div style={{ marginTop: '10px' }}>
                        <div style={{ width: '100%', height: '7px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(100, (calc.ER / 8) * 100)}%`, backgroundColor: erStatus.barColor, borderRadius: '9999px', transition: 'width 300ms ease' }} />
                        </div>
                      </div>
                    </div>

                    {/* Tier Card */}
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '0.95rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>Influencer Tier</span>
                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#4338ca', marginTop: '4px' }}>{tier.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{tier.range}</div>
                      </div>
                      <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                        <div style={{ fontSize: '10px', color: '#94a3b8' }}>Benchmark Studi:</div>
                        <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>{tier.benchmark}</div>
                      </div>
                    </div>

                    {/* Niche Power Card */}
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '0.95rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>Niche Commercial Power</span>
                        <div style={{ fontSize: '22px', fontWeight: '800', color: '#059669', marginTop: '4px' }}>
                          {selectedNiche.value.toFixed(2)}x
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#334155', marginTop: '2px' }}>{selectedNiche.name}</div>
                      </div>
                      <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#047857', backgroundColor: '#ecfdf5', padding: '3px 8px', borderRadius: '6px' }}>
                          {getNichePowerLabel(selectedNiche.value)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* What-If Simulation Card */}
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '0.85rem' }}>
                      <div>
                        <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                          Simulasi "What-If" Engagement Impact
                        </h4>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                          Lihat dampak kenaikan rata-rata likes terhadap PR Value tanpa menambah followers
                        </p>
                      </div>
                      <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#eef2ff', color: '#4338ca', fontSize: '12px', fontWeight: '700', border: '1px solid #e0e7ff' }}>
                        {simFactor.toFixed(1)}x Likes
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0.5"
                      max="4.0"
                      step="0.1"
                      value={simFactor}
                      onChange={(e) => setSimFactor(parseFloat(e.target.value))}
                      style={{ width: '100%', accentColor: '#4f46e5', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginTop: '4px', marginBottom: '12px' }}>
                      <span>0.5x</span>
                      <span>1.0x (Saat Ini)</span>
                      <span>2.0x</span>
                      <span>3.0x</span>
                      <span>4.0x</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ color: '#475569' }}>Saat Ini ({avgLikes.toLocaleString('en-US')} likes · ER {calc.ER.toFixed(2)}%)</span>
                          <span style={{ fontWeight: '700', color: '#1e293b' }}>
                            {formatByCurrency(calc.minUSD, rate, primaryCurrency)} – {formatByCurrency(calc.maxUSD, rate, primaryCurrency)}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '9px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.max(5, (calc.midRounded / maxMid) * 100)}%`, backgroundColor: '#94a3b8', borderRadius: '9999px' }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ fontWeight: '600', color: '#4338ca' }}>Simulasi ({simLikes.toLocaleString('en-US')} likes · ER {simRes.ER.toFixed(2)}%)</span>
                          <span style={{ fontWeight: '700', color: '#4338ca' }}>
                            {formatByCurrency(simRes.minUSD, rate, primaryCurrency)} – {formatByCurrency(simRes.maxUSD, rate, primaryCurrency)}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '9px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.max(5, (simRes.midRounded / maxMid) * 100)}%`, backgroundColor: '#4f46e5', borderRadius: '9999px' }} />
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: '12px',
                        padding: '0.75rem 0.95rem',
                        borderRadius: '10px',
                        backgroundColor: diffUSD > 0 ? '#ecfdf5' : diffUSD < 0 ? '#fff1f2' : '#f8fafc',
                        border: `1px solid ${diffUSD > 0 ? '#a7f3d0' : diffUSD < 0 ? '#fecdd3' : '#e2e8f0'}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '12px'
                      }}
                    >
                      <span style={{ fontWeight: '500', color: diffUSD > 0 ? '#065f46' : diffUSD < 0 ? '#9f1239' : '#475569' }}>
                        Estimasi Dampak Perubahan (Midpoint):
                      </span>
                      <span style={{ fontWeight: '700', color: diffUSD > 0 ? '#047857' : diffUSD < 0 ? '#be123c' : '#475569' }}>
                        {diffUSD === 0
                          ? 'Tidak ada perubahan (1.0x)'
                          : `${diffUSD >= 0 ? '+' : '-'}${formatByCurrency(Math.abs(diffUSD), rate, primaryCurrency)} (${diffUSD >= 0 ? '+' : ''}${pctChange.toFixed(1)}%) per post`}
                      </span>
                    </div>
                  </div>

                  {/* Copy Report */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={copyReport}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0.7rem 1.25rem',
                        borderRadius: '12px',
                        backgroundColor: '#4f46e5',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: '600',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <Copy size={15} />
                      <span>Salin Ringkasan Laporan PR</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KOMPARASI CPV / REELS */}
          {activeTab === 'cpv' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '1.15rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                    Komparasi Efisiensi CPV / Reels (Cost per 1,000 Views)
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>
                    Bandingkan dua kreator dengan biaya sponsorship tertentu untuk menilai posisi negosiasi & efisiensi eksposur.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCpvA({ name: 'Creator A', followers: '100,000', views: '25,000', fee: '1,000' });
                    setCpvB({ name: 'Creator B', followers: '100,000', views: '80,000', fee: '1,000' });
                    showToast('Studi kasus 100K Followers dimuat');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.6rem 1rem',
                    borderRadius: '10px',
                    backgroundColor: '#eef2ff',
                    color: '#4338ca',
                    fontSize: '12px',
                    fontWeight: '600',
                    border: '1px solid #c7d2fe',
                    cursor: 'pointer'
                  }}
                >
                  <RefreshCw size={14} />
                  <span>Muat Studi Kasus (100K Followers)</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                {[
                  { key: 'A', state: cpvA, setter: setCpvA, cpvVal: valCpvA, ratio: ratioA, isWinner: winner === 'A' },
                  { key: 'B', state: cpvB, setter: setCpvB, cpvVal: valCpvB, ratio: ratioB, isWinner: winner === 'B' }
                ].map((item) => (
                  <div
                    key={item.key}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      border: item.isWinner ? '2px solid #34d399' : '2px solid #e2e8f0',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.9rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '0.65rem', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '8px',
                            backgroundColor: item.key === 'A' ? '#f1f5f9' : '#e0e7ff',
                            color: item.key === 'A' ? '#334155' : '#4338ca',
                            fontWeight: '700',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {item.key}
                        </span>
                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Akun / Creator {item.key}</h4>
                      </div>
                      {item.isWinner && (
                        <span style={{ padding: '3px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '700', backgroundColor: '#d1fae5', color: '#047857' }}>
                          Lebih Efisien
                        </span>
                      )}
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>Nama Akun</label>
                      <input
                        type="text"
                        value={item.state.name}
                        onChange={(e) => item.setter((prev) => ({ ...prev, name: e.target.value }))}
                        style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '13px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#0f172a' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>Followers</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.state.followers}
                          onChange={(e) => {
                            const raw = parseRawNumber(e.target.value);
                            item.setter((prev) => ({ ...prev, followers: e.target.value.trim() === '' ? '' : raw.toLocaleString('en-US') }));
                          }}
                          style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '13px', fontWeight: '600', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#0f172a' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>Avg. Reel Views</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.state.views}
                          onChange={(e) => {
                            const raw = parseRawNumber(e.target.value);
                            item.setter((prev) => ({ ...prev, views: e.target.value.trim() === '' ? '' : raw.toLocaleString('en-US') }));
                          }}
                          style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '13px', fontWeight: '600', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#0f172a' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>Biaya Sponsorship / PR Value (USD $)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={item.state.fee}
                        onChange={(e) => {
                          const raw = parseRawNumber(e.target.value);
                          item.setter((prev) => ({ ...prev, fee: e.target.value.trim() === '' ? '' : raw.toLocaleString('en-US') }));
                        }}
                        style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '13px', fontWeight: '600', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#0f172a' }}
                      />
                    </div>

                    <div style={{ padding: '0.9rem', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>Cost per 1,000 Views (CPV)</span>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '19px', fontWeight: '800', color: item.isWinner ? '#047857' : '#0f172a' }}>
                            {formatUSD(item.cpvVal, 2)}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{formatIDR(item.cpvVal * rate)} / 1K views</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0', fontSize: '12px' }}>
                        <span style={{ color: '#64748b' }}>Rasio Views / Followers</span>
                        <span style={{ fontWeight: '700', color: item.isWinner ? '#047857' : '#334155' }}>{item.ratio.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Verdict */}
              <div style={{ background: 'linear-gradient(90deg, #eef2ff 0%, #ffffff 50%, #ecfdf5 100%)', borderRadius: '16px', border: '1px solid #c7d2fe', padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#059669', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#0f172a' }}>
                    Verdict & Rekomendasi Negosiasi
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#065f46', marginTop: '4px' }}>
                    {!cpvValid
                      ? 'Masukkan data views dan biaya yang valid pada kedua akun.'
                      : winner === 'tie'
                      ? `${cpvA.name} dan ${cpvB.name} memiliki efisiensi CPV yang setara (${formatUSD(valCpvA, 2)} / 1K views).`
                      : winner === 'B'
                      ? `${cpvB.name} menghasilkan ${(valCpvA / valCpvB).toFixed(2)}x lebih banyak views per dolar dibanding ${cpvA.name}.`
                      : `${cpvA.name} menghasilkan ${(valCpvB / valCpvA).toFixed(2)}x lebih banyak views per dolar dibanding ${cpvB.name}.`}
                  </div>
                  <p style={{ fontSize: '13px', color: '#475569', margin: '6px 0 0 0', lineHeight: 1.55 }}>
                    {!cpvValid
                      ? 'Pastikan nilai Rata-rata Views Reels dan Biaya Sponsorship lebih dari 0 untuk menghitung perbandingan efisiensi CPV.'
                      : winner === 'tie'
                      ? 'Kedua kreator memberikan biaya per 1.000 views yang sama. Pertimbangkan faktor kualitas audiens, kesesuaian niche, dan gaya konten.'
                      : `Dengan asumsi kualitas audiens yang setara, ${winner === 'B' ? cpvB.name : cpvA.name} memiliki posisi negosiasi yang lebih kuat dan memberikan efisiensi CPV ${((Math.abs(valCpvA - valCpvB) / Math.max(valCpvA, valCpvB)) * 100).toFixed(1)}% lebih hemat.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REFERENSI TIER & METODOLOGI */}
          {activeTab === 'methodology' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '1.15rem', borderBottom: '1px solid #f1f5f9' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Referensi 5 Tier Influencer Instagram</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                    Baris yang sesuai dengan jumlah followers Anda di Tab 1 disorot secara otomatis.
                  </p>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Influencer Tier</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Rentang Followers</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Estimasi Pendapatan / Sponsored Post</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Karakteristik Utama</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TIER_ROWS.map((row) => {
                        const isMatch = tier.id === row.id;
                        return (
                          <tr key={row.id} style={{ backgroundColor: isMatch ? '#eef2ff' : '#ffffff', borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '0.75rem 1rem', fontWeight: '600', color: '#0f172a' }}>{row.name}</td>
                            <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.range}</td>
                            <td style={{ padding: '0.75rem 1rem', fontWeight: '600', color: '#047857' }}>{row.income}</td>
                            <td style={{ padding: '0.75rem 1rem', fontSize: '12px', color: '#64748b' }}>{row.desc}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', color: '#0f172a' }}>
                    Transparansi Rumus Matematis
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                    <li><strong>Skala Audiens Non-Linear:</strong> <code>Base = 0.05424 × Followers^0.79</code></li>
                    <li><strong>Pengali Engagement Rate:</strong> <code>1 + (0.04 × EffectiveER)</code></li>
                    <li><strong>Daya Jual Niche:</strong> Finance (1.20x), Beauty/B2B (1.15x), Tech/Gaming (1.10x), General (0.95x).</li>
                    <li><strong>Rentang Valuasi (±20%):</strong> Minimum 80% dan maksimum 120% dari Midpoint.</li>
                  </ul>
                </div>

                <div style={{ backgroundColor: '#eef2ff', borderRadius: '16px', border: '1px solid #c7d2fe', padding: '1.25rem' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', color: '#1e1b4b' }}>
                    Insight Utama Studi: Mengapa Followers Bukan Segalanya?
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#312e81', lineHeight: 1.6 }}>
                    Perhatikan perbandingan <strong>Jasmin Saario</strong> (870K followers, ER 4.60%, $2,700–$4,100) vs <strong>Marques Brownlee</strong> (4.9M followers, ER 2.18%, $10,000–$15,000). Meskipun followers lebih dari 5x lipat, estimasi tidak naik 5x karena Engagement Rate yang lebih rendah dan efek skala non-linear.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Toast */}
        {toastMsg && (
          <div
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              zIndex: 10000,
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '0.7rem 1rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: '600',
              boxShadow: '0 10px 25px rgba(0,0,0,0.25)'
            }}
          >
            <CheckCircle2 size={16} color="#34d399" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}
