'use strict';
const { normalize, contrast, display, criteria, suggest } = Inkshift;
const $ = id => document.getElementById(id);
const presets = [
  ['Alpine', '#354FBA', '#DFE7FF'],
  ['Grove', '#D6EBAB', '#194D40'],
  ['Citrus', '#AE3614', '#FFE1B7'],
  ['Orchid', '#6D3073', '#F6D6F1'],
  ['Graphite', '#E4E6E9', '#282931'],
  ['Lagoon', '#0E6866', '#BEF2EB']
];
const firstPair = presets[0].slice(1);
let pair = firstPair.slice();
let showSaved = false;
let saved = [];
const storageKey = 'inkshift:pairs:v1';
try {
  const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
  saved = data.map(([a,b]) => [normalize(a),normalize(b)]);
} catch { saved = []; }

function icon(id) {
  return '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
}
let timer;
function notify(message) {
  clearTimeout(timer);
  $('toast').textContent = message;
  timer = setTimeout(() => { $('toast').textContent = ''; }, 2600);
}
function storePairs(message) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(saved));
    notify(message);
  } catch { notify('Browser storage is unavailable. Changes last for this session.'); }
  renderDeck();
  reflectSelection();
}
const matches = colors => colors[0] === pair[0] && colors[1] === pair[1];

function reflectSelection() {
  const exists = saved.some(matches);
  $('save').setAttribute('aria-pressed',String(exists));
  $('save').querySelector('span').textContent = exists ? 'Saved' : 'Save pair';
  $('save').title = exists ? 'Remove from saved pairs' : 'Save this pair';
  $('count').textContent = saved.length;
  for (const tile of document.querySelectorAll('.pair')) {
    tile.setAttribute('aria-pressed', String(tile.dataset.colors === pair.join(',')));
  }
}

function renderDeck() {
  $('presets').setAttribute('aria-pressed', String(!showSaved));
  $('saved').setAttribute('aria-pressed', String(showSaved));
  const deck = $('deck');
  deck.replaceChildren();
  const items = showSaved ? saved.map((p,i) => ['Pair '+(i+1),...p]) : presets;
  if (!items.length) deck.innerHTML = '<p class="empty">Select Save pair to keep a combination here.</p>';
  items.forEach(([name,a,b], index) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const button = document.createElement('button');
    button.className = 'pair';
    button.title = a + ' on ' + b;
    button.dataset.colors = [a,b].join(',');
    button.innerHTML = '<span class="swatch" aria-hidden="true" style="color:'+a+';background:'+b+'">Aa</span>'+
      '<span class="caption">'+name+'<small>'+display(contrast(a,b))+':1</small></span>';
    button.onclick = () => setPair([a,b]);
    tile.append(button);
    if (showSaved) {
      const remove = document.createElement('button');
      remove.className = 'icon remove';
      remove.setAttribute('aria-label','Remove '+name);
      remove.innerHTML = icon('cross');
      remove.onclick = () => {
        saved.splice(index,1);
        storePairs('Pair removed');
        (deck.querySelectorAll('.remove')[index] || $('saved')).focus();
      };
      tile.append(remove);
    }
    deck.append(tile);
  });
  reflectSelection();
}

function position(ratio) {
  const ticks = [1,3,4.5,7,21];
  for (let i=1;i<ticks.length;i++) {
    if (ratio <= ticks[i]) return 25 * (i-1 + (ratio-ticks[i-1])/(ticks[i]-ticks[i-1]));
  }
  return 100;
}
function badge(ratio, minimum) {
  const pass = ratio >= minimum;
  return '<td><span title="Minimum '+minimum+':1" class="status '+(pass?'pass':'fail')+'">'+
    icon(pass?'tick':'cross')+(pass?'Pass':'Fail')+'</span></td>';
}
function setPair(colors, editing = '') {
  pair = colors.map(normalize);
  ['fg','bg'].forEach((id,i) => {
    if (editing !== id) $(id).value = pair[i];
    $(id+'Pick').value = pair[i];
    $(id).removeAttribute('aria-invalid');
  });
  $('hint').hidden = true;
  $('preview').style.color = pair[0];
  $('preview').style.background = pair[1];
  $('preview').style.setProperty('--bg',pair[1]);
  const ratio = contrast(...pair);
  $('ratio').textContent = display(ratio);
  $('pointer').style.left = position(ratio)+'%';
  $('ratings').innerHTML = criteria.map(row =>
    '<tr><th scope="row">'+row.label+'</th>'+badge(ratio,row.aa)+badge(ratio,row.aaa)+'</tr>').join('');
  reflectSelection();
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    notify('Copied to clipboard');
  } catch { window.prompt('Select and copy this text:', value); }
}

['fg','bg'].forEach((id,i) => {
  const field = $(id);
  function input(value, editing) {
    const next = pair.slice();
    next[i] = value;
    try { setPair(next,editing); }
    catch {
      field.setAttribute('aria-invalid','true');
      $('hint').hidden = false;
    }
  }
  field.oninput = () => input(field.value,id);
  field.onblur = () => {
    if (field.hasAttribute('aria-invalid')) notify('Invalid hex. Restored the last valid color.');
    setPair(pair);
  };
  field.onkeydown = event => {
    if (event.key === 'Enter') field.blur();
    if (event.key === 'Escape') setPair(pair);
  };
  $(id+'Pick').oninput = e => input(e.target.value);
  $(id+'Copy').onclick = () => copyText(pair[i]);
});
$('reset').onclick = () => setPair(firstPair);
$('swap').onclick = () => setPair([pair[1],pair[0]]);
$('save').onclick = () => {
  const index = saved.findIndex(matches);
  if (index >= 0) saved.splice(index,1);
  else saved.push(pair.slice());
  storePairs(index >= 0 ? 'Pair removed' : 'Pair saved');
};
$('presets').onclick = () => { showSaved = false; renderDeck(); };
$('saved').onclick = () => { showSaved = true; renderDeck(); };

