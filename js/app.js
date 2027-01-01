const sb=supabase.createClient(CONFIG.url,CONFIG.key);
const CATS=["Roads","Water","Garbage","Streetlights","Parks","Safety","Other"],STAT=["Received","Under review","In progress","Done"];
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const dt=d=>new Date(d).toLocaleDateString(lang+"-IN",{day:"numeric",month:"short",year:"numeric"});
function toast(m){const e=$("#toast");e.classList.toggle("bad",!!m?.message);e.textContent=m?.message||m;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),4000)}
const must=({data,error})=>{if(error)throw error.message;return data};
const some=r=>{if(!must(r).length)throw"You are not allowed to do that."};
let lang=localStorage.getItem("lang")||"en",live,districts=[];
document.documentElement.lang=lang;if(!["en","kn","hi"].includes(lang))lang=document.documentElement.lang="en";

const A={
 async me(){const{data:{session}}=await sb.auth.getSession();if(!session)return null;
  const p=must(await sb.from("profiles").select("*").eq("user_id",session.user.id).maybeSingle());
  return p&&{id:p.user_id,name:p.name||"Citizen",role:p.role}},
 async list(){return must(await sb.from("suggestions").select("*,categories(category_name),profiles(name),admin_responses(response_id,response,created_at)").order("created_at",{ascending:false}))
  .map(r=>({...r,id:r.suggestion_id,category:r.categories?.category_name||"Other",author:r.profiles?.name,responses:r.admin_responses||[]}))},
 async status(id,v){some(await sb.from("suggestions").update({status:v}).eq("suggestion_id",id).select())},
 async respond(id,t){must(await sb.from("admin_responses").insert({suggestion_id:id,response:t}))},
 async delSug(id){some(await sb.from("suggestions").delete().eq("suggestion_id",id).select())},
 async delResp(id){some(await sb.from("admin_responses").delete().eq("response_id",id).select())}
};

function nav(me){$("#nav").innerHTML=`<a class="logo" href="#/">Namma Suchane</a><nav>
 <select id="lang" aria-label="Language"><option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select>${me?
 `<a href="#/${me.role==="admin"?"admin":"dashboard"}">${me.role==="admin"?"Admin panel":"Dashboard"}</a><button class="pill" id="out">${t("logout")}</button>`:
 `<a href="#/login">Log in</a><a class="pill" href="#/register">Sign up</a>`}</nav>`;
 $("#lang").value=lang;$("#lang").onchange=e=>{localStorage.setItem("lang",e.target.value);location.reload()};
 $("#out")?.addEventListener("click",async()=>{await sb.auth.signOut();location.hash="#/";route()})}
const tag=s=>`<span class="tag s-${s.replace(" ","-")}">${s}</span>`;
function card(s,adm,own){return `<article class="card"><div class="row">${tag(s.status)}<small>${esc(s.category)} · ${dt(s.created_at)}${adm?" · "+esc(s.author):""}</small></div>
 <h3 translate="no">${esc(s.title)}</h3><p translate="no">${esc(s.description)}</p><small>${esc([s.address,s.town,tr("Ward number")+" "+s.ward,tr(s.district),s.pincode].join(", "))}</small>${s.latitude?` <a target="_blank" href="https://www.google.com/maps?q=${s.latitude},${s.longitude}">Map</a>`:""}
 <div class="trk" title="${s.status}">${STAT.map((x,i)=>`<i class="${i<=STAT.indexOf(s.status)?"on":""}"></i>`).join("")}</div>
 ${s.responses.map(r=>`<div class="resp"><span><b>Official response:</b> ${esc(r.response)}</span>${adm?`<button class="x" data-delresp="${r.response_id}">Delete reply</button>`:""}</div>`).join("")}
 ${adm?`<div class="adm"><select data-st="${s.id}">${STAT.map(x=>`<option value="${x}" ${x===s.status?"selected":""}>${x}</option>`).join("")}</select><input data-rs="${s.id}" placeholder="Write a response"><button class="mini" data-send="${s.id}">Reply</button></div>`:""}
 ${adm||own?`<button class="del" data-delsug="${s.id}">Delete suggestion</button>`:""}</article>`}

