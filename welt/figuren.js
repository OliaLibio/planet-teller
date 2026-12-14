// Die gezeichneten Figuren der Seite (SVG, im Zeichentrick-Stil).
// Jede Funktion gibt ein fertiges <svg> als Text zurück.
(function () {
  const INK = "#2b3a33";
  const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  let zaehler = 0;
  const neueId = name => `${name}-${++zaehler}`;

  const auge = (x, y, gross = 1) => `
    <g class="auge">
      <ellipse cx="${x}" cy="${y}" rx="${4.6 * gross}" ry="${6.2 * gross}" fill="${INK}"/>
      <circle cx="${x + 1.7 * gross}" cy="${y - 2.3 * gross}" r="${1.8 * gross}" fill="#fff"/>
    </g>`;
  const wange = (x, y, r = 6, staerke = 0.45) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f08a8a" opacity="${staerke}"/>`;
  const svgAuf = (vb, extra = "") => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ${extra}>`;

  // Die Erde liegt lächelnd auf einem Teller (Kopfbild der Startseite)
  function erdeTeller() {
    const clip = neueId("erde");
    return `${svgAuf("0 0 400 360")}
      <ellipse cx="200" cy="338" rx="130" ry="11" fill="${INK}" opacity=".08"/>
      <g ${L.replace(INK, "#aebbb1")}>
        <rect x="40" y="128" width="12" height="160" rx="6" fill="#dfe6de"/>
        <path d="M30 62 v40 q0 22 16 22 q16 0 16 -22 v-40" fill="none" stroke-width="5"/>
        <path d="M46 62 v44" stroke-width="5"/>
        <path d="M352 56 q26 34 18 116 h-18 z" fill="#eef2ec"/>
        <rect x="350" y="170" width="18" height="118" rx="8" fill="#dfe6de"/>
      </g>
      <circle cx="200" cy="182" r="150" fill="#fffdf7" stroke="#cfd9d0" stroke-width="3"/>
      <circle cx="200" cy="182" r="120" fill="none" stroke="#e5ece3" stroke-width="4"/>
      <g class="atmen">
        <clipPath id="${clip}"><circle cx="200" cy="186" r="88"/></clipPath>
        <circle cx="200" cy="186" r="88" fill="#6c9fd1"/>
        <g clip-path="url(#${clip})" fill="#83bb6c">
          <path d="M120 128 q34 -36 70 -14 q22 16 4 38 q-26 10 -40 32 q-24 8 -36 -14 q-12 -22 2 -42z"/>
          <path d="M222 212 q28 -18 50 4 q12 28 -10 44 q-28 12 -44 -10 q-9 -22 4 -38z"/>
          <path d="M246 116 q24 -6 36 16 q-6 18 -28 12 q-18 -12 -8 -28z"/>
          <path d="M126 236 q18 0 22 18 q-10 14 -24 6z"/>
          <ellipse cx="200" cy="100" rx="46" ry="10" fill="#f4f8fb"/>
        </g>
        <circle cx="200" cy="186" r="88" fill="none" ${L}/>
        <path d="M200 99 q-3 -16 2 -28" fill="none" stroke="#2f6f4f" stroke-width="4" stroke-linecap="round"/>
        <path d="M202 74 q18 -16 34 -6 q-14 18 -34 6z" fill="#6fbf73" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}/>
        <path d="M200 80 q-20 -12 -33 0 q15 15 33 0z" fill="#8fd08f" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}/>
        <path d="M168 178 q9 -9 18 0 M214 178 q9 -9 18 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        ${wange(164, 196, 9, .5)}${wange(236, 196, 9, .5)}
        <path d="M186 202 q14 16 28 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // Kleines Zeichen für Menü und Fuß
  function mini() {
    return `${svgAuf("0 0 64 64")}
      <circle cx="32" cy="34" r="27" fill="#fffdf7" stroke="#cfd9d0" stroke-width="2.5"/>
      <circle cx="32" cy="35" r="17" fill="#6c9fd1" stroke="${INK}" stroke-width="2.2"/>
      <path d="M21 29 q6 -7 13 -3 q3 4 -2 7 q-6 2 -8 6 q-5 0 -4 -5z M37 38 q5 -3 8 1 q1 5 -3 7 q-5 1 -6 -3z" fill="#83bb6c"/>
      <path d="M32 18 q-1 -5 1 -8" stroke="#2f6f4f" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M33 11 q6 -5 11 -1 q-5 6 -11 1z" fill="#6fbf73"/>
    </svg>`;
  }

  // Berta, die Kuh – frei auf der Wiese
  function kuh() {
    const clip = neueId("kuh");
    return `${svgAuf("0 0 250 210")}
      <path d="M0 170 Q60 152 125 164 T250 160 V210 H0 Z" fill="#a9cf7f"/>
      <path d="M0 186 Q70 174 140 184 T250 182 V210 H0 Z" fill="#93c06a"/>
      <g fill="#fff" stroke="${INK}" stroke-width="1.5">
        <circle cx="26" cy="188" r="4"/><circle cx="212" cy="194" r="4"/><circle cx="232" cy="176" r="3.5"/>
      </g>
      <g fill="#f2c94c"><circle cx="26" cy="188" r="1.6"/><circle cx="212" cy="194" r="1.6"/><circle cx="232" cy="176" r="1.4"/></g>
      <path d="M22 178 l3 -10 l3 10 M196 180 l3 -9 l3 9 M118 182 l3 -10 l3 10" stroke="#5f8f43" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <g class="schweif">
        <path d="M50 102 Q28 96 30 66" fill="none" ${L}/>
        <ellipse cx="30" cy="59" rx="6.5" ry="9" fill="#8a5a44" ${L}/>
      </g>
      <g fill="#fffdf7" ${L}>
        <rect x="62" y="124" width="16" height="44" rx="7"/>
        <rect x="86" y="126" width="16" height="42" rx="7"/>
        <rect x="128" y="126" width="16" height="42" rx="7"/>
        <rect x="150" y="124" width="16" height="44" rx="7"/>
      </g>
      <g fill="#5b4a40" ${L}>
        <rect x="61" y="161" width="18" height="10" rx="4"/><rect x="85" y="161" width="18" height="10" rx="4"/>
        <rect x="127" y="161" width="18" height="10" rx="4"/><rect x="149" y="161" width="18" height="10" rx="4"/>
      </g>
      <ellipse cx="114" cy="142" rx="14" ry="9" fill="#f4b7b0" ${L}/>
      <clipPath id="${clip}"><rect x="44" y="74" width="132" height="72" rx="34"/></clipPath>
      <rect x="44" y="74" width="132" height="72" rx="34" fill="#fffdf7"/>
      <g clip-path="url(#${clip})" fill="#8a5a44">
        <path d="M70 70 q26 -4 30 18 q-4 22 -30 18 q-16 -18 0 -36z"/>
        <ellipse cx="140" cy="132" rx="22" ry="14"/>
        <ellipse cx="58" cy="132" rx="12" ry="9"/>
      </g>
      <rect x="44" y="74" width="132" height="72" rx="34" fill="none" ${L}/>
      <g class="wippen">
        <g fill="#fffdf7" ${L}>
          <ellipse cx="158" cy="64" rx="16" ry="8" transform="rotate(-28 158 64)"/>
          <ellipse cx="222" cy="64" rx="16" ry="8" transform="rotate(28 222 64)"/>
        </g>
        <ellipse cx="160" cy="64" rx="9" ry="4" transform="rotate(-28 160 64)" fill="#f4b7b0"/>
        <ellipse cx="220" cy="64" rx="9" ry="4" transform="rotate(28 220 64)" fill="#f4b7b0"/>
        <g fill="#f1e3c6" ${L}>
          <path d="M172 48 q-6 -13 3 -18 q3 9 5 15 z"/>
          <path d="M208 48 q6 -13 -3 -18 q-3 9 -5 15 z"/>
        </g>
        <ellipse cx="190" cy="76" rx="31" ry="30" fill="#fffdf7" ${L}/>
        <path d="M176 52 q10 -6 16 2 q-2 9 -12 8 q-7 -3 -4 -10z" fill="#8a5a44"/>
        ${auge(178, 72)}${auge(202, 72)}
        ${wange(167, 84)}${wange(213, 84)}
        <ellipse cx="190" cy="95" rx="23" ry="14" fill="#f4b7b0" ${L}/>
        <ellipse cx="182" cy="92" rx="2.7" ry="3.7" fill="${INK}"/>
        <ellipse cx="198" cy="92" rx="2.7" ry="3.7" fill="${INK}"/>
        <path d="M183 101 q7 6 14 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M204 104 l10 -6" stroke="#5f8f43" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="216" cy="97" r="3.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="216" cy="97" r="1.4" fill="#f2c94c"/>
      </g>
    </svg>`;
  }

  // Lina, die Linse – klein und stark
  function linse() {
    return `${svgAuf("0 0 200 200")}
      <ellipse cx="100" cy="182" rx="46" ry="7" fill="${INK}" opacity=".09"/>
      <path d="M86 142 L82 170 M114 142 L118 170" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="77" cy="172" rx="10" ry="5.5" fill="${INK}"/>
      <ellipse cx="123" cy="172" rx="10" ry="5.5" fill="${INK}"/>
      <g class="wippen">
        <g class="lina-l">
          <path d="M48 108 Q26 104 30 78" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="30" cy="71" r="9" fill="#e07a35" ${L}/>
          <path d="M17 58 l-6 -6 M30 53 v-9 M43 58 l6 -6" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g class="lina-r">
          <path d="M152 108 Q174 104 170 78" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="170" cy="71" r="9" fill="#e07a35" ${L}/>
          <path d="M157 58 l-6 -6 M170 53 v-9 M183 58 l6 -6" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/>
        </g>
        <ellipse cx="100" cy="106" rx="57" ry="44" fill="#e07a35" ${L}/>
        <ellipse cx="90" cy="90" rx="34" ry="17" fill="#f2a160" opacity=".85"/>
        ${auge(86, 104)}${auge(114, 104)}
        ${wange(73, 117)}${wange(127, 117)}
        <path d="M89 118 q11 12 22 0" fill="#9b3b1f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }

  // Kalle, der Käse – ein bisschen verlegen
  function kaese() {
    return `${svgAuf("0 0 210 200")}
      <ellipse cx="108" cy="182" rx="72" ry="7" fill="${INK}" opacity=".09"/>
      <path d="M82 160 L80 174 M134 160 L136 174" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="76" cy="176" rx="10" ry="5.5" fill="${INK}"/>
      <ellipse cx="140" cy="176" rx="10" ry="5.5" fill="${INK}"/>
      <path d="M36 132 Q22 142 24 158" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="24" cy="162" r="6.5" fill="#f7c948" ${L}/>
      <path d="M184 116 Q202 98 192 74" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="190" cy="69" r="6.5" fill="#f7c948" ${L}/>
      <path d="M34 114 L142 62 L186 106 Z" fill="#ffe28a" ${L}/>
      <path d="M34 114 L186 106 L186 164 L34 164 Z" fill="#f7c948" ${L}/>
      <ellipse cx="128" cy="84" rx="8" ry="4.5" fill="#efc04a"/>
      <ellipse cx="92" cy="96" rx="5" ry="3" fill="#efc04a"/>
      <g fill="#e2a72c">
        <ellipse cx="58" cy="146" rx="9" ry="7"/>
        <ellipse cx="166" cy="150" rx="7" ry="6"/>
        <ellipse cx="160" cy="124" rx="5" ry="4"/>
        <ellipse cx="46" cy="124" rx="4" ry="3.5"/>
      </g>
      <path d="M90 121 L101 117 M121 117 L132 121" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      ${auge(98, 132)}${auge(124, 132)}
      ${wange(86, 144, 7, .6)}${wange(136, 144, 7, .6)}
      <path d="M102 147 q5 4 9 0 q4 -3 8 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M168 86 q-7 10 0 13 q7 -3 0 -13z" fill="#a9d8f2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </svg>`;
  }

  // Oskar, der Baum – die Lunge der Erde
  function baum() {
    return `${svgAuf("0 0 200 220")}
      <ellipse cx="100" cy="204" rx="72" ry="10" fill="#a9cf7f"/>
      <path d="M88 204 L92 132 L108 132 L112 204 Z" fill="#9a6b4a" ${L}/>
      <path d="M86 204 q-10 0 -14 -4 M114 204 q10 0 14 -4" fill="none" ${L}/>
      <g fill="none" stroke-linecap="round">
        <path d="M94 160 Q76 154 68 136" stroke="${INK}" stroke-width="10"/>
        <path d="M94 160 Q76 154 68 136" stroke="#9a6b4a" stroke-width="4.5"/>
        <path d="M106 166 Q126 158 134 140" stroke="${INK}" stroke-width="10"/>
        <path d="M106 166 Q126 158 134 140" stroke="#9a6b4a" stroke-width="4.5"/>
      </g>
      <ellipse cx="66" cy="131" rx="8" ry="4.5" transform="rotate(-40 66 131)" fill="#6fb873" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="136" cy="135" rx="8" ry="4.5" transform="rotate(40 136 135)" fill="#6fb873" stroke="${INK}" stroke-width="2"/>
      <g class="atmen">
        <g fill="${INK}">
          <circle cx="100" cy="84" r="55"/><circle cx="58" cy="100" r="35"/><circle cx="142" cy="100" r="35"/>
          <circle cx="74" cy="56" r="33"/><circle cx="126" cy="56" r="33"/>
        </g>
        <g fill="#4f9a56">
          <circle cx="100" cy="84" r="52"/><circle cx="58" cy="100" r="32"/><circle cx="142" cy="100" r="32"/>
          <circle cx="74" cy="56" r="30"/><circle cx="126" cy="56" r="30"/>
        </g>
        <g fill="#6fb873"><circle cx="72" cy="50" r="11"/><circle cx="120" cy="42" r="7"/><circle cx="46" cy="94" r="7"/></g>
        ${auge(86, 92)}${auge(114, 92)}
        ${wange(74, 105)}${wange(126, 105)}
        <path d="M90 106 q10 11 20 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="luft" fill="none" stroke="#86c1e6" stroke-width="3" stroke-linecap="round">
        <path d="M156 30 q7 -6 13 0 q6 6 13 0"/>
        <path d="M166 52 q6 -5 11 0"/>
        <path d="M8 40 q7 -6 13 0 q6 6 13 0"/>
      </g>
    </svg>`;
  }

  const beine = (x1, x2, y1, y2, farbe = INK) => `
      <path d="M${x1} ${y1} L${x1 - 2} ${y2} M${x2} ${y1} L${x2 + 2} ${y2}" stroke="${farbe}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="${x1 - 6}" cy="${y2 + 2}" rx="9" ry="5" fill="${INK}"/>
      <ellipse cx="${x2 + 6}" cy="${y2 + 2}" rx="9" ry="5" fill="${INK}"/>`;
  const schatten = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="7" fill="${INK}" opacity=".09"/>`;

  // Knolle, die Kartoffel – gemütlich und satt machend
  function kartoffel() {
    return `${svgAuf("0 0 200 200")}
      ${schatten(100, 182, 52)}
      ${beine(86, 116, 150, 170)}
      <g class="winken-l"><path d="M42 112 Q26 118 24 136" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="140" r="6.5" fill="#d8a866" ${L}/></g>
      <g class="winken-r"><path d="M158 108 Q176 100 178 84" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="178" cy="80" r="6.5" fill="#d8a866" ${L}/></g>
      <g class="wippen">
        <path d="M46 88 Q58 44 108 42 Q160 44 162 96 Q164 150 104 156 Q44 158 40 120 Q38 102 46 88Z" fill="#d8a866" ${L}/>
        <path d="M70 58 Q96 48 120 54" fill="none" stroke="#ecc58a" stroke-width="7" stroke-linecap="round"/>
        <g fill="#b9874a"><ellipse cx="62" cy="128" rx="4" ry="3"/><ellipse cx="140" cy="70" rx="3.5" ry="2.5"/><ellipse cx="146" cy="128" rx="4" ry="3"/><ellipse cx="78" cy="70" rx="3" ry="2.2"/></g>
        ${auge(88, 100)}${auge(118, 100)}
        ${wange(76, 113)}${wange(130, 113)}
        <path d="M93 116 q10 10 20 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // Bea, die Bohne – Eiweiß vom Feld
  function bohne() {
    return `${svgAuf("0 0 200 200")}
      ${schatten(100, 182, 46)}
      ${beine(86, 114, 148, 170)}
      <path d="M48 104 Q30 112 30 132 M152 100 Q170 90 168 70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="30" cy="136" r="6.5" fill="#c2553f" ${L}/><circle cx="168" cy="66" r="6.5" fill="#c2553f" ${L}/>
      <g class="wippen">
        <path d="M52 72 Q74 40 112 46 Q154 54 154 92 Q154 126 128 140 Q108 150 98 136 Q90 126 78 136 Q56 152 46 122 Q38 96 52 72Z" fill="#c2553f" ${L}/>
        <path d="M70 62 Q92 52 116 58" fill="none" stroke="#dc7d63" stroke-width="7" stroke-linecap="round"/>
        ${auge(90, 92)}${auge(120, 92)}
        ${wange(78, 106, 6, .55)}${wange(132, 104, 6, .55)}
        <path d="M96 108 q9 9 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // Karla, die Karotte – bringt Farbe auf den Teller
  function karotte() {
    return `${svgAuf("0 0 200 210")}
      ${schatten(100, 194, 34)}
      <g class="wippen">
        <g fill="#6fb873" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}>
          <path d="M100 52 Q84 20 70 14 Q84 34 92 54Z"/>
          <path d="M100 52 Q102 14 112 4 Q110 30 108 54Z"/>
          <path d="M100 54 Q124 26 138 24 Q122 40 108 58Z"/>
        </g>
        <path d="M66 62 Q100 44 134 62 Q130 120 104 188 Q100 196 96 188 Q70 120 66 62Z" fill="#f08a2c" ${L}/>
        <path d="M78 88 h10 M112 112 h10 M84 140 h9 M108 160 h7" stroke="#c9661a" stroke-width="3" stroke-linecap="round"/>
        <path d="M76 66 Q92 58 104 60" fill="none" stroke="#f7b06a" stroke-width="6" stroke-linecap="round"/>
        ${auge(88, 86)}${auge(112, 86)}
        ${wange(80, 99)}${wange(120, 99)}
        <path d="M93 100 q7 8 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // Flo, der Fisch – lieber ein- bis zweimal die Woche
  function fisch() {
    return `${svgAuf("0 0 220 180")}
      <circle cx="118" cy="92" r="82" fill="#dcEff6"/><path d="M48 150 q14 -8 28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#a9d4e6" stroke-width="4" stroke-linecap="round"/>
      <g class="luft" fill="none" stroke="#86c1e6" stroke-width="2.5">
        <circle cx="40" cy="58" r="6"/><circle cx="30" cy="36" r="4"/><circle cx="44" cy="20" r="3"/>
      </g>
      <g class="wippen">
        <path d="M160 92 L200 60 Q196 92 200 124 Z" fill="#3f8fb0" ${L}/>
        <path d="M104 56 Q120 34 142 46 Q130 54 128 64Z" fill="#3f8fb0" ${L}/>
        <path d="M50 92 Q96 40 166 92 Q96 144 50 92Z" fill="#5fb3c9" ${L}/>
        <path d="M112 76 q8 16 0 32 M128 78 q7 14 0 28" fill="none" stroke="#3f8fb0" stroke-width="3" stroke-linecap="round"/>
        <path d="M70 80 Q90 66 112 66" fill="none" stroke="#8fd0e0" stroke-width="6" stroke-linecap="round"/>
        <path d="M118 104 Q128 118 116 124 Q108 112 118 104Z" fill="#3f8fb0" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}/>
        <circle cx="78" cy="86" r="9" fill="#fff" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}/>
        <g class="auge"><circle cx="80" cy="87" r="4.5" fill="${INK}"/><circle cx="81.5" cy="85" r="1.5" fill="#fff"/></g>
        ${wange(80, 102, 5)}
        <path d="M56 98 q6 5 12 1" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // Henni, das Huhn – mit Auslauf, bitte
  function huhn() {
    return `${svgAuf("0 0 220 200")}
      <path d="M0 168 Q60 156 120 166 T220 164 V200 H0Z" fill="#a9cf7f"/>
      <path d="M92 150 L90 172 M118 150 L120 172" stroke="#e8a43a" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M80 174 l10 -2 l10 2 M110 174 l10 -2 l10 2" fill="none" stroke="#e8a43a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="wippen">
        <g fill="#f1e3c6" ${L}>
          <path d="M48 96 Q30 70 40 54 Q50 72 60 80 Q52 56 64 44 Q70 68 76 80Z"/>
        </g>
        <g fill="${INK}">
          <ellipse cx="104" cy="118" rx="59" ry="44"/><circle cx="148" cy="70" r="29"/>
        </g>
        <g fill="#fffaf0">
          <ellipse cx="104" cy="118" rx="56" ry="41"/><circle cx="148" cy="70" r="26"/>
        </g>
        <g fill="#e0473f" ${L.replace('stroke-width="3"', 'stroke-width="2.5"')}>
          <circle cx="138" cy="44" r="8"/><circle cx="150" cy="40" r="9"/><circle cx="162" cy="46" r="7"/>
        </g>
        <path d="M172 68 L190 75 L172 82Z" fill="#f2b33d" ${L}/>
        <path d="M172 84 q6 12 -2 16 q-6 -6 2 -16z" fill="#e0473f" ${L.replace('stroke-width="3"', 'stroke-width="2"')}/>
        ${auge(156, 66)}
        ${wange(150, 82)}
        <path d="M84 112 Q100 96 124 108 Q118 132 92 132 Q80 126 84 112Z" fill="#f1e3c6" ${L}/>
      </g>
    </svg>`;
  }

  // Bello, der Hund – rechnet in der App mit
  function hund() {
    return `${svgAuf("0 0 200 210")}
      ${schatten(100, 194, 58)}
      <g class="wedeln"><path d="M146 160 Q176 150 172 118" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M146 160 Q176 150 172 118" fill="none" stroke="#d9a35a" stroke-width="6" stroke-linecap="round"/></g>
      <path d="M56 186 Q48 120 100 112 Q152 120 144 186Z" fill="#d9a35a" ${L}/>
      <path d="M80 186 Q78 140 100 134 Q122 140 120 186Z" fill="#fbe6c2"/>
      <ellipse cx="80" cy="186" rx="15" ry="9" fill="#d9a35a" ${L}/>
      <ellipse cx="120" cy="186" rx="15" ry="9" fill="#d9a35a" ${L}/>
      <path d="M70 118 Q100 130 130 118" fill="none" stroke="#e0473f" stroke-width="8" stroke-linecap="round"/>
      <circle cx="100" cy="132" r="7" fill="#f2c94c" ${L.replace('stroke-width="3"', 'stroke-width="2"')}/>
      <g class="wippen">
        <path d="M54 52 Q30 56 34 100 Q44 112 58 96Z" fill="#9c6a35" ${L}/>
        <path d="M146 52 Q170 56 166 100 Q156 112 142 96Z" fill="#9c6a35" ${L}/>
        <ellipse cx="100" cy="72" rx="48" ry="44" fill="#d9a35a" ${L}/>
        <path d="M84 38 Q100 30 116 38 Q110 56 100 60 Q90 56 84 38Z" fill="#fbe6c2"/>
        <ellipse cx="100" cy="92" rx="26" ry="19" fill="#fbe6c2" ${L}/>
        <ellipse cx="100" cy="82" rx="9" ry="6.5" fill="${INK}"/>
        <path d="M92 96 q8 7 16 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M100 98 q-6 14 0 18 q6 -4 0 -18z" fill="#f08a8a" ${L.replace('stroke-width="3"', 'stroke-width="2"')}/>
        ${auge(82, 66)}${auge(118, 66)}
        ${wange(70, 84)}${wange(130, 84)}
      </g>
    </svg>`;
  }

  window.FIGUREN = { erdeTeller, mini, kuh, linse, kaese, baum, kartoffel, bohne, karotte, fisch, huhn, hund };
})();
