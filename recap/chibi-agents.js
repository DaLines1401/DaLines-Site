/* DaLines Studio — All 30 Valorant Chibi Agents Vector/Canvas Renderer (Zero-CORS, High-DPI) */
(function (global) {
  'use strict';

  const ROLE_COLORS = {
    Duelist: '#ff4655',
    Initiator: '#38bdf8',
    Controller: '#a855f7',
    Sentinel: '#10b981',
    Special: '#f47ac7'
  };

  // All 30 playable VALORANT Agents (2020–2026) + DaLines Special preset
  const CHIBI_AGENTS = [
    {
      id: 'hush-sova', name: 'Hush × Sova', role: 'Special', specialImage: 'chibi-hush-sova.jpg',
      accent: '#f47ac7', accent2: '#38bdf8', hair: '#f8d7ec', hairHi: '#ffffff', skin: '#ffe0cc',
      outfit: '#1e293b', trim: '#f47ac7', eyes: '#38bdf8', hairStyle: 'long', acc: 'bow', quote: 'DaLines Signature Duo'
    },
    // === DUELISTS (9) ===
    {
      id: 'jett', name: 'Jett', role: 'Duelist',
      accent: '#38bdf8', accent2: '#e0f2fe', hair: '#eef6ff', hairHi: '#ffffff', skin: '#ffe3d0',
      outfit: '#1e3a5f', trim: '#7dd3fc', eyes: '#38bdf8', hairStyle: 'bun', acc: 'kunai', quote: 'Watch this!'
    },
    {
      id: 'reyna', name: 'Reyna', role: 'Duelist',
      accent: '#c026d3', accent2: '#f0abfc', hair: '#2e1065', hairHi: '#a21caf', skin: '#d99b78',
      outfit: '#1f1035', trim: '#e879f9', eyes: '#e879f9', hairStyle: 'long', acc: 'orb', quote: 'They will cower!'
    },
    {
      id: 'phoenix', name: 'Phoenix', role: 'Duelist',
      accent: '#f97316', accent2: '#fde047', hair: '#271710', hairHi: '#f97316', skin: '#8d5534',
      outfit: '#f8fafc', trim: '#f97316', eyes: '#fb923c', hairStyle: 'spiky', acc: 'flame', quote: 'Joke\'s over, you\'re dead!'
    },
    {
      id: 'raze', name: 'Raze', role: 'Duelist',
      accent: '#fb923c', accent2: '#facc15', hair: '#1c1917', hairHi: '#44403c', skin: '#c6865c',
      outfit: '#ea580c', trim: '#facc15', eyes: '#f59e0b', hairStyle: 'beanie', acc: 'goggles', quote: 'Here comes the party!'
    },
    {
      id: 'yoru', name: 'Yoru', role: 'Duelist',
      accent: '#3b82f6', accent2: '#60a5fa', hair: '#1d4ed8', hairHi: '#60a5fa', skin: '#f5d0b5',
      outfit: '#0f172a', trim: '#3b82f6', eyes: '#60a5fa', hairStyle: 'spiky', acc: 'mask', quote: 'I\'ll handle this.'
    },
    {
      id: 'neon', name: 'Neon', role: 'Duelist',
      accent: '#22d3ee', accent2: '#fde047', hair: '#0284c7', hairHi: '#67e8f9', skin: '#d89b72',
      outfit: '#1e3a8a', trim: '#facc15', eyes: '#22d3ee', hairStyle: 'twinTails', acc: 'lightning', quote: 'Oi! I\'m pissed!'
    },
    {
      id: 'iso', name: 'Iso', role: 'Duelist',
      accent: '#8b5cf6', accent2: '#c4b5fd', hair: '#18181b', hairHi: '#6d28d9', skin: '#f7d6be',
      outfit: '#2e1065', trim: '#a78bfa', eyes: '#a78bfa', hairStyle: 'short', acc: 'shield', quote: 'It\'s you and me!'
    },
    {
      id: 'waylay', name: 'Waylay', role: 'Duelist',
      accent: '#38bdf8', accent2: '#facc15', hair: '#0ea5e9', hairHi: '#fde047', skin: '#dfb18c',
      outfit: '#1e293b', trim: '#fde047', eyes: '#facc15', hairStyle: 'bob', acc: 'prism', quote: 'Light bends to me!'
    },
    {
      id: 'hush', name: 'Hush', role: 'Duelist',
      accent: '#f47ac7', accent2: '#fbcfe8', hair: '#f9a8d4', hairHi: '#ffffff', skin: '#ffe2d1',
      outfit: '#1f1630', trim: '#f47ac7', eyes: '#f47ac7', hairStyle: 'long', acc: 'mask', quote: 'Not a single sound.'
    },
    // === INITIATORS (7) ===
    {
      id: 'sova', name: 'Sova', role: 'Initiator',
      accent: '#38bdf8', accent2: '#93c5fd', hair: '#f3d78a', hairHi: '#fef9c3', skin: '#f8d8c0',
      outfit: '#1e3a5f', trim: '#38bdf8', eyes: '#38bdf8', hairStyle: 'long', acc: 'bow', quote: 'I am the hunter!'
    },
    {
      id: 'breach', name: 'Breach', role: 'Initiator',
      accent: '#f97316', accent2: '#fdba74', hair: '#c2410c', hairHi: '#fb923c', skin: '#f1c7a6',
      outfit: '#27272a', trim: '#f97316', eyes: '#fb923c', hairStyle: 'ponytail', acc: 'visor', quote: 'Off your feet!'
    },
    {
      id: 'skye', name: 'Skye', role: 'Initiator',
      accent: '#4ade80', accent2: '#bef264', hair: '#ea580c', hairHi: '#fdba74', skin: '#f7d5bc',
      outfit: '#14532d', trim: '#4ade80', eyes: '#4ade80', hairStyle: 'ponytail', acc: 'orb', quote: 'Seek them out!'
    },
    {
      id: 'kayo', name: 'KAY/O', role: 'Initiator',
      accent: '#38bdf8', accent2: '#a855f7', hair: '#334155', hairHi: '#64748b', skin: '#475569',
      outfit: '#1e293b', trim: '#38bdf8', eyes: '#38bdf8', hairStyle: 'cyber', acc: 'visor', quote: 'You are powerless!'
    },
    {
      id: 'fade', name: 'Fade', role: 'Initiator',
      accent: '#6366f1', accent2: '#2dd4bf', hair: '#0f172a', hairHi: '#e2e8f0', skin: '#f3d0ba',
      outfit: '#18181b', trim: '#818cf8', eyes: '#2dd4bf', hairStyle: 'bob', acc: 'eye', quote: 'Nightmare, take them!'
    },
    {
      id: 'gekko', name: 'Gekko', role: 'Initiator',
      accent: '#a3e635', accent2: '#c084fc', hair: '#a3e635', hairHi: '#ecfccb', skin: '#d89b72',
      outfit: '#3b0764', trim: '#a3e635', eyes: '#a3e635', hairStyle: 'short', acc: 'wingman', quote: 'It\'s all you, lil\' homie!'
    },
    {
      id: 'tejo', name: 'Tejo', role: 'Initiator',
      accent: '#f59e0b', accent2: '#fbbf24', hair: '#292524', hairHi: '#57534e', skin: '#c68b61',
      outfit: '#1c1917', trim: '#f59e0b', eyes: '#f59e0b', hairStyle: 'slick', acc: 'shades', quote: 'Target locked.'
    },
    // === CONTROLLERS (7) ===
    {
      id: 'brimstone', name: 'Brimstone', role: 'Controller',
      accent: '#f97316', accent2: '#fb923c', hair: '#78716c', hairHi: '#d6d3d1', skin: '#e8bc9b',
      outfit: '#1e293b', trim: '#f97316', eyes: '#fb923c', hairStyle: 'beanie', acc: 'visor', quote: 'Open up the sky!'
    },
    {
      id: 'viper', name: 'Viper', role: 'Controller',
      accent: '#22c55e', accent2: '#86efac', hair: '#0f172a', hairHi: '#15803d', skin: '#f5d4be',
      outfit: '#052e16', trim: '#22c55e', eyes: '#4ade80', hairStyle: 'long', acc: 'mask', quote: 'Welcome to my world!'
    },
    {
      id: 'omen', name: 'Omen', role: 'Controller',
      accent: '#6366f1', accent2: '#38bdf8', hair: '#1e1b4b', hairHi: '#4338ca', skin: '#090d16',
      outfit: '#1e1b4b', trim: '#60a5fa', eyes: '#38bdf8', hairStyle: 'hood', acc: 'eye', quote: 'Scatter!'
    },
    {
      id: 'astra', name: 'Astra', role: 'Controller',
      accent: '#a855f7', accent2: '#facc15', hair: '#4c1d95', hairHi: '#facc15', skin: '#6b3e26',
      outfit: '#3b0764', trim: '#facc15', eyes: '#facc15', hairStyle: 'braid', acc: 'orb', quote: 'World divided!'
    },
    {
      id: 'harbor', name: 'Harbor', role: 'Controller',
      accent: '#06b6d4', accent2: '#67e8f9', hair: '#1c1917', hairHi: '#44403c', skin: '#a86c47',
      outfit: '#083344', trim: '#22d3ee', eyes: '#22d3ee', hairStyle: 'slick', acc: 'water', quote: 'I suggest you move!'
    },
    {
      id: 'clove', name: 'Clove', role: 'Controller',
      accent: '#ec4899', accent2: '#a855f7', hair: '#db2777', hairHi: '#f9a8d4', skin: '#ffe0cf',
      outfit: '#2e1065', trim: '#f472b6', eyes: '#ec4899', hairStyle: 'bob', acc: 'butterfly', quote: 'Back like I never left!'
    },
    {
      id: 'miks', name: 'Miks', role: 'Controller',
      accent: '#14b8a6', accent2: '#5eead4', hair: '#0f766e', hairHi: '#99f6e4', skin: '#f0c8ab',
      outfit: '#134e4a', trim: '#2dd4bf', eyes: '#2dd4bf', hairStyle: 'curly', acc: 'orb', quote: 'Control the tempo.'
    },
    // === SENTINELS (7) ===
    {
      id: 'sage', name: 'Sage', role: 'Sentinel',
      accent: '#2dd4bf', accent2: '#99f6e4', hair: '#0f172a', hairHi: '#334155', skin: '#fce0cc',
      outfit: '#f1f5f9', trim: '#14b8a6', eyes: '#2dd4bf', hairStyle: 'ponytail', acc: 'orb', quote: 'Your duty is not over!'
    },
    {
      id: 'cypher', name: 'Cypher', role: 'Sentinel',
      accent: '#e2e8f0', accent2: '#38bdf8', hair: '#e2e8f0', hairHi: '#ffffff', skin: '#0f172a',
      outfit: '#e2e8f0', trim: '#38bdf8', eyes: '#38bdf8', hairStyle: 'hat', acc: 'visor', quote: 'I know exactly where you are!'
    },
    {
      id: 'killjoy', name: 'Killjoy', role: 'Sentinel',
      accent: '#facc15', accent2: '#4ade80', hair: '#1e1b4b', hairHi: '#475569', skin: '#fae0cb',
      outfit: '#eab308', trim: '#18181b', eyes: '#22c55e', hairStyle: 'beanie', acc: 'glasses', quote: 'You should run!'
    },
    {
      id: 'chamber', name: 'Chamber', role: 'Sentinel',
      accent: '#eab308', accent2: '#fef08a', hair: '#292524', hairHi: '#57534e', skin: '#f4ceb2',
      outfit: '#1e293b', trim: '#eab308', eyes: '#facc15', hairStyle: 'slick', acc: 'glasses', quote: 'You want to play? Let\'s play!'
    },
    {
      id: 'deadlock', name: 'Deadlock', role: 'Sentinel',
      accent: '#94a3b8', accent2: '#38bdf8', hair: '#f1f5f9', hairHi: '#ffffff', skin: '#fce0ce',
      outfit: '#334155', trim: '#38bdf8', eyes: '#38bdf8', hairStyle: 'short', acc: 'shield', quote: 'My territory!'
    },
    {
      id: 'vyse', name: 'Vyse', role: 'Sentinel',
      accent: '#a855f7', accent2: '#cbd5e1', hair: '#3b0764', hairHi: '#c084fc', skin: '#e2d8f0',
      outfit: '#1e1b4b', trim: '#c084fc', eyes: '#c084fc', hairStyle: 'wavy', acc: 'rose', quote: 'Adapt or die!'
    },
    {
      id: 'veto', name: 'Veto', role: 'Sentinel',
      accent: '#10b981', accent2: '#34d399', hair: '#18181b', hairHi: '#34d399', skin: '#dfb89b',
      outfit: '#064e3b', trim: '#34d399', eyes: '#34d399', hairStyle: 'short', acc: 'shield', quote: 'Denied.'
    }
  ];

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawChibiAgent(ctx, agent, cx, cy, scale = 1) {
    if (!agent) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // 1. Soft Luminous Aura behind character
    const auraGrad = ctx.createRadialGradient(0, -10, 14, 0, -10, 128);
    auraGrad.addColorStop(0, agent.accent + '66');
    auraGrad.addColorStop(0.55, agent.accent2 + '22');
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -10, 128, 0, Math.PI * 2);
    ctx.fill();

    // Floating sparkle motes
    ctx.fillStyle = agent.accent2;
    for (const [sx, sy, sr] of [[-78, -68, 4], [82, -52, 5], [-66, 54, 3.5], [72, 46, 4]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Back Hair layer (for long, ponytail, twinTails, wavy, braid)
    ctx.fillStyle = agent.hair;
    if (agent.hairStyle === 'long' || agent.hairStyle === 'wavy') {
      ctx.beginPath();
      ctx.ellipse(0, 6, 62, 74, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.hairStyle === 'twinTails') {
      ctx.beginPath();
      ctx.ellipse(-58, 12, 22, 48, 0.25, 0, Math.PI * 2);
      ctx.ellipse(58, 12, 22, 48, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.hairStyle === 'ponytail') {
      ctx.beginPath();
      ctx.ellipse(42, 8, 22, 44, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.hairStyle === 'braid') {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-48, 8 + i * 16, 12 - i * 1.2, 0, Math.PI * 2);
        ctx.arc(48, 8 + i * 16, 12 - i * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Chibi Body & Outfit (cute compact torso)
    ctx.fillStyle = agent.outfit;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -38, 34, 76, 66, 26);
    ctx.fill();
    ctx.stroke();

    // Outfit Collar / Trim V-neck
    ctx.fillStyle = agent.trim;
    ctx.beginPath();
    ctx.moveTo(-22, 36);
    ctx.lineTo(0, 62);
    ctx.lineTo(22, 36);
    ctx.closePath();
    ctx.fill();

    // Cute Chibi Arms
    ctx.fillStyle = agent.outfit;
    ctx.beginPath();
    ctx.ellipse(-42, 62, 13, 24, 0.35, 0, Math.PI * 2);
    ctx.ellipse(42, 62, 13, 24, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute Hands
    ctx.fillStyle = agent.skin;
    ctx.beginPath();
    ctx.arc(-48, 78, 9, 0, Math.PI * 2);
    ctx.arc(48, 78, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Chibi Head (big expressive proportions)
    ctx.fillStyle = agent.skin;
    ctx.beginPath();
    ctx.ellipse(0, -14, 52, 49, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft blush cheeks (skip for masked/robotic faces)
    if (agent.id !== 'omen' && agent.id !== 'cypher' && agent.id !== 'kayo') {
      ctx.fillStyle = 'rgba(255, 120, 160, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-28, -2, 10, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(28, -2, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Eyes & Expression
    if (agent.id === 'omen') {
      // Omen's 3 glowing vertical blue slits
      ctx.fillStyle = agent.eyes;
      ctx.shadowColor = agent.eyes;
      ctx.shadowBlur = 12;
      for (const ex of [-16, 0, 16]) {
        drawRoundedRect(ctx, ex - 3.5, -24, 7, 22, 3.5);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (agent.id === 'kayo' || agent.id === 'cypher') {
      // Glowing tactical visor / eyes
      ctx.fillStyle = '#090d16';
      drawRoundedRect(ctx, -34, -26, 68, 22, 10);
      ctx.fill();
      ctx.fillStyle = agent.eyes;
      ctx.shadowColor = agent.eyes;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(-15, -15, 6, 0, Math.PI * 2);
      ctx.arc(15, -15, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Glossy Anime Chibi Eyes
      for (const side of [-1, 1]) {
        const ex = side * 20;
        const ey = -14;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(ex, ey, 11, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = agent.eyes;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 2, 7.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Specular catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 3.5, ey - 4, 3.6, 0, Math.PI * 2);
        ctx.arc(ex + 3.5, ey + 4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cute smile
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 2, 7, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }

    // 6. Front Hair / Headgear
    ctx.fillStyle = agent.hair;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3.5;

    if (agent.hairStyle === 'hood') {
      ctx.beginPath();
      ctx.arc(0, -16, 58, Math.PI * 0.85, Math.PI * 2.15);
      ctx.quadraticCurveTo(48, 36, 36, 42);
      ctx.lineTo(-36, 42);
      ctx.quadraticCurveTo(-48, 36, -56, 12);
      ctx.closePath();
      ctx.fillStyle = agent.outfit;
      ctx.fill();
      ctx.stroke();
      // Re-draw Omen face void & glowing eyes inside hood
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.ellipse(0, -12, 40, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = agent.eyes;
      ctx.shadowColor = agent.eyes;
      ctx.shadowBlur = 12;
      for (const ex of [-14, 0, 14]) {
        drawRoundedRect(ctx, ex - 3, -22, 6, 20, 3);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (agent.hairStyle === 'hat') {
      // Cypher's signature white brimmed hat
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(0, -48, 66, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -64, 42, 24, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-40, -56, 80, 6);
    } else {
      // Bangs + Crown
      ctx.beginPath();
      ctx.arc(0, -24, 54, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineTo(44, -18);
      ctx.quadraticCurveTo(28, -42, 14, -20);
      ctx.quadraticCurveTo(0, -44, -14, -20);
      ctx.quadraticCurveTo(-28, -42, -46, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hair shine highlight
      ctx.strokeStyle = agent.hairHi;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -26, 38, Math.PI * 1.2, Math.PI * 1.65);
      ctx.stroke();

      if (agent.hairStyle === 'bun') {
        ctx.fillStyle = agent.hair;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, -76, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (agent.hairStyle === 'spiky') {
        ctx.fillStyle = agent.hair;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-28, -62); ctx.lineTo(-18, -88); ctx.lineTo(-4, -68);
        ctx.lineTo(10, -90); ctx.lineTo(22, -66); ctx.lineTo(36, -80); ctx.lineTo(36, -54);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (agent.hairStyle === 'beanie') {
        ctx.fillStyle = agent.id === 'killjoy' ? '#22c55e' : (agent.id === 'brimstone' ? '#f97316' : '#f97316');
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, -34, 52, Math.PI * 1.05, Math.PI * 1.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // 7. Signature Accessories & Props
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    if (agent.acc === 'glasses' || agent.acc === 'shades') {
      ctx.fillStyle = agent.acc === 'shades' ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.22)';
      ctx.strokeStyle = agent.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-20, -14, 14, 0, Math.PI * 2);
      ctx.arc(20, -14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -14); ctx.lineTo(6, -14);
      ctx.stroke();
    } else if (agent.acc === 'goggles') {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-18, -50, 12, 0, Math.PI * 2);
      ctx.arc(18, -50, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (agent.acc === 'mask') {
      ctx.fillStyle = agent.outfit;
      ctx.strokeStyle = agent.accent;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, -26, -2, 52, 24, 10);
      ctx.fill();
      ctx.stroke();
    }

    // Side Prop (Bow, Kunai, Orb, Flame, Butterfly, Wingman, Lightning, Shield, Rose, Prism)
    ctx.save();
    ctx.translate(64, 54);
    if (agent.acc === 'bow') {
      ctx.strokeStyle = agent.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-10, 0, 28, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -27); ctx.lineTo(-10, 27);
      ctx.stroke();
    } else if (agent.acc === 'kunai') {
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = agent.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(8, 2); ctx.lineTo(0, 10); ctx.lineTo(-8, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (agent.acc === 'orb' || agent.acc === 'water') {
      const og = ctx.createRadialGradient(-4, -4, 3, 0, 0, 18);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.5, agent.accent);
      og.addColorStop(1, agent.accent2);
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.acc === 'flame') {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(18, -4, 12, 14);
      ctx.quadraticCurveTo(0, 22, -12, 14);
      ctx.quadraticCurveTo(-18, -4, 0, -24);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 4, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.acc === 'butterfly') {
      ctx.fillStyle = agent.accent;
      ctx.beginPath();
      ctx.ellipse(-10, -6, 11, 8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(10, -6, 11, 8, 0.4, 0, Math.PI * 2);
      ctx.ellipse(-8, 8, 8, 6, 0.4, 0, Math.PI * 2);
      ctx.ellipse(8, 8, 8, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.acc === 'wingman') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-5, -3, 2.5, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (agent.acc === 'lightning') {
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(4, -22); ctx.lineTo(-10, 2); ctx.lineTo(0, 2); ctx.lineTo(-4, 22); ctx.lineTo(12, -2); ctx.lineTo(2, -2);
      ctx.closePath();
      ctx.fill();
    } else if (agent.acc === 'shield' || agent.acc === 'prism') {
      ctx.fillStyle = agent.accent + 'aa';
      ctx.strokeStyle = agent.accent2;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(16, -6); ctx.lineTo(12, 16); ctx.lineTo(0, 22); ctx.lineTo(-12, 16); ctx.lineTo(-16, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (agent.acc === 'rose') {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5d0fe';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  const thumbCache = new Map();
  function getChibiDataUrl(agent, size = 96) {
    const key = agent.id + ':' + size;
    if (thumbCache.has(key)) return thumbCache.get(key);
    if (typeof document === 'undefined') return '';
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) return '';
    drawChibiAgent(ctx, agent, size / 2, size * 0.56, size / 215);
    const url = c.toDataURL('image/png');
    thumbCache.set(key, url);
    return url;
  }

  global.CHIBI_ROLE_COLORS = ROLE_COLORS;
  global.CHIBI_AGENTS = CHIBI_AGENTS;
  global.drawChibiAgent = drawChibiAgent;
  global.getChibiDataUrl = getChibiDataUrl;
})(typeof window !== 'undefined' ? window : globalThis);
