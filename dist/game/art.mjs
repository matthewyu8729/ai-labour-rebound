// Original vector artwork. Screen text, metrics and controls are HTML.
const glyphs = {
  mark: '<path d="M13 2 2 16h6l-1 6 9-11h-6l3-9Z" fill="currentColor" stroke="none"/><path d="m18 4-4 6h4l-2 5 6-8h-4l1-3Z" fill="currentColor" stroke="none"/>',
  building: '<path d="M4 20V8l7-4v16m0-11 9-2v13M2 20h20M7 10v1m0 3v1m8-4v1m3-1v1m-3 3v1m3-1v1"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/><rect x="10" y="10" width="4" height="4" rx=".5"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2H2Zm14-16a3 3 0 0 1 0 6m3 4a5 5 0 0 1 3 5v1"/>',
  person: '<circle cx="12" cy="7" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2Z"/>',
  wallet: '<path d="M19 7V5.5a2 2 0 0 0-2-2H6A3 3 0 0 0 3 6.5 3 3 0 0 0 6 9h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3V6.5m18 6.5h-5a2 2 0 0 0 0 4h5m-5-2h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  chart: '<path d="M3 3v18h18M7 16l4-5 4 3 6-8m-5 0h5v5"/>',
  trophy: '<path d="M8 21h8m-4-5v5M6 4h12v7a6 6 0 0 1-12 0V4Zm0 2H3v3a4 4 0 0 0 4 4m11-7h3v3a4 4 0 0 1-4 4"/>',
  scales: '<path d="M12 3v17M7 20h10M4 7h16M4 7l-3 6a3 3 0 0 0 6 0L4 7Zm16 0-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3v4c0 3 2 4 5 5-3 1-5 2-5 5v4m10-18v4c0 3-2 4-5 5 3 1 5 2 5 5v4"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6m-3-3v6"/>',
  inbox: '<path d="m6 4-4 10v5h20v-5L18 4ZM2 14h6l1 3h6l1-3h6m-10-8v6m-2-2 2 2 2-2"/>',
  spark: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10ZM20 2v4m-2-2h4"/>',
  file: '<path d="M6 3h8l5 5v13H6V3Zm8 0v6h5M9 13h7m-7 4h7"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5Zm-4 10 3 3 5-6"/>',
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.7 7.2-4.5 8.5m7.1-8.5 4.5 8.5M7.5 18h9"/>',
  heart: '<path d="M12 21 4 13a5.2 5.2 0 0 1 7-7.5l1 1 1-1a5.2 5.2 0 0 1 7 7.5Z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12a20 20 0 0 0 18 0m-9 1v3"/>',
  split: '<path d="M12 21v-7c0-3-3-6-7-6H3m0 0 4-4M3 8l4 4m5 4v-2c0-3 3-6 7-6h2m0 0-4-4m4 4-4 4"/>',
  gem: '<path d="m6 4-4 6 10 11 10-11-4-6ZM2 10h20M8 4l-2 6 6 11 6-11-2-6"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z"/>',
  alert: '<path d="M12 3 2 21h20L12 3Zm0 6v5m0 3h.01"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16"/>',
  pen: '<path d="m4 20 1-5L16 4l4 4L9 19Zm10-14 4 4m-9 9 11 1"/>',
  play: '<path d="m8 4 13 8-13 8V4Z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6 6-6-6 6-6"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  radio: '<path d="M12 11v10m-3 0h6m-3-7-4 7m4-7 4 7M8 7a6 6 0 0 0 0 7m8-7a6 6 0 0 1 0 7M4 4a10 10 0 0 0 0 13M20 4a10 10 0 0 1 0 13"/><circle cx="12" cy="9" r="1.2"/>',
  folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H4v13h4"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-10a9 9 0 0 1 0 12"/>',
};

