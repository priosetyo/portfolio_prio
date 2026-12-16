import React, { useState, useEffect, useMemo } from 'react';
import { X, AlertTriangle, Info, Copy, CheckCircle2, BarChart3 } from 'lucide-react';

const NICHE_OPTIONS = [
  { value: 1.25, name: 'Finance & Business', label: 'Finance & Business (1.25x — Premium)', power: 'Premium' },
  { value: 1.18, name: 'Technology', label: 'Technology (1.18x — Sangat Tinggi)', power: 'Sangat Tinggi' },
  { value: 1.15, name: 'Beauty & Skincare', label: 'Beauty & Skincare (1.15x — Tinggi)', power: 'Tinggi' },
  { value: 1.1, name: 'Corporate / Energy', label: 'Corporate / Energy (1.10x — Komersial Kuat)', power: 'Komersial Kuat' },
  { value: 1.05, name: 'Fashion & Lifestyle', label: 'Fashion & Lifestyle (1.05x — Solid)', power: 'Solid' },
  { value: 1.0, name: 'Gaming', label: 'Gaming (1.00x — Standar)', power: 'Standar' },
  { value: 0.95, name: 'Food & Travel', label: 'Food & Travel (0.95x — Massal)', power: 'Mass Market' },
  { value: 0.9, name: 'General / Entertainment', label: 'General / Entertainment (0.90x — Umum)', power: 'Mass Market' }
];

const TIER_ROWS = [
  {
    id: 'nano',
    name: 'Nano Influencer',
    range: '1.000 – 10.000',
    income: '$10 – $100+',
    desc: 'Audiens sangat niche & personal, engagement tinggi.'
  },
  {
    id: 'micro',
    name: 'Micro Influencer',
    range: '10.000 – 100.000',
    income: '$100 – $500+',
    desc: 'Keseimbangan optimal jangkauan & konversi.'
  },
  {
    id: 'mid',
    name: 'Mid-Tier Influencer',
    range: '100.000 – 500.000',
    income: '$500 – $5.000+',
    desc: 'Jangkauan luas untuk kampanye brand awareness.'
  },
  {
    id: 'macro',
    name: 'Macro Influencer',
    range: '500.000 – 1.000.000',
    income: '$5.000 – $10.000+',
    desc: 'Kreator mapan dengan daya tarik massal tinggi.'
  },
  {
    id: 'mega',
    name: 'Mega Influencer',
    range: '> 1.000.000',
    income: '$10.000 – $100.000+',
    desc: 'Skala publik masif, kontrak ambassador & multi-deliverables.'
  }
];

const BENCHMARK_VALIDATION_ROWS = [
  {
    label: 'Akun A',
    niche: 'Gaming (1.00x)',
    followers: '20,000',
    likes: '500',
    er: '2.50%',
    refRange: '$131 – $197',
    modelRange: '$131 – $196'
  },
  {
    label: 'Akun B',
    niche: 'Gaming (1.00x)',
    followers: '20,000',
    likes: '1,500',
    er: '7.50%',
    refRange: '$155 – $233',
    modelRange: '$155 – $233'
  },
  {
    label: 'Akun C',
    niche: 'Fashion & Lifestyle (1.05x)',
    followers: '870,000',
    likes: '40,000',
    er: '4.60%',
    refRange: '$2,700 – $4,100',
    modelRange: '$2,677 – $4,015'
  },
  {
    label: 'Akun D',
    niche: 'Technology (1.18x)',
    followers: '4,900,000',
    likes: '107,000',
    er: '2.18%',
    refRange: '$10,000 – $15,000',
    modelRange: '$9,976 – $14,964'
  }
];

const INDUSTRY_BENCHMARK_ROWS = [
  { label: 'Rendah', bg: '#fff1f2', color: '#be123c', erf: '< 1.0%', err: '< 2.0%', reachRate: '< 50%' },
  { label: 'Rata-rata', bg: '#fffbeb', color: '#b45309', erf: '1.0% – 3.0%', err: '2.0% – 4.5%', reachRate: '50% – 150%' },
  { label: 'Baik', bg: '#ecfdf5', color: '#047857', erf: '3.0% – 6.0%', err: '4.5% – 8.0%', reachRate: '150% – 350%' },
  { label: 'Sangat Tinggi', bg: '#eef2ff', color: '#4338ca', erf: '> 6.0%', err: '> 8.0%', reachRate: '> 350%' }
];

function parseRawNumber(val) {
  if (typeof val === 'number') return Number.isNaN(val) ? 0 : val;
  const cleaned = String(val || '').replace(/[^0-9]/g, '');
  const parsed = parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatUSD(amount, decimals = 0) {
  const neg = amount < 0 ? '-' : '';
  return (
    neg +
    '$' +
    Math.abs(Number(amount)).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })
  );
}

function formatIDR(amount) {
  const neg = amount < 0 ? '-' : '';
  return neg + 'Rp ' + Math.round(Math.abs(Number(amount))).toLocaleString('id-ID');
}

function formatByCurrency(usdVal, rate, currency) {
  return currency === 'USD' ? formatUSD(usdVal) : formatIDR(usdVal * rate);
}

/** Model Power-Law Terkalibrasi */
function computeRateCardPowerLaw(followers, avgLikes, nicheMult) {
  const er = followers > 0 ? (avgLikes / followers) * 100 : 0;
  const mid =
    followers > 0
      ? 0.088 * Math.pow(followers, 0.76) * Math.pow(Math.max(er, 0.2) / 2.5, 0.155) * nicheMult
      : 0;
  return {
    er,
    mid: Math.round(mid),
    low: Math.round(mid * 0.8),
    high: Math.round(mid * 1.2)
  };
}

function getTierInfo(followers) {
  if (followers < 1000) return { id: null, name: 'Starter (< 1K)', range: '< 1.000 followers', bench: '< $10 / post' };
  if (followers < 10000) return { id: 'nano', name: 'Nano Influencer', range: '1.000 – 9.999 followers', bench: '$10 – $100+ / post' };
  if (followers < 100000) return { id: 'micro', name: 'Micro Influencer', range: '10.000 – 99.999 followers', bench: '$100 – $500+ / post' };
  if (followers < 500000) return { id: 'mid', name: 'Mid-Tier Influencer', range: '100.000 – 499.999 followers', bench: '$500 – $5.000+ / post' };
  if (followers < 1000000) return { id: 'macro', name: 'Macro Influencer', range: '500.000 – 999.999 followers', bench: '$5.000 – $10.000+ / post' };
  return { id: 'mega', name: 'Mega Influencer', range: '> 1.000.000 followers', bench: '$10.000 – $100.000+ / post' };
}

