# -*- coding: utf-8 -*-
"""
scripts/build_sails_data_js.py
Genere js/sails_data.js contenant l'integralite des 431 voiles officielles de Sea of Thieves.
Strictement aucun emoji dans le code genere.
"""

import json

with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

sails_json = json.dumps(sails, ensure_ascii=False, indent=2)

js_content = f"""/* ============================================================
   SOTDLE - js/sails_data.js
   Base de donnees 100% authentique de Sea of Thieves extraite de seaofthieves.wiki.gg.
   Aucune image generee par IA.
   Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

const SAILS = {sails_json};

/**
 * Calcul du hash FNV-1a d'une voile pour l'URL des images
 */
function getSailHash(sailId) {{
  const str = "sotdle_sails_" + sailId + "_2026";
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {{
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }}
  return "v_" + (h >>> 0).toString(16).padStart(8, '0');
}}

/**
 * URL de l'image de voile selon le niveau de tentative (5 a 0)
 */
function getSailImageUrl(sail, level) {{
  if (!sail || typeof sail.id === 'undefined') return '';
  const lvl = (typeof level === 'number') ? level : 5;
  const hash = getSailHash(sail.id);
  return 'images/sails/' + hash + '_lvl' + lvl + '.webp';
}}

/**
 * URL de la vignette miniature pour l'autocompletion (54x54)
 */
function getSailThumbUrl(sail) {{
  if (!sail || typeof sail.id === 'undefined') return '';
  const hash = getSailHash(sail.id);
  return 'images/sails/' + hash + '_thumb.webp';
}}

/**
 * Algorithme deterministe de selection de la voile quotidienne (Fuseau Sotdle UTC+2)
 */
function getDailySail(offset = 0, difficulty = 'normal') {{
  const utc2 = new Date(Date.now() + 2 * 3600000 + offset * 86400000);
  const utcYear = utc2.getUTCFullYear();
  const utcMonth = utc2.getUTCMonth();
  const utcDate = utc2.getUTCDate();
  const seedString = 'sotdle_sails_' + utcYear + '_' + (utcMonth + 1) + '_' + utcDate + '_' + difficulty;
  
  let hash = 0x811c9dc5;
  for (let i = 0; i < seedString.length; i++) {{
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }}
  
  const positiveHash = Math.abs(hash >>> 0);
  const index = positiveHash % SAILS.length;
  return SAILS[index];
}}

/**
 * Recherche textuelle pour l'autocompletion
 */
function findMatchingSails(query) {{
  if (!query || typeof query !== 'string') return [];
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];

  return SAILS.filter(s => {{
    const nameMatch = s.name.toLowerCase().includes(q);
    const engMatch = (s.englishName || '').toLowerCase().includes(q);
    const setMatch = s.set && s.set.toLowerCase().includes(q);
    return nameMatch || engMatch || setMatch;
  }});
}}

if (typeof module !== 'undefined' && module.exports) {{
  module.exports = {{
    SAILS,
    getSailHash,
    getSailImageUrl,
    getSailThumbUrl,
    getDailySail,
    findMatchingSails
  }};
}}
"""

with open("js/sails_data.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print(f"Generated js/sails_data.js successfully with {len(sails)} sails!")
