/* DaLines Studio — 100% Client-Side Riot Data Export Parser & 1080x1920 Story Card Generator */
(function (global) {
  'use strict';

  const THEMES = {
    'chibi-pink': {
      name: 'Chibi Pink × Red',
      bg1: '#0b0e1a', bg2: '#1a1029', glow1: 'rgba(244, 122, 199, 0.36)', glow2: 'rgba(255, 70, 85, 0.30)',
      accent: '#f47ac7', accent2: '#ff4655', border: 'rgba(244, 122, 199, 0.42)', cardBg: 'rgba(13, 18, 34, 0.84)'
    },
    'valorant-crimson': {
      name: 'Valorant Crimson',
      bg1: '#0c0910', bg2: '#1d0d14', glow1: 'rgba(255, 70, 85, 0.40)', glow2: 'rgba(251, 191, 36, 0.22)',
      accent: '#ff4655', accent2: '#fbbf24', border: 'rgba(255, 70, 85, 0.45)', cardBg: 'rgba(18, 13, 22, 0.86)'
    },
    'cyber-emerald': {
      name: 'Cyber Emerald',
      bg1: '#060a0e', bg2: '#071b18', glow1: 'rgba(16, 185, 129, 0.38)', glow2: 'rgba(56, 189, 248, 0.28)',
      accent: '#10b981', accent2: '#38bdf8', border: 'rgba(16, 185, 129, 0.44)', cardBg: 'rgba(10, 18, 26, 0.86)'
    },
    'sova-ice': {
      name: 'Sova Ice Blue',
      bg1: '#070b16', bg2: '#0c1b33', glow1: 'rgba(56, 189, 248, 0.40)', glow2: 'rgba(129, 140, 248, 0.30)',
      accent: '#38bdf8', accent2: '#818cf8', border: 'rgba(56, 189, 248, 0.44)', cardBg: 'rgba(11, 19, 36, 0.86)'
    }
  };

  function parseCsv(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && clean[i + 1] === '\n') i++;
        row.push(field.trim());
        if (row.some(cell => cell !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field !== '' || row.length > 0) {
      row.push(field.trim());
      if (row.some(cell => cell !== '')) rows.push(row);
    }
    if (rows.length < 2) return [];
    const headers = rows[0].map(h => h.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
    return rows.slice(1).map(cols => {
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = cols[c] ?? '';
      }
      return obj;
    });
  }

  function pickField(obj, candidates) {
    for (const key of candidates) {
      if (obj[key] !== undefined && obj[key] !== '') return obj[key];
    }
    const keys = Object.keys(obj);
    for (const cand of candidates) {
      const found = keys.find(k => k.includes(cand) && obj[k] !== '');
      if (found) return obj[found];
    }
    return '';
  }

  function parseNumber(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    const cleaned = String(val || '').replace(/[^0-9.-]/g, '');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  function toBkkDate(raw) {
    if (!raw) return null;
    const num = Number(raw);
    let d;
    if (Number.isFinite(num) && num > 1e9) {
      d = new Date(num > 1e12 ? num : num * 1000);
    } else {
      d = new Date(String(raw).replace(' UTC', 'Z'));
    }
    if (Number.isNaN(d.getTime())) return null;
    return new Date(d.getTime() + 7 * 3600 * 1000);
  }

  function formatBkkDate(bkk) {
    if (!bkk) return '-';
    const p = n => String(n).padStart(2, '0');
    return `${bkk.getUTCFullYear()}-${p(bkk.getUTCMonth() + 1)}-${p(bkk.getUTCDate())} ${p(bkk.getUTCHours())}:${p(bkk.getUTCMinutes())}:${p(bkk.getUTCSeconds())}`;
  }

  function normalizeModeLabel(raw) {
    const s = String(raw || '').trim();
    const low = s.toLowerCase();
    if (!low) return { key: 'Unknown', label: 'Unknown' };
    if (low.includes('comp') || low === 'ranked') return { key: 'Ranked', label: 'Competitive (Ranked)' };
    if (low.includes('unrated')) return { key: 'Unrated', label: 'Unrated' };
    if (low.includes('hurm') || low.includes('team')) return { key: 'Hurm', label: 'Team Deathmatch' };
    if (low.includes('deathmatch')) return { key: 'Deathmatch', label: 'Deathmatch' };
    if (low.includes('swift')) return { key: 'Swiftplay', label: 'Swiftplay' };
    if (low.includes('spike')) return { key: 'Spike Rush', label: 'Spike Rush' };
    if (low.includes('premier')) return { key: 'Premier', label: 'Premier' };
    if (low.includes('custom')) return { key: 'Custom Game', label: 'Custom Game' };
    if (low.includes('range')) return { key: 'ShootingRange', label: 'ShootingRange' };
    return { key: s, label: s };
  }

  function buildEmptyRecap(riotId) {
    return {
      riot_id: riotId || '',
      currency_symbol: '฿',
      kpi: {
        total_thb: 0, val_thb: 0, lol_thb: 0, val_vp: 0,
        val_matches: 0, val_hours: 0, val_days: 0,
        ranked_total: 0, ranked_win: 0, ranked_loss: 0, ranked_wr: 0,
        unrated_total: 0, unrated_wr: 0,
        reports_received: 0, reports_made: 0,
        penalties_total: 0, penalties_overturned: 0, penalties_lapsed: 0
      },
      yearly: [],
      modes: [],
      by_hour_bkk: new Array(24).fill(0),
      by_dow_bkk: new Array(7).fill(0),
      recent_matches: [],
      purchases: [],
      spent_totals: {},
      lol_tx_count: 0,
      reports: { reports_received: {}, reports_made: {} },
      penalties: [],
      _meta: { filesParsed: [], isCustom: true }
    };
  }

  async function extractEntries(fileList) {
    const entries = [];
    for (const file of Array.from(fileList || [])) {
      const name = (file.name || '').toLowerCase();
      if (name.endsWith('.zip')) {
        if (typeof global.JSZip === 'undefined') {
          throw new Error('กำลังโหลดตัวแตกไฟล์ ZIP ไม่สำเร็จ กรุณารีเฟรชหน้าแล้วลองอีกครั้ง');
        }
        const zip = await global.JSZip.loadAsync(file);
        const zipKeys = Object.keys(zip.files);
        for (const key of zipKeys) {
          const zf = zip.files[key];
          if (zf.dir) continue;
          const lower = key.toLowerCase();
          if (lower.endsWith('.csv') || lower.endsWith('.json')) {
            const text = await zf.async('string');
            entries.push({ name: key, text });
          }
        }
      } else if (name.endsWith('.csv') || name.endsWith('.json')) {
        const text = await file.text();
        entries.push({ name: file.name, text });
      }
    }
    return entries;
  }

  async function parseRiotFiles(fileList) {
    const entries = await extractEntries(fileList);
    if (!entries.length) {
      throw new Error('ไม่พบไฟล์ .zip, .csv หรือ .json ที่รองรับในสิ่งที่คุณเลือก');
    }

    const recap = buildEmptyRecap('');
    const yearlyMap = new Map();
    const modeMap = new Map();
    const ensureYear = (yr) => {
      if (!yearlyMap.has(yr)) {
        yearlyMap.set(yr, { year: String(yr), matches: 0, hours: 0, ranked_total: 0, ranked_win: 0, ranked_loss: 0, ranked_wr: 0, thb: 0, vp: 0, pay_count: 0 });
      }
      return yearlyMap.get(yr);
    };
    const ensureMode = (key, label) => {
      if (!modeMap.has(key)) {
        modeMap.set(key, { key, label, total: 0, win: 0, loss: 0, wr: 0, hours: 0 });
      }
      return modeMap.get(key);
    };

    let unratedWin = 0;
    let detectedCurrency = '฿';

    for (const entry of entries) {
      const lname = entry.name.toLowerCase();
      if (lname.endsWith('.json')) {
        try {
          const parsed = JSON.parse(entry.text);
          const flat = Array.isArray(parsed) ? parsed[0] : parsed;
          if (flat && typeof flat === 'object') {
            const gn = flat.game_name || flat.gameName || flat.riot_name || flat.username || '';
            const tl = flat.tag_line || flat.tagLine || '';
            if (gn && tl && !recap.riot_id) {
              recap.riot_id = `${gn}#${tl}`;
              recap._meta.filesParsed.push(`${entry.name} (Account)`);
            } else if (flat.riot_id && !recap.riot_id) {
              recap.riot_id = String(flat.riot_id);
              recap._meta.filesParsed.push(`${entry.name} (Account)`);
            }
          }
        } catch { /* Ignore non-matching JSON */ }
        continue;
      }

      const rows = parseCsv(entry.text);
      if (!rows.length) continue;
      const keys = Object.keys(rows[0]).join(',');

      // 1. Match History
      const isMatch = lname.includes('match') || (keys.includes('queue') && (keys.includes('outcome') || keys.includes('result') || keys.includes('duration') || keys.includes('length')));
      if (isMatch) {
        recap._meta.filesParsed.push(`${entry.name} (${rows.length} matches)`);
        for (const r of rows) {
          const bkk = toBkkDate(pickField(r, ['game_start_time', 'start_time', 'match_start', 'created_at', 'date', 'time']));
          const rawMode = pickField(r, ['queue', 'game_mode', 'match_type', 'mode', 'type']);
          const { key, label } = normalizeModeLabel(rawMode);
          const outcomeRaw = String(pickField(r, ['outcome', 'result', 'won', 'win'])).toLowerCase();
          const isWin = outcomeRaw === 'win' || outcomeRaw === 'victory' || outcomeRaw === 'true' || outcomeRaw === '1';

          let durRaw = parseNumber(pickField(r, ['match_length', 'game_length', 'duration_seconds', 'duration', 'playtime', 'minutes', 'mins']));
          let mins = 28;
          if (durRaw > 0) {
            if (durRaw > 100000) mins = durRaw / 60000;       // ms
            else if (durRaw > 180) mins = durRaw / 60;         // seconds
            else mins = durRaw;                                // minutes
          }
          const hrs = mins / 60;

          recap.kpi.val_matches++;
          recap.kpi.val_hours += hrs;

          const m = ensureMode(key, label);
          m.total++;
          m.hours += hrs;
          if (isWin) m.win++; else m.loss++;

          if (key === 'Ranked') {
            recap.kpi.ranked_total++;
            if (isWin) recap.kpi.ranked_win++; else recap.kpi.ranked_loss++;
          } else if (key === 'Unrated') {
            recap.kpi.unrated_total++;
            if (isWin) unratedWin++;
          }

          if (bkk) {
            const yr = ensureYear(bkk.getUTCFullYear());
            yr.matches++;
            yr.hours += hrs;
            if (key === 'Ranked') {
              yr.ranked_total++;
              if (isWin) yr.ranked_win++; else yr.ranked_loss++;
            }
            recap.by_hour_bkk[bkk.getUTCHours()]++;
            const dow = (bkk.getUTCDay() + 6) % 7; // Mon=0..Sun=6
            recap.by_dow_bkk[dow]++;
          }
        }
        continue;
      }

      // 2. Payments / Real-Money Transactions
      const isTx = lname.includes('transaction') || lname.includes('payment') || (keys.includes('amount') && keys.includes('currency') && (keys.includes('payment') || keys.includes('product') || keys.includes('vp')));
      if (isTx && !lname.includes('purchase')) {
        recap._meta.filesParsed.push(`${entry.name} (${rows.length} tx)`);
        for (const r of rows) {
          const amt = parseNumber(pickField(r, ['amount', 'price', 'total', 'cost']));
          const vp = parseNumber(pickField(r, ['vp', 'points', 'virtual_currency', 'quantity']));
          const curr = String(pickField(r, ['currency', 'currency_code'])).toUpperCase();
          if (curr === 'USD') detectedCurrency = '$';
          else if (curr === 'EUR') detectedCurrency = '€';
          else if (curr === 'THB') detectedCurrency = '฿';

          const prod = String(pickField(r, ['product', 'game', 'title', 'item'])).toLowerCase();
          const bkk = toBkkDate(pickField(r, ['date', 'created_at', 'timestamp', 'time']));
          if (amt > 0) {
            recap.kpi.total_thb += amt;
            if (prod.includes('league') || prod.includes('lol')) {
              recap.kpi.lol_thb += amt;
              recap.lol_tx_count++;
            } else {
              recap.kpi.val_thb += amt;
            }
          }
          if (vp > 0) recap.kpi.val_vp += vp;
          if (bkk) {
            const yr = ensureYear(bkk.getUTCFullYear());
            yr.thb += amt;
            yr.vp += vp;
            yr.pay_count++;
          }
        }
        continue;
      }

      // 3. In-Game Purchases / Skins
      const isPurch = lname.includes('purchase') || lname.includes('store') || lname.includes('entitlement') || (keys.includes('item') && keys.includes('currency'));
      if (isPurch) {
        recap._meta.filesParsed.push(`${entry.name} (${rows.length} items)`);
        for (const r of rows) {
          const item = pickField(r, ['item_name', 'item', 'offer_name', 'name', 'content_name']) || 'Unknown Item';
          const source = pickField(r, ['source', 'category', 'store', 'type']) || 'Store';
          const amount = parseNumber(pickField(r, ['amount', 'cost', 'price']));
          const currency = pickField(r, ['currency', 'currency_name']) || 'VALORANT Points';
          const bkk = toBkkDate(pickField(r, ['date', 'created_at', 'purchase_date', 'time']));
          recap.purchases.push({
            time_bkk: formatBkkDate(bkk),
            item, source, type: 'Purchase', amount, currency
          });
          recap.spent_totals[currency] = (recap.spent_totals[currency] || 0) + amount;
        }
        continue;
      }

      // 4. Reports
      const isReport = lname.includes('report') || (keys.includes('category') && keys.includes('report'));
      if (isReport) {
        recap._meta.filesParsed.push(`${entry.name} (${rows.length} reports)`);
        for (const r of rows) {
          const cat = String(pickField(r, ['category', 'reason', 'offense', 'type']) || 'OTHER').toUpperCase();
          const dir = String(pickField(r, ['direction', 'role', 'reporter_type']) || '').toLowerCase();
          const isMade = lname.includes('made') || lname.includes('sent') || dir.includes('made') || dir.includes('sent') || dir.includes('reporter');
          if (isMade) {
            recap.kpi.reports_made++;
            recap.reports.reports_made[cat] = (recap.reports.reports_made[cat] || 0) + 1;
          } else {
            recap.kpi.reports_received++;
            recap.reports.reports_received[cat] = (recap.reports.reports_received[cat] || 0) + 1;
          }
        }
        continue;
      }

      // 5. Penalties
      const isPenalty = lname.includes('penalt') || lname.includes('restrict') || lname.includes('ban');
      if (isPenalty) {
        recap._meta.filesParsed.push(`${entry.name} (${rows.length} penalties)`);
        for (const r of rows) {
          const type = pickField(r, ['type', 'penalty_type', 'restriction']) || 'Restriction';
          const reason = pickField(r, ['reason', 'category', 'cause']) || '-';
          const status = String(pickField(r, ['status', 'state']) || 'APPLIED').toUpperCase();
          const bkk = toBkkDate(pickField(r, ['date', 'created_at', 'time']));
          recap.kpi.penalties_total++;
          if (status.includes('OVERTURN') || status.includes('CANCEL')) recap.kpi.penalties_overturned++;
          else recap.kpi.penalties_lapsed++;
          recap.penalties.push({ time_bkk: formatBkkDate(bkk), type, reason, status });
        }
      }
    }

    // Finalize computed fields
    recap.currency_symbol = detectedCurrency;
    recap.kpi.val_hours = Number(recap.kpi.val_hours.toFixed(1));
    recap.kpi.val_days = Number((recap.kpi.val_hours / 24).toFixed(1));
    recap.kpi.ranked_wr = recap.kpi.ranked_total ? Number(((recap.kpi.ranked_win / recap.kpi.ranked_total) * 100).toFixed(1)) : 0;
    recap.kpi.unrated_wr = recap.kpi.unrated_total ? Number(((unratedWin / recap.kpi.unrated_total) * 100).toFixed(1)) : 0;

    recap.yearly = Array.from(yearlyMap.values())
      .sort((a, b) => a.year.localeCompare(b.year))
      .map(y => ({
        ...y,
        hours: Number(y.hours.toFixed(1)),
        ranked_wr: y.ranked_total ? Number(((y.ranked_win / y.ranked_total) * 100).toFixed(1)) : 0
      }));

    recap.modes = Array.from(modeMap.values())
      .sort((a, b) => b.total - a.total)
      .map(m => ({
        ...m,
        hours: Number(m.hours.toFixed(1)),
        wr: m.total ? Number(((m.win / m.total) * 100).toFixed(1)) : 0
      }));

    if (!recap.riot_id) recap.riot_id = 'MyAccount#VAL';
    if (!recap._meta.filesParsed.length) {
      throw new Error('อ่านไฟล์ได้แต่ไม่พบคอลัมน์ข้อมูล Riot Games (ลองใช้ไฟล์ .zip ที่ได้จาก privacy.riotgames.com หรือโหมด Quick Card)');
    }
    return recap;
  }

  function buildQuickCardData(input) {
    const hours = Math.max(0, parseNumber(input.hours));
    const matches = Math.max(0, Math.round(parseNumber(input.matches)));
    const wr = Math.min(100, Math.max(0, parseNumber(input.rankedWr)));
    const spend = Math.max(0, parseNumber(input.spend));
    const cheating = Math.max(0, Math.round(parseNumber(input.cheatingReports)));
    const rankedTotal = Math.round(matches * 0.6);
    const rankedWin = Math.round(rankedTotal * (wr / 100));
    const recap = buildEmptyRecap(input.riotId || 'Player#TH');
    recap.kpi.val_hours = Number(hours.toFixed(1));
    recap.kpi.val_days = Number((hours / 24).toFixed(1));
    recap.kpi.val_matches = matches;
    recap.kpi.ranked_total = rankedTotal;
    recap.kpi.ranked_win = rankedWin;
    recap.kpi.ranked_loss = Math.max(0, rankedTotal - rankedWin);
    recap.kpi.ranked_wr = Number(wr.toFixed(1));
    recap.kpi.total_thb = spend;
    recap.kpi.val_thb = spend;
    recap.kpi.reports_received = cheating;
    recap.reports.reports_received = cheating ? { CHEATING: cheating } : {};
    recap.yearly = [{ year: 'ALL', matches, hours: recap.kpi.val_hours, ranked_total: rankedTotal, ranked_win: rankedWin, ranked_loss: recap.kpi.ranked_loss, ranked_wr: recap.kpi.ranked_wr, thb: spend, vp: 0, pay_count: 0 }];
    recap.modes = [{ key: 'Ranked', label: 'Competitive (Ranked)', total: rankedTotal, win: rankedWin, loss: recap.kpi.ranked_loss, wr: recap.kpi.ranked_wr, hours: Number((hours * 0.65).toFixed(1)) }];
    recap._meta.filesParsed = ['Quick Card (Manual Entry)'];
    return recap;
  }

  function drawRoundedBox(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function renderStoryCardCanvas(canvas, state) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 1080;
    const H = 1920;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const theme = THEMES[state.theme] || THEMES['chibi-pink'];
    const data = state.data;
    const k = data.kpi;
    const agent = (global.CHIBI_AGENTS || []).find(a => a.id === state.agentId) || (global.CHIBI_AGENTS || [])[0];
    const currSym = data.currency_symbol || '฿';

    // 1. Background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.bg1);
    bgGrad.addColorStop(1, theme.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Optional custom uploaded background photo
    if (state.bgImage) {
      ctx.save();
      drawCoverImage(ctx, state.bgImage, 0, 0, W, H);
      ctx.fillStyle = `rgba(6, 9, 18, ${state.bgDim ?? 0.62})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Ambient theme radial glows
    const g1 = ctx.createRadialGradient(200, 280, 40, 200, 280, 560);
    g1.addColorStop(0, theme.glow1);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(880, 1480, 40, 880, 1480, 620);
    g2.addColorStop(0, theme.glow2);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Outer Neon Frame
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    drawRoundedBox(ctx, 36, 36, W - 72, H - 72, 42);
    ctx.stroke();

    // 2. Top Header Badge
    const years = (data.yearly || []).map(y => y.year).filter(y => /^\d{4}$/.test(y));
    const spanText = years.length >= 2 ? `${years[0]} – ${years[years.length - 1]} ARCHIVE` : 'VALORANT DATA RECAP';

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedBox(ctx, 78, 86, 420, 54, 27);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = '700 24px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✦  ' + spanText, 108, 121);

    // Role Pill top-right
    if (agent) {
      const roleColor = (global.CHIBI_ROLE_COLORS && global.CHIBI_ROLE_COLORS[agent.role]) || theme.accent;
      ctx.fillStyle = roleColor + '26';
      ctx.strokeStyle = roleColor + '88';
      ctx.lineWidth = 2;
      drawRoundedBox(ctx, W - 360, 86, 282, 54, 27);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${agent.name.toUpperCase()} · ${agent.role.toUpperCase()}`, W - 219, 121);
    }

    // 3. Chibi Focal Showcase Frame
    const heroY = 178;
    const heroH = 540;
    ctx.save();
    drawRoundedBox(ctx, 78, heroY, W - 156, heroH, 36);
    ctx.fillStyle = 'rgba(8, 12, 24, 0.72)';
    ctx.fill();
    ctx.clip();

    if (agent && agent.specialImage && state.specialImgObj) {
      drawCoverImage(ctx, state.specialImgObj, 78, heroY, W - 156, heroH);
      const fade = ctx.createLinearGradient(0, heroY, 0, heroY + heroH);
      fade.addColorStop(0, 'rgba(8,12,24,0.08)');
      fade.addColorStop(0.75, 'rgba(8,12,24,0.28)');
      fade.addColorStop(1, 'rgba(8,12,24,0.85)');
      ctx.fillStyle = fade;
      ctx.fillRect(78, heroY, W - 156, heroH);
    } else if (agent && typeof global.drawChibiAgent === 'function') {
      const stageGrad = ctx.createRadialGradient(W / 2, heroY + 260, 40, W / 2, heroY + 260, 420);
      stageGrad.addColorStop(0, agent.accent + '44');
      stageGrad.addColorStop(1, 'rgba(8, 12, 24, 0)');
      ctx.fillStyle = stageGrad;
      ctx.fillRect(78, heroY, W - 156, heroH);

      global.drawChibiAgent(ctx, agent, W / 2, heroY + 286, 2.35);
    }
    ctx.restore();

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 3;
    drawRoundedBox(ctx, 78, heroY, W - 156, heroH, 36);
    ctx.stroke();

    // 4. Player Riot ID & Tagline
    const displayId = (state.riotId || data.riot_id || 'PLAYER#TAG').trim();
    const parts = displayId.split('#');
    ctx.textAlign = 'center';
    ctx.font = '700 84px "Chakra Petch", "Kanit", sans-serif';
    if (parts.length === 2) {
      const wName = ctx.measureText(parts[0]).width;
      const wTag = ctx.measureText('#' + parts[1]).width;
      const startX = (W - (wName + wTag)) / 2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(parts[0], startX, 822);
      ctx.fillStyle = theme.accent2;
      ctx.fillText('#' + parts[1], startX + wName, 822);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(displayId, W / 2, 822);
    }

    const tagline = (state.tagline || (agent ? `${agent.name} Main • "${agent.quote}"` : 'VALORANT Official Data Recap')).trim();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 30px "Kanit", sans-serif';
    ctx.fillText(tagline.slice(0, 56), W / 2, 876);

    // 5. 6 KPI Stat Cards (2 x 3 grid)
    const fmt = n => Number(n || 0).toLocaleString('th-TH');
    const fmtDec = n => Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const cheatReports = (data.reports && data.reports.reports_received && data.reports.reports_received.CHEATING) || 0;
    const peakYear = (data.yearly || []).reduce((best, y) => (!best || y.hours > best.hours ? y : best), null);

    const cards = [
      { label: 'TOTAL PLAYTIME', val: `${fmtDec(k.val_hours)}h`, sub: `${fmtDec(k.val_days)} full days`, col: '#38bdf8' },
      { label: 'TOTAL MATCHES', val: fmt(k.val_matches), sub: `${fmt(k.ranked_total)} Ranked matches`, col: '#f47ac7' },
      { label: 'RANKED WIN RATE', val: `${k.ranked_wr}%`, sub: `${fmt(k.ranked_win)}W / ${fmt(k.ranked_loss)}L`, col: '#4ade80' },
      { label: 'TOTAL SPENT', val: `${currSym}${fmt(Math.round(k.total_thb))}`, sub: k.val_vp ? `${fmt(k.val_vp)} VP` : 'Official Riot Spend', col: '#fbbf24' },
      { label: 'CHEATING REPORTS', val: `${fmt(cheatReports)}x`, sub: `${fmt(k.reports_received)} total reports`, col: '#ff4655' },
      { label: 'PEAK YEAR', val: peakYear ? String(peakYear.year) : 'ALL', sub: peakYear ? `${fmtDec(peakYear.hours)} hrs played` : 'Riot Data Export', col: '#a78bfa' }
    ];

    const gridX = 78;
    const gridY = 930;
    const gap = 28;
    const cardW = (W - 156 - gap) / 2;
    const cardH = 192;

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = gridX + col * (cardW + gap);
      const y = gridY + row * (cardH + gap);

      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 2;
      drawRoundedBox(ctx, x, y, cardW, cardH, 28);
      ctx.fill();
      ctx.stroke();

      // Top accent strip
      ctx.fillStyle = c.col;
      drawRoundedBox(ctx, x + 28, y + 24, 56, 6, 3);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 22px "Chakra Petch", sans-serif';
      ctx.fillText(c.label, x + 28, y + 66);

      ctx.fillStyle = c.col;
      ctx.font = '700 58px "Chakra Petch", sans-serif';
      ctx.fillText(c.val, x + 28, y + 132);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '400 24px "Kanit", sans-serif';
      ctx.fillText(c.sub, x + 28, y + 168);
    });

    // 6. Mini Yearly Activity Strip
    const barBoxY = 1598;
    const barBoxH = 178;
    ctx.fillStyle = theme.cardBg;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    drawRoundedBox(ctx, 78, barBoxY, W - 156, barBoxH, 28);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px "Chakra Petch", sans-serif';
    ctx.fillText('YEARLY HOURS BREAKDOWN', 108, barBoxY + 40);

    const yRows = (data.yearly || []).slice(-7);
    if (yRows.length) {
      const maxH = Math.max(...yRows.map(r => r.hours), 1);
      const areaX = 108;
      const areaW = W - 216;
      const stepW = areaW / yRows.length;
      yRows.forEach((yr, i) => {
        const bw = Math.min(72, stepW * 0.56);
        const bx = areaX + i * stepW + (stepW - bw) / 2;
        const bh = Math.max(12, (yr.hours / maxH) * 74);
        const by = barBoxY + 136 - bh;
        const barG = ctx.createLinearGradient(0, by, 0, barBoxY + 136);
        barG.addColorStop(0, theme.accent);
        barG.addColorStop(1, theme.accent2);
        ctx.fillStyle = barG;
        drawRoundedBox(ctx, bx, by, bw, bh, 8);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 20px "Chakra Petch", sans-serif';
        ctx.fillText(String(yr.year), bx + bw / 2, barBoxY + 164);
      });
    }

    // 7. Footer Watermark (optional)
    if (state.watermark !== false) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
      ctx.font = '500 24px "Chakra Petch", "Kanit", sans-serif';
      ctx.fillText('Made on DaLines Hub  •  dalines-site.dalines.workers.dev/recap', W / 2, H - 72);
    }
  }

  global.RECAP_THEMES = THEMES;
  global.parseRiotFiles = parseRiotFiles;
  global.buildQuickCardData = buildQuickCardData;
  global.renderStoryCardCanvas = renderStoryCardCanvas;
})(typeof window !== 'undefined' ? window : globalThis);
