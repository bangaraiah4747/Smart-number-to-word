

// Telugu Memory Code Finder
// Complete JavaScript source

const seed = [{"word":"బాలకృష్ణ","code":"4965"},{"word":"ఫ్లవర్స్","code":"496"},{"word":"పల్సర్","code":"496"},{"word":"వైరస్","code":"965"},{"word":"లోకేష్","code":"965"},{"word":"బాల్","code":"49"},{"word":"పిల్ల","code":"49"},{"word":"పులి","code":"49"},{"word":"లారీ","code":"96"},{"word":"వర్షం","code":"96"},{"word":"కోహ్లీ","code":"65"},{"word":"కిస్","code":"65"}];

let db = JSON.parse(localStorage.getItem('tmdb') || 'null') || seed;
let mapping = JSON.parse(localStorage.getItem('tmmapping') || 'null') || {
"0":"అ ఆ ఎ ఏ మ","1":"ఇ ఈ గ ఘ","2":"ఉ ఊ డ త థ",
"3":"జ య ఝ ఋ","4":"బ ప భ ఫ","5":"స ష శ హ ఐ",
"6":"క ఖ ర","7":"చ ట ఛ ఠ ఒ ఓ ఔ","8":"ద ధ న ణ","9":"వ ల ళ"
};

let editing = -1;
const $ = x => document.getElementById(x);
const esc = s => String(s).replace(/[&<>"']/g,c=>({
'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

function saveDB() {
 localStorage.setItem('tmdb',JSON.stringify(db));
}

function find(code) {
 return db.filter(x=>String(x.code)===String(code));
}

const telCon=/^[\u0C15-\u0C39]$/u;
const telIndependent=/^[\u0C05-\u0C14]$/u;
const telMarks=/^[\u0C3E-\u0C4C\u0C55-\u0C56\u0C01-\u0C04\u0C3C\u0C3D]$/u;
const virama='్', anus='ంఃఁ';

const englishMap={
'0':'aim','1':'eg','2':'ud','3':'jyz','4':'bpf',
'5':'hs','6':'krqx','7':'cot','8':'n','9':'vlw'
};

function digitFor(ch) {
 for(const d of Object.keys(mapping)) {
  if(mapping[d].split(/\s+/).includes(ch)) return d;
 }
 return '';
}

function generate(word) {
 let out='',a=[...String(word).normalize('NFC')];
 for(let i=0;i<a.length;i++) {
  let ch=a[i];
  if(/[A-Za-z]/.test(ch)) {
   let d=Object.keys(englishMap).find(k=>englishMap[k].includes(ch.toLowerCase()));
   if(d!==undefined) out+=d;
   continue;
  }
  if(telCon.test(ch)) {
   let d=digitFor(ch);
   if(d) out+=d;
   while(i+1<a.length && a[i+1]===virama) {
    i++;
    if(i+1<a.length && telCon.test(a[i+1])) i++;
    else break;
   }
   while(i+1<a.length && (telMarks.test(a[i+1])||anus.includes(a[i+1]))) i++;
  } else if(telIndependent.test(ch)) {
   let d=digitFor(ch);
   if(d) out+=d;
   while(i+1<a.length&&(telMarks.test(a[i+1])||anus.includes(a[i+1]))) i++;
  }
 }
 return out;
}

function segmentOptions(num,pos) {
 let out=[],seen=new Set();
 for(let end=pos+1;end<=num.length;end++) {
  let code=num.slice(pos,end),matches=find(code);
  for(const m of matches) {
   if(!seen.has(m.word)) {
    seen.add(m.word);
    out.push({code,word:m.word,kind:'word'});
   }
  }
 }
 out.push({code:num[pos],word:num[pos],kind:'digit'});
 return out;
}

function allCombos(num) {
 let out=[],seen=new Set();
 function walk(pos,parts) {
  if(pos===num.length) {
   let key=parts.map(x=>x.kind+':'+x.word+':'+x.code).join('|');
   if(!seen.has(key)) {
    seen.add(key);
    out.push(parts);
   }
   return;
  }
  for(const x of segmentOptions(num,pos)) {
   walk(pos+x.code.length,[...parts,x]);
  }
 }
 walk(0,[]);
 return out;
}

function renderCombo(c) {
 return c.map(x=>`<span class="pill">${x.kind==='word'?esc(x.word):'🔢 '+esc(x.code)} (${esc(x.code)})</span>`).join(' + ');
}

function oneNumber(n) {
 let s='';
 let ex=[...new Map(find(n).map(e=>[e.word,e])).values()];
 if(ex.length) {
  s+=`<div class="group"><b>Direct Match ${esc(n)}</b><br>`;
  s+=ex.map(e=>`<span class="pill">${esc(e.word)}</span>`).join('');
  s+='</div>';
 }

 let matches=[];
 for(let i=0;i<n.length;i++) {
  for(let j=i+1;j<=n.length;j++) {
   let code=n.slice(i,j);
   let m=[...new Map(find(code).map(e=>[e.word,e])).values()];
   if(m.length) matches.push({code,i,m});
  }
 }

 if(matches.length) {
  s+=`<div class="group"><b>All Master List Matches</b>`;
  s+=matches.map(x=>`<div class="line"><span class="code">${x.code}</span> — ${x.m.map(e=>esc(e.word)).join(' / ')}</div>`).join('');
  s+='</div>';
 }

 let cs=allCombos(n);
 const wordLen=c=>c.filter(x=>x.kind==='word').reduce((t,x)=>t+[...x.word].length,0);

 cs.sort((a,b)=>wordLen(b)-wordLen(a) ||
 b.filter(x=>x.kind==='word').length-a.filter(x=>x.kind==='word').length ||
 a.length-b.length);

 let best=cs.filter(c=>c.every(x=>x.kind==='word'));
 if(best.length) {
  s+=`<div class="group"><b>Best Memory Suggestions</b>`;
  s+=best.slice(0,60).map(renderCombo).map(x=>`<div class="line">${x}</div>`).join('');
  s+='</div>';
 }

 s+=`<div class="group"><b>All Possible Combinations (${cs.length})</b>
 <div class="muted">పొడవైన పదాలకు మొదటి ప్రాధాన్యత • Duplicate combinations ఒక్కసారి మాత్రమే</div>`;
 s+=cs.map(renderCombo).map(x=>`<div class="line">${x}</div>`).join('');
 s+='</div>';
 return s;
}

function search() {
 let q=$('q').value.trim(),s='';
 if(!q) {
  $('results').innerHTML='';
  return;
 }
 if(/^[0-9 ]+$/.test(q)) {
  q.split(/\s+/).filter(Boolean).forEach((n,i)=>{
   s+=`<div class="panel"><h3>Group ${i+1}: ${n}</h3>${oneNumber(n)}</div>`;
  });
 } else {
  let ws=db.filter(e=>e.word.toLowerCase().includes(q.toLowerCase()));
  let exact=db.filter(e=>e.word.toLowerCase()===q.toLowerCase());
  let suggested=generate(q);
  s=`<div class="panel"><b>Word Matches</b>
  ${ws.map(e=>`<div class="line">${esc(e.word)} — ${e.code}</div>`).join('')||'<p>Word not found</p>'}
  </div>
  <div class="panel"><b>Formula Suggested Code</b>
  <h2 class="code">${exact.length?exact.map(e=>e.code).join(' / '):(suggested||'—')}</h2></div>`;
 }
 $('results').innerHTML=s;
}

$('q').oninput=search;

$('word').oninput=()=>{
 $('formulaHint').textContent='Formula suggestion: '+(generate($('word').value)||'—');
 if(!$('code').dataset.edited) $('code').value=generate($('word').value);
};

$('code').oninput=()=>$('code').dataset.edited='1';

$('save').onclick=()=>{
 let raw=$('word').value.trim(),c=$('code').value.trim();
 if(!raw) return alert('Word ఇవ్వండి.');

 if(editing>=0) {
  if(!/^[0-9]+$/.test(c)) return alert('Number Code ఇవ్వండి.');
  db[editing]={word:raw,code:c};
  editing=-1;
 } else {
  let words=raw.split(/\s+/).filter(Boolean),added=0;
  for(const w of words) {
   let code=words.length===1?c:generate(w);
   if(!/^[0-9]+$/.test(code))
    return alert('“'+w+'” పదానికి Code తయారు కాలేదు.');
   if(!db.some(x=>x.word===w&&x.code===code)) {
    db.push({word:w,code});
    added++;
   }
  }
  if(!added) {
   alert('ఈ పదాలు ఇప్పటికే Master Listలో ఉన్నాయి.');
   return;
  }
 }

 saveDB();
 $('word').value='';
 $('code').value='';
 delete $('code').dataset.edited;
 $('formTitle').textContent='Add Word';
 $('formulaHint').textContent='Saved to Master List';
 renderList();
};

$('clear').onclick=()=>{
 editing=-1;
 $('word').value='';
 $('code').value='';
 $('formTitle').textContent='Add Word';
 delete $('code').dataset.edited;
};

function renderList() {
 let f=($('filter').value||'').toLowerCase();
 let a=db.filter(e=>e.word.toLowerCase().includes(f)||e.code.includes(f));
 $('items').innerHTML=`<p class="muted">${a.length} entries</p>`+
 a.map(e=>{
  let i=db.indexOf(e);
  return `<div class="row line"><div><b>${esc(e.word)}</b>
  <div class="muted">${e.code}</div></div>
  <div><button class="secondary" onclick="editItem(${i})">Edit</button>
  <button class="danger" onclick="delItem(${i})">Delete</button></div></div>`;
 }).join('');
}

window.editItem=i=>{
 editing=i;
 $('word').value=db[i].word;
 $('code').value=db[i].code;
 $('formTitle').textContent='Edit Entry';
 document.querySelector('[data-page=edit]').click();
};

window.delItem=i=>{
 if(confirm('Delete this entry?')) {
  db.splice(i,1);
  saveDB();
  renderList();
 }
};

$('filter').oninput=renderList;

function show(p) {
 ['search','edit','list','backup'].forEach(x=>
  $(x).classList.toggle('hidden',x!==p)
 );
 document.querySelectorAll('.tab').forEach(b=>
  b.classList.toggle('active',b.dataset.page===p)
 );
 if(p==='list') renderList();
 if(p==='edit') renderMaps();
}

document.querySelectorAll('.tab').forEach(b=>
 b.onclick=()=>show(b.dataset.page)
);

function renderMaps() {
 $('maps').innerHTML=Object.keys(mapping).sort().map(d=>
  `<label>${d}<input data-d="${d}" value="${esc(mapping[d])}"></label>`
 ).join('');
}

$('saveMap').onclick=()=>{
 document.querySelectorAll('[data-d]').forEach(x=>
  mapping[x.dataset.d]=x.value
 );
 localStorage.setItem('tmmapping',JSON.stringify(mapping));
 alert('Formula saved');
};

$('export').onclick=()=>{
 let a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(
  [JSON.stringify({db,mapping},null,2)],
  {type:'application/json'}
 ));
 a.download='telugu-memory-backup.json';
 a.click();
};

$('import').onchange=async e=>{
 try {
  let x=JSON.parse(await e.target.files[0].text());
  db=x.db||x.entries;
  mapping=x.mapping||mapping;
  if(!Array.isArray(db)) throw 0;
  saveDB();
  localStorage.setItem('tmmapping',JSON.stringify(mapping));
  alert('Backup restored');
 } catch(_) {
  alert('Backup file సరైనది కాదు');
 }
};

renderMaps();

if('serviceWorker' in navigator && location.protocol.startsWith('http')) {
 navigator.serviceWorker.register('./sw.js?v=4');
}
