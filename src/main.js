import './style.css';

const key = 'xyndra-demo-v1';
const seed = { samples: [], relationship: 'friends', mode: 'copilot', aiConsent: false, draftSource: 'local', draft: '', incoming: '', selected: 'overview' };
let state;
try { state = {...seed, ...JSON.parse(localStorage.getItem(key) || '{}')}; } catch { state = {...seed}; }
let memoryRows=[];
let memoryRelationship='friends';
const api='http://127.0.0.1:8787';
const persist = () => localStorage.setItem(key, JSON.stringify(state));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clip = (s,n=90) => s.length > n ? s.slice(0,n-1) + '…' : s;
const sentences = texts => texts.flatMap(t => t.split(/\r?\n/).map(x => x.trim()).filter(Boolean));
const emojiRegex = /\p{Extended_Pictographic}/gu;
const stop = new Set('the and you are for with this that have from your just like what when where here there will would could should they them then into its yeah okay ok yes no hey hi hello bro bhai hai han haan kya aur mai main bhi toh to a i me my we our it is of in on at an or as so be do did can'.split(' '));
function profile(){
  const lines = sentences(state.samples);
  const words = lines.join(' ').toLowerCase().match(/[a-z]+/g) || [];
  const unique = words.filter(w => w.length > 2 && !stop.has(w));
  const freq = {}; unique.forEach(w=>freq[w]=(freq[w]||0)+1);
  const common = Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([w])=>w);
  const emojis = (lines.join(' ').match(emojiRegex)||[]);
  const ef={}; emojis.forEach(e=>ef[e]=(ef[e]||0)+1);
  const topEmoji=Object.entries(ef).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';
  const avg = lines.length?Math.round(lines.reduce((n,t)=>n+t.length,0)/lines.length):0;
  return {lines,common,topEmoji,avg,lowercase:lines.length?lines.filter(t=>t[0]===t[0].toLowerCase()).length/lines.length:0,exclamations:lines.filter(t=>t.includes('!')).length,questionMarks:lines.filter(t=>t.includes('?')).length};
}
function compose(msg,relationship,p){
  if(!msg.trim())return 'Enter an incoming message to preview a draft.';
  const m=msg.toLowerCase();
  let intent='general';
  if(/\b(when|time|tomorrow|today|meet|schedule|available|free|tonight)\b/.test(m)) intent='planning';
  else if(/\b(thank|thanks|thx|appreciate)\b/.test(m)) intent='thanks';
  else if(/\b(help|please|could you|can you|need)\b/.test(m)) intent='request';
  else if(/\b(sorry|upset|angry|hurt|serious|emergency)\b/.test(m)) intent='sensitive';
  const responses={
    friends:{general:'haan, bata na',planning:'haan plan karte hain, kya time socha?',thanks:'arey koi na!',request:'haan bhai, bata kya help chahiye',sensitive:'I saw your message. I want to reply properly, give me a little time.'},
    family:{general:'Haan, bolo. Kaise ho?',planning:'Haan, time confirm karke batata hoon.',thanks:'Arey koi baat nahi ❤️',request:'Haan, main dekh kar batata hoon.',sensitive:'I read this. I will talk with you personally soon.'},
    work:{general:'Thanks for the message. I’ll get back to you shortly.',planning:'Happy to coordinate. Could you share a suitable time?',thanks:'You’re welcome!',request:'Thanks for reaching out. Could you share the details?',sensitive:'Thank you for flagging this. I’ll review it carefully and respond personally.'}
  };
  let text=responses[relationship][intent];
  if(p.lines.length && relationship==='friends' && intent!=='sensitive'){
    const sample=p.lines.find(s=>/^(bro|bhai|arey|haan|han|yrr|yaar)\b/i.test(s));
    if(sample && /^(bro|bhai)/i.test(sample))text='bro '+text;
    if(p.topEmoji && p.avg<85 && intent!=='planning' && intent!=='request')text+=' '+p.topEmoji;
    if(p.lowercase>0.65)text=text[0].toLowerCase()+text.slice(1);
  }
  return text;
}
function sidebar(){
return `<aside class="sidebar"><div class="brand"><span class="brand-logo">✦</span><span>Xyndra<small>PERSONAOS / EARLY ACCESS</small></span></div><nav aria-label="Main menu">
${[['overview','◫','Overview'],['personality','✧','Personality DNA'],['copilot','◈','Reply Studio'],['memory','◉','Memory'],['settings','⚙','Privacy & controls']].map(([id,icon,name])=>`<button class="nav ${state.selected===id?'active':''}" data-view="${id}"><span>${icon}</span>${name}</button>`).join('')}</nav><div class="sidebar-bottom"><div class="side-avatar">Y</div><div><strong>Your personal twin</strong><small>Local prototype</small></div><span class="pulse"></span></div></aside>`;
}
function top(title,subtitle){return `<header class="top"><div><span class="eyebrow">YOUR PRIVATE AI SPACE</span><h1>${title}</h1><p>${subtitle}</p></div><div class="status"><span class="pulse"></span> Local AI prototype</div></header>`;}
function overview(p){
return top('Your personality, amplified.','Start teaching Xyndra how you actually talk.')+`
<div class="hero"><div><span class="eyebrow light">INTRODUCING YOUR DIGITAL TWIN</span><h2>Sound like yourself.<br/><em>Even with AI.</em></h2><p>Build a communication profile from messages you choose to share. Nothing is sent to a messaging platform.</p><button class="btn white" data-view="personality">Train your persona <span>↗</span></button></div><div class="orb"><div class="orb-inside">✦</div></div></div>
<section class="stats"><div class="stat"><span>Samples imported</span><strong>${p.lines.length}</strong><small>Explicitly provided</small></div><div class="stat"><span>Average length</span><strong>${p.avg || '—'}${p.avg?' chars':''}</strong><small>Your texting pattern</small></div><div class="stat"><span>Favourite emoji</span><strong>${p.topEmoji || '—'}</strong><small>From your samples</small></div></section>
<div class="columns"><section class="panel"><div class="panel-header"><h3>How Xyndra works</h3><span class="tag">MVP</span></div><div class="step"><span class="number">01</span><div><b>Import selectively</b><p>Paste your own sent messages—don't upload entire private chats.</p></div></div><div class="step"><span class="number">02</span><div><b>Explore your style</b><p>See language patterns, favorite words and emoji use.</p></div></div><div class="step"><span class="number">03</span><div><b>Draft and approve</b><p>Try context-specific reply suggestions in the Reply Studio.</p></div></div></section><section class="panel gradient-panel"><span class="eyebrow">NEXT UP</span><h3>Try your reply twin</h3><p>Your first AI-assisted conversation is just a preview away. Suggestions are never sent automatically.</p><button class="btn dark" data-view="copilot">Open Reply Studio ↗</button></section></div>`;}
function personality(p){
return top('Personality DNA','Teach Xyndra from samples you deliberately select.')+`
<div class="columns equal"><section class="panel"><div class="panel-header"><h3>Import your writing style</h3><span class="tag">On-device</span></div><p class="muted">Enter several messages YOU wrote, one per line. Do not include other people's private messages, phone numbers or sensitive information.</p><label for="samples">Your own message examples</label><textarea id="samples" rows="9" placeholder="bhai kal milte hai 😂&#10;haan bro, kya scene?&#10;arey koi ni yaar"></textarea><div class="actions"><button class="btn primary" id="add-samples">Analyze samples</button><button class="btn outline" id="load-demo">Use demo examples</button></div><p class="note">This is heuristic analysis, not actual AI model training.</p></section>
<section class="panel"><div class="panel-header"><h3>Your style fingerprint</h3><span class="tag">${p.lines.length} samples</span></div><div class="fingerprint"><div class="ring"><strong>${p.lines.length?Math.min(100,p.lines.length*5):0}%</strong><small>Sample goal</small></div><div><span class="eyebrow">TEXTING PROFILE</span><h3>${p.lines.length?'Profile emerging':'No profile yet'}</h3><p class="muted">${p.lines.length?'More sample messages improve basic statistics.':'Import your own samples to begin.'}</p></div></div><div class="metrics"><div><span>Avg. message</span><b>${p.avg || '—'} characters</b></div><div><span>Top emoji</span><b>${p.topEmoji || 'None detected'}</b></div><div><span>Casual lowercase</span><b>${p.lines.length?Math.round(p.lowercase*100)+'%':'—'}</b></div><div><span>Frequent words</span><b>${p.common.map(escapeHTML).join(', ')||'—'}</b></div></div></section></div>
<section class="panel saved"><div class="panel-header"><h3>Stored samples</h3><button class="link-danger" id="clear-samples">Delete all samples</button></div><div class="samples">${p.lines.length?p.lines.slice(-12).map(s=>`<div class="sample">${escapeHTML(clip(s,140))}</div>`).join(''):'<p class="muted">No samples stored yet.</p>'}</div></section>`;}
function copilot(p){
return top('Reply Studio','A relationship-aware draft generator, with you always in control.')+`
<div class="columns equal"><section class="panel"><div class="panel-header"><h3>Conversation context</h3><span class="tag">No auto-send</span></div><label for="relationship">Who are you replying to?</label><select id="relationship"><option value="friends" ${state.relationship==='friends'?'selected':''}>Friend</option><option value="family" ${state.relationship==='family'?'selected':''}>Family</option><option value="work" ${state.relationship==='work'?'selected':''}>Work / professor</option></select><label for="incoming">Incoming message</label><textarea id="incoming" rows="7" placeholder="Bro, are we meeting tonight?">${escapeHTML(state.incoming)}</textarea><label class="privacy-opt"><input type="checkbox" id="ai-consent" ${state.aiConsent?'checked':''}/> Allow this message and writing samples, including saved relationship memories, to be processed by local Ollama.</label><div class="actions"><button class="btn primary" id="generate">Generate AI draft ↗</button><button class="btn outline" id="generate-local">Local template</button></div><p class="note">AI drafts use the optional local backend and require your approval. Local templates work without an API key. Nothing is sent to a messaging platform.</p></section>
<section class="panel"><div class="panel-header"><h3>Suggested reply</h3><span class="tag">Approval required · ${state.draftSource==='ai'?'AI':'Local'}</span></div><div class="chat-area"><div class="chat-in">${escapeHTML(state.incoming || 'Incoming messages appear here…')}</div><div class="chat-out">${escapeHTML(state.draft || 'Your personalized draft will appear here.')}</div></div><div class="actions"><button class="btn outline" id="copy-draft" ${!state.draft?'disabled':''}>Copy draft</button><button class="btn outline" id="edit-draft" ${!state.draft?'disabled':''}>Edit draft</button><button class="btn primary" id="learn-draft" ${!state.draft||!state.draftRelationship?'disabled':''}>Approve & learn</button></div><p class="note">Review carefully before sharing. Suggested text may be incorrect or unsuitable.</p></section></div>`;}
function memoryView(){
return top('Memory','Manage approved writing samples stored on your computer.')+`<section class="panel"><label for="memory-rel">Relationship</label><select id="memory-rel">${['friends','family','work'].map(r=>`<option ${r===memoryRelationship?'selected':''}>${r}</option>`).join('')}</select><label for="memory-text">Your own writing sample</label><textarea id="memory-text" maxlength="500" rows="3"></textarea><div class="actions"><button class="btn primary" id="memory-save">Consent and save sample</button><button class="btn outline" id="memory-refresh">Refresh</button></div><p class="note">Only save your own non-sensitive text. Local database is not encrypted.</p><div class="samples">${memoryRows.map(m=>`<div class="sample">${escapeHTML(m.text)} <button class="link-danger" data-delete-memory="${escapeHTML(m.id)}">Delete</button></div>`).join('')||'No loaded samples.'}</div></section>`;
}
async function refreshMemory(){
 const rel=memoryRelationship;
 try{const res=await fetch(api+'/api/memory?relationship='+encodeURIComponent(rel));const data=await res.json();if(!res.ok)throw Error(data.error);if(rel!==memoryRelationship)return;memoryRows=data.samples;if(state.selected==='memory')render();}catch(e){toast(e.message||'Memory unavailable');}
}
async function saveMemory(text,relationship){
 const res=await fetch(api+'/api/memory',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text,relationship,consent:true})});const data=await res.json();if(!res.ok)throw Error(data.error);return data;
}
function settings(){
return top('Privacy & controls','You own your examples, your style profile and your decisions.')+`
<div class="panel narrow"><h3>Automation permissions</h3><p class="muted">Xyndra's initial release never sends messages to WhatsApp, Instagram or any other service.</p><div class="setting"><div><b>Messaging mode</b><p>Copilot (suggestions only)</p></div><span class="tag">Locked for MVP</span></div><div class="setting"><div><b>Sample storage</b><p>Stored locally in this browser, not encrypted or synced. Clear browser storage to erase it.</p></div><span class="tag">Browser only</span></div><div class="setting"><div><b>AI provider</b><p>Optional local AI server. Samples are only sent if you explicitly opt in to a draft request.</p></div><span class="tag">Offline logic</span></div><div class="setting"><div><b>Erase local data</b><p>Deletes browser data only. Delete database samples separately in Memory.</p></div><button class="btn danger" id="erase-all">Erase everything</button></div></div>`;}
function render(){const p=profile(); document.querySelector('#app').innerHTML=`<div class="layout">${sidebar()}<main class="content">${state.selected==='personality'?personality(p):state.selected==='copilot'?copilot(p):state.selected==='memory'?memoryView():state.selected==='settings'?settings():overview(p)}<footer>XYNDRA / PERSONAOS <span>Designed for privacy • Prototype v0.3</span></footer></main></div><div id="toast" role="status" aria-live="polite"></div>`;bind();}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),2500)}
function bind(){
 document.getElementById('memory-rel')?.addEventListener('change',e=>{memoryRelationship=e.target.value;memoryRows=[];render();refreshMemory()});
 document.getElementById('memory-refresh')?.addEventListener('click',refreshMemory);
 document.getElementById('memory-save')?.addEventListener('click',async()=>{const text=document.getElementById('memory-text').value.trim();if(!text)return toast('Enter a sample.');try{await saveMemory(text,memoryRelationship);await refreshMemory();toast('Sample saved.')}catch(e){toast(e.message)}});
 document.querySelectorAll('[data-delete-memory]').forEach(b=>b.addEventListener('click',async()=>{if(!confirm('Delete this stored sample?'))return;try{const res=await fetch(api+'/api/memory?id='+encodeURIComponent(b.dataset.deleteMemory),{method:'DELETE'});if(!res.ok)throw Error('Delete failed');await refreshMemory();toast('Memory deleted.')}catch(e){toast(e.message)}}));
 document.getElementById('learn-draft')?.addEventListener('click',async()=>{if(!state.draft||!state.draftRelationship)return toast('Generate a new draft first.');if(!confirm('Save this reviewed reply as your own writing sample for '+state.draftRelationship+'?'))return;try{await saveMemory(state.draft,state.draftRelationship);toast('Approved reply saved to memory.')}catch(e){toast(e.message)}});
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{state.selected=b.dataset.view;persist();render();if(state.selected==='memory')refreshMemory()}));
 document.getElementById('add-samples')?.addEventListener('click',()=>{const lines=sentences([document.getElementById('samples').value]).filter(s=>s.length<=1000);if(!lines.length)return toast('Add at least one message.');state.samples.push(...lines);state.samples=state.samples.slice(-500);persist();render();toast('Your style profile has been updated.')});
 document.getElementById('load-demo')?.addEventListener('click',()=>{state.samples=['haan bro kya scene 😂','arey bhai koi na','kal milte hain','yrr this is hilarious 😂','bro tu bata','haan theek hai'].concat(state.samples).slice(0,500);persist();render();toast('Demo samples loaded.')});
 document.getElementById('clear-samples')?.addEventListener('click',()=>{if(!confirm('Delete all imported samples?'))return;state.samples=[];persist();render()});
 document.getElementById('erase-all')?.addEventListener('click',()=>{if(!confirm('Permanently erase all Xyndra data in this browser?'))return;localStorage.removeItem(key);state={...seed};render();toast('Local data erased.')});
 document.getElementById('relationship')?.addEventListener('change',e=>{state.relationship=e.target.value;persist()});
 document.getElementById('incoming')?.addEventListener('input',e=>{state.incoming=e.target.value;persist()});
 document.getElementById('ai-consent')?.addEventListener('change',e=>{state.aiConsent=e.target.checked;persist()});
 document.getElementById('generate-local')?.addEventListener('click',()=>{state.incoming=document.getElementById('incoming').value;state.relationship=document.getElementById('relationship').value;state.draft=compose(state.incoming,state.relationship,profile());state.draftSource='local';state.draftRelationship=state.relationship;persist();render();});
 document.getElementById('generate')?.addEventListener('click',async()=>{
   state.incoming=document.getElementById('incoming').value;state.relationship=document.getElementById('relationship').value;
   state.aiConsent=document.getElementById('ai-consent').checked;persist();
   if(!state.incoming.trim())return toast('Enter an incoming message first.');
   if(!state.aiConsent)return toast('Please opt in before requesting an AI draft.');
   const draftRelationship=state.relationship;const draftIncoming=state.incoming;
   const btn=document.getElementById('generate');btn.disabled=true;btn.textContent='Generating…';
   try{
     const response=await fetch('http://127.0.0.1:8787/api/draft',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:state.incoming,relationship:state.relationship,examples:profile().lines.filter(x=>x.length<=500).slice(-25),consent:true}),signal:AbortSignal.timeout(190000)});
     const data=await response.json();
     if(!response.ok)throw new Error(data.error||'Draft failed.');
     if(state.relationship!==draftRelationship||state.incoming!==draftIncoming){btn.disabled=false;btn.textContent='Generate AI draft ↗';return toast('Context changed; generate again.');}state.draft=data.draft;state.draftRelationship=draftRelationship;state.draftSource='ai';persist();render();toast('AI draft ready for your review.');
   }catch(err){btn.disabled=false;btn.textContent='Generate AI draft ↗';toast(err.name==='TypeError'?'Start the local API with npm run api.':err.message||'AI generation failed.');}
 });
 document.getElementById('copy-draft')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(state.draft);toast('Copied to clipboard.')}catch{toast('Clipboard access unavailable.')}});
 document.getElementById('edit-draft')?.addEventListener('click',()=>{const edited=prompt('Edit your reply before copying:',state.draft);if(edited!==null){state.draft=edited;persist();render();}});
}
render();