const modal = $('modal');
function openPanel(title, html) {
  $('modalTitle').textContent = title;
  $('content').innerHTML = html;
  modal.showModal();
}
$('close').onclick = () => modal.close();
$('guide').onclick = $('about').onclick = () => openPanel('Reading your results',
  '<p>Choose two colors or paste their hex codes. A higher ratio means more light–dark contrast, from 1:1 for identical colors to 21:1 for black on white.</p>'+
  '<p><b>Normal text</b> needs 4.5:1 for AA and 7:1 for AAA.</p>'+
  '<p><b>Large text</b> needs 3:1 for AA and 4.5:1 for AAA. Large means at least 18 pt (24 CSS px), or 14 pt (about 18.67 CSS px) in bold.</p>'+
  '<p>Results use the full ratio. Displayed values are truncated to two decimals. Only opaque, uniform sRGB color pairs are checked. The illustration is decorative.</p>'+
  '<p>Saved pairs stay in this browser when local storage is available. Export JSON to keep a portable copy.</p>'+
  '<a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" target="_blank" rel="noopener noreferrer">Read the WCAG 2.2 guidance ↗</a>');

$('edit').onclick = () => {
  openPanel('Edit preview text','<label>Headline<input id="headline" maxlength="24"></label>'+
    '<label>Body<textarea id="bodyText" rows="3" maxlength="95"></textarea></label>'+
    '<button id="applyText" class="accent">Update preview</button>');
  $('headline').value = $('sampleTitle').textContent;
  $('bodyText').value = $('sampleBody').textContent;
  $('applyText').onclick = () => {
    $('sampleTitle').textContent = $('headline').value.trim() || 'Alpine air';
    $('sampleBody').textContent = $('bodyText').value.trim() || 'A quiet morning by the lake, before the rest of the world wakes up.';
    modal.close();
  };
};
$('suggest').onclick = () => {
  openPanel('Adjust contrast',
    '<label>Minimum ratio<select id="target"><option value="3">3:1 · Large AA</option><option value="4.5">4.5:1 · Normal AA / Large AAA</option><option value="7">7:1 · Normal AAA</option></select></label>'+
    '<p id="advice"></p><div id="options" style="display:grid;gap:12px"></div>');
  const ratio = contrast(...pair);
  $('target').value = ratio >= 4.5 ? '7' : '4.5';
  function options() {
    const minimum = Number($('target').value);
    const list = $('options');
    list.replaceChildren();
    if (ratio >= minimum) {
      $('advice').textContent = 'This pair already meets your target at '+display(ratio)+':1.';
      return;
    }
    $('advice').textContent = 'Choose a shade to apply it. Each option changes just one color toward black or white.';
    for (const i of [0,1]) {
      const color = suggest(pair[i],pair[1-i],minimum);
      if (!color) continue;
      const next = pair.slice();
      next[i] = color;
      const option = document.createElement('button');
      option.className = 'option';
      option.innerHTML = '<span aria-hidden="true" style="color:'+next[0]+';background:'+next[1]+'">Aa</span><span>'+
        (i?'Background':'Foreground')+'<small>'+color+'</small></span><span>'+display(contrast(...next))+':1</span>';
      option.onclick = () => { setPair(next); modal.close(); };
      list.append(option);
    }
    if (!list.childElementCount) $('advice').textContent = 'Neither color can reach this target alone. Change both colors or try a lower target.';
  }
  $('target').onchange = options;
  options();
};

$('export').onclick = () => {
  openPanel('Export colors',
    '<label>Colors<select id="scope"><option value="current">Current pair</option>'+
    (saved.length ? '<option value="all">All saved pairs ('+saved.length+')</option>' : '')+
    '</select></label><label>Format<select id="format"><option value="css">CSS variables</option><option value="json">JSON for Inkshift CLI</option></select></label>'+
    '<pre id="output"></pre><button id="copyOutput">Copy code</button><button id="downloadFile" class="accent">Download file</button>');
  function refresh() {
    const items = $('scope').value === 'current' ? [pair] : saved;
    const css = items.map(([a,b],i) => {
      const suffix = items.length > 1 ? '-'+(i+1) : '';
      return '  --foreground'+suffix+': '+a+';\n  --background'+suffix+': '+b+';';
    });
    const data = items.map(([foreground,background],i) => ({name:'Pair '+(i+1),foreground,background,minimum:4.5}));
    $('output').textContent = $('format').value === 'css' ? ':root {\n'+css.join('\n')+'\n}' : JSON.stringify(data,null,2);
  }
  $('format').onchange = $('scope').onchange = refresh;
  refresh();
  $('copyOutput').onclick = () => { const val = $('output').textContent; modal.close(); copyText(val); };
  $('downloadFile').onclick = () => {
    const link = document.createElement('a');
    const blob = new Blob([$('output').textContent+'\n'], {type:'text/plain;charset=utf-8'});
    link.href = URL.createObjectURL(blob);
    link.download = 'inkshift.'+$('format').value;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  };
};
renderDeck();
setPair(pair);