function home(){$("#app").innerHTML=`
<section class="giant"><h1>Namma Suchane</h1><p>Send suggestions to your local government, track every one from Received to Done, and read the official reply.</p><div><a class="btn" href="#/register">Create free account</a><a class="btn alt" href="#/login">Log in</a></div></section>
<section class="scroll"><div class="stage"><div class="scene"><div class="mail">✉️</div><div class="tilt"><div class="cube"><i style="--n:0;--h:215"><b>🛣️</b><span>Roads</span></i><i style="--n:1;--h:190"><b>💧</b><span>Water</span></i><i style="--n:2;--h:130"><b>🗑️</b><span>Garbage</span></i><i style="--n:3;--h:45"><b>💡</b><span>Streetlights</span></i><i style="--n:4;--h:95"><b>🌳</b><span>Parks</span></i><i style="--n:5;--h:350"><b>🛡️</b><span>Safety</span></i><i style="--n:6;--h:270"><b>💬</b><span>Other</span></i><div class="lid" style="clip-path:polygon(71.7% 95.0%,98.7% 61.1%,89.1% 18.8%,50.0% 0.0%,10.9% 18.8%,1.3% 61.1%,28.3% 95.0%)"></div></div></div></div><div class="panels"><div class="on"><b><span>🛣️</span> <span>Roads</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>💧</span> <span>Water</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>🗑️</span> <span>Garbage</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>💡</span> <span>Streetlights</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>🌳</span> <span>Parks</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>🛡️</span> <span>Safety</span></b><a class="btn" href="#/register">Submit a suggestion</a></div><div><b><span>💬</span> <span>Other</span></b><a class="btn" href="#/register">Submit a suggestion</a></div></div></div></section>
<section class="sec"><h2>How it works</h2><ol class="steps"><li><b>Register</b>Verify with a code sent to your email or phone.</li><li><b>Submit a suggestion</b>Pick a category and describe it.</li><li><b>Admin reviews</b>Officials update status and reply.</li><li><b>Track the result</b>Watch your suggestion get fixed.</li></ol></section>`}

function wire(me,reload){
 $("#app").onchange=async e=>{if(!e.target.dataset.st)return;try{await A.status(e.target.dataset.st,e.target.value);toast("Status updated");reload()}catch(x){toast(x)}};
 $("#app").onclick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  try{if(d.send){const v=document.querySelector(`[data-rs="${d.send}"]`).value.trim();if(!v)return toast("Write a response first");await A.respond(d.send,v);toast("Response sent");reload()}
   else if(d.delsug){if(!confirm(tr("Delete this suggestion permanently?")))return;await A.delSug(d.delsug);toast("Suggestion deleted");reload()}
   else if(d.delresp){if(!confirm(tr("Delete this reply?")))return;await A.delResp(d.delresp);toast("Reply deleted");reload()}
  }catch(x){toast(x)}}}


// Code pop-up for email or mobile
function otp({channel,canSwitch,to,send,verify}){return new Promise(resolve=>{
 const d=document.createElement("dialog");d.className="otp";
 d.innerHTML=`<button class="close">×</button><svg width="150" height="96" viewBox="0 0 150 96" aria-hidden="true"><rect x="22" width="124" height="84" rx="12" fill="#fbb040"/><path d="M24 4l60 38 60-38" fill="#fdc77d"/><circle cx="20" cy="34" r="16" fill="none" stroke="#f15a29" stroke-width="11"/><path d="M20 52v34" stroke="#f15a29" stroke-width="10"/><rect x="80" y="54" width="70" height="22" rx="6" fill="#f2f4f4"/><text x="89" y="72" font-size="18" letter-spacing="3">******</text></svg>
 <h3></h3><p>Enter the 6-digit code we sent to</p><p translate="no"><b></b></p><div class="boxes">${"<span></span>".repeat(6)}<input inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="OTP"></div><p class="err"></p>
 <button class="link swap"></button><button class="go">Verify</button><button class="link again">Resend code</button>`;
 const q=x=>d.querySelector(x),input=q("input"),err=q(".err");
 const draw=()=>d.querySelectorAll(".boxes span").forEach((b,i)=>{b.textContent=input.value[i]||"";b.classList.toggle("on",i===Math.min(input.value.length,5))});
 const run=async f=>{err.textContent="";try{await f()}catch(x){err.textContent=x?.message||x}};
 const start=()=>run(async()=>{const mail=channel==="email";input.value="";draw();
  q("h3").textContent=mail?"Verify your email":"Verify your mobile number";q("b").textContent=to(channel);
  q(".swap").textContent=mail?"Verify with mobile instead":"Verify with email instead";await send(channel)});
 const end=ok=>{d.close();d.remove();resolve(ok)};
 input.oninput=()=>{input.value=input.value.replace(/\D/g,"");draw()};
 const go=()=>run(async()=>{await verify(channel,input.value);end(true)});
 input.onkeydown=e=>{if(e.key==="Enter")go()};q(".go").onclick=go;
 q(".again").onclick=start;q(".close").onclick=()=>end(false);d.oncancel=()=>end(false);
 q(".swap").hidden=!canSwitch;q(".swap").onclick=()=>{channel=channel==="email"?"phone":"email";start()};
 document.body.append(d);d.showModal();input.focus();start()})}