function getERBadgeStyle(er) {
  if (er < 1) return { label: 'Rendah', bg: '#fff1f2', color: '#be123c', border: '#fecdd3', barColor: '#f43f5e' };
  if (er <= 3) return { label: 'Rata-rata', bg: '#fffbeb', color: '#b45309', border: '#fde68a', barColor: '#f59e0b' };
  if (er <= 6) return { label: 'Baik', bg: '#ecfdf5', color: '#047857', border: '#a7f3d0', barColor: '#10b981' };
  return { label: 'Sangat Tinggi', bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe', barColor: '#4f46e5' };
}

const inputBoxStyle = {
  width: '100%',
  padding: '0.55rem 0.75rem',
  fontSize: '13px',
  fontWeight: '600',
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '10px',
  color: '#0f172a',
  outline: 'none'
};

export function PRValueCalculatorModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('tab1');
  const [tab1Mode, setTab1Mode] = useState('ratecard'); // 'ratecard' | 'emv'

  // Tab 1 Mode A: Influencer Rate Card
  const [rcCurrency, setRcCurrency] = useState('USD');
  const [rcHandle, setRcHandle] = useState('');
  const [rcNicheName, setRcNicheName] = useState('Gaming');
  const [rcFollowersStr, setRcFollowersStr] = useState('20,000');
  const [rcLikesStr, setRcLikesStr] = useState('500');
  const [rcRateStr, setRcRateStr] = useState('16,000');
  const [rcSimPct, setRcSimPct] = useState(100);

  // Tab 1 Mode B: Sentiment-Adjusted EMV
  const [emvCurrency, setEmvCurrency] = useState('IDR');
  const [emvImpressionsStr, setEmvImpressionsStr] = useState('100,000');
  const [emvEngagementsStr, setEmvEngagementsStr] = useState('4,500');
  const [emvCpm, setEmvCpm] = useState(25000);
  const [emvCpe, setEmvCpe] = useState(1500);
  const [sentiment, setSentiment] = useState({ pos: 70, net: 20, neg: 10 });
  const [wPos, setWPos] = useState(1.0);
  const [wNet, setWNet] = useState(0.5);
  const [wNeg, setWNeg] = useState(-1.0);
  const [conservativeMode, setConservativeMode] = useState(false);

  // Tab 2: Reach Bulanan
  const [rFollowersStr, setRFollowersStr] = useState('25,000');
  const [rFeedCnt, setRFeedCnt] = useState(12);
  const [rFeedAvgStr, setRFeedAvgStr] = useState('6,500');
  const [rReelsCnt, setRReelsCnt] = useState(8);
  const [rReelsAvgStr, setRReelsAvgStr] = useState('18,000');
  const [rStoriesCnt, setRStoriesCnt] = useState(45);
  const [rStoriesAvgStr, setRStoriesAvgStr] = useState('2,200');
  const [rOverlap, setROverlap] = useState(3.2);

  // Tab 3: Engagement Rate
  const [erInputMode, setErInputMode] = useState('avg'); // 'avg' | 'total'
  const [erPostN, setErPostN] = useState(10);
  const [erFollowersStr, setErFollowersStr] = useState('25,000');
  const [erReachStr, setErReachStr] = useState('12,500');
  const [erLikesStr, setErLikesStr] = useState('650');
  const [erCommentsStr, setErCommentsStr] = useState('45');
  const [erSharesStr, setErSharesStr] = useState('120');
  const [erSavesStr, setErSavesStr] = useState('285');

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
    }, 2500);
  };

  const copyText = async (text, successMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || 'Berhasil disalin!');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg || 'Berhasil disalin!');
      } catch (err) {
        showToast('Gagal menyalin teks.');
      }
      document.body.removeChild(ta);
    }
  };

  const handleNumberChange = (setter) => (e) => {
    const raw = parseRawNumber(e.target.value);
    setter(e.target.value.trim() === '' ? '' : raw.toLocaleString('en-US'));
  };

  // =========================================================================
  // TAB 1 MODE A COMPUTATIONS
  // =========================================================================
  const selectedNiche = useMemo(
    () => NICHE_OPTIONS.find((n) => n.name === rcNicheName) || NICHE_OPTIONS[5],
    [rcNicheName]
  );

  const rcFollowers = parseRawNumber(rcFollowersStr);
  const rcLikes = parseRawNumber(rcLikesStr);
  const rcRate = Math.max(1, parseRawNumber(rcRateStr) || 16000);
  const cleanHandle = rcHandle.trim().replace(/^@/, '');

  const rcResult = useMemo(
    () => computeRateCardPowerLaw(rcFollowers, rcLikes, selectedNiche.value),
    [rcFollowers, rcLikes, selectedNiche.value]
  );
  const rcTier = useMemo(() => getTierInfo(rcFollowers), [rcFollowers]);
  const rcErStyle = useMemo(() => getERBadgeStyle(rcResult.er), [rcResult.er]);

  const simNewLikes = Math.max(0, Math.round(rcLikes * (1 + rcSimPct / 100)));
  const rcSimResult = useMemo(
    () => computeRateCardPowerLaw(rcFollowers, simNewLikes, selectedNiche.value),
    [rcFollowers, simNewLikes, selectedNiche.value]
  );
  const rcMaxMid = Math.max(rcResult.mid, rcSimResult.mid, 1);
  const rcSimDiff = rcSimResult.mid - rcResult.mid;
  const rcSimDiffPct = rcResult.mid > 0 ? (rcSimDiff / rcResult.mid) * 100 : 0;
  const rcSecCurr = rcCurrency === 'USD' ? 'IDR' : 'USD';

  const copyRateCardReport = () => {
    const displayHandle = cleanHandle ? `@${cleanHandle}` : '@akun_a';
    const text = [
      `=== RINGKASAN LAPORAN PR VALUE (RATE CARD) ===`,
      `Akun            : ${displayHandle}`,
      `Niche           : ${selectedNiche.name} (${selectedNiche.value.toFixed(2)}x)`,
      `Tier Influencer : ${rcTier.name}`,
      `Followers       : ${rcFollowers.toLocaleString('en-US')}`,
      `Avg Likes/Post  : ${rcLikes.toLocaleString('en-US')}`,
      `ER (Likes-Only) : ${rcResult.er.toFixed(2)}%`,
      `----------------------------------------------`,
      `PR Value (USD)  : ${formatUSD(rcResult.low)} – ${formatUSD(rcResult.high)} (Mid: ${formatUSD(rcResult.mid)})`,
      `PR Value (IDR)  : ${formatIDR(rcResult.low * rcRate)} – ${formatIDR(rcResult.high * rcRate)} (Mid: ${formatIDR(rcResult.mid * rcRate)})`,
      `(Kurs acuan: Rp ${rcRate.toLocaleString('id-ID')} / USD)`
    ].join('\n');
    copyText(text, 'Laporan PR Value berhasil disalin!');
  };

  // =========================================================================
  // TAB 1 MODE B COMPUTATIONS (SENTIMENT-ADJUSTED EMV)
  // =========================================================================
  const handleSwitchEMVCurrency = (curr) => {
    setEmvCurrency(curr);
    if (curr === 'IDR') {
      setEmvCpm(25000);
      setEmvCpe(1500);
    } else {
      setEmvCpm(5);
      setEmvCpe(0.25);
    }
  };

  const adjustSentiment = (changed, rawVal) => {
    const val = Math.min(100, Math.max(0, parseInt(rawVal, 10) || 0));
    let { pos, net, neg } = sentiment;

    if (changed === 'pos') {
      pos = val;
      const rem = 100 - pos;
      const sumOther = net + neg;
      if (sumOther === 0) {
        net = rem;
        neg = 0;
      } else {
        net = Math.round((net / sumOther) * rem);
        neg = rem - net;
      }
    } else if (changed === 'net') {
      net = val;
      const rem = 100 - net;
      const sumOther = pos + neg;
      if (sumOther === 0) {
        pos = rem;
        neg = 0;
      } else {
        pos = Math.round((pos / sumOther) * rem);
        neg = rem - pos;
      }
    } else {
      neg = val;
      const rem = 100 - neg;
      const sumOther = pos + net;
      if (sumOther === 0) {
        pos = rem;
        net = 0;
      } else {
        pos = Math.round((pos / sumOther) * rem);
        net = rem - pos;
      }
    }
    setSentiment({ pos, net, neg });
  };

  const toggleConservative = () => {
    const next = !conservativeMode;
    setConservativeMode(next);
    setWNeg(next ? 0.0 : -1.0);
  };

  const applyEMVScenario = (type) => {
    if (type === 'normal') setSentiment({ pos: 70, net: 20, neg: 10 });
    else if (type === 'apresiasi') setSentiment({ pos: 88, net: 10, neg: 2 });
    else if (type === 'krisis') setSentiment({ pos: 15, net: 20, neg: 65 });
    showToast(`Skenario "${type}" diterapkan`);
  };

  const formatEMVMoney = (val) => (emvCurrency === 'IDR' ? formatIDR(val) : formatUSD(val, 2));

  const emvImpr = parseRawNumber(emvImpressionsStr);
  const emvEng = parseRawNumber(emvEngagementsStr);
  const emvCpmNum = parseFloat(emvCpm) || 0;
  const emvCpeNum = parseFloat(emvCpe) || 0;
  const wPosNum = parseFloat(wPos) || 0;
  const wNetNum = parseFloat(wNet) || 0;
  const wNegNum = parseFloat(wNeg) || 0;

  const valImpr = (emvImpr / 1000) * emvCpmNum;
  const valEng = emvEng * emvCpeNum;
  const emvRaw = valImpr + valEng;
  const sentIndex = (sentiment.pos / 100) * wPosNum + (sentiment.net / 100) * wNetNum + (sentiment.neg / 100) * wNegNum;
  const emvAdj = emvRaw * sentIndex;
  const isCrisis = sentIndex <= 0 || emvAdj <= 0;
  const emvBarMax = Math.max(emvRaw, Math.abs(emvAdj), 1);

  const copyEMVReport = () => {
    const text = [
      `=== RINGKASAN LAPORAN SENTIMENT-ADJUSTED EMV ===`,
      `Impressions       : ${emvImpr.toLocaleString('en-US')} (CPM: ${formatEMVMoney(emvCpmNum)})`,
      `Engagements       : ${emvEng.toLocaleString('en-US')} (CPE: ${formatEMVMoney(emvCpeNum)})`,
      `Sentimen          : Positif ${sentiment.pos}% | Netral ${sentiment.net}% | Negatif ${sentiment.neg}%`,
      `Indeks Sentimen   : ${sentIndex >= 0 ? '+' : ''}${sentIndex.toFixed(2)}`,
      `------------------------------------------------`,
      `Nilai Impressions : ${formatEMVMoney(valImpr)}`,
      `Nilai Engagements : ${formatEMVMoney(valEng)}`,
      `EMV Mentah        : ${formatEMVMoney(emvRaw)}`,
      `EMV Terkoreksi    : ${formatEMVMoney(emvAdj)}`,
      `Status            : ${isCrisis ? 'RISIKO KRISIS KOMUNIKASI' : 'Positif / Normal'}`,
      `Catatan: Paid Media Cost Equivalent (AMEC Barcelona Principles 3.0)`
    ].join('\n');
    copyText(text, 'Laporan EMV berhasil disalin!');
  };

  // =========================================================================
  // TAB 2 COMPUTATIONS (REACH BULANAN)
  // =========================================================================
  const syncFollowersToTab2 = () => {
    setRFollowersStr(rcFollowers.toLocaleString('en-US'));
    showToast('Followers disinkronkan dari Tab 1');
  };

  const applyReachPreset = (key) => {
    const presets = {
      A: { fol: 15000, fCnt: 10, fAvg: 4200, rCnt: 6, rAvg: 11000, sCnt: 30, sAvg: 1500, ov: 3.0 },
      B: { fol: 45000, fCnt: 8, fAvg: 9500, rCnt: 16, rAvg: 38000, sCnt: 45, sAvg: 3800, ov: 2.6 },
      C: { fol: 250000, fCnt: 15, fAvg: 48000, rCnt: 12, rAvg: 125000, sCnt: 90, sAvg: 18000, ov: 4.2 }
    };
    const p = presets[key];
    if (!p) return;
    setRFollowersStr(p.fol.toLocaleString('en-US'));
    setRFeedCnt(p.fCnt);
    setRFeedAvgStr(p.fAvg.toLocaleString('en-US'));
    setRReelsCnt(p.rCnt);
    setRReelsAvgStr(p.rAvg.toLocaleString('en-US'));
    setRStoriesCnt(p.sCnt);
    setRStoriesAvgStr(p.sAvg.toLocaleString('en-US'));
    setROverlap(p.ov);
    showToast(`Studi Kasus ${key} dimuat`);
  };

  const rFol = parseRawNumber(rFollowersStr);
  const fCntNum = Math.max(0, parseInt(rFeedCnt, 10) || 0);
  const fAvgNum = parseRawNumber(rFeedAvgStr);
  const rCntNum = Math.max(0, parseInt(rReelsCnt, 10) || 0);
  const rAvgNum = parseRawNumber(rReelsAvgStr);
  const sCntNum = Math.max(0, parseInt(rStoriesCnt, 10) || 0);
  const sAvgNum = parseRawNumber(rStoriesAvgStr);
  const overlapNum = parseFloat(rOverlap) || 1.5;

  const grossFeed = fCntNum * fAvgNum;
  const grossReels = rCntNum * rAvgNum;
  const grossStories = sCntNum * sAvgNum;
  const grossTotal = grossFeed + grossReels + grossStories;
  const maxSingle = Math.max(fCntNum > 0 ? fAvgNum : 0, rCntNum > 0 ? rAvgNum : 0, sCntNum > 0 ? sAvgNum : 0);
  const uniqueReach = grossTotal > 0 ? Math.round(Math.max(grossTotal / overlapNum, maxSingle)) : 0;
  const reachRate = rFol > 0 ? (uniqueReach / rFol) * 100 : 0;

  const pFeed = grossTotal > 0 ? (grossFeed / grossTotal) * 100 : 0;
  const pReels = grossTotal > 0 ? (grossReels / grossTotal) * 100 : 0;
  const pStories = grossTotal > 0 ? (grossStories / grossTotal) * 100 : 0;

  let reachInsight = 'Masukkan jumlah konten dan rata-rata reach untuk melihat rekomendasi strategi.';
  if (grossTotal > 0) {
    if (pReels >= pFeed && pReels >= pStories) {
      reachInsight = `Reels mendominasi eksposur (${pReels.toFixed(1)}%), menandakan potensi akuisisi audiens baru (non-followers) yang kuat. Pertahankan konsistensi Reels dan arahkan audiens baru ke Feed/Stories untuk retensi.`;
    } else if (pFeed >= pReels && pFeed >= pStories) {
      reachInsight = `Feed/Carousel menjadi tulang punggung jangkauan (${pFeed.toFixed(1)}%). Untuk memperluas jangkauan ke luar basis followers, tingkatkan porsi Reels secara bertahap.`;
    } else {
      reachInsight = `Stories mendominasi eksposur (${pStories.toFixed(1)}%). Ini sangat baik untuk menjaga kedekatan dengan followers setia, namun perlu diimbangi Reels agar pertumbuhan audiens baru tetap optimal.`;
    }
  }

  const copyReachReport = () => {
    const text = [
      `=== RINGKASAN LAPORAN REACH BULANAN ===`,
      `Followers           : ${rFol.toLocaleString('en-US')}`,
      `Gross Monthly Reach : ${grossTotal.toLocaleString('en-US')}`,
      `Faktor Overlap      : ${overlapNum.toFixed(1)}x`,
      `Unique Monthly Reach: ${uniqueReach.toLocaleString('en-US')}`,
      `Reach Rate          : ${reachRate.toFixed(1)}%`,
      `---------------------------------------`,
      `Feed    : ${grossFeed.toLocaleString('en-US')} (${pFeed.toFixed(1)}%)`,
      `Reels   : ${grossReels.toLocaleString('en-US')} (${pReels.toFixed(1)}%)`,
      `Stories : ${grossStories.toLocaleString('en-US')} (${pStories.toFixed(1)}%)`
    ].join('\n');
    copyText(text, 'Laporan Reach berhasil disalin!');
  };

  // =========================================================================
  // TAB 3 COMPUTATIONS (ENGAGEMENT RATE)
  // =========================================================================
  const syncFollowersToTab3 = () => {
    setErFollowersStr(rcFollowers.toLocaleString('en-US'));
    showToast('Followers disinkronkan dari Tab 1');
  };

  const applyERPreset = (key) => {
    setErInputMode('avg');
    const presets = {
      A: { fol: 25000, reach: 12500, l: 650, c: 45, sh: 120, sv: 380 },
      B: { fol: 25000, reach: 11000, l: 520, c: 190, sh: 65, sv: 90 },
      C: { fol: 25000, reach: 32000, l: 1400, c: 85, sh: 620, sv: 240 }
    };
    const p = presets[key];
    if (!p) return;
    setErFollowersStr(p.fol.toLocaleString('en-US'));
    setErReachStr(p.reach.toLocaleString('en-US'));
    setErLikesStr(p.l.toLocaleString('en-US'));
    setErCommentsStr(p.c.toLocaleString('en-US'));
    setErSharesStr(p.sh.toLocaleString('en-US'));
    setErSavesStr(p.sv.toLocaleString('en-US'));
    showToast(`Studi Kasus ${key} dimuat`);
  };

  const erFol = parseRawNumber(erFollowersStr);
  const erDiv = erInputMode === 'total' ? Math.max(1, parseInt(erPostN, 10) || 1) : 1;
  const erReach = parseRawNumber(erReachStr) / erDiv;
  const erLikes = parseRawNumber(erLikesStr) / erDiv;
  const erComments = parseRawNumber(erCommentsStr) / erDiv;
  const erShares = parseRawNumber(erSharesStr) / erDiv;
  const erSaves = parseRawNumber(erSavesStr) / erDiv;

  const totalEng = erLikes + erComments + erShares + erSaves;
  const erf = erFol > 0 ? (totalEng / erFol) * 100 : 0;
  const err = erReach > 0 ? (totalEng / erReach) * 100 : 0;
  const erLikesOnly = erFol > 0 ? (erLikes / erFol) * 100 : 0;
  const weightedEng = 1 * erLikes + 3 * erComments + 4 * erShares + 5 * erSaves;
  const weightedER = erFol > 0 ? (weightedEng / erFol) * 100 : 0;

  const erfStyle = getERBadgeStyle(erf);
  const errLabel = err < 2 ? 'Rendah' : err <= 4.5 ? 'Rata-rata' : err <= 8 ? 'Baik' : 'Sangat Tinggi';

  const pL = totalEng > 0 ? (erLikes / totalEng) * 100 : 0;
  const pC = totalEng > 0 ? (erComments / totalEng) * 100 : 0;
  const pSh = totalEng > 0 ? (erShares / totalEng) * 100 : 0;
  const pSv = totalEng > 0 ? (erSaves / totalEng) * 100 : 0;

  const saveRatio = erLikes > 0 ? (erSaves / erLikes) * 100 : 0;
  const commRatio = erLikes > 0 ? (erComments / erLikes) * 100 : 0;
  const erPrefix = erInputMode === 'total' ? 'Total' : 'Avg.';

  const copyERReport = () => {
    const text = [
      `=== RINGKASAN LAPORAN ENGAGEMENT RATE ===`,
      `Followers           : ${erFol.toLocaleString('en-US')}`,
      `Avg. Reach / Post   : ${Math.round(erReach).toLocaleString('en-US')}`,
      `Avg. Total Eng.     : ${Math.round(totalEng).toLocaleString('en-US')}`,
      `-----------------------------------------`,
      `ERF (by Followers)  : ${erf.toFixed(2)}%`,
      `ERR (by Reach)      : ${err.toFixed(2)}%`,
      `ER Likes-Only       : ${erLikesOnly.toFixed(2)}%`,
      `Weighted ER (1:3:4:5): ${weightedER.toFixed(2)}%`,
      `Save-to-Like Ratio  : ${saveRatio.toFixed(1)}%`,
      `Comment-to-Like     : ${commRatio.toFixed(1)}%`
    ].join('\n');
    copyText(text, 'Laporan ER berhasil disalin!');
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instagram PR Value, EMV, Reach & Engagement Calculator"
      onClick={onClose}
      className="pr-calc-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(0.4rem, 1.8vw, 1.25rem)'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '1260px',
          maxHeight: '94vh',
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
        {/* TOP HEADER & 4-TAB NAVIGATION */}
        <header
          style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid rgba(226, 232, 240, 0.85)',
            padding: '0.9rem 1.35rem',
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
              <h2 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                Instagram PR Value, EMV, Reach & Engagement Calculator
              </h2>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                Dashboard analitik valuasi media sosial, jangkauan bulanan, ER, & metodologi AMEC
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <nav
              style={{
                display: 'flex',
                backgroundColor: '#f1f5f9',
                padding: '4px',
                borderRadius: '12px',
                border: '1px solid rgba(226, 232, 240, 0.7)',
                overflowX: 'auto'
              }}
              aria-label="Tabs"
            >
              {[
                { id: 'tab1', label: '1. Valuasi PR & EMV' },
                { id: 'tab2', label: '2. Reach Bulanan' },
                { id: 'tab3', label: '3. Engagement Rate' },
                { id: 'tab4', label: '4. Teori & Metodologi' }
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
                      whiteSpace: 'nowrap',
                      transition: 'all 150ms ease'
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
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* BODY CONTENT */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.35rem 2rem 1.35rem' }}>
          {/* ================================================================= */}
          {/* TAB 1: KALKULATOR VALUASI PR & EMV (DUAL-MODE)                    */}
          {/* ================================================================= */}
          {activeTab === 'tab1' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Dual-Mode Segmented Control */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid rgba(226, 232, 240, 0.85)',
                  padding: '0.9rem 1.1rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                    Pilih Metode Valuasi Moneter
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                    Gunakan Rate Card untuk estimasi tarif influencer, atau EMV untuk ekuivalen biaya iklan terkoreksi sentimen.
                  </p>
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: '#f1f5f9',
                    padding: '4px',
                    borderRadius: '12px',
                    border: '1px solid rgba(226, 232, 240, 0.7)'
                  }}
                >
                  {[
                    { id: 'ratecard', label: 'Mode A: Influencer Rate Card' },
                    { id: 'emv', label: 'Mode B: Sentiment-Adjusted EMV' }
                  ].map((m) => {
                    const isAct = tab1Mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setTab1Mode(m.id)}
                        style={{
                          padding: '0.45rem 0.95rem',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: isAct ? '700' : '500',
                          border: 'none',
                          cursor: 'pointer',
                          backgroundColor: isAct ? '#ffffff' : 'transparent',
                          color: isAct ? '#4338ca' : '#475569',
                          boxShadow: isAct ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                          transition: 'all 150ms ease'
                        }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MODE A: INFLUENCER RATE CARD */}
              {tab1Mode === 'ratecard' && (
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
                      border: '1px solid rgba(226, 232, 240, 0.85)',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem',
                      boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.05)'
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
                          border: '1px solid rgba(226, 232, 240, 0.7)'
                        }}
                      >
                        {['USD', 'IDR'].map((c) => {
                          const isAct = rcCurrency === c;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setRcCurrency(c)}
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
                        Nama Akun Instagram <span style={{ color: '#94a3b8', fontWeight: '400' }}>(opsional)</span>
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '13px' }}>
                          @
                        </span>
                        <input
                          type="text"
                          value={rcHandle}
                          onChange={(e) => setRcHandle(e.target.value)}
                          placeholder="akun_a"
                          style={{ ...inputBoxStyle, paddingLeft: '1.9rem', fontWeight: '500' }}
                        />
                      </div>
                    </div>

                    {/* Niche */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                        Niche / Kategori Industri
                      </label>
                      <select
                        value={rcNicheName}
                        onChange={(e) => setRcNicheName(e.target.value)}
                        style={{ ...inputBoxStyle, fontWeight: '500' }}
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
                          {rcFollowers.toLocaleString('en-US')}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={rcFollowersStr}
                        onChange={handleNumberChange(setRcFollowersStr)}
                        style={{ ...inputBoxStyle, fontSize: '14px', fontWeight: '700' }}
                      />
                    </div>

                    {/* Likes */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155' }}>Rata-rata Likes per Post</label>
                        <span style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>
                          {rcLikes.toLocaleString('en-US')}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={rcLikesStr}
                        onChange={handleNumberChange(setRcLikesStr)}
                        style={{ ...inputBoxStyle, fontSize: '14px', fontWeight: '700' }}
                      />
                    </div>

                    {/* Exchange Rate */}
                    <div style={{ paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                        Kurs USD ke IDR (Rp)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={rcRateStr}
                        onChange={handleNumberChange(setRcRateStr)}
                        style={inputBoxStyle}
                      />
                      <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>
                        Digunakan untuk konversi USD ⇄ IDR pada seluruh laporan.
                      </p>
                    </div>
                  </div>

                  {/* RIGHT PANEL: RATE CARD OUTPUTS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div
                      style={{
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%)',
                        borderRadius: '16px',
                        padding: '1.45rem',
                        color: '#ffffff',
                        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)'
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a5b4fc' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: '#34d399' }} />
                          Estimasi PR Value per Post (Low – High)
                        </span>
                        {cleanHandle && (
                          <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.12)', color: '#e2e8f0' }}>
                            @{cleanHandle}
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', fontWeight: '800', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                        {formatByCurrency(rcResult.low, rcRate, rcCurrency)} – {formatByCurrency(rcResult.high, rcRate, rcCurrency)}
                      </div>
                      <div style={{ fontSize: '14px', color: '#cbd5e1', marginTop: '6px', fontWeight: '500' }}>
                        {formatByCurrency(rcResult.low, rcRate, rcSecCurr)} – {formatByCurrency(rcResult.high, rcRate, rcSecCurr)}
                      </div>

                      <div
                        style={{
                          marginTop: '1.15rem',
                          paddingTop: '0.9rem',
                          borderTop: '1px solid rgba(255,255,255,0.12)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Nilai Tengah (Midpoint)</div>
                          <div style={{ fontSize: '20px', fontWeight: '700', color: '#34d399' }}>
                            {formatByCurrency(rcResult.mid, rcRate, rcCurrency)}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Konversi Midpoint</div>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>
                            {formatByCurrency(rcResult.mid, rcRate, rcSecCurr)} / post
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3 Key Metric Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem' }}>
                      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '0.95rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>ER (Likes-Only)</span>
                            <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: '700', backgroundColor: rcErStyle.bg, color: rcErStyle.color, border: `1px solid ${rcErStyle.border}` }}>
                              {rcErStyle.label}
                            </span>
                          </div>
                          <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                            {rcResult.er.toFixed(2)}%
                          </div>
                        </div>
                        <div style={{ marginTop: '10px' }}>
                          <div style={{ width: '100%', height: '7px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.min(100, (rcResult.er / 8) * 100)}%`, backgroundColor: rcErStyle.barColor, borderRadius: '9999px', transition: 'width 300ms ease' }} />
                          </div>
                        </div>
                      </div>

                      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '0.95rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>Influencer Tier</span>
                          <div style={{ fontSize: '16px', fontWeight: '700', color: '#4338ca', marginTop: '4px' }}>{rcTier.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{rcTier.range}</div>
                        </div>
                        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9', fontSize: '12px', fontWeight: '600', color: '#334155' }}>
                          {rcTier.bench}
                        </div>
                      </div>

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
                            Daya Jual {selectedNiche.power}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* What-If Slider (-50% to +300%) */}
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '0.85rem' }}>
                        <div>
                          <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                            Simulasi "What-If" Engagement Impact
                          </h4>
                          <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                            Geser persentase perubahan Likes (-50% hingga +300%) untuk melihat dampaknya terhadap PR Value.
                          </p>
                        </div>
                        <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#eef2ff', color: '#4338ca', fontSize: '12px', fontWeight: '700', border: '1px solid #e0e7ff' }}>
                          {rcSimPct >= 0 ? '+' : ''}
                          {rcSimPct}% Likes
                        </span>
                      </div>

                      <input
                        type="range"
                        min="-50"
                        max="300"
                        step="5"
                        value={rcSimPct}
                        onChange={(e) => setRcSimPct(parseInt(e.target.value, 10) || 0)}
                        style={{ width: '100%' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginTop: '4px', marginBottom: '12px' }}>
                        <span>-50%</span>
                        <span>0% (Saat Ini)</span>
                        <span>+100%</span>
                        <span>+200%</span>
                        <span>+300%</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                            <span style={{ color: '#475569' }}>
                              Saat Ini ({rcLikes.toLocaleString('en-US')} likes · ER {rcResult.er.toFixed(2)}%)
                            </span>
                            <span style={{ fontWeight: '700', color: '#1e293b' }}>
                              {formatByCurrency(rcResult.low, rcRate, rcCurrency)} – {formatByCurrency(rcResult.high, rcRate, rcCurrency)}
                            </span>
                          </div>
                          <div style={{ width: '100%', height: '9px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.max(5, (rcResult.mid / rcMaxMid) * 100)}%`, backgroundColor: '#94a3b8', borderRadius: '9999px', transition: 'width 300ms ease' }} />
                          </div>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                            <span style={{ fontWeight: '600', color: '#4338ca' }}>
                              Simulasi ({simNewLikes.toLocaleString('en-US')} likes · ER {rcSimResult.er.toFixed(2)}%)
                            </span>
                            <span style={{ fontWeight: '700', color: '#4338ca' }}>
                              {formatByCurrency(rcSimResult.low, rcRate, rcCurrency)} – {formatByCurrency(rcSimResult.high, rcRate, rcCurrency)}
                            </span>
                          </div>
                          <div style={{ width: '100%', height: '9px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.max(5, (rcSimResult.mid / rcMaxMid) * 100)}%`, backgroundColor: '#4f46e5', borderRadius: '9999px', transition: 'width 300ms ease' }} />
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: '12px',
                          padding: '0.75rem 0.95rem',
                          borderRadius: '10px',
                          backgroundColor: rcSimDiff > 0 ? '#ecfdf5' : rcSimDiff < 0 ? '#fff1f2' : '#f8fafc',
                          border: `1px solid ${rcSimDiff > 0 ? '#a7f3d0' : rcSimDiff < 0 ? '#fecdd3' : '#e2e8f0'}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '12px'
                        }}
                      >
                        <span style={{ fontWeight: '500', color: rcSimDiff > 0 ? '#065f46' : rcSimDiff < 0 ? '#9f1239' : '#475569' }}>
                          Dampak Perubahan (Midpoint):
                        </span>
                        <span style={{ fontWeight: '700', color: rcSimDiff > 0 ? '#047857' : rcSimDiff < 0 ? '#be123c' : '#475569' }}>
                          {rcSimDiff === 0
                            ? 'Tidak ada perubahan (0%)'
                            : `${rcSimDiff >= 0 ? '+' : '-'}${formatByCurrency(Math.abs(rcSimDiff), rcRate, rcCurrency)} (${rcSimDiff >= 0 ? '+' : ''}${rcSimDiffPct.toFixed(1)}%) per post`}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={copyRateCardReport}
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
              )}

              {/* MODE B: SENTIMENT-ADJUSTED EMV */}
              {tab1Mode === 'emv' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* 3 Quick Scenario Buttons */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      padding: '0.9rem 1.1rem',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem'
                    }}
                  >
                    <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                      Skenario Cepat Kondisi Percakapan:
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => applyEMVScenario('normal')}
                        style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                      >
                        Skenario Normal
                      </button>
                      <button
                        type="button"
                        onClick={() => applyEMVScenario('apresiasi')}
                        style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', backgroundColor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', cursor: 'pointer' }}
                      >
                        Kampanye Apresiasi
                      </button>
                      <button
                        type="button"
                        onClick={() => applyEMVScenario('krisis')}
                        style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', backgroundColor: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3', cursor: 'pointer' }}
                      >
                        Skenario Krisis
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
                    {/* LEFT PANEL: EMV INPUTS */}
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                          Parameter EMV (CPM / CPE Hybrid)
                        </h3>
                        <div style={{ display: 'inline-flex', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          {['IDR', 'USD'].map((c) => {
                            const isAct = emvCurrency === c;
                            return (
                              <button
                                key={c}
                                type="button"
                                onClick={() => handleSwitchEMVCurrency(c)}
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
                                {c === 'IDR' ? 'IDR (Rp)' : 'USD ($)'}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                            Total Impressions / Views
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={emvImpressionsStr}
                            onChange={handleNumberChange(setEmvImpressionsStr)}
                            style={inputBoxStyle}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                            Total Engagements
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={emvEngagementsStr}
                            onChange={handleNumberChange(setEmvEngagementsStr)}
                            style={inputBoxStyle}
                          />
                          <p style={{ fontSize: '10px', color: '#94a3b8', margin: '3px 0 0 0' }}>
                            Likes + Comments + Shares + Saves
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                            Tarif CPM ({emvCurrency === 'IDR' ? 'Rp' : '$'} / 1.000 Impr)
                          </label>
                          <input
                            type="number"
                            step="any"
                            value={emvCpm}
                            onChange={(e) => setEmvCpm(e.target.value)}
                            style={inputBoxStyle}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                            Tarif CPE ({emvCurrency === 'IDR' ? 'Rp' : '$'} / Engagement)
                          </label>
                          <input
                            type="number"
                            step="any"
                            value={emvCpe}
                            onChange={(e) => setEmvCpe(e.target.value)}
                            style={inputBoxStyle}
                          />
                        </div>
                      </div>

                      {/* Sentiment Sliders */}
                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b' }}>Komposisi Sentimen (Total 100%)</span>
                          <span style={{ fontSize: '11px', fontWeight: '600', color: '#4f46e5' }}>100%</span>
                        </div>

                        {[
                          { key: 'pos', label: 'Positif', val: sentiment.pos, color: '#047857' },
                          { key: 'net', label: 'Netral', val: sentiment.net, color: '#475569' },
                          { key: 'neg', label: 'Negatif', val: sentiment.neg, color: '#be123c' }
                        ].map((s) => (
                          <div key={s.key}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '2px' }}>
                              <span style={{ fontWeight: '500', color: s.color }}>{s.label}</span>
                              <span style={{ fontWeight: '700', color: s.color }}>{s.val}%</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={s.val}
                              onChange={(e) => adjustSentiment(s.key, e.target.value)}
                              style={{ width: '100%' }}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Weights */}
                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b' }}>Bobot Indeks Sentimen</span>
                          <button
                            type="button"
                            onClick={toggleConservative}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: '600',
                              border: `1px solid ${conservativeMode ? '#4f46e5' : '#e2e8f0'}`,
                              backgroundColor: conservativeMode ? '#4f46e5' : '#f1f5f9',
                              color: conservativeMode ? '#ffffff' : '#475569',
                              cursor: 'pointer'
                            }}
                          >
                            Mode Konservatif (Negatif = 0)
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.55rem' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#047857', marginBottom: '2px' }}>wPositif</label>
                            <input type="number" step="0.1" value={wPos} onChange={(e) => setWPos(e.target.value)} style={{ ...inputBoxStyle, padding: '0.4rem 0.5rem', fontSize: '12px' }} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '2px' }}>wNetral</label>
                            <input type="number" step="0.1" value={wNet} onChange={(e) => setWNet(e.target.value)} style={{ ...inputBoxStyle, padding: '0.4rem 0.5rem', fontSize: '12px' }} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#be123c', marginBottom: '2px' }}>wNegatif</label>
                            <input type="number" step="0.1" value={wNeg} onChange={(e) => setWNeg(e.target.value)} style={{ ...inputBoxStyle, padding: '0.4rem 0.5rem', fontSize: '12px' }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT PANEL: EMV RESULTS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {isCrisis && (
                        <div
                          style={{
                            borderRadius: '16px',
                            backgroundColor: '#fff1f2',
                            border: '2px solid #fda4af',
                            padding: '1rem',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.75rem'
                          }}
                        >
                          <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#e11d48', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <AlertTriangle size={18} />
                          </div>
                          <div>
                            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#881337', margin: 0 }}>
                              Peringatan Risiko Krisis Komunikasi!
                            </h4>
                            <p style={{ fontSize: '12px', color: '#9f1239', margin: '3px 0 0 0', lineHeight: 1.55 }}>
                              Indeks Sentimen atau EMV Terkoreksi berada pada angka <strong>≤ 0</strong>. Tingginya eksposur/interaksi saat ini didominasi sentimen negatif sehingga tidak dapat diklaim sebagai nilai tambah positif. Diperlukan mitigasi krisis segera.
                            </p>
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          background: isCrisis
                            ? 'linear-gradient(135deg, #4c0519 0%, #7f1d1d 55%, #0f172a 100%)'
                            : 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%)',
                          borderRadius: '16px',
                          padding: '1.35rem',
                          color: '#ffffff',
                          boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)'
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a5b4fc' }}>
                            EMV Terkoreksi Sentimen (Paid Media Cost Equivalent)
                          </span>
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: '700',
                              backgroundColor: isCrisis ? 'rgba(244, 63, 94, 0.28)' : 'rgba(16, 185, 129, 0.2)',
                              color: isCrisis ? '#fecdd3' : '#6ee7b7',
                              border: `1px solid ${isCrisis ? 'rgba(251, 113, 133, 0.4)' : 'rgba(52, 211, 153, 0.35)'}`
                            }}
                          >
                            Indeks Sentimen: {sentIndex >= 0 ? '+' : ''}
                            {sentIndex.toFixed(2)}
                          </span>
                        </div>

                        <div style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: '800', marginTop: '8px' }}>
                          {formatEMVMoney(emvAdj)}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.65rem', marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                          <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.7rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '11px', color: '#94a3b8' }}>EMV Mentah (Tanpa Sentimen)</div>
                            <div style={{ fontSize: '15px', fontWeight: '700', color: '#ffffff', marginTop: '2px' }}>{formatEMVMoney(emvRaw)}</div>
                          </div>
                          <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.7rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Nilai Impressions (CPM)</div>
                            <div style={{ fontSize: '15px', fontWeight: '700', color: '#a5b4fc', marginTop: '2px' }}>{formatEMVMoney(valImpr)}</div>
                          </div>
                          <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.7rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Nilai Engagements (CPE)</div>
                            <div style={{ fontSize: '15px', fontWeight: '700', color: '#c4b5fd', marginTop: '2px' }}>{formatEMVMoney(valEng)}</div>
                          </div>
                        </div>
                      </div>

                      {/* Real-Time Bar Chart */}
                      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                        <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: '0 0 0.85rem 0' }}>
                          Grafik Perbandingan Komponen EMV (Real-Time)
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {[
                            { label: 'Nilai Impressions (CPM)', val: valImpr, width: (valImpr / emvBarMax) * 100, barColor: '#0ea5e9', textColor: '#1e293b' },
                            { label: 'Nilai Engagements (CPE)', val: valEng, width: (valEng / emvBarMax) * 100, barColor: '#8b5cf6', textColor: '#1e293b' },
                            { label: 'EMV Mentah (Impressions + Engagements)', val: emvRaw, width: (emvRaw / emvBarMax) * 100, barColor: '#4f46e5', textColor: '#0f172a' },
                            {
                              label: 'EMV Terkoreksi Sentimen',
                              val: emvAdj,
                              width: (Math.abs(emvAdj) / emvBarMax) * 100,
                              barColor: isCrisis ? '#e11d48' : '#10b981',
                              textColor: isCrisis ? '#be123c' : '#047857'
                            }
                          ].map((b) => (
                            <div key={b.label}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                <span style={{ fontWeight: '600', color: b.textColor }}>{b.label}</span>
                                <span style={{ fontWeight: '700', color: b.textColor }}>{formatEMVMoney(b.val)}</span>
                              </div>
                              <div style={{ width: '100%', height: '10px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.min(100, Math.max(0, b.width))}%`, backgroundColor: b.barColor, borderRadius: '9999px', transition: 'width 300ms ease' }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* AMEC Note */}
                      <div style={{ backgroundColor: '#fffbeb', borderRadius: '14px', border: '1px solid #fde68a', padding: '0.95rem', fontSize: '12px', color: '#78350f', lineHeight: 1.55 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', marginBottom: '4px' }}>
                          <Info size={15} color="#d97706" />
                          <span>Catatan Metodologi AMEC Barcelona Principles 3.0 (Prinsip 4, 5 & 7)</span>
                        </div>
                        <p style={{ margin: 0 }}>
                          <strong>EMV adalah Paid Media Cost Equivalent</strong> (estimasi biaya iklan untuk membeli eksposur & interaksi serupa), bukan nilai reputasi absolut atau pendapatan finansial (Prinsip 5). Pengukuran wajib menggabungkan kuantitas & kualitas/sentimen (Prinsip 4), serta menggunakan asumsi tarif CPM/CPE yang terbuka, konsisten, dan valid (Prinsip 7).
                        </p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={copyEMVReport}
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
                          <span>Salin Ringkasan Laporan EMV</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: KALKULATOR REACH AKUN PER BULAN                            */}
          {/* ================================================================= */}
          {activeTab === 'tab2' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '0.9rem 1.1rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                  Preset Skenario Bulanan:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {[
                    { key: 'A', label: 'Studi Kasus A (Berkembang)' },
                    { key: 'B', label: 'Studi Kasus B (Aktif Reels)' },
                    { key: 'C', label: 'Studi Kasus C (Skala Besar)' }
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => applyReachPreset(p.key)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '600',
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
                {/* LEFT PANEL */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', gap: '8px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Parameter Aktivitas Bulanan</h3>
                    <button
                      type="button"
                      onClick={syncFollowersToTab2}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: '#eef2ff',
                        color: '#4338ca',
                        border: '1px solid #c7d2fe',
                        cursor: 'pointer'
                      }}
                    >
                      Sinkronkan Followers Tab 1
                    </button>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>
                      Jumlah Followers Akun
                    </label>
                    <input type="text" inputMode="numeric" value={rFollowersStr} onChange={handleNumberChange(setRFollowersStr)} style={inputBoxStyle} />
                  </div>

                  <div style={{ padding: '0.85rem', borderRadius: '12px', backgroundColor: '#eef2ff', border: '1px solid #e0e7ff', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#312e81' }}>1. Feed / Carousel</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Jumlah Post / Bulan</label>
                        <input type="number" min={0} value={rFeedCnt} onChange={(e) => setRFeedCnt(e.target.value)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Avg. Reach / Post</label>
                        <input type="text" inputMode="numeric" value={rFeedAvgStr} onChange={handleNumberChange(setRFeedAvgStr)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '0.85rem', borderRadius: '12px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#065f46' }}>2. Reels</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Jumlah Reels / Bulan</label>
                        <input type="number" min={0} value={rReelsCnt} onChange={(e) => setRReelsCnt(e.target.value)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Avg. Reach / Reels</label>
                        <input type="text" inputMode="numeric" value={rReelsAvgStr} onChange={handleNumberChange(setRReelsAvgStr)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '0.85rem', borderRadius: '12px', backgroundColor: '#fffbeb', border: '1px solid #fef3c7', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#78350f' }}>3. Stories</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Jumlah Stories / Bulan</label>
                        <input type="number" min={0} value={rStoriesCnt} onChange={(e) => setRStoriesCnt(e.target.value)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#475569', marginBottom: '2px' }}>Avg. Reach / Story</label>
                        <input type="text" inputMode="numeric" value={rStoriesAvgStr} onChange={handleNumberChange(setRStoriesAvgStr)} style={{ ...inputBoxStyle, backgroundColor: '#ffffff' }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b' }}>Faktor Frekuensi / Overlap</label>
                      <span style={{ padding: '2px 8px', borderRadius: '6px', backgroundColor: '#eef2ff', color: '#4338ca', fontSize: '12px', fontWeight: '700' }}>
                        {overlapNum.toFixed(1)}x
                      </span>
                    </div>
                    <input type="range" min="1.5" max="8.0" step="0.1" value={rOverlap} onChange={(e) => setROverlap(parseFloat(e.target.value))} style={{ width: '100%' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '3px' }}>
                      <span>1.5x (Banyak Non-Followers)</span>
                      <span>8.0x (Overlap Tinggi)</span>
                    </div>
                    <p style={{ fontSize: '11px', color: '#64748b', margin: '6px 0 0 0' }}>
                      Mendeduplikasi audiens yang melihat lebih dari satu konten dalam sebulan, dengan proteksi <em>mathematical floor</em>.
                    </p>
                  </div>
                </div>

                {/* RIGHT PANEL */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%)',
                      borderRadius: '16px',
                      padding: '1.4rem',
                      color: '#ffffff'
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a5b4fc' }}>
                      Estimasi Unique Monthly Reach
                    </div>
                    <div style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.65rem)', fontWeight: '800', marginTop: '6px' }}>
                      {uniqueReach.toLocaleString('en-US')}
                    </div>
                    <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px' }}>
                      Estimasi akun unik yang dijangkau dalam 30 hari
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1.15rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                      <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Gross Monthly Reach (Total Exposures)</div>
                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff', marginTop: '2px' }}>{grossTotal.toLocaleString('en-US')}</div>
                      </div>
                      <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Reach Rate terhadap Followers</div>
                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#34d399', marginTop: '2px' }}>{reachRate.toFixed(1)}%</div>
                      </div>
                    </div>
                  </div>

                  {/* Stacked Horizontal Bar */}
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                      Proporsi Kontribusi Gross Reach per Format
                    </h4>
                    <div style={{ width: '100%', height: '18px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden', display: 'flex' }}>
                      <div style={{ height: '100%', width: `${pFeed}%`, backgroundColor: '#4f46e5', transition: 'width 300ms ease' }} />
                      <div style={{ height: '100%', width: `${pReels}%`, backgroundColor: '#10b981', transition: 'width 300ms ease' }} />
                      <div style={{ height: '100%', width: `${pStories}%`, backgroundColor: '#fbbf24', transition: 'width 300ms ease' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', fontSize: '12px' }}>
                      <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600', color: '#4338ca' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: '#4f46e5' }} />
                          Feed
                        </div>
                        <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
                          {grossFeed.toLocaleString('en-US')} ({pFeed.toFixed(1)}%)
                        </div>
                      </div>
                      <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600', color: '#047857' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: '#10b981' }} />
                          Reels
                        </div>
                        <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
                          {grossReels.toLocaleString('en-US')} ({pReels.toFixed(1)}%)
                        </div>
                      </div>
                      <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600', color: '#b45309' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: '#fbbf24' }} />
                          Stories
                        </div>
                        <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
                          {grossStories.toLocaleString('en-US')} ({pStories.toFixed(1)}%)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Insight */}
                  <div style={{ backgroundColor: '#eef2ff', borderRadius: '14px', border: '1px solid #c7d2fe', padding: '1rem' }}>
                    <h4 style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#312e81', margin: '0 0 4px 0' }}>
                      Insight Strategi Otomatis
                    </h4>
                    <p style={{ fontSize: '13px', color: '#1e1b4b', margin: 0, lineHeight: 1.55 }}>{reachInsight}</p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={copyReachReport}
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
                      <span>Salin Laporan Reach</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: KALKULATOR ENGAGEMENT RATE (ER)                            */}
          {/* ================================================================= */}
          {activeTab === 'tab3' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '0.9rem 1.1rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                  Preset Karakteristik Konten:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {[
                    { key: 'A', label: 'Studi Kasus A (Edukasi / Save Tinggi)' },
                    { key: 'B', label: 'Studi Kasus B (Diskusi / Komentar Tinggi)' },
                    { key: 'C', label: 'Studi Kasus C (Viral / Share Tinggi)' }
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => applyERPreset(p.key)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '600',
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
                {/* LEFT PANEL */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', gap: '8px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Parameter Interaksi</h3>
                    <button
                      type="button"
                      onClick={syncFollowersToTab3}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: '#eef2ff',
                        color: '#4338ca',
                        border: '1px solid #c7d2fe',
                        cursor: 'pointer'
                      }}
                    >
                      Sinkronkan Followers Tab 1
                    </button>
                  </div>

                  {/* Mode Input Toggle */}
                  <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    {[
                      { id: 'avg', label: 'Rata-rata per Post' },
                      { id: 'total', label: 'Total N Post' }
                    ].map((m) => {
                      const isAct = erInputMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setErInputMode(m.id)}
                          style={{
                            flex: 1,
                            padding: '6px 10px',
                            borderRadius: '7px',
                            fontSize: '12px',
                            fontWeight: isAct ? '700' : '500',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: isAct ? '#ffffff' : 'transparent',
                            color: isAct ? '#4338ca' : '#475569',
                            boxShadow: isAct ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                          }}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>

                  {erInputMode === 'total' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#4338ca', marginBottom: '3px' }}>
                        Jumlah Post (N)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={erPostN}
                        onChange={(e) => setErPostN(e.target.value)}
                        style={{ ...inputBoxStyle, backgroundColor: '#eef2ff', borderColor: '#c7d2fe' }}
                      />
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>Followers</label>
                      <input type="text" inputMode="numeric" value={erFollowersStr} onChange={handleNumberChange(setErFollowersStr)} style={inputBoxStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>{erPrefix} Reach</label>
                      <input type="text" inputMode="numeric" value={erReachStr} onChange={handleNumberChange(setErReachStr)} style={inputBoxStyle} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid #f1f5f9' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>{erPrefix} Likes</label>
                      <input type="text" inputMode="numeric" value={erLikesStr} onChange={handleNumberChange(setErLikesStr)} style={inputBoxStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>{erPrefix} Comments</label>
                      <input type="text" inputMode="numeric" value={erCommentsStr} onChange={handleNumberChange(setErCommentsStr)} style={inputBoxStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>{erPrefix} Shares</label>
                      <input type="text" inputMode="numeric" value={erSharesStr} onChange={handleNumberChange(setErSharesStr)} style={inputBoxStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>{erPrefix} Saves</label>
                      <input type="text" inputMode="numeric" value={erSavesStr} onChange={handleNumberChange(setErSavesStr)} style={inputBoxStyle} />
                    </div>
                  </div>
                </div>

                {/* RIGHT PANEL: 4 PERSPECTIVES */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>1. ERF (by Followers)</span>
                        <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: '700', backgroundColor: erfStyle.bg, color: erfStyle.color }}>
                          {erfStyle.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', marginTop: '6px' }}>{erf.toFixed(2)}%</div>
                      <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Standar benchmarking kompetitor</p>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #4f46e5, #6d28d9)', borderRadius: '16px', padding: '1.1rem', color: '#ffffff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#e0e7ff' }}>2. ERR (by Reach)</span>
                        <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
                          {errLabel}
                        </span>
                      </div>
                      <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px' }}>{err.toFixed(2)}%</div>
                      <p style={{ fontSize: '11px', color: '#c7d2fe', margin: '4px 0 0 0' }}>Standar emas kualitas konten organik</p>
                    </div>

                    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.1rem' }}>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>3. ER Likes-Only</span>
                      <div style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginTop: '6px' }}>{erLikesOnly.toFixed(2)}%</div>
                      <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Hanya menghitung Likes / Followers</p>
                    </div>

                    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>4. Weighted ER</span>
                        <span style={{ padding: '2px 6px', borderRadius: '6px', fontSize: '10px', fontWeight: '600', backgroundColor: '#f1f5f9', color: '#475569' }}>
                          Pembobotan Kustom
                        </span>
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: '800', color: '#4338ca', marginTop: '6px' }}>{weightedER.toFixed(2)}%</div>
                      <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Bobot 1 : 3 : 4 : 5 (Like:Comm:Share:Save)</p>
                    </div>
                  </div>

                  {/* Interaction Composition */}
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                      Komposisi Interaksi & Rasio Kedalaman
                    </h4>

                    <div style={{ width: '100%', height: '14px', borderRadius: '9999px', backgroundColor: '#f1f5f9', overflow: 'hidden', display: 'flex' }}>
                      <div style={{ height: '100%', width: `${pL}%`, backgroundColor: '#6366f1', transition: 'width 300ms ease' }} />
                      <div style={{ height: '100%', width: `${pC}%`, backgroundColor: '#10b981', transition: 'width 300ms ease' }} />
                      <div style={{ height: '100%', width: `${pSh}%`, backgroundColor: '#0ea5e9', transition: 'width 300ms ease' }} />
                      <div style={{ height: '100%', width: `${pSv}%`, backgroundColor: '#f59e0b', transition: 'width 300ms ease' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.5rem', fontSize: '12px' }}>
                      <div style={{ padding: '0.55rem 0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc' }}>
                        <span style={{ color: '#4f46e5', fontWeight: '700' }}>Likes:</span> {pL.toFixed(1)}%
                      </div>
                      <div style={{ padding: '0.55rem 0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc' }}>
                        <span style={{ color: '#059669', fontWeight: '700' }}>Comm:</span> {pC.toFixed(1)}%
                      </div>
                      <div style={{ padding: '0.55rem 0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc' }}>
                        <span style={{ color: '#0284c7', fontWeight: '700' }}>Shares:</span> {pSh.toFixed(1)}%
                      </div>
                      <div style={{ padding: '0.55rem 0.7rem', borderRadius: '10px', backgroundColor: '#f8fafc' }}>
                        <span style={{ color: '#d97706', fontWeight: '700' }}>Saves:</span> {pSv.toFixed(1)}%
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem', borderRadius: '10px', backgroundColor: '#fffbeb', border: '1px solid #fef3c7' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#78350f' }}>Save-to-Like Ratio</span>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#b45309' }}>{saveRatio.toFixed(1)}%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem', borderRadius: '10px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#064e3b' }}>Comment-to-Like Ratio</span>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#047857' }}>{commRatio.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={copyERReport}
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
                      <span>Salin Laporan ER</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: TEORI PENDUKUNG & DASAR MATEMATIS                          */}
          {/* ================================================================= */}
          {activeTab === 'tab4' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* 4 Formula Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#eef2ff', color: '#4338ca', fontSize: '11px', fontWeight: '700' }}>
                    Tab 1 — Mode A (Influencer Rate Card)
                  </span>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '8px 0 6px 0' }}>Model Power-Law Terkalibrasi</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '12px', color: '#475569', lineHeight: 1.65 }}>
                    <li><strong>ER Likes-Only:</strong> <code>(Avg Likes / Followers) × 100%</code></li>
                    <li><strong>Midpoint USD:</strong> <code>0.088 × Followers^0.76 × (max(ER, 0.2)/2.5)^0.155 × NicheMult</code></li>
                    <li><strong>Rentang Estimasi (±20%):</strong> <code>Low = Mid × 0.80</code> &amp; <code>High = Mid × 1.20</code></li>
                  </ul>
                </div>

                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#ecfdf5', color: '#047857', fontSize: '11px', fontWeight: '700' }}>
                    Tab 1 — Mode B (Sentiment-Adjusted EMV)
                  </span>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '8px 0 6px 0' }}>CPM/CPE Hybrid & AMEC Barcelona Principles 3.0</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '12px', color: '#475569', lineHeight: 1.65 }}>
                    <li><strong>EMV Mentah:</strong> <code>((Impressions / 1.000) × CPM) + (Engagements × CPE)</code></li>
                    <li><strong>Indeks Sentimen:</strong> <code>(Pos% × wPos) + (Net% × wNet) + (Neg% × wNeg)</code></li>
                    <li><strong>EMV Terkoreksi:</strong> <code>EMV Mentah × Indeks Sentimen</code> (Prinsip AMEC 4, 5, &amp; 7).</li>
                  </ul>
                </div>

                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#e0f2fe', color: '#0369a1', fontSize: '11px', fontWeight: '700' }}>
                    Tab 2 — Reach Bulanan
                  </span>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '8px 0 6px 0' }}>Deduplikasi Frekuensi & Mathematical Floor</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '12px', color: '#475569', lineHeight: 1.65 }}>
                    <li><strong>Gross Monthly Reach:</strong> <code>Σ (Jumlah Konten × Avg Reach per Format)</code></li>
                    <li><strong>Unique Monthly Reach:</strong> <code>max(Gross Reach / Overlap, Max Single Avg Reach)</code></li>
                    <li><strong>Reach Rate:</strong> <code>(Unique Monthly Reach / Followers) × 100%</code></li>
                  </ul>
                </div>

                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.15rem' }}>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#fef3c7', color: '#b45309', fontSize: '11px', fontWeight: '700' }}>
                    Tab 3 — Engagement Rate (ER)
                  </span>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '8px 0 6px 0' }}>4 Perspektif ER & Rasio Kedalaman</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '12px', color: '#475569', lineHeight: 1.65 }}>
                    <li><strong>ERF:</strong> <code>(Total Engagements / Followers) × 100%</code></li>
                    <li><strong>ERR:</strong> <code>(Total Engagements / Reach) × 100%</code></li>
                    <li><strong>Weighted ER (1:3:4:5):</strong> <code>((1L + 3C + 4Sh + 5Sv) / Followers) × 100%</code></li>
                    <li><strong>Rasio:</strong> <code>Save/Like</code> &amp; <code>Comment/Like</code></li>
                  </ul>
                </div>
              </div>

              {/* 5 Tier Table */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '1.1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Referensi 5 Tier Influencer Instagram</h3>
                    <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                      Baris tersorot otomatis mengikuti jumlah Followers pada Tab 1.
                    </p>
                  </div>
                  <span style={{ padding: '4px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: '700', backgroundColor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }}>
                    Tier Aktif Tab 1: {rcTier.name}
                  </span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Influencer Tier</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Rentang Followers</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Estimasi Tarif / Sponsored Post</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Karakteristik</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TIER_ROWS.map((row) => {
                        const isMatch = rcTier.id === row.id;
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

              {/* Validasi 4 Benchmark Studi Kasus */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '1.1rem', borderBottom: '1px solid #f1f5f9' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>
                    Validasi 4 Benchmark Studi Kasus (Akun A – Akun D)
                  </h3>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                    Perbandingan hasil kalibrasi model Power-Law terhadap angka referensi studi.
                  </p>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Label Akun</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Niche</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Followers</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Avg Likes</th>
                        <th style={{ padding: '0.75rem 1rem' }}>ER (%)</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Referensi Studi</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Estimasi Model</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BENCHMARK_VALIDATION_ROWS.map((row) => (
                        <tr key={row.label} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '600', color: '#0f172a' }}>{row.label}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.niche}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.followers}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.likes}</td>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '500' }}>{row.er}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.refRange}</td>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '700', color: '#4338ca' }}>{row.modelRange}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ padding: '0.95rem 1.1rem', backgroundColor: '#eef2ff', borderTop: '1px solid #e0e7ff', fontSize: '12px', color: '#1e1b4b', lineHeight: 1.55 }}>
                  <strong>Catatan Analisis Non-Linear:</strong> Meskipun <strong>Akun D</strong> (4,9M followers) memiliki audiens lebih dari 5× lipat dibanding <strong>Akun C</strong> (870K followers), estimasi valuasinya tidak otomatis meningkat 5× lipat karena <em>Engagement Rate</em> Akun D lebih rendah (2.18% vs 4.60%) serta adanya efek <em>diminishing returns</em> pada skala Mega Influencer.
                </div>
              </div>

              {/* Benchmark Industri: Reach Rate & ER */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '1.1rem', borderBottom: '1px solid #f1f5f9' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>
                    Benchmark Industri: Reach Rate & Engagement Rate
                  </h3>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                    Acuan kategorisasi performa organik pada Tab 2 dan Tab 3.
                  </p>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Kategori Performa</th>
                        <th style={{ padding: '0.75rem 1rem' }}>ERF (by Followers)</th>
                        <th style={{ padding: '0.75rem 1rem' }}>ERR (by Reach)</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Monthly Reach Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {INDUSTRY_BENCHMARK_ROWS.map((row) => (
                        <tr key={row.label} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <span style={{ padding: '3px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '600', backgroundColor: row.bg, color: row.color }}>
                              {row.label}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.erf}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.err}</td>
                          <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{row.reachRate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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

      <style>{`
        .pr-calc-modal input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          cursor: pointer;
        }
        .pr-calc-modal input[type="range"]::-webkit-slider-runnable-track {
          height: 6px;
          border-radius: 9999px;
          background: #e2e8f0;
        }
        .pr-calc-modal input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #4f46e5;
          border: 2px solid #ffffff;
          box-shadow: 0 1px 4px rgba(79, 70, 229, 0.45);
          margin-top: -6px;
          transition: transform 0.15s ease;
        }
        .pr-calc-modal input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }
        .pr-calc-modal input[type="range"]::-moz-range-track {
          height: 6px;
          border-radius: 9999px;
          background: #e2e8f0;
        }
        .pr-calc-modal input[type="range"]::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #4f46e5;
          border: 2px solid #ffffff;
          box-shadow: 0 1px 4px rgba(79, 70, 229, 0.45);
        }
      `}</style>
    </div>
  );
}