export function icon(name, size = 22) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name] || glyphs.spark}</svg>`;
}

export function seal(name, tone, locked = false) {
  return `<span class="seal ${tone}${locked ? ' locked' : ''}">${icon(name, 26)}</span>`;
}

export function dispatchArt(event) {
  const shapes = [
    '<path d="m45 71 35-23 32 15 36-25 39 14 44-18m-186 49 35-23 32 15 36-25 39 14 44-18"/>',
    '<path d="M21 74h67l45-43 33 40h119M72 95h89l29-31h82"/>',
    '<path d="m31 77 60-46 60 46 60-46 60 46M31 97l60-46 60 46 60-46 60 46"/>',
  ];
  return `<div class="dispatch-art ${event.tone}" aria-hidden="true">
    <svg viewBox="0 0 300 112" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor" stroke-width=".6" opacity=".42">
    <circle cx="150" cy="57" r="49"/><circle cx="150" cy="57" r="38" stroke-dasharray="2 4"/><circle cx="150" cy="57" r="28"/>
    ${shapes[event.id.length % shapes.length]}<path d="M18 19h16m-8-8v16m238 66h16m-8-8v16M44 65h8m-4-4v8m209-38h8m-4-4v8"/><path d="M22 56h256M150 6v100" opacity=".45"/>
    </g></svg><span>${icon(event.icon, 37)}</span></div>`;
}

const peopleColors = ['#958cff', '#5fe5ba', '#f2ba7b', '#f08a9f', '#d0c9f4', '#7bbff0'];
const skin = ['#f5c092', '#c48867', '#a36252', '#e9ab78', '#ffd5b7', '#9f6555'];
const palettes = {
  floor: ['#3f3e64', '#2b2a45', '#242339', '#666797'],
  wall: ['#746681', '#453a5b', '#605477', '#91799b'],
  glass: ['#456482', '#293f5a', '#49657f', '#7d91ad'],
  wood: ['#b8795c', '#5c424d', '#775268', '#e8a67e'],
  work: ['#7774a9', '#413e69', '#514d7c', '#a8a3d4'],
  plant: ['#648e80', '#385351', '#43696a', '#93bca7'],
  metal: ['#554e78', '#272742', '#363354', '#8d84ad'],
  dark: ['#1c253f', '#13182c', '#20253a', '#413a60'],
  amber: ['#d78a52', '#754644', '#c0654c', '#ffd391'],
};

function sketch(origin, scale) {
  const dot = ([u, v, z]) => [origin[0] + (u - v) * 37 * scale, origin[1] + (u + v) * 17.9 * scale - z * scale];
  const points = (row) => row.map(p => dot(p).map(x => x.toFixed(1)).join(',')).join(' ');
  function poly(row, color, stroke = 'none', width = .7) {
    return `<polygon points="${points(row)}" fill="${color}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }
  function line(a, b, color, width = .7, spec = '') {
    const [x1,y1] = dot(a), [x2,y2] = dot(b);
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${width}" ${spec}/>`;
  }
  function box(u, v, w, d, z, h, palette) {
    const [top, left, right, edge] = palettes[palette] || palette;
    const A = [u, v, z + h], B = [u + w, v, z + h], C = [u + w, v + d, z + h], D = [u, v + d, z + h];
    return poly([D, C, [u+w,v+d,z], [u,v+d,z]], left, edge) +
      poly([B, C, [u+w,v+d,z], [u+w,v,z]], right, edge) + poly([A, B, C, D], top, edge);
  }
  function plant(u, v, z = 0, size = 1) {
    const [x,y] = dot([u, v, z + 17 * size]);
    return box(u-.15, v-.15, .30, .32, z, 8 * size, 'wood') +
      `<g transform="translate(${x} ${y}) scale(${scale * size})"><path d="M0 9Q-1-10-9-16M0 8Q2-10 9-18M0 6V-20" stroke="#86bc91" fill="none"/><ellipse cx="-7" cy="-8" rx="4" ry="9" fill="#346968" transform="rotate(-34 -7 -8)"/><ellipse cx="5" cy="-10" rx="4" ry="9" fill="#55957c" transform="rotate(36 5 -10)"/><ellipse cx="0" cy="-16" rx="3" ry="8" fill="#8eb88c"/></g>`;
  }
  function figure(u, v, z, index, client = false) {
    const [x,y] = dot([u, v, z]);
    const color = peopleColors[index % peopleColors.length];
    const complexion = skin[index % skin.length];
    return `<g transform="translate(${x} ${y}) scale(${scale})"><g class="${client ? 'office-client' : 'office-person'}" style="--delay:${-(index % 8) * .81}s"><ellipse rx="7.6" ry="3.4" cy="0" fill="#161626" opacity=".48"/>
      <path d="M-4-12-3-1m6-11 1 11" stroke="#252841" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M-5-22Q0-27 4-22l2 10q-5 4-11 0Z" fill="${color}" stroke="#17172c" stroke-width=".55"/>
      <path d="M-3-21 0-15l3-6" stroke="#fff3df" stroke-width=".75" fill="none"/>
      <path d="M4-21 7-16m-12-5-2 7" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cy="-27" rx="4" ry="4.7" fill="${complexion}"/><path d="M-4-27q-1-6 4-6 4 0 5 4l-3-1-2 1-3-1Z" fill="${index % 3 === 1 ? '#775749' : '#262135'}"/>
      ${client ? '<rect x="6" y="-15" width="5" height="5" rx="1" fill="#945f4c"/>' : ''}</g></g>`;
  }
  function station(u, v, z, occupied, ai, index, cashStress) {
    const screen = ai ? '#64e8cc' : '#a5a0ef';
    const tone = cashStress ? '#67647e' : occupied ? screen : '#505168';
    return box(u,v,.95,.58,z,13,'metal') + box(u-.05,v-.06,1.06,.67,z+12,4,'wood') +
      box(u+.16,v+.04,.49,.14,z+16,12,['#484160','#292646','#47456b','#817ca4']) +
      poly([[u+.19,v+.19,z+26],[u+.62,v+.19,z+26],[u+.62,v+.19,z+19],[u+.19,v+.19,z+19]], tone, '#252d4d') +
      (occupied ? line([u+.40,v+.193,z+22],[u+.56,v+.193,z+22],'#fff3d1',.7,'class="work-light"') : '') +
      box(u+.33,v+.43,.28,.10,z+16,.8,'metal') +
      box(u+.73,v+.08,.19,.21,z+16,2,index % 2 ? 'work' : 'amber') +
      box(u+.27,v+.68,.36,.31,z,8,'metal') +
      (occupied ? figure(u+.41,v+1.02,z,index) : '');
  }
  function library(u, v, z, width) {
    let layers = box(u,v,width,.28,z,36,'wood');
    for (let h=8; h<33; h+=12) {
      layers += poly([[u+.04,v+.283,z+h+8],[u+width-.04,v+.283,z+h+8],[u+width-.04,v+.283,z+h],[u+.04,v+.283,z+h]], '#392d4a');
      for (let j=.085; j<width-.06; j+=.10) {
        const color = peopleColors[Math.floor(j * 21 + h) % peopleColors.length];
        layers += line([u+j,v+.288,z+h],[u+j,v+.288,z+h+5+(Math.floor(j * 45) % 3)], color, 1.7);
      }
    }
    return layers;
  }
  return { dot, poly, line, box, plant, figure, station, library };
}