// Sign up: one code (email or mobile). Login: password, or a code if left blank
function auth(mode){const reg=mode==="register";
 const inp=(l,n,x)=>`<label>${l}<input name="${n}" ${x}></label>`;
 $("#app").innerHTML=`<form class="authcard" id="af"><h2>${reg?"Create account":"Welcome back"}</h2>
 ${reg?inp("Your name","name",'required maxlength="60"')+inp("Mobile number (10 digits)","phone",'type="tel" required pattern="[6-9][0-9]{9}" maxlength="10"')+inp("Email","email",'type="email" required')+inp("Password","password",'type="password" required minlength="8"')
 :inp("Email or mobile number","id",'required')+inp("Password","password",'type="password"')}
 <button class="btn">${reg?"Send OTP":"Log in"}</button>
 <p><a href="#/${reg?"login":"register"}">${reg?"Log in":"Create an account"}</a></p></form>`;
 const done=async()=>{const me=await A.me();location.hash=me.role==="admin"?"#/admin":"#/dashboard"};
 $("#af").onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector("button"),v=Object.fromEntries(new FormData(e.target));btn.disabled=true;
  const id=(v.id||"").trim(),email=reg?v.email.trim():id,phone="+91"+(reg?v.phone:id);
  const who=c=>c==="email"?{email}:{phone};
  const verify=async(c,token)=>must(await sb.auth.verifyOtp({...who(c),token,type:c==="email"?"email":"sms"}));
  try{
   if(!reg&&v.password){must(await sb.auth.signInWithPassword({...who(id.includes("@")?"email":"phone"),password:v.password}));await done()}
   else{const send=async c=>{
       if(!reg)return must(await sb.auth.signInWithOtp({...who(c),options:{shouldCreateUser:false}}));
       const r=must(await sb.auth.signUp({...who(c),password:v.password,options:{data:{name:v.name.trim(),email,phone:phone.slice(1)}}}));
       if(r.user?.identities?.length===0)throw"Already registered. Please log in."};
     if(await otp({channel:reg||id.includes("@")?"email":"phone",canSwitch:reg,to:c=>who(c)[c],send,verify}))await done()}
  }catch(x){toast(x)}btn.disabled=false}}

// Re-run paint() whenever the database changes
function watch(paint){live=sb.channel("live");
 ["suggestions","admin_responses"].forEach(table=>live.on("postgres_changes",{event:"*",schema:"public",table},()=>{
  if(!document.activeElement?.matches(".adm *"))paint().catch(toast)}));
 live.subscribe()}

async function dash(me){
 districts=must(await sb.from("districts").select().order("name"));
 let point=null;
 const field=(k,n,extra)=>`<label>${t(k)}<input name="${n}" required ${extra}></label>`;
 $("#app").innerHTML=`<section class="wrap"><h2><span>What needs fixing?</span> <span translate="no">${esc(me.name)}</span></h2><div class="stats" id="stats"></div>
 <div class="two"><form class="slip2" id="f">
 <label>${t("category")}<select name="category_id">${CATS.map((c,i)=>`<option value="${i+1}">${c}</option>`).join("")}</select></label>
 ${field("title","title",'minlength="5" maxlength="100"')}
 <label>${t("desc")}<textarea name="description" rows="4" required minlength="10" maxlength="1000"></textarea></label>
 <label>${t("district")}<select name="district" required><option value="">${t("district")}</option>${districts.map(d=>`<option value="${d.name}">${lang==="kn"?d.name_kn:tr(d.name)}</option>`).join("")}</select></label>
 ${field("town","town",'minlength="2" maxlength="80"')}${field("ward","ward",'type="number" min="1" max="999"')}
 ${field("address","address",'minlength="5" maxlength="300"')}${field("pin","pincode",'pattern="5[6-9][0-9]{4}" maxlength="6"')}
 <button type="button" class="btn alt" id="loc">${t("locate")}</button>
 <button class="btn">${t("submit")}</button></form><div id="list"></div></div></section>`;
 const paint=async()=>{const l=await A.list();
  $("#stats").innerHTML=[[l.length,"submitted"],[l.filter(s=>s.status==="Done").length,"resolved"],[l.reduce((a,s)=>a+s.responses.length,0),"responses"]].map(([n,w])=>`<div class="stat"><strong>${n}</strong>${w}</div>`).join("");
  $("#list").innerHTML=l.map(s=>card(s,false,true)).join("")||'<p class="empty">Nothing yet. Your first suggestion starts here.</p>'};
 $("#loc").onclick=()=>navigator.geolocation.getCurrentPosition(p=>{point=p.coords;toast("Location added")},e=>toast(e.message));
 $("#f").onsubmit=async e=>{e.preventDefault();const form=e.target,btn=form.querySelector("button.btn:not(.alt)"),body=Object.fromEntries(new FormData(form));
  Object.assign(body,{category_id:+body.category_id,ward:+body.ward,latitude:point?.latitude,longitude:point?.longitude});
  btn.disabled=true;toast("Sending... the first one can take a minute");
  try{const{data:{session}}=await sb.auth.getSession();
   const res=await fetch(`${CONFIG.api}/suggestions`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${session.access_token}`},body:JSON.stringify(body)});
   if(!res.ok)throw"Could not submit. Check the fields (location must be inside Karnataka).";
   form.reset();point=null;toast(t("done"));await paint()}catch(x){toast(x)}btn.disabled=false};
 wire(me,paint);await paint();watch(paint)}

async function admin(me){
 const bars=rows=>{const m=Math.max(1,...rows.map(r=>r[1]));return rows.map(([n,c])=>`<div class="bar"><span>${n}</span><b style="width:${c/m*100}%"></b><em>${c}</em></div>`).join("")};
 const paint=async()=>{const l=await A.list(),u=must(await sb.from("profiles").select("*"));
  $("#app").innerHTML=`<section class="wrap"><h2>Admin panel</h2>
  <div class="stats">${[[u.length,"users"],[l.length,"total"],[l.filter(s=>s.status==="Done").length,"resolved"]].map(([n,w])=>`<div class="stat"><strong>${n}</strong>${w}</div>`).join("")}</div>
  <div class="bars"><div class="card"><h3>By status</h3>${bars(STAT.map(s=>[s,l.filter(x=>x.status===s).length]))}</div><div class="card"><h3>By category</h3>${bars(CATS.map(c=>[c,l.filter(x=>x.category===c).length]))}</div></div>
  <div class="card"><h3>Registered users</h3><div class="tbl"><table><tr><th>Name</th><th>Email</th><th>Phone</th><th>Suggestions</th></tr>${u.map(p=>`<tr><td>${esc(p.name||"-")}</td><td>${esc(p.email||"-")}</td><td>${esc(p.phone||"-")}</td><td>${l.filter(s=>s.user_id===p.user_id).length}</td></tr>`).join("")}</table></div></div>
  ${l.map(s=>card(s,true)).join("")||'<p class="empty">No submissions yet.</p>'}</section>`};
 wire(me,paint);await paint();watch(paint)}

async function route(){const p=location.hash.slice(2)||"home";$("#app").onchange=$("#app").onclick=null;scrollTo(0,0);
 if(live){sb.removeChannel(live);live=null}
 try{const me=await A.me();nav(me);
  if(me&&p!=="home")return me.role==="admin"?await admin(me):await dash(me);
  if(p==="login"||p==="register")return auth(p);
  if(p!=="home"){location.hash="#/login";return}home()}catch(x){toast(x)}}
addEventListener("hashchange",route);route();
fetch(`${CONFIG.api}/health`).catch(()=>{}); // wake the free Render server early