function skyline() {
  let view = '';
  const colors = ['#18243c', '#222744', '#1d2745', '#302b52', '#212a47'];
  for (let i = 0; i < 33; i++) {
    const x = i * 26 - 5, width = 18 + (i * 11 % 30), height = 15 + (i * 37 % 105);
    const y = 178 - height - (i < 4 || i > 28 ? 19 : 0);
    view += `<path d="M${x} 189v-${189-y}h${width}v${189-y}Z" fill="${colors[i % colors.length]}" stroke="#394565" stroke-opacity=".36"/>`;
    for (let row = y + 8; row < 166; row += 9) {
      for (let col = x+4; col < x+width-4; col += 8) {
        if ((i + row + col) % 5 < 2) view += `<rect x="${col}" y="${row}" width="2.6" height="2.4" rx=".3" fill="${i%3 ? '#f7ae7d' : '#8baafa'}" opacity="${.20+(col%3)*.1}"/>`;
      }
    }
    if (i % 4 === 1) view += `<path d="M${x+8} ${y}v-11" stroke="#536381"/><circle cx="${x+8}" cy="${y-11}" r="1.1" fill="#ffa794" opacity=".65"/>`;
  }
  return view;
}
const backgroundBuildings = skyline();

export function office({ staff, tools, stage, cases, cashStress, markets }) {
  const u = [7.55, 9.35, 11.15][stage];
  const v = [5.85, 6.4, 7.5][stage];
  const scale = [1.19, 1.02, .91][stage];
  const origin = [420 - (u-v) * 16.5 * scale, [110, 109, 78][stage]];
  const { poly, line, box, plant, figure, station, library } = sketch(origin, scale);

  let floor = box(-.66,-.61,u+1.36,v+1.30,-28,7,'dark') +
    box(-.34,-.34,u+.68,v+.77,-20,10,'metal') + box(0,0,u,v,-10,10,'floor');
  for(let i=.62;i<u;i+=.60) floor += line([i,0,.2],[i,v,.2],'#726994',.58,'opacity=".52"');
  for(let i=.63;i<v;i+=.60) floor += line([0,i,.2],[u,i,.2],'#726994',.58,'opacity=".52"');
  floor += line([-.34,v+.43,-9],[u+.34,v+.43,-9],cashStress?'#986582':'#d08e79',1.6)
    + line([u+.34,0,-9],[u+.34,v+.44,-9],cashStress?'#88638b':'#faab7c',1.7);

  const wallHeight = 56;
  let structure = box(-.22,-.20,u+.22,.23,0,wallHeight,'wall') + box(-.22,0,.22,v*.72,0,wallHeight,'glass');
  for(let i=.24;i<u-.3;i+=.82) {
    const e = Math.min(u-.08,i+.66);
    const color = i < 3 ? 'url(#amberWindow)' : 'url(#blueWindow)';
    structure += poly([[i,.035,12],[e,.035,12],[e,.035,47],[i,.035,47]], color, '#231f38',1.05);
    structure += line([(i+e)/2,.045,12],[(i+e)/2,.045,47],'#a49ab5',.7);
    structure += line([i,.045,32],[e,.045,32],'#a49ab5',.75);
    structure += line([i,.044,44],[e,.044,44],'#e8c4af',.7,'opacity=".6"');
  }
  for(let i=.14;i<v*.70-.28;i+=.64) {
    structure += poly([[.015,i,11],[.015,i+.53,11],[.015,i+.53,49],[.015,i,49]],'url(#blueWindow)','#24233c',1.05);
    structure += line([.021,i,30],[.021,i+.53,30],'#818ca9',.75);
  }
  structure += line([-.22,-.20,wallHeight],[u,-.20,wallHeight],'#ebad8e',1.45) +
    line([-.22,-.20,wallHeight],[-.22,v*.72,wallHeight],'#a9b8e8',1.35);
  structure += library(.70,.14,0,1.34);
  if (stage === 2) {
    const studio = u - 3;
    // Late-game mezzanine with archive, workstation, handrail and low lit stairs.
    structure += box(studio,.34,2.8,1.60,0,22,'glass') +
      library(studio+.13,.46,22,1.23) +
      station(studio+1.48,.58,22,true,tools>0,27,cashStress) +
      plant(u-.43,.61,22,.86) +
      line([studio,1.94,38],[u-.2,1.94,38],'#d1b2ba',1.3);
    for(let step=0;step<5;step++) {
      structure += box(studio+.32,1.96+step*.12,.75,.11,0,20-step*4,'wood') +
        line([studio+.32,1.96+step*.12,21-step*4],[studio+1.07,1.96+step*.12,21-step*4],'#ffbd83',.8);
    }
  } else {
    structure += library(u-1.58,.18,0,1.2);
  }

  const actors = [];
  const desksPerRow = [4,5,6][stage];
  const columns = staff > 18 ? Math.min(desksPerRow + 1, 7) : desksPerRow;
  const rows = stage === 2 ? 4 : 3;
  const desks = Math.min(columns*rows, Math.max(staff, stage === 0 ? 7 : stage === 1 ? 12 : 17));
  for(let i=0;i<desks;i++) {
    const c = i % columns, row = Math.floor(i / columns);
    const a = .65 + c * (u - 2.6) / (columns - 1);
    const back = stage === 2 ? 2.1 : 1.12;
    const b = back + row * (v - back - 1.04) / (rows - 1);
    actors.push([a+b, station(a,b,0,i<staff,tools>0 && i<Math.min(staff,tools*2+2),i,cashStress)]);
  }

  const meetingU = u - 1.52;
  let meeting = poly([[meetingU-.1,.68,.4],[u-.24,.68,.4],[u-.24,3.15,.4],[meetingU-.1,3.15,.4]],'#585479','#c49a9a') +
    box(meetingU+.09,1.33,.83,1.27,0,14,'wood') +
    box(meetingU+.25,1.49,.23,.34,14,2,'work') +
    box(meetingU+.52,2.11,.24,.31,14,1,'amber') +
    plant(u-.39,.55,0,.83) + plant(u-.42,3.11,0,.86);
  for(let i=0;i<Math.min(markets+1,3);i++) meeting += figure(meetingU-.07,1.53+i*.49,0,12+i,true);
  actors.push([meetingU+2.2,meeting]);

  let feature = plant(.28,v-.57,0,1.04) + plant(u-.36,v-.45,0,1.25);
  if (stage) {
    const a = u-1.45, b = v-2.3;
    feature += box(a,b,1.08,1.83,0,3,'metal') +
      box(a+.19,b+.15,.7,1.38,3,19,tools ? 'work' : 'wood') +
      poly([[a+.88,b+.35,19],[a+.88,b+1.39,19],[a+.88,b+1.39,10],[a+.88,b+.35,10]],tools ? '#61deb9' : '#be8171','#cbb4c7') +
      plant(a-.13,b+1.42,0,.9);
    if (stage === 2) {
      feature += box(a-.58,b+.30,.48,.60,0,16,'amber') +
        box(a-.55,b+.34,.44,.50,16,3,'wood') + figure(a+.20,b+1.89,0,24,true);
    }
  }
  actors.push([u+v-1.8,feature]);
  const visitors = Math.min(8, Math.max(1, Math.round(cases / 180)));
  let plaza = box(u*.40,v,2.75,.96,-20,8,'metal') + box(u*.52,v+.28,1.03,.68,-12,4,'wood');
  for(let i=0;i<visitors;i++) {
    plaza += figure(u*.26+i*.59,v+.60+(i%2)*.40,-11,i+2,true);
  }
  return `<svg class="office-svg" viewBox="0 0 840 438" aria-hidden="true" role="presentation">
    <defs>
      <linearGradient id="officeSky" x2="0" y2="1"><stop stop-color="#16152e"/><stop offset=".49" stop-color="#29274d"/><stop offset="1" stop-color="#10172c"/></linearGradient>
      <linearGradient id="officeStreet" x2="0" y2="1"><stop stop-color="#11182e"/><stop offset="1" stop-color="#121322"/></linearGradient>
      <linearGradient id="amberWindow" x2=".5" y2="1"><stop stop-color="#604965"/><stop offset="1" stop-color="#d39073"/></linearGradient>
      <linearGradient id="blueWindow" x2=".78" y2="1"><stop stop-color="#37466c"/><stop offset="1" stop-color="#7a78ab"/></linearGradient>
      <radialGradient id="officeGlow"><stop stop-color="#835ed6" stop-opacity=".37"/><stop offset="1" stop-color="#603d94" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="840" height="438" fill="url(#officeSky)"/>
    <ellipse cx="470" cy="156" rx="490" ry="123" fill="url(#officeGlow)"/>
    <g opacity=".84">${backgroundBuildings}</g>
    <path d="M0 180q210-12 420 2t420-2v258H0Z" fill="url(#officeStreet)"/>
    <path d="M0 207h840m-840 4h840M0 392l370-213m115 2 355 193M0 432l840-53" stroke="#4f4369" opacity=".45"/>
    <ellipse cx="414" cy="346" rx="335" ry="68" fill="url(#officeGlow)" opacity=".8"/>
    <g class="office-diorama" ${cashStress ? 'opacity=".82"' : ''}>
      ${floor}${structure}${actors.sort((a,b)=>a[0]-b[0]).map(actor=>actor[1]).join('')}${plaza}
    </g>
  </svg>`;
}
