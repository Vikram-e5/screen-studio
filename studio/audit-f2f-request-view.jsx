// F2F (Face-to-Face) Encounter Audit — Request View + detail drawer.
// Mirrors the app's existing Eligibility/Authorization request-view pattern
// (SectionBand host, filter-chip strap, dense grid table, right slide-out
// drawer with accordions) with F2F-audit-specific columns and content.
const { useState: useF } = React;

// Columns/data from Figma frame "Slide 16:9 - 6" (Face To Face Encounter Audit View).
window.__f2fColLayouts = null;
const F2F_SEC = { timely:"Timely Encounter", eligible:"Eligible Practitioners", primary:"Primary HH Reason", homebound:"HomeBound", skilled:"Skilled Services Need", docs:"Documentation & Signature" };
const F2F_PARAMS = [
  ["timely","visitDate","F2F Visit Date","Visit Date"],["timely","w9030","Performed within 90/30 Day Timeframe","90/30 Day"],
  ["eligible","by","F2F Performed By","Performed By"],["eligible","ptype","Provider Type","Provider Type"],
  ["primary","dx","Primary Reason for Home Health","Primary Reason"],["primary","focus","F2F Supports Primary Focus of Care","Focus of Care"],["primary","related","Visit Related to Primary Reason","Related Visit"],
  ["homebound","hb","Homebound Reason","Homebound Reason"],
  ["skilled","sn","Skilled Services Ordered \u2014 SN","SN Ordered"],["skilled","pt","Skilled Services Ordered \u2014 PT","PT Ordered"],
  ["docs","pocattest","Verify F2F attestation statement on Plan Of Care","POC Attestation"],["docs","pocalign","Plan of Care Certification Date Alignment","POC Date Align"],["docs","certdate","Certification Date Check","Cert Date"],["docs","attest","Attestation Statement Check","Attest Stmt"],["docs","signed","Certification Statement Signed and Dated","Signed & Dated"],["docs","match","F2F Encounter Matches Certifying Physician","Matches MD"],
].map((p,i)=>({ k:"p"+String(i+1).padStart(2,"0"), sec:p[0], id:p[1], label:p[2], short:p[3] }));
const F2F_PARAM_FAIL = { timely:["w9030"], eligible:["ptype"], primary:["related"], homebound:["hb"], skilled:["pt"], docs:["pocattest","signed"] };
const F2F_COLS = [
  { key:"name", label:"Name", grid:"minmax(120px,1.3fr)" },
  { key:"mrn", label:"MRN", grid:"minmax(118px,1.2fr)" },
  { key:"branch", label:"Branch", grid:"minmax(56px,.6fr)" },
  { key:"refSrc", label:"Referral Source", grid:"minmax(78px,.8fr)" },
  { key:"soc", label:"SOC", grid:"minmax(66px,.7fr)" },
  { key:"trigger", label:"Audit Trigger", grid:"minmax(76px,.8fr)" },
  { key:"auditDate", label:"Audit Date", grid:"minmax(70px,.75fr)" },
  { key:"encounter", label:"F2F Encounter Date", grid:"minmax(84px,.85fr)", align:"center" },
  { key:"due", label:"F2F Encounter Due Date", grid:"minmax(96px,.9fr)", align:"center", info:true },
  { key:"remain", label:"Days Remaining", grid:"minmax(100px,.95fr)", align:"center", info:true },
  { key:"ehr", label:"EHR Sync", grid:"58px", align:"center" },
  ...F2F_PARAMS.map(p=>({ key:p.k, label:p.short, grid:"84px", align:"center", group:F2F_SEC[p.sec], full:p.label })),
  { key:"at", label:"AT Status", grid:"62px", align:"center" },
  { key:"auditor", label:"Auditor", grid:"minmax(84px,.85fr)", align:"center" },
  { key:"req", label:"F2F Requirements Met?", grid:"150px", align:"center" },
  { key:"fu", label:"Follow-up", grid:"140px", align:"center" },
  { key:"details", label:"View Details", grid:"72px", align:"center" },
  { key:"reviewed", label:"Reviewed?", grid:"70px", align:"center" },
  { key:"rerun", label:"Audit rerun count", grid:"96px", align:"center" },
  { key:"ehrUpd", label:"EHR Update", grid:"84px", align:"center", info:true },
];
const F2F_GRID = F2F_COLS.map(c=>c.grid).join(" ");

const f2fRows = [
  { name:"Margaret Harper", mrn:"40831927554", branch:"THA", refSrc:"Facility", soc:"08/18/26", trigger:"485", auditDate:"08/12/25", encounter:"08/05/26", due:"09/04/26", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"E5 Agent", req:"Met", harper:true },
  { name:"Marvin Mckinney", mrn:"B6100062245601", branch:"Bcode", refSrc:"Institution", soc:"07/08/25", trigger:"485", auditDate:"08/11/25", encounter:"07/15/25", due:"08/07/25", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"E5 Agent", req:"Met" },
  { name:"Rachel Martin", mrn:"B6789012345685", branch:"Bcode", refSrc:"Institution", soc:"06/26/25", trigger:"Pre-Bill", auditDate:"08/11/25", encounter:"07/11/25", due:"07/26/25", remain:"15 days left", remainKind:"warn", ehr:true, at:"incomplete", auditor:"E5 Agent", req:"Not Met" },
  { name:"John Doe", mrn:"B6100054445634", branch:"Bcode", refSrc:"Institution", soc:"08/08/25", trigger:"Pre-Bill", auditDate:"08/10/25", encounter:"07/10/25", due:"09/07/25", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"E5 Agent", req:"Met" },
  { name:"John Peel", mrn:"B6789012345685", branch:"Bcode", refSrc:"Community", soc:"06/26/25", trigger:"485", auditDate:"08/10/25", encounter:"07/01/25", due:"07/26/25", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"Fiona Gallagher", req:"Met", source:"override" },
  { name:"Kena White", mrn:"B6789012345678", branch:"Bcode", refSrc:"Institution", soc:"08/05/25", trigger:"Referral", auditDate:"08/10/25", encounter:"07/07/25", due:"09/04/25", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"E5 Agent", req:"Met" },
  { name:"William Peel", mrn:"B6789012345685", branch:"Bcode", refSrc:"Institution", soc:"07/12/25", trigger:"485", auditDate:"08/07/25", encounter:"07/27/25", due:"08/12/25", remain:"01 day left", remainKind:"danger", ehr:true, at:"incomplete", auditor:"Ethan Hunt", req:"Not Met" },
  { name:"Sarah Lee", mrn:"B6789012345720", branch:"Bcode", refSrc:"Institution", soc:"08/09/25", trigger:"Referral", auditDate:"08/07/25", encounter:"07/08/25", due:"09/08/25", remain:"Closed", remainKind:"closed", ehr:false, at:"complete", auditor:"E5 Agent", req:"Met" },
  { name:"Joseph Dyan", mrn:"B6100054445634", branch:"Bcode", refSrc:"Community", soc:"05/18/25", trigger:"Pre-Bill", auditDate:"08/07/25", encounter:"—", due:"06/17/25", remain:"Past Due", remainKind:"danger", ehr:true, at:"inprogress", auditor:"Ethan Hunt", req:"Not Met" },
  { name:"Harry Jacobs", mrn:"B6789012345685", branch:"Bcode", refSrc:"Institution", soc:"05/01/25", trigger:"485", auditDate:"07/05/25", encounter:"06/03/25", due:"06/04/25", remain:"Closed", remainKind:"closed", ehr:true, at:"complete", auditor:"E5 Agent", req:"Met" },
  { name:"Tiger White", mrn:"B6789012345678", branch:"Bcode", refSrc:"Institution", soc:"06/06/25", trigger:"SOC", auditDate:"06/06/25", encounter:"—", due:"—", remain:"—", remainKind:"none", ehr:false, at:"incomplete", auditor:"Ethan Hunt", req:"Exception" },
  { name:"Singh Rajiv", mrn:"B6789012345720", branch:"Bcode", refSrc:"Community", soc:"06/06/25", trigger:"Referral", auditDate:"06/10/25", encounter:"—", due:"—", remain:"—", remainKind:"none", ehr:false, at:"inprogress", auditor:"Auditor", req:"Exception" },
  { name:"Dolores Kemp", mrn:"B6100062245733", branch:"Bcode", refSrc:"Institution", soc:"08/04/25", trigger:"485", auditDate:"", encounter:"", due:"", remain:"", remainKind:"none", ehr:null, at:"inprogress", auditor:"E5 Agent", req:"485 Delayed" },
  { name:"Franklin Ames", mrn:"B6789012345902", branch:"Bcode", refSrc:"Community", soc:"08/06/25", trigger:"485", auditDate:"", encounter:"", due:"", remain:"", remainKind:"none", ehr:null, at:"incomplete", auditor:"E5 Agent", req:"485 Delayed" },
];
function f2fBizOf(r) { return r.req==="485 Delayed" ? "delayed" : r.req==="Met" ? "met" : r.req==="Not Met" ? "unmet" : "exception"; }
function f2fParamStatus(r) {
  const biz = f2fBizOf(r);
  if (biz==="delayed" || biz==="exception") return null;
  const fails = biz==="unmet" ? f2fFailKeys(r) : [];
  return F2F_PARAMS.map(p=> fails.indexOf(p.sec)>=0 && (F2F_PARAM_FAIL[p.sec]||[]).indexOf(p.id)>=0 ? "unmet" : "met");
}
function f2fKey(r) { return r.mrn+"|"+r.name+"|"+r.auditDate; }
const F2F_OVS = (()=>{ try { return JSON.parse(localStorage.getItem("__f2fOverrides")||"{}"); } catch(e){ return {}; } })(); const F2F_OVL = new Set();
function f2fSetOv(r, v) { F2F_OVS[f2fKey(r)] = v; try { localStorage.setItem("__f2fOverrides", JSON.stringify(F2F_OVS)); } catch(e){} F2F_OVL.forEach(f=>f()); }
function useF2FOv() { const [,s] = useF(0); React.useEffect(()=>{ const f=()=>s(x=>x+1); F2F_OVL.add(f); return ()=>{ F2F_OVL.delete(f); }; },[]); }
function f2fEff(r) { const o = r && F2F_OVS[f2fKey(r)]; return o && r.req!=="485 Delayed" ? { ...r, req:o, source:"override" } : r; }

function F2FFilterChip({ label, onRemove }) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:10,background:"#f4f6f9",border:"1px solid #d8dee6",borderRadius:6,padding:"6px 10px",font:"400 12px/16px Roboto",color:"#334155",whiteSpace:"nowrap",flexShrink:0}}>
      {label}
      {onRemove && <span onClick={onRemove} style={{cursor:"pointer",color:"#94a3b8",fontWeight:600}}>×</span>}
    </span>
  );
}

function F2FFilterStrap({ onOpenFilters }) {
  const [chips, setChips] = useF([{ id:"req", label:"F2F Requirements: All" }, { id:"status", label:"Status: Open" }]);
  return (
    <div style={{background:"rgba(163,203,255,.28)",padding:"10px 32px",display:"flex",alignItems:"center",gap:14}}>
      <span style={{fontSize:14,color:"#6660A6",flexShrink:0}}>▽</span>
      <div className="chip-scroll" style={{display:"flex",alignItems:"center",gap:14,flexWrap:"nowrap",overflowX:"auto",flex:"1 1 auto",minWidth:0}}>
        {chips.map(c=>(<F2FFilterChip key={c.id} label={c.label} onRemove={()=>setChips(l=>l.filter(x=>x.id!==c.id))} />))}
      </div>
      <button type="button" onClick={onOpenFilters} style={{background:"transparent",border:"none",color:"#6660A6",font:"500 13px/18px Roboto",cursor:"pointer",padding:"5px 4px",flexShrink:0}}>+ Add More Filters</button>
      <input placeholder="Search patient, MRN…" style={{width:220,height:32,borderRadius:6,border:"1px solid #cbd5e1",padding:"0 12px",font:"400 13px/18px Roboto",flexShrink:0}} />
    </div>
  );
}

function SparkleBadge() {
  const star = (size, fill) => (
    <path d="M12 2c.6 3.2 1.2 4.6 2 5.5.9.9 2.3 1.5 5.5 2-3.2.6-4.6 1.2-5.5 2-.9.9-1.5 2.3-2 5.5-.6-3.2-1.2-4.6-2-5.5-.9-.9-2.3-1.5-5.5-2 3.2-.6 4.6-1.2 5.5-2 .9-.9 1.5-2.3 2-5.5z" fill={fill}/>
  );
  return (
    <span style={{position:"absolute",top:-9,right:-9,width:22,height:22}}>
      <svg width="22" height="22" viewBox="0 0 24 24">{star(24,"#F5B92B")}</svg>
      <svg width="11" height="11" viewBox="0 0 24 24" style={{position:"absolute",bottom:-3,left:-4}}>{star(24,"#39A6E0")}</svg>
    </span>
  );
}

function ReqMetPill({ status }) {
  const met = status === "Met";
  return (
    <span style={{position:"relative",display:"inline-flex",justifySelf:"center",background:met?"#EAF9EA":"#FDEDEC",border:`1px solid ${met?"#8fd19e":"#f3b4ae"}`,borderRadius:6,padding:"5px 22px",font:"400 13px/18px Roboto",color:met?"#2E7D32":"#C0392B",textDecoration:"underline"}}>
      {status}
      <SparkleBadge />
    </span>
  );
}

function DaysRemainingPill({ text, kind }) {
  if (kind === "closed") {
    return <span style={{display:"inline-flex",justifySelf:"center",background:"#EFFCEF",color:"#3E9F4A",borderRadius:4,padding:"4px 14px",font:"400 12px/16px Roboto"}}>{text}</span>;
  }
  const bg = kind === "warn" ? "#E9A227" : "#C0392B";
  return <span style={{display:"inline-flex",justifySelf:"center",background:bg,color:"#fff",borderRadius:4,padding:"4px 14px",font:"500 12px/16px Roboto",whiteSpace:"nowrap"}}>{text}</span>;
}

function ThumbsUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M7 22h11a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2.5l1-4.5a1.8 1.8 0 0 0-1.8-2.3c-.5 0-1 .2-1.3.6L9 11H7v11z" fill="#8C97A6"/>
      <rect x="2" y="11" width="4" height="11" rx="1" fill="#8C97A6"/>
    </svg>
  );
}

const F2F_STATUS = [
  { id:"all",       label:"All Patients",         color:"#155F82" },
  { id:"met",       label:"Requirements Met",     color:"#16a34a", caret:true },
  { id:"unmet",     label:"Requirements Not Met", color:"#dc2626", caret:true },
  { id:"exception", label:"Exceptions",           color:"#D7A718" },
  { id:"delayed",   label:"485 Delayed",          color:"#E9572A", divider:true },
];

// ── Notes & Follow-up store (shared by grid triggers and slider; persisted per row) ──
const FU_ME = { id:"jm", name:"Jordan M.", ini:"JM" };
const FU_PEOPLE = ["Jordan M.","E5 Agent","Fiona Gallagher","Ethan Hunt"];
const fuListeners = new Set();
const fuDay = (d)=>{ const x=new Date(); x.setDate(x.getDate()+d); return x.toISOString().slice(0,10); };
const fuLoad = ()=>{ try { const s=JSON.parse(localStorage.getItem("__f2fNotesFU")||"null"); if (s) return s; } catch(e){}
  const mk=(r,n,fu)=>({ rowId:f2fKey(r), notes:n, followups:fu });
  const rs=f2fRows; const t=Date.now();
  const o={};
  [ mk(f2fRows.find(r=>r.name==="Rachel Martin"),[{id:"n1",text:"Encounter note not signed by physician. Requested signature via fax.",author:"Ethan Hunt",at:t-26*3600e3},{id:"n2",text:"Agency confirmed F2F visit on 07/11; awaiting documentation.",author:FU_ME.name,at:t-3*3600e3}],[{id:"f1",text:"Call physician office for signed F2F",due:fuDay(-2),assignee:"Ethan Hunt",priority:"High",done:false},{id:"f2",text:"Re-run audit after upload",due:fuDay(3),assignee:FU_ME.name,priority:"Medium",done:true}]),
    mk(f2fRows.find(r=>r.name==="William Peel"),[{id:"n3",text:"1 day left — escalated to branch manager.",author:"E5 Agent",at:t-5*3600e3}],[{id:"f3",text:"Confirm encounter date with clinician",due:fuDay(0),assignee:"E5 Agent",priority:"High",done:false}]),
    mk(f2fRows.find(r=>r.name==="Joseph Dyan"),[],[{id:"f4",text:"Obtain F2F attestation",due:fuDay(-9),assignee:"Fiona Gallagher",priority:"Medium",done:true}]) ].forEach(x=>{ o[x.rowId]=x; });
  return o; };
let fuData = fuLoad();
const fuSave = ()=>{ try { localStorage.setItem("__f2fNotesFU", JSON.stringify(fuData)); } catch(e){} fuListeners.forEach(l=>l()); };
const fuGet = (k)=>fuData[k] || { rowId:k, notes:[], followups:[] };
const fuUpdate = (k, fn)=>{ fuData = { ...fuData, [k]: fn(fuGet(k)) }; fuSave(); };
function useFU() { const [,s]=useF(0); React.useEffect(()=>{ const l=()=>s(v=>v+1); fuListeners.add(l); return ()=>fuListeners.delete(l); },[]); }
const fuStatus = (d)=>{ const o=d.followups.filter(x=>!x.done); if(!d.followups.length) return null; const td=fuDay(0); if(o.some(x=>x.due && x.due<td)) return "Overdue"; if(o.some(x=>x.due===td)) return "Due today"; return o.length?"Open":"Done"; };
const FU_CHIP = { "Overdue":["#CF1322","#FFF4F4","#f5c2c2"], "Due today":["#a37a06","#FFF8E6","#f1d58a"], "Open":["#2563eb","#eff6ff","#bfdbfe"], "Done":["#3E9F4A","#EFFCEF","#c3e6c6"] };
const fuRel = (t)=>{ const m=Math.round((Date.now()-t)/60000); if(m<1) return "just now"; if(m<60) return m+"m ago"; const h=Math.round(m/60); if(h<24) return h+"h ago"; const d=Math.round(h/24); return d+"d ago"; };
const fuFmt = (d)=>{ if(!d) return "No date"; const [y,m,dd]=d.split("-"); return m+"/"+dd+"/"+y.slice(2); };
const f2fFuMatch = (r,vals)=>{ const st=r.fuStatus||f2fFuStatus(r); const due=f2fFuDue(r); return vals.some(v=>{ if(!String(v).startsWith("Custom: ")) return v===st; if(!due) return false; const [a,b]=v.slice(8).split(" – "); const A=window.fuParse(a), B=window.fuParse(b), D=window.fuParse(fuFmt(due)); return D>=A && D<=B; }); };
const f2fFuStatus = (r)=>{ const d=f2fFuDue(r); if(!d) return "No Follow-up"; const t=fuDay(0); if(d<t) return "Overdue"; if(d===t) return "Due Today"; return d<=fuDay(7)?"Next 7 Days":"Later"; };
const f2fFuDue = (r)=>{ const o=fuGet(f2fKey(r)).followups.filter(x=>x.due && !x.done).map(x=>x.due).sort()[0]; return o||""; };
function F2FFollowCell({ r, active, onOpen }) {
  const d = fuGet(f2fKey(r)); const open = d.followups.filter(x=>x.due && !x.done).map(x=>x.due).sort(); const all = d.followups.filter(x=>x.due).map(x=>x.due).sort();
  const _td = new Date(fuDay(0)).getTime(); const _dist = x=>x.due ? Math.abs(new Date(x.due).getTime()-_td) : 1e15;
  const latest = d.followups.filter(x=>!x.done).sort((p,q)=>(_dist(p)-_dist(q)) || ((p.due||"")<(q.due||"")?-1:1) || ((q.at||0)-(p.at||0)))[0]; const date = latest ? (latest.due||null) : null; const over = latest && !latest.done && latest.due && latest.due < fuDay(0);
  const n = d.notes.length + d.followups.length;
  const last = [...d.notes.map(x=>({n:x.author,at:x.at||0})), ...d.followups.map(x=>({n:x.by||x.assignee,at:x.at||0}))].filter(x=>x.n).sort((p,q)=>q.at-p.at)[0];
  const who = latest ? (latest.by||latest.assignee||FU_ME.name) : FU_ME.name; const ini = who.split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  if (!latest) return <button type="button" data-fu-trigger="1" aria-haspopup="dialog" aria-label={"Add follow-up for "+r.name} onClick={(e)=>{ e.stopPropagation(); window.__fuAdd=true; onOpen(r, e.currentTarget); }} style={{border:"none",background:"none",cursor:"pointer",font:"500 12px/16px Roboto",color:"#94a3b8",padding:"6px 10px"}}>Add follow-up</button>;
  const [y,m,dd] = (date||fuDay(0)).split("-");
  return (
    <button type="button" data-fu-trigger="1" aria-haspopup="dialog" aria-label={"Notes and follow-up for "+r.name} title={d.followups.length+" follow-up"+(d.followups.length===1?"":"s")} onClick={(e)=>{ e.stopPropagation(); window.__fuAdd=false; onOpen(r, e.currentTarget); }}
      style={{display:"inline-flex",alignItems:"center",gap:8,height:28,padding:"0 10px",border:"1px solid "+(active?"#2563eb":"#bfdbfe"),borderRadius:4,background:"#eff6ff",cursor:"pointer",font:"500 12px/16px Roboto",color:over?"#CF1322":"#a37a06",whiteSpace:"nowrap"}}>
      <span title={"Last edited by "+who} style={{width:20,height:20,borderRadius:"50%",background:who===FU_ME.name?"#C6A78F":"#94a3b8",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"500 10px/1 Roboto",flexShrink:0}}>{ini}</span>
      {date ? m+"/"+dd+"/"+y.slice(2) : "No date"}
    </button>
  );
}
const FU_REASONS = ["Add practitioner in EHR","Obtain signature","Correct data in EHR","Obtain or replace document","Other"];
const FU_RULES = ["Encounter within 30 days of SOC","Encounter within 90 days prior to SOC","Performed by allowed practitioner","Physician signed & dated","Clinical findings support homebound"];
const fuIso = (d)=>{ if(!d) return ""; return d; };
const fuDt = (t)=>{ const x=new Date(t); const p=n=>String(n).padStart(2,"0"); return p(x.getMonth()+1)+"/"+p(x.getDate())+"/"+String(x.getFullYear()).slice(2)+" "+p(x.getHours()%12||12)+":"+p(x.getMinutes())+" "+(x.getHours()<12?"AM":"PM"); };
const FU_W = 600;
function F2FFollowTable({ k, d, onEdit, locked }) {
  const hasOpen = d.followups.some(x=>!x.done); const td = fuDay(0);
  const G = onEdit ? "132px minmax(0,1fr) 92px 100px 84px 44px" : "132px minmax(0,1fr) 92px 100px 104px";
  const hc = {font:"500 12px/16px Roboto",color:"#475569"}; const cc = {font:"400 12px/16px Roboto",color:"#1f2937",minWidth:0};
  const upd=(id,p)=>fuUpdate(k,y=>({...y,followups:y.followups.map(z=>z.id===id?{...z,...p}:z)}));
  const rows = d.followups.slice().sort((a,b)=>(a.done-b.done)||((b.at||0)-(a.at||0)));
  return (
    <div onClick={e=>e.stopPropagation()} aria-disabled={!!locked} style={{border:"1px solid #e2e8f0",borderRadius:6,background:"#fff",overflow:"hidden",width:"100%",boxSizing:"border-box",opacity:locked?0.45:1,pointerEvents:locked?"none":"auto",filter:locked?"grayscale(0.4)":"none",transition:"opacity .15s"}}>
      <div style={{display:"grid",gridTemplateColumns:G,gap:8,alignItems:"center",padding:"10px 12px",background:"#f8fafc",borderBottom:"1px solid #e2e8f0"}}>
        <span style={hc}>Created Date & Time</span><span style={hc}>Notes</span><span style={hc}>Followup Date</span><span style={hc}>Created by</span><span style={{...hc,textAlign:"center"}}>Action</span>{onEdit && <span></span>}
      </div>
      {rows.map((x,i)=>{ const over=!x.done && x.due && x.due<td; return (
        <div key={x.id} style={{display:"grid",gridTemplateColumns:G,gap:8,alignItems:"center",padding:"10px 12px",borderTop:i?"1px solid #eef0f3":"none",opacity:x.done?0.65:1}}>
          <span style={cc}>{fuDt(x.at||Date.now())}</span>
          <span style={{...cc,whiteSpace:"pre-wrap",wordBreak:"break-word",textDecoration:x.done?"line-through":"none"}}>{x.text}</span>
          <span style={{...cc,color:over?"#CF1322":"#1f2937",fontWeight:over?500:400}}>{x.due?fuFmt(x.due):"—"}</span>
          <span style={cc}>{x.by||x.assignee||"—"}</span>
          <span style={{display:"flex",justifyContent:"center",alignItems:"center",gap:6}}>
            <button type="button" onClick={()=>upd(x.id,{done:!x.done})} style={{height:26,padding:"0 10px",borderRadius:4,border:"1px solid "+(x.done?"#1677FF":"#3E9F4A"),background:"#fff",color:x.done?"#1677FF":"#237a30",font:"500 12px/16px Roboto",cursor:"pointer",whiteSpace:"nowrap"}}>{x.done?"Reopen":"Close"}</button>
          </span>
          {onEdit && <span style={{display:"flex",justifyContent:"center"}}>{!x.done && <button type="button" title="Edit follow-up date" aria-label="Edit follow-up date" onClick={()=>onEdit(x)} style={{flexShrink:0,display:"inline-flex",alignItems:"center",justifyContent:"center",width:26,height:26,padding:0,border:"1px solid #bfdbfe",borderRadius:4,background:"#fff",color:"#2563eb",cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z"/></svg></button>}</span>}
        </div>); })}
    </div>
  );
}
function F2FNotesSlider({ row, onClose, persist }) {
  useFU();
  const key = f2fKey(row); const d = fuGet(key);
  const [tab, setTab] = useF("fu");
  const _ef = window.__fuEdit ? d.followups.find(x=>x.id===window.__fuEdit) : null;
  const [editId, setEditId] = useF(_ef?_ef.id:null);
  const [text, setText] = useF(_ef?_ef.text:"");
  const [adding, setAdding] = useF(!!_ef || d.followups.length===0 || (!!window.__fuAdd && !d.followups.some(x=>!x.done))); const [reason, setReason] = useF(""); const [other, setOther] = useF(""); const [rule, setRule] = useF(""); const [asg, setAsg] = useF(FU_ME.name); const [due, setDue] = useF(_ef&&_ef.due?_ef.due:"");
  const ref = React.useRef(null); const closeRef = React.useRef(null);
  React.useEffect(()=>{
    window.__fuEdit=null; const prev = window.__fuTrigger; closeRef.current && closeRef.current.focus();
    const esc=(e)=>{ if(e.key==="Escape"){ e.stopPropagation(); onClose(); } };
    const down=(e)=>{ if(persist) return; if(ref.current && !ref.current.contains(e.target) && !(e.target.closest && e.target.closest("[data-fu-trigger]"))) onClose(); };
    document.addEventListener("keydown",esc,true); document.addEventListener("mousedown",down);
    return ()=>{ document.removeEventListener("keydown",esc,true); document.removeEventListener("mousedown",down); try{ prev && prev.focus && prev.focus(); }catch(_){} };
  },[]);
  const lbl = {font:"500 12px/16px Roboto",color:"#334155",marginBottom:4,display:"block"};
  const inp = {height:32,border:"1px solid #cbd5e1",borderRadius:4,padding:"0 8px",font:"400 13px/18px Roboto",color:"#0f172a",outline:"none",background:"#fff",boxSizing:"border-box",minWidth:0,width:"100%"};
  const nm = (n)=>n===FU_ME.name?"You":n;
  const addNote=()=>{ const t=text.trim(); if(!t) return; fuUpdate(key,x=>({...x,notes:[...x.notes,{id:"n"+Date.now(),text:t,author:FU_ME.name,at:Date.now()}]})); setText(""); };
  const txt = text.trim();
  const addFu=()=>{ if(!txt || !due) return; if(editId){ fuUpdate(key,x=>({...x,followups:x.followups.map(z=>z.id===editId?{...z,text:txt,due,by:FU_ME.name}:z)})); setEditId(null); setText(""); setDue(""); setAdding(false); return; } fuUpdate(key,x=>({...x,followups:[{id:"f"+Date.now(),text:txt,due,assignee:FU_ME.name,by:FU_ME.name,at:Date.now(),done:false},...x.followups]})); setText(""); setDue(""); setAdding(false); };
  const upd=(id,p)=>fuUpdate(key,y=>({...y,followups:y.followups.map(z=>z.id===id?{...z,...p,by:FU_ME.name}:z)}));
  const td = fuDay(0); const hasOpen = d.followups.some(x=>!x.done);
  const fus = d.followups.slice().sort((a,b)=>(a.done-b.done)||((b.at||0)-(a.at||0)));
  const avatar = (n)=><span style={{width:28,height:28,borderRadius:"50%",background:n===FU_ME.name?"#C6A78F":"#cbd5e1",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"500 10px Roboto",flexShrink:0}}>{n===FU_ME.name?"You":n.split(" ").map(w=>w[0]).join("").slice(0,2)}</span>;
  const pill=(n,on)=><span style={{minWidth:18,height:18,padding:"0 6px",boxSizing:"border-box",borderRadius:9,background:on?"#1677FF":"#cbd5e1",color:"#fff",font:"500 11px/18px Roboto",textAlign:"center"}}>{n}</span>;
  const ico=<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3.5 1.5h6l3 3v10h-9z" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round"/><path d="M9.5 1.5v3h3M5.5 8h5M5.5 10.5h5" stroke="#334155" strokeWidth="1.2" strokeLinecap="round"/></svg>;
  return ReactDOM.createPortal(
    <React.Fragment>
      <div style={{position:"fixed",inset:0,zIndex:880,background:"rgba(15,23,42,0.10)",pointerEvents:"none"}}></div>
      <div ref={ref} role="dialog" aria-modal="false" aria-label={"Notes and follow-up — "+row.name} style={{position:"fixed",top:0,right:0,bottom:0,width:FU_W,maxWidth:"100vw",background:"#fff",zIndex:persist?1100:881,display:"flex",flexDirection:"column",borderLeft:"1px solid #e5e7eb",animation:"docsSlide .22s cubic-bezier(0.32,0.72,0,1)"}}>
        <style>{"@keyframes docsSlide { from { transform: translateX(100%); } to { transform: translateX(0); } }"}</style>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8,minWidth:0}}>
            {ico}
            <span style={{font:"500 14px/20px Roboto",color:"#1f2937",whiteSpace:"nowrap"}}>Follow-up</span>
            <span style={{minWidth:20,height:20,padding:"0 7px",boxSizing:"border-box",borderRadius:10,background:"#1c2d42",color:"#fff",font:"500 11px/20px Roboto",textAlign:"center"}}>{d.followups.length}</span>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" style={{width:32,height:32,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",cursor:"pointer",font:"400 14px/14px Roboto"}}>✕</button>
        </div>
        <div style={{flex:1,minHeight:0,overflowY:"auto",padding:16,display:"flex",flexDirection:"column",gap:16}}>
          {!adding && <button type="button" onClick={()=>setAdding(true)} style={{alignSelf:"flex-start",height:32,padding:"0 16px",borderRadius:4,border:"1px solid #1677FF",background:"#fff",cursor:"pointer",font:"500 13px/18px Roboto",color:"#1677FF"}}>Add follow-up</button>}
          {adding && <div style={{background:"#f5f9ff",border:"1px solid #d6e4f5",borderRadius:8,padding:12,display:"flex",flexDirection:"column",gap:8}}>
            <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Write a note…" rows={3} style={{border:"1px solid #d0d7e2",borderRadius:4,padding:"8px 10px",font:"400 13px/18px Roboto",color:"#1f2937",outline:"none",resize:"vertical",width:"100%",boxSizing:"border-box",background:"#fff"}} />
            <span style={{font:"400 11px/14px Roboto",color:"#64748b"}}>{editId?"Edit follow-up date":"Follow-up date"} <span style={{color:"#ef4444"}}>*</span></span>
            <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
              <input type="date" value={due} onChange={e=>setDue(e.target.value)} style={{...inp,width:140}} />
              <span style={{display:"flex",gap:8}}>
                <button type="button" onClick={()=>{ setText(""); setDue(""); setEditId(null); if(d.followups.length) setAdding(false); else onClose(); }} style={{height:32,padding:"0 16px",border:"1px solid #d0d7e2",borderRadius:4,background:"#fff",color:"#1f2937",font:"500 13px/18px Roboto",cursor:"pointer"}}>Cancel</button>
                <button type="button" disabled={!txt||!due} onClick={addFu} style={{height:32,padding:"0 16px",border:"none",borderRadius:4,background:(txt&&due)?"#1677FF":"#c7d3e3",color:"#fff",font:"500 13px/18px Roboto",cursor:(txt&&due)?"pointer":"not-allowed"}}>{editId?"Update":"Save Note"}</button>
              </span>
            </div>
          </div>}
          {d.followups.length===0 ? <div style={{padding:"12px 0",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8"}}>No follow-ups scheduled.</div> : <F2FFollowTable k={key} d={d} locked={!!editId} onEdit={(x)=>{ setEditId(x.id); setText(x.text||""); setDue(x.due||""); setAdding(true); }} />}
        </div>
      </div>
    </React.Fragment>, document.body);
}
const F2F_CRIT = { timely:"Timely Encounter", eligible:"Eligible Practitioners", primary:"Primary HH Reason", homebound:"HomeBound", skilled:"Skilled Services Need", docs:"Documentation & Signature" };
const F2F_FAILS = { "Rachel Martin":["timely","docs"], "William Peel":["timely","eligible","docs"], "Joseph Dyan":["primary"] };
const f2fFailKeys = (r)=> r.req==="Not Met" ? (F2F_FAILS[r.name]||["homebound"]) : [];
const f2fReasons = (r)=> f2fFailKeys(r).map(k=>F2F_CRIT[k]);
function F2FFailCell({ r }) {
  const [hov,setHov] = useF(null);
  React.useEffect(()=>{ if(!hov) return; const c=()=>setHov(null); window.addEventListener("scroll",c,true); return ()=>window.removeEventListener("scroll",c,true); },[hov]);
  const list = f2fReasons(r);
  if (!list.length) return <span style={{font:"400 12px/16px Roboto",color:"#94a3b8"}}>—</span>;
  const flag = <svg width="12" height="12" viewBox="0 0 16 16" fill="none" style={{flexShrink:0}}><path d="M3.5 14V2.5M3.5 3h8l-1.8 3 1.8 3h-8" fill="#fecaca" stroke="#CF1322" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"/></svg>;
  const tag = (t,i)=><span key={i} style={{display:"inline-flex",alignItems:"center",gap:5,minWidth:0,flex:"0 1 auto",overflow:"hidden",boxSizing:"border-box",height:24,padding:"0 8px",border:"1px solid #f5c2c2",borderRadius:4,background:"#FFF4F4",color:"#CF1322",font:"500 12px/16px Roboto",whiteSpace:"nowrap"}}>{flag}<span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{t}</span></span>;
  return (
    <div onMouseEnter={(e)=>setHov(e.currentTarget.getBoundingClientRect())} onMouseLeave={()=>setHov(null)} style={{display:"flex",alignItems:"center",gap:6,minWidth:0,width:"100%"}}>
      {tag(list[0],0)}
      {list.length>1 && <span style={{flex:"none",font:"500 12px/16px Roboto",color:"#CF1322",whiteSpace:"nowrap",cursor:"default"}}>+{list.length-1} more</span>}
      {hov && list.length>1 && <div style={{position:"fixed",top:hov.bottom+4,left:hov.left,zIndex:900,background:"#fff",border:"1px solid #e5e7eb",borderRadius:6,boxShadow:"0 8px 24px rgba(15,23,42,.15)",padding:8,display:"flex",flexDirection:"column",gap:6,alignItems:"flex-start"}}>{list.map(tag)}</div>}
    </div>
  );
}
function F2FDelayedTag() {
  return <span style={{display:"inline-flex",alignItems:"center",border:"1px solid #f5b8a3",borderRadius:5,padding:"5px 12px",font:"500 12px/16px Roboto",color:"#B7401A",background:"#FEF1EC",whiteSpace:"nowrap"}}>485 Delayed</span>;
}
function F2FExceptionTag() {
  return <span style={{display:"inline-flex",alignItems:"center",gap:5,border:"1px solid #f1d58a",borderRadius:5,padding:"5px 12px",font:"500 12px/16px Roboto",color:"#a37a06",background:"#FFF8E6"}}>Exception</span>;
}

const F2F_W = { ...Object.fromEntries(F2F_PARAMS.map(p=>[p.k,84])), name:150, mrn:140, branch:72, refSrc:112, soc:82, trigger:100, auditDate:92, encounter:116, due:136, remain:124, ehr:72, at:72, auditor:124, req:176, fail:200, fu:150, details:92, reviewed:96, rerun:104, ehrUpd:104 };
const F2F_DEFAULT_LAYOUT = { order: ["name","mrn","branch","refSrc","soc","trigger","auditDate","encounter","due","remain","auditor","rerun","ehr",...F2F_PARAMS.map(p=>p.k),"fail","req","fu","details","reviewed","at","ehrUpd"], hidden:{}, frozen:2, frozenR:6 };
const f2fEffLayout = (L)=>({ ...L, frozen:(L.frozen==null?2:L.frozen), frozenR:((L.frozenR==null||L.frozenR<6)?6:L.frozenR) });
function f2fLayoutCols(layout, result) {
  const L = layout || F2F_DEFAULT_LAYOUT;
  let base = L.order.slice(); if (base.indexOf("fail")<0) { const ri = base.indexOf("req"); base.splice(ri<0?base.length:ri+1,0,"fail"); } if (base.indexOf("fu")<0) { const di = base.indexOf("details"); base.splice(di<0?base.length:di,0,"fu"); }
  if (base.indexOf("p01")<0) { let fi = base.indexOf("fail"); if (fi<0) fi = base.indexOf("req"); base.splice(fi<0?base.length:fi,0,...F2F_PARAMS.map(p=>p.k)); }
  let order = base.concat(F2F_COLS.map(c=>c.key).filter(k=>base.indexOf(k)<0));
  const PK = F2F_PARAMS.map(p=>p.k);
  if (result) order = ["name","mrn",...PK,"req",...order.filter(k=>k!=="name"&&k!=="mrn"&&k!=="req"&&PK.indexOf(k)<0)];
  const by = F2F_COLS.reduce((m,c)=>(m[c.key]=c,m),{});
  const vis = k=>by[k] && !(L.hidden||{})[k] && (result ? (k!=="details"&&k!=="ehrUpd") : PK.indexOf(k)<0);
  const out = order.filter(vis).map(k=>({ ...by[k], w:F2F_W[k] }));
  const fz = result?2:(L.frozen==null?2:L.frozen), fr = result?0:((L.frozenR==null||L.frozenR<6)?6:L.frozenR);
  out.frozen = order.slice(0,fz).filter(vis).length;
  out.frozenR = fr ? order.slice(-fr).filter(vis).length : 0;
  return out;
}
const f2fDiv = (cols,i)=>{ if(!cols[i].group) return null; const L="1px solid #c3cddb"; return { alignSelf:"stretch", display:"flex", alignItems:"center", justifyContent:"center", borderLeft:L, borderRight:(i===cols.length-1||!cols[i+1].group)?L:undefined }; };
const f2fGrid = (cols)=>cols.map(c=>c.w+"px").join(" ");
const f2fW = (cols)=>cols.reduce((a,c)=>a+c.w,0)+(cols.length-1)*8+24;
const f2fSticky = (cols, i, pad, head) => {
  const F = cols.frozen||0, FR = cols.frozenR||0, bg = head?"#f8fafc":"#fff", z = head?9:5;
  if (FR && i>=cols.length-FR && i>=F) {
    let r = pad; for (let k=i+1;k<cols.length;k++) r += cols[k].w+8;
    const f = [ i===cols.length-1 ? `${pad+8}px 0 0 0 ${bg}` : `8px 0 0 0 ${bg}`, `-8px 0 0 0 ${bg}` ];
    if (i===cols.length-FR) f.push("-12px 0 9px -7px rgba(15,23,42,0.18)");
    return { position:"sticky", right:r, zIndex:z, alignSelf:"stretch", background:bg, boxShadow:f.join(", ") };
  }
  if (i<0 || i>=F) return null;
  let l = 0; for (let k=0;k<i;k++) l += cols[k].w+8;
  const f = [ i===0 ? `-${pad+8}px 0 0 0 ${bg}` : `-8px 0 0 0 ${bg}`, `8px 0 0 0 ${bg}` ];
  if (i===F-1) f.push("12px 0 9px -7px rgba(15,23,42,0.18)");
  return { position:"sticky", left:l, zIndex:z, alignSelf:"stretch", background:bg, boxShadow:f.join(", ") };
};

function f2fSummary(r) {
  const fk = f2fFailKeys(r), hp = !!r.harper, fail = r.req !== "Met";
  if (hp) return F2F_HP_CARDS.map(c=>({ title:c.title, sub:c.sub, bad:c.status!=="pass" }));
  const bad = (k)=>fk.includes(k);
  return [
    { title:"Timely Encounter", sub:(r.encounter||"07/15/25")+" | Performed within 90/30 day timeframe", bad:bad("timely") },
    { title:"Eligible Practitioners", sub:"Dr. John Smith | MD", bad:bad("eligible") },
    { title:"Primary HH Reason", sub:"I44.0: Chronic obstructive pulmonary disease with acute lower respiratory infection", bad:bad("primary") },
    { title:"HomeBound", sub:fail&&bad("homebound")?"No Reason Found":"Considerable and taxing effort required to leave home", bad:fail&&bad("homebound") },
    { title:"Skilled Services Need", sub:"Skilled nursing 2x/week | Respiratory assessment and management", bad:bad("skilled") },
    { title:"Documentation & Signature", sub:"Clinic | Signed by MD | Initial | Need for skilled services", bad:bad("docs") },
  ];
}
function F2FSummaryTip({ r, rect }) {
  const items = f2fSummary(r);
  const W = 470, left = Math.max(12, Math.min(window.innerWidth - W - 12, rect.left + rect.width/2 - W/2));
  const below = rect.bottom + 8 + 400 < window.innerHeight; const top = below ? rect.bottom + 8 : Math.max(12, rect.top - 8 - 392);
  return ReactDOM.createPortal(
    <div style={{position:"fixed",left,top,width:W,boxSizing:"border-box",background:"#fff",borderRadius:12,boxShadow:"0 6px 24px rgba(0,0,0,.2)",padding:"14px 22px 10px",zIndex:3000,pointerEvents:"none"}}>
      {items.map((it,i)=>(<div key={it.title} style={{display:"flex",alignItems:"center",gap:14,padding:"9px 0"}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{font:"500 15px/20px Roboto",color:"rgba(0,0,0,.85)"}}>{it.title}</div>
          <div style={{font:"400 12px/17px Roboto",color:"rgba(0,0,0,.6)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{it.sub}</div>
        </div>
        <F2FStatusIcon status={it.bad?"fail":"pass"} />
      </div>))}
    </div>, document.body);
}
const F2FTableRow = React.memo(function F2FTableRow({ r, cols, onView, reviewed, onReviewed, onFollow, fuActive, linkName }) {
  useFU(); useF2FOv(); r = f2fEff(r);
  const [rerunExtra, setRerunExtra] = React.useState(0); const [tipRect, setTipRect] = React.useState(null);
  const cell = (align)=>({ font:"500 12px/16px Roboto", color:"#333333", textAlign:align||"left", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" });
  const R = window.__resources||{};
  const atSrc = r.at==="complete" ? (R.atCompleted||"icons/at-completed.png") : r.at==="inprogress" ? (R.atInProgress||"icons/at-in-progress.png") : (R.atNeedsAttention||"icons/at-needs-attention.png");
  const atLabel = r.at==="complete" ? "Complete" : r.at==="inprogress" ? "In Progress" : "Needs Attention";
  const biz = f2fBizOf(r);
  const delayed = biz==="delayed";
  const M = {
    name: <div style={cell()} title={r.name}>{linkName && !(f2fBizOf(r)==="delayed") ? <a href="#" onClick={(ev)=>{ev.preventDefault(); onView&&onView(r);}} style={{color:"#2563eb",textDecoration:"none",font:"500 12px/16px Roboto"}} style-hover={{textDecoration:"underline"}}>{r.name}</a> : r.name}</div>,
    mrn: <div style={cell()}>{r.mrn}</div>,
    branch: <div style={cell()}>{r.branch}</div>,
    refSrc: <div style={cell()}>{r.refSrc}</div>,
    soc: <div style={cell()}>{r.soc}</div>,
    trigger: <div style={cell()}>{r.trigger}</div>,
    auditDate: <div style={cell()}>{delayed ? "" : r.auditDate}</div>,
    encounter: <div style={cell("center")}>{delayed ? "" : r.encounter}</div>,
    due: <div style={cell("center")}>{delayed ? "" : r.due}</div>,
    remain: <div style={{display:"flex",justifyContent:"center"}}>{delayed ? null : r.remainKind==="none" ? <span style={cell("center")}>—</span> : <DaysRemainingPill text={r.remain} kind={r.remainKind} />}</div>,
    ehr: <div style={{display:"flex",justifyContent:"center"}}>
        {delayed ? <span style={{...cell("center"),color:"#64748b"}}>-</span> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none">{r.ehr
          ? <path d="M20 6L9 17l-5-5" stroke="#3E9F4A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
          : <path d="M18 6L6 18M6 6l12 12" stroke="#E9572A" strokeWidth="2.6" strokeLinecap="round"/>}
        </svg>}
      </div>,
    ehrUpd: <div style={{display:"flex",justifyContent:"center"}}>
        {delayed ? <span style={{...cell("center"),color:"#64748b"}}>-</span> : r.ehr
          ? <span title="EHR up to date" aria-disabled="true" style={{display:"inline-flex",width:26,height:26,cursor:"not-allowed"}}><svg width="26" height="26" viewBox="0 0 26 26" fill="none"><rect x="1" y="1" width="24" height="24" rx="12" stroke="#BFBFBF" strokeWidth="2"/><path d="M9.52918 11.5293C9.46051 11.603 9.37771 11.6621 9.28571 11.7031C9.19372 11.7441 9.0944 11.7662 8.9937 11.7679C8.893 11.7697 8.79297 11.7512 8.69958 11.7135C8.60619 11.6757 8.52136 11.6196 8.45014 11.5484C8.37892 11.4772 8.32278 11.3923 8.28505 11.2989C8.24733 11.2055 8.22881 11.1055 8.23059 11.0048C8.23236 10.9041 8.2544 10.8048 8.2954 10.7128C8.33639 10.6208 8.39549 10.538 8.46918 10.4693L12.4692 6.46934C12.6098 6.32889 12.8004 6.25 12.9992 6.25C13.1979 6.25 13.3886 6.32889 13.5292 6.46934L17.5292 10.4693C17.6029 10.538 17.662 10.6208 17.703 10.7128C17.7439 10.8048 17.766 10.9041 17.7678 11.0048C17.7695 11.1055 17.751 11.2055 17.7133 11.2989C17.6756 11.3923 17.6194 11.4772 17.5482 11.5484C17.477 11.6196 17.3922 11.6757 17.2988 11.7135C17.2054 11.7512 17.1054 11.7697 17.0047 11.7679C16.904 11.7662 16.8046 11.7441 16.7126 11.7031C16.6206 11.6621 16.5378 11.603 16.4692 11.5293L13.7492 8.80934V18.4993C13.7492 18.6983 13.6702 18.889 13.5295 19.0297C13.3889 19.1703 13.1981 19.2493 12.9992 19.2493C12.8003 19.2493 12.6095 19.1703 12.4688 19.0297C12.3282 18.889 12.2492 18.6983 12.2492 18.4993V8.80934L9.52918 11.5293Z" fill="#BFBFBF"/></svg></span>
          : <button type="button" title="Update EHR" aria-label="Update EHR" style={{display:"inline-flex",width:26,height:26,padding:0,border:"none",background:"transparent",cursor:"pointer",borderRadius:"50%"}} style-hover={{opacity:.75}}><svg width="26" height="26" viewBox="0 0 26 26" fill="none"><rect x="1" y="1" width="24" height="24" rx="12" stroke="#007AFF" strokeWidth="2"/><path d="M9.52918 11.5293C9.46051 11.603 9.37771 11.6621 9.28571 11.7031C9.19372 11.7441 9.0944 11.7662 8.9937 11.7679C8.893 11.7697 8.79297 11.7512 8.69958 11.7135C8.60619 11.6757 8.52136 11.6196 8.45014 11.5484C8.37892 11.4772 8.32278 11.3923 8.28505 11.2989C8.24733 11.2055 8.22881 11.1055 8.23059 11.0048C8.23236 10.9041 8.2544 10.8048 8.2954 10.7128C8.33639 10.6208 8.39549 10.538 8.46918 10.4693L12.4692 6.46934C12.6098 6.32889 12.8004 6.25 12.9992 6.25C13.1979 6.25 13.3886 6.32889 13.5292 6.46934L17.5292 10.4693C17.6029 10.538 17.662 10.6208 17.703 10.7128C17.7439 10.8048 17.766 10.9041 17.7678 11.0048C17.7695 11.1055 17.751 11.2055 17.7133 11.2989C17.6756 11.3923 17.6194 11.4772 17.5482 11.5484C17.477 11.6196 17.3922 11.6757 17.2988 11.7135C17.2054 11.7512 17.1054 11.7697 17.0047 11.7679C16.904 11.7662 16.8046 11.7441 16.7126 11.7031C16.6206 11.6621 16.5378 11.603 16.4692 11.5293L13.7492 8.80934V18.4993C13.7492 18.6983 13.6702 18.889 13.5295 19.0297C13.3889 19.1703 13.1981 19.2493 12.9992 19.2493C12.8003 19.2493 12.6095 19.1703 12.4688 19.0297C12.3282 18.889 12.2492 18.6983 12.2492 18.4993V8.80934L9.52918 11.5293Z" fill="#007AFF"/></svg></button>}
      </div>,
    rerun: (()=>{ const base = biz==="met" ? 0 : (String(r.mrn||"").split("").reduce((a,ch)=>a+ch.charCodeAt(0),0) % 3), n = base + rerunExtra;
      return <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
        <span title={n+(n===1?" rerun":" reruns")+" so far"} style={{minWidth:24,height:22,padding:"0 6px",boxSizing:"border-box",borderRadius:10,background:n?"#E6F4FF":"#f1f5f9",color:n?"#1677FF":"#94a3b8",font:"500 12px/22px Roboto",textAlign:"center"}}>{String(n).padStart(2,"0")}</span>
      </div>; })(),
    at: <div style={{display:"flex",justifyContent:"center"}}><img title={atLabel} src={atSrc} alt={atLabel} style={{width:18,height:18,objectFit:"contain"}} /></div>,
    auditor: <div style={{...cell("center"),whiteSpace:"normal"}}>{r.auditor}</div>,
    req: <div onMouseEnter={(!linkName&&!delayed&&biz!=="exception")?(e=>setTipRect(e.currentTarget.getBoundingClientRect())):undefined} onMouseLeave={()=>setTipRect(null)} style={{display:"flex",justifyContent:"center"}}>{delayed ? <F2FDelayedTag /> : biz==="exception" ? <F2FExceptionTag /> : <PBComplianceCell met={biz==="met"} source={r.source||"ai"} />}{tipRect && <F2FSummaryTip r={r} rect={tipRect} />}</div>,
    fail: <div style={{display:"flex",alignItems:"center",minWidth:0,overflow:"hidden"}}><F2FFailCell r={r} /></div>,
    fu: <div style={{display:"flex",justifyContent:"center"}}><F2FFollowCell r={r} active={fuActive} onOpen={onFollow} /></div>,
    details: <div style={cell("center")}>
        {delayed
          ? <span aria-disabled="true" title="Unavailable until the 485 is received" style={{color:"#b0b0b0",font:"500 12px/16px Roboto",cursor:"not-allowed"}}>View Details</span>
          : <a href="#" onClick={(e)=>{e.preventDefault(); onView&&onView(r);}} style={{color:"#2563eb",font:"500 12px/16px Roboto",textDecoration:"none"}}>View Details</a>}
      </div>,
    reviewed: <div style={cell("center")}>
        <span role="checkbox" aria-checked={!!reviewed} tabIndex={0} onClick={()=>onReviewed&&onReviewed()} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:`1px solid ${reviewed?"#2563eb":"#d8d8d8"}`,borderRadius:3,background:reviewed?"#2563eb":"#fff",cursor:"pointer"}}>
          {reviewed && <span style={{color:"#fff",fontSize:11,lineHeight:1,fontWeight:700}}>✓</span>}
        </span>
      </div>,
  };
  const ps = f2fParamStatus(r);
  F2F_PARAMS.forEach((p,i)=>{ const s = ps ? ps[i] : null; M[p.k] = s ? <div style={{display:"flex",justifyContent:"center"}} title={p.label+" \u2014 "+(s==="met"?"Met":"Unmet")}><PBMatchPill value={s==="met"?"Met":"Unmet"} /></div> : <div style={{...cell("center"),color:"#94a3b8"}}>\u2014</div>; });
  const fd = fuGet(f2fKey(r)); const openFu = fd.followups.filter(x=>!x.done); const expanded = false;
  return (
    <div style={{marginBottom:8}}>
    <div style={{display:"grid",gridTemplateColumns:f2fGrid(cols),alignItems:"center",height:66,padding:"0 11px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:0,boxShadow:"0 1px 2px rgba(15,23,42,0.03)",background:fuActive?"#f5f9ff":"#fff",gap:8,outline:fuActive?"1px solid #93c5fd":"none"}}>
      {cols.map((c,i)=>{ const st=f2fSticky(cols,i,11); return React.cloneElement(M[c.key],{ key:c.key, style:{ ...(st?{display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start"}:null), ...M[c.key].props.style, ...(f2fDiv(cols,i)||{}), ...(st||{}) } }); })}
    </div>
    {expanded && <div style={{position:"sticky",left:0,width:"100%",maxWidth:"calc(100vw - 96px)",boxSizing:"border-box",padding:"8px 0 4px 0"}}><F2FFollowTable k={f2fKey(r)} d={{...fd,followups:openFu}} /></div>}
    </div>
  );
});

function F2FAuditTable({ linkName, rows: rowsIn, cols, onView, reviewed, onReviewed, onSettings, onFollow, fuKey }) {
  const [sk, setSk] = React.useState(null); const [sd, setSd] = React.useState("asc");
  const NOSORT = ["details","reviewed","ehr","at","req","ehrUpd","rerun"];
  const onSortCol = (k)=>{ if(sk===k) setSd(d=>d==="asc"?"desc":"asc"); else { setSk(k); setSd("asc"); } };
  const rows = React.useMemo(()=>{
    if(!sk) return rowsIn;
    const pi = F2F_PARAMS.findIndex(p=>p.k===sk);
    const val = (r)=>{ if(pi>=0){ const ps=f2fParamStatus(f2fEff(r)); const s=ps?ps[pi]:null; return s==="met"?0:s?1:2; } const v=r[sk]; return v==null?"":v; };
    const out=[...rowsIn].sort((a,b)=>{ const x=val(a), y=val(b); const c = typeof x==="number"&&typeof y==="number" ? x-y : String(x).localeCompare(String(y),undefined,{numeric:true}); return sd==="asc"?c:-c; });
    return out;
  },[rowsIn,sk,sd]);
  return (
    <div style={{padding:"0 24px 24px"}}>
      <div className="ws-scrollbody ws-hscroll" style={{overflow:"auto",maxHeight:"calc(100vh - 330px)",minHeight:320}}>
      <div style={{width:f2fW(cols)}}>
        <div style={{position:"sticky",top:0,zIndex:20,marginBottom:8,background:"#f8fafc"}}>
        {cols.some(c=>c.group) && <div style={{display:"grid",gridTemplateColumns:f2fGrid(cols),gap:8,padding:"6px 12px 0",background:"#f8fafc"}}>
          {(()=>{ const out=[]; for(let i=0;i<cols.length;i++){ const g=cols[i].group; if(!g){ out.push(<div key={"b"+i} style={{gridColumn:String(i+1),...(f2fSticky(cols,i,12,true)||{})}}></div>); continue; } let j=i; while(j+1<cols.length && cols[j+1].group===g) j++; out.push(<div key={"b"+i} style={{gridColumn:(i+1)+" / span "+(j-i+1),height:26,display:"flex",alignItems:"center",justifyContent:"center",background:"#e8eef6",border:"1px solid #d5deea",borderRadius:4,font:"500 11px/14px Roboto",color:"#334155",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",padding:"0 6px"}}>{g}</div>); i=j; } return out; })()}
        </div>}
        <div style={{display:"grid",gridTemplateColumns:f2fGrid(cols),alignItems:"center",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",minHeight:48,padding:"4px 12px",gap:8}}>
          {cols.map((c,i)=>(
            <div key={c.key} onClick={!NOSORT.includes(c.key)?()=>onSortCol(c.key):undefined} style={{font:"500 11px/14px Roboto",color:"#64748b",display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",textAlign:c.align||"left",userSelect:"none",gap:2,cursor:NOSORT.includes(c.key)?"default":"pointer",...(f2fDiv(cols,i)||{}),...(f2fSticky(cols,i,12,true)||{})}}>
              {!NOSORT.includes(c.key) && <SortArrows active={sk===c.key} dir={sd} />}
              <span title={c.full} style={c.group?{textAlign:"center",whiteSpace:"normal"}:null}>{c.label}</span>
              {c.info && <InfoCircle />}
              {i===cols.length-1 && <button type="button" title="Manage columns" onClick={(e)=>{ e.stopPropagation(); onSettings && onSettings(); }} style={{width:22,height:22,flex:"none",display:"inline-flex",alignItems:"center",justifyContent:"center",border:"1px solid transparent",borderRadius:4,background:"none",cursor:"pointer",padding:0,transition:"background .12s",marginLeft:4}} onMouseEnter={e=>{ e.currentTarget.style.background="#eef2f7"; }} onMouseLeave={e=>{ e.currentTarget.style.background="none"; }}><svg width="15" height="15" viewBox="0 0 20 20" fill="none"><path d="M8.6 2.6h2.8l.4 2.1c.5.2 1 .5 1.4.8l2-.7 1.4 2.4-1.6 1.4c.1.5.1 1.1 0 1.6l1.6 1.4-1.4 2.4-2-.7c-.4.3-.9.6-1.4.8l-.4 2.1H8.6l-.4-2.1c-.5-.2-1-.5-1.4-.8l-2 .7-1.4-2.4 1.6-1.4c-.1-.5-.1-1.1 0-1.6L3.4 7.2l1.4-2.4 2 .7c.4-.3.9-.6 1.4-.8l.4-2.1z" stroke="#64748b" strokeWidth="1.4" strokeLinejoin="round"/><circle cx="10" cy="10" r="2.4" stroke="#64748b" strokeWidth="1.4"/></svg></button>}
            </div>
          ))}
        </div>
        </div>
        <div>
          {rows.length===0
            ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No F2F audits match the current filters.</div>
            : rows.map((r,i)=>(<F2FTableRow key={i} linkName={linkName} r={r} cols={cols} onView={onView} reviewed={!!reviewed[f2fKey(r)]} onReviewed={()=>onReviewed(f2fKey(r))} onFollow={onFollow} fuActive={fuKey===f2fKey(r)} />))}
        </div>
      </div>
      </div>
    </div>
  );
}

function F2FTitleCluster({ result, onResult, unmetOnly, onUnmet }) {
  return (
    <div>
      <div style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>Face To Face Encounter Audit View</div>
      <div style={{font:"400 12px/18px Roboto",color:"#94a3b8",marginTop:6}}>Face to Face Audit Details Summary</div>
      <div style={{marginTop:10,display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}><div style={{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:6,padding:"8px 12px",display:"inline-flex",alignItems:"center",gap:10}}><span style={{font:"500 12px/16px Roboto",color:result?"#1d4ed8":"#475569",whiteSpace:"nowrap"}}>Audit Result Mode</span><span role="switch" aria-checked={!!result} tabIndex={0} onClick={()=>onResult&&onResult(!result)} onKeyDown={(ev)=>{ if(ev.key===" "||ev.key==="Enter"){ ev.preventDefault(); onResult&&onResult(!result); } }} style={{position:"relative",width:34,height:18,borderRadius:9,background:result?"#1677FF":"#cbd5e1",cursor:"pointer",flexShrink:0,transition:"background .15s"}}><span style={{position:"absolute",top:2,left:result?18:2,width:14,height:14,borderRadius:"50%",background:"#fff",boxShadow:"0 1px 2px rgba(0,0,0,.25)",transition:"left .15s"}}></span></span></div></div>
    </div>
  );
}

function F2FSubMenu({ status, reasonRows, initial, onApply, result }) {
  const [pSel, setPSel] = useF(()=>initial && initial.params && initial.params.length ? initial.params : F2F_PARAMS.map(p=>p.k));
  const pCnt = React.useMemo(()=>{ const m={}; F2F_PARAMS.forEach(p=>m[p.k]=0); reasonRows.forEach(r=>{ const ps=f2fParamStatus(f2fEff(r)); if(ps) ps.forEach((s,i)=>{ if(s===status) m[F2F_PARAMS[i].k]++; }); }); return m; },[reasonRows,status]);
  const [sources, setSources] = useF(()=>initial && initial.sources ? initial.sources : ["ai","override"]);
  const [tab, setTab] = useF("result");
  const opts = React.useMemo(()=>{ const s=new Set(); reasonRows.forEach(r=>f2fReasons(r).forEach(x=>s.add(x))); return [...s].sort(); }, [reasonRows]);
  const [picked, setPicked] = useF(()=>initial && initial.reasons && initial.reasons.length ? initial.reasons : null);
  const sel = picked ? opts.filter(o=>picked.includes(o)) : opts;
  const unmet = status==="unmet";
  const showReasons = false;
  const allOn = sel.length===opts.length;
  const allSrc = sources.length===2;
  const cnt = (id)=>String(reasonRows.filter(r=>(r.source||"ai")===id).length).padStart(2,"0");
  const toggle = (o)=>setPicked(sel.includes(o) ? sel.filter(x=>x!==o) : [...sel,o]);
  const togSrc = (id)=>setSources(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  const box = (on)=>(<span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,borderRadius:4,border:`1px solid ${on?"#2563eb":"#cbd5e1"}`,background:on?"#2563eb":"#fff",flexShrink:0}}>{on && <span style={{color:"#fff",fontSize:11,fontWeight:700,lineHeight:1}}>✓</span>}</span>);
  const seg = (id,label)=>(<button type="button" key={id} onClick={()=>setTab(id)} style={{flex:1,border:"none",borderRadius:4,padding:"5px 10px",cursor:"pointer",font:"500 12px/16px Roboto",whiteSpace:"nowrap",background:tab===id?"#2563eb":"transparent",color:tab===id?"#fff":"#475569"}}>{label}</button>);
  const pAll = pSel.length===F2F_PARAMS.length;
  const togP = (k)=>setPSel(s=>s.includes(k)?s.filter(x=>x!==k):[...s,k]);
  const disabled = result ? !pSel.length : !sources.length || (unmet && opts.length>0 && !sel.length);
  const row = {display:"flex",alignItems:"center",gap:10,cursor:"pointer"};
  return (
    <div onClick={(e)=>e.stopPropagation()} style={{position:"absolute",top:"100%",right:0,marginTop:8,background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,boxShadow:"0 16px 40px rgba(15,23,42,0.18)",width:340,maxWidth:"calc(100vw - 48px)",zIndex:60,cursor:"default",opacity:1}}>
      {result && <div style={{maxHeight:380,overflowY:"auto"}}>
        <label onClick={()=>setPSel(pAll?[]:F2F_PARAMS.map(p=>p.k))} style={{...row,padding:"12px 16px",borderBottom:"1px solid #f1f5f9",font:"500 13px/16px Roboto",color:"#2563eb"}}>{box(pAll)} Select All/Unselect All</label>
        {Object.keys(F2F_SEC).map(sk=>(<div key={sk}>
          <div style={{padding:"8px 16px 4px",font:"500 11px/14px Roboto",color:"#64748b",background:"#f8fafc",borderBottom:"1px solid #f1f5f9"}}>{F2F_SEC[sk]}</div>
          {F2F_PARAMS.filter(p=>p.sec===sk).map(p=>(<label key={p.k} onClick={()=>togP(p.k)} style={{...row,justifyContent:"space-between",padding:"9px 16px",font:"400 13px/16px Roboto",color:"#334155"}}><span style={{display:"inline-flex",alignItems:"center",gap:10}}>{box(pSel.includes(p.k))} {p.label}</span><span style={{color:"#94a3b8",fontWeight:600}}>{String(pCnt[p.k]).padStart(2,"0")}</span></label>))}
        </div>))}
      </div>}
      {!result && !showReasons && <React.Fragment>
        <label onClick={()=>setSources(allSrc?[]:["ai","override"])} style={{...row,padding:"12px 16px",borderBottom:"1px solid #f1f5f9",font:"500 13px/16px Roboto",color:"#2563eb"}}>{box(allSrc)} Select All/Unselect All</label>
        {[["ai","AI Processed"],["override","Manually Overridden"]].map(([id,l])=>(<label key={id} onClick={()=>togSrc(id)} style={{...row,justifyContent:"space-between",padding:"10px 16px",font:"400 13px/16px Roboto",color:"#334155"}}><span style={{display:"inline-flex",alignItems:"center",gap:10}}>{box(sources.includes(id))} {l}</span><span style={{color:"#94a3b8",fontWeight:600}}>{cnt(id)}</span></label>))}
      </React.Fragment>}
      {showReasons && (opts.length ? <React.Fragment>
        <label onClick={()=>setPicked(allOn?[]:null)} style={{...row,padding:"12px 16px",borderBottom:"1px solid #f1f5f9",font:"500 13px/16px Roboto",color:"#2563eb"}}>{box(allOn)} Select All/Unselect All</label>
        {opts.map(o=>(<label key={o} onClick={()=>toggle(o)} style={{...row,padding:"10px 16px",font:"400 13px/16px Roboto",color:"#334155"}}>{box(sel.includes(o))} {o}</label>))}
      </React.Fragment> : <div style={{padding:"12px 16px",font:"400 12px/16px Roboto",color:"#94a3b8"}}>No reasons for this selection</div>)}
      <div style={{display:"flex",justifyContent:"flex-end",padding:"10px 16px 12px"}}>
        <button type="button" disabled={disabled} onClick={()=>onApply(result ? { status, sources:["ai","override"], reasons:[], params: pAll?[]:pSel } : { status, sources, reasons: unmet && !allOn ? sel : [] })} style={{border:"none",borderRadius:6,padding:"6px 14px",font:"500 12px/16px Roboto",cursor:disabled?"not-allowed":"pointer",background:disabled?"#cbd5e1":"#2563eb",color:"#fff"}}>Show Records</button>
      </div>
    </div>
  );
}
function F2FStatusStrip({ counts, active, onPick, onReset, anyFilter, sourceFilter, onSourceFilter, reasonRows, result }) {
  const [openMenu, setOpenMenu] = useF(null);
  const rootRef = React.useRef(null);
  React.useEffect(()=>{ if(!openMenu) return; const h=(e)=>{ if(rootRef.current && !rootRef.current.contains(e.target)) setOpenMenu(null); }; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h); },[openMenu]);
  return (
    <div ref={rootRef} style={{display:"flex",alignItems:"stretch",flexWrap:"wrap",width:"fit-content",maxWidth:"100%",marginLeft:"auto",border:"1px solid #e2e8f0",borderRadius:8,background:"#fff"}}>
      <div style={{padding:"14px 16px",background:"#f8fafc",borderRight:"1px solid #e2e8f0",borderTopLeftRadius:8,borderBottomLeftRadius:8,display:"flex",flexDirection:"column",justifyContent:"center",font:"500 13px/18px Roboto",color:"#0f172a"}}>
        <span>F2F Audit</span><span>Status</span>
      </div>
      {F2F_STATUS.map((s,si)=>{
        const on = active===s.id, dim = active && !on;
        const grey = (dim||anyFilter) && s.id==="all";
        return (
          <div key={s.id} style={{padding:"10px 14px",cursor:"pointer",opacity:dim && s.id!=="all"?0.35:1,transition:"opacity .12s",background:on?"#f8fafc":"transparent",position:"relative",borderLeft:s.divider?"1px solid #e2e8f0":"none",borderTopRightRadius:si===F2F_STATUS.length-1?8:0,borderBottomRightRadius:si===F2F_STATUS.length-1?8:0}}>
            <div onClick={()=>onPick(on?null:s.id)}>
              <div style={{height:3,borderRadius:2,background:s.color,opacity:on?1:0.85,marginBottom:8}}></div>
              <div style={{display:"flex",alignItems:"center",gap:5,font:"400 12px/16px Roboto",color:grey?"#b0b0b0":"#333333",whiteSpace:"nowrap"}}>
                <span>{s.label}</span>
                {s.caret && (
                  <button type="button" title="Sub-status breakdown" onClick={(e)=>{ e.stopPropagation(); setOpenMenu(m=>m===s.id?null:s.id); }} style={{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",cursor:"pointer",color:"#2563eb",padding:0}}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 8 L19 8 L12 17 Z" fill="currentColor" /></svg>
                  </button>
                )}
              </div>
              <div style={{font:"600 18px/22px Roboto",color:grey?"#b0b0b0":"#0f172a",marginTop:4}}>{counts.byChip[s.id]}</div>
              {(active||anyFilter) && s.id==="all" && (
                <button type="button" onClick={(e)=>{ e.stopPropagation(); onReset(); }} style={{marginTop:4,background:"transparent",border:"none",padding:0,cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:4}}>
                  <span style={{fontSize:11,lineHeight:1}}>↻</span>Reset
                </button>
              )}
            </div>
            {s.caret && openMenu===s.id && (
              <F2FSubMenu result={result} status={s.id} reasonRows={reasonRows.filter(r=>f2fBizOf(r)===s.id)}
                initial={sourceFilter && sourceFilter.status===s.id ? sourceFilter : null}
                onApply={(f)=>{ onPick(s.id); onSourceFilter(f); setOpenMenu(null); }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Detail slider (F2F Encounter Audit Summary) ─────────────────
function F2FStatusIcon({ status }) {
  const bad = status!=="pass"; const c = bad ? "#E9572A" : "#3E9F4A"; const sp = bad ? "#F0642F" : "#E8A92B";
  return (
    <svg width="56" height="32" viewBox="0 0 56 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#fff" stroke={c} strokeWidth="1.2" opacity=".9"/>
      {bad ? <g><path d="M16 8.5l7 12H9l7-12z" fill={c}/><rect x="15.3" y="13" width="1.4" height="4" fill="#fff"/><circle cx="16" cy="18.8" r=".8" fill="#fff"/></g>
           : <path d="M10 16.5l4 4 8-9" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>}
      <path d="M38 5l2.6 7.4L48 15l-7.4 2.6L38 25l-2.6-7.4L28 15l7.4-2.6L38 5z" fill={sp}/>
      <path d="M48 4l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#2C9CC4"/>
    </svg>
  );
}
const F2F_HP_PAGES = [
 { n:1, blocks:[
  {kv:[["Patient Name","HARPER, MARGARET L"],["MRN","40831927554"],["DOB","03/14/1944"]]},
  {h:"Patient and Encounter Information"},
  {kv:[["Patient Name","HARPER, MARGARET L"],["DOB / Age","03/14/1944 / 82 y"],["Sex","Female"],["MRN","40831927554"],["Address","1187 Willow Creek Dr, Apt 4B, Tampa, FL 33612"],["Insurance","Medicare Part A / B"]]},
  {kv:[["Date of Face-to-Face Encounter","08/05/2026"]]},
  {p:"Encounter Type:"},
  {li:["[x] In-person office visit","[ ] Telehealth visit (audio/video)","[ ] Inpatient / facility encounter"]},
  {kv:[["Encounter Performed By","Daniel R. Whitfield, MD (Physician)   NPI 1457392086 (sample)"],["Referral Source","Facility - Bayshore General Hospital, inpatient discharge 08/03/2026"],["Home Health Agency","Sunrise Home Health - Tampa Branch (THA)"],["Anticipated Start of Care","08/18/2026"]]},
  {p:"This encounter occurred within 90 days prior to or 30 days after the start of home health care and was related to the primary reason the patient requires home health services."}]},
 { n:2, blocks:[
  {h:"History of Present Illness"},
  {p:"HARPER, MARGARET L is an 82-year-old female seen in the office on 08/05/2026 for post-hospital follow-up. She was admitted to Bayshore General Hospital 07/29/2026 - 08/03/2026 for acute on chronic systolic heart failure with volume overload (weight up 11 lb over 2 weeks, 2+ pitting edema, orthopnea). She was diuresed with IV furosemide and discharged on oral furosemide 40 mg daily, carvedilol, and lisinopril."},
  {p:"Since discharge she reports persistent exertional dyspnea after walking approximately 15 feet, fatigue, and bilateral ankle swelling. She required help from her daughter to get to today's appointment and rested twice in the hallway. She reports two near-falls at home since discharge due to lightheadedness and leg weakness."},
  {h:"Past Medical History"},
  {p:"Chronic systolic heart failure (EF 30-35% on echo 07/30/2026), hypertension, type 2 diabetes mellitus, atrial fibrillation (on apixaban), chronic kidney disease stage 3, osteoarthritis of both knees."},
  {h:"Current Medications"},
  {tbl:{head:["Medication","Dose / Frequency"],rows:[["Furosemide","40 mg PO daily"],["Carvedilol","6.25 mg PO twice daily"],["Lisinopril","5 mg PO daily"],["Apixaban","5 mg PO twice daily"],["Metformin","500 mg PO twice daily"]]}}]},
 { n:3, blocks:[
  {h:"Objective Findings and Diagnoses"},
  {tbl:{head:["BP","HR","RR","SpO2","Temp","Weight"],rows:[["108/62","94 irregular","22","92% RA","97.8 F","168 lb (dry wt 157 lb)"]]}},
  {p:"Exam: Mildly dyspneic with conversation. Bibasilar crackles. JVP elevated at 45 degrees. Irregularly irregular rhythm, S3 present. 2+ bilateral pitting edema to the mid-shin. Gait slow and unsteady, requires rolling walker and standby assistance; Timed Up and Go 31 seconds (high fall risk). Generalized lower-extremity weakness, 4-/5 bilaterally."},
  {h:"Diagnoses Addressed at This Encounter"},
  {tbl:{head:["ICD-10","Description","Type"],rows:[["I50.23","Acute on chronic systolic (congestive) heart failure","PRIMARY"],["I48.91","Unspecified atrial fibrillation","Secondary"],["E11.22","Type 2 DM with diabetic chronic kidney disease","Secondary"],["N18.30","Chronic kidney disease, stage 3 unspecified","Secondary"],["R26.89","Other abnormalities of gait and mobility","Secondary"],["Z91.81","History of falling","Secondary"]]}}]},
 { n:4, blocks:[
  {h:"Assessment - Primary Reason for Home Health"},
  {p:"Primary reason for home health services: I50.23 - ACUTE ON CHRONIC SYSTOLIC (CONGESTIVE) HEART FAILURE."},
  {p:"The patient is recovering from a recent hospitalization for decompensated heart failure and remains clinically unstable, with persistent volume overload, hypoxia on exertion, and an unsafe, still-evolving medication regimen. The clinical findings documented at today's face-to-face encounter, including dyspnea, bibasilar crackles, elevated JVP, S3, and 2+ edema, directly support the need for skilled nursing and therapy services in the home. This encounter was related to the primary reason the patient requires home health care."},
  {h:"Plan"},
  {p:"Continue current cardiac regimen. Daily weights with call parameters (gain of 3 lb in 1 day or 5 lb in 1 week). 2 g sodium diet. Refer to home health for skilled nursing and physical therapy. Follow up in office in 2 weeks, sooner if symptoms worsen."},
  {p:"Services Ordered:"},
  {li:["[x] Skilled Nursing (SN)","[x] Physical Therapy (PT)","[ ] Occupational Therapy (OT)","[ ] Speech-Language Pathology (ST)","[ ] Medical Social Worker (MSW)","[ ] Home Health Aide (HHA)"]}]},
 { n:5, blocks:[
  {h:"Homebound Status"},
  {p:"Criterion One (patient must meet one of the following):"},
  {li:["[x] Because of illness or injury, the patient needs the aid of supportive devices (rolling walker) and/or the assistance of another person to leave the home","[ ] The patient has a condition such that leaving the home is medically contraindicated"]},
  {p:"The patient requires the use of a rolling walker and the physical assistance of another person to leave the home, because of severe exertional dyspnea, lower-extremity weakness, and high fall risk (two near-falls since discharge; Timed Up and Go 31 seconds)."},
  {p:"Criterion Two (patient must meet both of the following):"},
  {li:["[x] There exists a normal inability to leave home","[x] Leaving home requires a considerable and taxing effort"]},
  {p:"Leaving home requires a considerable and taxing effort. The patient becomes short of breath after approximately 15 feet of walking, SpO2 falls to 92% with exertion, and she needed two rest breaks in the office hallway today. She required her daughter's assistance to attend this visit."},
  {p:"Frequency of absences: Absences from home are infrequent, of short duration, and limited to medical appointments. She otherwise remains at home."}]},
 { n:6, blocks:[
  {h:"Skilled Services Required"},
  {tbl:{head:["Discipline","Clinical Need"],rows:[["Skilled Nursing (SN)","Cardiopulmonary assessment, daily weight and symptom monitoring, medication reconciliation and teaching for the new heart failure regimen, anticoagulation and glucose management teaching, early identification of decompensation."],["Physical Therapy (PT)","Gait and balance training, lower-extremity strengthening, safe use of rolling walker, home safety evaluation, fall prevention, endurance training with cardiac precautions."]]}},
  {p:"Skilled services ordered: SN and PT. These services are medically necessary, require the skills of a licensed professional, and are reasonable and necessary for the treatment of the patient's condition."}]},
 { n:7, blocks:[
  {h:"Physician Certification of Home Health Eligibility"},
  {p:"I certify that this patient is under my care and that I, or a nurse practitioner or physician assistant working with me, had a face-to-face encounter that meets the physician face-to-face encounter requirements with this patient on the date below. The encounter with the patient was in whole, or in part, for the following medical condition, which is the primary reason for home health care: I50.23 - Acute on chronic systolic heart failure."},
  {p:"I certify that, based on my findings, the following services are medically necessary home health services: Skilled Nursing, Physical Therapy. Further, I certify that my clinical findings support that this patient is confined to the home as described on the Homebound Status page and needs intermittent skilled nursing care and physical therapy."},
  {p:"The undersigned provider certifies that they have reviewed and collaborated on the face-to-face encounter performed by a physician or allowed non-physician practitioner, related to the primary reason for home health services."},
  {kv:[["Date of F2F Encounter","08/05/2026"],["Certifying Physician (Print)","Daniel R. Whitfield, MD"],["NPI","1457392086 (sample)"],["Signature of Physician","Daniel R. Whitfield, MD — Electronically signed"],["Date Signed","08/20/2026"]]}]},
];
const F2F_POC_PAGES = [
 { n:1, blocks:[
  {kv:[["Patient","HARPER, MARGARET L"],["DOB","03/14/1944"],["MRN","40831927554"]]},
  {p:"Sunrise Home Health - Tampa Branch"},
  {p:"5210 W Kennedy Blvd, Suite 300, Tampa, FL 33609 | Ph (813) 555-0144"},
  {h:"Home Health Certification and Plan of Care"},
  {h:"Patient, Provider and Diagnosis Information"},
  {kv:[["Patient Name","HARPER, MARGARET L"],["DOB","03/14/1944"],["MRN","40831927554"],["MBI","7KD2-MX4-QR58 (sample)"],["Address","1187 Willow Creek Dr, Apt 4B, Tampa, FL 33612"],["Phone","(813) 555-0173"],["Start of Care Date","08/18/2026"],["Certification Period","08/18/2026 to 10/16/2026"],["Provider","Sunrise Home Health - Tampa Branch (THA)"],["Provider No.","10-7842 (sample)"],["Physician","Daniel R. Whitfield, MD - NPI 1457392086 (sample)"],["F2F Encounter Date","08/05/2026"]]},
  {h:"Principal Diagnosis"},
  {tbl:{head:["ICD-10","Description","Date"],rows:[["I50.23","Acute on chronic systolic (congestive) heart failure","08/03/2026"]]}},
  {h:"Other Pertinent Diagnoses"},
  {tbl:{head:["ICD-10","Description"],rows:[["I48.91","Unspecified atrial fibrillation"],["E11.22","Type 2 diabetes mellitus with diabetic chronic kidney disease"],["N18.30","Chronic kidney disease, stage 3 unspecified"],["R26.89","Other abnormalities of gait and mobility"],["Z79.01","Long term (current) use of anticoagulants"]]}}]},
 { n:2, blocks:[
  {h:"Functional Limitations, Activities and Homebound Status"},
  {kv:[["Functional Limitations","Endurance; Ambulation; Transfers; Dyspnea with minimal exertion."],["Activities Permitted","Up as tolerated with front-wheeled walker; Transfer bed/chair with assistance; Exercises prescribed; Rest periods between activities."],["Mental Status","Oriented; Alert."],["Homebound Status","The patient is confined to the home."]]},
  {p:"The patient uses a front-wheeled walker and requires the physical assistance of another person to leave home due to severe exertional dyspnea, lower-extremity weakness and an unsteady gait following recent hospitalization for decompensated heart failure."},
  {p:"Leaving home requires a considerable and taxing effort. She becomes short of breath after about 15 feet of walking, needs a seated rest, and required the assistance of two people to enter and leave the car for her recent clinic visit."},
  {kv:[["Frequency of absences","Absences from home are infrequent, of short duration, and limited to medical appointments. She otherwise remains at home."]]}]},
 { n:3, blocks:[
  {h:"Orders for Disciplines and Treatments"},
  {tbl:{head:["Discipline","Frequency / Duration","Orders"],rows:[["Skilled Nursing (SN)","2x/wk x 3 wks, 1x/wk x 3 wks; 2 PRN visits for heart failure exacerbation","Cardiopulmonary assessment each visit including lung sounds, edema and oxygen saturation; daily weight monitoring and teaching with call parameters (gain of 3 lb in 1 day or 5 lb in 1 week); medication reconciliation and teaching for diuretic, anticoagulant and diabetic regimen; 2 g sodium diet teaching; notify physician of weight gain, increased dyspnea, new edema, bleeding or heart rate above 110."],["Physical Therapy (PT)","2x/wk x 4 wks, 1x/wk x 4 wks","Evaluate and treat; therapeutic exercise for lower-extremity strengthening and endurance with exertional vital sign monitoring; transfer and gait training with front-wheeled walker; balance training; energy conservation techniques; home safety evaluation and fall prevention."]]}}]},
 { n:4, blocks:[
  {h:"Goals, Rehabilitation Potential and Discharge Plan"},
  {p:"Goals"},
  {li:["1. Patient will verbalize and demonstrate daily weights and heart failure symptom reporting within 2 weeks.","2. Patient will remain free of heart failure exacerbation and hospital readmission during the certification period.","3. Patient will state the purpose, dose and schedule of each cardiac, anticoagulant and diabetic medication within 2 weeks.","4. Patient will transfer bed to chair with supervision within 3 weeks.","5. Patient will ambulate 100 feet with front-wheeled walker and supervision, with oxygen saturation of 92% or higher, within 6 weeks."]},
  {kv:[["Rehabilitation Potential","Fair to good for stated goals"],["Prognosis","Fair"],["DME and Supplies","Front-wheeled walker, digital bathroom scale, pulse oximeter, blood pressure cuff, shower chair"],["Safety Measures","Fall precautions, anticoagulant bleeding precautions, energy conservation, clear pathways, emergency plan"],["Nutritional Requirements","2 g sodium cardiac diet, consistent carbohydrate diabetic diet, fluid guidance per physician"],["Discharge Plan","Discharge to self-care with caregiver support when goals are met and the patient is stable at home, with cardiology and primary care follow-up."]]}]},
 { n:5, blocks:[
  {h:"Physician Certification and Signature"},
  {p:"I certify that this patient is confined to the home and needs intermittent skilled care, as ordered above (Skilled Nursing, Physical Therapy). The patient is under my care, and I have authorized the services on this plan of care and will periodically review the plan. Certification period: 08/18/2026 to 10/16/2026."},
  {kv:[["Physician (Print)","Daniel R. Whitfield, MD"],["NPI","1457392086 (sample)"],["Physician Signature","Daniel R. Whitfield, MD - Electronically signed"],["Date Signed","08/20/2026"]]}]},
];
const F2F_HP_CARDS = [
 { k:"timely", failK:1, title:"Timely Encounter", sub:"08/05/2026 | Performed within 90/30 day timeframe", status:"pass", fields:[
  { id:"visitDate", title:"F2F Visit Date", value:"08/05/2026", sources:[1,7], hl:[{p:1,t:"08/05/2026"},{p:7,t:"08/05/2026"}] },
  { id:"w9030", title:"Performed within 90/30 Day Timeframe", value:"YES", sources:[1], hl:[{p:1,t:"This encounter occurred within 90 days prior to or 30 days after the start of home health care"}] }]},
 { k:"eligible", failK:1, title:"Eligible Practitioners", sub:"Daniel R. Whitfield, MD | MD", status:"pass", fields:[
  { id:"by", title:"F2F Performed By", value:"Daniel R. Whitfield, MD", sources:[1,7], hl:[{p:1,t:"Daniel R. Whitfield, MD"},{p:7,t:"Daniel R. Whitfield, MD"}] },
  { id:"ptype", title:"Provider Type", value:"MD", sources:[1,7], hl:[{p:1,t:"(Physician)"},{p:7,t:"Daniel R. Whitfield, MD"}] },
  { id:"cosign", title:"Inpatient Facility Note Co-signed by MD", value:"NOT_APPLICABLE", sources:[1], hl:[{p:1,t:"Inpatient / facility encounter"}] }]},
 { k:"primary", failK:1, title:"Primary HH Reason", sub:"I50.23 - ACUTE ON CHRONIC SYSTOLIC (CONGESTIVE) HEART FAILURE", status:"pass", fields:[
  { id:"dx", title:"Primary Reason for Home Health", value:"I50.23 - ACUTE ON CHRONIC SYSTOLIC (CONGESTIVE) HEART FAILURE", sources:[3,4,7], hl:[{p:3,t:"I50.23"},{p:4,t:"I50.23 - ACUTE ON CHRONIC SYSTOLIC (CONGESTIVE) HEART FAILURE"},{p:7,t:"I50.23 - Acute on chronic systolic heart failure"}] },
  { id:"focus", title:"F2F Supports Primary Focus of Care", value:"Cardiovascular - ACUTE ON CHRONIC SYSTOLIC (CONGESTIVE) HEART FAILURE - Supported by dyspnea, bibasilar crackles, elevated JVP, S3, 2+ edema, SpO2 92%.", sources:[2,3,4], hl:[{p:2,t:"2+ pitting edema"},{p:3,t:"Bibasilar crackles. JVP elevated at 45 degrees."},{p:3,t:"S3 present"},{p:3,t:"92% RA"},{p:4,t:"dyspnea, bibasilar crackles, elevated JVP, S3, and 2+ edema"}] },
  { id:"related", title:"Visit Related to Primary Reason", value:"YES", sources:[1,4], hl:[{p:1,t:"related to the primary reason the patient requires home health services"},{p:4,t:"This encounter was related to the primary reason the patient requires home health care."}] }]},
 { k:"homebound", title:"HomeBound", sub:"Patient uses a rolling walker and requires the physical assistance of another person to leave home", status:"pass", fields:[
  { id:"hb", title:"Homebound Reason", value:"PATIENT USES A ROLLING WALKER AND REQUIRES THE PHYSICAL ASSISTANCE OF ANOTHER PERSON TO LEAVE HOME DUE TO SEVERE EXERTIONAL DYSPNEA, LOWER-EXTREMITY WEAKNESS, AND HIGH FALL RISK (TUG 31 SECONDS, TWO NEAR-FALLS SINCE DISCHARGE). LEAVING HOME REQUIRES CONSIDERABLE AND TAXING EFFORT: DYSPNEA AFTER ABOUT 15 FEET, SPO2 92% WITH EXERTION, TWO REST BREAKS IN THE OFFICE HALLWAY. ABSENCES FROM HOME ARE INFREQUENT, OF SHORT DURATION, AND LIMITED TO MEDICAL APPOINTMENTS.", sources:[3,5], hl:[{p:3,t:"Gait slow and unsteady, requires rolling walker and standby assistance; Timed Up and Go 31 seconds (high fall risk)."},{p:5,t:"The patient requires the use of a rolling walker and the physical assistance of another person to leave the home"},{p:5,t:"Leaving home requires a considerable and taxing effort. The patient becomes short of breath after approximately 15 feet of walking"},{p:5,t:"Absences from home are infrequent, of short duration, and limited to medical appointments."}] }]},
 { k:"skilled", failK:1, title:"Skilled Services Need", sub:"SN, PT | Cardiopulmonary assessment, gait and balance training", status:"pass", fields:[
  { id:"sn", title:"Skilled Services Ordered — SN", value:"SN", sources:[4,6,7], hl:[{p:4,t:"Skilled Nursing (SN)"},{p:6,t:"Skilled Nursing (SN)"},{p:7,t:"Skilled Nursing"}] },
  { id:"pt", title:"Skilled Services Ordered — PT", value:"PT", sources:[4,6,7], hl:[{p:4,t:"Physical Therapy (PT)"},{p:6,t:"Physical Therapy (PT)"},{p:7,t:"Physical Therapy"}] }]},
 { k:"docs", failK:1, title:"Documentation & Signature", sub:"Electronically signed 08/20/2026 | MD | Attestation present", status:"pass", fields:[
  { id:"pocattest", title:"Verify F2F attestation statement on Plan Of Care", value:"I certify that this patient is confined to his/her home and needs intermittent skilled nursing care, physical therapy and/or speech therapy or continues to need occupational therapy. This patient is under my care, and I have authorized the services on this plan of care and will periodically review the plan. I further certify that this patient had a Face-to-Face Encounter performed by a physician or allowed non-physician practitioner that was related to the primary reason the patient requires Home Health services on 09/11/2026.", sources:[7], hl:[{p:7,t:"Face-to-Face Encounter"}] },
  { id:"pocalign", title:"Plan of Care Certification Date Alignment", value:"YES", sources:[7], hl:[{p:7,t:"08/05/2026"}] },
  { id:"certdate", title:"Certification Date Check", value:"F2F encounter Date: 08/05/2026", sources:[1,7], hl:[{p:1,t:"08/05/2026"},{p:7,t:"08/05/2026"}] },
  { id:"attest", title:"Attestation Statement Check", value:"The undersigned provider certifies that they have reviewed and collaborated on the face-to-face encounter performed by a physician or allowed non-physician practitioner, related to the primary reason for home health services.", sources:[7], hl:[{p:7,t:"The undersigned provider certifies that they have reviewed and collaborated on the face-to-face encounter performed by a physician or allowed non-physician practitioner, related to the primary reason for home health services."}] },
  { id:"signed", title:"Certification Statement Signed and Dated", value:"Electronically signed 08/20/2026", sources:[7], hl:[{p:7,t:"Electronically signed"},{p:7,t:"08/20/2026"}] },
  { id:"match", title:"F2F Encounter Matches Certifying Physician", value:"YES", sources:[1,7], hl:[{p:1,t:"Daniel R. Whitfield, MD"},{p:7,t:"Daniel R. Whitfield, MD"}] },
  { id:"tele", title:"Telehealth Visit Proof", value:"NOT_APPLICABLE", sources:[1], hl:[{p:1,t:"Telehealth visit (audio/video)"}] },
  { id:"surg", title:"Surgical Note Supporting Encounter", value:"NOT_APPLICABLE", sources:[2], hl:[{p:2,t:"post-hospital follow-up"}] },
  { id:"sigtype", title:"Visit Note Signed by Physician Type", value:"MD", sources:[1,7], hl:[{p:1,t:"(Physician)"},{p:7,t:"Daniel R. Whitfield, MD"}] }]},
];
const f2fEsc = (t)=>t.split("").map(ch=>"\\^$.*+?()[]{}|/".indexOf(ch)>=0 ? "\\"+ch : ch).join("");
function F2FHL({ text, terms }) {
  const ts = (terms||[]).map(x=>x.t).filter(Boolean).sort((p,q)=>q.length-p.length);
  if (!ts.length) return text;
  const re = new RegExp("("+ts.map(f2fEsc).join("|")+")","gi");
  return text.split(re).map((seg,i)=> i%2 ? <mark key={i} style={{background:"#FFE58F",boxShadow:"0 0 0 2px #FFD666",borderRadius:2,color:"inherit",padding:0}}>{seg}</mark> : seg);
}
function F2FSourceViewer({ pages, name, mrn, terms, docName, wide, thumbsOpen }) {
  const [z,setZ] = useF(wide?100:78); const [cur,setCur] = useF(1); const [rot,setRot] = useF(0); const [thumbs,setThumbs] = useF(thumbsOpen!==false);
  const ref = React.useRef(null);
  const total = pages.length;
  const go = (n)=>{ n=Math.max(1,Math.min(total,n)); const el = ref.current && ref.current.querySelector('[data-f2f-page="'+n+'"]'); if(el && ref.current) ref.current.scrollTo({ top:Math.max(0, el.parentElement.offsetTop-14), behavior:"smooth" }); setCur(n); };
  const onScroll = ()=>{ const c=ref.current; if(!c) return; let best=1; c.querySelectorAll("[data-pgwrap]").forEach(w=>{ if(w.offsetTop-c.scrollTop-80 <= 0) best=+w.getAttribute("data-pgwrap"); }); if(best!==cur) setCur(best); };
  const ic = {width:32,height:32,border:"none",background:"transparent",color:"#fff",cursor:"pointer",borderRadius:4,display:"inline-flex",alignItems:"center",justifyContent:"center",padding:0};
  const sep = <span style={{width:1,height:24,background:"rgba(255,255,255,.2)",margin:"0 8px"}} />;
  const W = 794;
  return (
    <div style={{flex:1,minHeight:0,minWidth:0,display:"flex",flexDirection:"column",background:"#525659",borderRadius:2,overflow:"hidden",boxShadow:"-4px -4px 10px 3px rgba(0,0,0,.03), 4px 4px 10px 3px rgba(0,0,0,.03)"}}>
      <div style={{height:48,flexShrink:0,background:"#323639",display:"flex",alignItems:"center",padding:"0 12px",color:"#fff",font:"400 14px/18px Roboto",gap:2,boxShadow:"0 1px 4px rgba(0,0,0,.4)",zIndex:2}}>
        <button type="button" title="Toggle thumbnails" onClick={()=>setThumbs(t=>!t)} style={ic}><svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg></button>
        <span style={{font:"500 15px/18px Roboto",margin:"0 12px 0 8px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:220}}>{docName}</span>
        <span style={{flex:1}} />
        <input value={cur} onChange={e=>{ const n=parseInt(e.target.value,10); if(n) go(n); }} style={{width:34,height:26,background:"#161616",color:"#fff",border:"none",borderRadius:2,textAlign:"center",font:"400 14px/18px Roboto"}} />
        <span style={{margin:"0 4px 0 6px",color:"rgba(255,255,255,.7)"}}>/ {total}</span>
        {sep}
        <button type="button" title="Zoom out" onClick={()=>setZ(v=>Math.max(30,v-10))} style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M5 11h14v2H5z"/></svg></button>
        <span style={{minWidth:52,height:26,background:"#161616",borderRadius:2,textAlign:"center",font:"400 14px/26px Roboto"}}>{z}%</span>
        <button type="button" title="Zoom in" onClick={()=>setZ(v=>Math.min(200,v+10))} style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/></svg></button>
        {sep}
        <button type="button" title="Fit to page" onClick={()=>setZ(wide?100:78)} style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="6" y="3" width="12" height="18" rx="1"/><path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5" strokeLinecap="round"/></svg></button>
        <button type="button" title="Rotate" onClick={()=>setRot(r=>(r+90)%360)} style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M15.55 5.55L11 1v3.07a8 8 0 0 0 0 15.86v-2.02a6 6 0 0 1 0-11.82V10l4.55-4.45zM19.93 11a7.9 7.9 0 0 0-1.62-3.89l-1.42 1.42A5.93 5.93 0 0 1 17.91 11h2.02zM13 17.9v2.02a7.92 7.92 0 0 0 3.9-1.61l-1.44-1.44A5.87 5.87 0 0 1 13 17.9zm3.89-2.42l1.42 1.41A7.9 7.9 0 0 0 19.93 13h-2.02a5.9 5.9 0 0 1-1.02 2.48z"/></svg></button>
        {sep}
        <button type="button" title="Download" style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg></button>
        <button type="button" title="Print" style={ic}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg></button>
      </div>
      <div style={{flex:1,minHeight:0,display:"flex"}}>
        {thumbs && <div className="ws-scrollbody" style={{width:150,flexShrink:0,background:"#2b2b2b",overflowY:"auto",padding:"14px 0",display:"flex",flexDirection:"column",alignItems:"center",gap:14}}>
          {pages.map(pg=>(<div key={pg.n} onClick={()=>go(pg.n)} style={{cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
            <div style={{width:112,height:Math.round(112*1.294),overflow:"hidden",background:"#fff",outline:cur===pg.n?"3px solid #8ab4f8":"1px solid #555",pointerEvents:"none"}}><div style={{width:W,zoom:112/W,transformOrigin:"top left"}}><F2FHarperPage pg={pg} annotate={false} name={name} mrn={mrn} terms={[]} /></div></div>
            <span style={{color:cur===pg.n?"#8ab4f8":"#ddd",font:"400 12px/14px Roboto"}}>{pg.n}</span>
          </div>))}
        </div>}
        <div ref={ref} onScroll={onScroll} className="ws-scrollbody" style={{flex:1,minWidth:0,overflow:"auto",padding:"14px 0",display:"flex",flexDirection:"column",alignItems:"center",gap:14}}>
          {pages.map(pg=>(<div key={pg.n} data-pgwrap={pg.n} style={{flexShrink:0,boxShadow:"0 2px 10px rgba(0,0,0,.5)",background:"#fff",width:W*z/100*(rot%180?1.294:1),height:rot%180?W*z/100:undefined,overflow:rot%180?"hidden":undefined}}>
            <div style={{width:W,zoom:z/100,transform:rot?"rotate("+rot+"deg)":undefined,transformOrigin:"center"}}><F2FHarperPage pg={pg} annotate={false} name={name} mrn={mrn} terms={terms||[]} /></div>
          </div>))}
        </div>
      </div>
    </div>
  );
}
function F2FMdPage({ pg, terms, name, mrn, annotate }) {
  const T = (t)=><F2FHL text={t} terms={terms} />;
  const mono = {font:"400 13px/21px 'Roboto Mono', ui-monospace, Menlo, Consolas, monospace",color:"#1f2937"};
  const dim = {color:"#94a3b8"};
  const L = []; // [kind, node]
  const push = (node, kind)=>L.push({ node, kind });
  push(<span style={dim}>{"<!-- f2f-md · page "+pg.n+" of 7 -->"}</span>);
  if (pg.n===1) { push(<b style={{color:"#0f172a"}}># Face-to-Face Encounter Note and Home Health Certification</b>); push(<span style={dim}>Bayshore Internal Medicine Associates</span>); push(""); }
  pg.blocks.forEach(b=>{
    if (b.h) { push(""); push(<b style={{color:"#0f172a"}}>{"## "}{b.h}</b>); }
    else if (b.p) { push(T(b.p)); push(""); }
    else if (b.kv) { b.kv.forEach(([k,v])=>push(<span><b>{"**"+k+":**"}</b>{" "}{T(v)}</span>)); push(""); }
    else if (b.li) { b.li.forEach(t=>push(<span><span style={dim}>{"- "}</span>{t.slice(0,3)}{" "}{T(t.slice(4))}</span>)); push(""); }
    else if (b.tbl) { push(<span style={dim}>{"| "+b.tbl.head.join(" | ")+" |"}</span>); push(<span style={dim}>{"| "+b.tbl.head.map(()=>"---").join(" | ")+" |"}</span>); b.tbl.rows.forEach(r=>push(<span><span style={dim}>{"| "}</span>{r.map((c,i)=><React.Fragment key={i}>{i>0&&<span style={dim}>{" | "}</span>}{T(c)}</React.Fragment>)}<span style={dim}>{" |"}</span></span>)); push(""); }
  });
  return (
    <div data-f2f-page={pg.n} style={{flexShrink:0,width:"100%",boxSizing:"border-box",minHeight:420,background:"#fff",border:"1px solid #e2e8f0",borderRadius:4,padding:"14px 18px 16px 0",...mono}}>
      {L.map((l,i)=>(<div key={i} style={{display:"flex",gap:14}}><span style={{width:44,textAlign:"right",color:"#cbd5e1",userSelect:"none",flexShrink:0}}>{i+1}</span><div style={{flex:1,minWidth:0,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{l.node||"\u00A0"}</div></div>))}
    </div>
  );
}
function F2FHarperPage({ pg, terms, name, mrn, annotate }) {
  const T = (t)=><F2FHL text={t} terms={terms} />;
  const base = {font:"400 12px/17px Roboto",color:"#2a2f36"};
  let ln = 0;
  const N = ()=> annotate ? <span style={{width:20,textAlign:"right",font:"700 10px/17px Roboto",color:"#1d5fb8",flexShrink:0,userSelect:"none"}}>{++ln}</span> : null;
  const Row = ({children,style})=> annotate ? <div style={{display:"flex",gap:10,...style}}>{N()}<div style={{flex:1,minWidth:0}}>{children}</div></div> : <div style={style}>{children}</div>;
  return (
    <div data-f2f-page={pg.n} style={{flexShrink:0,width:"100%",boxSizing:"border-box",minHeight:560,background:"#fff",boxShadow:"-4px -4px 10px 3px rgba(0,0,0,.03), 4px 4px 10px 3px rgba(0,0,0,.03)",padding:"26px 34px 20px 24px",display:"flex",flexDirection:"column",gap:9,...base}}>
      <div style={{textAlign:"center",borderBottom:"1px solid #cfd5dc",paddingBottom:8}}>
        <div style={{font:"700 14px/18px Roboto"}}>Bayshore Internal Medicine Associates</div>
        <div style={{font:"700 12px/16px Roboto"}}>Face-to-Face Encounter Note and Home Health Certification</div>
        <div style={{font:"400 11px/14px Roboto",color:"#64748b"}}>Page {pg.n} of 7</div>
      </div>
      {pg.n>1 && pg.n<7 && <Row style={{font:"400 11px/14px Roboto",color:"#475569"}}>Patient Name <b>{name}</b> &nbsp; MRN <b>{mrn}</b> &nbsp; DOB <b>03/14/1944</b></Row>}
      {pg.blocks.map((b,i)=>{
        if (b.h) return <Row key={i} style={{marginTop:6}}><div style={{font:"700 12px/16px Roboto",letterSpacing:".06em",textTransform:"uppercase",borderBottom:"1.5px solid #334155",paddingBottom:3}}>{b.h}</div></Row>;
        if (b.p) return <Row key={i}>{T(b.p)}</Row>;
        if (b.kv) return <div key={i} style={{display:"flex",flexDirection:"column",gap:3}}>{b.kv.map(([k,v],j)=><Row key={j}><b style={{fontWeight:600}}>{k}</b> &nbsp; {T(v)}</Row>)}</div>;
        if (b.li) return <div key={i} style={{display:"flex",flexDirection:"column",gap:3}}>{b.li.map((t,j)=>{ const on=t.indexOf("[x]")===0; return <Row key={j}><div style={{display:"flex",gap:8}}><span style={{width:11,height:11,border:"1px solid #64748b",flexShrink:0,marginTop:3,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,lineHeight:1,background:on?"#334155":"#fff",color:"#fff"}}>{on?"✓":""}</span><span>{T(t.slice(4))}</span></div></Row>; })}</div>;
        if (b.tbl) return <table key={i} style={{borderCollapse:"collapse",width:"100%"}}><thead><tr>{annotate && <th style={{width:30,border:"none"}}></th>}{b.tbl.head.map((h,j)=><th key={j} style={{border:"1px solid #cfd5dc",background:"#f1f3f6",textAlign:"left",padding:"4px 6px",font:"600 11px/14px Roboto"}}>{h}</th>)}</tr></thead><tbody>{b.tbl.rows.map((r,j)=><tr key={j}>{annotate && <td style={{border:"none",verticalAlign:"top",paddingRight:10}}>{N()}</td>}{r.map((c,k)=><td key={k} style={{border:"1px solid #cfd5dc",padding:"4px 6px",verticalAlign:"top"}}>{T(c)}</td>)}</tr>)}</tbody></table>;
        return null;
      })}
      <div style={{marginTop:"auto",paddingTop:10,font:"400 10px/13px Roboto",color:"#94a3b8",display:"flex",justifyContent:"space-between"}}><span>FORM F2F-100 – Bayshore Internal Medicine Associates © 2024</span><span>Rev 03/2025 · FICTIONAL MOCK DATA</span></div>
    </div>
  );
}

function F2FAccordion({ title, sub, status, open, onToggle, fields, activeId, onSource, onAnnotate, annotId, row }) {
  const [editId, setEditId] = useF(null);
  const [noRef, setNoRef] = useF(false);
  const [ov, setOv] = useF(""); const [ovOpen, setOvOpen] = useF(false);
  const [note, setNote] = useF("");
  const [srcOpen, setSrcOpen] = useF(false);
  const bad0 = status!=="pass";
  const warn = <PBMatchPill value="Unmet" />;
  const chk = <PBMatchPill value="Met" />;
  const edit = <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M12.5 9v4.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1H7" stroke="#007AFF" strokeWidth="1.3" strokeLinecap="round"/><path d="M12.8 1.8l1.6 1.6-6 6L6.6 9.8l.4-1.8 5.8-6.2z" fill="#007AFF"/></svg>;
  const ef = editId ? fields.find(f=>f.id===editId) : null;
  const pages = (f)=>f.sources;
  const total = new Set(fields.reduce((a,f)=>a.concat(f.sources),[])).size;
  const closeEdit = ()=>{ setEditId(null); setNoRef(false); setOv(""); setOvOpen(false); setNote(""); };
  const bar = (f)=>{ const bad=!f.value; return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,minHeight:40,padding:"8px 16px",background:activeId===f.id?"#FFF3C4":"#f0f0f0"}}>
      <span style={{font:"400 14px/20px Roboto",color:bad?"#E00000":"#222"}}>{f.title}</span>
      <span style={{display:"inline-flex",flexShrink:0}}>{bad?warn:chk}</span>
    </div>); };
  return (
    <div style={{borderRadius:5,overflow:"hidden",boxShadow:"inset 0 0 0 1px #d9d9d9",width:"100%",boxSizing:"border-box",flexShrink:0,background:"#fff"}}>
      <div onClick={onToggle} role="button" aria-expanded={open} style={{display:"flex",alignItems:"center",gap:12,height:open?69:75,padding:"0 17px",cursor:"pointer",userSelect:"none",boxSizing:"border-box",background:open&&bad0?"#e8f3ff":"#f6f6f6",borderBottom:open?"1px solid #e3e3e3":"none"}}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{transform:open?"rotate(90deg)":"none",transition:"transform .15s",flexShrink:0}}><path d="M4 1.5L8.5 6 4 10.5" stroke="rgba(0,0,0,.65)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <div style={{flex:1,minWidth:0}}>
          <div style={{font:"500 16px/22px Roboto",color:"rgba(0,0,0,.85)"}}>{title}</div>
          {!open && <div style={{font:"400 14px/20px Roboto",color:"rgba(0,0,0,.65)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sub}</div>}
        </div>
        <PBMatchPill value={bad0?"Unmet":"Met"} />
      </div>
      {open && !ef && <div>
        <div style={{padding:"24px 34px 24px",display:"flex",flexDirection:"column",gap:24}}>
          {fields.map(f=>(
            <div key={f.id} style={{border:"1px solid #d9d9d9",borderRadius:4,overflow:"hidden",background:"#fff"}}>
              {bar(f)}
              <div style={{display:"flex",alignItems:"flex-start",gap:12,padding:"12px 16px"}}>
                <span role="button" title="Edit" onClick={()=>setEditId(f.id)} style={{cursor:"pointer",display:"inline-flex",marginTop:3,flexShrink:0}}>{edit}</span>
                <span onClick={()=>f.sources.length && onSource(f,f.sources[0])} style={{font:"400 14px/20px Roboto",color:"#777",cursor:f.sources.length?"pointer":"default",minWidth:0,overflowWrap:"anywhere"}}>{f.value || "No Reason Found"}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"8px 16px",background:"#f3f4f6",borderTop:"1px solid #e6e8eb"}}>
                <span style={{font:"500 12px/18px Roboto",color:"#64748b"}}>Sources ({f.sources.length})</span>
                {f.sources.length===0 && <span style={{font:"400 12px/18px Roboto",color:"#94a3b8"}}>No sources linked</span>}
                {f.sources.map(p=>(<button key={p} type="button" onClick={()=>onSource(f,p)} style={{border:"1px solid "+(activeId===f.id?"#007AFF":"#d9d9d9"),background:activeId===f.id?"#ECF5FF":"#fff",color:"#007AFF",borderRadius:4,padding:"1px 8px",font:"400 12px/18px Roboto",cursor:"pointer"}}>f2f-md · Page {p}</button>))}
              </div>
            </div>
          ))}
        </div>
      </div>}
      {open && ef && <div style={{padding:"24px 34px"}}>
        <div style={{border:"1px solid #d9d9d9",borderRadius:4,overflow:"hidden"}}>
          {bar(ef)}
          <div style={{padding:"16px 20px 20px",display:"flex",flexDirection:"column",gap:14}}>
            <span style={{font:"400 14px/22px Roboto",color:"#5e5e5e"}}>Annotate References</span>
            <div style={{background:"#f8f8f8",border:"1px solid #d9d9d9",padding:"10px 40px 10px 14px",position:"relative"}}>
              <div style={{font:"400 14px/20px Roboto",color:"#333",marginBottom:4}}>{ef.value || "No Information Available."}</div>
              <div style={{font:"400 14px/20px Roboto",color:"#333"}}>Reference : {ef.sources.length ? ef.sources.map((p,i)=><span key={p}>{i?", ":""}<a onClick={()=>onSource(ef,p)} style={{color:"#007AFF",fontWeight:500,textDecoration:"underline",cursor:"pointer"}}>Page {p}</a></span>) : <a onClick={()=>onAnnotate(ef)} style={{color:"#007AFF",fontWeight:500,textDecoration:"underline",cursor:"pointer"}}>Click document to annotate reference</a>}</div>
              <span role="button" title="Annotate reference in document" onClick={()=>onAnnotate(ef)} style={{position:"absolute",right:8,top:6,cursor:"pointer",display:"inline-flex",padding:4,borderRadius:4,background:annotId===ef.id?"#D6E9FF":"transparent"}}>{edit}</span>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",font:"400 14px/22px Roboto",color:"#333"}}>
              <input type="checkbox" checked={noRef} onChange={e=>setNoRef(e.target.checked)} style={{width:16,height:16,accentColor:"#007AFF",margin:0}} /> No Reference to Annotate
            </label>
            <div style={{height:1,background:"#e3e3e3",margin:"0 -20px"}} />
            <div style={{display:"flex",alignItems:"center",gap:8,font:"400 14px/22px Roboto",color:"#5e5e5e"}}>
              <span>Manual Status Override :</span>
              <div style={{position:"relative"}}>
                <button type="button" onClick={()=>setOvOpen(v=>!v)} style={{display:"inline-flex",alignItems:"center",gap:10,border:"none",background:"transparent",padding:0,color:"#007AFF",font:"400 16px/24px Roboto",cursor:"pointer"}}>{ov==="Met"?"Requirement Met":ov==="Unmet"?"Requirement Unmet":"Select Status"}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{transform:ovOpen?"rotate(180deg)":"none"}}><path d="M5 9l7 7 7-7" stroke="#007AFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                {ovOpen && <React.Fragment>
                  <div onClick={()=>setOvOpen(false)} style={{position:"fixed",inset:0,zIndex:9}} />
                  <div style={{position:"absolute",left:0,top:"calc(100% + 8px)",zIndex:10,width:292,background:"#fff",borderRadius:6,boxShadow:"0 4px 14px rgba(0,0,0,.14)",border:"1px solid #f0f0f0",padding:"4px 14px"}}>
                    <div onClick={()=>{ setOv("Met"); setOvOpen(false); }} style={{display:"flex",alignItems:"center",gap:10,height:40,cursor:"pointer",font:"400 16px/24px Roboto",color:"#5e5e5e",borderBottom:"1px solid #e8e8e8"}}><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 12.5l5 5L20 6.5" stroke="#3E9F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>Requirement Met</div>
                    <div onClick={()=>{ setOv("Unmet"); setOvOpen(false); }} style={{display:"flex",alignItems:"center",gap:10,height:40,cursor:"pointer",font:"400 16px/24px Roboto",color:"#5e5e5e"}}><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3.5L2.8 19.5h18.4L12 3.5z" stroke="#E9572A" strokeWidth="1.8" strokeLinejoin="round"/><path d="M12 10v4.5" stroke="#E9572A" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="17" r="1.1" fill="#E9572A"/></svg>Requirement Unmet</div>
                  </div>
                </React.Fragment>}
              </div>
            </div>
            <div style={{font:"500 14px/22px Roboto",color:"#000"}}>Auditor Notes</div>
            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Enter Notes" style={{width:"100%",boxSizing:"border-box",minHeight:76,resize:"vertical",border:"1px solid #8FB4D9",borderRadius:2,padding:"8px 10px",font:"400 14px/20px Roboto",color:"#333",outline:"none"}} />
            <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:14}}>
              <span onClick={closeEdit} style={{font:"400 14px/22px Roboto",color:"#929599",cursor:"pointer"}}>Cancel</span>
              <button type="button" onClick={()=>{ if (ov) f2fSetOv(row, ov==="Met" ? "Met" : "Not Met"); closeEdit(); }} style={{border:"none",borderRadius:12,background:"#1677FF",color:"#fff",font:"400 14px/22px Roboto",padding:"2px 18px",cursor:"pointer"}}>Save Changes</button>
            </div>
          </div>
        </div>
      </div>}
    </div>
  );
}

function HomeboundCriterion({ label, met }) {
  return (
    <label style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 0",borderBottom:"1px solid #f1f3f5",cursor:"pointer"}}>
      <input type="checkbox" checked={met} readOnly style={{marginTop:3,width:15,height:15,accentColor:"#1677FF"}} />
      <span style={{font:"400 13px/18px Roboto",color:"#3A424A"}}>{label}</span>
    </label>
  );
}

function F2FDetailDrawer({ row, onClose }) {
  useF2FOv();
  const r = f2fEff(row || {});
  const [open, setOpen] = useF({ homebound:true });
  const [tab, setTab] = useF(row && row.harper ? "F2F Encounter Note" : "Discharge Summary");
  const [q, setQ] = useF("");
  const toggle = (k)=>setOpen(o=>({...o,[k]:!o[k]}));
  const fail = r.req !== "Met";
  const date = (r.auditDate||"06/06/25")+"-"+(r.trigger||"Pre-Bill");
  const first = (r.name||"Patient");
  const txt = {font:"400 14px/20px Roboto",color:"#3A424A"};
  const lnk = {color:"#007AFF",cursor:"pointer",font:"400 16px/24px Roboto"};
  const chip = {border:"1px solid #ececec",background:"#fff",borderRadius:3,padding:"10px 16px",font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",whiteSpace:"nowrap"};
  const hp = !!r.harper; const fk = f2fFailKeys(r);
  const fb = (id,t,v)=>({ id, title:t, value:v, sources:[], hl:[] });
  const cards = hp ? F2F_HP_CARDS : [
    { k:"timely", failK:1, title:"Timely Encounter", sub:(r.encounter||"07/15/25")+" | Performed within 90/30 day timeframe", status:"pass", fields:[fb("a","Timely Encounter (90/30)",(r.encounter||"07/15/25")+" | Performed within 90/30 day timeframe")] },
    { k:"eligible", failK:1, title:"Eligible Practitioners", sub:"Dr. John Smith | MD", status:"pass", fields:[fb("a","Eligible Practitioner","Dr. John Smith | MD")] },
    { k:"primary", failK:1, title:"Primary HH Reason", sub:"I44.0: Chronic obstructive pulmonary disease with acute lower respiratory infection", status:"pass", fields:[fb("a","Primary HH Reason","I44.0: Chronic obstructive pulmonary disease with acute lower respiratory infection")] },
    { k:"homebound", title:"HomeBound", sub:fail&&fk.includes("homebound")?"No Reason Found":"Considerable and taxing effort required to leave home", status:fail&&fk.includes("homebound")?"fail":"pass", fields:[fb("a","Homebound Reason",fail&&fk.includes("homebound")?null:"Considerable and taxing effort required to leave home")] },
    { k:"skilled", failK:1, title:"Skilled Services Need", sub:"Skilled nursing 2x/week | Respiratory assessment and management", status:"pass", fields:[fb("a","Skilled Services Need","Skilled nursing 2x/week | Respiratory assessment and management")] },
    { k:"docs", failK:1, title:"Documentation & Signature", sub:"Clinic | Signed by MD | Initial | Need for skilled services", status:"pass", fields:[fb("pocattest","Verify F2F attestation statement on Plan Of Care","I certify that this patient is confined to his/her home and needs intermittent skilled nursing care, physical therapy and/or speech therapy or continues to need occupational therapy. This patient is under my care, and I have authorized the services on this plan of care and will periodically review the plan. I further certify that this patient had a Face-to-Face Encounter performed by a physician or allowed non-physician practitioner that was related to the primary reason the patient requires Home Health services on 09/11/2026."),fb("pocalign","Plan of Care Certification Date Alignment","YES"),fb("a","Signature Status","Clinic | Signed by MD | Initial | Need for skilled services")] },
  ];
  const [hl, setHl] = useF(null);
  const [annot, setAnnot] = useF(null);
  const [expandPane, setExpandPane] = useF(null); const [docView, setDocView] = useF("md"); const [tabMenu, setTabMenu] = useF(false);
  const [expandDoc, setExpandDoc] = useF(false); const [srcOpen, setSrcOpen] = useF(false); const [notesOpen, setNotesOpen] = useF(!!window.__fuOpenNotes); React.useEffect(()=>{ window.__fuOpenNotes=false; },[]);
  const [sel, setSel] = useF(null);
  const [extra, setExtra] = useF({});
  const [critK, setCritK] = useF(null); const [critMenu, setCritMenu] = useF(false); const [subK, setSubK] = useF(null);
  const nm = (()=>{ const p=String(r.name||"Patient").trim().split(/\s+/); return p.length>1 ? (p.slice(1).join(" ")+", "+p[0]).toUpperCase() : p[0].toUpperCase(); })();
  const pages = React.useMemo(()=>{ if (hp) return F2F_HP_PAGES; const y=(d)=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(d||""); return m?m[1]+"/"+m[2]+"/20"+m[3]:null; }; let j=JSON.stringify(F2F_HP_PAGES).split("HARPER, MARGARET L").join(nm).split("40831927554").join(String(r.mrn||"")); const e=y(r.encounter), so=y(r.soc); if(e) j=j.split("08/05/2026").join(e); if(so) j=j.split("08/18/2026").join(so); return JSON.parse(j); },[hp,r.name,r.mrn,r.encounter,r.soc]);
  const docRef = React.useRef(null);
  const onSource = (f,p)=>setHl({ id:f.id, terms:f.hl, page:p, t:Date.now() });
  const cardsM = cards.map(c=>({ ...c, status:(!hp && c.failK) ? (fk.includes(c.k)?"fail":"pass") : c.status, fields:c.fields.map(f=>{ const id=c.k+"|"+f.id, x=extra[id]||[]; return { ...f, id, value:f.value||(x.length?x.map(a=>a.t).join(" … "):f.value), sources:[...new Set([...f.sources,...x.map(a=>a.p)])].sort((p,q)=>p-q), hl:[...f.hl,...x] }; }) }));
  const startAnnot = (f)=>{ setAnnot(f); setSel(null); setHl(null); };
  const stopAnnot = ()=>{ setAnnot(null); setSel(null); try{ window.getSelection().removeAllRanges(); }catch(e){} };
  const captureSel = ()=>{ if(!annot) return; const g=window.getSelection(); const t=g?String(g).replace(/\s+/g," ").trim():""; if(!t||!g.rangeCount) return; let n=g.anchorNode; n = n && (n.nodeType===3 ? n.parentElement : n); const pe = n && n.closest && n.closest("[data-f2f-page]"); const box=docRef.current; const rc=g.getRangeAt(0).getBoundingClientRect(), bc=box.getBoundingClientRect(); setSel({ t, p: pe ? +pe.getAttribute("data-f2f-page") : 1, x: Math.max(8, Math.min(rc.right-bc.left+box.scrollLeft-190, box.clientWidth-210)), y: rc.bottom-bc.top+box.scrollTop+10 }); };
  const confirmSel = ()=>{ if(!annot||!sel) return; const a={ p:sel.p, t:sel.t }; setExtra(x=>({ ...x, [annot.id]:[...(x[annot.id]||[]), a] })); setHl({ id:annot.id, terms:[...annot.hl, a], page:sel.p, t:Date.now() }); stopAnnot(); };
  React.useEffect(()=>{ if(!hl||!docRef.current) return; const el = docRef.current.querySelector('[data-f2f-page="'+hl.page+'"]'); if(el) docRef.current.scrollTo({ top: Math.max(0, el.offsetTop-12), behavior:"smooth" }); },[hl]);
  const pbLineNoSafe = (k)=>({timely:12,eligible:9,primary:13,homebound:21,skilled:31,docs:32}[k]||13);
  const tabs = hp ? ["F2F Encounter Note","Plan of Care"] : ["Discharge Summary","F2F Encounter Note","Plan of Care"];
  const isPoc = hp && tab==="Plan of Care"; const dpages = isPoc ? F2F_POC_PAGES : pages; const dname = isPoc ? "03_HARPER_POC.pdf" : "F2F_Encounter_Note.pdf";
  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,display:"flex"}}>
      <div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(15,23,42,.45)"}} />
      {notesOpen && <F2FNotesSlider key={f2fKey(r)} row={r} persist onClose={()=>setNotesOpen(false)} />}
      <style>{"@keyframes f2fSlide { from { transform: translateX(100%); } to { transform: translateX(0); } }"}</style>
      <div role="dialog" aria-label={"F2F Encounter Audit Summary — "+first} style={{position:"relative",marginLeft:"auto",marginRight:notesOpen?FU_W:0,transform:srcOpen?"translateX(100%)":"none",transition:"margin-right .22s cubic-bezier(0.32,0.72,0,1), transform .22s cubic-bezier(0.32,0.72,0,1)",pointerEvents:srcOpen?"none":"auto",width:notesOpen?"min(2000px, calc(99vw - 420px))":"min(2000px, 99vw)",height:"100%",background:"#fff",display:"flex",flexDirection:"column",boxShadow:"-8px 0 30px rgba(0,0,0,.18)",animation:"f2fSlide .2s ease-out"}}>
        <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",padding:"0 32px 0 38px",background:"#fff",boxShadow:"0 4px 4px rgba(0,0,0,.06)",position:"relative",zIndex:2}}>
          <div style={{display:"flex",alignItems:"center",height:48,paddingRight:16,borderRight:"1px solid #ececec",gap:10,minWidth:0,flexShrink:1}}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.5h8l3 3V10" stroke="#3B6FB6" strokeWidth="1.7" strokeLinejoin="round"/><path d="M7 3.5a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h5" stroke="#3B6FB6" strokeWidth="1.7" strokeLinecap="round"/><path d="M8.5 9h6M8.5 12.5h4M8.5 16h3" stroke="#3B6FB6" strokeWidth="1.7" strokeLinecap="round"/><path d="M14 19.5l5.6-5.6 1.9 1.9-5.6 5.6-2.4.5z" fill="#3B6FB6"/></svg>
            <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0,textTransform:"capitalize"}}>{first} - {r.mrn}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",height:48,padding:"0 16px 0 14px",borderRight:"1px solid #ececec",flexShrink:0}}>
            <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",whiteSpace:"nowrap"}}>SOC : {r.soc}</span>
          </div>
          <div style={{marginLeft:"auto",paddingLeft:16,display:"flex",alignItems:"center",gap:0,flexShrink:0}}>
            <span style={{font:"400 16px/24px Roboto",color:"rgba(0,0,0,.75)",whiteSpace:"nowrap",marginRight:12}}>F2F Audit Date :</span>
            <span style={{display:"inline-flex",alignItems:"center",justifyContent:"space-between",gap:18,width:163,height:26,padding:"0 10px 0 14px",border:"1px solid #007AFF",borderRadius:5,color:"#007AFF",font:"400 14px/18px Roboto",boxSizing:"border-box",whiteSpace:"nowrap"}}>{date}<svg width="13" height="13" viewBox="0 0 24 24"><path d="M3 7h18l-9 11z" fill="#007AFF"/></svg></span>
            <span style={{display:"inline-flex",alignItems:"center",gap:7,marginLeft:24,paddingRight:16,height:32,borderRight:"1px solid #e3e3e3",cursor:"pointer",color:"#007AFF",font:"500 20px/24px Roboto",whiteSpace:"nowrap"}}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#007AFF"/><path d="M16.8 9.2A5.2 5.2 0 1 0 17.3 13.3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/><path d="M17.4 5.8v4.2h-4.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>Rerun</span>
            <span title="Download" role="button" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:46,height:32,borderRight:"1px solid #e3e3e3",cursor:"pointer"}}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" fill="#728DAB" d="M12 1.998V8.498C12 8.896 12.158 9.277 12.439 9.559C12.721 9.84 13.102 9.998 13.5 9.998H20V19.998C20 20.529 19.789 21.037 19.414 21.412C19.039 21.787 18.53 21.998 18 21.998H6C5.47 21.998 4.961 21.787 4.586 21.412C4.211 21.037 4 20.529 4 19.998V3.998C4 3.468 4.211 2.959 4.586 2.584C4.961 2.209 5.47 1.998 6 1.998H12ZM12 10.998C11.735 10.998 11.48 11.103 11.293 11.291C11.105 11.479 11 11.733 11 11.998V14.706L10.586 14.292C10.397 14.11 10.145 14.009 9.883 14.011C9.62 14.014 9.37 14.119 9.184 14.304C8.999 14.49 8.894 14.74 8.891 15.003C8.889 15.265 8.99 15.517 9.172 15.706L11.292 17.828C11.385 17.921 11.495 17.995 11.617 18.045C11.738 18.095 11.868 18.121 12 18.121C12.131 18.121 12.261 18.095 12.382 18.045C12.504 17.995 12.614 17.921 12.707 17.828L14.828 15.706C14.924 15.614 15 15.504 15.052 15.382C15.105 15.259 15.132 15.128 15.133 14.995C15.134 14.863 15.109 14.731 15.059 14.608C15.009 14.485 14.934 14.374 14.84 14.28C14.747 14.186 14.635 14.112 14.512 14.061C14.389 14.011 14.257 13.986 14.125 13.987C13.992 13.988 13.861 14.016 13.739 14.068C13.617 14.12 13.506 14.197 13.414 14.292L13 14.706V11.998C13 11.733 12.895 11.479 12.707 11.291C12.52 11.103 12.265 10.998 12 10.998ZM14 2.041C14.379 2.121 14.726 2.31 15 2.584L19.414 6.998C19.688 7.272 19.877 7.619 19.957 7.998H14V2.041Z"/></svg></span>
            <button type="button" onClick={onClose} aria-label="Close" style={{background:"transparent",border:"none",cursor:"pointer",padding:0,marginLeft:16,width:36,height:32,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="#000" strokeWidth="2.4" strokeLinecap="round"/></svg></button>
          </div>
        </div>
        <div style={{flex:1,minHeight:0,position:"relative",display:"flex",padding:"30px 0 0 40px",gap:35}}>
          <div style={{flex:"0 1 624px",minWidth:380,display:"flex",flexDirection:"column",gap:17,minHeight:0}}>
            <div style={{display:"flex",alignItems:"center",gap:4,height:34,flexShrink:0}}>
              <span style={{font:"600 22px/24px Roboto",color:"#333",textTransform:"capitalize"}}>F2F Encounter Audit Summary</span>
              <span style={{display:"inline-flex",alignItems:"center",gap:8,height:34,padding:"0 22px",borderRadius:17,background:fail?"#E0524E":"#2E9E4A",color:"#fff",font:"500 16px/20px Roboto",marginLeft:12,whiteSpace:"nowrap"}}>{fail?"✕":"✓"} F2F Requirement {fail?"Unmet":"Met"}</span>
            </div>
            <div style={{height:1,background:"#dadada",margin:"0 -40px 0 -40px",flexShrink:0}} />
            <div className="ws-scrollbody" style={{flex:1,minHeight:0,overflowY:"auto",display:"flex",flexDirection:"column",gap:16,paddingBottom:32}}>
              {cardsM.map(c=>(
                <F2FAccordion row={r} key={c.k} title={c.title} sub={c.sub} status={c.status} fields={c.fields} activeId={hl&&hl.id} annotId={annot&&annot.id} onAnnotate={startAnnot} onSource={onSource} open={!!open[c.k]} onToggle={()=>toggle(c.k)} />
              ))}
              <div style={{border:"1px solid #e2e2e2",borderRadius:4,background:"#fff",flexShrink:0}}>
                <div onClick={()=>toggle("log")} style={{display:"flex",alignItems:"center",gap:12,padding:"16px 18px",cursor:"pointer",userSelect:"none"}}>
                  <svg width="12" height="12" viewBox="0 0 12 12" style={{transform:open.log?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M3 1.5l6 4.5-6 4.5z" fill="#777"/></svg>
                  <span style={{font:"500 20px/24px Roboto",color:"#333"}}>Audit Log</span>
                </div>
                {open.log && <div style={{padding:"0 18px 16px 42px",display:"flex",flexDirection:"column",gap:10}}>
                  {[["Automated audit completed","Today, 9:04 AM"],["Discharge summary linked","Yesterday, 4:41 PM"],["F2F requirement flagged for review","2 days ago"]].map(([t,d])=>(
                    <div key={t} style={{display:"flex",justifyContent:"space-between",...txt}}><span>{t}</span><span style={{color:"#94a3b8"}}>{d}</span></div>
                  ))}
                </div>}
              </div>
            </div>
          </div>
          <div style={{flex:"1 1 0",minWidth:300,display:"flex",flexDirection:"column",minHeight:0,marginRight:0}}>
            <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:20,height:34,marginBottom:20,paddingRight:72,flexShrink:0}}>
              <span style={{font:"400 16px/24px Roboto",color:"#333",whiteSpace:"nowrap"}}><b style={{fontWeight:500}}>Auditor :</b> E5 Agent</span>
              <span style={{width:1,height:30,background:"#dbdbdb"}} />
              <span style={lnk}>Automation Log</span>
              <span style={{width:1,height:30,background:"#dbdbdb"}} />
              <button type="button" data-fu-trigger="1" onClick={()=>{ window.__fuAdd=false; setNotesOpen(o=>!o); }} style={{...lnk,border:"none",background:"transparent",padding:0,textDecoration:notesOpen?"underline":"none"}}>Notes and Follow-up</button>
            </div>
            <div style={{flex:1,minHeight:0,border:"1px solid #eaeaea",borderRight:"none",borderBottom:"none",display:"flex",flexDirection:"column",background:"#f7f7f9"}}>
              <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 26px",background:"#f7f7f9"}}>
                <span style={{font:"500 16px/19px Roboto",color:"#000"}}>Audited F2F Documents</span>
                <span style={{display:"inline-flex",alignItems:"center",gap:14}}>
                <span role="button" title="Expand document view" aria-label="Expand document view" onClick={()=>setExpandDoc(true)} style={{width:29,height:29,border:"1px solid #7E8B99",borderRadius:6,background:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M9.5 1.5h5v5M6.5 14.5h-5v-5M14.5 1.5L9 7M1.5 14.5L7 9" stroke="#333" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                <label style={{position:"relative",width:233,height:29}}>
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{position:"absolute",left:10,top:8}}><circle cx="7" cy="7" r="5" stroke="#9EA8B3" strokeWidth="1.6"/><path d="M11 11l3.5 3.5" stroke="#9EA8B3" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find in Documents" style={{width:"100%",height:"100%",boxSizing:"border-box",border:"1px solid #7E8B99",borderRadius:6,padding:"0 10px 0 32px",font:"400 13px/16px Roboto",color:"#333",outline:"none",background:"#fff"}} />
                </label>
                </span>
              </div>
              <div role="tablist" style={{display:"flex",gap:27,padding:"0 28px",background:"#fcfdff",borderBottom:"1px solid #cbcbcb",flexShrink:0}}>
                {tabs.map(t=>(<span key={t} style={{position:"relative",display:"inline-flex"}}><button role="tab" aria-selected={tab===t} type="button" onClick={()=>{ if(tab===t) setTabMenu(m=>!m); else { setTab(t); setTabMenu(false); } }} style={{height:46,border:"none",background:"transparent",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",gap:8,whiteSpace:"nowrap",maxWidth:340,font:"400 18px/22px Roboto",color:tab===t?"#007AFF":"#6a717d",borderBottom:"2px solid "+(tab===t?"#007AFF":"transparent"),marginBottom:-1}}><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",minWidth:0}}>{t} - {docView==="src"?"source file":"markdown"}</span><svg width="12" height="12" viewBox="0 0 24 24" style={{flexShrink:0,display:"none"}}></svg><svg width="12" height="12" viewBox="0 0 24 24" style={{transform:tabMenu&&tab===t?"rotate(180deg)":"none",transition:"transform .15s"}}><path d="M4 8h16l-8 10z" fill="currentColor"/></svg></button>
                  {tabMenu && tab===t && <div style={{position:"absolute",left:0,top:48,minWidth:"100%",background:"#fff",borderRadius:6,boxShadow:"0 6px 16px rgba(0,0,0,.16)",padding:"6px 0",zIndex:10,whiteSpace:"nowrap"}}>
                    {[["md","markdown"],["src","source file"]].map(([k,l])=>(<div key={k} role="option" aria-selected={docView===k} onClick={()=>{ setDocView(k); setTabMenu(false); }} style={{padding:"8px 16px",font:"400 15px/20px Roboto",color:docView===k?"#007AFF":"#333",background:docView===k?"#E6F1FF":"transparent",cursor:"pointer"}} onMouseEnter={e=>{ if(docView!==k) e.currentTarget.style.background="#f2f3f5"; }} onMouseLeave={e=>{ e.currentTarget.style.background=docView===k?"#E6F1FF":"transparent"; }}>{t} - {l}</div>))}
                  </div>}</span>))}
              </div>
              <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column"}}>
                {docView==="src" && <div style={{flex:1,minHeight:0,display:"flex",padding:"16px 20px 20px 20px",background:"#fcfdff"}}><F2FSourceViewer pages={dpages} name={hp?"HARPER, MARGARET L":nm} mrn={r.mrn} terms={[...(hl?hl.terms:[]),...(q.trim()?[{t:q.trim()}]:[])]} docName={dname} wide={true} /></div>}
                <div ref={docRef} onMouseUp={captureSel} className="ws-scrollbody" style={{display:docView==="src"?"none":"block",flex:1,minHeight:0,overflow:"auto",position:"relative",background:"#fcfdff",padding:"28px 64px 28px 5%",cursor:annot?"text":"default"}}>
                  <div style={{display:"flex",flexDirection:"column",gap:annot?27:39,...(annot?{border:"3px dashed #007AFF",padding:"22px 12px 14px",boxSizing:"border-box",position:"relative"}:null)}}>
                    {annot && <div style={{position:"absolute",top:-17,left:"50%",transform:"translateX(-50%)",height:33,padding:"0 22px",borderRadius:40,background:"#007AFF",color:"#fff",font:"400 16px/33px Roboto",whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",gap:8,zIndex:3,userSelect:"none"}}><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M6 1.5a1.2 1.2 0 0 1 2.4 0V7l4 .9c.9.2 1.4 1 1.3 1.9l-.4 3.3c-.1.8-.8 1.4-1.6 1.4H7.6c-.5 0-1-.3-1.3-.7L3 10.4c-.4-.5 0-1.3.7-1.3.2 0 .5.1.7.3L6 10.4V1.5z" fill="#fff"/></svg>Annotate Reference</div>}
                    {dpages.map(pg=>(<F2FMdPage key={pg.n} pg={pg} annotate={!!annot} name={hp?"HARPER, MARGARET L":nm} mrn={r.mrn} terms={[...(hl?hl.terms.filter(x=>x.p===pg.n):[]), ...(q.trim()?[{t:q.trim()}]:[])]} />))}
                  </div>
                  {annot && sel && <div onMouseDown={e=>e.preventDefault()} style={{position:"absolute",left:sel.x,top:sel.y,width:190,boxSizing:"border-box",padding:4,borderRadius:6,background:"#1677FF",boxShadow:"0 9px 28px 8px rgba(0,0,0,.05), 0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08)",display:"flex",flexDirection:"column",gap:4,zIndex:5}}>
                    <div role="button" onClick={confirmSel} style={{height:40,display:"flex",alignItems:"center",padding:"0 14px",borderRadius:4,color:"rgba(255,255,255,.95)",font:"400 16px/22px Roboto",cursor:"pointer"}} onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,.16)"; }} onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; }}>Confirm Selection</div>
                    <div role="button" onClick={stopAnnot} style={{height:40,display:"flex",alignItems:"center",padding:"0 14px",borderRadius:4,color:"rgba(255,255,255,.8)",font:"400 16px/22px Roboto",cursor:"pointer"}} onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,.16)"; }} onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; }}>Cancel</div>
                  </div>}
                  {annot && !sel && <div style={{position:"sticky",bottom:0,marginTop:10,display:"flex",justifyContent:"center"}}><span onClick={stopAnnot} style={{background:"#fff",border:"1px solid #cfe2fb",borderRadius:20,padding:"4px 14px",font:"400 13px/18px Roboto",color:"#475569",cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,.08)"}}>Select text for “{annot.title}” · Cancel</span></div>}
                </div>
                
              </div>
            </div>
          </div>
          <div role="button" onClick={()=>setSrcOpen(true)} style={{position:"absolute",right:0,top:"52%",width:50,height:182,boxSizing:"border-box",borderRadius:"6px 0 0 6px",background:"#ECF5FF",border:"2px solid #007AFF",borderRight:"1px solid #007AFF",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
            <span style={{transform:"rotate(-90deg)",whiteSpace:"nowrap",font:"500 18px/21px Roboto",color:"#007AFF"}}>View Source Docs</span>
          </div>
        </div>
        {expandDoc && <div role="dialog" aria-label={"Expanded document view — "+first} style={{position:"absolute",top:0,left:0,right:0,bottom:0,background:"#fff",display:"flex",zIndex:6}}>
          <div style={{flex:"0 0 40%",minWidth:360,maxWidth:640,display:"flex",flexDirection:"column",minHeight:0,borderRight:"1px solid #eaeaea"}}>
            <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",gap:16,padding:"0 24px 0 38px",boxShadow:"0 4px 4px rgba(0,0,0,.06)",position:"relative",zIndex:2}}>
              <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",textTransform:"capitalize",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0}}>{first} - {r.mrn}</span>
              <span style={{width:1,height:32,background:"#ececec",flexShrink:0}} />
              <span style={{display:"inline-flex",alignItems:"center",gap:8,height:34,padding:"0 22px",borderRadius:17,background:fail?"#E0524E":"#2E9E4A",color:"#fff",font:"500 16px/20px Roboto",whiteSpace:"nowrap",flexShrink:0}}>{fail?"✕":"✓"} F2F Requirement {fail?"Unmet":"Met"}</span>
            </div>
            <div className="ws-scrollbody" style={{flex:1,minHeight:0,overflowY:"auto",display:"flex",flexDirection:"column",gap:16,padding:"24px 24px 32px 38px"}}>
              {cardsM.map(c=>(
                <F2FAccordion row={r} key={"x"+c.k} title={c.title} sub={c.sub} status={c.status} fields={c.fields} activeId={hl&&hl.id} annotId={annot&&annot.id} onAnnotate={startAnnot} onSource={onSource} open={!!open[c.k]} onToggle={()=>toggle(c.k)} />
              ))}
            </div>
          </div>
          <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",minHeight:0,background:"#f7f7f9"}}>
            <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",gap:12,padding:"0 32px 0 26px",boxShadow:"0 4px 4px rgba(0,0,0,.06)",position:"relative",zIndex:2,background:"#fff"}}>
              <div role="tablist" style={{display:"flex",gap:27,alignSelf:"stretch"}}>{tabs.map(t=>(<button key={t} role="tab" aria-selected={tab===t} type="button" onClick={()=>setTab(t)} style={{height:72,border:"none",background:"transparent",cursor:"pointer",padding:0,whiteSpace:"nowrap",font:"400 18px/22px Roboto",color:tab===t?"#007AFF":"#6a717d",borderBottom:"2px solid "+(tab===t?"#007AFF":"transparent"),marginBottom:0}}>{t}</button>))}</div>
              <span style={{marginLeft:"auto",display:"inline-flex",alignItems:"center",gap:12}}>
                <span role="button" title="Collapse document view" aria-label="Collapse document view" onClick={()=>setExpandDoc(false)} style={{width:29,height:29,border:"1px solid #7E8B99",borderRadius:6,background:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M14.5 6.5h-5v-5M1.5 9.5h5v5M9.5 6.5L15 1M6.5 9.5L1 15" stroke="#333" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                <button type="button" onClick={onClose} aria-label="Close" title="Close" style={{background:"transparent",border:"none",cursor:"pointer",padding:0,width:36,height:32,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="#000" strokeWidth="2.4" strokeLinecap="round"/></svg></button>
              </span>
            </div>
            <div style={{flex:1,minHeight:0,display:"flex",padding:"16px 20px 20px 20px",background:"#fcfdff"}}><F2FSourceViewer thumbsOpen={false} pages={dpages} name={hp?"HARPER, MARGARET L":nm} mrn={r.mrn} terms={[...(hl?hl.terms:[]),...(q.trim()?[{t:q.trim()}]:[])]} docName={dname} wide={true} /></div>
          </div>
        </div>}
      </div>
      {srcOpen && <div role="dialog" aria-label={"Source documents — "+first} style={{position:"absolute",top:0,bottom:0,right:0,width:"min(1600px, 94vw)",background:"#fff",display:"flex",flexDirection:"column",zIndex:5,borderLeft:"1px solid #e5e7eb",animation:"f2fSlide .2s ease-out"}}>
        <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",gap:16,padding:"0 32px 0 31px",boxShadow:"0 4px 4px rgba(0,0,0,.06)",position:"relative",zIndex:2}}>
          <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",textTransform:"capitalize",whiteSpace:"nowrap"}}>{first} - {r.mrn}</span>
          <span style={{width:1,height:32,background:"#ececec"}} />
          <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",whiteSpace:"nowrap"}}>SOC : {r.soc}</span>
          <span style={{marginLeft:"auto",font:"400 16px/24px Roboto",color:"rgba(0,0,0,.75)"}}>F2F Audit Date : <span style={{color:"#007AFF"}}>{date}</span></span>
          <button type="button" onClick={()=>setSrcOpen(false)} aria-label="Close" style={{background:"transparent",border:"none",cursor:"pointer",padding:0,width:36,height:32,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="#000" strokeWidth="2.4" strokeLinecap="round"/></svg></button>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12,height:52,margin:"20px 40px 0",flexShrink:0}}>
          <span style={{font:"600 22px/24px Roboto",color:"#333",textTransform:"capitalize"}}>F2F Encounter Audit Summary</span>
          <span style={{display:"inline-flex",alignItems:"center",gap:8,height:34,padding:"0 22px",borderRadius:17,background:fail?"#E0524E":"#2E9E4A",color:"#fff",font:"500 16px/20px Roboto",whiteSpace:"nowrap"}}>{fail?"✕":"✓"} F2F Requirement {fail?"Unmet":"Met"}</span>
        </div>
        {(()=>{ const ci=Math.max(0,cardsM.findIndex(c=>c.k===(critK||"primary"))); const cc=cardsM[ci]; const nav=(d)=>{ const n=cardsM[(ci+d+cardsM.length)%cardsM.length]; setCritK(n.k); setCritMenu(false); }; const subs=(c)=>c.k==="skilled"?["Skilled Services Ordered","Skilled Services Reason"]:c.fields.map(f=>f.title); const srcs=[...new Set(cc.fields.flatMap(f=>f.sources))]; const arrow=(d,on)=><span role="button" onClick={()=>nav(d)} style={{width:20,height:20,borderRadius:10,background:on?"#1677FF":"#BFD9FB",display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><svg width="10" height="10" viewBox="0 0 10 10"><path d={d<0?"M6.5 1.5L3 5l3.5 3.5":"M3.5 1.5L7 5 3.5 8.5"} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></span>;
          return (<div style={{flexShrink:0,margin:"0 40px",position:"relative",zIndex:4}}>
            <div style={{height:1,background:"#dadada",marginBottom:14}} />
            <div style={{display:"flex",alignItems:"center",gap:16,height:28}}>
              <div role="button" onClick={()=>setCritMenu(o=>!o)} style={{display:"inline-flex",alignItems:"center",gap:8,cursor:"pointer",font:"500 14px/18px Roboto",color:"#222"}}>
                <svg width="22" height="18" viewBox="0 0 22 18" fill="none"><circle cx="8" cy="10" r="6.5" stroke="#3E9F4A" strokeWidth="1.3"/><path d="M5 10l2.2 2.2L11 8" stroke="#3E9F4A" strokeWidth="1.4" fill="none" strokeLinecap="round"/><path d="M17 1l1 2.2L20.2 4 18 5l-1 2.2L16 5l-2.2-1L16 3.2z" fill="#E8A92B"/></svg>
                {cc.title}<svg width="14" height="14" viewBox="0 0 24 24"><path d="M4 8h16l-8 10z" fill="#1677FF"/></svg>
              </div>
              <span style={{marginLeft:"auto",display:"inline-flex",gap:8}}>{arrow(-1,false)}{arrow(1,true)}</span>
            </div>
            {critMenu && <div style={{position:"absolute",left:0,top:42,width:242,background:"#fff",borderRadius:6,boxShadow:"0 6px 16px rgba(0,0,0,.14)",padding:"6px 0",display:"flex",flexDirection:"column"}}>
              {cardsM.map(c=>(<div key={c.k} onMouseEnter={()=>setSubK(c.k)} onClick={()=>{ setCritK(c.k); setCritMenu(false); }} style={{position:"relative",height:32,margin:"0 4px",padding:"0 8px 0 10px",borderRadius:3,display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer",font:"400 13px/16px Roboto",color:"#222",background:subK===c.k?"#E6F1FF":c.k===cc.k?"#F2F3F5":"transparent"}}>{c.title}<svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 1.5L6.5 5 3 8.5" stroke="#555" strokeWidth="1.2" fill="none"/></svg>
                {subK===c.k && <div style={{position:"absolute",left:"100%",top:0,marginLeft:8,minWidth:176,background:"#fff",borderRadius:4,boxShadow:"0 6px 16px rgba(0,0,0,.14)",padding:"6px 0"}}>{subs(c).map(t=>(<div key={t} onClick={e=>{ e.stopPropagation(); setCritK(c.k); setCritMenu(false); }} style={{padding:"4px 12px",font:"400 12px/18px Roboto",color:"#333",whiteSpace:"nowrap"}}>{t}</div>))}</div>}
              </div>))}
            </div>}
            <div style={{display:"flex",marginTop:12,background:"#f2f2f4",border:"1px solid #e4e6ea",minHeight:70}}>
              <div style={{flex:"0 0 40%",padding:"10px 14px",borderRight:"1px solid #e4e6ea",boxSizing:"border-box"}}>
                <div style={{background:"#fff",border:"1px solid #e2e2e2",borderRadius:3,padding:"8px 10px",boxShadow:"0 1px 3px rgba(0,0,0,.08)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",font:"400 11px/14px Roboto",color:"#333"}}>{cc.title}<svg width="11" height="11" viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3" stroke="#3E9F4A" strokeWidth="1.4" fill="none"/></svg></div>
                  <div style={{font:"400 10px/14px Roboto",color:"#555",marginTop:6,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{cc.sub}</div>
                </div>
              </div>
              <div style={{flex:1,padding:"10px 24px",font:"400 14px/20px Roboto",color:"#333"}}>Sources ({srcs.length||1})
                <div style={{color:"#007AFF",textDecoration:"underline",cursor:"pointer",marginTop:4,font:"400 14px/20px Roboto"}} onClick={()=>{ const f=cc.fields[0]; if(f) onSource(f,(f.sources[0]||1)); }}>{(tabs[0]||"Discharge Summary")}, line {pbLineNoSafe(cc.k)} “{String(cc.fields[0]&&cc.fields[0].value||cc.sub).slice(0,40)}…”</div>
              </div>
            </div>
          </div>); })()}
        <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column",background:"#f6f8fd",marginTop:12,position:"relative"}}>
          <div style={{height:72,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 42px"}}>
            <span style={{font:"500 16px/19px Roboto",color:"#000"}}>Audited F2F Documents - Comparison Mode</span>
            <label style={{position:"relative",width:234,height:29}}>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{position:"absolute",left:10,top:8}}><circle cx="7" cy="7" r="5" stroke="#9EA8B3" strokeWidth="1.6"/><path d="M11 11l3.5 3.5" stroke="#9EA8B3" strokeWidth="1.6" strokeLinecap="round"/></svg>
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find in Documents" style={{width:"100%",height:"100%",boxSizing:"border-box",border:"1px solid #7E8B99",borderRadius:6,padding:"0 10px 0 32px",font:"400 13px/16px Roboto",color:"#333",outline:"none",background:"#fff"}} />
            </label>
          </div>
          <div role="tablist" style={{display:"flex",gap:27,padding:"0 40px",background:"#f6f6f6",borderBottom:"1px solid #cbcbcb",flexShrink:0}}>
            {tabs.map(t=>(<button key={t} role="tab" aria-selected={tab===t} type="button" onClick={()=>setTab(t)} style={{height:46,border:"none",background:"transparent",cursor:"pointer",padding:0,font:"400 18px/22px Roboto",color:tab===t?"#007AFF":"#6a717d",borderBottom:"2px solid "+(tab===t?"#007AFF":"transparent"),marginBottom:-1}}>{t}</button>))}
          </div>
          <div style={{flex:1,minHeight:0,display:"grid",gridTemplateColumns:expandPane?"minmax(0,1fr)":"minmax(0,1fr) minmax(0,1fr)",gap:40,padding:"28px 70px 20px 42px",background:"#f6f6f6"}}>
            <div style={{display:expandPane==="src"?"none":"flex",flexDirection:"column",minHeight:0,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}><span style={{font:"500 13px/16px Roboto",color:"#64748b"}}>Parsed Markdown (.md)</span><span style={{display:"inline-flex",alignItems:"center",gap:16}}><button type="button" onClick={()=>setExpandPane(p=>p==="md"?null:"md")} style={{display:"inline-flex",alignItems:"center",gap:5,border:"1px solid #cfe2fb",background:"#ECF5FF",borderRadius:4,cursor:"pointer",padding:"2px 8px",font:"500 12px/16px Roboto",color:"#007AFF"}}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#007AFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8"/></svg>{expandPane==="md"?"Collapse":"Expand"}</button><button type="button" onClick={e=>{ const body=e.currentTarget.parentElement.nextElementSibling; const w=window.open("","_blank"); if(!w) return; w.document.write('<!doctype html><html><head><base href="'+location.href+'"><title>Parsed Markdown (.md) — '+first+'</title><style>body{margin:0;padding:24px;background:#f6f6f6;font-family:Roboto,Arial,sans-serif}img{max-width:100%}</style></head><body>'+body.innerHTML+'</body></html>'); w.document.close(); }} style={{display:"inline-flex",alignItems:"center",gap:5,border:"none",background:"transparent",cursor:"pointer",padding:0,font:"400 12px/16px Roboto",color:"#007AFF"}}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#007AFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1h4v4M11 1L5.5 6.5M9 7v3.5H1.5V3H5"/></svg>Open in new tab</button></span></div>
              <div className="ws-scrollbody" style={{flex:1,minHeight:0,overflow:"auto",background:"#fff",boxShadow:"-4px -4px 10px 3px rgba(0,0,0,.03), 4px 4px 10px 3px rgba(0,0,0,.03)",padding:"24px 28px",boxSizing:"border-box"}}>
                <div style={{display:"flex",flexDirection:"column",gap:39}}>
                  {pages.map(pg=>(<F2FHarperPage key={pg.n} pg={pg} annotate={true} name={hp?"HARPER, MARGARET L":nm} mrn={r.mrn} terms={[...(hl?hl.terms.filter(x=>x.p===pg.n):[]), ...(q.trim()?[{t:q.trim()}]:[])]} />))}
                </div>
              </div>
            </div>
            <div style={{display:expandPane==="md"?"none":"flex",flexDirection:"column",minHeight:0,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}><span style={{font:"500 13px/16px Roboto",color:"#64748b"}}>Source Document</span><span style={{display:"inline-flex",alignItems:"center",gap:16}}><button type="button" onClick={()=>setExpandPane(p=>p==="src"?null:"src")} style={{display:"inline-flex",alignItems:"center",gap:5,border:"1px solid #cfe2fb",background:"#ECF5FF",borderRadius:4,cursor:"pointer",padding:"2px 8px",font:"500 12px/16px Roboto",color:"#007AFF"}}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#007AFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8"/></svg>{expandPane==="src"?"Collapse":"Expand"}</button><button type="button" onClick={e=>{ const body=e.currentTarget.parentElement.nextElementSibling; const w=window.open("","_blank"); if(!w) return; w.document.write('<!doctype html><html><head><base href="'+location.href+'"><title>Source Document — '+first+'</title><style>body{margin:0;padding:24px;background:#f6f6f6;font-family:Roboto,Arial,sans-serif}img{max-width:100%}</style></head><body>'+body.innerHTML+'</body></html>'); w.document.close(); }} style={{display:"inline-flex",alignItems:"center",gap:5,border:"none",background:"transparent",cursor:"pointer",padding:0,font:"400 12px/16px Roboto",color:"#007AFF"}}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#007AFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1h4v4M11 1L5.5 6.5M9 7v3.5H1.5V3H5"/></svg>Open in new tab</button></span></div>
              <F2FSourceViewer pages={dpages} name={hp?"HARPER, MARGARET L":nm} mrn={r.mrn} terms={[...(hl?hl.terms:[]),...(q.trim()?[{t:q.trim()}]:[])]} docName={dname} wide={expandPane==="src"} />
            </div>
          </div>
        </div>
        <div role="button" onClick={()=>setSrcOpen(false)} style={{position:"absolute",right:0,top:"52%",width:50,height:182,boxSizing:"border-box",borderRadius:"6px 0 0 6px",background:"#ECF5FF",border:"2px solid #007AFF",borderRight:"1px solid #007AFF",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",zIndex:6}}>
          <span style={{transform:"rotate(-90deg)",whiteSpace:"nowrap",font:"500 18px/21px Roboto",color:"#007AFF"}}>Close Source Doc</span>
        </div>
      </div>}
    </div>
  );
}

const F2F_FILTER_FIELDS = [
  { key:"fuStatus", label:"Follow-up Date", custom:"date", options:["Due Today","Next 7 Days","Later","No Follow-up","Overdue"] },
  { key:"branch",  label:"Branch" },
  { key:"refSrc",  label:"Referral Source" },
  { key:"trigger", label:"Audit Trigger" },
  { key:"auditor", label:"Auditor" },
  { key:"remain",  label:"Days Remaining", custom:"f2fRemain" },
];
const F2F_CR = "Custom range ";
const f2fParse = (d)=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(d||""); return m ? new Date(2000+ +m[3], +m[1]-1, +m[2]) : null; };
const f2fFmt = (d)=>String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+String(d.getFullYear()).slice(2);
const f2fRemainMatch = (r, values) => values.some(v=>{
  if (v==="Closed" || v==="Past Due") return r.remain===v;
  if (v.indexOf(F2F_CR)===0) { const [lo,hi]=v.slice(F2F_CR.length).replace(/ days?$/,"").split(" – ").map(Number); const m=/^(\d+)\s+days?\s+left/i.exec(r.remain||""); const n=m?+m[1]:null; return n!=null && n>=lo && n<=hi; }
  return false;
});

function F2FDaysRange({ from, to, onChange }) {
  const inp=(label,val,key)=>(<div style={{flex:1,minWidth:0}}><div style={{font:"500 11px/14px Roboto",color:"#94a3b8",marginBottom:4}}>{label}</div>
    <input type="number" min="0" value={val} placeholder="0" onChange={(e)=>{ const v=e.target.value.replace(/[^0-9]/g,""); onChange(key==="from"?v:from, key==="to"?v:to); }} style={{width:"100%",boxSizing:"border-box",height:34,border:"1px solid #cbd5e1",borderRadius:6,padding:"0 10px",font:"400 13px/18px Roboto",color:"#0f172a",outline:"none",background:"#fff"}} onFocus={e=>e.target.style.borderColor="#2563eb"} onBlur={e=>e.target.style.borderColor="#cbd5e1"} /></div>);
  const bad = from!=="" && to!=="" && +from>+to;
  return (
    <div style={{marginTop:10}}>
      <div style={{display:"flex",gap:12}}>{inp("From (days)",from,"from")}{inp("To (days)",to,"to")}</div>
      {bad && <div style={{font:"400 11px/14px Roboto",color:"#dc2626",marginTop:6}}>From must be less than or equal to To.</div>}
    </div>
  );
}

function F2FValueSelect({ field, options, selected, onChange }) {
  const [open, setOpen] = useF(false);
  const isFu = field==="fuStatus";
  const trigRef = React.useRef(null); const [bpos, setBpos] = useF(null);
  React.useLayoutEffect(()=>{ if(!open){ setBpos(null); return; } const place=()=>{ if(!trigRef.current) return; const r=trigRef.current.getBoundingClientRect(); setBpos({ left:r.left, top:r.bottom+4, width:r.width }); }; place(); window.addEventListener("resize",place); window.addEventListener("scroll",place,true); return ()=>{ window.removeEventListener("resize",place); window.removeEventListener("scroll",place,true); }; },[open]);
  const fuCustom = selected.find(v=>String(v).indexOf("Custom: ")===0);
  const [calRect, setCalRect] = useF(null); const calT = React.useRef(null);
  const calOpen = (el)=>{ clearTimeout(calT.current); setCalRect(el.getBoundingClientRect()); };
  const calClose = ()=>{ clearTimeout(calT.current); calT.current=setTimeout(()=>setCalRect(null),180); };
  const isRemain = field==="remain";
  const opts = isRemain ? ["Closed","Past Due"] : options;
  const customVal = selected.find(v=>v.indexOf(F2F_CR)===0);
  const [crOn, setCrOn] = useF(!!customVal);
  const [rng, setRng] = useF(()=>{ if(!customVal) return { from:"", to:"" }; const [a,b]=customVal.slice(F2F_CR.length).replace(/ days?$/,"").split(" – "); return { from:a, to:b }; });
  const plain = selected.filter(v=>v.indexOf(F2F_CR)!==0 && String(v).indexOf("Custom: ")!==0);
  const boxRef = React.useRef(null), crRef = React.useRef(null);
  const [pos, setPos] = useF(null);
  React.useLayoutEffect(()=>{ if(!(open && crOn && crRef.current && boxRef.current)) { setPos(null); return; }
    const place=()=>{ if(!crRef.current||!boxRef.current) return; const rr=crRef.current.getBoundingClientRect(), br=boxRef.current.getBoundingClientRect(); const W=300,H=170; setPos({ left:Math.max(8,Math.min(br.right+8, window.innerWidth-W-8)), top:Math.max(8,Math.min(rr.top-8, window.innerHeight-H-8)) }); };
    place(); window.addEventListener("resize",place); return ()=>window.removeEventListener("resize",place); },[open,crOn]);
  const toggle=(v)=>onChange(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v]);
  const setRange=(from,to)=>{ setRng({from,to}); const rest=selected.filter(v=>v.indexOf(F2F_CR)!==0); onChange(from!==""&&to!==""&&+from<=+to ? [...rest, F2F_CR+(+from)+" – "+(+to)+" days"] : rest); };
  const toggleCR=()=>{ if(crOn){ setCrOn(false); onChange(selected.filter(v=>v.indexOf(F2F_CR)!==0)); setRng({from:"",to:""}); } else setCrOn(true); };
  const summary = plain.concat(customVal?[customVal]:[]).concat(fuCustom?[fuCustom]:[]);
  const row=(label,on,click,rf)=>(<div key={label} ref={rf} onClick={click} style={{display:"flex",alignItems:"center",gap:10,height:32,padding:"0 10px",cursor:"pointer",font:"400 12px/16px Roboto",color:"#0f172a"}} onMouseEnter={e=>e.currentTarget.style.background="#f1f5f9"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
    <span style={{width:16,height:16,borderRadius:3,border:"1px solid "+(on?"#2563eb":"#cbd5e1"),background:on?"#2563eb":"#fff",color:"#fff",font:"700 11px/14px Roboto",textAlign:"center",flex:"none"}}>{on?"✓":""}</span>{label}</div>);
  return (
    <div style={{position:"relative"}}>
      <div ref={trigRef} onClick={()=>setOpen(v=>!v)} style={{minHeight:34,border:"1px solid "+(open?"#2563eb":"#cbd5e1"),borderRadius:6,display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",padding:"3px 8px",cursor:"pointer",background:"#fff",font:"400 12px/16px Roboto"}}>
        {summary.length ? summary.map(v=><span key={v} style={{background:"#f4f6f9",border:"1px solid #d8dee6",borderRadius:4,padding:"2px 6px",color:"#334155"}}>{v}</span>) : <span style={{color:"#94a3b8"}}>Input {isRemain?"Days Remaining":"value"} value</span>}
        <span style={{marginLeft:"auto",color:"#94a3b8",fontSize:9}}>▾</span>
      </div>
      {open && bpos && <div ref={boxRef} style={{position:"fixed",top:bpos.top,left:bpos.left,width:bpos.width,boxSizing:"border-box",zIndex:70,boxShadow:"0 8px 24px rgba(15,23,42,0.12)",border:"1px solid #e2e8f0",borderRadius:8,padding:"4px 0",background:"#fff",maxHeight:Math.max(120,Math.min(260,window.innerHeight-bpos.top-12)),overflowY:"auto"}}>
        {opts.map(o=>row(o,selected.includes(o),()=>toggle(o)))}
        {isRemain && row("Custom range",crOn,toggleCR,crRef)}
        {isFu && <div onMouseEnter={(e)=>calOpen(e.currentTarget)} onMouseLeave={calClose} onClick={(e)=>calOpen(e.currentTarget)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,height:32,padding:"0 10px",cursor:"pointer",font:"400 12px/16px Roboto",color:"#0f172a",borderTop:"1px solid #f1f5f9",background:calRect?"#f1f5f9":"#fff"}}><span style={{display:"flex",alignItems:"center",gap:10}}><span style={{width:16,height:16,borderRadius:3,border:"1px solid "+(fuCustom?"#2563eb":"#cbd5e1"),background:fuCustom?"#2563eb":"#fff",color:"#fff",font:"700 11px/14px Roboto",textAlign:"center",flex:"none"}}>{fuCustom?"✓":""}</span>Custom{fuCustom?<span style={{color:"#64748b"}}> · {fuCustom.replace("Custom: ","")}</span>:null}</span><span style={{color:"#94a3b8"}}>›</span></div>}
        {isFu && calRect && window.FuRangeCalendar && <window.FuRangeCalendar rect={calRect} selectedLabel={fuCustom} onEnter={()=>clearTimeout(calT.current)} onLeave={calClose} onPick={(r)=>{ onChange([...selected.filter(v=>String(v).indexOf("Custom: ")!==0), "Custom: "+r.from+" – "+r.to]); setCalRect(null); }} />}
        {isRemain && crOn && pos && <div onMouseDown={(e)=>e.stopPropagation()} style={{position:"fixed",left:pos.left,top:pos.top,width:300,zIndex:80,background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,boxShadow:"0 16px 40px rgba(15,23,42,0.18)",padding:"12px 12px 14px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><span style={{font:"500 13px/18px Roboto",color:"#0f172a"}}>Days Remaining</span><button type="button" onClick={()=>setOpen(false)} style={{border:"none",background:"transparent",cursor:"pointer",color:"#64748b",fontSize:14,lineHeight:1}}>✕</button></div>
          <F2FDaysRange from={rng.from} to={rng.to} onChange={setRange} />
        </div>}
      </div>}
    </div>
  );
}

function F2FFilterPopover({ fields, rows, initial, onApply, onClose }) {
  const [draft, setDraft] = useF(()=> initial && initial.length ? initial.map(f=>({ field:f.field, values:[...f.values] })) : [{ field:"", values:[] }]);
  const ref = React.useRef(null);
  React.useEffect(()=>{ const h=(e)=>{ if(e.target.closest && e.target.closest("[data-fv-float]")) return; if(ref.current && !ref.current.contains(e.target)) onClose(); }; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h); },[]);
  const optionsFor = k => k ? ((fields.find(f=>f.key===k)||{}).options || [...new Set(rows.map(r=>r[k]).filter(v=>v && v!=="-" && v!=="—"))].sort((a,b)=>String(a).localeCompare(String(b)))) : [];
  const setRow = (i,patch)=>setDraft(d=>d.map((r,j)=>j===i?{...r,...patch}:r));
  const removeRow = i=>setDraft(d=>{ const n=d.filter((_,j)=>j!==i); return n.length?n:[{field:"",values:[]}]; });
  const used = i=>draft.filter((_,j)=>j!==i).map(r=>r.field).filter(Boolean);
  const canApply = draft.some(r=>r.field && r.values.length);
  return (
    <div ref={ref} style={{position:"absolute",top:"calc(100% + 8px)",left:0,width:560,background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,boxShadow:"0 16px 40px rgba(15,23,42,0.18)",zIndex:50}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid #eef0f3"}}>
        <span style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>Filter</span>
        <button type="button" onClick={onClose} style={{border:"none",background:"transparent",cursor:"pointer",color:"#64748b",fontSize:16,lineHeight:1}}>✕</button>
      </div>
      <div style={{padding:"14px 18px",maxHeight:"62vh",overflowY:"auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"180px 1fr 28px",gap:12,marginBottom:6,font:"500 11px/14px Roboto",color:"#94a3b8"}}><span>Filter Fields</span><span>Filter Value(s)</span><span></span></div>
        {draft.map((r,i)=>{ const avail = fields.filter(f=>f.key===r.field || !used(i).includes(f.key));
          return (
            <div key={i+"-"+r.field} style={{display:"grid",gridTemplateColumns:"180px 1fr 28px",gap:12,alignItems:"start",marginBottom:10}}>
              <select value={r.field} onChange={e=>setRow(i,{field:e.target.value,values:[]})} style={{height:34,border:"1px solid #cbd5e1",borderRadius:6,padding:"0 8px",font:"400 12px/16px Roboto",color:r.field?"#0f172a":"#94a3b8",background:"#fff",outline:"none"}}>
                <option value="">Select Field</option>
                {avail.map(f=><option key={f.key} value={f.key}>{f.label}</option>)}
              </select>
              {r.field ? <F2FValueSelect field={r.field} options={optionsFor(r.field)} selected={r.values} onChange={(v)=>setRow(i,{values:v})} />
                : <div style={{height:34,border:"1px solid #e2e8f0",borderRadius:6,display:"flex",alignItems:"center",padding:"0 8px",font:"400 12px/16px Roboto",color:"#cbd5e1",background:"#f8fafc"}}>Select Value(s) to Filter</div>}
              <button type="button" onClick={()=>removeRow(i)} title="Remove" style={{border:"none",background:"transparent",cursor:"pointer",height:34,color:"#94a3b8",font:"400 14px/14px Roboto"}}>✕</button>
            </div>); })}
        {draft.every(r=>r.field) && draft.length<fields.length && <button type="button" onClick={()=>setDraft(d=>[...d,{field:"",values:[]}])} style={{border:"none",background:"transparent",color:"#2563eb",cursor:"pointer",font:"500 12px/16px Roboto",padding:"2px 0"}}>+ Add filter field</button>}
      </div>
      <div style={{display:"flex",justifyContent:"flex-end",gap:12,padding:"12px 18px",borderTop:"1px solid #eef0f3"}}>
        <button type="button" onClick={()=>setDraft([{field:"",values:[]}])} style={{border:"none",background:"transparent",color:"#333",cursor:"pointer",font:"500 13px/18px Roboto"}}>Reset</button>
        <button type="button" disabled={!canApply} onClick={()=>onApply(draft.filter(r=>r.field && r.values.length))} style={{border:"none",borderRadius:6,padding:"7px 16px",font:"500 13px/18px Roboto",cursor:canApply?"pointer":"not-allowed",background:canApply?"#2563eb":"#e2e8f0",color:canApply?"#fff":"#94a3b8"}}>Apply Filter</button>
      </div>
    </div>
  );
}
function f2fInstallFP() {
  const cur = window.FilterPopover;
  if (cur && cur.__f2f) return;
  const X = function FilterPopoverX(props) {
    if ((props.fields||[]).some(f=>f.custom==="f2fRemain") || !cur) return <F2FFilterPopover {...props} />;
    return React.createElement(cur, props);
  };
  X.__f2f = true;
  window.FilterPopover = X;
}
function F2FAuditRequestView({ review, onExitReview }) {
  f2fInstallFP(); useF2FOv();
  const [drawerRow, setDrawerRow] = useF(null);
  const [fuRow, setFuRow] = useF(null);
  const [resultView, setResultView] = useF(false);
  const [unmetOnly, setUnmetOnly] = useF(false);
  useFU();
  const [statusFilter, setStatusFilter] = useF(null);
  const [sourceFilter, setSourceFilter] = useF(null);
  const [atFilter, setAtFilter] = useF(null);
  const [searchQ, setSearchQ] = useF("");
  const [fieldFilters, setFieldFilters] = useF([]);
  const [idsF, setIdsF] = useF(()=>(()=>{const p=window.__v2PendingIds;if(p&&p.kind==="f2f"){window.__v2PendingIds=null;return p;}return null;})());
  const [reviewed, setReviewed] = useF({});
  const [f2fLayouts, setF2fLayouts] = useF(()=>window.__f2fColLayouts || { std:F2F_DEFAULT_LAYOUT, rev:F2F_DEFAULT_LAYOUT });
  const [colCfg, setColCfg] = useF(false);
  React.useEffect(()=>{ const h=()=>{ const s=(window.__colLayouts||{})["F2F Audit|Request View"]; if(s) setF2fLayouts({ std:{...F2F_DEFAULT_LAYOUT,...s.std}, rev:{...F2F_DEFAULT_LAYOUT,...(s.rev||s.std)} }); }; h(); document.addEventListener("colLayoutsChange",h); return ()=>document.removeEventListener("colLayoutsChange",h); },[]);
  const auditDates = React.useMemo(()=>[...new Set(f2fRows.map(r=>r.auditDate).filter(Boolean))], []);
  const [dateRange, setDateRange] = useF({ start:"06/01/25", end:"08/12/25" });
  const toTime = (d)=>{ const [m,dd,y] = d.split("/").map(Number); return new Date(2000+y, m-1, dd).getTime(); };
  const pad = (n)=>String(n).padStart(2,"0");
  const atMap = { completed:"complete", warning:"incomplete", inprogress:"inprogress" };

  const searched = React.useMemo(()=>{
    const all = f2fRows.filter(r=>!idsF||idsF.ids.includes((r.id||(r.mrn+"|"+r.name+"|"+(r.auditDate||r.trigger||""))))).map(f2fEff).map(r=>({ ...r, fuStatus:f2fFuStatus(r) }));
    let out = (dateRange && !idsF) ? all.filter(r=>{ if (!r.auditDate) return true; const t=toTime(r.auditDate); return t>=toTime(dateRange.start) && t<=toTime(dateRange.end); }) : all;
    if (fieldFilters.length) out = out.filter(r=>fieldFilters.every(f=>f.field==="remain" ? f2fRemainMatch(r,f.values) : f.field==="fuStatus" ? f2fFuMatch(r,f.values) : f.values.includes(r[f.field])));
    if (searchQ) { const q=searchQ.toLowerCase(); out = out.filter(r=>[r.name,r.mrn,r.auditor].join(" ").toLowerCase().includes(q)); }
    return out;
  }, [idsF, dateRange, fieldFilters, searchQ, JSON.stringify(fuData), Object.keys(F2F_OVS).map(k=>F2F_OVS[k]).join("|")]);
  const atScoped = atFilter ? searched.filter(r=>r.at===atMap[atFilter]) : searched;
  const statusScoped = statusFilter && statusFilter!=="all" ? searched.filter(r=>f2fBizOf(r)===statusFilter) : searched;
  const src = (r)=>r.source||"ai";
  const counts = {
    byChip: {
      all: pad(atScoped.length),
      met: pad(atScoped.filter(r=>f2fBizOf(r)==="met").length),
      unmet: pad(atScoped.filter(r=>f2fBizOf(r)==="unmet").length),
      exception: pad(atScoped.filter(r=>f2fBizOf(r)==="exception").length),
      delayed: pad(atScoped.filter(r=>f2fBizOf(r)==="delayed").length),
    },
    sub: {
      met: { ai:pad(atScoped.filter(r=>f2fBizOf(r)==="met"&&src(r)==="ai").length), override:pad(atScoped.filter(r=>f2fBizOf(r)==="met"&&src(r)==="override").length) },
      unmet: { ai:pad(atScoped.filter(r=>f2fBizOf(r)==="unmet"&&src(r)==="ai").length), override:pad(atScoped.filter(r=>f2fBizOf(r)==="unmet"&&src(r)==="override").length) },
    },
    at: {
      completed: pad(statusScoped.filter(r=>r.at==="complete").length),
      needsAttn: pad(statusScoped.filter(r=>r.at==="incomplete").length),
      inProgress: pad(statusScoped.filter(r=>r.at==="inprogress").length),
    },
  };
  let rows = statusScoped;
  if (sourceFilter && sourceFilter.status===statusFilter && sourceFilter.params && sourceFilter.params.length) rows = rows.filter(r=>{ const ps=f2fParamStatus(f2fEff(r)); return !!ps && sourceFilter.params.some(k=>ps[F2F_PARAMS.findIndex(p=>p.k===k)]===statusFilter); });
  if (sourceFilter && sourceFilter.status===statusFilter) rows = rows.filter(r=>sourceFilter.sources.includes(src(r)) && (!sourceFilter.reasons.length || f2fReasons(r).some(x=>sourceFilter.reasons.includes(x))));
  if (atFilter) rows = rows.filter(r=>r.at===atMap[atFilter]);
  if (unmetOnly) rows = rows.filter(r=>{ const ps=f2fParamStatus(f2fEff(r)); return !!ps && ps.indexOf("unmet")>=0; });
  if (review) rows = rows.filter(r=>(idsF || f2fBizOf(r)!=="met" || !!f2fFuDue(r)) && !reviewed[f2fKey(r)]);

  const chips = [];
  if (idsF) chips.push(...window.v2IdsChips(idsF,setIdsF,rows.length,review));
  if (statusFilter) { const s=F2F_STATUS.find(x=>x.id===statusFilter); chips.push({ id:"status", label:`F2F Status: ${s?s.label:statusFilter}`, onRemove:()=>{ setStatusFilter(null); setSourceFilter(null); } }); }
  if (atFilter) { const l={ completed:"Completed", warning:"Needs Attention", inprogress:"In Progress" }; chips.push({ id:"at", label:`AT Status: ${l[atFilter]}`, onRemove:()=>setAtFilter(null) }); }
  if (review && !idsF) [{ id:"rv-unmet", label:"F2F Requirements: Not Met / Exception" },{ id:"rv-fu", label:"Follow-up Date: Set" },{ id:"rv-nr", label:"Reviewed : Not Reviewed" }].forEach(c=>chips.push({ ...c, onRemove:()=>onExitReview&&onExitReview() }));

  return (
    <div style={{background:"#fff"}}>
      <ERVFilterBar chips={chips} filterFields={F2F_FILTER_FIELDS} filterRows={f2fRows.map(r=>({ ...r, fuStatus:f2fFuStatus(r) }))} fieldFilters={fieldFilters} onFieldFilters={setFieldFilters}
        datePicker={{label:"Audit Date", value:dateRange, available:auditDates, onChange:(d)=>setDateRange(d)}}
        onClearFilters={(review||idsF) ? (()=>{ setIdsF(null); if(review && onExitReview) onExitReview(); }) : null} searchValue={searchQ} onSearch={setSearchQ} />
      <div style={{padding:"20px 24px 0",display:"flex",alignItems:"flex-start",gap:32,flexWrap:"wrap"}}>
        <div style={{flex:"1 1 380px",minWidth:0}}><F2FTitleCluster result={resultView} onResult={(v)=>{ setResultView(v); setSourceFilter(sf=>sf&&sf.params?null:sf); }} unmetOnly={unmetOnly} onUnmet={setUnmetOnly} /></div>
        <div style={{flex:"1 1 640px",minWidth:0}}>
          <F2FStatusStrip result={resultView} counts={counts} active={statusFilter} onPick={(v)=>{ setStatusFilter(v); if(!v) setSourceFilter(null); }} anyFilter={!!(statusFilter||atFilter)} onReset={()=>{ setStatusFilter(null); setAtFilter(null); setSourceFilter(null); }} sourceFilter={sourceFilter} onSourceFilter={setSourceFilter} reasonRows={atScoped} />
        </div>
      </div>
      <div style={{padding:"8px 24px",display:"flex",justifyContent:"flex-end",position:"relative",top:-8}}>
        <PBAutomationStatus counts={counts} atFilter={atFilter} onFilter={setAtFilter} />
      </div>
      <F2FAuditTable linkName={resultView} rows={rows} cols={f2fLayoutCols(review ? f2fLayouts.rev : f2fLayouts.std, resultView)} onSettings={()=>setColCfg(true)} onView={setDrawerRow} onFollow={(r,el)=>{ window.__fuOpenNotes=true; setDrawerRow(r); }} fuKey={fuRow?f2fKey(fuRow):null} reviewed={reviewed} onReviewed={(k)=>setReviewed(m=>({ ...m, [k]:!m[k] }))} />
      {drawerRow && <F2FDetailDrawer row={drawerRow} onClose={()=>setDrawerRow(null)} />}
      {fuRow && <F2FNotesSlider key={f2fKey(fuRow)} row={fuRow} onClose={()=>setFuRow(null)} />}
      {colCfg && window.RCDColumnSettings && <window.RCDColumnSettings cols={F2F_COLS.filter(c=>!c.group)} layout={f2fEffLayout(f2fLayouts.std)} reviewLayout={f2fEffLayout(f2fLayouts.rev)} initialTab={review?"rev":"std"} defaults={F2F_DEFAULT_LAYOUT} homeMenu="F2F Audit" homeSub="Request View" onClose={()=>setColCfg(false)} onApply={(l)=>{ window.__f2fColLayouts = { std:l.std, rev:l.rev }; setF2fLayouts({ std:l.std, rev:l.rev }); setColCfg(false); }} />}
    </div>
  );
}

const F2F_AL_COLS = [
  { key:"ref", label:"Ref ID", w:"minmax(100px,1fr)", sort:true },
  { key:"mrn", label:"MRN", w:"minmax(110px,1fr)", sort:true },
  { key:"name", label:"Patient Name", w:"minmax(110px,1fr)", sort:true },
  { key:"trigger", label:"Audit Type", w:"minmax(90px,0.85fr)", sort:true },
  { key:"ts", label:"Start Time", w:"minmax(100px,0.95fr)", sort:true },
  { key:"te", label:"End Time", w:"minmax(100px,0.95fr)", sort:true },
  { key:"status", label:"AT Status", w:"104px", sort:false, align:"center" },
  { key:"reason", label:"Reason", w:"minmax(160px,1.5fr)", sort:false },
  { key:"haltedAt", label:"Execution halted at", w:"minmax(125px,1.15fr)", sort:false },
  { key:"action", label:"Action required", w:"minmax(120px,1.1fr)", sort:false },
  { key:"rerunBy", label:"Rerun by", w:"minmax(110px,1fr)", sort:false },
  { key:"rerun", label:"Retry", w:"90px", sort:false, align:"center" },
];
const F2F_AL_GRID = F2F_AL_COLS.map(c=>c.w).join(" ");
const F2F_AL_MIN_WIDTH = 1380;
function F2FALHeader({ sortKey, sortDir, onSort }) {
  return (
    <div style={{display:"grid",gridTemplateColumns:F2F_AL_GRID,alignItems:"stretch",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",minHeight:44,minWidth:F2F_AL_MIN_WIDTH,padding:"0 12px",gap:6}}>
      {F2F_AL_COLS.map(c=>(
        <div key={c.key} onClick={c.sort?()=>onSort(c.key):undefined}
          style={{display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",gap:3,font:"500 11px/14px Roboto",color:"#64748b",cursor:c.sort?"pointer":"default",userSelect:"none",overflow:"hidden",padding:"4px 2px",whiteSpace:"normal",textWrap:"pretty",...(c.key==="rerun"?{position:"sticky",right:-12,background:"#f8fafc",boxShadow:"-8px 0 8px -6px rgba(15,23,42,.14)",paddingRight:14,zIndex:3}:null)}}>
          {c.sort&&<ARVSortArrows active={sortKey===c.key} dir={sortDir} />}
          {c.label}
        </div>
      ))}
    </div>
  );
}
function F2FALRow({ row, onRerun }) {
  const cell = {font:"500 12px/16px Roboto",color:"#333333",display:"flex",alignItems:"center",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0,padding:"0 2px"};
  const wrapCell = {font:"400 12px/16px Roboto",color:"#334155",display:"flex",alignItems:"center",minWidth:0,padding:"0 2px",whiteSpace:"normal",overflowWrap:"anywhere",textWrap:"pretty"};
  const R_ = window.__resources||{};
  const AT_ICON = { completed:R_.atCompleted||"icons/at-completed.png", "needs-attention":R_.atNeedsAttention||"icons/at-needs-attention.png", "in-progress":R_.atInProgress||"icons/at-in-progress.png" };
  const AT_LABEL = { completed:"Complete", "needs-attention":"Incomplete", "in-progress":"In Progress" };
  const att = row.status==="needs-attention", busy = row.status==="in-progress";
  return (
    <div style={{display:"grid",gridTemplateColumns:F2F_AL_GRID,alignItems:"center",minHeight:52,minWidth:F2F_AL_MIN_WIDTH,padding:"6px 12px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:6,background:"#fff",boxShadow:"0 1px 2px rgba(15,23,42,0.03)",gap:6,position:"relative"}}>
      <div style={{position:"absolute",left:8,top:8,bottom:8,width:3,background:"#A66092",borderRadius:2}}></div>
      <div style={{...cell,color:"#2563eb",paddingLeft:18}}>{row.ref}</div>
      <div style={cell}>{row.mrn}</div>
      <div style={cell}>{row.name}</div>
      <div style={cell}>{row.trigger}</div>
      <div style={cell}>{row.ts}</div>
      <div style={cell}>{row.te}</div>
      <div style={{...cell,justifyContent:"center",gap:6}}><img src={AT_ICON[row.status]} alt="" style={{width:18,height:18,objectFit:"contain"}} />{AT_LABEL[row.status]}</div>
      <div style={{...wrapCell,color:att?"#D6392C":"#94a3b8"}}>{row.reason}</div>
      <div style={{...wrapCell,color:att?"#334155":"#94a3b8"}}>{row.haltedAt}</div>
      <div style={{...wrapCell,color:att?"#334155":"#94a3b8"}}>{row.action}</div>
      <div style={{...cell,color:row.rerunBy==="—"?"#94a3b8":"#333333"}}>{row.rerunBy}</div>
      <div style={{...cell,justifyContent:"center",position:"sticky",right:-12,background:"#fff",boxShadow:"-8px 0 8px -6px rgba(15,23,42,.14)",paddingRight:14,zIndex:2}}>
        
        <span title={row.rerunCount+(row.rerunCount===1?" rerun":" reruns")+" so far"} style={{minWidth:24,height:22,padding:"0 6px",boxSizing:"border-box",borderRadius:10,background:row.rerunCount?"#E6F4FF":"#f1f5f9",color:row.rerunCount?"#1677FF":"#94a3b8",font:"500 12px/22px Roboto",textAlign:"center"}}>{String(row.rerunCount).padStart(2,"0")}</span>
      </div>
    </div>
  );
}
function F2FCenterAutomationLogView({ rows }) {
  const [cardFilter, setCardFilter] = useF(null);
  const [searchQ, setSearchQ] = useF("");
  const [sortKey, setSortKey] = useF(null);
  const [sortDir, setSortDir] = useF("asc");
  const [reruns, setReruns] = useF({});
  const handleSort = (k)=>{ if(sortKey===k) setSortDir(d=>d==="asc"?"desc":"asc"); else { setSortKey(k); setSortDir("asc"); } };
  useF2FOv();
  const base = React.useMemo(()=>rows.map(f2fEff).map((r,i)=>{
    const biz = f2fBizOf(r), rr = reruns[i];
    const cnt = (rr||0) + (biz==="met" ? 0 : i%3);
    const status = rr ? "in-progress" : biz==="met" ? "completed" : biz==="delayed" ? "in-progress" : "needs-attention";
    const att = status==="needs-attention";
    return { ...r, _i:i, ref:"REFF2"+String(r.mrn||"0000").slice(-6)+String(i+1).padStart(2,"0"), status, rerunCount:cnt, rerunBy:cnt?["Ethan Hunt","Fiona Gallagher","E5 Agent","System (auto-retry)"][i%4]:"—", trigger:r.trigger||"485",
      ts:(r.auditDate||"")+" 09:04 AM", te:status==="in-progress"?"—":(r.auditDate||"")+" 09:11 AM",
      reason:att?(biz==="unmet"?"F2F encounter requirements not met":"Unable to fetch documentation for audit"):"—",
      haltedAt:att?"Validate F2F encounter against rules":"—", action:att?"Audit the record manually":"—" };
  }),[rows,reruns]);
  const activeCard = cardFilter ? PB_AL_SUMMARY_CARDS.find(c=>c.id===cardFilter) : null;
  const searched = searchQ ? base.filter(r=>[r.name,r.mrn,r.ref].join(" ").toLowerCase().includes(searchQ.toLowerCase())) : base;
  const scoped = activeCard ? searched.filter(activeCard.match) : searched;
  const list = sortKey ? [...scoped].sort((a,b)=>{ const av=String(a[sortKey]||""), bv=String(b[sortKey]||""); return sortDir==="asc"?av.localeCompare(bv):bv.localeCompare(av); }) : scoped;
  return (
    <div style={{background:"#fff",minHeight:"100%"}}>
      <ARVFilterBarChips hideSearch={false} searchValue={searchQ} onSearch={setSearchQ} filterFields={[]} filterRows={base} fieldFilters={[]} onFieldFilters={()=>{}} />
      <div style={{padding:"20px 32px 0"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:24,flexWrap:"wrap",marginBottom:12}}>
          <div>
            <div style={{font:"600 18px/24px Roboto",color:"#0f172a"}}>Automation Log</div>
            <div style={{font:"400 13px/18px Roboto",color:"#3A424A",marginTop:8}}>Transaction Status of Face to Face Workflows</div>
          </div>
          <PBALSummaryStrip rows={base} activeCard={cardFilter} onPick={setCardFilter} />
        </div>
        <div className="pb-thin-scroll" style={{overflow:"auto",maxHeight:"calc(100vh - 300px)",paddingBottom:10}}>
          <div style={{minWidth:F2F_AL_MIN_WIDTH}}>
            <div style={{position:"sticky",top:0,zIndex:4}}><F2FALHeader sortKey={sortKey} sortDir={sortDir} onSort={handleSort} /></div>
            <div style={{paddingTop:8}}>
              {list.length===0
                ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No records match the current filters.</div>
                : list.map(r=><F2FALRow key={r._i} row={r} onRerun={(x)=>setReruns(m=>({...m,[x._i]:(m[x._i]||0)+1}))} />)}
              <div style={{padding:"12px 0",font:"400 12px/16px Roboto",color:"#94a3b8",textAlign:"center"}}>End of list — {list.length} of {base.length} records shown</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function F2FAuditSection({ sub, onSub }) {
  const subTabs = [{ label:"F2F Encounter Audit View", icon:"☰" }, { label:"Automation Log", icon:"" }];
  const [review, setReview] = useF(()=>window.__v2TakeReview?window.__v2TakeReview():false);
  const s = sub||0;
  return (
    <div>
      <SectionBand title="Face-To Face Encounter Audit Center" subTabs={subTabs} activeSub={s} onSub={onSub} showReview={true} review={review} onReview={()=>setReview(v=>!v)} />
      {s===0
        ? <F2FAuditRequestView review={review} onExitReview={()=>setReview(false)} />
        : <F2FCenterAutomationLogView rows={f2fRows} />}
    </div>
  );
}

// ── Pre-Bill Audit grid — columns/data from Figma frame "Group 1410083925" ──
const PB_COLS = [
  { key:"name", label:"Name", grid:"minmax(130px,1.3fr)" },
  { key:"mrn", label:"MRN", grid:"minmax(120px,1.1fr)" },
  { key:"branch", label:"Branch", grid:"minmax(70px,0.7fr)" },
  { key:"soc", label:"SOC", grid:"minmax(80px,0.8fr)" },
  { key:"trigger", label:"Audit Trigger", grid:"minmax(100px,1fr)" },
  { key:"auditDate", label:"Audit Date", grid:"minmax(90px,0.9fr)" },
  { key:"compliance", label:"Pre-Bill Audit Results", grid:"200px", align:"center" },
  { key:"at", label:"AT Status", grid:"72px", align:"center" },
  { key:"details", label:"View Details", grid:"minmax(90px,1fr)", align:"center" },
  { key:"reviewed", label:"Reviewed?", grid:"78px", align:"center" },
];
const PB_GRID = PB_COLS.map(c=>c.grid).join(" ");

const pbRows = [
  { name:"Marvin Mckinney", mrn:"B6100062245601", branch:"Bcode", soc:"05/11/25", trigger:"Admission", auditDate:"05/11/25", auditTime:"09:04 AM", met:false, source:"ai", pct:78, next:1, ehr:true, agent:"E5 Agent", at:"complete" },
  // earlier audits of the same patient — every rule met and verified
  { name:"Marvin Mckinney", mrn:"B6100062245601", branch:"Bcode", soc:"05/11/25", trigger:"Recertification", auditDate:"05/08/25", auditTime:"11:20 AM", auditEndTime:"11:27 AM", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"E5 Agent", at:"complete", allVerified:true },
  { name:"Marvin Mckinney", mrn:"B6100062245601", branch:"Bcode", soc:"05/11/25", trigger:"Resumption of Care", auditDate:"05/06/25", auditTime:"02:15 PM", auditEndTime:"02:22 PM", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Fiona Gallagher", at:"complete", allVerified:true },
  { name:"Rachel Martin", mrn:"B6789012345685", branch:"Bcode", soc:"05/11/25", trigger:"Admission", auditDate:"05/11/25", met:true, source:"ai", pct:100, next:null, ehr:false, agent:"Bob Smith", at:"incomplete" },
  { name:"John Doe", mrn:"B6100054445634", branch:"Bcode", soc:"05/11/25", trigger:"Admission", auditDate:"05/11/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"E5 Agent" },
  { name:"John Peel", mrn:"B6789012345685", branch:"Bcode", soc:"05/11/25", trigger:"Discharge", auditDate:"05/11/25", met:true, source:"override", pct:100, next:null, ehr:true, agent:"Fiona Gallagher" },
  { name:"Kena White", mrn:"B6789012345678", branch:"Bcode", soc:"05/11/25", trigger:"Admission", auditDate:"05/11/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Fiona Gallagher" },
  { name:"Joseph Dyan", mrn:"B6100054445634", branch:"Bcode", soc:"05/05/25", trigger:"Admission", auditDate:"05/05/25", met:false, source:"ai", pct:25, next:2, ehr:true, agent:"E5 Agent", at:"inprogress" },
  { name:"Sarah Lee", mrn:"B6789012345720", branch:"Bcode", soc:"05/11/25", trigger:"Admission", auditDate:"05/11/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Diana Ross" },
  { name:"Harry Jacobs", mrn:"B6789012345685", branch:"Bcode", soc:"05/05/25", trigger:"Discharge", auditDate:"05/05/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"E5 Agent" },
  { name:"William Peel", mrn:"B6789012345685", branch:"Bcode", soc:"05/05/25", trigger:"Discharge", auditDate:"05/05/25", met:false, source:"ai", pct:65, next:1, ehr:false, agent:"Ethan Hunt" },
  { name:"Nora Whitfield", mrn:"B6100062245712", branch:"Bcode", soc:"05/12/25", trigger:"Admission", auditDate:"05/12/25", met:false, source:"ai", pct:82, next:1, ehr:true, agent:"E5 Agent", at:"inprogress" },
  { name:"Dennis Grant", mrn:"B6789012345811", branch:"Bcode", soc:"05/12/25", trigger:"Admission", auditDate:"05/12/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Bob Smith" },
  { name:"Alma Reyes", mrn:"B6100054445901", branch:"Bcode", soc:"05/12/25", trigger:"Discharge", auditDate:"05/12/25", met:false, source:"override", pct:55, next:2, ehr:true, agent:"Fiona Gallagher" },
  { name:"Curtis Bowen", mrn:"B6789012345623", branch:"Bcode", soc:"05/10/25", trigger:"Admission", auditDate:"05/10/25", met:true, source:"ai", pct:100, next:null, ehr:false, agent:"Diana Ross", at:"inprogress" },
  { name:"Priya Nandakumar", mrn:"B6100062245688", branch:"Bcode", soc:"05/10/25", trigger:"Admission", auditDate:"05/10/25", met:false, source:"ai", pct:71, next:1, ehr:true, agent:"E5 Agent" },
  { name:"Walter Boyd", mrn:"B6789012345555", branch:"Bcode", soc:"05/09/25", trigger:"Discharge", auditDate:"05/09/25", met:true, source:"override", pct:100, next:null, ehr:true, agent:"Ethan Hunt" },
  { name:"Gloria Sandoval", mrn:"B6100054445777", branch:"Bcode", soc:"05/09/25", trigger:"Admission", auditDate:"05/09/25", met:false, source:"ai", pct:38, next:3, ehr:false, agent:"E5 Agent" },
  { name:"Theodore Park", mrn:"B6789012345490", branch:"Bcode", soc:"05/09/25", trigger:"Admission", auditDate:"05/09/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Bob Smith" },
  { name:"Ida Fletcher", mrn:"B6100062245455", branch:"Bcode", soc:"05/08/25", trigger:"Discharge", auditDate:"05/08/25", met:false, source:"ai", pct:64, next:2, ehr:true, agent:"Diana Ross" },
  { name:"Samuel Ortiz", mrn:"B6789012345344", branch:"Bcode", soc:"05/08/25", trigger:"Admission", auditDate:"05/08/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"E5 Agent" },
  { name:"Bernice Holloway", mrn:"B6100054445288", branch:"Bcode", soc:"05/08/25", trigger:"Admission", auditDate:"05/08/25", met:false, source:"ai", pct:47, next:2, ehr:false, agent:"Fiona Gallagher" },
  { name:"Owen Castellano", mrn:"B6789012345277", branch:"Bcode", soc:"05/07/25", trigger:"Discharge", auditDate:"05/07/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Ethan Hunt" },
  { name:"Marcia Odell", mrn:"B6100062245166", branch:"Bcode", soc:"05/07/25", trigger:"Admission", auditDate:"05/07/25", met:false, source:"ai", pct:88, next:1, ehr:true, agent:"E5 Agent" },
  { name:"Leonard Frye", mrn:"B6789012345155", branch:"Bcode", soc:"05/07/25", trigger:"Admission", auditDate:"05/07/25", met:true, source:"ai", pct:100, next:null, ehr:true, agent:"Diana Ross" },
  { name:"Estelle Rankin", mrn:"B6100054445044", branch:"Bcode", soc:"05/06/25", trigger:"Discharge", auditDate:"05/06/25", met:false, source:"override", pct:59, next:2, ehr:true, agent:"Bob Smith" },
];

const IconCheckCircle = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8"/><path d="M8 12.5l2.5 2.5L16 9.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
const IconWarnTriangle = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 4l9 15H3l9-15z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/><rect x="11.15" y="10" width="1.7" height="4.5" rx=".8" fill={color}/><circle cx="12" cy="17" r="1" fill={color}/></svg>
);
const IconPersonEdit = ({ color }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="10" cy="7" r="4" fill={color}/><path d="M2 21c0-4.4 3.6-7 8-7 1 0 2 .15 2.9.43" stroke={color} strokeWidth="0" fill={color}/><path d="M17.5 13.5l3 3L12 25l-3.6.6.6-3.6 8.5-8.5z" fill={color}/></svg>
);
const IconSparkleSmall = ({ color }) => (
  <svg width="12" height="12" viewBox="0 0 24 24"><path d="M12 2c.6 3.2 1.2 4.6 2 5.5.9.9 2.3 1.5 5.5 2-3.2.6-4.6 1.2-5.5 2-.9.9-1.5 2.3-2 5.5-.6-3.2-1.2-4.6-2-5.5-.9-.9-2.3-1.5-5.5-2 3.2-.6 4.6-1.2 5.5-2 .9-.9 1.5-2.3 2-5.5z" fill={color}/></svg>
);
function PBNextStepHint({ n, row }) {
  const [open, setOpen] = useF(false);
  // the steps come from the same unmet rules the drawer explains
  const unmet = pbFlattenIndicators(PB_AUDIT_GROUPS).filter(r=>r.matches==="Unmet").slice(0, n || 1);
  const steps = unmet.map(r=>{
    const ev = pbEvidenceFor(r);
    return { rule:r.indicator, step:(ev.summary||[])[(ev.summary||[]).length-1] };
  });
  const ref = React.useRef(null);
  const [pos, setPos] = useF({ top:0, left:0 });
  const show = ()=>{
    const el = ref.current;
    if (el) { const b = el.getBoundingClientRect(); setPos({ top:b.bottom + 9, left:b.left + b.width/2 }); }
    setOpen(true);
  };
  return (
    <span ref={ref} style={{position:"relative",display:"inline-flex"}}
      onMouseEnter={show} onMouseLeave={()=>setOpen(false)}>
      <IconUnresolvedBadge n={n} />
      {open && (
        <span style={{position:"fixed",top:pos.top,left:pos.left,transform:"translateX(-50%)",width:300,background:"rgb(28,45,66)",color:"#fff",borderRadius:8,padding:"11px 13px",boxShadow:"0 14px 30px rgba(15,23,42,.3)",zIndex:2000,textAlign:"left",font:"400 11.5px/17px Roboto",whiteSpace:"normal",pointerEvents:"none"}}>
          <span style={{position:"absolute",top:-6,left:"50%",marginLeft:-6,width:12,height:12,background:"rgb(28,45,66)",transform:"rotate(45deg)",borderRadius:2}} />
          <span style={{display:"block",font:"600 11.5px/16px Roboto",marginBottom:6}}>{steps.length>1?steps.length+" unresolved findings":"Unresolved finding"}</span>
          {steps.map((s2,i)=>(
            <span key={i} style={{display:"block",marginBottom:i<steps.length-1?8:0}}>
              <span style={{display:"block"}}>{s2.rule}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
const IconUnresolvedBadge = ({ n }) => (
  <span style={{display:"inline-flex",alignItems:"center",gap:5,border:"1px solid #f6c9c4",borderRadius:5,padding:"3px 9px",font:"500 12px/16px Roboto",color:"#D6392C",background:"#FFEDEC"}}>
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 4l9 15H3l9-15z" stroke="#F04E23" strokeWidth="1.7" strokeLinejoin="round"/><rect x="11.2" y="9.5" width="1.6" height="4.6" rx=".8" fill="#F04E23"/><circle cx="12" cy="16.4" r=".95" fill="#F04E23"/></svg>
    {String(n).padStart(2,"0")}
  </span>
);

function PBComplianceCell({ met, source }) {
  const R = (window.__resources||{});
  const src = !met ? (R.tagNotMet||"assets/tag-not-met.svg") : source==="override" ? (R.tagMetOverride||"assets/tag-met-override.svg") : (R.tagMet||"assets/tag-met.svg");
  return (
    <img src={src} alt={met?"Met":"Not Met"} decoding="async" loading="eager" style={{height:58,width:113,display:"block",objectFit:"contain"}} />
  );
}

function PBHeadCell({ c }) {
  return (
    <div style={{font:"500 11px/14px Roboto",color:"#64748b",textAlign:c.align||"left",display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",userSelect:"none",overflow:"hidden",whiteSpace:"nowrap"}}>
      <SortArrows active={false} dir="asc" />
      {c.label}
      {c.info && <InfoCircle />}
    </div>
  );
}

// Follow-up flags seeded per patient so the grid badge and the drawer agree.
function pbRowKey(r) { return String(r.mrn) + "|" + String(r.name) + "|" + String(r.auditDate||"") + "|" + String(r.trigger||""); }
// every audit run for the same patient, newest first — feeds the drawer's Audit switcher
function pbAuditsFor(r) {
  const t = (x)=>{ const [m,d,y] = String(x.auditDate||"").split("/").map(Number); const tm = String(x.auditTime||"09:04 AM"); const [hm,ap] = tm.split(" "); let [h,mi] = hm.split(":").map(Number); if (ap==="PM" && h<12) h+=12; if (ap==="AM" && h===12) h=0; return new Date(2000+(y||0), (m||1)-1, d||1, h||0, mi||0).getTime(); };
  return pbRows.filter(x=>x.mrn===r.mrn && x.name===r.name).sort((a,b)=>t(b)-t(a));
}
function pbAuditLabel(x) { return (x.auditDate||"07/18/25")+" · "+(x.auditTime||"09:04 AM")+" — "+(x.trigger||"Pre-Bill"); }
function pbDefaultFlagCount(r) {
  if (r.met) return 0;
  const n = ((parseInt(String(r.mrn).slice(-1),10)||1) % 3) + 1;
  const unmet = pbFlattenIndicators(pbGroupsFor(r)).filter(x=>x.matches==="Unmet").length;
  return Math.min(n, unmet);
}
const PBTableRow = React.memo(function PBTableRow({ r, onView, reviewed, onReviewed, flagCount }) {
  const cellBase = (align)=>({ font:"500 12px/16px Roboto", color:"#333333", textAlign:align||"left", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" });
  return (
    <div style={{display:"grid",gridTemplateColumns:PB_GRID,alignItems:"center",height:66,padding:"0 11px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:8,boxShadow:"0 1px 2px rgba(15,23,42,0.03)",background:"#fff",gap:8}}>
      <div style={cellBase()}>{r.name}</div>
      <div style={cellBase()}>{r.mrn}</div>
      <div style={cellBase()}>{r.branch}</div>
      <div style={cellBase()}>{r.soc}</div>
      <div style={cellBase()}>{r.trigger}</div>
      <div style={cellBase()}>{r.auditDate}</div>
      <div style={{...cellBase("center"),display:"flex",justifyContent:"center"}}><PBComplianceCell met={r.met} source={r.source} /></div>
      <div style={{...cellBase("center"),display:"flex",justifyContent:"center"}}>
        {(()=>{ const v = pbAtOf(r);
          const src = v==="complete" ? ((window.__resources&&window.__resources.atCompleted)||"icons/at-completed.png")
            : v==="inprogress" ? ((window.__resources&&window.__resources.atInProgress)||"icons/at-in-progress.png")
            : ((window.__resources&&window.__resources.atNeedsAttention)||"icons/at-needs-attention.png");
          const label = v==="complete" ? "Complete" : v==="inprogress" ? "In Progress" : "Incomplete";
          return <img title={label} src={src} alt={label} style={{width:18,height:18,objectFit:"contain"}} />;
        })()}
      </div>
      <div style={cellBase("center")} onClick={(e)=>e.stopPropagation()}>
        <a href="#" onClick={(e)=>{e.preventDefault(); onView&&onView(r);}} style={{color:"#2563eb",font:"500 12px/16px Roboto",textDecoration:"none"}}>View Details</a>
      </div>
      <div style={cellBase("center")}>
        <span role="checkbox" aria-checked={!!reviewed} tabIndex={0} onClick={()=>onReviewed&&onReviewed()} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:`1px solid ${reviewed?"#2563eb":"#d8d8d8"}`,borderRadius:3,background:reviewed?"#2563eb":"#fff",cursor:"pointer"}}>
          {reviewed && <span style={{color:"#fff",fontSize:11,lineHeight:1,fontWeight:700}}>✓</span>}
        </span>
      </div>
    </div>
  );
})

function PreBillAuditGrid({ onView, rows, reviewed, onReviewed, autoReviewed, flagCounts }) {
  const list = rows || pbRows;
  return (
    <div style={{padding:"0 24px 24px"}}>
      <div style={{display:"grid",gridTemplateColumns:PB_GRID,alignItems:"center",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",height:40,padding:"0 12px",gap:8,marginBottom:8}}>
        {PB_COLS.map(c=>(<PBHeadCell key={c.key} c={c} />))}
      </div>
      <ScrollBody>
        {list.length===0
          ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No pre-bill audits match the current filters.</div>
          : list.map((r,i)=>(<PBTableRow key={i} r={r} onView={onView} flagCount={flagCounts ? flagCounts[pbRowKey(r)] : undefined} reviewed={(reviewed && !!reviewed[pbRowKey(r)]) || (autoReviewed && !!autoReviewed[pbRowKey(r)])} onReviewed={()=>onReviewed && onReviewed(pbRowKey(r))} />))}
        <div style={{padding:"16px 24px",font:"400 12px/16px Roboto",color:"#94a3b8",textAlign:"center"}}>End of list — {list.length} of 120 patients shown</div>
      </ScrollBody>
    </div>
  );
}

// ── Pre-Bill status summary chips (mirrors Eligibility strip) ────────
const PB_STATUS = [
  { id:"all",       label:"All Records",              color:"#64748b", weight:1.0 },
  { id:"met",       label:"Requirements Met",         color:"#16a34a", weight:1.2, caret:true },
  { id:"unmet",     label:"Requirements Unmet",       color:"#dc2626", weight:1.3, caret:true },
  { id:"unaudited", label:"Unaudited",   color:"#d97706", weight:1.3 },
];
const PB_SUBSTATUS_OPTS = [ {id:"ai", label:"AI Processed"}, {id:"override", label:"Manually Overridden"} ];
const pbPad2 = (n)=>String(n).padStart(2,"0");
// Automation status is independent of the business result — a record can be
// AT-complete and still have unmet audit requirements.
function pbAtOf(r) { return r.at || (r.met ? "complete" : "incomplete"); }
// Business status buckets are mutually exclusive and sum to All Records:
// a record whose documentation never synced could not be audited at all.
function pbBizOf(r) { return !r.ehr ? "unaudited" : (r.met ? "met" : "unmet"); }
function pbFilterByStatus(rows, id) {
  if (!id || id==="all") return rows;
  if (id==="met" || id==="unmet" || id==="unaudited") return rows.filter(r=>pbBizOf(r)===id);
  if (id==="ai") return rows.filter(r=>r.source==="ai");
  if (id==="override") return rows.filter(r=>r.source==="override");
  return rows;
}
function pbCounts(allRows, activeStatus) {
  const sub = pbFilterByStatus(allRows, activeStatus);
  return {
    byChip: {
      all: pbPad2(allRows.length),
      met: pbPad2(sub.filter(r=>pbBizOf(r)==="met").length),
      unmet: pbPad2(sub.filter(r=>pbBizOf(r)==="unmet").length),
      unaudited: pbPad2(sub.filter(r=>pbBizOf(r)==="unaudited").length),
    },
    subByStatus: {
      met: { ai: pbPad2(allRows.filter(r=>r.met && r.source==="ai").length), override: pbPad2(allRows.filter(r=>r.met && r.source==="override").length) },
      unmet: { ai: pbPad2(allRows.filter(r=>!r.met && r.source==="ai").length), override: pbPad2(allRows.filter(r=>!r.met && r.source==="override").length) },
    },
    at: {
      completed: pbPad2(sub.filter(r=>pbAtOf(r)==="complete").length),
      needsAttn: pbPad2(sub.filter(r=>pbAtOf(r)==="incomplete").length),
      inProgress: pbPad2(sub.filter(r=>pbAtOf(r)==="inprogress").length),
    },
  };
}

function PBTitleCluster() {
  return (
    <div>
      <div style={{display:"flex",alignItems:"baseline",gap:6,flexWrap:"wrap"}}>
        <span style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>Pre-Bill Audit Request View —</span>
        <span style={{font:"500 15px/20px Roboto",color:"#2563eb"}}>All Patients</span>
      </div>
      <div style={{font:"400 12px/18px Roboto",color:"#94a3b8",marginTop:6}}>Status Summary of Pre-Bill Audit Results</div>
      <div style={{marginTop:10,background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:6,padding:"8px 12px",font:"400 12px/16px Roboto",color:"#64748b",display:"inline-block"}}>Click View Details To Open The Pre-Bill Audit Summary</div>
    </div>
  );
}

function PBSubStatusMenu({ items, onClose, onApply, initial }) {
  const [checked, setChecked] = useF(()=>{ const m={}; items.forEach(i=>m[i.id]= initial ? initial.includes(i.id) : true); return m; });
  const allOn = items.every(i=>checked[i.id]);
  const toggle = (id)=>setChecked(c=>({...c,[id]:!c[id]}));
  const toggleAll = ()=>{ const v=!allOn; const m={}; items.forEach(i=>m[i.id]=v); setChecked(m); };
  const box = (on)=>(
    <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,borderRadius:4,border:`1px solid ${on?"#2563eb":"#cbd5e1"}`,background:on?"#2563eb":"#fff",flexShrink:0}}>
      {on && <span style={{color:"#fff",fontSize:11,fontWeight:700,lineHeight:1}}>✓</span>}
    </span>
  );
  return (
    <div onClick={(e)=>e.stopPropagation()} style={{position:"absolute",top:"100%",left:0,marginTop:8,background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,boxShadow:"0 16px 40px rgba(15,23,42,0.18)",minWidth:230,zIndex:60}}>
      <label onClick={toggleAll} style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderBottom:"1px solid #f1f5f9",cursor:"pointer",font:"500 13px/16px Roboto",color:"#2563eb"}}>
        {box(allOn)} Select All/Unselect All
      </label>
      {items.map(it=>(
        <label key={it.id} onClick={()=>toggle(it.id)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,padding:"10px 16px",cursor:"pointer",font:"400 13px/16px Roboto",color:"#334155"}}>
          <span style={{display:"inline-flex",alignItems:"center",gap:10}}>{box(!!checked[it.id])} {it.label}</span>
          <span style={{color:"#94a3b8",fontWeight:600}}>{it.count}</span>
        </label>
      ))}
      <div style={{display:"flex",justifyContent:"flex-end",padding:"10px 16px 12px"}}>
        <button type="button" onClick={()=>onApply(Object.keys(checked).filter(k=>checked[k]))} style={{border:"none",borderRadius:6,padding:"6px 14px",font:"500 12px/16px Roboto",cursor:"pointer",background:"#2563eb",color:"#fff"}}>Show Records</button>
      </div>
    </div>
  );
}
function PBStatusStrip({ counts, activeStatus, onPick, anyFilter, onReset, sourceFilter, onSourceFilter }) {
  const byChip = counts.byChip;
  const [openMenu, setOpenMenu] = useF(null);
  const rootRef = React.useRef(null);
  React.useEffect(()=>{ if(!openMenu) return; const h=(e)=>{ if(rootRef.current && !rootRef.current.contains(e.target)) setOpenMenu(null); }; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h); },[openMenu]);
  return (
    <div ref={rootRef} style={{display:"flex",alignItems:"stretch",flexWrap:"wrap",width:"fit-content",maxWidth:"100%",marginLeft:"auto",border:"1px solid #e2e8f0",borderRadius:8,background:"#fff"}}>
      <div style={{padding:"14px 16px",background:"#f8fafc",borderRight:"1px solid #e2e8f0",borderTopLeftRadius:8,borderBottomLeftRadius:8,display:"flex",flexDirection:"column",alignItems:"flex-start",justifyContent:"center",font:"500 13px/18px Roboto",color:"#0f172a",flexShrink:0}}>
        <span>Pre-Bill Audit</span>
        <span>Compliance</span>
      </div>
      {PB_STATUS.map((s,si)=>{
        const active = activeStatus === s.id;
        const dim = activeStatus && !active;
        const isLast = si === PB_STATUS.length-1;
        return (
          <div key={s.id} style={{flex:"0 0 auto",padding:"10px 14px",borderLeft:s.divider?"1px solid #e2e8f0":"none",cursor:"pointer",opacity:dim && s.id!=="all"?0.35:1,transition:"opacity .12s, background .12s",background:active?"#f8fafc":"transparent",position:"relative",borderTopRightRadius:isLast?8:0,borderBottomRightRadius:isLast?8:0}}>
            <div onClick={()=>onPick(active?null:s.id)}>
              <div style={{height:3,borderRadius:2,background:s.color,opacity:active?1:0.85,marginBottom:8}}></div>
              <div style={{display:"flex",alignItems:"center",gap:5,font:"400 12px/16px Roboto",color:((dim||anyFilter)&&s.id==="all")?"#b0b0b0":"#333333",whiteSpace:"nowrap"}}>
                <span style={{whiteSpace:"nowrap"}}>{s.label}</span>
                {s.caret && (
                  <button type="button" title="Sub-status breakdown" onClick={(e)=>{ e.stopPropagation(); setOpenMenu(m=>m===s.id?null:s.id); }} style={{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",cursor:"pointer",color:"#2563eb",padding:0,flexShrink:0}}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 8 L19 8 L12 17 Z" fill="currentColor" /></svg>
                  </button>
                )}
              </div>
              <div style={{font:"600 18px/22px Roboto",color:((dim||anyFilter)&&s.id==="all")?"#b0b0b0":"#0f172a",marginTop:4}}>{byChip[s.id]}</div>
              {(activeStatus || anyFilter) && s.id==="all" && (
                <button type="button" onClick={(e)=>{ e.stopPropagation(); onReset ? onReset() : onPick(null); }}
                  style={{marginTop:4,background:"transparent",border:"none",padding:0,cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:4}}>
                  <span style={{fontSize:11,lineHeight:1}}>↻</span>
                  Reset
                </button>
              )}
            </div>
            {s.caret && openMenu===s.id && (
              <PBSubStatusMenu
                items={PB_SUBSTATUS_OPTS.map(o=>({ ...o, count:counts.subByStatus[s.id][o.id] }))}
                initial={sourceFilter && sourceFilter.status===s.id ? sourceFilter.sources : null}
                onClose={()=>setOpenMenu(null)}
                onApply={(sources)=>{ onPick(s.id); onSourceFilter(sources.length<2 ? { status:s.id, sources } : null); setOpenMenu(null); }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PBAutomationStatus({ counts, atFilter, onFilter }) {
  const at = counts.at;
  const items = [
    { id:"completed",  label:"Complete",       n:at.completed,  icon:(window.__resources&&window.__resources.atCompleted)||"icons/at-completed.png" },
    { id:"warning",    label:"Incomplete",     n:at.needsAttn,  icon:(window.__resources&&window.__resources.atNeedsAttention)||"icons/at-needs-attention.png" },
    { id:"inprogress", label:"In Progress",     n:at.inProgress, icon:(window.__resources&&window.__resources.atInProgress)||"icons/at-in-progress.png" },
  ];
  return (
    <div style={{display:"flex",alignItems:"center",font:"400 13px/16px Roboto",color:"#333333"}}>
      <span style={{color:atFilter?"#b0b0b0":"#94a3b8",marginRight:12}}>Automation (AT) Status :</span>
      {items.map((s,i)=>{
        const active = atFilter === s.id;
        const dim = atFilter && !active;
        return (
          <React.Fragment key={s.id}>
            {i>0 && <span style={{width:1,height:18,background:"#e2e8f0",margin:"0 12px"}}></span>}
            <button type="button" onClick={()=>onFilter(active?null:s.id)} title={`Filter: ${s.label}`}
              style={{background:"transparent",border:"none",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:8,padding:"2px 6px",borderRadius:4,opacity:dim?0.4:1,transition:"opacity .12s"}}>
              <img src={s.icon} alt="" style={{width:18,height:18,objectFit:"contain"}} />
              <span style={{color:"#0f172a",fontSize:14}}>{s.label}</span>
              <span style={{fontWeight:600,color:"#0f172a",fontSize:15}}>{s.n}</span>
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

const PB_FILTER_FIELDS = [
  { key:"branch",  label:"Branch" },
  { key:"trigger", label:"Audit Trigger" },
  { key:"agent",   label:"Auditor" },
];

function PreBillRequestView({ review, onExitReview, onOpenLog, openRow, onOpenRowConsumed }) {
  const [drawerRow, setDrawerRow] = useF(null);
  React.useEffect(()=>{ if (openRow) { setDrawerRow(openRow); onOpenRowConsumed && onOpenRowConsumed(); } }, [openRow]);
  const [statusFilter, setStatusFilter] = useF(null);
  const [atFilter, setAtFilter] = useF(null);
  const [searchQ, setSearchQ] = useF("");
  const [fieldFilters, setFieldFilters] = useF([]);
  const [idsF, setIdsF] = useF(()=>(()=>{const p=window.__v2PendingIds;if(p&&p.kind==="prebill"){window.__v2PendingIds=null;return p;}return null;})());
  // audit date defaults to the last 7 days of audit activity in the data
  const auditDates = React.useMemo(()=>[...new Set(pbRows.map(r=>r.auditDate))], []);
  const toTime = (d)=>{ const [m,dd,y] = d.split("/").map(Number); return new Date(2000+y, m-1, dd).getTime(); };
  const defaultRange = React.useMemo(()=>{
    const latest = auditDates.reduce((best,d)=>toTime(d)>toTime(best)?d:best, auditDates[0]);
    const start = new Date(toTime(latest) - 6*864e5);
    const p = (n)=>String(n).padStart(2,"0");
    return { start: `${p(start.getMonth()+1)}/${p(start.getDate())}/${String(start.getFullYear()).slice(2)}`, end: latest };
  }, [auditDates]);
  const [dateRange, setDateRange] = useF(defaultRange);
  const [reviewedSet, setReviewedSet] = useF({});
  const [autoReviewed, setAutoReviewed] = useF(()=>{ const m={}; pbRows.forEach(r=>{ if (r.allVerified) m[pbRowKey(r)] = true; }); return m; });
  const [flagCounts, setFlagCounts] = useF({});
  const [metOverride, setMetOverride] = useF({});
  const liveRows = React.useMemo(()=>pbRows.map(r=>{ const k=pbRowKey(r); return (k in metOverride && metOverride[k]!==r.met) ? { ...r, met:metOverride[k], source:"override" } : r; }), [metOverride]);
  const toggleReviewed = (k)=>{ setReviewedSet(s=>({...s,[k]:!s[k]})); setAutoReviewed(m=>{ const n={...m}; delete n[k]; return n; }); };

  const searched = React.useMemo(()=>{
    const dated = idsF ? liveRows.filter(r=>idsF.ids.includes((r.id||(r.mrn+"|"+r.name+"|"+(r.auditDate||r.trigger||""))))) : (dateRange ? liveRows.filter(r=>{ const t=toTime(r.auditDate); return t>=toTime(dateRange.start) && t<=toTime(dateRange.end); }) : liveRows);
    const scoped = fieldFilters.length ? dated.filter(r => fieldFilters.every(f => f.values.includes(r[f.field]))) : dated;
    if (!searchQ) return scoped;
    const q = searchQ.toLowerCase();
    return scoped.filter(r=>[r.name,r.mrn,r.agent].join(" ").toLowerCase().includes(q));
  }, [idsF, fieldFilters, searchQ, dateRange, liveRows]);
  const atScope = (list)=>{
    if (atFilter === "completed") return list.filter(r=>pbAtOf(r)==="complete");
    if (atFilter === "warning") return list.filter(r=>pbAtOf(r)==="incomplete");
    if (atFilter === "inprogress") return list.filter(r=>pbAtOf(r)==="inprogress");
    return list;
  };
  const counts = React.useMemo(()=>pbCounts(atScope(searched), statusFilter), [searched, statusFilter, atFilter]);
  const [sourceFilter, setSourceFilter] = useF(null);
  const rows = React.useMemo(()=>{
    let out = pbFilterByStatus(searched, statusFilter);
    if (sourceFilter && sourceFilter.status===statusFilter) out = out.filter(r=>sourceFilter.sources.includes(r.source));
    if (atFilter === "completed") out = out.filter(r=>pbAtOf(r)==="complete");
    if (atFilter === "warning") out = out.filter(r=>pbAtOf(r)==="incomplete");
    if (atFilter === "inprogress") out = out.filter(r=>pbAtOf(r)==="inprogress");
    if (review) out = out.filter((r,i)=>(idsF || !r.met || r.pct<100) && !reviewedSet[pbRowKey(r)]);
    return out;
  }, [searched, statusFilter, atFilter, review, reviewedSet]);

  const chips = [];
  if (idsF) chips.push(...window.v2IdsChips(idsF,setIdsF,rows.length,review));
  if (statusFilter) {
    const s = PB_STATUS.find(x=>x.id===statusFilter);
    chips.push({ id:"status", label:`Audit Result: ${s?s.label:statusFilter}`, onRemove:()=>setStatusFilter(null) });
  }
  if (atFilter) {
    const labels = { completed:"Complete", warning:"Incomplete", inprogress:"In Progress" };
    chips.push({ id:"at", label:`AT Status: ${labels[atFilter]}`, onRemove:()=>setAtFilter(null) });
  }
  if (review && !idsF) {
    [{ id:"rv-unmet", label:"Audit Result: Requirements Unmet" },{ id:"rv-nr", label:"Reviewed : Not Reviewed" }]
      .forEach(c=>chips.push({ ...c, onRemove:()=>onExitReview&&onExitReview() }));
  }

  return (
    <div style={{background:"#fff"}}>
      <ERVFilterBar chips={chips} filterFields={PB_FILTER_FIELDS} filterRows={pbRows} fieldFilters={fieldFilters} onFieldFilters={setFieldFilters}
        datePicker={{label:"Audit Date", value:dateRange, available:auditDates, onChange:(d)=>setDateRange(d)}}
        onClearFilters={(review||idsF) ? (()=>{ setIdsF(null); if(review && onExitReview) onExitReview(); }) : null} searchValue={searchQ} onSearch={setSearchQ} />
      <div style={{padding:"20px 24px 0",display:"flex",alignItems:"flex-start",gap:32,flexWrap:"wrap"}}>
        <div style={{flex:"1 1 380px",minWidth:0}}><PBTitleCluster /></div>
        <div style={{flex:"1 1 640px",minWidth:0}}>
          <PBStatusStrip counts={counts} activeStatus={statusFilter} onPick={(v)=>{ setStatusFilter(v); if(!v) setSourceFilter(null); }} anyFilter={!!(statusFilter||atFilter)} onReset={()=>{ setStatusFilter(null); setAtFilter(null); setSourceFilter(null); }} sourceFilter={sourceFilter} onSourceFilter={setSourceFilter} />
        </div>
      </div>
      <div style={{padding:"8px 24px",display:"flex",justifyContent:"flex-end",position:"relative",top:-8}}>
        <PBAutomationStatus counts={counts} atFilter={atFilter} onFilter={(v)=>setAtFilter(v)} />
      </div>
      <PreBillAuditGrid rows={rows} onView={setDrawerRow} reviewed={reviewedSet} autoReviewed={autoReviewed} flagCounts={flagCounts} onReviewed={toggleReviewed} />
      {drawerRow && <PBDetailDrawer key={pbRowKey(drawerRow)} row={drawerRow} instant={!!drawerRow._switched} onSwitchAudit={(nx)=>setDrawerRow({ ...nx, _switched:true })} preVerified={!!(reviewedSet[pbRowKey(drawerRow)] || autoReviewed[pbRowKey(drawerRow)])} onClose={()=>setDrawerRow(null)} onOpenLog={onOpenLog} onResultChange={(key,met)=>setMetOverride(m=>({ ...m, [key]:met }))} onAllVerified={(key)=>setAutoReviewed(m=>({ ...m, [key]:true }))} onFlagsChange={(key,count)=>setFlagCounts(m=>({ ...m, [key]:count }))} />}
    </div>
  );
}

// ── Pre-Bill detail drawer — matches Figma "Slideout" frame ──────────
function pbIcon(p){ const R=(typeof window!=="undefined"&&window.__resources)||{}; const m={"icons/pb-met-ai.svg":["iconMetAi","assets/icon-met-ai.svg"],"icons/pb-met-user.svg":["iconMetUser","assets/icon-met-user.svg"],"icons/pb-unmet-ai.svg":["iconUnmetAi","assets/icon-unmet-ai.svg"],"icons/pb-edit.svg":["iconEdit","assets/icon-edit.svg"],"icons/pb-tag-met.svg":["tagMet","assets/tag-met.svg"],"icons/pb-tag-not-met.svg":["tagNotMet","assets/tag-not-met.svg"],"icons/pb-tag-met-override.svg":["tagMetOverride","assets/tag-met-override.svg"]}[p]; return m ? (R[m[0]] || m[1]) : p; }

const PB_DOCS = {
  elig: { key:"elig", label:"Medicare Eligibility Verification" },
  ehr:  { key:"ehr",  label:"EHR — Patient Record" },
  visit:  { key:"visit",  label:"RN Admission Visit Note" },
  roster: { key:"roster", label:"Care Team & Provider Roster" },
  cti:    { key:"cti",    label:"Certification of Terminal Illness" },
};

// Field-level content of the source documents named in the workbook's Source
// column. Every value a rule is evaluated against lives here, so the
// comparison strip, the parsed page and the document highlight always agree.
// valueUnmet is what this sample chart actually reads for the rules that fail.
const PB_DOC_FIELDS = {
  elig: {
    title:              { label:"Document",                            value:"Medicare Eligibility Verification — HETS response" },
    verificationStatus: { label:"Verification Status",                 value:"Completed" },
    verificationDate:   { label:"Date/Time of Verification",           value:"10/15/2023 03:04 PM", valueUnmet:"10/17/2023 02:15 AM" },
    beneficiaryName:    { label:"Beneficiary Name",                    value:"Jane Doe" },
    dob:                { label:"Date of Birth",                       value:"03/07/1941" },
    gender:             { label:"Gender",                              value:"F" },
    mbi:                { label:"Medicare Beneficiary Identifier",     value:"1EG4TE5MK72" },
    bpNumber:           { label:"Benefit Period Number",               value:"1" },
    bpDates:            { label:"Benefit Period Start - End",          value:"01/01/2023 – 03/31/2023" },
    partA:              { label:"Part A Entitlement",                  value:"Active — effective 04/01/2006" },
  },
  ehr: {
    title:            { label:"Document",                          value:"EHR — Patient Record" },
    patientName:      { label:"Patient Name",                      value:"Jane Doe" },
    dob:              { label:"Date of Birth",                     value:"03/07/1941" },
    gender:           { label:"Gender",                            value:"F" },
    medicareId:       { label:"Medicare ID",                       value:"1EG4TE5MK72" },
    startOfCare:      { label:"Start Of Care",                     value:"10/15/2023" },
    eligUpload:       { label:"Eligibility Verification Uploaded", value:"Yes — 10/15/2023 03:20 PM", valueUnmet:"Yes — 10/17/2023 02:30 AM" },
    eobBpDates:       { label:"Benefit Period Start - End",        value:"01/01/2023 – 03/31/2023", valueUnmet:"01/01/2023 – 03/31/2024" },
    verbalSoc:        { label:"Verbal Start of Care Date",         value:"10/15/2023" },
    medicalDirector:  { label:"Hospice Medical Director",          value:"Robert Brown, MD", valueUnmet:"Not assigned" },
    primaryDx:        { label:"Primary Diagnosis",                 value:"I50.9 — Heart failure, unspecified" },
    additionalDx:     { label:"Additional Diagnoses",              value:"J44.9; N18.6" },
    excludedDx:       { label:"Excluded from Count",               value:"F03.90 (F-series not counted)" },
  },
  visit: {
    title:      { label:"Document",                 value:"RN Admission Visit Note" },
    rnVisit:    { label:"RN Admission Visit Date",  value:"10/15/2023" },
    visitTime:  { label:"Visit Start Time",         value:"09:05 AM" },
    clinician:  { label:"Visiting Clinician",       value:"Karen Ellis, RN" },
    admitNote:  { label:"Admission Confirmed",      value:"Yes — patient admitted to service at this visit" },
  },
  roster: {
    title:       { label:"Document",                     value:"Care Team & Provider Roster" },
    director:    { label:"Hospice Medical Director",     value:"Robert Brown, MD", valueUnmet:"No active assignment on the roster" },
    directorNpi: { label:"National Provider Identifier", value:"1234567890 (10-digit)", valueUnmet:"—" },
    effective:   { label:"Assignment Effective",         value:"01/01/2023", valueUnmet:"—" },
  },
  cti: {
    title:              { label:"Document",             value:"Certification of Terminal Illness (CTI)" },
    terminalDx:         { label:"Terminal diagnosis",   value:"J44.9" },
    prognosis:          { label:"Prognosis Statement",  value:"Six months or less if the disease runs its normal course" },
    verbalCert:         { label:"Verbal Certification", value:"Received from the physician listed above on the order date" },
    diseaseProgression: { label:"Disease progression",  value:"Addressed — worsening dyspnea and fluid overload described" },
    functionalStatus:   { label:"Functional status",    value:"Addressed — reduced independence in bathing and dressing described" },
    objectiveMeasures:  { label:"Objective measures",   value:"Not addressed — no scale scores, weights, laboratory or imaging value" },
  },
};
// Which variant of the chart is on screen — set by the drawer from the row's
// compliance, so a fully-compliant patient's document reads clean.
let PB_DOC_VARIANT = "unmet";
function pbQWhy(row, groups, qi, q){
  const items = pbAnnoGroup(row, groups, qi);
  const ok = typeof q.met==="boolean" ? q.met : !!(q.pass && q.answer!=null && q.pass.includes(q.answer));
  if (!items.length) return "No reference found in the documents, so it could not be compared.";
  const short = (v)=>pbShortValue(v);
  const seen = new Set(), parts = [];
  items.forEach(it=>{ const k = it.label+"|"+it.value; if (seen.has(k)) return; seen.add(k); parts.push(it.label+" "+short(it.value)); });
  if (parts.length===1) return parts[0]+" — "+(ok ? "condition satisfied, met." : "condition not satisfied, unmet.");
  return parts.slice(0,3).join(" vs ")+" — "+(ok ? "values agree, met." : "values do not agree, unmet.");
}
function pbLineInfo(key){
  const i = key.indexOf("."), doc = key.slice(0,i), fk = key.slice(i+1), f = (PB_DOC_FIELDS[doc]||{})[fk];
  return f ? { label:f.label, value:String(pbDocValue(f)), doc:(PB_DOCS[doc]||{}).label||doc, page:pbPageOf(doc, fk) } : { label:key, value:"", doc:"", page:null };
}
function pbLineText(inf){ return inf.label+" · "+inf.doc+(inf.page?" p."+inf.page:""); }
let PB_REMAPS = {};
function pbHL(indicator, groups){
  const base = pbHighlightFields(indicator, groups), rm = PB_REMAPS[indicator] || {}, out = {};
  Object.keys(base).forEach(k=>{ const t = rm[k] || k; out[t] = out[t] ? String(out[t]).split(", ").concat(String(base[k]).split(", ")).sort().join(", ") : base[k]; });
  return out;
}
function pbAnnoGroup(row, groups, qi){
  const map = pbHL(row.indicator, groups), out = [];
  const q0 = pbSubCriteriaFor(row)[qi] || {}, pn = q0.param || pbParamName(q0.slotLabels || [q0.label]);
  Object.keys(map).forEach(key=>{
    const i = key.indexOf("."), doc = key.slice(0,i), fk = key.slice(i+1);
    const f = (PB_DOC_FIELDS[doc]||{})[fk]; if (!f) return;
    String(map[key]).split(", ").filter(tg=>parseInt(tg,10)===qi+1).forEach(tg=>out.push({ tag:tg, key, label:pn, fieldLabel:f.label, value:pbDocValue(f), full:f.label+" "+pbDocValue(f), doc:(PB_DOCS[doc]||{}).label||doc, page:pbPageOf(doc, fk) }));
  });
  return out.sort((a,b)=>a.tag.localeCompare(b.tag));
}
function pbDocValue(f){ return (PB_DOC_VARIANT === "unmet" && f.valueUnmet) ? f.valueUnmet : f.value; }
function pbFoundValue(row){
  if (!row) return "";
  return row.matches === "Unmet" ? (row.valueUnmet || row.value) : row.value;
}
function pbField(doc, key){ const f = (PB_DOC_FIELDS[doc]||{})[key]; return f ? { doc, key, label:f.label, value:pbDocValue(f) } : null; }

// How each rule was decided: the rule statement, the summary template it
// renders from, and the document fields it was read from. Field values come
// from PB_DOC_FIELDS so the strip can never disagree with the document.
// Source data: "Neos — View Details — Table View" (Audit Rule / Audit Summary).
const PB_EVIDENCE = {
  "Medicare Eligibility Verification completed and Uploaded into EHR": {
    rule: "Medicare eligibility verification must be completed and uploaded into the EHR within 24 hours of admission",
    template: "Verification on file — completed {hours} hrs after admission",
    srcRows: [
      ["Medicare Eligibility Verification","Verification Status","elig","verificationStatus"],
      ["Medicare Eligibility Verification","Date/Time of Verification","elig","verificationDate"],
      ["EHR — Patient Record","Start Of Care","ehr","startOfCare"],
    ],
    summary: ["Verification is on file with a status of Completed against a start of care of 10/15/2023.", "Verification on file — completed 6 hrs after admission."],
    summaryUnmet: ["Verification was not completed until 10/17/2023, 41 hrs after the recorded admission.", "Verification late — 41 hrs after admission, exceeds 24 hr limit."],
  },
  "Beneficiary name on the eligibility file matches the EHR": {
    rule: "Beneficiary name on the eligibility file must match the name in the EHR",
    template: "{name} — match",
    srcRows: [
      ["Medicare Eligibility Verification","Beneficiary Name","elig","beneficiaryName"],
      ["EHR — Patient Demographics","Patient Name","ehr","patientName"],
    ],
    summary: ["Eligibility file and EHR demographics both read Jane Doe.", "Jane Doe — match."],
    summaryUnmet: ["Eligibility file reads Jane Doe; EHR demographics read Jane Do.", "Name mismatch — Eligibility: Jane Doe | EHR: Jane Do."],
  },
  "Date of birth on the eligibility file matches the EHR": {
    rule: "Date of birth on the eligibility file must match the date of birth in the EHR",
    template: "{dob} — match",
    srcRows: [
      ["Medicare Eligibility Verification","Date of Birth","elig","dob"],
      ["EHR — Patient Demographics","Date of Birth","ehr","dob"],
    ],
    summary: ["Both records carry a date of birth of 03/07/1941.", "03/07/1941 — match."],
    summaryUnmet: ["Eligibility reads 03/07/1941; the EHR reads 07/03/1941 — day and month transposed.", "DOB mismatch — Eligibility: 03/07/1941 | EHR: 07/03/1941."],
  },
  "Medicare Beneficiary Identifier matches the EHR payer record": {
    rule: "Medicare Beneficiary Identifier must match the EHR payer record and be a valid 11-character MBI",
    template: "{mbi} — match, 11-character format valid",
    srcRows: [
      ["Medicare Eligibility Verification","Medicare Beneficiary Identifier","elig","mbi"],
      ["EHR — Payer Record","Medicare ID","ehr","medicareId"],
    ],
    summary: ["Eligibility and the EHR payer record both read 1EG4TE5MK72, an 11-character MBI.", "1EG4TE5MK72 — match, 11-character format valid."],
    summaryUnmet: ["Eligibility reads 1EG4TE5MK71 against 1EG4TE5MK72 on the payer record.", "MBI mismatch — Eligibility: 1EG4TE5MK71 | EHR: 1EG4TE5MK72."],
  },
  "Benefit period sequence and dates match the eligibility file": {
    rule: "Benefit period sequence and start–end dates must match the eligibility file",
    template: "Benefit Period {n} — {start} to {end} — match",
    srcRows: [
      ["Medicare Eligibility Verification","Benefit Period Number","elig","bpNumber"],
      ["Medicare Eligibility Verification","Benefit Period Start - End","elig","bpDates"],
      ["EHR — Election of Benefits","Benefit Period Start - End","ehr","eobBpDates"],
    ],
    summary: ["Eligibility and the election of benefits both record Benefit Period 1, 01/01/2023 – 03/31/2023.", "Benefit Period 1 — 01/01/2023 to 03/31/2023 — match."],
    summaryUnmet: ["Eligibility ends the period 03/31/2023; the election of benefits ends it 03/31/2024.", "Benefit period mismatch — Eligibility: BP1 01/01/2023–03/31/2023 | EHR: BP1 01/01/2023–03/31/2024."],
  },
  "Gender on the eligibility file matches the EHR": {
    rule: "Gender on the eligibility file must match the gender in the EHR",
    template: "{gender} — match",
    srcRows: [
      ["Medicare Eligibility Verification","Gender","elig","gender"],
      ["EHR — Patient Demographics","Gender","ehr","gender"],
    ],
    summary: ["Eligibility and EHR demographics both read F.", "F — match."],
    summaryUnmet: ["Eligibility reads F; the EHR reads M.", "Gender mismatch — Eligibility: F | EHR: M."],
  },
  "Start Of Care is accurate and supported by the RN admission visit date": {
    rule: "Start of care must be accurate and supported by the RN admission visit date",
    template: "{SOC} — matches RN admission visit",
    srcRows: [
      ["RN Admission Visit Note","RN Admission Visit Date","visit","rnVisit"],
      ["RN Admission Visit Note","Admission Confirmed","visit","admitNote"],
    ],
    summary: ["Verbal start of care and the RN admission visit are both dated 10/15/2023.", "10/15/2023 — matches RN admission visit."],
    summaryUnmet: ["EHR start of care reads 10/14/2023 against an RN admission visit of 10/15/2023.", "Date mismatch — EHR SOC: 10/14/2023 | RN admission visit date: 10/15/2023."],
  },
  "Hospice Medical Director is identified on the record": {
    rule: "A hospice medical director must be identified on the record with a valid NPI",
    template: "{physician}, {credential} — NPI {npi}",
    srcRows: [
      ["Care Team & Provider Roster","Hospice Medical Director","roster","director"],
      ["Care Team & Provider Roster","National Provider Identifier","roster","directorNpi"],
    ],
    summary: ["Care team lists Robert Brown, MD with a 10-digit NPI of 1234567890.", "Robert Brown, MD — NPI 1234567890."],
    summaryUnmet: ["No medical director is recorded on the care team, so no NPI could be read.", "No Medical Director assigned on the record."],
  },
  "More than one valid ICD-10 diagnosis is coded": {
    rule: "At least two valid ICD-10 diagnoses must be coded; F-series codes are not counted",
    template: "{count} qualifying codes — meets minimum of 2",
    srcRows: [
      ["EHR — Diagnosis Record","Primary Diagnosis","ehr","primaryDx"],
      ["EHR — Diagnosis Record","Additional Diagnoses","ehr","additionalDx"],
      ["EHR — Diagnosis Record","Excluded from Count","ehr","excludedDx"],
    ],
    summary: ["I50.9, J44.9 and N18.6 all qualify; F03.90 is excluded as an F-series code.", "3 qualifying codes — meets minimum of 2."],
    summaryUnmet: ["Only I50.9 qualifies once F03.90 is excluded from the count.", "Only 1 qualifying code — minimum of 2 not met (F03.90 excluded from count)."],
  },
  "CTI Narrative supports terminal prognosis with measurable decline": {
    rule: "The CTI narrative must support a terminal prognosis with measurable decline across clinical domains",
    template: "Supports prognosis — decline evidenced in {domains}",
    srcRows: [
      ["CTI","Terminal diagnosis","cti","terminalDx"],
      ["CTI","Disease progression","cti","diseaseProgression"],
      ["CTI","Functional status","cti","functionalStatus"],
      ["CTI","Objective measures","cti","objectiveMeasures"],
    ],
    summary: ["Disease progression and functional status are both addressed with described decline; terminal diagnosis is coded J44.9.", "Supports prognosis — decline evidenced in functional status, nutrition and disease progression."],
    summaryUnmet: ["Functional status is addressed, but no objective measures or prognosis rationale are documented.", "Indeterminate — functional status addressed; no objective measures or prognosis rationale."],
  },
};

// Sub-criteria checked for each rule — the rule is Met only when every one
// passes. [check, value when met, value when unmet, fails when rule unmet, reference indexes]
const PB_SUBCRITERIA = {
  "Medicare Eligibility Verification completed and Uploaded into EHR": [
    ["Verification status is Completed","Completed","Completed",false,[0]],
    ["Verification uploaded into EHR","Uploaded 10/15/2023","Uploaded 10/17/2023",false,[1]],
    ["Completed within 24 hrs of admission","6 hrs after admission","41 hrs after admission",true,[1,2]],
  ],
  "Beneficiary name on the eligibility file matches the EHR": [
    ["First name matches","Jane = Jane","Jane = Jane",false,[0,1]],
    ["Last name matches","Doe = Doe","Doe \u2260 Do",true,[0,1]],
  ],
  "Date of birth on the eligibility file matches the EHR": [
    ["Month matches","03 = 03","03 \u2260 07",true,[0,1]],
    ["Day matches","07 = 07","07 \u2260 03",true,[0,1]],
    ["Year matches","1941 = 1941","1941 = 1941",false,[0,1]],
  ],
  "Medicare Beneficiary Identifier matches the EHR payer record": [
    ["MBI present on eligibility file","1EG4TE5MK72","1EG4TE5MK71",false,[0]],
    ["11-character format valid","11 characters","11 characters",false,[0]],
    ["Matches EHR payer record","1EG4TE5MK72 = 1EG4TE5MK72","1EG4TE5MK71 \u2260 1EG4TE5MK72",true,[0,1]],
  ],
  "Benefit period sequence and dates match the eligibility file": [
    ["Benefit period number matches","BP1 = BP1","BP1 = BP1",false,[0]],
    ["Start date matches","01/01/2023 = 01/01/2023","01/01/2023 = 01/01/2023",false,[1,2]],
    ["End date matches","03/31/2023 = 03/31/2023","03/31/2023 \u2260 03/31/2024",true,[1,2]],
  ],
  "Gender on the eligibility file matches the EHR": [
    ["Gender recorded on both records","F | F","F | M",false,[0,1]],
    ["Values match","F = F","F \u2260 M",true,[0,1]],
  ],
  "Start Of Care is accurate and supported by the RN admission visit date": [
    ["RN admission visit documented","10/15/2023","10/15/2023",false,[0]],
    ["Admission confirmed in visit note","Confirmed","Confirmed",false,[1]],
    ["SOC equals RN admission visit date","10/15/2023 = 10/15/2023","10/14/2023 \u2260 10/15/2023",true,[0]],
  ],
  "Hospice Medical Director is identified on the record": [
    ["Medical director named on care team","Robert Brown, MD","Not recorded",true,[0]],
    ["Valid 10-digit NPI","1234567890","Not available",true,[1]],
  ],
  "More than one valid ICD-10 diagnosis is coded": [
    ["Primary diagnosis is a valid ICD-10 code","I50.9","I50.9",false,[0]],
    ["F-series codes excluded from count","F03.90 excluded","F03.90 excluded",false,[2]],
    ["At least 2 qualifying codes","3 codes","1 code",true,[0,1,2]],
  ],
  "CTI Narrative supports terminal prognosis with measurable decline": [
    ["Terminal diagnosis stated","J44.9","J44.9",false,[0]],
    ["Disease progression described","Documented","Documented",false,[1]],
    ["Functional decline documented","Documented","Documented",false,[2]],
    ["Objective measures documented","Weight loss, PPS 40%","Not documented",true,[3]],
    ["Prognosis rationale stated","Documented","Not documented",true,[]],
  ],
};
// Rules whose fields are answers (not individual Met/Unmet checks); the rule
// result is evaluated from the combination of answers.
// Generalised rule model. Each question has:
//  options  – any number of possible answers
//  pass     – answers that satisfy the question
//  refs     – a fixed number of reference fields to annotate (label = slot hint);
//             met/unmet hold the sample annotated line for each slot
//  when     – optional condition on earlier answers; otherwise the question is N/A
// The rule is Met when every applicable question has a passing answer.
const PB_LOGIC_RULES = {
  "Medicare Eligibility Verification completed and Uploaded into EHR": { questions:[
    { label:"What is the eligibility verification status?", options:["Completed","Pending","Failed","Not Started"], pass:["Completed"], more:["Verification Date","Verified By","Payer Name"], answer:{ met:"Completed", unmet:"Completed" },
      refs:[{ label:"Verification Status", src:"Medicare Eligibility Verification", page:1, met:"Eligibility Verification Status - Completed - 10/15/2023 09:12AM", unmet:"Eligibility Verification Status - Completed - 10/17/2023 01:40AM" },{ label:"EHR Verification Status", src:"EHR — Patient Record", page:1, met:"Eligibility Verification - Completed - 10/15/2023", unmet:"Eligibility Verification - Completed - 10/17/2023" }] },
    { label:"Is the verification uploaded into the EHR?", options:["Yes","No"], pass:["Yes"], more:["Upload Date","Document Name","Uploaded By"], answer:{ met:"Yes", unmet:"Yes" },
      refs:[{ label:"Verification Uploaded", src:"Medicare Eligibility Verification", page:1, met:"Eligibility Verification Uploaded - Yes - 10/15/2023 03:20PM", unmet:"Eligibility Verification Uploaded - Yes - 10/17/2023 02:05AM" },{ label:"EHR Attachment", src:"EHR — Patient Record", page:3, met:"Attached Document - Medicare Eligibility Verification - 10/15/2023", unmet:"Attached Document - Medicare Eligibility Verification - 10/17/2023" }] },
    { label:"Was it completed within 24 hrs of admission?", options:["Yes","No"], pass:["Yes"], more:["Referral Date","Verification Completed Date"], answer:{ met:"Yes", unmet:"No" },
      refs:[{ label:"Admission Date", src:"EHR — Patient Record", page:2, met:"Admission Date - 10/15/2023 09:00AM", unmet:"Admission Date - 10/15/2023 09:00AM" },{ label:"Verification Upload Date", src:"Medicare Eligibility Verification", page:1, met:"Eligibility Verification Uploaded - Yes - 10/15/2023 03:20PM", unmet:"Eligibility Verification Uploaded - Yes - 10/17/2023 02:05AM" }] },
  ]},
  "Patient has an open election form": { questions:[
    { label:"Does the patient have an open election form?", options:["Yes","No"], pass:["Yes","No"], more:["Election Date","Signed By","Benefit Period"], answer:{ met:"Yes", unmet:"No" },
      refs:[{ label:"Election Form Status", src:"EHR — Election of Benefits", page:1, met:"Open Election Form - Yes - Signed 10/14/2023", unmet:"Open Election Form - No - None on file" },{ label:"Eligibility Election", src:"Medicare Eligibility Verification", page:1, met:"Hospice Election - Open - 10/14/2023", unmet:"Hospice Election - None on file" }] },
    { label:"Patient is on service with", options:["Compassus","Other Agency"], pass:["Compassus"], more:["Provider Start Date","Provider NPI","Transfer Date"], answer:{ met:"Compassus", unmet:"Other Agency" }, when:a=>a[0]==="No", naNote:"Not required — open election form exists",
      refs:[{ label:"Current Hospice Provider", src:"EHR — Patient Record", page:2, met:"Current Hospice Provider - Compassus - Since 10/14/2023", unmet:"Current Hospice Provider - Other Agency - Since 09/02/2023" },{ label:"Eligibility Hospice Provider", src:"Medicare Eligibility Verification", page:1, met:"Hospice Provider - Compassus", unmet:"Hospice Provider - Other Agency" }] },
  ], logicText:"Met if an open election form exists. If not, Met only when the patient is on service with Compassus." },
};
// Remaining rules on the same question model.
(function(){
  const EL="Medicare Eligibility Verification", EHR="EHR — Patient Record", RN="RN Admission Visit Note", ROS="Care Team Roster", CTI="CTI Narrative";
  const R=(label,src,page,met,unmet)=>({ label, src, page, met, unmet:unmet===undefined?met:unmet });
  const PB_PARAM={"Was it completed within 24 hrs of admission?":"Verification Upload Timing","What is the eligibility verification status?":"Eligibility Verification Status","Is the verification uploaded into the EHR?":"Verification Upload","Does the patient have an open election form?":"Election Form Status","Patient is on service with":"Current Hospice Provider","Does the first name match?":"First Name","Does the last name match?":"Last Name","Does the date of birth match?":"Date of Birth","Is an MBI present on the eligibility file?":"MBI","Is the MBI format valid?":"MBI Format","Does it match the EHR payer record?":"MBI","Does the benefit period number match?":"Benefit Period Number","Does the start date match?":"Benefit Period Start Date","Does the end date match?":"Benefit Period End Date","Do the billing periods match?":"Billing Periods","Is gender recorded on both records?":"Gender","Do the values match?":"Gender","Is an RN admission visit documented?":"RN Admission Visit Date","Is admission confirmed in the visit note?":"Admission Status","Does the SOC equal the RN admission visit date?":"Start of Care Date","Is a medical director named on the care team?":"Medical Director","Is a valid 10-digit NPI on file?":"Medical Director NPI","Is the primary diagnosis a valid ICD-10 code?":"Primary Diagnosis","How many qualifying codes (F-series excluded)?":"Secondary Diagnosis Codes","Is a terminal diagnosis stated?":"Terminal Diagnosis","Is disease progression described?":"Disease Progression","Is functional decline documented?":"Functional Decline","Are objective measures documented?":"Objective Measures","Is the prognosis rationale stated?":"Prognosis Rationale"};
  Object.keys(PB_LOGIC_RULES).forEach(k=>(PB_LOGIC_RULES[k].questions||[]).forEach(q=>{ if (!q.param && PB_PARAM[q.label]) q.param = PB_PARAM[q.label]; }));
  const Q=(label,options,pass,met,unmet,refs,more,extra)=>({ label, param:PB_PARAM[label], options, pass, answer:{ met, unmet }, refs, more:more||[], ...(extra||{}) });
  const YN=["Yes","No"];
  Object.assign(PB_LOGIC_RULES, {
    "Beneficiary name on the eligibility file matches the EHR": { questions:[
      Q("Does the first name match?",YN,["Yes"],"Yes","Yes",[R("Eligibility First Name",EL,1,"Beneficiary First Name - Jane"),R("EHR First Name",EHR,1,"Patient First Name - Jane")],["Middle Initial","Name Suffix"]),
      Q("Does the last name match?",YN,["Yes"],"Yes","No",[R("Eligibility Last Name",EL,1,"Beneficiary Last Name - Doe"),R("EHR Last Name",EHR,1,"Patient Last Name - Doe","Patient Last Name - Do")],["Maiden Name","Alias"]),
    ]},
    "Date of birth on the eligibility file matches the EHR": { questions:[
      Q("Does the date of birth match?",["Yes","No — month/day swapped","No — different date"],["Yes"],"Yes","No — month/day swapped",[R("Eligibility DOB",EL,1,"Beneficiary Date of Birth - 03/07/1941"),R("EHR DOB",EHR,1,"Patient Date of Birth - 03/07/1941","Patient Date of Birth - 07/03/1941")],["Age at Admission"]),
    ]},
    "Medicare Beneficiary Identifier matches the EHR payer record": { questions:[
      Q("Is an MBI present on the eligibility file?",YN,["Yes"],"Yes","Yes",[R("Eligibility MBI",EL,1,"Medicare Beneficiary Identifier - 1EG4TE5MK72","Medicare Beneficiary Identifier - 1EG4TE5MK71"),R("EHR MBI",EHR,1,"Patient MBI - 1EG4TE5MK72")],["MBI Effective Date"]),
      Q("Is the MBI format valid?",["Valid — 11 characters","Invalid length","Invalid characters"],["Valid — 11 characters"],"Valid — 11 characters","Valid — 11 characters",[R("MBI Format Check",EL,1,"MBI Format - Valid - 11 characters"),R("EHR MBI Format",EHR,1,"Patient MBI - 1EG4TE5MK72 - 11 characters")],[],{ when:a=>a[0]==="Yes", naNote:"Not required — no MBI on file" }),
      Q("Does it match the EHR payer record?",YN,["Yes"],"Yes","No",[R("EHR Payer MBI",EHR,2,"Payer Record MBI - 1EG4TE5MK72"),R("Eligibility MBI",EL,1,"Medicare Beneficiary Identifier - 1EG4TE5MK72")],["Payer Name","Policy Effective Date"],{ when:a=>a[0]==="Yes", naNote:"Not required — no MBI on file" }),
    ]},
    "Benefit period sequence and dates match the eligibility file": { questions:[
      Q("Does the benefit period number match?",YN,["Yes"],"Yes","Yes",[R("Eligibility Benefit Period",EL,1,"Benefit Period - BP1"),R("EHR Benefit Period",EHR,2,"Election Benefit Period - BP1")],["Days Remaining"]),
      Q("Does the start date match?",YN,["Yes"],"Yes","Yes",[R("Eligibility Start Date",EL,1,"Benefit Period Start - 01/01/2023"),R("EHR Start Date",EHR,2,"Election Start Date - 01/01/2023")]),
      Q("Does the end date match?",YN,["Yes"],"Yes","No",[R("Eligibility End Date",EL,1,"Benefit Period End - 03/31/2023"),R("EHR End Date",EHR,2,"Election End Date - 03/31/2023","Election End Date - 03/31/2024")]),
      Q("Do the billing periods match?",YN,["Yes"],"Yes","No",[R("Eligibility Billing Periods",EL,1,"Billing Periods - 01/01/2023 – 01/31/2023, 02/01/2023 – 02/28/2023"),R("EHR Billing Periods",EHR,2,"Billing Periods - 01/01/2023 – 01/31/2023, 02/01/2023 – 02/28/2023","Billing Periods - 01/01/2023 – 01/31/2023, 02/01/2023 – 02/27/2023")],[],{ list:{ name:"Billing Periods", docs:[
        { label:"Eligibility Billing Period", src:EL, page:1, met:["01/01/2023 – 01/31/2023","02/01/2023 – 02/28/2023"] },
        { label:"EHR Billing Period", src:EHR, page:2, met:["01/01/2023 – 01/31/2023","02/01/2023 – 02/28/2023"], unmet:["01/01/2023 – 01/31/2023","02/01/2023 – 02/27/2023"] },
      ]} }),
    ]},
    "Gender on the eligibility file matches the EHR": { questions:[
      Q("Is gender recorded on both records?",YN,["Yes"],"Yes","Yes",[R("Eligibility Gender",EL,1,"Beneficiary Gender - F"),R("EHR Gender",EHR,1,"Patient Gender - F","Patient Gender - M")]),
      Q("Do the values match?",YN,["Yes"],"Yes","No",[R("Comparison",EHR,1,"Gender Comparison - F = F","Gender Comparison - F ≠ M"),R("Eligibility Gender",EL,1,"Beneficiary Gender - F")],[],{ when:a=>a[0]==="Yes", naNote:"Not required — gender missing on a record" }),
    ]},
    "Start Of Care is accurate and supported by the RN admission visit date": { questions:[
      Q("Is an RN admission visit documented?",YN,["Yes"],"Yes","Yes",[R("RN Visit Date",RN,1,"RN Admission Visit - Yes - 10/15/2023 10:30AM"),R("EHR Visit Schedule",EHR,2,"Admission Visit - RN - 10/15/2023")],["Visit Clinician","Visit Type"]),
      Q("Is admission confirmed in the visit note?",["Confirmed","Not confirmed","Pending signature"],["Confirmed"],"Confirmed","Confirmed",[R("Admission Confirmation",RN,1,"Admission Status - Confirmed - Signed 10/15/2023"),R("EHR Admission Status",EHR,2,"Admission Status - Admitted - 10/15/2023")],[],{ when:a=>a[0]==="Yes", naNote:"Not required — no RN admission visit" }),
      Q("Does the SOC equal the RN admission visit date?",YN,["Yes"],"Yes","No",[R("EHR Start of Care",EHR,2,"Start Of Care - 10/15/2023","Start Of Care - 10/14/2023"),R("RN Visit Date",RN,1,"RN Admission Visit - 10/15/2023")],[],{ when:a=>a[0]==="Yes", naNote:"Not required — no RN admission visit" }),
    ]},
    "Hospice Medical Director is identified on the record": { questions:[
      Q("Is a medical director named on the care team?",YN,["Yes"],"Yes","No",[R("Medical Director",ROS,1,"Medical Director - Robert Brown, MD","Medical Director - Not recorded"),R("CTI Signing Physician",CTI,2,"Certifying Physician - Robert Brown, MD","Certifying Physician - Not signed")],["Attending Physician","Effective Date"]),
      Q("Is a valid 10-digit NPI on file?",["Valid","Invalid","Missing"],["Valid"],"Valid","Missing",[R("Medical Director NPI",ROS,1,"NPI - 1234567890","NPI - Not available"),R("CTI Physician NPI",CTI,2,"Physician NPI - 1234567890","Physician NPI - Not available")],[],{ when:a=>a[0]==="Yes", naNote:"Not required — no medical director named" }),
    ], logicText:"Met only when a medical director is named and has a valid NPI." },
    "More than one valid ICD-10 diagnosis is coded": { questions:[
      Q("Is the primary diagnosis a valid ICD-10 code?",YN,["Yes"],"Yes","Yes",[R("Primary Diagnosis",EHR,3,"Primary Diagnosis - I50.9 - Heart failure, unspecified"),R("CTI Primary Diagnosis",CTI,1,"Primary Diagnosis - I50.9 - Heart failure, unspecified")],["Diagnosis Onset Date"]),
      Q("How many qualifying codes (F-series excluded)?",["0","1","2","3","4+"],["2","3","4+"],"3","1",[R("Secondary Diagnosis",EHR,3,"Secondary Diagnosis - J44.9 - COPD","Secondary Diagnosis - F03.90 - Excluded"),R("Excluded Code",EHR,3,"F-series Code - F03.90 - Excluded from count")],["Additional Diagnosis","Related Condition"]),
    ], logicText:"Met when the primary code is valid and at least 2 qualifying codes are present." },
    "CTI Narrative supports terminal prognosis with measurable decline": { questions:[
      Q("Is a terminal diagnosis stated?",YN,["Yes"],"Yes","Yes",[R("Terminal Diagnosis",CTI,1,"Terminal Diagnosis - J44.9 - COPD"),R("EHR Terminal Diagnosis",EHR,3,"Terminal Diagnosis - J44.9 - COPD")]),
      Q("Is disease progression described?",["Documented","Partially documented","Not documented"],["Documented"],"Documented","Documented",[R("Disease Progression",CTI,1,"Disease Progression - Documented - 3 exacerbations in 6 months"),R("RN Visit Progression",RN,1,"Disease Progression - 3 hospitalizations in 6 months")]),
      Q("Is functional decline documented?",["Documented","Partially documented","Not documented"],["Documented"],"Documented","Documented",[R("Functional Status",CTI,1,"Functional Decline - Documented - ADL dependence 4/6"),R("RN Visit Functional Status",RN,1,"ADL Dependence - 4/6 - Bedbound")],["ADL Score","Ambulation Status"]),
      Q("Are objective measures documented?",["Documented","Not documented"],["Documented"],"Documented","Not documented",[R("Objective Measure",CTI,2,"Objective Measures - Weight loss 8% - PPS 40%","Objective Measures - Not documented"),R("RN Visit Measures",RN,1,"Weight Loss - 8% in 3 months - PPS 40%","Weight Loss - Not recorded")],["Weight Trend","PPS Score","FAST Score"]),
      Q("Is the prognosis rationale stated?",["Documented","Not documented"],["Documented"],"Documented","Not documented",[R("Prognosis Rationale",CTI,2,"Prognosis Rationale - Documented - Life expectancy ≤ 6 months","Prognosis Rationale - Not documented"),R("Physician Narrative",EHR,3,"Physician Narrative - Prognosis ≤ 6 months","Physician Narrative - Not documented")]),
    ]},
  });
})();
function pbApplyLogic(indicator, items) {
  const L = PB_LOGIC_RULES[indicator]; if (!L) return items;
  const a = items.map(x=>x.answer);
  const res = L.questions.map(q=>{ const na = !!(q.when && !q.when(a)); return { na, pass: na || q.pass.includes(a[L.questions.indexOf(q)]) }; });
  const ok = res.every(r=>r.pass);
  const text = L.logicText || (ok ? "every question has a passing answer" : `${res.filter(r=>!r.pass).length} of ${res.filter(r=>!r.na).length} questions not satisfied`);
  return items.map((x,i)=>({ ...x, na:res[i].na, naNote:L.questions[i].naNote, met:res[i].pass, ruleMet:ok, logicText:text }));
}
function pbSubCriteriaFor(row) {
  if (!row) return [];
  const met = row.matches === "Met";
  const L = PB_LOGIC_RULES[row.indicator];
  if (L) return pbApplyLogic(row.indicator, L.questions.map(q=>{ const ans = met ? q.answer.met : q.answer.unmet; return { label:q.label, param:q.param, value:ans, answer:ans, options:q.options, pass:q.pass, logic:true, refs:[], slotCount:q.refs.length, slotLabels:q.refs.map(r=>r.label), slotSrc:q.refs.map(r=>({ src:r.src, page:r.page })), more:q.more||[], slotTexts:q.refs.map(r=>met?r.met:r.unmet), list: q.list ? { name:q.list.name, docs:q.list.docs.map(d=>({ label:d.label, src:d.src, page:d.page, values: met ? d.met : (d.unmet||d.met) })) } : null }; }));
  const list = PB_SUBCRITERIA[row.indicator];
  if (!list) return [{ label: row.indicator, value: met ? row.value : (row.valueUnmet || row.value), met, refs:null }];
  return list.map(s => ({ label: s[0], value: met ? s[1] : s[2], met: met ? true : !s[3], refs: s[4] || null }));
}
function pbMidEllipsis(t, head = 22, tail = 14){ t = String(t||""); return t.length > head + tail + 3 ? t.slice(0, head).trimEnd() + "…" + t.slice(-tail).trimStart() : t; }
function pbRefsForSub(s, list, pick){ return list.filter(x => s.refs==null || s.refs.includes(pick(x))); }
function PBRefReadOnly({ f }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:1,minWidth:0}}>
      <span style={{font:"500 11px/15px Roboto",color:"#64748b"}}>{f.label}</span>
      <span style={{font:"600 13px/18px Roboto",color:"#0f172a",overflowWrap:"anywhere"}}>{f.value}</span>
      <span style={{font:"400 11px/15px Roboto",color:"#94a3b8"}}>{f.source || (PB_DOCS[f.doc]||{}).label}{f.page ? " · Page "+f.page : ""}</span>
    </div>
  );
}
function PBSubCriteriaTable({ items, compact, onToggle, sources, renderRefs, extraRow, onAddRef, addingIdx, focusIdx, cardsOnly }) {
  const hasFocus = typeof focusIdx==="number";
  const [qOpen, setQOpen] = useF(true);
  const isLogic = items.some(s=>s.logic);
  const G = "minmax(0,1fr) " + (isLogic ? (onToggle ? "170px" : "96px") : (onToggle ? "118px" : "64px"));
  const th = { font:"500 10px/14px Roboto", color:"#8a95a3", textTransform:"uppercase", letterSpacing:".04em" };
  const passed = items.filter(s=>s.met).length;
  const allMet = isLogic ? !!(items[0]&&items[0].ruleMet) : passed === items.length;
  const refsCell = (s,i)=>{
    if (renderRefs) return renderRefs(s,i);
    if (s.logic) return (s.slotTexts||[]).map((t,k)=>(
      <div key={k} style={{display:"flex",flexDirection:"column",gap:4}}>
        <span style={{display:"flex",alignItems:"center",gap:6,font:"500 11px/14px Roboto",color:"#64748b"}}><span style={{flexShrink:0,background:"#E2A700",color:"#fff",borderRadius:20,minWidth:16,height:16,padding:"0 4px",boxSizing:"border-box",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 10px/1 Roboto"}}>{(i+1)+String.fromCharCode(97+k)}</span>{(s.slotLabels&&s.slotLabels[k])||("Field "+(k+1))}</span>
        <div style={{background:"#F7F9FC",border:"1px solid #EEF1F5",borderRadius:5,padding:"7px 9px",font:"500 12px/17px Roboto",color:"#0f172a",overflowWrap:"anywhere"}}>{t}</div>
      </div>
    ));
    const rs = pbRefsForSub(s, (sources||[]).map((f,k)=>({ f, k })), x=>x.k);
    return rs.length ? rs.map(({f,k},j)=>(
      <div key={k} style={{display:"flex",gap:8,alignItems:"flex-start",background:"#F7F9FC",border:"1px solid #EEF1F5",borderRadius:5,padding:"7px 9px"}}>
        <span style={{flexShrink:0,marginTop:1,background:f.doc?"#E2A700":"#e7ebf1",color:f.doc?"#fff":"#64748b",borderRadius:20,minWidth:14,height:14,padding:"0 3px",boxSizing:"border-box",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 9px/1 Roboto"}}>{(i+1)+String.fromCharCode(97+j)}</span>
        <PBRefReadOnly f={f} />
      </div>
    )) : <span style={{font:"400 12px/17px Roboto",color:"#94a3b8"}}>No reference annotated</span>;
  };
  if (cardsOnly && hasFocus && items[focusIdx]) return (
    <div style={{background:"#fff",border:"1px solid #e3e8ee",borderRadius:5,overflow:"hidden"}}>{refsCell(items[focusIdx], focusIdx)}</div>
  );
  return (
    <div style={{background:"#FAFBFD",border:"1px solid #dfe4ea",borderRadius:5,overflow:"hidden"}}>
      <div onClick={hasFocus ? ()=>setQOpen(v=>!v) : undefined} style={{display:"grid",gridTemplateColumns:G,gap:10,padding:"7px 12px",background:"#EEF1F5",borderBottom:qOpen?"1px solid #dfe4ea":"none",cursor:hasFocus?"pointer":"default"}}>
        <div style={{...th,display:"flex",alignItems:"center",gap:6}}>{hasFocus && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" style={{transform:qOpen?"rotate(0deg)":"rotate(-90deg)",transition:"transform .15s"}}><path d="M6 9l6 6 6-6" stroke="#64748b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}{isLogic ? "Question & References" : <React.Fragment>Sub-criterion &amp; References</React.Fragment>}</div><div style={th}>{isLogic ? "Decision" : "Result"}</div>
      </div>
      {items.map((s,i)=> (hasFocus && (i!==focusIdx || !qOpen)) ? null : (
        <div key={i} style={{display:"grid",gridTemplateColumns:G,gap:10,padding:"10px 12px",borderTop:(i && !hasFocus)?"1px solid #eceff3":"none",alignItems:"start",background:"#fff"}}>
                    <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}>
            <span style={{font:"500 12px/17px Roboto",color:s.na?"#94a3b8":"#333",overflowWrap:"anywhere"}}>{s.label}</span>
            {s.logic ? (s.na && <span style={{font:"400 11px/15px Roboto",color:"#94a3b8",fontStyle:"italic"}}>{s.naNote||"Not required"}</span>)
              : <span style={{font:"400 11px/15px Roboto",color:"#64748b",overflowWrap:"anywhere"}}>{s.value}</span>}
          </div>
          {s.logic ? (
            s.na ? <span style={{font:"500 11px/18px Roboto",color:"#94a3b8",justifySelf:"start",background:"#f1f5f9",borderRadius:4,padding:"1px 8px"}}>N/A</span>
            : onToggle ? (true ? (
              <select value={s.answer||""} onClick={(e)=>e.stopPropagation()} onChange={(e)=>onToggle(i, e.target.value)} style={{justifySelf:"stretch",border:"1px solid #cbd5e1",borderRadius:4,padding:"3px 6px",font:"500 12px/16px Roboto",color:"#1677FF",background:"#fff",cursor:"pointer"}}>
                {!s.answer && <option value="">Select decision</option>}
                {s.options.map(o=><option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <span style={{display:"inline-flex",gap:1,background:"#eef2f7",borderRadius:4,padding:1,justifySelf:"start"}}>
                {s.options.map(o=>(
                  <span key={o} onClick={(e)=>{ e.stopPropagation(); onToggle(i, o); }} style={{cursor:"pointer",padding:"2px 9px",borderRadius:3,font:"500 11px/16px Roboto",whiteSpace:"nowrap",background:s.answer===o?"#fff":"transparent",color:s.answer===o?"#1677FF":"#64748b",boxShadow:s.answer===o?"0 1px 1px rgba(15,23,42,.12)":"none"}}>{o}</span>
                ))}
              </span>
            )) : <span style={{font:"600 12px/17px Roboto",color:"#0f172a"}}>{s.answer || "—"}</span>
          ) : onToggle ? (
            <span style={{display:"inline-flex",gap:1,background:"#eef2f7",borderRadius:4,padding:1,justifySelf:"start"}}>
              {[["Met",true,"#2E9E4A"],["Unmet",false,"#C0392B"]].map(([lbl,v,c])=>(
                <span key={lbl} onClick={(e)=>{ e.stopPropagation(); onToggle(i, v); }} style={{cursor:"pointer",padding:"2px 9px",borderRadius:3,font:"500 11px/16px Roboto",background:s.met===v?"#fff":"transparent",color:s.met===v?c:"#64748b",boxShadow:s.met===v?"0 1px 1px rgba(15,23,42,.12)":"none"}}>{lbl}</span>
              ))}
            </span>
          ) : (
            <span style={{display:"inline-flex",alignItems:"center",gap:5,font:"500 12px/17px Roboto",color:s.met?"#2E9E4A":"#C0392B"}}>
              <span style={{width:6,height:6,borderRadius:"50%",background:s.met?"#2E9E4A":"#C0392B"}}></span>{s.met?"Met":"Unmet"}
            </span>
          )}
          <div style={{gridColumn:"1 / -1",display:"flex",flexDirection:"column",gap:8,minWidth:0}}>
            {onAddRef && !s.logic && (
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{font:"500 10px/14px Roboto",color:"#8a95a3",textTransform:"uppercase",letterSpacing:".04em"}}>Annotated References</span>
                
              </div>
            )}
            {refsCell(s,i)}
          </div>
        </div>
      ))}
      {qOpen && extraRow}
      {hasFocus && qOpen ? (()=>{ const q=items[focusIdx]||{}; const ok=!q.na && !!q.met; return (
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderTop:"1px solid #dfe4ea",background:q.na?"#F5F7FA":ok?"#F3FBF4":"#FDF3F2",font:"500 12px/17px Roboto",color:q.na?"#64748b":ok?"#2E7D32":"#B03A2E"}}>
        {isLogic?"Question":"Sub-criterion"} {q.na?"N/A":ok?"Met":"Unmet"} — {q.na ? "not required for this rule" : isLogic ? (ok ? "answer satisfies the rule" : "answer does not satisfy the rule") : (ok ? "value matches the requirement" : "value does not match the requirement")}
      </div>); })() : (
      null)}
    </div>
  );
}

// Anything without a hand-written entry still gets a comparison strip, built
// from a field of each document the indicator is linked to.
function pbEvidenceFor(row) {
  if (!row) return null;
  const met = row.matches === "Met";
  const e = PB_EVIDENCE[row.indicator];
  if (e) return { rule:e.rule, template:e.template, summary:(!met && e.summaryUnmet) ? e.summaryUnmet : e.summary, met,
    sources:(e.srcRows||[]).map(r=>{ const f = pbField(r[2], r[3]); return { source:r[0], label:r[1], value:f?f.value:"", doc:r[2], key:r[3], page:pbPageOf(r[2], r[3]) }; }) };
  const keys = (row.docs||[]).map(d => {
    const ks = Object.keys(PB_DOC_FIELDS[d]||{});
    return pbField(d, ks[1] || ks[0]);
  }).filter(Boolean);
  const read = keys.map(k => ((PB_DOCS[k.doc]||{}).label) + " reads \u201c" + k.value + "\u201d for " + k.label.toLowerCase() + ".").join(" ");
  return {
    rule: row.value,
    sources: keys,
    met,
    summary: keys.length
      ? [read, met ? "The values agree with the rule as written, so the indicator is met."
                   : "The values read from the source do not satisfy the rule, so the indicator is unmet."]
      : ["No source document is linked to this indicator, so nothing could be compared automatically."],
  };
}

// Fields the selected indicator was read from \u2014 drives the document highlight.
function pbHighlightFields(indicator, groups) {
  if (!indicator) return {};
  let row = null;
  (groups || PB_AUDIT_GROUPS).forEach(g => g.rows.forEach(r => { if (r.indicator === indicator && !row) row = r; }));
  const ev = pbEvidenceFor(row || { indicator, docs:[], matches:"Met" });
  const out = {};
  const srcs = ev.sources||[];
  const tag = {};
  const subs = row ? pbSubCriteriaFor(row) : [];
  const LR = row && PB_LOGIC_RULES[row.indicator];
  if (LR) {
    const words = (s)=>String(s||"").toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
    const used = new Set();
    const docOf = (f)=>((PB_DOCS[f.doc]||{}).label);
    LR.questions.forEach((q,qi)=>(q.refs||[]).forEach((r,k)=>{
      const rw = words(r.label);
      let best = -1, bs = -1;
      srcs.forEach((f,i)=>{ const fw = words(f.label+" "+f.key); const ov = rw.filter(w=>fw.some(x=>x.startsWith(w.slice(0,5)))).length; const s = (docOf(f)===r.src?100:0) + (used.has(i)?0:10) + ov; if (s > bs) { bs = s; best = i; } });
      if (best < 0) return;
      used.add(best);
      (tag[best] = tag[best]||[]).push((qi+1)+String.fromCharCode(97+k));
    }));
    srcs.forEach((f,i)=>{ if (tag[i]) return;
      let qi = LR.questions.map((q,j)=>j).reverse().find(j=>(LR.questions[j].refs||[]).some(r=>r.src===docOf(f)));
      if (qi===undefined) qi = LR.questions.length-1;
      const n = (LR.questions[qi].refs||[]).length + Object.values(tag).flat().filter(t=>t.startsWith((qi+1)) && t.length===String(qi+1).length+1 && t.charCodeAt(t.length-1)-97 >= (LR.questions[qi].refs||[]).length).length;
      tag[i] = [(qi+1)+String.fromCharCode(97+n)];
    });
  }
  subs.forEach((q,qi)=>{ if (q.logic) return; pbRefsForSub(q, srcs.map((f,k)=>({ f, k })), x=>x.k).forEach((x,j)=>{ (tag[x.k] = tag[x.k]||[]).push((qi+1)+String.fromCharCode(97+j)); }); });
  srcs.forEach((f,i) => { out[f.doc+"."+f.key] = tag[i] ? tag[i].join(", ") : i+1; });
  return out;
}
// Sample source documents. Field values come from PB_DOC_FIELDS, so the page
// and the comparison strip can never disagree; fields the selected indicator
// was read from are highlighted and numbered.
const PBAnnotateCtx = React.createContext(null);
// Opens a read-only copy of a source document in a new browser tab.
function pbOpenDocInTab(docKey) {
  const doc = PB_DOCS[docKey] || { label: docKey };
  const fields = PB_DOC_FIELDS[docKey] || {};
  const rows = Object.keys(fields).map(k=>{
    const f = fields[k];
    const v = String(pbDocValue(f)).replace(/&/g,"&amp;").replace(/</g,"&lt;");
    return `<tr><th>${String(f.label).replace(/&/g,"&amp;").replace(/</g,"&lt;")}</th><td>${v}</td></tr>`;
  }).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${doc.label}</title>
<style>body{margin:0;background:#e9ebef;font:400 14px/20px Roboto,system-ui,sans-serif;color:#1a1a1a}
.sheet{width:794px;min-height:1123px;margin:24px auto;background:#fff;box-shadow:0 3px 14px rgba(0,0,0,.14);padding:56px 60px;box-sizing:border-box}
h1{font:700 21px/28px Roboto,system-ui,sans-serif;margin:0 0 4px}
.sub{font:400 13px/18px Roboto,system-ui,sans-serif;color:#64748b;margin:0 0 26px}
table{border-collapse:collapse;width:100%}
th{width:42%;text-align:left;font:400 15px/20px Roboto,system-ui,sans-serif;color:#7a8493;text-transform:uppercase;letter-spacing:.04em;padding:11px 12px 11px 0;vertical-align:top;border-bottom:1px solid #e3e7ec}
td{font:500 17px/23px Roboto,system-ui,sans-serif;padding:11px 0;border-bottom:1px solid #d5dae1}</style></head>
<body><div class="sheet"><h1>${doc.label}</h1><p class="sub">Source document — read-only copy opened from the Pre-Bill audit</p><table>${rows}</table></div></body></html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.open(); w.document.write(html); w.document.close(); }
}
const PBPageCtx = React.createContext(null);
const PB_STATIC = new Set();
function PBDocField({ doc, k, highlight, block }) {
  const f = (PB_DOC_FIELDS[doc]||{})[k];
  if (!f) return null;
  const anno = React.useContext(PBAnnotateCtx);
  const pg = React.useContext(PBPageCtx);
  // a field printed on two pages gets its own identity per printed copy, so each copy is selected on its own
  const baseKey = doc+"."+k; let kk = k;
  if (pg === 1) PB_STATIC.add(baseKey);
  else if (pg != null && PB_STATIC.has(baseKey)) { kk = k+"#2"; const fm = PB_DOC_FIELDS[doc]; if (fm && !fm[kk]) fm[kk] = fm[k]; }
  const key = doc+"."+kk;
  const canon = true;
  const baseN = (anno && anno.base) ? anno.base[key] : null;
  const n0 = anno
    ? (baseN || (((anno.annotations||{})[key]) ? (anno.tagFor ? (anno.tagFor(anno.annotations[key]) || anno.annotations[key] + (anno.numOffset||0)) : anno.annotations[key] + (anno.numOffset||0)) : null))
    : (highlight && highlight[key]);
  const n = canon ? n0 : null;
  const hl = !!n;
  return (
    <div data-pb-anno={hl?"":undefined} data-pb-key={hl?key:undefined} title={baseN&&canon?"Already annotated as a reference for this rule":undefined} onClick={(canon && anno && anno.onFieldClick && !baseN) ? ()=>anno.onFieldClick(key) : (hl ? ()=>{ PB_SET_ANNO && PB_SET_ANNO(key); } : undefined)} style={{position:"relative",display:block?"block":"grid",gridTemplateColumns:block?undefined:"minmax(0,150px) minmax(0,1fr)",gap:block?4:12,alignItems:"baseline",padding:hl?"5px 8px":"5px 0",margin:hl?"0 -8px":0,borderRadius:hl?4:0,...pbHlStyle(hl?n:null, key),cursor:anno||hl?"pointer":"default"}}>
      <div style={{font:"400 19px/25px Roboto",color:"#7a8493",textTransform:"uppercase",letterSpacing:".04em"}}>{f.label}</div>
      <div style={{font:"500 21px/28px Roboto",color:"#1a1a1a",borderBottom:"1px solid #d5dae1",paddingBottom:2,display:"flex",alignItems:"center",gap:8}}>
        <span>{pbDocValue(f)}</span>
        {hl && !(anno && anno.hideNums) && <span style={{marginLeft:"auto",flexShrink:0,background:"#E2A700",color:"#fff",borderRadius:20,padding:"1px 8px",font:"600 10px/14px Roboto",whiteSpace:"nowrap"}}>{n}</span>}
      </div>
    </div>
  );
}
function PBDocHeading({ children }) {
  return <div style={{font:"600 18px/24px Roboto",color:"#334155",letterSpacing:".08em",textTransform:"uppercase",borderBottom:"1.5px solid #334155",paddingBottom:4,marginTop:18,marginBottom:8}}>{children}</div>;
}
function PBEligSheet({ highlight }) {
  return (
    <div>
      <div style={{textAlign:"center",borderBottom:"2px solid #1a1a1a",paddingBottom:10}}>
        <div style={{font:"600 14px/19px Roboto",color:"#64748b",letterSpacing:".14em"}}>MEDICARE ELIGIBILITY VERIFICATION</div>
        <div style={{font:"700 21px/28px Roboto",color:"#111",marginTop:4}}>HETS ELIGIBILITY RESPONSE</div>
        <div style={{font:"400 14px/19px Roboto",color:"#64748b",marginTop:2}}>Medicare Part A — Beneficiary eligibility inquiry — Page 1 of 1</div>
      </div>
      <PBDocHeading>Section A — Verification</PBDocHeading>
      <PBDocField doc="elig" k="verificationStatus" highlight={highlight} />
      <PBDocField doc="elig" k="verificationDate" highlight={highlight} />
      <PBDocHeading>Section B — Beneficiary</PBDocHeading>
      <PBDocField doc="elig" k="beneficiaryName" highlight={highlight} />
      <PBDocField doc="elig" k="dob" highlight={highlight} />
      <PBDocField doc="elig" k="gender" highlight={highlight} />
      <PBDocField doc="elig" k="mbi" highlight={highlight} />
      <PBDocHeading>Section C — Hospice Benefit Period</PBDocHeading>
      <PBDocField doc="elig" k="bpNumber" highlight={highlight} />
      <PBDocField doc="elig" k="bpDates" highlight={highlight} />
      <PBDocField doc="elig" k="partA" highlight={highlight} />
      <div style={{marginTop:22,paddingTop:8,borderTop:"1px solid #d5dae1",font:"400 13px/18px Roboto",color:"#94a3b8"}}>Response returned by the HETS 270/271 eligibility service. Retain with the patient record.</div>
    </div>
  );
}
function PBEhrSheet({ highlight }) {
  return (
    <div>
      <div style={{borderBottom:"2px solid #1a1a1a",paddingBottom:10}}>
        <div style={{font:"700 20px/27px Roboto",color:"#111",textTransform:"uppercase"}}>EHR — Patient Record</div>
        <div style={{font:"400 14px/19px Roboto",color:"#64748b",marginTop:2}}>Confidential medical record — Jane Doe — Page 1 of 1</div>
      </div>
      <PBDocHeading>Patient Demographics</PBDocHeading>
      <PBDocField doc="ehr" k="patientName" highlight={highlight} />
      <PBDocField doc="ehr" k="dob" highlight={highlight} />
      <PBDocField doc="ehr" k="gender" highlight={highlight} />
      <PBDocHeading>Payer Record</PBDocHeading>
      <PBDocField doc="ehr" k="medicareId" highlight={highlight} />
      <PBDocField doc="ehr" k="eligUpload" highlight={highlight} />
      <PBDocHeading>Election of Benefits</PBDocHeading>
      <PBDocField doc="ehr" k="eobBpDates" highlight={highlight} />
      <PBDocHeading>Clinical Record</PBDocHeading>
      <PBDocField doc="ehr" k="startOfCare" highlight={highlight} />
      <PBDocField doc="ehr" k="verbalSoc" highlight={highlight} />
      <PBDocHeading>Care Team</PBDocHeading>
      <PBDocField doc="ehr" k="medicalDirector" highlight={highlight} />
      <PBDocHeading>Diagnosis Record</PBDocHeading>
      <PBDocField doc="ehr" k="primaryDx" highlight={highlight} />
      <PBDocField doc="ehr" k="additionalDx" highlight={highlight} />
      <PBDocField doc="ehr" k="excludedDx" highlight={highlight} />
      <div style={{marginTop:22,paddingTop:8,borderTop:"1px solid #d5dae1",font:"400 13px/18px Roboto",color:"#94a3b8"}}>Extracted from the agency EHR on 10/18/2023.</div>
    </div>
  );
}
function PBCtiSheet({ highlight }) {
  return (
    <div>
      <div style={{textAlign:"center",borderBottom:"2px solid #1a1a1a",paddingBottom:10}}>
        <div style={{font:"700 21px/28px Roboto",color:"#111"}}>CERTIFICATION OF TERMINAL ILLNESS</div>
        <div style={{font:"400 14px/19px Roboto",color:"#64748b",marginTop:2}}>Physician order — Jane Doe — Page 1 of 1</div>
      </div>
      <PBDocHeading>Certification</PBDocHeading>
      <div style={{font:"400 17px/24px Roboto",color:"#3f4855",marginBottom:8}}>I CERTIFY THAT THE PATIENT'S PROGNOSIS IS SIX MONTHS OR LESS IF THE DISEASE RUNS ITS NORMAL COURSE. VERBAL CERTIFICATION WAS RECEIVED FROM THE PHYSICIAN LISTED ABOVE ON THIS ORDER DATE. TERMINAL DIAGNOSIS: CHRONIC OBSTRUCTIVE PULMONARY DISEASE, UNSPECIFIED.</div>
      <PBDocField doc="cti" k="terminalDx" highlight={highlight} />
      <PBDocField doc="cti" k="prognosis" highlight={highlight} />
      <PBDocField doc="cti" k="verbalCert" highlight={highlight} />
      <PBDocHeading>Narrative — Clinical Domains</PBDocHeading>
      <PBDocField doc="cti" k="diseaseProgression" highlight={highlight} block />
      <PBDocField doc="cti" k="functionalStatus" highlight={highlight} block />
      <PBDocField doc="cti" k="objectiveMeasures" highlight={highlight} block />
      <div style={{marginTop:22,paddingTop:8,borderTop:"1px solid #d5dae1",font:"400 13px/18px Roboto",color:"#94a3b8"}}>Hospice medical director may act as a secondary physician for the palliation of patient symptoms as necessary.</div>
    </div>
  );
}
// Line-numbered, paginated document content — plain left-aligned lines with a
// line-number gutter, split across pages. Text is built from PB_DOC_FIELDS at
// render time, so the parsed pane, the original pane and the comparison strip
// always read the same values.
const PB_PAGE_SPEC = {
  elig: [
    [ { t:"MEDICARE ELIGIBILITY VERIFICATION", type:"title" }, { t:"HETS 271 eligibility response · Page 1 of 3", type:"meta" },
      { t:"VERIFICATION", type:"section" }, { f:"verificationStatus" }, { f:"verificationDate" },
      { t:"BENEFICIARY", type:"section" }, { f:"beneficiaryName" }, { f:"dob" }, { f:"gender" }, { f:"mbi" } ],
    [ { t:"HOSPICE BENEFIT PERIOD", type:"section" }, { f:"bpNumber" }, { f:"bpDates" }, { f:"partA" },
      { t:"Benefit period returned by the MAC for this beneficiary." },
      { t:"No prior hospice election recorded for this period." } ],
    [ { t:"INQUIRY DETAIL", type:"section" }, { t:"Submitted by: E5 Agent · NPI 1234567890" },
      { t:"Payer: Medicare Part A (MAC J-M)" }, { t:"Trace number: 271-10152023-0914" },
      { t:"— end of response —" } ],
  ],
  ehr: [
    [ { t:"EHR — PATIENT RECORD", type:"title" }, { t:"Confidential medical record · Page 1 of 3", type:"meta" },
      { t:"PATIENT DEMOGRAPHICS", type:"section" }, { f:"patientName" }, { f:"dob" }, { f:"gender" },
      { t:"PAYER RECORD", type:"section" }, { f:"medicareId" }, { f:"eligUpload" } ],
    [ { t:"ELECTION OF BENEFITS", type:"section" }, { f:"eobBpDates" },
      { t:"CLINICAL RECORD", type:"section" }, { f:"startOfCare" }, { f:"verbalSoc" },
      { t:"RN admission visit completed in the home; vitals and" },
      { t:"functional assessment recorded at the same visit." } ],
    [ { t:"CARE TEAM", type:"section" }, { f:"medicalDirector" },
      { t:"DIAGNOSIS RECORD", type:"section" }, { f:"primaryDx" }, { f:"additionalDx" }, { f:"excludedDx" },
      { t:"— end of extract —" } ],
  ],
  cti: [
    [ { t:"CERTIFICATION OF TERMINAL ILLNESS", type:"title" }, { t:"Physician order · Page 1 of 3", type:"meta" },
      { t:"CERTIFICATION", type:"section" },
      { t:"I CERTIFY THAT THE PATIENT'S PROGNOSIS IS SIX MONTHS OR" },
      { t:"LESS IF THE DISEASE RUNS ITS NORMAL COURSE." },
      { t:"VERBAL CERTIFICATION WAS RECEIVED FROM THE PHYSICIAN" },
      { t:"LISTED ABOVE ON THIS ORDER DATE." },
      { f:"terminalDx" }, { f:"prognosis" }, { f:"verbalCert" } ],
    [ { t:"NARRATIVE — CLINICAL DOMAINS", type:"section" }, { f:"diseaseProgression" }, { f:"functionalStatus" }, { f:"objectiveMeasures" },
      { t:"TERMINAL DIAGNOSIS: CHRONIC OBSTRUCTIVE PULMONARY" },
      { t:"DISEASE, UNSPECIFIED." } ],
    [ { t:"SIGNATURES", type:"section" },
      { t:"HOSPICE MEDICAL DIRECTOR MAY ACT AS A SECONDARY" },
      { t:"PHYSICIAN FOR THE PALLIATION OF PATIENT SYMPTOMS AS" },
      { t:"NECESSARY." },
      { t:"— end of document —" } ],
  ],
};
// Which printed page a field appears on — shown beside its source.
function pbPageOf(docKey, key) {
  key = String(key).replace(/#\d+$/, "");
  const spec = PB_PAGE_SPEC[docKey];
  if (!spec) return 1;
  for (let p = 0; p < spec.length; p++) if (spec[p].some(ln => ln.f === key)) return p+1;
  return 1;
}
function pbPagesFor(docKey) {
  const fields = PB_DOC_FIELDS[docKey] || {};
  const spec = PB_PAGE_SPEC[docKey];
  if (spec) return spec.map(page => page.map(ln => {
    if (!ln.f) return ln;
    const f = fields[ln.f] || {};
    return { t: f.label + ": " + pbDocValue(f), field:[docKey, ln.f] };
  }));
  const lines = Object.keys(fields).filter(k=>k!=="title").map(k=>({ t: fields[k].label+": "+pbDocValue(fields[k]), field:[docKey,k] }));
  const perPage = Math.max(1, Math.ceil(lines.length/3));
  const pages = [[],[],[]];
  lines.forEach((ln,i)=>{ pages[Math.min(2,Math.floor(i/perPage))].push(ln); });
  pages[0].unshift({ t:(PB_DOCS[docKey]||{}).label || "Document", type:"title" }, { t:"Confidential medical record · Page 1 of 3", type:"meta" });
  pages[1].unshift({ t:"CONTINUED", type:"section" }, { t:"Page 2 of 3", type:"meta" });
  pages[2].unshift({ t:"ADDITIONAL DOCUMENTATION", type:"section" }, { t:"Page 3 of 3", type:"meta" });
  return pages;
}
// Key of the most recently added annotation — used to anchor the Confirm
// Selection button to that line instead of a fixed corner.
function pbLastAnnotationKey(annotations) {
  const keys = Object.keys(annotations || {});
  if (!keys.length) return null;
  return keys.reduce((best,k)=> annotations[k] > annotations[best] ? k : best, keys[0]);
}
function PBLinedPages({ pages, highlight, only }) {
  const anno = React.useContext(PBAnnotateCtx);
  const search = React.useContext(PBSearchCtx);
  const total = pages.length;
  const list = (typeof only === "number") ? [[pages[only], only]] : pages.map((p,i)=>[p,i]);
  return (
    <div>
      {list.map(([page, pi]) => (
        <div key={pi} data-page={pi} style={{ paddingBottom:(typeof only!=="number" && pi<total-1)?30:0, marginBottom:(typeof only!=="number" && pi<total-1)?26:0, borderBottom:(typeof only!=="number" && pi<total-1)?"2px dashed #c8cfd8":"none" }}>
          {typeof only !== "number" && <div style={{ textAlign:"right", font:"600 10px/14px Roboto", color:"#94a3b8", letterSpacing:".06em", textTransform:"uppercase", marginBottom:8 }}>Page {pi+1} of {total}</div>}
          {page.map((ln, li) => {
            const key = ln.field ? ln.field[0]+"."+ln.field[1] : null;
            const baseN = (key && anno && anno.base) ? anno.base[key] : null;
            const n = key
              ? (anno ? (baseN || (((anno.annotations||{})[key]) ? (anno.tagFor ? (anno.tagFor(anno.annotations[key]) || anno.annotations[key] + (anno.numOffset||0)) : anno.annotations[key] + (anno.numOffset||0)) : null)) : (highlight && highlight[key]))
              : null;
            const hl = !!n;
            const isTitle = ln.type === "title";
            const isSection = ln.type === "section";
            const isMeta = ln.type === "meta";
            const showConfirm = key && anno && anno.confirmNear === key;
            return (
              <React.Fragment key={li}>
                <div data-pb-anno={hl?"":undefined} data-pb-key={hl?key:undefined} title={baseN?"Already annotated as a reference for this rule":undefined} onClick={key && anno && anno.onFieldClick && !baseN ? ()=>anno.onFieldClick(key) : (hl && key ? ()=>{ PB_SET_ANNO && PB_SET_ANNO(key); } : undefined)} style={{ display:"flex", alignItems:"baseline", gap:10, padding:hl?"3px 6px":"3px 0", margin:hl?"0 -6px":0, borderRadius:hl?4:0, ...pbHlStyle(hl?n:null, key), cursor:(key&&anno&&!baseN)||(hl&&key)?"pointer":"default" }}>
                  <span style={{ flexShrink:0, width:26, textAlign:"right", font:"400 12px/24px ui-monospace,monospace", color:"#b6bec9" }}>{li+1}</span>
                  <span style={{
                    flex:1, textAlign:"left",
                    font: isTitle ? "700 21px/28px Roboto" : isSection ? "600 18px/24px Roboto" : isMeta ? "400 14px/20px Roboto" : "400 17px/24px Roboto",
                    color: isTitle ? "#111" : isSection ? "#334155" : isMeta ? "#64748b" : "#1a1a1a",
                    textTransform: isSection ? "uppercase" : "none",
                    letterSpacing: isSection ? ".05em" : "normal",
                    borderBottom: isSection ? "1.5px solid #334155" : "none",
                    paddingBottom: isSection ? 3 : 0,
                  }}>{search ? pbMark(ln.t, search) : ln.t}</span>
                  {hl && !(anno && anno.hideNums) && <span style={{ flexShrink:0, background:"#E2A700", color:"#fff", borderRadius:20, padding:"1px 8px", font:"600 10px/14px Roboto" }}>{n}</span>}
                </div>
                {showConfirm && (
                  <div style={{ display:"flex", justifyContent:"flex-end", margin:"6px 0 10px" }}>
                    <button type="button" onClick={anno.onConfirm} style={{background:"#1677FF",border:"none",borderRadius:6,padding:"9px 16px",font:"500 13px/17px Roboto",color:"#fff",cursor:"pointer",boxShadow:"0 6px 16px rgba(22,119,255,.4)"}}>Confirm Selection</button>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
}
// Subtitle/footer for documents rendered by the generic sheet.
const PB_DOC_META = {
  visit:  { sub:"Clinical visit note · Jane Doe · Page 1 of 1",
            footer:"Electronically signed by Karen Ellis, RN on 10/15/2023 at 10:42 AM." },
  roster: { sub:"Agency care team & provider roster · Effective 01/01/2023",
            footer:"Maintained by the agency administrator — last reviewed 10/01/2023." },
};
function PBGenericSheet({ docKey, highlight }) {
  const fields = PB_DOC_FIELDS[docKey] || {};
  const title = (fields.title && fields.title.value) || (PB_DOCS[docKey]||{}).label || "Document";
  return (
    <div>
      <div style={{borderBottom:"2px solid #1a1a1a",paddingBottom:10}}>
        <div style={{font:"700 20px/27px Roboto",color:"#111",textTransform:"uppercase"}}>{title}</div>
        <div style={{font:"400 14px/19px Roboto",color:"#64748b",marginTop:2}}>{PB_DOC_META[docKey] ? PB_DOC_META[docKey].sub : "Confidential medical record · Jane Doe · Page 1 of 1"}</div>
      </div>
      <PBDocHeading>Recorded Values</PBDocHeading>
      {Object.keys(fields).filter(k=>k!=="title").map(k=>(<PBDocField key={k} doc={docKey} k={k} highlight={highlight} />))}
      <div style={{marginTop:22,paddingTop:8,borderTop:"1px solid #d5dae1",font:"400 13px/18px Roboto",color:"#94a3b8"}}>{PB_DOC_META[docKey] ? PB_DOC_META[docKey].footer : "Extracted from the agency EHR on 10/18/2023."}</div>
    </div>
  );
}
function PBHandwrittenSheet({ docKey, scale, paged, highlight }) {
  const hlm = highlight || {};
  // page 1 renders the whole static sheet, so only fields that live on page 1 are marked there
  const hl0 = hlm;
  const hlSig = Object.keys(hlm).sort().join("|");
  React.useEffect(()=>{
    if (!hlSig) return;
    const t = setTimeout(()=>{ const w = wrap.current; const el = w && w.querySelector("[data-pb-anno]"); if (!el) return;
      let sc = w.parentElement; while (sc && sc !== document.body) { const st = getComputedStyle(sc); if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight+2) break; sc = sc.parentElement; }
      if (sc && sc !== document.body) sc.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 80), behavior:"smooth" }); }, 150);
    return ()=>clearTimeout(t);
  }, [hlSig]);
  const pages = paged ? pbPagesFor(docKey) : null;
  const PAGE_H = 794*1.4142 - 64;
  const wrap = React.useRef(null);
  const [flash, setFlash] = useF(-1);
  React.useEffect(()=>{
    if (!paged) return;
    const h = (e)=>{ const d=e.detail||{}; if (d.doc!==docKey || !d.page) return;
      const w = wrap.current; if (!w) return;
      const idx = Math.min(pages.length-1, Math.max(0, d.page-1));
      const el = w.querySelector('[data-page="'+idx+'"]');
      let sc = w.parentElement;
      while (sc && sc !== document.body) { const s=getComputedStyle(sc); if (/(auto|scroll)/.test(s.overflowY) && sc.scrollHeight > sc.clientHeight+2) break; sc = sc.parentElement; }
      if (el && sc && sc !== document.body) sc.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8), behavior:"smooth" });
      setFlash(idx); setTimeout(()=>setFlash(-1), 1400); };
    window.addEventListener("pb-source-jump", h); return ()=>window.removeEventListener("pb-source-jump", h);
  }, [docKey, paged]);
  const fl = (i)=>flash===i ? { outline:"3px solid rgba(22,119,255,.55)", outlineOffset:6, transition:"outline-color .3s" } : {};
  return (
    <div ref={wrap} style={{width:(100/scale)+"%",transform:"scale("+scale+")",transformOrigin:"top left",padding:"30px 34px 34px",boxSizing:"border-box"}}>
      <div data-page={0} style={paged?{minHeight:PAGE_H,boxSizing:"border-box",paddingBottom:18,marginBottom:18,borderBottom:"2px dashed #c8cfd8",...fl(0)}:null}>
        <PBPageCtx.Provider value={paged?1:null}>
        {docKey === "elig" ? <PBEligSheet highlight={hl0} />
          : docKey === "ehr" ? <PBEhrSheet highlight={hl0} />
          : docKey === "cti" ? <PBCtiSheet highlight={hl0} />
          : <PBGenericSheet docKey={docKey} highlight={hl0} />}
        </PBPageCtx.Provider>
      </div>
      {paged && pages.slice(1).map((lines,i)=>(
        <div key={i} data-page={i+1} style={{minHeight:PAGE_H,boxSizing:"border-box",paddingBottom:i<pages.length-2?18:0,marginBottom:i<pages.length-2?18:0,borderBottom:i<pages.length-2?"2px dashed #c8cfd8":"none",...fl(i+1)}}>
          <PBPageCtx.Provider value={i+2}>
          {lines.map((ln,li)=>{
            if (ln.type === "title") return <div key={li} style={{font:"700 20px/27px Roboto",color:"#111",textTransform:"uppercase",borderBottom:"2px solid #1a1a1a",paddingBottom:10}}>{ln.t}</div>;
            if (ln.type === "meta") return <div key={li} style={{font:"400 13px/18px Roboto",color:"#94a3b8",marginTop:4,marginBottom:6}}>{ln.t}</div>;
            if (ln.type === "section") return <PBDocHeading key={li}>{ln.t}</PBDocHeading>;
            if (ln.field) return <PBDocField key={li} doc={ln.field[0]} k={ln.field[1]} highlight={hlm} />;
            return <div key={li} style={{font:"400 15px/21px Roboto",color:"#334155",padding:"4px 0"}}>{ln.t}</div>;
          })}
          </PBPageCtx.Provider>
        </div>
      ))}
    </div>
  );
}
// Renders the sheet at a fixed A4 layout width (794px) and scales it to the
// frame, so zooming magnifies the same page instead of reflowing the text.
let PB_FOCUS_Q = null;
let PB_FOCUS_ANNO = null;
let PB_SET_ANNO = null;
function pbHlStyle(n, key){
  if (!n) return { background:"transparent", outline:"none" };
  return (key && key === PB_FOCUS_ANNO) ? { background:"#FFD33D", outline:"2.5px solid #C77C00", boxShadow:"0 0 0 3px rgba(255,211,61,.35)" } : { background:"#FFF6D6", outline:"none" };
}
function pbFilterQ(map, q){
  if (typeof q !== "number") return map;
  const re = new RegExp("^"+(q+1)+"[a-z]$"), out = {};
  Object.keys(map||{}).forEach(k=>{ const tags = String(map[k]).split(", ").filter(t=>re.test(t)); if (tags.length) out[k] = tags.join(", "); });
  return out;
}
const PBFitCtx = React.createContext({ mode:"page", panes:1 });
const PBSearchCtx = React.createContext("");
function pbMark(text, q){
  const t = String(text||""); const n = String(q||"").trim(); if (!n) return t;
  const lo = t.toLowerCase(), nl = n.toLowerCase(); const out = []; let i = 0, j;
  while ((j = lo.indexOf(nl, i)) >= 0) { if (j>i) out.push(t.slice(i,j)); out.push(<mark key={j} data-pb-hit="" style={{background:"#FFE58F",color:"inherit",borderRadius:2,padding:"0 1px"}}>{t.slice(j,j+n.length)}</mark>); i = j + n.length; }
  if (i < t.length) out.push(t.slice(i));
  return out;
}
function PBFitBox({ zoom, maxHeight, style, scrollable, fitMode, children }) {
  const outer = React.useRef(null);
  const inner = React.useRef(null);
  const BASE = 794;
  const fitCtx = React.useContext(PBFitCtx);
  const winMode = (fitMode || (fitCtx && fitCtx.mode)) === "window";
  const [avail, setAvail] = useF(0);
  React.useEffect(()=>{
    if (!winMode) return;
    const m = ()=>{ const el = outer.current; const pane = el && el.parentElement && el.parentElement.closest(".pb-thin-scroll"); if (!pane) return;
      const n = Math.max(1, fitCtx.panes||1); let w = Math.floor((pane.clientWidth - 28 - 14*(n-1)) / n); if (window.__PB_SHEET && n===1) w = Math.min(w, 820); setAvail(a => Math.abs(a-w) < 1 ? a : w); };
    m(); const t = setTimeout(m, 60); window.addEventListener("resize", m);
    let ro = null; const pane = outer.current && outer.current.parentElement && outer.current.parentElement.closest(".pb-thin-scroll");
    if (typeof ResizeObserver !== "undefined" && pane) { ro = new ResizeObserver(m); ro.observe(pane); }
    return ()=>{ clearTimeout(t); window.removeEventListener("resize", m); if (ro) ro.disconnect(); };
  }, [winMode, fitCtx.panes]);
  const [box, setBox] = useF({ w:0, h:1123 });
  React.useEffect(()=>{
    let raf = 0;
    const measure = ()=>{
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(()=>{
        if (!outer.current) return;
        const w = outer.current.clientWidth;
        const h = inner.current ? Math.max(BASE*1.4142, inner.current.scrollHeight) : BASE*1.4142;
        setBox(b => (Math.abs(b.w-w) < 0.5 && Math.abs(b.h-h) < 1) ? b : { w, h });
      });
    };
    measure();
    const t1 = setTimeout(measure, 80), t2 = setTimeout(measure, 300);
    // outer only — observing the scaled content too can trip the observer's
    // loop guard and silently stop all further callbacks
    let ro = null;
    if (typeof ResizeObserver !== "undefined" && outer.current) { ro = new ResizeObserver(measure); ro.observe(outer.current); }
    const poll = setInterval(measure, 500);
    window.addEventListener("resize", measure);
    return ()=>{ cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2); clearInterval(poll); if (ro) ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const fit = box.w ? box.w / BASE : 1;
  const k = fit * (zoom || 1);
  return (
    <div ref={outer} className="pb-thin-scroll" style={{background:"#fff",boxShadow:"0 3px 10px rgba(0,0,0,.12)",overflow:"auto",aspectRatio:"1 / 1.4142",height:"100%",maxHeight:BASE*1.4142,width:"auto",minWidth:0,maxWidth:"100%",flexShrink:0,margin:"0 auto",...(winMode && window.__PB_SHEET ? { aspectRatio:"auto", width:"100%", maxWidth:(fitCtx && fitCtx.panes===1) ? 820 : "none", maxHeight:"none", height:"auto", margin:"0" } : (winMode && avail ? { aspectRatio:"auto", width:avail, maxWidth:"none", maxHeight:"none" } : null)),...(style||null)}}>
      <div style={{width:BASE*k,height:box.h*k}}>
        <div ref={inner} style={{width:BASE,transform:"scale("+k+")",transformOrigin:"top left"}}>{children}</div>
      </div>    </div>
  );
}
function PBDocSheet({ docKey, label, scale, highlight }) {
  const pages = pbPagesFor(docKey);
  // land on the page the selected rule was actually read from
  const target = React.useMemo(()=>{
    const keys = Object.keys(highlight||{});
    if (!keys.length) return 0;
    for (let p=0;p<pages.length;p++) if (pages[p].some(ln=>ln.field && keys.includes(ln.field[0]+"."+ln.field[1]))) return p;
    return 0;
  }, [docKey, JSON.stringify(Object.keys(highlight||{}))]);
  const [page, setPage] = useF(target);
  const wrap = React.useRef(null);
  // all pages render in one continuous scroll; the target page is scrolled to
  const scrollToPage = (idx)=>{
    const w = wrap.current; if (!w) return;
    const el = w.querySelector('[data-page="'+idx+'"]');
    let sc = w.parentElement;
    while (sc && sc !== document.body) { const s=getComputedStyle(sc); if (/(auto|scroll)/.test(s.overflowY) && sc.scrollHeight > sc.clientHeight+2) break; sc = sc.parentElement; }
    if (el && sc && sc !== document.body) sc.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8), behavior:"smooth" });
  };
  React.useEffect(()=>{ setPage(target); const t=setTimeout(()=>scrollToPage(target), 160); return ()=>clearTimeout(t); }, [target, docKey]);
  const p = Math.min(pages.length-1, Math.max(0, page));
  const navBtn = (dis)=>({display:"inline-flex",alignItems:"center",justifyContent:"center",width:22,height:22,borderRadius:5,border:"1px solid #d8dee6",background:"#fff",color:dis?"#c6ced9":"#475569",font:"500 13px/1 Roboto",cursor:dis?"default":"pointer",padding:0});
  const jump = (idx)=>{ setPage(idx); scrollToPage(idx); };
  React.useEffect(()=>{
    const h = (e)=>{ const d=e.detail||{}; if (d.doc && d.doc!==docKey) return;
      let idx = d.key ? pages.findIndex(pg=>pg.some(ln=>ln.field && ln.field[0]+"."+ln.field[1]===d.key)) : -1;
      if (idx<0 && d.page) idx = d.page-1;
      if (idx>=0) jump(Math.min(pages.length-1, idx)); };
    window.addEventListener("pb-source-jump", h); return ()=>window.removeEventListener("pb-source-jump", h);
  }, [docKey, pages]);
  const PAGE_H = 794*1.4142 - 64; // one A4 page inside the frame's padding
  return (
    <div ref={wrap} style={{width:(100/scale)+"%",transform:"scale("+scale+")",transformOrigin:"top left",padding:"30px 34px 34px",boxSizing:"border-box"}}>
      <div style={{position:"sticky",top:0,zIndex:4,display:"flex",alignItems:"center",justifyContent:"flex-end",gap:6,padding:"2px 0 6px",background:"#fff"}} onClick={(e)=>e.stopPropagation()}>
        <button type="button" disabled={p===0} onClick={()=>jump(p-1)} style={navBtn(p===0)}>‹</button>
        {pages.map((_,i)=>(
          <button key={i} type="button" onClick={()=>jump(i)} title={"Scroll to page "+(i+1)}
            style={{...navBtn(false),width:"auto",padding:"0 8px",background:i===p?"#1677FF":"#fff",color:i===p?"#fff":"#475569",borderColor:i===p?"#1677FF":"#d8dee6",font:"500 11px/1 Roboto"}}>{i+1}</button>
        ))}
        <button type="button" disabled={p===pages.length-1} onClick={()=>jump(p+1)} style={navBtn(p===pages.length-1)}>›</button>
      </div>
      {pages.map((_,i)=>(
        <div key={i} data-page={i} style={{minHeight:PAGE_H,boxSizing:"border-box",paddingBottom:i<pages.length-1?18:0,marginBottom:i<pages.length-1?18:0,borderBottom:i<pages.length-1?"2px dashed #c8cfd8":"none"}}>
          <PBLinedPages pages={pages} highlight={highlight} only={i} />
        </div>
      ))}
    </div>
  );
}
const PB_AUDIT_GROUPS = [
  { key:"TC", label:"TC", rows:[
    { indicator:"Medicare Eligibility Verification completed and Uploaded into EHR", value:"Verification on file \u2014 completed 6 hrs after admission", valueUnmet:"Verification late \u2014 41 hrs after admission, exceeds 24 hr limit", matches:"Unmet", docs:["elig","ehr"] },
    { indicator:"Beneficiary name on the eligibility file matches the EHR", value:"Jane Doe \u2014 match", valueUnmet:"Name mismatch \u2014 Eligibility: Jane Doe | EHR: Jane Do", matches:"Met", docs:["elig","ehr"] },
    { indicator:"Date of birth on the eligibility file matches the EHR", value:"03/07/1941 \u2014 match", valueUnmet:"DOB mismatch \u2014 Eligibility: 03/07/1941 | EHR: 07/03/1941", matches:"Met", docs:["elig","ehr"] },
    { indicator:"Medicare Beneficiary Identifier matches the EHR payer record", value:"1EG4TE5MK72 \u2014 match, 11-character format valid", valueUnmet:"MBI mismatch \u2014 Eligibility: 1EG4TE5MK71 | EHR: 1EG4TE5MK72", matches:"Met", docs:["elig","ehr"] },
    { indicator:"Benefit period sequence and dates match the eligibility file", value:"Benefit Period 1 \u2014 01/01/2023 to 03/31/2023 \u2014 match", valueUnmet:"Benefit period mismatch \u2014 Eligibility: BP1 01/01/2023\u201303/31/2023 | EHR: BP1 01/01/2023\u201303/31/2024", matches:"Unmet", docs:["elig","ehr"] },
    { indicator:"Gender on the eligibility file matches the EHR", value:"F \u2014 match", valueUnmet:"Gender mismatch \u2014 Eligibility: F | EHR: M", matches:"Met", docs:["elig","ehr"] },
    { indicator:"Start Of Care is accurate and supported by the RN admission visit date", value:"10/15/2023 \u2014 matches RN admission visit", valueUnmet:"Date mismatch \u2014 EHR SOC: 10/14/2023 | RN admission visit date: 10/15/2023", matches:"Met", docs:["visit"] },
    { indicator:"Hospice Medical Director is identified on the record", value:"Robert Brown, MD \u2014 NPI 1234567890", valueUnmet:"No Medical Director assigned on the record", matches:"Unmet", docs:["roster"] },
    { indicator:"Patient has an open election form", value:"Open election form on file", valueUnmet:"No open election form — on service with Other Agency", matches:"Unmet", docs:["ehr"] },
    { indicator:"More than one valid ICD-10 diagnosis is coded", value:"3 qualifying codes \u2014 meets minimum of 2", valueUnmet:"Only 1 qualifying code \u2014 minimum of 2 not met (F03.90 excluded from count)", matches:"Met", docs:["ehr"] },
  ]},
  { key:"DCS", label:"DCS", rows:[
    { indicator:"CTI Narrative supports terminal prognosis with measurable decline", value:"Supports prognosis \u2014 decline evidenced in functional status, nutrition and disease progression", valueUnmet:"Indeterminate \u2014 functional status addressed; no objective measures or prognosis rationale", matches:"Met", docs:["cti"] },
  ]},
];
// A fully-compliant patient has every indicator Met; otherwise the base set applies.
function pbGroupsFor(row) {
  if (!row || row.met === false) return PB_AUDIT_GROUPS;
  return PB_AUDIT_GROUPS.map(g => ({ ...g, rows: g.rows.map(r => ({ ...r, matches:"Met" })) }));
}

// Which team the signed-in user belongs to — their accordion opens by default.
const PB_USER_TEAM = "TC";

// Same indicators, regrouped by the source document they were read from. A
// criterion backed by two documents appears under each — so an auditor working
// one document sees every criterion it has to satisfy, whatever the role.
function pbGroupByDocument(groups) {
  const buckets = new Map();
  groups.forEach(g => g.rows.forEach(r => {
    (r.docs && r.docs.length ? r.docs : ["unlinked"]).forEach(dk => {
      if (!buckets.has(dk)) buckets.set(dk, []);
      buckets.get(dk).push({ ...r, team: g.key });
    });
  }));
  return [...buckets.entries()].map(([dk, rows]) => ({
    key: dk,
    label: (PB_DOCS[dk] && PB_DOCS[dk].label) || "Not linked to a document",
    rows,
  }));
}

const PB_ROW_GRID = "14px 42px minmax(0,1.15fr) minmax(0,0.8fr) 50px 92px";
const PB_ROW_GRID_COMPACT = "14px minmax(0,1.05fr) minmax(0,0.7fr) 44px 88px";

// Functional-section grouping — provisional buckets until the section list is
// supplied; a rule that matches nothing lands in "Other Requirements".
const PB_SECTIONS = [
  { key:"Eligibility & Coverage", match:/eligib|medicare|coverage|payer|insur/i },
  { key:"Physician Orders & Certification", match:/order|certif|physician|signature|sign/i },
  { key:"Face-to-Face Encounter", match:/face.to.face|f2f|encounter/i },
  { key:"Clinical Documentation", match:/diagnos|icd|assessment|oasis|plan of care|visit|clinical/i },
  { key:"Billing & Claim Readiness", match:/bill|claim|charge|revenue|code/i },
];
function pbGroupByFunction(groups) {
  const buckets = new Map();
  PB_SECTIONS.forEach(s=>buckets.set(s.key, []));
  buckets.set("Other Requirements", []);
  groups.forEach(g => g.rows.forEach(r => {
    const hit = PB_SECTIONS.find(s => s.match.test(r.indicator || ""));
    buckets.get(hit ? hit.key : "Other Requirements").push({ ...r, team: g.key });
  }));
  return [...buckets.entries()].filter(([,rows])=>rows.length).map(([key,rows])=>({ key, label:key, rows }));
}
function PBMatchPill({ value, source }) {
  const met = value === "Met";
  const src = !met ? pbIcon("icons/pb-unmet-ai.svg") : source==="user" ? pbIcon("icons/pb-met-user.svg") : pbIcon("icons/pb-met-ai.svg");
  const title = value + (source==="user" ? " \u00b7 auditor reviewed" : " \u00b7 AI detected");
  return <img src={src} alt={value} title={title} style={{height:24,width:"auto",display:"block",objectFit:"contain"}} />;
}

// Short forms used by the selected-row strip — the long text stays in the log.
const PB_BRIEF = {};

// Merged row that opens under the selected indicator: the rule, what each
// source document actually said, and how the comparison came out.
function PBEvidenceStrip({ row, compact, onResolve, resolvedInfo, onEdit }) {
  const ev = pbEvidenceFor(row);
  if (!ev) return null;
  const brief = PB_BRIEF[row.indicator] || {};
  const met = ev.met;
  const accent = met ? "#2E9E4A" : "#C0392B";
  const G = "22px minmax(0,1.05fr) minmax(0,1fr) minmax(0,1fr)";
  const th = { font:"500 10px/14px Roboto", color:"#8a95a3", textTransform:"uppercase", letterSpacing:".04em" };
  const td = { font:"400 12px/17px Roboto", color:"#333", minWidth:0, overflow:"hidden", textOverflow:"ellipsis" };
  return (
    <div style={{position:"relative",zIndex:3,borderBottom:"0.5px solid rgba(28,45,66,.17)",background:"#fff",boxShadow:"0 10px 22px rgba(15,23,42,.054)",padding:"11px 12px 12px"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:9,borderTop:"1px solid #d8dee7",marginTop:-2,paddingTop:10}}>
        <div style={{font:"500 12px/17px Roboto",color:"#475569",minWidth:0,flex:"1 1 auto"}}>How this result was calculated</div>
      </div>
      <PBViewTable onEdit={onEdit} hint={brief.howToResolve} items={pbSubCriteriaFor(row).map(q=>({ ...q, sources: q.logic ? null : pbRefsForSub(q, (ev.sources||[]).map((f,k)=>({ f, k })), x=>x.k).map(x=>x.f) }))} />
    </div>
  );
}
// Read-only calculation table: one row per annotated sub-field, grouped by
// question. Reference is shortened; hovering shows the full annotated line.
function pbShortValue(line){ const parts = String(line||"").split(" - "); return parts.length > 1 ? parts.slice(1).join(" · ") : line; }
// Parameter = the field being checked, never "A vs B". Strip source prefixes and dedupe.
const PB_DOC_KEY_BY_LABEL = { "Medicare Eligibility Verification":"elig", "EHR — Patient Record":"ehr", "EHR — Election of Benefits":"ehr", "RN Admission Visit Note":"visit", "Care Team Roster":"roster", "Care Team & Provider Roster":"roster", "CTI Narrative":"cti", "Certification of Terminal Illness":"cti" };
// Line within the page the value was read from: exact for field-keyed refs, stable otherwise.
function pbLineNo(tg){
  if (tg.docKey && tg.key) { const pages = pbPagesFor(tg.docKey); for (let p=0;p<pages.length;p++){ const i = pages[p].findIndex(ln=>ln.field && ln.field[1]===tg.key); if (i>=0) return i+1; } }
  let h = 0; const str = String(tg.label||"")+"|"+String(tg.doc||""); for (let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i))>>>0;
  return 6 + (h % 22);
}
function pbOpenSource(doc, page, key){ if(!doc) return; window.dispatchEvent(new CustomEvent("pb-doc-open",{ detail:{ doc, page, key } })); }
function pbParamName(labels){
  const strip = l=>String(l||"").replace(/^(Eligibility|EHR Payer|EHR|Payer|RN|CTI|Roster)\s+/i,"").replace(/\bDOB\b/,"Date of Birth").trim();
  const u = [...new Set(labels.map(strip).filter(Boolean))];
  return u[0] || "—";
}
function pbViewParams(q){
  const docName = (d)=>(PB_DOCS[d]&&PB_DOCS[d].label)||d;
  if (q.list) {
    const docs = q.list.docs, n = Math.max(...docs.map(d=>d.values.length));
    return [{ name:q.list.name, general:true, items:Array.from({length:n},(_,k)=>docs.map(d=>({ value:d.values[k]||"—", doc:d.src, docKey:PB_DOC_KEY_BY_LABEL[d.src], page:d.page, line:d.label+" - "+(d.values[k]||"Not found") }))) }];
  }
  const tags = q.logic
    ? (q.slotTexts||[]).map((t,k)=>({ label:(q.slotLabels&&q.slotLabels[k])||("Field "+(k+1)), value:pbShortValue(t), doc:((q.slotSrc&&q.slotSrc[k])||{}).src, docKey:PB_DOC_KEY_BY_LABEL[((q.slotSrc&&q.slotSrc[k])||{}).src], page:((q.slotSrc&&q.slotSrc[k])||{}).page, line:t }))
    : (q.sources||[]).map(f=>({ label:f.label, value:f.value, doc:docName(f.doc), docKey:f.doc, key:f.key, page:1, line:f.label+" - "+f.value }));
  if (!tags.length) return [];
  return [{ name:q.param||pbParamName(tags.map(t=>t.label)), general:false, items:[tags] }];
}
function PBTagPopup({ tag, rect, onClose }) {
  const ref = React.useRef(null);
  React.useEffect(()=>{
    const down=(e)=>{ if(ref.current && !ref.current.contains(e.target) && !(e.target.closest && e.target.closest("[data-pb-tag]"))) onClose(); };
    const sc=(e)=>{ if(ref.current && ref.current.contains(e.target)) return; onClose(); };
    document.addEventListener("mousedown",down); window.addEventListener("scroll",sc,true);
    return ()=>{ document.removeEventListener("mousedown",down); window.removeEventListener("scroll",sc,true); };
  }, []);
  const W = 300, left = Math.max(12, Math.min(window.innerWidth-W-12, rect.left));
  const below = rect.bottom + 180 < window.innerHeight;
  return ReactDOM.createPortal(
    <div ref={ref} onClick={(e)=>e.stopPropagation()} style={{position:"fixed",left,top:below?rect.bottom+6:rect.top-6,transform:below?"none":"translateY(-100%)",width:W,background:"#fff",border:"1px solid #dfe4ea",borderRadius:6,boxShadow:"0 12px 28px rgba(15,23,42,.18)",padding:"10px 12px",zIndex:2147483000,display:"flex",flexDirection:"column",gap:6,textAlign:"left"}}>
      <div style={{display:"flex",flexDirection:"column",gap:1}}>
        <span style={{font:"500 12px/17px Roboto",color:"#1f2937"}}>{tag.doc || "—"}</span>
        {tag.page && <span style={{font:"400 11px/15px Roboto",color:"#64748b"}}>Page {tag.page}</span>}
      </div>
      <div style={{font:"400 12px/17px Roboto",color:"#333",background:"#F5F7FA",border:"1px solid #eceff3",borderRadius:4,padding:"6px 8px",overflowWrap:"anywhere"}}>{tag.line}</div>
    </div>, document.body);
}
function PBViewTable({ items, onEdit, hint }) {
  const G = "minmax(180px,1.1fr) minmax(130px,0.8fr) 340px 84px";
  const GAP = 16;
  const th = { font:"500 10px/14px Roboto", color:"#8a95a3", textTransform:"uppercase", letterSpacing:".04em", textAlign:"left" };
  const isLogic = items.some(x=>x.logic);
  const allMet = isLogic ? !!(items[0]&&items[0].ruleMet) : items.every(x=>x.met);
  const [pop, setPop] = useF(null);
  const cell = { font:"400 12px/17px Roboto", color:"#333", minWidth:0, overflowWrap:"anywhere", textAlign:"left" };
  const norm = (v)=>String(v||"").trim().toLowerCase();
  const [openQ, setOpenQ] = useF(()=>{ const o={}; items.forEach((q,i)=>{ if (!q.na && !q.met) o[i]=true; }); return o; });
  const thc = { ...th, padding:"6px 10px", borderRight:"1px solid #dfe4ea" };
  return (
    <div style={{background:"#fff",border:"1px solid #dfe4ea",borderRadius:5,overflow:"hidden"}}>
      {items.map((q,qi)=>{
        const params = pbViewParams(q);
        const answer = q.logic ? (q.na ? "N/A" : (q.answer||"—")) : (q.met ? "Met" : "Unmet");
        const pass = !q.na && !!q.met;
        const tag = q.na ? { bg:"#f1f5f9", bd:"#e2e8f0", c:"#64748b" } : pass ? { bg:"#EFFCEF", bd:"#9ecfa6", c:"#2E7D32" } : { bg:"#FFEDEC", bd:"#f6c9c4", c:"#C0392B" };
        const rows = q.na ? [] : params.flatMap((pr,pi)=>pr.items.map((tags,ii)=>({ name: ii===0 ? pr.name : "", key:pi+"-"+ii, tags })));
        const docs = []; rows.forEach(r=>r.tags.forEach(tg=>{ const d = tg.doc || "Source"; if (!docs.includes(d)) docs.push(d); }));
        const TG = "30% 30% minmax(0,1fr)";
        const open = !!openQ[qi];
        let t = 0;
        return (
          <div key={qi} style={{borderTop:qi?"1px solid #dfe4ea":"none"}}>
            <div onClick={()=>setOpenQ(o=>({ ...o, [qi]:!o[qi] }))} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:"#FAFBFD",cursor:"pointer"}}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{flexShrink:0,transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M9 6l6 6-6 6" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span style={{minWidth:0,font:"500 12px/17px Roboto",color:q.na?"#94a3b8":"#1f2937"}}>{q.label}</span>
              <span style={{display:"inline-flex",alignItems:"center",gap:6}} onClick={(e)=>e.stopPropagation()}>
                {!q.na && !pass && <PBResolveHint boxed text={hint || "Open Edit, review the source document, and update or annotate the correct value — then use Resolve Findings once it's fixed."} />}
                {onEdit && <button type="button" title={"Edit this "+(q.logic?"question":"field")} onClick={(e)=>{ e.stopPropagation(); onEdit(qi); }} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:24,height:24,background:"#fff",border:"1px solid #dfe4ea",borderRadius:5,padding:0,color:"#64748b",cursor:"pointer",lineHeight:0}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M4 20h4l10.5-10.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/></svg>
                </button>}
              </span>
              <span style={{marginLeft:"auto",flexShrink:0}} onClick={(e)=>e.stopPropagation()}>
                <PBWhyTip text={q.na ? null : pass ? null : (q.logic ? "Declared unmet because the decision is \u201c"+answer+"\u201d"+((q.pass&&q.pass.length) ? ", but this question needs \u201c"+q.pass.join("\u201d or \u201c")+"\u201d to pass." : ".") : "Declared unmet because the value found doesn\u2019t satisfy this sub-criterion.")}><span style={{display:"inline-flex",alignItems:"center",gap:4,background:tag.bg,border:"1px solid "+tag.bd,color:tag.c,borderRadius:20,padding:"1px 9px",font:"500 11px/16px Roboto",whiteSpace:"nowrap",cursor:(!q.na&&!pass)?"help":"default"}}>{answer}</span></PBWhyTip>
              </span>
            </div>
            {open && (
              <div style={{padding:"4px 12px 12px 34px",background:"#FAFBFD"}}>
                {rows.length === 0 ? (
                  <div style={{...cell,color:"#94a3b8",fontStyle:q.na?"italic":"normal",padding:"4px 0"}}>{q.na ? (q.naNote || "Not required") : "No reference annotated"}</div>
                ) : (
                  <div style={{border:"1px solid #dfe4ea",borderRadius:4,overflow:"hidden",background:"#fff"}}>
                    <div style={{display:"grid",gridTemplateColumns:TG,background:"#F5F7FA",borderBottom:"1px solid #dfe4ea"}}>
                      <div style={{...thc}}>Parameter</div>
                      <div style={{...thc}}>Document Name</div>
                      <div style={{...thc,borderRight:"none"}}>Value Found</div>
                    </div>
                    {(()=>{ const flat = rows.flatMap(r=>r.tags.map((tg,k)=>({ name: k===0 ? r.name : "", tg, key:r.key+"-"+k })));
                      const groups = []; flat.forEach((x,i)=>{ if (!groups.length || (x.name && x.name!==groups[groups.length-1].name)) groups.push({ name:x.name, key:x.key, items:[] }); groups[groups.length-1].items.push(x); });
                      return groups; })().map((g,gi)=>{
                      const clamp = {display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden",overflowWrap:"anywhere"};
                      return (
                        <div key={g.key} style={{display:"grid",gridTemplateColumns:TG,borderTop:gi?"1px solid #e5e9ef":"none"}}>
                          <div title={g.name || undefined} style={{...cell,color:"#64748b",padding:"7px 10px",borderRight:"1px solid #eceff3",gridColumn:1,gridRow:"1 / span "+g.items.length}}><span style={clamp}>{g.name}</span></div>
                          {g.items.map((x,k)=>{
                            const id = (qi+1)+String.fromCharCode(97+(t++)); const on = pop && pop.tag.id===id;
                            const bt = k ? "1px solid #f1f4f7" : "none";
                            return (
                              <React.Fragment key={x.key}>
                                <div style={{...cell,color:"#475569",padding:"7px 10px",borderRight:"1px solid #eceff3",borderTop:bt,display:"flex",flexDirection:"column",gap:2,gridColumn:2,gridRow:k+1}}>
                                  <span title={x.tg.doc || undefined} style={clamp}>{x.tg.doc || "—"}</span>
                                  {x.tg.page && <span role="link" tabIndex={0} title="Show in document preview" onClick={(e)=>{ e.stopPropagation(); pbOpenSource(x.tg.docKey||PB_DOC_KEY_BY_LABEL[x.tg.doc], x.tg.page, x.tg.key); }} style={{alignSelf:"flex-start",font:"400 11px/15px Roboto",color:"#1677FF",textDecoration:"underline",textUnderlineOffset:2,cursor:"pointer",whiteSpace:"nowrap"}}>Page {x.tg.page}</span>}
                                </div>
                                <div style={{padding:"4px 6px",minWidth:0,borderTop:bt,gridColumn:3,gridRow:k+1}}>
                                  <div style={{padding:"2px 4px",font:"500 12px/17px Roboto",color:"#0f172a",overflowWrap:"anywhere",textWrap:"pretty"}}>{x.tg.value}</div>
                                </div>
                              </React.Fragment>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      {pop && <PBTagPopup key={pop.tag.id} tag={pop.tag} rect={pop.rect} onClose={()=>setPop(null)} />}
    </div>
  );
}
function PBWhyTip({ text, children, heading }) {
  const [pos, setPos] = useF(null);
  if (!text) return children;
  return (
    <span onMouseEnter={(e)=>{ const b=e.currentTarget.getBoundingClientRect(); setPos({ top:b.top-8, left:b.left+b.width/2 }); }} onMouseLeave={()=>setPos(null)} style={{display:"inline-flex"}}>
      {children}
      {pos && ReactDOM.createPortal(
        <span style={{position:"fixed",top:pos.top,left:pos.left,transform:"translate(-50%,-100%)",background:"#1f2937",color:"#fff",borderRadius:6,padding:"8px 11px",font:"400 11.5px/16px Roboto",width:230,boxShadow:"0 10px 24px rgba(15,23,42,.25)",zIndex:2147483000,pointerEvents:"none"}}>
          <span style={{display:"block",fontWeight:600,marginBottom:3}}>{heading || "Why unmet"}</span>
          {text}
        </span>, document.body)}
    </span>
  );
}
function PBResolveHint({ text, boxed }) {
  const [open, setOpen] = useF(false);
  const ref = React.useRef(null);
  const [pos, setPos] = useF({ top:0, left:0 });
  const show = ()=>{
    const el = ref.current;
    if (el) { const b = el.getBoundingClientRect(); setPos({ top:b.top - 10, left:b.left + b.width/2 }); }
    setOpen(true);
  };
  return (
    <span ref={ref} style={{position:"relative",flexShrink:0,display:"inline-flex"}}>
      <span onClick={(e)=>{ e.stopPropagation(); open ? setOpen(false) : show(); }} onMouseEnter={show} onMouseLeave={()=>setOpen(false)} style={boxed ? {cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center",width:24,height:24,background:"#fff",border:"1px solid #dfe4ea",borderRadius:5,lineHeight:0,boxSizing:"border-box"} : {cursor:"pointer",display:"inline-flex"}} title="How to resolve">
        <svg width={boxed?13:15} height={boxed?13:15} viewBox="0 0 24 24" fill="none"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.2 11.1c.5.3.7.9.7 1.5V16h5v-.4c0-.6.3-1.2.7-1.5A6 6 0 0 0 12 3z" stroke="#E2A700" strokeWidth="1.7" strokeLinejoin="round"/></svg>
      </span>
      {open && ReactDOM.createPortal(
        <span style={{position:"fixed",top:pos.top,left:pos.left,transform:"translate(-50%,-100%)",background:"#1f2937",color:"#fff",borderRadius:6,padding:"9px 12px",font:"400 11.5px/16px Roboto",whiteSpace:"normal",width:240,boxShadow:"0 10px 24px rgba(15,23,42,.25)",zIndex:2147483000,pointerEvents:"none"}}>
          <span style={{display:"block",fontWeight:600,marginBottom:3}}>Dev notes</span>
          Custom "How to resolve" text will be given by the product team.
        </span>, document.body)}
    </span>
  );
}
function PBResolvedTag({ info }) {
  const [hover, setHover] = useF(false);
  if (!info) return null;
  return (
    <span onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} style={{position:"relative",display:"inline-flex",alignItems:"center",gap:4,flexShrink:0,background:"#EFFCEF",border:"1px solid #c7e8c9",color:"#2E9E4A",borderRadius:20,padding:"1px 7px 1px 5px",font:"600 10px/14px Roboto",whiteSpace:"nowrap"}}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}><path d="M6 21H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h2v10z" fill="#2E9E4A"/><path d="M8 11l3.6-7.2A1.6 1.6 0 0 1 14.6 5l-.7 4.2h4.6A2 2 0 0 1 20.4 12l-1.5 7.4A2 2 0 0 1 17 21H8V11z" fill="#2E9E4A"/></svg>
      Findings Resolved
      {hover && (
        <span style={{position:"absolute",bottom:"calc(100% + 7px)",left:0,background:"#1f2937",color:"#fff",borderRadius:5,padding:"7px 10px",font:"400 11px/16px Roboto",whiteSpace:"nowrap",boxShadow:"0 6px 18px rgba(15,23,42,.24)",zIndex:40}}>
          Findings resolved by {info.by} · {info.at}
          {info.note && <span style={{display:"block",color:"#cbd5e1",maxWidth:280,whiteSpace:"normal"}}>{info.note}</span>}
        </span>
      )}
    </span>
  );
}
function pbRoleColor(k){ return k==="TC" ? "#1677FF" : k==="DSC" || k==="DCS" ? "#0EA5A5" : k==="Billing" ? "#B8860B" : "#64748b"; }
// Flat, ordered list of every indicator row across groups — drives the
// prev/next criteria arrows in the document preview's full-screen mode.
function pbFlattenIndicators(groups) {
  return (groups||[]).flatMap(g => g.rows.map(r => ({ ...r, team: r.team || g.key })));
}
function PBAuditGroup({ group, rowFilter, reviewed, onToggleReviewed, onRequestReview, onEdit, editRow, compact, selected, onSelect, defaultOpen, resolved, onRequestResolve, confirmedRefs, onRemoveRef, flagged, onToggleFlag, hideHeader }) {
  const [open, setOpen] = useF(defaultOpen !== undefined ? defaultOpen : group.key === PB_USER_TEAM);
  const rowPasses = (r)=>{
    if (rowFilter==="unmet") return r.matches==="Unmet";
    if (rowFilter==="resolved") return !!(resolved && resolved[r.indicator]);
    if (rowFilter==="unresolved") return r.matches==="Unmet" && !(resolved && resolved[r.indicator]);
    return true;
  };
  const rows = rowFilter && rowFilter!=="all" ? group.rows.filter(rowPasses) : group.rows;
  const unmet = group.rows.filter(r=>r.matches==="Unmet").length;
  if (rowFilter && rowFilter!=="all" && rows.length===0) return null;
  const teamColor = pbRoleColor(group.key);
  return (
    <div>
      {!hideHeader && <div onClick={()=>{ if(!editRow) setOpen(v=>!v); }} style={{opacity:editRow?0.18:1,pointerEvents:editRow?"none":"auto",display:"flex",alignItems:"center",gap:10,height:52,background:"#F5F7FA",borderTop:"1px solid #d9dee5",borderBottom:"1px solid #d9dee5",padding:"0 14px",cursor:"pointer",userSelect:"none"}}>
        <span style={{fontSize:11,color:"#666673",display:"inline-block",transform:open?"none":"rotate(-90deg)",transition:"transform .15s"}}>▼</span>
        <span style={{font:"600 14px/18px Inter, Roboto",color:"#333340"}}>{group.label}</span>
        <span style={{background:"#fff",border:"1px solid #d9dee5",borderRadius:20,padding:"3px 10px",font:"500 11px/15px Roboto",color:"#475569"}}>{group.rows.length - unmet} met</span>
        {unmet > 0 && <span style={{background:"#FFEDEC",border:"1px solid #f6c9c4",borderRadius:20,padding:"3px 10px",font:"500 11px/15px Roboto",color:"#D6392C"}}>{unmet} unmet</span>}
      </div>}
      {open && rows.map((r,i)=>{
        const isSel = selected && selected.indicator === r.indicator;
        const isEditing = false; // the edit panel floats over the list, so the row itself just dims
        const dimmed = !!editRow;
        return (
          <React.Fragment key={i}>
          <div onClick={()=>{ if(!dimmed) onSelect(isSel ? null : r); }} style={{display:"grid",gridTemplateColumns:compact?PB_ROW_GRID_COMPACT:PB_ROW_GRID,alignItems:"center",gap:compact?12:10,padding:compact?"14px 10px":"14px 10px",borderTop:(isSel&&!dimmed)?"0.5px solid rgba(28,45,66,.17)":"none",borderBottom:(isSel&&!dimmed)?"none":"1px solid #eef1f5",cursor:dimmed?"not-allowed":"pointer",background:isEditing?"#F5F9FF":(isSel&&!dimmed?"#fff":"#F2F4F7"),boxShadow:isEditing?"0 -10px 24px rgba(15,23,42,.10), 0 2px 6px rgba(15,23,42,.05)":(isSel&&!dimmed?(isSel&&!dimmed&&!isEditing ? "0 -8px 18px rgba(15,23,42,.054)" : "0 -8px 18px rgba(15,23,42,.054), 0 10px 22px rgba(15,23,42,.054)"):"none"),borderRadius:isEditing?"10px 10px 0 0":0,margin:isEditing?(compact?"8px 8px 0":"10px 14px 0"):0,border:isEditing?"1px solid #e6ebf1":"none",borderBottom:isEditing?"none":undefined,position:(isEditing||(isSel&&!dimmed))?"relative":"static",zIndex:isEditing?6:(isSel&&!dimmed?4:"auto"),transition:"opacity .16s ease, background .16s ease, margin .16s ease",opacity:dimmed?0.18:1,pointerEvents:dimmed?"none":"auto",userSelect:dimmed?"none":"auto"}}>
            <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",lineHeight:0,color:"#64748b"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{transform:isSel&&!dimmed?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
            {!compact && <div style={{font:"500 12px/16px Roboto",color:"#333"}}>{r.team || group.key}</div>}
            <div style={{font:(isSel&&!dimmed?"500":"400")+" 13px/18px Roboto",color:isSel&&!dimmed?"#1A2330":"#333",minWidth:0}}>
              <div style={{overflowWrap:"anywhere",textWrap:"pretty"}}>{r.indicator}</div>
            </div>
            <div style={{font:(isSel&&!dimmed?"500":"400")+" 13px/18px Roboto",color:isSel&&!dimmed?"#1A2330":"#333",minWidth:0,overflowWrap:"anywhere",textWrap:"pretty"}}>{pbFoundValue(r)}</div>
            <div style={{display:"flex",justifyContent:"center"}}><PBMatchPill value={r.matches} source={r.reviewSource} /></div>
            <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:8}} onClick={(e)=>e.stopPropagation()}>
              {(r.matches==="Unmet" || (resolved||{})[r.indicator]) ? (()=>{ const info=(resolved||{})[r.indicator];
                const um = group.rows.filter(x=>x.matches==="Unmet");
                const techOnly = !info && r.matches==="Unmet" && um.length>1 && um[um.length-1]===r;
                if (techOnly) return (
                  <PBWhyTip heading="Can't be resolved here" text="This finding can't be resolved by a user. It needs technical intervention — please raise it with the support team.">
                    <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:7,cursor:"not-allowed",border:"1px solid #e5e9ef",background:"#f3f5f8",lineHeight:0,opacity:.55}}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{display:"block"}}><path d="M7 3h7l4 4v6.5" stroke="#a8b3c2" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 3v4h4" stroke="#a8b3c2" strokeWidth="1.7" strokeLinejoin="round"/><path d="M11 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2" stroke="#a8b3c2" strokeWidth="1.7" strokeLinecap="round"/><path d="M8.5 10h5M8.5 13.5h3" stroke="#a8b3c2" strokeWidth="1.6" strokeLinecap="round"/><path d="M14 18.2l2.1 2.1 4.2-4.3" stroke="#a8b3c2" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </PBWhyTip>
                );
                return (
                  <span title={info?("Findings resolved by "+info.by+" · "+info.at):"Resolve findings"}
                    onClick={(e)=>{ if (info) return; const rect=e.currentTarget.getBoundingClientRect(); onRequestResolve && onRequestResolve(r, { x:rect.left+rect.width/2, y:rect.top }); }}
                    style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:7,cursor:info?"default":"pointer",border:"1px solid "+(info?"#9ecfa6":"#dfe4ea"),background:info?"#EFFCEF":"#fff",lineHeight:0}}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{display:"block"}}><path d="M7 3h7l4 4v6.5" stroke={info?"#2E9E4A":"#8a96a6"} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 3v4h4" stroke={info?"#2E9E4A":"#8a96a6"} strokeWidth="1.7" strokeLinejoin="round"/><path d="M11 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2" stroke={info?"#2E9E4A":"#8a96a6"} strokeWidth="1.7" strokeLinecap="round"/><path d="M8.5 10h5M8.5 13.5h3" stroke={info?"#2E9E4A":"#8a96a6"} strokeWidth="1.6" strokeLinecap="round"/><path d="M14 18.2l2.1 2.1 4.2-4.3" stroke={info?"#2E9E4A":"#8a96a6"} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                );
              })() : <span style={{width:32,height:32}} />}
              <span title={reviewed[r.indicator]?"Findings Verified — click to clear":"Verify Findings"} onClick={()=>onToggleReviewed(r.indicator)}
                style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:7,cursor:"pointer",border:"1px solid "+(reviewed[r.indicator]?"#9ecfa6":"#dfe4ea"),background:reviewed[r.indicator]?"#EFFCEF":"#fff",lineHeight:0}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{display:"block"}}><circle cx="10.5" cy="10.5" r="6.5" stroke={reviewed[r.indicator]?"#2E9E4A":"#8a96a6"} strokeWidth="1.7"/><path d="M15.5 15.5L20 20" stroke={reviewed[r.indicator]?"#2E9E4A":"#8a96a6"} strokeWidth="1.9" strokeLinecap="round"/><path d="M7.8 10.6l1.9 1.9 3.3-3.4" stroke={reviewed[r.indicator]?"#2E9E4A":"#8a96a6"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </div>
          </div>
          {isSel && !dimmed && !isEditing && <PBEvidenceStrip row={r} compact={compact} resolvedInfo={(resolved||{})[r.indicator]} onEdit={(qi)=>onEdit(typeof qi==="number" ? { ...r, _focusQ: qi } : r)} onResolve={(e)=>{ const rect=e.currentTarget.getBoundingClientRect(); onRequestResolve && onRequestResolve(r, { x:rect.left+rect.width/2, y:rect.top }); }} />}
          {isEditing && null}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// Reviewer-activity log, derived from the audit indicator set: one field-level
// change per rule, so the log reads as an edit history of the source document.
function pbAuditLog(groups) {
  const people = ["Priya Sharma","Fiona Gallagher","Bob Smith","Ethan Hunt","Diana Ross"];
  const stamps = ["05/11/25 09:04 AM","05/11/25 09:06 AM","05/10/25 04:41 PM","05/10/25 04:38 PM","05/09/25 11:12 AM","05/09/25 10:02 AM"];
  const notes  = ["Auto-detected from source document","Reviewer confirmed against election form","Overridden after chart review","Document re-linked to indicator","Flagged for follow-up with the agency"];
  const out = [];
  (groups || PB_AUDIT_GROUPS).forEach(g => g.rows.forEach((r,i) => {
    const ev = pbEvidenceFor(r);
    const src = ((ev && ev.sources) || [])[0];
    out.push({
      team: g.key,
      indicator: r.indicator,
      action: (people[(i + g.key.length) % people.length]==="Priya Sharma") ? "Annotation added" : "Reference edited",
      field: src ? src.label : "—",
      src: notes[(i + g.rows.length) % notes.length],
      prev: r.matches === "Unmet" ? (r.value || "—") : (r.valueUnmet || "—"),
      next: src ? src.value : (r.matches === "Unmet" ? (r.valueUnmet || r.value) : r.value),
      by: people[(i + g.key.length) % people.length],
      at: stamps[(i + g.key.length) % stamps.length],
    });
  }));
  return out;
}

const PB_LOG_GRID = "1.2fr 1.4fr 96px 96px 120px 1.2fr 140px";

function PBAuditLogTable({ indicator, onClear, groups, extra }) {
  const all = (extra||[]).concat(pbAuditLog(groups));
  const rows = indicator ? all.filter(l => l.indicator === indicator) : all;
  // one group per Edit → Save: annotations, reference edits and status change share the auditor's note
  const sets = [];
  rows.forEach(l=>{ const last = sets[sets.length-1]; if (l.sid && last && last.sid===l.sid && last.indicator===l.indicator) last.items.push(l); else sets.push({ sid:l.sid, indicator:l.indicator, items:[l] }); });
  sets.forEach(g=>{ g.items = g.items.slice().reverse(); const sv = g.sid ? g.items.find(x=>x.saved) : null; g.note = sv ? sv.note : ""; g.at = (g.items[0]||{}).at; g.by = (g.items[0]||{}).by; g.open = !sv && g.items.some(x=>x.sid); });
  const hd = {font:"500 11px/14px Roboto",color:"#64748b",padding:"8px 8px",background:"#f8fafc",border:"1px solid #e2e8f0",whiteSpace:"normal",overflowWrap:"anywhere",textAlign:"left",verticalAlign:"bottom"};
  const td = {padding:"8px 8px",border:"1px solid #e2e8f0",font:"400 12px/16px Roboto",color:"#334155",verticalAlign:"top",overflowWrap:"anywhere",wordBreak:"break-word",textWrap:"pretty"};
  const PB_LOG_W = { "Audit Rule":"17%", "Sub Rule":"15%", "Parameter":"11%", "Changed From":"12%", "Changed To":"12%", "Rationale":"15%", "Modified By":"9%", "Modified At":"9%" };
  const tone = (a)=> /notes/i.test(a) ? ["#FFF6E5","#B26A00"] : /added/i.test(a) ? ["#EFFCEF","#2E7D3E"] : /removed/i.test(a) ? ["#FFEDEC","#C0362B"] : /status|resolved/i.test(a) ? ["#EAF2FF","#1677FF"] : ["#F4F6F9","#475569"];
  const actionOf = (l)=> l.action || (/\(annotated\)/.test(l.field||"") ? "Annotation added" : /\(removed\)/.test(l.field||"") ? "Annotation removed" : l.field==="Audit result" ? "Status changed" : "Updated");
  const typeOf = (a)=> /annotation/i.test(a) ? "Annotation" : /reference/i.test(a) ? "Reference" : /criterion|rule field/i.test(a) ? "Criteria" : /notes/i.test(a) ? "Notes" : /status|resolved|saved/i.test(a) ? "Status" : "Reference";
  // the auditor's notes are a transaction of their own, listed after the changes they explain
  sets.forEach(g=>{ g.rows = g.items; });
  for (let i=sets.length-1;i>=0;i--) if (sets[i].open) sets.splice(i,1);
  // Transaction Type says WHAT was touched; Action says WHAT HAPPENED to it
  const verbOf = (a)=> /added/i.test(a) ? "Added" : /removed/i.test(a) ? "Removed" : /edited/i.test(a) ? "Edited" : /resolved/i.test(a) ? "Resolved" : /unchanged/i.test(a) ? "Saved" : "Changed";
  const fieldOf = (l)=> String(l.field||"—").replace(/ \((annotated|removed)\)$/,"");
  // Sub Rule: the sub-criterion / question the change belongs to
  const flatRows = []; (groups || PB_AUDIT_GROUPS).forEach(g=>g.rows.forEach(r=>flatRows.push(r)));
  const subCache = {};
  const subsFor = (ind)=>{ if (!(ind in subCache)) { const r = flatRows.find(x=>x.indicator===ind); subCache[ind] = r ? pbSubCriteriaFor(r) : []; } return subCache[ind]; };
  const subRuleOf = (l)=>{
    if (l.subRule) return l.subRule;
    if (l._note) return "—";
    const subs = subsFor(l.indicator); if (!subs.length) return "—";
    const f = fieldOf(l);
    const hit = subs.find(s=>s.label===f) || subs.find(s=>s.param===f) || subs.find(s=>(s.slotLabels||[]).includes(f));
    if (hit) return hit.label;
    if (typeof l.sub==="number" && subs[l.sub]) return subs[l.sub].label;
    const r = flatRows.find(x=>x.indicator===l.indicator); const ev = r ? pbEvidenceFor(r) : null;
    const k = ((ev&&ev.sources)||[]).findIndex(s=>s.label===f);
    if (k>=0) { const s2 = subs.find(s=>s.refs==null || s.refs.includes(k)); if (s2) return s2.label; }
    return l.field==="Audit result" || /status|saved/i.test(l.action||"") ? "All sub-rules" : subs[0].label;
  };
  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",minHeight:0,background:"#fff"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px 0"}}>
        <span style={{font:"400 12px/16px Roboto",color:"#94a3b8"}}>Showing for</span>
        <span style={{display:"inline-flex",alignItems:"center",gap:10,background:"#f4f6f9",border:"1px solid #d8dee6",borderRadius:6,padding:"5px 10px",font:"400 12px/16px Roboto",color:"#334155",maxWidth:520}}>
          <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{indicator || "All audit indicators"}</span>
          {indicator && <span onClick={onClear} title="Show all activity" style={{cursor:"pointer",color:"#64748b",fontWeight:600}}>✕</span>}
        </span>
      </div>
      <div className="pb-thin-scroll" style={{flex:1,overflow:"auto",padding:"12px 16px 16px"}}>
        <table style={{borderCollapse:"collapse",width:"100%",tableLayout:"fixed"}}>
          <thead><tr>{["Audit Rule","Sub Rule","Parameter","Changed From","Changed To","Rationale","Modified By","Modified At"].map(h=><th key={h} style={{...hd,width:PB_LOG_W[h]}}>{h}</th>)}</tr></thead>
          {sets.map((g,gi)=>(
            <tbody key={gi} style={{borderTop:gi?"2px solid #cbd5e1":"none"}}>
              {g.rows.map((l,i)=>{ return (
                <tr key={i}>
                  <td style={{...td,color:"#0f172a",fontWeight:500}}>{l.indicator || g.indicator || "—"}</td>
                  <td style={{...td,color:"#334155"}}>{subRuleOf({ ...l, indicator:l.indicator||g.indicator })}</td>
                  <td style={{...td,color:"#475569"}}>
                    {fieldOf(l)}
                    {l.type && <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:6,marginTop:6}}>
                      <span style={{background:/Unlinked/.test(l.type)?"#EAF2FF":"#FFF6E5",color:/Unlinked/.test(l.type)?"#1F4FB8":"#8A5A00",borderRadius:10,padding:"1px 8px",font:"600 10px/16px Roboto",whiteSpace:"nowrap"}}>{l.type}</span>
                    </div>}
                  </td>
                  <td style={{...td,color:"#94a3b8"}}>{l.prev || "—"}</td>
                  <td style={{...td,color:"#0f172a",fontWeight:500}}>{l.next || "—"}</td>
                  <td style={td}>{g.sid ? (g.note || "—") : (l.note || l.src || "—")}</td>
                  <td style={td}>{l.by}</td>
                  <td style={{...td,color:"#94a3b8"}}>{l.at}</td>
                </tr>
              ); })}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}

function PBDocumentViewer({ forceTab, reann, onReannPick, onCancelReann, onCancelAnnotate, floatCards, docs, patient, onCloseDrawer, indicator, row, flatRows, onSelectRow, fullScreen, onToggleFullScreen, onClearFilter, groups, logExtra, editRow, annotations, onFieldClick, onConfirm, annotateOn, picking, pickFocus, keyRemap, annotTag }) {
  const highlight = pbFilterQ(pbHL(indicator, groups), PB_FOCUS_Q);
  // references the rule already carries — shown highlighted the moment Edit opens
  const editHighlight = (()=>{
    const base = editRow ? pbFilterQ(pbHighlightFields(editRow.indicator, groups), typeof editRow._focusQ==="number" ? editRow._focusQ : undefined) : {};
    const rm = keyRemap || {};
    const out = {};
    // two references can point at the same line — show both numbers on it
    Object.keys(base).forEach(k=>{ const t = rm[k] || k; out[t] = out[t] ? [].concat(String(out[t]).split(", "), String(base[k])).sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})).join(", ") : base[k]; });
    return out;
  })();
  const [tabS, setTab] = useF(0);
  const tab = (typeof forceTab==="number") ? forceTab : tabS;
  React.useEffect(()=>{ if (fullScreen) setTab(0); }, [fullScreen]);
  const [showCalc, setShowCalc] = useF(null);
  const [compareMode, setCompareMode] = useF("docs");
  React.useEffect(()=>{ if (docs.length<2 && compareMode==="docs") setCompareMode("original-parsed"); }, [docs.length]);
  const [zooms, setZooms] = useF({});
  // Auditors can swap either pane for any other document in the chart.
  const linked = docs.map(d=>d.key).join("|");
  const [picked, setPicked] = useF(null);
  React.useEffect(()=>{ setPicked(null); }, [linked]);
  const [docMode, setDocMode] = useF("compare");
  const shown = (picked || docs.map(d=>d.key)).map(k=>PB_DOCS[k]).filter(Boolean).slice(0, (docMode==="single" && docs.length>1) ? 1 : undefined);
  const swap = (i, key)=>setPicked(p => { const next = (p || docs.map(d=>d.key)).slice(); next[i] = key; return next; });
  const single = shown.length === 1;
  const [fitMode, setFitMode] = useF("page");
  const [searchOpen, setSearchOpen] = useF(false);
  const [searchQ, setSearchQ] = useF("");
  const parsedRef = React.useRef(null);
  const hitCount = React.useMemo(()=>{ const n = searchQ.trim().toLowerCase(); if (!n || !shown[0]) return 0; let c = 0; pbPagesFor(shown[0].key).forEach(pg=>pg.forEach(ln=>{ const t = String(ln.t||"").toLowerCase(); let i = 0, j; while ((j = t.indexOf(n, i)) >= 0) { c++; i = j + n.length; } })); return c; }, [searchQ, shown[0] && shown[0].key]);
  React.useEffect(()=>{ if (!searchQ.trim()) return; const t = setTimeout(()=>{ const root = parsedRef.current; const hit = root && root.querySelector("[data-pb-hit]"); if (!hit) return;
    let sc = hit.parentElement; while (sc && sc !== root.parentElement) { const st = getComputedStyle(sc); if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight+2) break; sc = sc.parentElement; }
    if (sc && sc !== root.parentElement) sc.scrollTo({ top: Math.max(0, hit.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 60), behavior:"smooth" }); }, 120); return ()=>clearTimeout(t); }, [searchQ, shown[0] && shown[0].key]);
  const [fitModes, setFitModes] = useF({});
  const [editView, setEditView] = useF("both");
  const fitOf = (i)=>fitModes[i] || (window.__PB_SHEET ? "window" : "page");
  const [zoomPop, setZoomPop] = useF(null);
  const ctlBtn = (on)=>({width:26,height:26,borderRadius:4,border:"1px solid "+(on?"#1677FF":"#d8dee6"),background:on?"#EAF3FF":"#fff",cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center",padding:0,flexShrink:0});
  // per pane: Fit page · Fit to window · Zoom (opens a small popover)
  const viewCtl = (i)=>(
    <span style={{display:"inline-flex",alignItems:"center",gap:4,marginLeft:"auto"}} onClick={(e)=>e.stopPropagation()}>
      <button type="button" title="Fit page" aria-label="Fit page" onClick={()=>{ setFitModes(m=>({ ...m, [i]:"page" })); setZooms(z=>({ ...z, [i]:1 })); }} style={ctlBtn(fitOf(i)==="page")}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="6" y="3" width="12" height="18" rx="1.5" stroke="#475569" strokeWidth="1.8"/><path d="M12 7v10M10 9l2-2 2 2M10 15l2 2 2-2" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      <button type="button" title="Fit to window" aria-label="Fit to window" onClick={()=>{ setFitModes(m=>({ ...m, [i]:"window" })); setZooms(z=>({ ...z, [i]:1 })); }} style={ctlBtn(fitOf(i)==="window")}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="1.5" stroke="#475569" strokeWidth="1.8"/><path d="M7 12h10M9 10l-2 2 2 2M15 10l2 2-2 2" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      <span style={{position:"relative",display:"inline-flex"}}>
        <button type="button" title={"Zoom · "+Math.round(zoomOf(i)*100)+"%"} aria-label="Zoom" onClick={()=>setZoomPop(p=>p===i?null:i)} style={ctlBtn(zoomPop===i || zoomOf(i)!==1)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="#475569" strokeWidth="1.8"/><path d="M16 16l4 4M8.5 11h5M11 8.5v5" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </button>
        {zoomPop===i && (
          <React.Fragment>
            <span onClick={()=>setZoomPop(null)} style={{position:"fixed",inset:0,zIndex:30}}></span>
            <span style={{position:"absolute",top:"calc(100% + 6px)",right:0,zIndex:31,display:"inline-flex",alignItems:"center",gap:6,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 10px 24px rgba(15,23,42,.16)",padding:6,whiteSpace:"nowrap"}}>
              <button type="button" onClick={()=>setZoom(i, z=>z-0.25)} style={zoomBtn}>−</button>
              <span style={{font:"400 12px/16px Roboto",color:"#334155",minWidth:40,textAlign:"center"}}>{Math.round(zoomOf(i)*100)}%</span>
              <button type="button" onClick={()=>setZoom(i, z=>z+0.25)} style={zoomBtn}>+</button>
            </span>
          </React.Fragment>
        )}
      </span>
    </span>
  );
  React.useEffect(()=>{
    const h = (e)=>{ const d=e.detail||{}; if(!d.doc || !PB_DOCS[d.doc]) return;
      setTab(0);
      setPicked(p=>{ const cur=(p || docs.map(x=>x.key)).slice(); if (cur.includes(d.doc)) return p || cur; if (!cur.length) return [d.doc]; cur[0]=d.doc; return cur; });
      setTimeout(()=>window.dispatchEvent(new CustomEvent("pb-source-jump",{ detail:{ doc:d.doc, page:d.page, key:d.key } })), 220); };
    window.addEventListener("pb-doc-open", h); return ()=>window.removeEventListener("pb-doc-open", h);
  }, [linked]);
  const zoomOf = (i)=>zooms[i] || 1;
  const setZoom = (i, fn)=>setZooms(z=>({ ...z, [i]: Math.min(3, Math.max(0.5, +fn(z[i]||1).toFixed(2))) }));
  const zoomBtn = { width:26, height:26, borderRadius:4, border:"1px solid #d8dee6", background:"#fff", cursor:"pointer", font:"500 14px/1 Roboto", color:"#334155" };
  const flat = flatRows || [];
  const curIdx = row ? flat.findIndex(r=>r.indicator===row.indicator) : -1;
  const prevRow = curIdx > 0 ? flat[curIdx-1] : null;
  const nextRow = curIdx > -1 && curIdx < flat.length-1 ? flat[curIdx+1] : null;
  const evidence = row ? pbEvidenceFor(row) : null;
  const navBtn = { width:28, height:28, borderRadius:6, border:"1px solid #d8dee6", background:"#fff", cursor:"pointer", display:"inline-flex", alignItems:"center", justifyContent:"center", color:"#334155", flexShrink:0 };
  return (
    <PBFitCtx.Provider value={{ mode:"page", panes: ((editRow && editView!=="parsed") || (!editRow && fullScreen && compareMode==="original-parsed")) ? 2 : editRow ? 1 : Math.max(1, shown.length) }}>
    <React.Fragment>
      {!fullScreen && !(window.__PB_SHEET && (tab!==0 || !(docs.length>0 && !editRow))) && <div style={{display:"flex",alignItems:"stretch",background:window.__PB_SHEET?"transparent":"#fff",borderBottom:window.__PB_SHEET?"none":"1px solid #e5e7eb",flexShrink:0,justifyContent:window.__PB_SHEET?"flex-end":undefined}}>
        {(window.__PB_SHEET ? [] : [{ label:"Document" }, { label:"Audit Log" }]).map((t,i)=>(
          <div key={t.label} onClick={()=>setTab(i)} style={{padding:"8px 18px",cursor:"pointer",borderBottom:`2px solid ${tab===i?"#1677FF":"transparent"}`,background:tab===i?"#F5F9FF":"transparent"}}>
            <div style={{font:`${tab===i?500:400} 13px/18px Roboto`,color:tab===i?"#1677FF":"#334155"}}>{t.label}</div>
          </div>
        ))}
        {tab===0 && docs.length>0 && !editRow && (
          <span title={docs.length<2 ? "Only one document is linked to this rule" : undefined} style={{marginLeft:"auto",alignSelf:"center",marginRight:16,marginTop:window.__PB_SHEET?10:0,position:"relative",display:"inline-flex",alignItems:"center",gap:4,font:"500 12px/16px Roboto",color:docs.length<2?"#a8b3c2":"#1677FF",cursor:docs.length<2?"not-allowed":"pointer"}}>
            {(docs.length<2 || docMode==="single") ? "Single document mode" : "Comparison mode"}
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <select value={docs.length<2 ? "single" : docMode} disabled={docs.length<2} onChange={e=>setDocMode(e.target.value)} style={{position:"absolute",inset:0,opacity:0,cursor:docs.length<2?"not-allowed":"pointer"}}>
              <option value="single">Single document mode</option>
              <option value="compare">Comparison mode</option>
            </select>
          </span>
        )}
      </div>}
      {fullScreen && tab===0 && row && (
        <div style={{position:"relative",display:"flex",alignItems:"center",gap:14,padding:"20px 24px 14px",borderBottom:"1px solid #e5e7eb",background:"#fff",flexShrink:0}}>
          <button type="button" onClick={()=>prevRow && onSelectRow(prevRow)} disabled={!prevRow} style={{...navBtn,opacity:prevRow?1:0.35,cursor:prevRow?"pointer":"default"}} title="Previous criteria">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <div style={{flex:1,minWidth:0}}>
            <div style={{font:"600 10px/14px Roboto",color:pbRoleColor(row.team),letterSpacing:".04em",textTransform:"uppercase"}}>{(patient && patient.name) || "Patient"}{patient && patient.mrn ? " · " + patient.mrn : ""} · {row.team} Role</div>
            <div style={{font:"500 13px/18px Roboto",color:"#1a1a1a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.indicator}</div>
            <div style={{font:"400 12px/16px Roboto",color:"#64748b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{evidence ? evidence.rule : row.value}</div>
          </div>
          <span style={{flexShrink:0,background:row.matches==="Met"?"#EFFCEF":"#FFEDEC",color:row.matches==="Met"?"#2E9E4A":"#D6392C",border:`1px solid ${row.matches==="Met"?"#c7e8c9":"#f6c9c4"}`,borderRadius:5,padding:"5px 12px",font:"600 12px/16px Roboto",whiteSpace:"nowrap"}}>{row.matches}</span>
          <button type="button" onClick={()=>setShowCalc(v=>v==="calc"?null:"calc")} title="How this was calculated" style={{...navBtn,color:showCalc==="calc"?"#fff":"#1677FF",background:showCalc==="calc"?"#1677FF":"#fff",borderColor:"#1677FF"}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M12 8v.01M11.2 11h1v5h1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          {row.matches!=="Met" && (
            <button type="button" onClick={()=>setShowCalc(v=>v==="resolve"?null:"resolve")} title="How to resolve" style={{...navBtn,color:showCalc==="resolve"?"#fff":"#E2A700",background:showCalc==="resolve"?"#E2A700":"#fff",borderColor:"#E2A700"}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.2 11.1c.5.32.7.66.7 1.15V16h5v-.75c0-.49.2-.83.7-1.15A6 6 0 0 0 12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          )}
          <button type="button" onClick={()=>nextRow && onSelectRow(nextRow)} disabled={!nextRow} style={{...navBtn,opacity:nextRow?1:0.35,cursor:nextRow?"pointer":"default"}} title="Next criteria">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button type="button" onClick={onToggleFullScreen} style={{flexShrink:0,background:"transparent",border:"none",cursor:"pointer",font:"500 12px/16px Roboto",color:"#1677FF"}}>Exit Full Screen</button>
          {onCloseDrawer && <span onClick={onCloseDrawer} title="Close" style={{flexShrink:0,cursor:"pointer",fontSize:20,color:"#64748b"}}>✕</span>}
          {showCalc && evidence && (
            <div style={{position:"absolute",top:"100%",right:20,marginTop:8,width:380,background:"#1f2937",color:"#fff",borderRadius:8,padding:"14px 16px",boxShadow:"0 12px 30px rgba(15,23,42,.3)",zIndex:5,font:"400 12px/18px Roboto"}}>
              <div style={{font:"600 12px/16px Roboto",marginBottom:6}}>{showCalc==="calc" ? "How this result was calculated" : "Dev notes"}</div>
              {showCalc==="calc" ? (
                <React.Fragment>
                  <div style={{color:"#cbd5e1",marginBottom:8}}>{evidence.rule}</div>
                  <ul style={{margin:0,padding:"0 0 0 16px",display:"flex",flexDirection:"column",gap:5}}>
                    {evidence.summary.map((s,i)=><li key={i}>{s}</li>)}
                  </ul>
                </React.Fragment>
              ) : (
                <div style={{color:"#cbd5e1"}}>Custom "How to resolve" text will be given by the product team.</div>
              )}
            </div>
          )}
        </div>
      )}
      {fullScreen && tab===0 && docs.length>0 && !editRow && (
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 20px",borderBottom:"1px solid #e5e7eb",background:"#fafbfc",flexShrink:0}}>
          <span style={{font:"400 12px/16px Roboto",color:"#64748b"}}>View mode:</span>
          {[{id:"docs",label:"Two source documents"},{id:"original-parsed",label:"Scanned original vs. parsed text"}].filter(o=>o.id!=="docs" || docs.length>1).map(o=>(
            <button key={o.id} type="button" onClick={()=>setCompareMode(o.id)} style={{background:compareMode===o.id?"#1677FF":"#fff",color:compareMode===o.id?"#fff":"#334155",border:"1px solid "+(compareMode===o.id?"#1677FF":"#d8dee6"),borderRadius:5,padding:"5px 12px",font:"500 12px/16px Roboto",cursor:"pointer"}}>{o.label}</button>
          ))}
        </div>
      )}
      {tab===0 ? (
        shown.length === 0 ? (
          <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,padding:32,textAlign:"center"}}>
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" stroke="#b6c0cd" strokeWidth="1.4"/><path d="M15 2v5h5" stroke="#b6c0cd" strokeWidth="1.4"/><path d="M8 13h8M8 17h5" stroke="#b6c0cd" strokeWidth="1.4" strokeLinecap="round"/></svg>
            <div style={{font:"400 13px/18px Roboto",color:"#94a3b8",maxWidth:320}}>Select a rule on the left to open the document it was audited against.</div>
          </div>
        ) : editRow ? (
          <div className="pb-thin-scroll" style={{flex:1,minHeight:0,overflow:"auto",padding:14,background:window.__PB_SHEET?"transparent":"#e9ebef",display:"flex",flexDirection:"column"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 4px 10px",flexShrink:0}}>
              <span style={{position:"relative",display:"inline-flex",alignItems:"center",gap:5,minWidth:0}} title="Choose the document to compare">
                <span style={{font:"500 13px/18px Roboto",color:"#1a1a1a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{shown[0].label}</span>
                <span style={{fontSize:14,lineHeight:1,color:"#5b6674",flexShrink:0}}>▾</span>
                <select value={shown[0].key} onChange={e=>swap(0, e.target.value)} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,cursor:"pointer",border:"none"}}>
                  {Object.keys(PB_DOCS).map(k=>(<option key={k} value={k}>{PB_DOCS[k].label}</option>))}
                </select>
              </span>
              <span style={{width:1,height:16,background:"#cbd5e1",flexShrink:0}}></span>
              <span style={{position:"relative",display:"inline-flex",alignItems:"center",gap:5,minWidth:0}} title="Choose what to show">
                <span style={{font:"500 13px/18px Roboto",color:"#1a1a1a",whiteSpace:"nowrap"}}>{editView==="parsed" ? "Parsed only" : "Parsed + Original"}</span>
                <span style={{fontSize:14,lineHeight:1,color:"#5b6674",flexShrink:0}}>▾</span>
                <select value={editView} onChange={e=>setEditView(e.target.value)} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,cursor:"pointer",border:"none"}}>
                  <option value="parsed">Parsed only</option>
                  <option value="both">Parsed + Original</option>
                </select>
              </span>
              <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:6}}>
              </div>
            </div>
            <div style={{display:"flex",gap:14,alignItems:"stretch",justifyContent:"center",flex:1,minHeight:0}}>
              <div style={{display:"flex",flexDirection:"column",minWidth:0,height:"100%",minHeight:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"0 4px 8px",flexShrink:0}}>
                  <span style={{font:"600 10px/14px Roboto",color:"#1677FF",letterSpacing:".04em",textTransform:"uppercase"}}>Parsed</span>
                  {viewCtl(0)}
                  <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                  <span style={{position:"relative",display:"inline-flex",flexShrink:0}}>
                    <button type="button" title="Search document" aria-label="Search document" onClick={()=>setSearchOpen(true)} style={{...zoomBtn,display:"inline-flex",alignItems:"center",justifyContent:"center",padding:0}}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="#475569" strokeWidth="2"/><path d="M16 16l4 4" stroke="#475569" strokeWidth="2" strokeLinecap="round"/></svg>
                    </button>
                    {searchOpen && (
                    <span style={{position:"absolute",top:0,right:0,zIndex:32,display:"inline-flex",alignItems:"center",gap:6,height:26,boxSizing:"border-box",border:"1px solid #1677FF",borderRadius:4,background:"#fff",padding:"0 6px 0 8px",boxShadow:"0 6px 16px rgba(15,23,42,.14)",whiteSpace:"nowrap"}}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="#64748b" strokeWidth="2"/><path d="M16 16l4 4" stroke="#64748b" strokeWidth="2" strokeLinecap="round"/></svg>
                      <input autoFocus value={searchQ} onChange={(e)=>setSearchQ(e.target.value)} onKeyDown={(e)=>{ if (e.key==="Escape") { setSearchQ(""); setSearchOpen(false); } }} placeholder="Search document"
                        style={{width:150,border:"none",outline:"none",font:"400 12px/16px Roboto",color:"#0f172a",background:"transparent",padding:0}} />
                      {searchQ.trim() && <span style={{font:"400 11px/16px Roboto",color:hitCount?"#64748b":"#D6392C",whiteSpace:"nowrap"}}>{hitCount ? hitCount+" found" : "No match"}</span>}
                      <span onClick={()=>{ setSearchQ(""); setSearchOpen(false); }} title="Close search" style={{cursor:"pointer",lineHeight:0,padding:2}}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round"/></svg>
                      </span>
                    </span>
                    )}
                  </span>
                  </span>
                </div>
                <div style={{position:"relative",paddingTop:annotateOn?18:0,flex:1,minHeight:0,display:"flex",flexDirection:"column"}}>
                  {annotateOn && (
                  <span style={{position:"absolute",top:18,left:"50%",transform:"translate(-50%,-50%)",zIndex:2,display:"inline-flex",alignItems:"center",gap:6,background:"#1677FF",color:"#fff",borderRadius:999,padding:"5px 14px 5px 10px",font:"600 12px/16px Roboto",whiteSpace:"nowrap",boxShadow:"0 4px 10px rgba(22,119,255,.35)"}}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 12V6a2 2 0 1 1 4 0v5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/><path d="M13 11V4.5a2 2 0 1 1 4 0V12" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/><path d="M17 11.5V8a2 2 0 1 1 4 0v7c0 3.5-2.5 6.5-6.5 6.5h-2c-2.3 0-3.6-.8-4.8-2.3L4 14.8c-.6-.8-.4-1.9.5-2.4.8-.4 1.7-.2 2.3.5L9 15" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    Annotate Reference
                  </span>
                  )}
                  <div ref={parsedRef} style={{flex:1,minHeight:0}}>
                    <PBSearchCtx.Provider value={searchQ}>
                    <PBAnnotateCtx.Provider value={(annotateOn || (picking && pickFocus)) ? {annotations: annotateOn ? annotations : {}, tagFor:annotTag, onFieldClick: annotateOn ? onFieldClick : null, base:(picking ? (pickFocus ? { [pickFocus]:1 } : {}) : editHighlight), hideNums:!!picking, numOffset:picking?0:Object.keys(editHighlight).length, confirmNear:pbLastAnnotationKey(annotations), onConfirm:()=>onConfirm && onConfirm(shown[0].label)} : {base:editHighlight, numOffset:Object.keys(editHighlight).length}}>
                      <PBFitBox zoom={zoomOf(0)} fitMode={fitOf(0)} scrollable style={annotateOn?{background:"#f2f7ff",border:"2.5px dashed #1677FF",boxShadow:"0 3px 10px rgba(0,0,0,.08)"}:null}>
                        <PBDocSheet docKey={shown[0].key} label={shown[0].label} scale={1} highlight={editRow ? editHighlight : {}} />
                      </PBFitBox>
                    </PBAnnotateCtx.Provider>
                    </PBSearchCtx.Provider>
                  </div>
                </div>
              </div>
              {editView!=="parsed" && (<div style={{display:"flex",flexDirection:"column",minWidth:0,height:"100%",minHeight:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 4px 8px",flexShrink:0}}><span style={{font:"600 10px/14px Roboto",color:"#1677FF",letterSpacing:".04em",textTransform:"uppercase"}}>Original</span>{viewCtl(1)}</div>
                <div style={{paddingTop:annotateOn?18:0,flex:1,minHeight:0,display:"flex",flexDirection:"column"}}>
                  <div style={{flex:1,minHeight:0}}>
                    <PBFitBox zoom={zoomOf(1)} fitMode={fitOf(1)} scrollable>
                      <PBHandwrittenSheet docKey={shown[0].key} scale={1} paged highlight={editRow ? editHighlight : highlight} />
                    </PBFitBox>
                  </div>
                </div>
              </div>)}
            </div>
          </div>
        ) : (fullScreen && compareMode==="original-parsed") ? (
          <div className="pb-thin-scroll" style={{flex:1,minHeight:0,overflow:"auto",padding:14,background:window.__PB_SHEET?"transparent":"#e9ebef",display:"flex",justifyContent:"center"}}>
            <div style={{display:"flex",gap:14,alignItems:"stretch",justifyContent:"center",height:"100%",minHeight:0,maxWidth:"100%"}}>
              <div style={{display:"flex",flexDirection:"column",minWidth:0,height:"100%",minHeight:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 4px 8px",flexShrink:0}}><span style={{font:"600 10px/14px Roboto",color:"#1677FF",letterSpacing:".04em",textTransform:"uppercase"}}>Parsed</span>{viewCtl(0)}</div>
                <div style={{flex:1,minHeight:0}}>
                  <PBFitBox zoom={zoomOf(0)} fitMode={fitOf(0)} scrollable>
                    <PBDocSheet docKey={shown[0].key} label={shown[0].label} scale={1} highlight={highlight} />
                  </PBFitBox>
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",minWidth:0,height:"100%",minHeight:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 4px 8px",flexShrink:0}}><span style={{font:"600 10px/14px Roboto",color:"#1677FF",letterSpacing:".04em",textTransform:"uppercase"}}>Original</span>{viewCtl(1)}</div>
                <div style={{flex:1,minHeight:0}}>
                  <PBFitBox zoom={zoomOf(1)} fitMode={fitOf(1)}>
                    <PBHandwrittenSheet docKey={shown[0].key} scale={1} highlight={highlight} />
                  </PBFitBox>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="pb-thin-scroll" style={{flex:1,minHeight:0,overflow:"auto",padding:single?14:12,background:window.__PB_SHEET?"transparent":"#e9ebef",display:"flex",justifyContent:"center"}}>
            <div style={{display:"flex",gap:14,alignItems:"stretch",justifyContent:"center",height:window.__PB_SHEET?"auto":"100%",minHeight:window.__PB_SHEET?"100%":0,width:window.__PB_SHEET?"100%":undefined,maxWidth:"100%"}}>
              {shown.map((d,i)=>(
                <div key={i} style={{display:"flex",flexDirection:"column",minWidth:0,height:window.__PB_SHEET?"auto":"100%",minHeight:0,flex:window.__PB_SHEET?"1 1 0":undefined}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 4px 10px",flexShrink:0}}>
                    <button type="button" title="Open this document in a new tab" onClick={()=>pbOpenDocInTab(d.key)}
                      style={{flexShrink:0,display:"inline-flex",alignItems:"center",justifyContent:"center",width:24,height:24,borderRadius:5,border:"1px solid #d8dee6",background:"#fff",cursor:"pointer",padding:0}}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M14 4h6v6" stroke="#475569" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 4l-8.5 8.5" stroke="#475569" strokeWidth="1.9" strokeLinecap="round"/><path d="M18 14.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5" stroke="#475569" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                    <span style={{position:"relative",display:"inline-flex",alignItems:"center",gap:5,minWidth:0}} title="Choose the document to compare">
                      <span style={{font:"500 13px/18px Roboto",color:"#1a1a1a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.label}</span>
                      <span style={{fontSize:14,lineHeight:1,color:"#5b6674",flexShrink:0}}>▾</span>
                      <select value={d.key} onChange={e=>swap(i, e.target.value)} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,cursor:"pointer",border:"none"}}>
                        {Object.keys(PB_DOCS).map(k=>(<option key={k} value={k}>{PB_DOCS[k].label}</option>))}
                      </select>
                    </span>
                    {viewCtl(i)}
                  </div>
                  <div style={{position:"relative",paddingTop:(annotateOn||reann)&&i===0?18:0,flex:1,minHeight:0,display:"flex",flexDirection:"column"}}>
                    {reann && !reann.newKey && !annotateOn && i===0 && (
                      <span style={{position:"absolute",top:18,left:"50%",transform:"translate(-50%,-50%)",zIndex:2,display:"inline-flex",alignItems:"center",gap:8}}>
                        <span style={{display:"inline-flex",alignItems:"center",gap:6,background:"#3547B8",color:"#fff",borderRadius:999,padding:"5px 14px 5px 10px",font:"600 12px/16px Roboto",whiteSpace:"nowrap",boxShadow:"0 4px 10px rgba(53,71,184,.38)"}}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>
                          Select a new line for {reann.tag}
                        </span>
                        <button type="button" onClick={()=>onCancelReann && onCancelReann(reann.tag)} title="Cancel" aria-label="Cancel" style={{width:26,height:26,borderRadius:"50%",border:"none",background:"#fff",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 10px rgba(15,27,45,.18), inset 0 0 0 1.5px #cbd5e1"}}><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                      </span>
                    )}
                    {annotateOn && i===0 && (
                      <span style={{position:"absolute",top:18,left:"50%",transform:"translate(-50%,-50%)",zIndex:2,display:"inline-flex",alignItems:"center",gap:8}}>
                        <span style={{display:"inline-flex",alignItems:"center",gap:6,background:"#3547B8",color:"#fff",borderRadius:999,padding:"5px 14px 5px 10px",font:"600 12px/16px Roboto",whiteSpace:"nowrap",boxShadow:"0 4px 10px rgba(53,71,184,.38)"}}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 12V6a2 2 0 1 1 4 0v5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/><path d="M13 11V4.5a2 2 0 1 1 4 0V12" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/><path d="M17 11.5V8a2 2 0 1 1 4 0v7c0 3.5-2.5 6.5-6.5 6.5h-2c-2.3 0-3.6-.8-4.8-2.3L4 14.8c-.6-.8-.4-1.9.5-2.4.8-.4 1.7-.2 2.3.5L9 15" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          Annotate Reference
                        </span>
                        {Object.keys(annotations||{}).length>0 && (
                          <button type="button" onClick={()=>onConfirm && onConfirm(d.label)} style={{display:"inline-flex",alignItems:"center",gap:6,height:26,padding:"0 12px",border:"none",borderRadius:999,background:"#fff",color:"#3547B8",font:"600 12px/16px Roboto",cursor:"pointer",whiteSpace:"nowrap",boxShadow:"0 4px 10px rgba(15,27,45,.18), inset 0 0 0 1.5px #3547B8"}}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Confirm Selection
                          </button>
                        )}
                        <button type="button" onClick={()=>onCancelAnnotate && onCancelAnnotate()} title="Stop annotating" aria-label="Stop annotating" style={{width:26,height:26,borderRadius:"50%",border:"none",background:"#fff",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 10px rgba(15,27,45,.18), inset 0 0 0 1.5px #cbd5e1"}}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
                        </button>
                      </span>
                    )}
                    <div style={{flex:1,minHeight:0}}>
                      <PBAnnotateCtx.Provider value={annotateOn ? {annotations, tagFor:annotTag, onFieldClick, base:(indicator ? pbHighlightFields(indicator, groups) : {}), hideNums:false, numOffset:0, confirmNear:null, onConfirm:()=>onConfirm && onConfirm(d.label)} : (reann ? (()=>{ const b = { ...highlight }; if (reann.newKey) delete b[reann.key]; return { annotations: reann.newKey ? { [reann.newKey]:1 } : {}, tagFor:()=>reann.tag, onFieldClick:(k)=>onReannPick && onReannPick(k), base:b, hideNums:false, numOffset:0, confirmNear:null }; })() : null)}>
                        <PBFitBox zoom={zoomOf(i)} fitMode={fitOf(i)} scrollable style={(annotateOn||reann)?{background:"#f3f5ff",border:"2.5px dashed #3547B8",boxShadow:"0 3px 10px rgba(0,0,0,.08)"}:null}>
                          <PBHandwrittenSheet docKey={d.key} scale={1} paged highlight={editRow ? editHighlight : highlight} />
                        </PBFitBox>
                      </PBAnnotateCtx.Provider>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <PBAuditLogTable indicator={indicator} onClear={onClearFilter} groups={groups} extra={logExtra} />
      )}
    </React.Fragment>
    </PBFitCtx.Provider>
  );
}

function PBEditPanel({ row, onClose, inline, compact, floating, refs, onRemoveRef, onLog, onAnnotateMode, annotateOn, onPickFromDoc, onFocusRef, onRefKeyChange, onStatusChange }) {
  const twoDocs = (row.docs || []).length > 1;
  // the rule already carries its annotated sources — show them as existing
  // references so the auditor only has to confirm or change the result
  const ev = pbEvidenceFor(row);
  const autoRefs = ((ev && ev.sources) || []).map(f => ({
    label: f.label, value: f.value,
    fieldKey: (f.doc && f.key) ? f.doc + "." + f.key : null,
    text: f.label + " : " + f.value,
    source: (f.source || (PB_DOCS[f.doc]||{}).label || f.doc || "Document") + ((f.page || (f.doc && f.key && pbPageOf(f.doc, f.key))) ? " · Page " + (f.page || pbPageOf(f.doc, f.key)) : ""),
    auto: true,
  }));
  const [removedAuto, setRemovedAuto] = useF({});
  React.useEffect(()=>{ setRemovedAuto({}); }, [row.indicator]);
  // pre-loaded references (from the rule's own sources) plus anything the
  // auditor annotated — each one deletable on its own
  const shownRefs = autoRefs.map((r,i)=>({ ...r, _auto:true, _i:i })).filter(r=>!removedAuto[r._i])
    .concat((refs||[]).map((r,i)=>({ ...r, _auto:false, _i:i })));
  const removeRef = (ref)=>{
    if (ref._auto) setRemovedAuto(m=>({ ...m, [ref._i]:true })); else onRemoveRef && onRemoveRef(ref._i);
    onLog && onLog({ action:"Annotation removed", field:(ref.label||"Reference"), prev:ref.value||ref.text, src:ref.source });
  };
  const [refsOpen, setRefsOpen] = useF(true);
  const [editingRef, setEditingRef] = useF(null);
  const [refDraft, setRefDraft] = useF({ label:"", value:"" });
  const refKey = (ref)=> ref._auto ? ("a"+ref._i) : ("c"+ref._i);
  const refPair = (ref)=>{
    const e = refEdits[refKey(ref)];
    if (e) return e;
    if (ref.label !== undefined) return { label: ref.label, value: ref.value };
    const t = String(ref.text||""); const k = t.indexOf(" : ");
    return k > -1 ? { label: t.slice(0,k), value: t.slice(k+3) } : { label: "Field", value: t };
  };
  const [refEdits, setRefEdits] = useF({});
  const [editMethod, setEditMethod] = useF("text");
  const [srcEdits, setSrcEdits] = useF({});
  const [pickedKeys, setPickedKeys] = useF({});
  const [picking, setPicking] = useF(false);
  const locked = editingRef !== null;
  const stopPicking = ()=>{ if (picking) { setPicking(false); onPickFromDoc && onPickFromDoc(null); } };
  const closeEdit = ()=>{ setPicking(false); setEditingRef(null); setEditMethod("text"); onPickFromDoc && onPickFromDoc(null); onFocusRef && onFocusRef(null); };
  // fresh=true after the auditor deleted the value: nothing stays highlighted,
  // only their new selection shows in the preview.
  const startPicking = (fresh)=>{
    setEditMethod("doc"); setPicking(true);
    const cur = editingRef!==null ? shownRefs[editingRef] : null;
    const focusKey = (fresh===true || !cur || !refDraft.value) ? null : (pickedKeys[refKey(cur)] || cur.fieldKey || null);
    onPickFromDoc && onPickFromDoc((key)=>{
      if (cur) setPickedKeys(m=>({ ...m, [refKey(cur)]:key }));
      const [doc,field] = key.split(".");
      const f = (PB_DOC_FIELDS[doc]||{})[field];
      const value = field==="narrative" ? "Left blank — no narrative text recorded" : (f ? pbDocValue(f) : "");
      const docLabel = (PB_DOCS[doc] && PB_DOCS[doc].label) || doc;
      setRefDraft(d=>({ ...d, value, source: docLabel + " · Page " + pbPageOf(doc, field) }));
      setPicking(false);
    }, focusKey);
  };
  const [annotSub, setAnnotSub] = useF(null);
  React.useEffect(()=>{ if (!annotateOn) setAnnotSub(null); }, [annotateOn]);
  const [subOverride, setSubOverride] = useF({});
  React.useEffect(()=>{ setSubOverride({}); }, [row.indicator]);
  const subItems = pbApplyLogic(row.indicator, pbSubCriteriaFor(row).map((s,i)=> (i in subOverride) ? (s.logic ? { ...s, answer:subOverride[i], value:subOverride[i] } : { ...s, met: subOverride[i] }) : s));
  const isLogic = subItems.some(s=>s.logic);
  const [removedSlot, setRemovedSlot] = useF({});
  React.useEffect(()=>{ setRemovedSlot({}); }, [row.indicator]);
  // an annotated line fills the question's answer when it contains one of the options
  const lastLogicRef = (refs||[]).filter(r=>r.sub!=null).slice(-1)[0];
  React.useEffect(()=>{ if (!lastLogicRef) return; const q = subItems[lastLogicRef.sub]; if (!q || !q.logic) return;
    const line = " "+String(lastLogicRef.line || (lastLogicRef.label+" - "+lastLogicRef.value)).toLowerCase()+" ";
    const opt = q.options.slice().sort((x,y)=>y.length-x.length).find(o=>line.includes(" "+o.toLowerCase()+" ") || line.includes(" "+o.toLowerCase()+"-") || line.includes("- "+o.toLowerCase()));
    if (opt && opt!==q.answer) setSubOverride(m=>({ ...m, [lastLogicRef.sub]:opt })); }, [(refs||[]).length]);
  const [annotSlot, setAnnotSlot] = useF(null);
  const [extraSlots, setExtraSlots] = useF({});
  const [slotEdit, setSlotEdit] = useF({});
  const [noRefSlot, setNoRefSlot] = useF({});
  const [editingSlot, setEditingSlot] = useF(null);
  const [slotDraft, setSlotDraft] = useF("");
  React.useEffect(()=>{ setExtraSlots({}); setSlotEdit({}); setNoRefSlot({}); setEditingSlot(null); }, [row.indicator]);
  // a fresh annotation replaces any typed edit / "no reference" flag on that sub-field
  React.useEffect(()=>{ if (!lastLogicRef || lastLogicRef.slot==null) return; const key = lastLogicRef.sub+"-"+lastLogicRef.slot;
    setNoRefSlot(m=>{ const n={...m}; delete n[key]; return n; }); }, [(refs||[]).length]);
  const [slotMenu, setSlotMenu] = useF(null);
  const slotNames = (s, qi)=> (s.slotLabels||[]).concat((s.more||[]).filter(m=>!(s.slotLabels||[]).includes(m)));
  const isNoRef = (s, qi, k)=>{ const key = qi+"-"+k; if (noRefSlot[key]!==undefined) return !!noRefSlot[key]; return k >= (s.slotCount||0) && !(refs||[]).some(r=>r.sub===qi && r.slot===k); };
  React.useEffect(()=>{ if (!annotateOn) setAnnotSlot(null); }, [annotateOn]);
  // each sub-field can hold several annotated lines
  const slotEntries = (s, qi, k)=>{
    const key = qi+"-"+k, out = [];
    if (isNoRef(s, qi, k)) return out;
    if (!removedSlot[key] && s.slotTexts && s.slotTexts[k]) { const id = key+"-base"; const ss = (s.slotSrc&&s.slotSrc[k])||{}; out.push({ id, t: slotEdit[id] ?? s.slotTexts[k], doc: ss.src, page: ss.page, remove:()=>setRemovedSlot(m=>({ ...m, [key]:true })) }); }
    (refs||[]).forEach((r,i)=>{ if (r.sub!==qi || r.slot!==k) return; const id = key+"-r"+(r.fieldKey||r.line||"")+"#"+i; out.push({ id, t: slotEdit[id] ?? (r.line || (r.label+" - "+r.value)), doc: r.source || (PB_DOCS[r.doc]||{}).label || r.doc, page: r.page, remove:()=>onRemoveRef && onRemoveRef(i) }); });
    return out;
  };
  const slotEntry = (s, qi, k)=>{ if (isNoRef(s,qi,k)) return { noRef:true }; return slotEntries(s,qi,k)[0] || null; };
  const startSlot = (qi, k)=>{ if (locked) return; const on = annotateOn && annotSub===qi && annotSlot===k; setAnnotSub(on?null:qi); setAnnotSlot(on?null:k); onAnnotateMode && onAnnotateMode(!on, qi, k); };
  const firstEmptySlot = (s, qi)=>{ const n = slotNames(s,qi).length; for (let k=0;k<n;k++) if (!slotEntry(s,qi,k)) return k; return 0; };
  const addSubField = (qi, name)=>{ if (!name) return; const s = subItems[qi]; const k = slotNames(s,qi).length; setExtraSlots(m=>({ ...m, [qi]:[ ...(m[qi]||[]), name ] })); setTimeout(()=>startSlot(qi, k), 0); };
  const removeSubField = (qi, k, base)=>{ setExtraSlots(m=>({ ...m, [qi]:(m[qi]||[]).filter((_,j)=>j!==k-base) })); };
  const iconBtn = { flexShrink:0,cursor:"pointer",width:22,height:22,borderRadius:"50%",display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#fff" };
  const renderSlots = (s, qi)=>{
    const names = slotNames(s, qi), base = s.slotCount;
    const tagOf = {}; let tn = 0;
    names.forEach((_,k)=>slotEntries(s,qi,k).forEach(en=>{ if (/-base$/.test(en.id)) tagOf[en.id] = (qi+1)+String.fromCharCode(97+tn++); }));
    (refs||[]).forEach((r,i)=>{ if (r.sub!==qi || r.slot==null) return; const id = qi+"-"+r.slot+"-r"+(r.fieldKey||r.line||"")+"#"+i; if (!tagOf[id]) tagOf[id] = (qi+1)+String.fromCharCode(97+tn++); });
    const remaining = (s.more||[]).filter(m=>!names.includes(m));
    const xBtn = (onClick, title)=>(
      <span onClick={locked?undefined:onClick} title={title} style={{...iconBtn,border:"1px solid #f3c1bc"}}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#D6392C" strokeWidth="2.6" strokeLinecap="round"/></svg>
      </span>);
    const focusTag = row._focusTag, hideDoc = !!focusTag || (!!window.__PB_SHEET && typeof row._focusQ==="number"), cardMode = hideDoc;
    const TG = hideDoc ? "26% 0px minmax(0,1fr) 82px 72px" : "18% 21% minmax(0,1fr) 82px 72px";
    const th = { font:"500 10px/14px Roboto", color:"#8a95a3", textTransform:"uppercase", letterSpacing:".04em", padding:"6px 10px", borderRight:"1px solid #dfe4ea" };
    const cl = { font:"400 12px/17px Roboto", minWidth:0, padding:"8px 10px", borderRight:"1px solid #eceff3" };
    const clamp = { display:"-webkit-box", WebkitLineClamp:3, WebkitBoxOrient:"vertical", overflow:"hidden", overflowWrap:"anywhere" };
    const mItem = (danger)=>({display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:4,font:"400 12px/16px Roboto",color:danger?"#D6392C":"#1f2937",cursor:"pointer"});
    const ico = {
      edit:<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 20h4L18.5 9.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4z" stroke="#1677FF" strokeWidth="2" strokeLinejoin="round"/></svg>,
      trash:<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="#D6392C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
      plus:<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#1677FF" strokeWidth="2.4" strokeLinecap="round"/></svg>,
      none:<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="#64748b" strokeWidth="2"/><path d="M6.5 17.5l11-11" stroke="#64748b" strokeWidth="2" strokeLinecap="round"/></svg>,
    };
    // one menu per row: edit / remove the reference, or mark the parameter as having no reference
    const moreMenu = (mid, items)=>(
      <span style={{position:"relative",flexShrink:0}}>
        <button type="button" disabled={locked} onClick={(ev)=>{ ev.stopPropagation(); window.__pbMenuRect = ev.currentTarget.getBoundingClientRect(); setSlotMenu(v=>v===mid?null:mid); }} title="Actions" style={{boxSizing:"border-box",height:24,display:"inline-flex",alignItems:"center",justifyContent:"center",gap:4,background:slotMenu===mid?"#EAF3FF":"#fff",border:"1px solid "+(slotMenu===mid?"#1677FF":"#d8dee6"),borderRadius:4,padding:"0 7px",font:"500 11px/16px Roboto",color:"#334155",cursor:"pointer",whiteSpace:"nowrap"}}>
          Action
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        {slotMenu===mid && ReactDOM.createPortal(
          <React.Fragment>
            <span onClick={()=>setSlotMenu(null)} style={{position:"fixed",inset:0,zIndex:9998}}></span>
            <div style={{position:"fixed",...(()=>{ const r=window.__pbMenuRect||{bottom:0,right:0,top:0}; const below=window.innerHeight-r.bottom>130; return below?{top:r.bottom+4}:{bottom:window.innerHeight-r.top+4}; })(),right:Math.max(8,window.innerWidth-((window.__pbMenuRect||{}).right||0)),zIndex:9999,minWidth:190,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 10px 24px rgba(15,23,42,.14)",padding:4,display:"flex",flexDirection:"column"}}>
              {items.map((it,ii)=>(
                <span key={ii} onClick={()=>{ setSlotMenu(null); it.on(); }} style={mItem(it.danger)} onMouseEnter={(e)=>e.currentTarget.style.background="#F5F7FA"} onMouseLeave={(e)=>e.currentTarget.style.background="transparent"}>{it.icon}{it.label}</span>
              ))}
            </div>
          </React.Fragment>, document.body
        )}
      </span>
    );
    const addBtn = (qi, k, active, name)=>(
      <button type="button" disabled={locked} onClick={()=>startSlot(qi,k)} title={active ? "Stop annotating" : "Annotate "+name+" from document"} aria-label="Add annotation"
        style={{flexShrink:0,width:24,height:24,display:"inline-flex",alignItems:"center",justifyContent:"center",padding:0,borderRadius:4,border:"1px solid "+(active?"#1677FF":"#bcd9ff"),background:active?"#1677FF":"#fff",cursor:locked?"default":"pointer"}}>
        {active
          ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth="2.8" strokeLinecap="round"/></svg>
          : <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#1677FF" strokeWidth="2.4" strokeLinecap="round"/></svg>}
      </button>
    );
    const annBtn = (qi,k,name)=>(
      <button type="button" disabled={locked} onClick={()=>startSlot(qi,k)} title={"Annotate "+name+" from document"} style={{flexShrink:0,boxSizing:"border-box",height:24,padding:"0 8px",display:"inline-flex",alignItems:"center",gap:4,background:"#fff",border:"1px solid #bcd9ff",borderRadius:4,font:"500 11px/16px Roboto",color:"#1677FF",cursor:locked?"default":"pointer",whiteSpace:"nowrap"}}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#1677FF" strokeWidth="2.6" strokeLinecap="round"/></svg>
        Ref
      </button>
    );
    const actCell = (children, extra)=>(<div style={{...cl,...extra,boxSizing:"border-box",gridColumn:4,padding:"6px 10px",display:"flex",justifyContent:"center",alignItems:"flex-start"}}>{children}</div>);
    return (
      <div style={{border:"1px solid #dfe4ea",borderRadius:4,overflow:"hidden",background:"#fff"}}>
        <div style={{display:hideDoc?"none":"grid",gridTemplateColumns:TG,background:"#F5F7FA",borderBottom:"1px solid #dfe4ea"}}>
          <div style={th}>Parameter</div><div style={{...th,display:hideDoc?"none":undefined}}>Document Name</div><div style={th}>Value Found</div><div style={th}></div><div style={{...th,borderRight:"none"}}></div>
        </div>
        {names.map((name0,k)=>{
          // a question's references share one parameter (e.g. First Name) — the document column says where each came from
          const disp = (j)=> j < (s.slotCount||0) ? (s.param || pbParamName([names[j]])) : names[j];
          const name = disp(k);
          const cont = k > 0 && disp(k-1) === name;
          const key = qi+"-"+k, allEntries = slotEntries(s, qi, k);
          const entries = focusTag ? allEntries.filter(en=>tagOf[en.id]===focusTag) : allEntries;
          if (focusTag && !entries.length) return null;
          if (hideDoc) return (
            <div key={k} style={{display:"flex",flexDirection:"column",gap:8,padding:cont?"0 10px 12px":"14px 10px 12px",borderTop:(!cont && k>0 && !focusTag)?"1px solid #E6EAF0":"none"}}>
              {!cont && (
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{flex:1,minWidth:0,font:"500 10px/14px Roboto",color:"#8a95a3",textTransform:"uppercase",letterSpacing:".04em"}}>{name}</span>
                  {!focusTag && (active
                    ? <button type="button" onClick={()=>onAnnotateMode && onAnnotateMode(false)} style={{border:"none",background:"transparent",padding:"2px 0",font:"500 12px/16px Roboto",color:"#D6392C",cursor:"pointer"}}>Cancel</button>
                    : <button type="button" disabled={locked} onClick={()=>startSlot(qi,k)} title={"Annotate "+name+" from the document"} style={{border:"none",background:"transparent",padding:"2px 0",font:"500 12px/16px Roboto",color:locked?"#a8b3c2":"#0E8F7E",cursor:locked?"default":"pointer",whiteSpace:"nowrap"}}>+ Ref</button>)}
                </div>
              )}
              {entries.map((en)=>{ const tg = tagOf[en.id]; const editing = editingSlot===en.id; return (
                <div key={en.id} onClick={(e)=>{ if (e.target.closest("button,textarea,input,[role=menu]")) return; tg && window.__pbFocusTag && window.__pbFocusTag(tg); }} title={tg?"Click to show in the document":undefined} style={{border:"1px solid "+(tg===focusTag?"#E2A700":"#e3e8ee"),borderRadius:6,background:editing?"#F5F9FF":"#fff",padding:"8px 10px",display:"flex",flexDirection:"row",alignItems:"center",gap:10,cursor:tg?"pointer":"default"}}>
                  <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {tg && <span style={{flexShrink:0,minWidth:18,height:16,padding:"0 5px",boxSizing:"border-box",borderRadius:8,background:"#E2A700",color:"#fff",font:"600 10px/16px Roboto",textAlign:"center"}}>{tg}</span>}
                    <span style={{flex:1,minWidth:0,font:"500 11px/15px Roboto",color:"#64748b",overflowWrap:"anywhere"}}>{(en.doc ? en.doc : name)+(en.page ? " · p."+en.page : "")}</span>
                  </div>
                  {editing ? (
                    <div style={{display:"flex",gap:6,alignItems:"flex-start"}}>
                      <textarea value={slotDraft} autoFocus rows={3} onChange={(ev)=>setSlotDraft(ev.target.value)} style={{flex:1,minWidth:0,boxSizing:"border-box",resize:"vertical",border:"1px solid #1677FF",borderRadius:4,padding:"5px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                      <div style={{display:"flex",flexDirection:"column",gap:4}}>
                        <button type="button" title="Save" disabled={!slotDraft.trim()} onClick={()=>{ if(!slotDraft.trim()) return; setSlotEdit(m=>({ ...m, [en.id]:slotDraft.trim() })); onLog && onLog({ action:"Reference edited", field:name, prev:en.t, next:slotDraft.trim() }); setEditingSlot(null); }} style={{width:26,height:26,display:"inline-flex",alignItems:"center",justifyContent:"center",background:slotDraft.trim()?"#1677FF":"#cbd5e1",border:"none",borderRadius:4,padding:0,cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
                        <button type="button" title="Cancel" onClick={()=>setEditingSlot(null)} style={{width:26,height:26,display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#fff",border:"1px solid #d8dee6",borderRadius:4,padding:0,cursor:"pointer"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                      </div>
                    </div>
                  ) : (
                    <div style={{font:"500 13px/18px Roboto",color:"#0f172a",overflowWrap:"anywhere",textWrap:"pretty"}}>{pbShortValue(en.t)}</div>
                  )}
                  </div>
                  <div style={{flexShrink:0}}>{!editing && moreMenu(en.id,[
                      { label:"Edit reference text", icon:ico.edit, on:()=>{ setSlotDraft(en.t); setEditingSlot(en.id); } },
                      { label:"Remove reference", icon:ico.trash, danger:true, on:()=>{ onLog && onLog({ action:"Annotation removed", field:name, prev:en.t }); en.remove(); } },
                    ])}</div>
                </div>
              ); })}
            </div>
          );
          const active = annotateOn && annotSub===qi && annotSlot===k;
          const noRef = isNoRef(s,qi,k);
          const setNoRef = (v)=>{ setNoRefSlot(m=>({ ...m, [key]:v })); if (active) startSlot(qi,k); onLog && onLog({ action: v ? "Marked no reference" : "No reference cleared", field:name }); };
          const SPAN = Math.max(1, noRef ? 1 : (entries.length ? entries.length + (active?1:0) : 1));
          const ANN_SPAN = SPAN - (active ? 1 : 0);
          const editingHere = entries.some(en=>en.id===editingSlot);
          const annCell = ANN_SPAN > 0 && !editingHere && (
            <div style={{gridColumn:5,gridRow:"1 / span "+ANN_SPAN,padding:"6px 8px",display:"flex",justifyContent:"center",alignItems:"flex-start",background:"#fff"}}>
              {!active && !cont && annBtn(qi,k,name)}
            </div>
          );
          const nameCell = (
            <div style={{...cl,gridColumn:1,gridRow:"1 / span "+SPAN}}>
              {!cont && <span title={name} style={{...clamp,color:active?"#1677FF":"#64748b",fontWeight:active?500:400}}>{name}</span>}
            </div>
          );
          const rowsOut = [];
          if (noRef && !active) rowsOut.push(
            <React.Fragment key="nr">
              <div style={{...cl,gridColumn:2,color:"#94a3b8",fontStyle:"italic"}}>No reference available</div>
              <div style={{...cl,gridColumn:3}}></div>
              {actCell(null)}
            </React.Fragment>);
          else if (!entries.length && !active) rowsOut.push(
            <React.Fragment key="empty">
              <div style={{...cl,gridColumn:2,color:"#94a3b8",fontStyle:"italic"}}>No reference</div>
              <div style={{...cl,gridColumn:3}}></div>
              {actCell(null)}
            </React.Fragment>);
          else entries.forEach((en,j)=>{ const bt = j ? {borderTop:"1px solid #f1f4f7"} : null; rowsOut.push(
              <React.Fragment key={en.id}>
                <div title={en.doc||undefined} style={{...cl,...bt,...(hideDoc?{display:"none"}:null),color:"#475569",gridColumn:2,background:editingSlot===en.id?"#F5F9FF":"#fff"}}><span style={clamp}>{en.doc || "—"}</span></div>
                {editingSlot===en.id ? (
                  <div style={{...bt,gridColumn:"3 / 6",background:"#F5F9FF",display:"flex",alignItems:"flex-start",gap:6,padding:"6px 8px",minWidth:0}}>
                    <textarea value={slotDraft} autoFocus rows={3} onChange={(ev)=>setSlotDraft(ev.target.value)} onKeyDown={(ev)=>{ if (ev.key==="Enter" && !ev.shiftKey) { ev.preventDefault(); (()=>{ if(!slotDraft.trim()) return; setSlotEdit(m=>({ ...m, [en.id]:slotDraft.trim() })); onLog && onLog({ action:"Reference edited", field:name, prev:en.t, next:slotDraft.trim() }); setEditingSlot(null); })(); } if (ev.key==="Escape") setEditingSlot(null); }}
                      style={{flex:1,minWidth:0,height:59,boxSizing:"border-box",resize:"vertical",border:"1px solid #1677FF",borderRadius:4,padding:"5px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                    <div style={{display:"flex",flexDirection:"column",gap:4,flex:"none"}}>
                      <button type="button" title="Save" aria-label="Save" disabled={!slotDraft.trim()} onClick={()=>{ if(!slotDraft.trim()) return; setSlotEdit(m=>({ ...m, [en.id]:slotDraft.trim() })); onLog && onLog({ action:"Reference edited", field:name, prev:en.t, next:slotDraft.trim() }); setEditingSlot(null); }} style={{width:26,height:26,display:"inline-flex",alignItems:"center",justifyContent:"center",background:slotDraft.trim()?"#1677FF":"#c9d6e6",border:"none",borderRadius:4,padding:0,cursor:slotDraft.trim()?"pointer":"not-allowed"}}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                      </button>
                      <button type="button" title="Cancel" aria-label="Cancel" onClick={()=>setEditingSlot(null)} style={{width:26,height:26,display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#fff",border:"1px solid #d8dee6",borderRadius:4,padding:0,cursor:"pointer"}}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
                      </button>
                    </div>
                  </div>
                ) : (
                  <React.Fragment>
                    <div title={en.t} style={{...cl,...bt,gridColumn:3,display:"flex",alignItems:"flex-start",gap:6,font:"500 12px/17px Roboto",color:"#0f172a",overflowWrap:"anywhere",textWrap:"pretty"}}>
                      {tagOf[en.id] && <span title={"Reference "+tagOf[en.id]+" — marked on the document"} style={{flexShrink:0,marginTop:1,minWidth:18,height:16,padding:"0 4px",boxSizing:"border-box",borderRadius:8,background:"#E2A700",color:"#fff",font:"600 10px/16px Roboto",textAlign:"center"}}>{tagOf[en.id]}</span>}
                      <span style={{minWidth:0}}>{pbShortValue(en.t)}</span>
                    </div>
                    <div style={{...cl,...bt,boxSizing:"border-box",gridColumn:4,padding:"6px 10px",display:"flex",justifyContent:"center",alignItems:"flex-start"}}>
                      {moreMenu(en.id,[
                        { label:"Edit reference text", icon:ico.edit, on:()=>{ setSlotDraft(en.t); setEditingSlot(en.id); } },
                        { label:"Remove reference", icon:ico.trash, danger:true, on:()=>{ onLog && onLog({ action:"Annotation removed", field:name, prev:en.t }); en.remove(); } },
                      ])}
                    </div>
                  </React.Fragment>
                )}
              </React.Fragment>); });
          if (active) rowsOut.push(
            <React.Fragment key="act">
              <div style={{...cl,gridColumn:"2 / 5",borderRight:"none",color:"#1677FF",background:"#F5F9FF",borderTop:(entries.length&&!noRef)?"1px solid #f1f4f7":"none",display:"flex",alignItems:"center",gap:10}}>
                <span style={{flex:1,minWidth:0}}>Select the line in the parsed document</span>
              </div>
              <div style={{gridColumn:5,padding:"6px 8px",display:"flex",justifyContent:"center",alignItems:"center",background:"#F5F9FF",borderTop:(entries.length&&!noRef)?"1px solid #f1f4f7":"none"}}>
                <button type="button" onClick={()=>startSlot(qi,k)} title="Stop annotating" style={{flexShrink:0,boxSizing:"border-box",height:24,padding:"0 10px",display:"inline-flex",alignItems:"center",background:"#fff",border:"1px solid #bcd9ff",borderRadius:4,font:"500 11px/16px Roboto",color:"#1677FF",cursor:"pointer"}}>Cancel</button>
              </div>
              
            </React.Fragment>);
          return <div key={k} style={{position:"relative",display:"grid",gridTemplateColumns:TG,borderTop:(k && !cont)?"1px solid #e5e9ef":"none"}}>{cont && <span style={{position:"absolute",top:0,left:"18%",right:72,borderTop:"1px solid #f1f4f7",pointerEvents:"none"}}></span>}{nameCell}{rowsOut}{annCell}</div>;
        })}
      </div>
    );
  };
  const [subOpen, setSubOpen] = useF(true);
  const status = subItems.every(s=>s.met) ? "Requirement Met" : "Requirement Unmet";
  // rule result follows its sub-criteria: all met → Met, any unmet → Unmet
  const statusFirst = React.useRef(true);
  React.useEffect(()=>{ const v = status==="Requirement Met" ? "Met" : "Unmet"; if (statusFirst.current) { statusFirst.current = false; if (v === row.matches) return; } onStatusChange && onStatusChange(v); }, [status]);
  const renderRef = (ref,idx,tag)=>(
    <div key={idx} style={{position:"relative",border:"1px solid "+(editingRef===idx?"#1677FF":"#e2e8f0"),background:editingRef===idx?"#fff":"#f8fafc",borderRadius:6,padding:compact?"8px 30px 8px 10px":"9px 34px 9px 11px",opacity:(locked&&editingRef!==idx)?0.45:1,pointerEvents:(locked&&editingRef!==idx)?"none":"auto",transition:"opacity .15s"}}>
      <span style={{position:"absolute",top:8,right:8,display:editingRef===idx?"none":"flex",alignItems:"center",gap:2}}>
        <span onClick={(e)=>{ e.stopPropagation(); const fk = pickedKeys[refKey(ref)] || ref.fieldKey; setEditingRef(idx); setRefDraft({ ...refPair(ref), source: srcEdits[refKey(ref)] || ref.source }); if (fk) { setEditMethod("doc"); onFocusRef && onFocusRef(fk); } else { setEditMethod("text"); onFocusRef && onFocusRef(null); } }} title="Edit annotated value" style={{cursor:"pointer",padding:4,borderRadius:4,lineHeight:0}}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M4 20h4l10-10-4-4L4 16v4z" stroke="#1677FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M14.5 5.5l4 4" stroke="#1677FF" strokeWidth="1.6" strokeLinecap="round"/></svg>
        </span>
        <span onClick={(e)=>{ e.stopPropagation(); removeRef(ref); }} title="Delete this reference" style={{cursor:"pointer",padding:4,borderRadius:4,lineHeight:0}}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="#D6392C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </span>
      </span>
      {editingRef===idx ? (
        <div style={{display:"flex",flexDirection:"column",gap:7,paddingRight:4}}>
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr)",gap:6}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
              <span title="Field name can't be changed" style={{justifySelf:"start",display:"inline-flex",alignItems:"center",gap:5,font:`500 ${compact?11:12}px/16px Roboto`,color:"#64748b"}}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="2" stroke="#64748b" strokeWidth="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#64748b" strokeWidth="2"/></svg>
              {refDraft.label}
            </span>
              <span style={{display:"inline-flex",gap:1,background:"#eef2f7",borderRadius:4,padding:1}}>
                <span onClick={()=>{ stopPicking(); setEditMethod("text"); onFocusRef && onFocusRef(pickedKeys[refKey(ref)] || ref.fieldKey || null); }} style={{cursor:"pointer",padding:"1px 7px",borderRadius:3,font:"500 11px/16px Roboto",background:editMethod==="text"?"#fff":"transparent",color:editMethod==="text"?"#1677FF":"#64748b",boxShadow:editMethod==="text"?"0 1px 1px rgba(15,23,42,.12)":"none",whiteSpace:"nowrap"}}>Type</span>
                <span onClick={()=>{ if (editMethod==="doc") return; if (refDraft.value) { const fk = pickedKeys[refKey(ref)] || ref.fieldKey; setEditMethod("doc"); onFocusRef && onFocusRef(fk || null); } else startPicking(); }} style={{cursor:"pointer",padding:"1px 7px",borderRadius:3,font:"500 11px/16px Roboto",background:editMethod==="doc"?"#fff":"transparent",color:editMethod==="doc"?"#1677FF":"#64748b",boxShadow:editMethod==="doc"?"0 1px 1px rgba(15,23,42,.12)":"none",whiteSpace:"nowrap"}}>From document</span>
              </span>
            </div>
            {editMethod==="text" ? (
              <input value={refDraft.value} onChange={(e)=>setRefDraft(d=>({ ...d, value:e.target.value }))} autoFocus
                style={{width:"100%",border:"1px solid #1677FF",borderRadius:4,padding:"6px 9px",font:`400 ${compact?12:13}px/18px Roboto`,color:"#0f172a",outline:"none",boxSizing:"border-box"}} />
            ) : (
              (picking || !refDraft.value) ? (
                <div onClick={picking?stopPicking:()=>startPicking()} style={{display:"flex",alignItems:"center",gap:6,border:"1px dashed #1677FF",background:picking?"#EAF3FF":"#f8fbff",borderRadius:4,padding:"8px 10px",cursor:"pointer"}}>
                  <span style={{font:"500 12px/16px Roboto",color:"#1677FF"}}>{picking ? "Select a line in the parsed document, then Confirm Selection (click here to stop)" : "Click here to annotate from the document"}</span>
                </div>
              ) : (
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{flex:1,minWidth:0,border:"1.5px dashed #1677FF",background:"#f8fbff",borderRadius:4,padding:"6px 10px"}}>
                    <span style={{font:`500 ${compact?13:14}px/19px Roboto`,color:"#0f172a",textWrap:"pretty"}}>{refDraft.value}</span>
                  </div>
                  <span onClick={()=>{ setRefDraft(d=>({ ...d, value:"" })); onFocusRef && onFocusRef(null); startPicking(true); }} title="Remove this value and annotate again" style={{flexShrink:0,cursor:"pointer",width:22,height:22,borderRadius:"50%",display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#fff",border:"1px solid #f3c1bc"}}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#D6392C" strokeWidth="2.6" strokeLinecap="round"/></svg>
                  </span>
                </div>
              )
            )}
            <span style={{display:"none"}}></span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button type="button" disabled={!refDraft.value.trim()} onClick={()=>{ const p=refPair(ref); const n={ label:p.label, value:refDraft.value.trim() }; if(!n.value) return; setRefEdits(m=>({ ...m, [refKey(ref)]:n })); if (refDraft.source && refDraft.source!==ref.source) setSrcEdits(m=>({ ...m, [refKey(ref)]:refDraft.source })); { const nk = pickedKeys[refKey(ref)]; if (nk && ref.fieldKey && nk!==ref.fieldKey) onRefKeyChange && onRefKeyChange(ref.fieldKey, nk); } onLog && onLog({ action:"Reference edited", field:n.label, prev:p.value, next:n.value, src:(refDraft.source||ref.source) }); closeEdit(); }}
              style={{background:refDraft.value.trim()?"#1677FF":"#c9d6e6",border:"none",borderRadius:4,padding:"5px 12px",font:"500 12px/16px Roboto",color:"#fff",cursor:refDraft.value.trim()?"pointer":"not-allowed"}}>Update</button>
            <span onClick={closeEdit} style={{font:"400 12px/16px Roboto",color:"#64748b",cursor:"pointer"}}>Cancel</span>
          </div>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:4}}>
          <span style={{display:"flex",alignItems:"center",gap:6,font:`500 ${compact?11:12}px/16px Roboto`,color:"#64748b"}}>{tag && <span style={{flexShrink:0,background:"#E2A700",color:"#fff",borderRadius:20,minWidth:16,height:16,padding:"0 4px",boxSizing:"border-box",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 10px/1 Roboto"}}>{tag}</span>}{refPair(ref).label}</span>
          <div style={{alignSelf:"stretch",font:`600 ${compact?13:14}px/19px Roboto`,color:"#0f172a",textWrap:"pretty"}}>{refPair(ref).value}</div>
        </div>
      )}
      {editingRef!==idx && <div style={{font:`400 ${compact?11:12}px/16px Roboto`,color:"#64748b",marginTop:6}}>Source : <span title={srcEdits[refKey(ref)] || ref.source} style={{color:"#1677FF",textDecoration:"underline",cursor:"pointer",whiteSpace:"nowrap"}}>{pbMidEllipsis(srcEdits[refKey(ref)] || ref.source)}</span></div>}
    </div>
  );
  const toggleSub = (i, v)=>{ const prev = subItems[i];
    if (prev.logic) { if (prev.answer === v) return; setSubOverride(m=>({ ...m, [i]:v })); onLog && onLog({ action:"Rule field changed", field:"Audit result", subRule:prev.label, prev:prev.answer, next:v }); return; }
    if (prev.met === v) return; setSubOverride(m=>({ ...m, [i]:v })); onLog && onLog({ action:"Sub-criterion changed", field:"Audit result", subRule:prev.label, prev:prev.met?"Met":"Unmet", next:v?"Met":"Unmet" }); };
  const [notes, setNotes] = useF("");
  React.useEffect(()=>{ setNotes(""); }, [row.indicator, row._focusQ]);
  const [statusOpen, setStatusOpen] = useF(false);
  const [docKey, setDocKey] = useF((row.docs && row.docs[0]) || "elig");
  const [zoomParsed, setZoomParsed] = useF(1);
  const [zoomOrig, setZoomOrig] = useF(1);
  const zClamp = (n)=>Math.min(3, Math.max(0.5, +n.toFixed(2)));
  const zoomBtn = { width:22, height:22, borderRadius:4, border:"1px solid #d8dee6", background:"#fff", cursor:"pointer", font:"500 13px/1 Roboto", color:"#334155" };
  const paneLabel = (text)=>({ font:"600 10px/14px Roboto", color:"#334155", letterSpacing:".04em", textTransform:"uppercase", background:"#eef2f7", borderRadius:4, padding:"2px 8px" });
  return (
    <div style={{background:"#fff",position:"relative",zIndex:6,margin:floating?0:(compact?"0 8px 10px":"0 14px 14px"),border:floating?"none":"1px solid #e6ebf1",borderTop:"none",borderRadius:floating?0:"0 0 10px 10px",boxShadow:floating?"none":"0 18px 40px rgba(15,23,42,.14), 0 4px 10px rgba(15,23,42,.05)"}}>
      <div style={{width:"100%",background:"#fff",borderRadius:floating?0:"0 0 10px 10px",overflow:"hidden"}}>
        <div style={{padding:compact?"12px 12px 14px":"18px 18px 20px",borderBottom:"1px solid #e2e8f0"}}>
          {(
          <React.Fragment>
          <div style={{marginBottom:compact?10:14}}>
            <PBSubCriteriaTable items={subItems} cardsOnly={!!row._focusTag} focusIdx={typeof row._focusQ==="number" ? row._focusQ : undefined} compact={compact} onToggle={toggleSub}
              addingIdx={annotateOn ? annotSub : null}
              onAddRef={locked ? null : (i)=>{ if (i!==null && subItems[i] && subItems[i].logic) { startSlot(i, firstEmptySlot(subItems[i], i)); return; } setAnnotSub(i); setAnnotSlot(null); onAnnotateMode && onAnnotateMode(i!==null, i); }}
              renderRefs={(s,si)=>{ if (s.logic) return renderSlots(s,si); const all = shownRefs.map((ref,idx)=>({ ref, idx })); const rs = pbRefsForSub(s, all.filter(x=>x.ref._auto), x=>x.ref._i).concat(all.filter(x=>!x.ref._auto && x.ref.sub===si)); return rs.length ? rs.map(({ref,idx},j)=>renderRef(ref,idx,(si+1)+String.fromCharCode(97+j))) : <span style={{font:"400 12px/17px Roboto",color:"#94a3b8"}}>No reference annotated</span>; }}
              extraRow={shownRefs.some(r=>!r._auto && (r.sub===undefined || r.sub===null)) ? (
                <div style={{display:"grid",gridTemplateColumns:"22px minmax(0,1fr) 118px",gap:10,padding:"10px 12px",borderTop:"1px solid #eceff3",alignItems:"start",background:"#fff"}}>
                  <div></div>
                  <span style={{font:"500 12px/17px Roboto",color:"#333"}}>Added references</span>
                  <div></div>
                  <div style={{gridColumn:"2 / -1",display:"flex",flexDirection:"column",gap:8,minWidth:0}}>{shownRefs.map((ref,idx)=>({ ref, idx })).filter(x=>!x.ref._auto && (x.ref.sub===undefined || x.ref.sub===null)).map(({ref,idx})=>renderRef(ref,idx))}</div>
                </div>
              ) : null} />
          </div>
          </React.Fragment>
          )}
        </div>
        <div style={{padding:compact?"12px":"18px",opacity:locked?0.45:1,pointerEvents:locked?"none":"auto",transition:"opacity .15s"}} aria-disabled={locked}>
          {typeof row._focusQ==="number" ? null : (
          <div style={{display:"flex",alignItems:"center",gap:8,position:"relative",flexWrap:"wrap"}}>
            <span style={{font:`400 ${compact?12:13}px/17px Roboto`,color:"#475569"}}>Audit Result :</span>
            <span style={{display:"inline-flex",alignItems:"center",gap:6,font:`500 ${compact?12:13}px/17px Roboto`,color:status==="Requirement Met"?"#2E9E4A":"#C0392B"}}>
              {status==="Requirement Met"
                ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#3E9F4A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                : <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 4l9 15H3l9-15z" stroke="#F04E23" strokeWidth="1.7" strokeLinejoin="round"/><rect x="11.2" y="9.5" width="1.6" height="4.6" rx=".8" fill="#F04E23"/><circle cx="12" cy="16.4" r=".95" fill="#F04E23"/></svg>}
              {status}
            </span>
            <span style={{font:`400 ${compact?11:12}px/16px Roboto`,color:"#94a3b8"}}>· based on sub-criteria</span>
          </div>)}
          <div style={{font:`500 ${compact?12:13}px/17px Roboto`,color:"#1a1a1a",margin:compact?"12px 0 6px":"16px 0 8px"}}>Rationale <span style={{color:"#D6392C"}}>*</span> <span style={{font:`400 ${compact?11:12}px/16px Roboto`,color:"#94a3b8"}}>(required)</span></div>
          <textarea value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Enter rationale for the change"
            style={{width:"100%",minHeight:compact?60:84,resize:"vertical",border:"1px solid #cbd5e1",borderRadius:4,padding:compact?"8px 10px":"10px 12px",font:`400 ${compact?12:13}px/17px Roboto`,color:"#0f172a",outline:"none",boxSizing:"border-box"}} />
          <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:compact?10:14,marginTop:compact?12:18}}>
            <span onClick={onClose} style={{font:`400 ${compact?12:13}px/17px Roboto`,color:"#64748b",cursor:"pointer"}}>Cancel</span>
            <button type="button" disabled={!notes.trim()} title={!notes.trim()?"Rationale is required":undefined}
              onClick={()=>{ if(!notes.trim()) return; onLog && onLog({ action: String(row.matches)===String(status) ? "Saved (status unchanged)" : "Status changed", saved:true, field: typeof row._focusQ==="number" && subItems[row._focusQ] ? subItems[row._focusQ].label : "Audit result", prev:row.matches, next:status, note:notes.trim() }); onClose && onClose(); }}
              style={{background:notes.trim()?"#1677FF":"#c9d6e6",border:"none",borderRadius:4,padding:compact?"7px 14px":"8px 18px",font:`500 ${compact?12:13}px/17px Roboto`,color:"#fff",cursor:notes.trim()?"pointer":"not-allowed"}}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PBAutomationLogView({ patient, onRefClick }) {
  const p = patient || {};
  const hd = {font:"500 11px/14px Roboto",color:"#64748b",padding:"8px 10px",background:"#f8fafc",border:"1px solid #e2e8f0",whiteSpace:"nowrap",textAlign:"left"};
  const td = {padding:"10px 10px",border:"1px solid #e2e8f0",font:"400 12px/16px Roboto",color:"#334155",whiteSpace:"nowrap"};
  const start = (p.auditDate||"07/18/25")+" "+(p.auditTime||"09:04 AM");
  const endAt = (mins)=>(p.auditDate||"07/18/25")+" 09:"+String(4+mins).padStart(2,"0")+" AM";
  const rows = [
    { ref:"REFB3"+(p.mrn||"0000").slice(-6)+"01", type:p.trigger||"Pre-Bill", stage:"Identify Records for Audit", name:p.name||"Patient", mrn:p.mrn||"—", ts:start, te:endAt(1), status:"completed", haltedAt:"—", reason:"—", action:"—" },
    { ref:"REFB3"+(p.mrn||"0000").slice(-6)+"02", type:p.trigger||"Pre-Bill", stage:"Collect Data for Audit", name:p.name||"Patient", mrn:p.mrn||"—", ts:endAt(1), te:endAt(3), status:"completed", haltedAt:"—", reason:"—", action:"—" },
    { ref:"REFB3"+(p.mrn||"0000").slice(-6)+"03", type:p.trigger||"Pre-Bill", stage:"Derive Audit Facts from Collected Data", name:p.name||"Patient", mrn:p.mrn||"—", ts:endAt(3), te:endAt(5), status:"completed", haltedAt:"—", reason:"—", action:"—" },
    { ref:"REFB3"+(p.mrn||"0000").slice(-6)+"04", type:p.trigger||"Pre-Bill", stage:"Validate Audit Information Against Rules", name:p.name||"Patient", mrn:p.mrn||"—", ts:endAt(5), te:endAt(7), status:p.met?"completed":"needs-attention", haltedAt:p.met?"—":"Download 485 order from HCHB", reason:p.met?"—":"Unable to fetch documentation for audit", action:p.met?"—":"Audit the record manually" },
  ];
  const AT_ICON = {
    completed: (window.__resources&&window.__resources.atCompleted)||"icons/at-completed.png",
    "needs-attention": (window.__resources&&window.__resources.atNeedsAttention)||"icons/at-needs-attention.png",
    "in-progress": (window.__resources&&window.__resources.atInProgress)||"icons/at-in-progress.png",
  };
  const AT_LABEL = { completed:"Complete", "needs-attention":"Incomplete", "in-progress":"In Progress" };
  const StatusIcon = ({ v }) => (
    <span style={{display:"inline-flex",alignItems:"center",gap:8,font:"400 13px/16px Roboto",color:"#333333"}}>
      <img src={AT_ICON[v]||AT_ICON.completed} alt="" style={{width:18,height:18,objectFit:"contain"}} />
      {AT_LABEL[v]||AT_LABEL.completed}
    </span>
  );
  return (
    <div style={{flex:1,overflow:"auto",padding:"20px 28px 32px"}}>
      <div style={{font:"600 18px/24px Roboto",color:"#0f172a"}}>Automation Log</div>
      <div style={{font:"400 13px/18px Roboto",color:"#3A424A",marginTop:8,marginBottom:16}}>Transaction Status of Pre-Bill Audit Workflows</div>
      <div style={{overflowX:"auto"}}>
        <table style={{borderCollapse:"collapse",width:"100%",minWidth:900}}>
          <thead><tr>{["Ref ID","MRN","Patient Name","Audit Type","Start Time","End Time","AT Status","Reason","Execution halted at","Action required","Rerun by"].map(h=><th key={h} style={hd}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r,i)=>(
            <tr key={i} style={{background:i%2===0?"#fff":"#fafafa"}}>
              <td style={{...td,color:"#1677FF",fontWeight:500,cursor:onRefClick?"pointer":"default"}} onClick={()=>onRefClick && onRefClick(r)}>{r.ref}</td>
              <td style={td}>{r.mrn}</td><td style={td}>{r.name}</td>
              <td style={td}>{r.type}</td>
              <td style={td}>{r.ts}</td>
              <td style={td}>{r.te}</td>
              <td style={td}><StatusIcon v={r.status} /></td>
              <td style={{...td,whiteSpace:"normal",maxWidth:260,color:r.status==="needs-attention"?"#D6392C":"#94a3b8"}}>{r.reason}</td>
              <td style={{...td,whiteSpace:"normal",maxWidth:220,color:r.status==="needs-attention"?"#334155":"#94a3b8"}}>{r.haltedAt}</td>
              <td style={{...td,whiteSpace:"normal",maxWidth:200,color:r.status==="needs-attention"?"#334155":"#94a3b8"}}>{r.action}</td>
              <td style={{...td,color:"#94a3b8"}}>—</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
function PBDetailDrawer({ row, onClose, onOpenLog, onResultChange, onAllVerified, onFlagsChange, preVerified, onSwitchAudit, instant }) {
  const r = row || {};
  PB_DOC_VARIANT = (r.met === false) ? "unmet" : "met";
  const [showOnlyUnmet, setRowFilter] = useF("all");
  const [reviewed, setReviewed] = useF({});
  const [flagged, setFlagged] = useF({});
  const flagCount = Object.keys(flagged).length;
  React.useEffect(()=>{ if (onFlagsChange) onFlagsChange(pbRowKey(r), flagCount); }, [flagCount]);
  const toggleFlag = (ind)=>setFlagged(m=>{ const n={...m}; if (n[ind]) delete n[ind]; else { n[ind]=true; setReviewed(rv=>{ const g={...rv}; delete g[ind]; return g; }); } return n; });
  const [selected, setSelected] = useF(null);
  const [reviewPrompt, setReviewPrompt] = useF(null);
  const [editRow, setEditRow] = useF(null);
  const [changedDocs, setChangedDocs] = useF([]);
  const [otherOpen, setOtherOpen] = useF(false);
  React.useEffect(()=>{ setOtherOpen(false); }, [reviewPrompt]);
  const [resolveNote, setResolveNote] = useF("");
  const [resolvedMap, setResolvedMap] = useF({});
  // switching audits from the header dropdown remounts in place: no slide-in,
  // just a short loader over the same drawer
  const [shown, setShown] = useF(!!instant);
  const [switching, setSwitching] = useF(!!instant);
  React.useEffect(()=>{ if (instant) { const t = setTimeout(()=>setSwitching(false), 650); return ()=>clearTimeout(t); } const t = requestAnimationFrame(()=>setShown(true)); return ()=>cancelAnimationFrame(t); }, []);
  const close = () => { setShown(false); setTimeout(()=>onClose&&onClose(), 260); };
  const toggleReviewed = (k)=>setReviewed(o=>{ const n={...o}; if (n[k]) delete n[k]; else { n[k]=true; setFlagged(f=>{ const g={...f}; delete g[k]; return g; }); } return n; });
  const stamp = ()=>{ const d=new Date(); const p=(n)=>String(n).padStart(2,"0"); const h=d.getHours(); return `${p(d.getMonth()+1)}/${p(d.getDate())}/${String(d.getFullYear()).slice(2)} ${p(h%12||12)}:${p(d.getMinutes())} ${h<12?"AM":"PM"}`; };
  const resolveRow = (row, note)=>setResolvedMap(m=>({ ...m, [row.indicator]: { by:"Fiona Gallagher", at:stamp(), note:(note||"").trim() } }));
  const activeDocs = selected ? (selected.docs||[]).map(k=>PB_DOCS[k]).filter(Boolean) : [];
  const compare = activeDocs.length > 1;
  const [resultOverride, setResultOverride] = useF({});
  const [annotSubIdx, setAnnotSubIdx] = useF(null);
  const [annotSlotIdx, setAnnotSlotIdx] = useF(null);
  const baseGroups = pbGroupsFor(r);
  const groups = React.useMemo(()=>baseGroups.map(g=>({ ...g, rows:g.rows.map(x=>resultOverride[x.indicator] ? { ...x, matches:resultOverride[x.indicator], source:"user", reviewSource:"user" } : x) })), [baseGroups, resultOverride]);
  const totalUnmet = groups.reduce((n,g)=>n+g.rows.filter(x=>x.matches==="Unmet").length,0);
  const tcUnmet = groups.find(g=>g.key==="TC").rows.filter(x=>x.matches==="Unmet").length;
  const allMet = totalUnmet === 0;
  // patient result follows every rule: all met → Met, any unmet → Unmet
  React.useEffect(()=>{ onResultChange && onResultChange(pbRowKey(r), allMet); }, [allMet]);
  // the grid's Reviewed checkbox marks every rule in this record as verified
  React.useEffect(()=>{
    if (!preVerified) return;
    const seed = {};
    pbFlattenIndicators(groups).forEach(x=>{ seed[x.indicator] = true; });
    setReviewed(seed);
    setFlagged({});
  }, [preVerified, r.mrn]);
  // seed the drawer's follow-up flags from the same default the grid badge uses
  React.useEffect(()=>{
    if (preVerified) return;
    const n = pbDefaultFlagCount(r);
    if (!n) return;
    const seed = {};
    pbFlattenIndicators(groups).filter(x=>x.matches==="Unmet").slice(0, n).forEach(x=>{ seed[x.indicator] = true; });
    setFlagged(seed);
  }, [r.mrn]);
  const [groupBy, setGroupBy] = useF("none");
  const shownGroups = groupBy === "document" ? pbGroupByDocument(groups)
    : groupBy === "function" ? pbGroupByFunction(groups)
    : groupBy === "none" ? [{ key:"ALL", label:"All audit rules", rows:pbFlattenIndicators(groups) }]
    : groups;
  const allVerified = React.useMemo(()=>{ const flat = pbFlattenIndicators(groups); return flat.length>0 && flat.every(x=>reviewed[x.indicator]); }, [reviewed, groups]);
  React.useEffect(()=>{ if (allVerified && onAllVerified) onAllVerified(pbRowKey(r)); }, [allVerified]);
  const [showAutoLog, setShowAutoLog] = useF(!!r._focusAutoLog);
  const [fullScreenDoc, setFullScreenDoc] = useF(false);
  const PBS = !!window.__PB_SHEET;
  const [docMode, setDocMode] = useF(PBS);
  const [docPanelOpen, setDocPanelOpen] = useF(true);
  const [docPos, setDocPos] = useF({ x:28, y:28 });
  const [focusQ, setFocusQ] = useF(null);
  const [focusAnno, setFocusAnno] = useF(null);
  React.useEffect(()=>{ setFocusAnno(null); }, [selected && selected.indicator, focusQ]);
  const [editPos, setEditPos] = useF({ x:346, y:30 });
  const [chip, setChip] = useF(null);
  const [reann, setReann] = useF(null);
  const [logOpen, setLogOpen] = useF(false);
  React.useEffect(()=>{ setReann(null); }, [selected && selected.indicator, focusQ]);
  const endReann = (tag)=>{ setReann(null); setFocusAnno(null); setTimeout(()=>{ window.__pbFocusTag && window.__pbFocusTag(tag); }, 280); };
  const [ruleAcc, setRuleAcc] = useF(false);
  const [tipEdit, setTipEdit] = useF(null);
  const [ansEdit, setAnsEdit] = useF(null);
  const [ansOv, setAnsOv] = useF({});
  React.useEffect(()=>{ setAnsEdit(null); }, [selected && selected.indicator, focusQ]);
  const [, bumpDoc] = useF(0);
  React.useEffect(()=>{ setTipEdit(null); }, [focusAnno, focusQ]);
  React.useEffect(()=>{
    if (!docMode || !selected || (typeof focusQ!=="number" && !focusAnno) || editRow || (reann && !reann.newKey)) { setChip(null); return; }
    const calc = ()=>{
      const host = document.querySelector("[data-pb-dochost]");
      const akey = reann ? reann.newKey : focusAnno;
      let el = null; if (host && akey) { el = Array.from(host.querySelectorAll("[data-pb-key]")).find(n=>n.getAttribute("data-pb-key")===akey) || null; }
      if (!el && host) el = host.querySelector("[data-pb-anno]");
      if (!host || !el) { setChip(null); return; }
      const hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.bottom < hr.top + 40 || r.top > hr.bottom - 20) { setChip(null); return; }
      const TW = 400; let nx = r.right - hr.left + 10; if (nx + TW > hr.width - 10) nx = Math.max(10, r.left - hr.left - TW - 10);
      const ny = Math.max(6, Math.min(hr.height - 200, r.top - hr.top - 10));
      setChip(c => c && Math.abs(c.x-nx)<1 && Math.abs(c.y-ny)<1 ? c : { x:nx, y:ny });
    };
    calc(); const iv = setInterval(calc, 250);
    return ()=>clearInterval(iv);
  }, [docMode, selected && selected.indicator, focusQ, focusAnno, !!editRow, reann && reann.newKey, !!reann]);
  React.useEffect(()=>{
    if (!docMode || !selected || typeof focusQ!=="number" || editRow) return;
    const first = pbAnnoGroup(selected, groups, focusQ)[0];
    if (first) { setFocusAnno(cur=>cur || first.key); setTimeout(()=>{ window.__pbFocusTag && window.__pbFocusTag(first.tag); }, 200); }
  }, [docMode, selected && selected.indicator, focusQ, !!editRow]);
  const openChipEdit = ()=>{
    let qi = focusQ, tag;
    if (focusAnno) { const m = pbHL(selected.indicator, groups)[focusAnno]; const tags = String(m||"").split(", ").filter(Boolean); tag = (typeof focusQ==="number" ? tags.find(t=>t.startsWith(String(focusQ+1))) : tags[0]) || tags[0]; if (tag) qi = parseInt(tag,10)-1; }
    if (typeof qi !== "number" || isNaN(qi)) qi = 0;
    setFocusQ(qi); setEditRow({ ...selected, _focusQ:qi, _focusTag: focusAnno ? tag : undefined });
  };
  const dragEdit = (e)=>{
    if (!docMode || PBS || e.target.closest("[data-nodrag]")) return;
    const sx=e.clientX, sy=e.clientY, ox=editPos.x, oy=editPos.y, host=e.currentTarget.closest("[data-pb-dochost]"), card=e.currentTarget.parentElement;
    const mv=(ev)=>{ const hw=host?host.clientWidth:1200, hh=host?host.clientHeight:800, cw=card?card.offsetWidth:360; setEditPos({ x:Math.max(0,Math.min(hw-cw,ox+ev.clientX-sx)), y:Math.max(0,Math.min(hh-80,oy+ev.clientY-sy)) }); };
    const up=()=>{ window.removeEventListener("mousemove",mv); window.removeEventListener("mouseup",up); document.body.style.userSelect=""; };
    document.body.style.userSelect="none"; window.addEventListener("mousemove",mv); window.addEventListener("mouseup",up);
  };
  React.useEffect(()=>{
    if (!editRow || !docMode) return;
    const t = setTimeout(()=>{
      const host = document.querySelector("[data-pb-dochost]"); const el = host && host.querySelector("[data-pb-anno]"); if (!host || !el) return;
      const hr = host.getBoundingClientRect(), r = el.getBoundingClientRect(), W = 360;
      let x = r.right - hr.left + 12; if (x + W > hr.width - 8) x = Math.max(8, r.left - hr.left - W - 12);
      const y = Math.max(8, Math.min(hr.height - 160, r.top - hr.top - 12));
      setEditPos({ x, y });
    }, 380);
    return ()=>clearTimeout(t);
  }, [editRow && editRow.indicator, editRow && editRow._focusQ, docMode]);
  const docMoved = React.useRef(false);
  const [barPos, setBarPos] = useF({});
  const dragBar = (e, key, def)=>{
    if (e.target.closest("[data-nodrag]")) return;
    docMoved.current = false;
    const sx = e.clientX, sy = e.clientY, cur = barPos[key] || def, ox = cur.x, oy = cur.y;
    const host = e.currentTarget.closest("[data-pb-dochost]"), el = e.currentTarget;
    const mv = (ev)=>{
      if (Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy) > 3) docMoved.current = true;
      const hw = host ? host.clientWidth : 1200, hh = host ? host.clientHeight : 800;
      setBarPos(m=>({ ...m, [key]: { x: Math.max(0, Math.min(hw - el.offsetWidth, ox + ev.clientX - sx)), y: Math.max(0, Math.min(hh - el.offsetHeight, oy + ev.clientY - sy)) } }));
    };
    const up = ()=>{ window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); document.body.style.userSelect=""; };
    document.body.style.userSelect="none";
    window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
  };
  const dragDoc = (e, force)=>{
    if (!force && e.target.closest("button")) return;
    docMoved.current = false;
    const sx = e.clientX, sy = e.clientY, ox = docPos.x, oy = docPos.y;
    const host = e.currentTarget.closest("[data-pb-dochost]"); const panel = force ? e.currentTarget : e.currentTarget.closest("[data-pb-docpanel]");
    const mv = (ev)=>{
      if (Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy) > 3) docMoved.current = true;
      const hw = host ? host.clientWidth : 1200, hh = host ? host.clientHeight : 800, pw = panel ? panel.offsetWidth : 460;
      setDocPos({ x: Math.max(0, Math.min(hw - pw, ox + ev.clientX - sx)), y: Math.max(0, Math.min(hh - 60, oy + ev.clientY - sy)) });
    };
    const up = ()=>{ window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); document.body.style.userSelect=""; };
    document.body.style.userSelect="none";
    window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
  };
  const [liveAnnotations, setLiveAnnotations] = useF({});
  const [annotateMode, setAnnotateMode] = useF(false);
  React.useEffect(()=>{ setAnnotateMode(false); }, [editRow && editRow.indicator]);
  React.useEffect(()=>{ setLiveAnnotations({}); }, [editRow && editRow.indicator]);
  const [pickTarget, setPickTarget] = useF(null);
  const [pickFocus, setPickFocus] = useF(null);
  const [keyRemap, setKeyRemap] = useF({});
  React.useEffect(()=>{ setPickTarget(null); setPickFocus(null); }, [editRow && editRow.indicator]);
  // In edit-reference pick mode a click only stages ONE highlighted selection;
  // it's applied to the reference when the auditor hits Confirm Selection.
  const onFieldClick = (key)=> pickTarget ? setLiveAnnotations(a=> a[key] ? {} : { [key]:1 }) : setLiveAnnotations(a=>{
    if (a[key]) { const rest={...a}; delete rest[key]; return rest; }
    return { ...a, [key]: Object.keys(a).length+1 };
  });
  const [confirmedRefs, setConfirmedRefs] = useF({});
  const [logEntries, setLogEntries] = useF([]);
  // every edit-panel action lands in the Audit Log, with or without a note
  const sessRef = React.useRef(0);
  React.useEffect(()=>{ if (editRow) sessRef.current = Date.now(); }, [editRow && editRow.indicator]);
  const addLog = (indicator, partial)=>setLogEntries(l=>[{ indicator, field:"—", prev:"—", next:"—", note:"", by:"Fiona Gallagher", at:stamp(), sid:sessRef.current, ...partial }, ...l]);
  const onConfirmAnnotations = (docLabel)=>{
    if (!editRow) return;
    if (pickTarget) {
      const key = Object.keys(liveAnnotations)[0];
      if (key) pickTarget(key);
      setPickTarget(null); setPickFocus(key || null); setAnnotateMode(false); setLiveAnnotations({});
      return;
    }
    const items = Object.keys(liveAnnotations).sort((a,b)=>liveAnnotations[a]-liveAnnotations[b]).map((key,i)=>{
      const [doc,field] = key.split(".");
      const f = (PB_DOC_FIELDS[doc]||{})[field];
      const label = field==="narrative" ? "Narrative" : (f ? f.label : field);
      const value = field==="narrative" ? "Left blank — no narrative text recorded" : (f ? f.value : "");
      const line = 12 + i*4;
      return { label, value, line: label + " - " + value, fieldKey:key, sub:annotSubIdx, slot:annotSlotIdx, text: label + " : " + value, source: `${docLabel}, line ${line}-${line+2}` };
    });
    setConfirmedRefs(m=>({ ...m, [editRow.indicator]: [ ...(m[editRow.indicator]||[]), ...items ] }));
    // a sub-field holds one line — end annotation once it's filled
    if (annotSlotIdx!==null) { setAnnotateMode(false); setAnnotSubIdx(null); setAnnotSlotIdx(null); }
    items.forEach(it=>addLog(editRow.indicator, { action:"Annotation added", field:it.label, next:it.value, src:it.source }));
    setLiveAnnotations({});
  };
  const onRemoveRef = (indicator, idx)=> setConfirmedRefs(m=>({ ...m, [indicator]: (m[indicator]||[]).filter((_,i)=>i!==idx) }));
  window.__pbFocusTag = docMode && (editRow || selected) ? (tag)=>{
    const map = pbHL((editRow||selected).indicator, groups);
    const key = Object.keys(map).find(k=>String(map[k]).split(", ").includes(tag));
    if (!key) return;
    setFocusAnno(key);
    setTimeout(()=>{
      const host = document.querySelector("[data-pb-dochost]");
      const el = host && Array.from(host.querySelectorAll("[data-pb-key]")).find(n=>n.getAttribute("data-pb-key")===key); if (!el) return;
      let sc = el.parentElement; while (sc && sc !== host) { const st = getComputedStyle(sc); if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight+2) break; sc = sc.parentElement; }
      if (sc && sc !== host) sc.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 90), behavior:"smooth" });
    }, 120);
  } : null;
  PB_REMAPS = keyRemap;
  PB_FOCUS_ANNO = docMode ? ((reann && reann.newKey) || focusAnno) : null;
  PB_SET_ANNO = docMode ? (k)=>setFocusAnno(v=>v===k ? null : k) : null;
  PB_FOCUS_Q = docMode ? (editRow && typeof editRow._focusQ==="number" ? editRow._focusQ : (selected ? focusQ : null)) : null;
  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,display:"flex"}}>
      <style>{".pb-thin-scroll{scrollbar-width:thin;scrollbar-color:#c3cbd6 transparent}.pb-thin-scroll::-webkit-scrollbar{width:3px;height:3px}.pb-thin-scroll::-webkit-scrollbar-track{background:transparent}.pb-thin-scroll::-webkit-scrollbar-thumb{background:#c3cbd6;border-radius:3px}.pb-thin-scroll::-webkit-scrollbar-corner{background:transparent}"}</style>
      <div onClick={close} style={{position:"absolute",inset:0,background:"rgba(15,23,42,.45)",opacity:shown?1:0,transition:instant?"none":"opacity .26s ease"}} />
      <div style={{position:"relative",marginLeft:"auto",width:window.__PB_SHEET?"100%":"99vw",height:"100%",background:"#fff",display:"flex",flexDirection:"column",boxShadow:window.__PB_SHEET?"0 -10px 36px rgba(0,0,0,.28)":"-8px 0 30px rgba(0,0,0,.15)",transform:shown?"translate(0,0)":(window.__PB_SHEET?"translateY(100%)":"translateX(100%)"),transition:(instant&&shown&&switching)?"none":"transform .3s cubic-bezier(.22,.61,.36,1)"}}>
        {switching && (
          <div style={{position:"absolute",inset:0,zIndex:50,background:"rgba(255,255,255,.92)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12}}>
            <svg width="34" height="34" viewBox="0 0 50 50"><circle cx="25" cy="25" r="20" fill="none" stroke="#e2e8f0" strokeWidth="4"/><circle cx="25" cy="25" r="20" fill="none" stroke="#1677FF" strokeWidth="4" strokeLinecap="round" strokeDasharray="40 126"><animateTransform attributeName="transform" type="rotate" from="0 25 25" to="360 25 25" dur="0.8s" repeatCount="indefinite"/></circle></svg>
            <span style={{font:"400 13px/18px Roboto",color:"#475569"}}>Loading audit {pbAuditLabel(r)}…</span>
          </div>
        )}
        {!fullScreenDoc && PBS && (
          <div style={{height:56,flexShrink:0,display:"flex",alignItems:"center",gap:14,padding:"0 18px 0 22px",background:"#fff",borderBottom:"1px solid #E3E8EF",color:"#333333"}}>
            <span style={{width:32,height:32,borderRadius:"50%",background:"rgba(52,71,169,.16)",color:"#333333",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 12px/16px Roboto",flexShrink:0}}>{String(r.name||"P").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span>
            <span style={{display:"flex",flexDirection:"column",minWidth:0}}>
              <span style={{font:"600 15px/18px Roboto",color:"#333333",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.name || "Patient"}</span>
              <span style={{font:"400 12px/15px Roboto",color:"#5F6B7C",whiteSpace:"nowrap"}}>{r.mrn} · SOC {r.soc} · {r.branch}</span>
            </span>
            <span style={{display:"inline-flex",alignItems:"center",gap:7,height:26,padding:"0 12px",borderRadius:13,background:allMet?"#DDF3E8":"#FBE4E0",color:allMet?"#0F7A55":"#B83A27",font:"600 12px/16px Roboto",whiteSpace:"nowrap"}}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">{allMet ? <path d="M5 12.5l4.5 4.5L19 7.5"/> : <path d="M6 6l12 12M18 6L6 18"/>}</svg>
              {allMet ? "Requirements met" : totalUnmet+" unmet"}
            </span>
            <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
              <span style={{position:"relative",display:"inline-flex",alignItems:"center",gap:8,height:32,borderRadius:8,background:"rgba(52,71,169,.12)",padding:"0 12px",font:"500 12.5px/16px Roboto",color:"#333333",whiteSpace:"nowrap",minWidth:0,maxWidth:260}}>
                <span style={{overflow:"hidden",textOverflow:"ellipsis",minWidth:0}}>{r.auditDate || "07/18/25"} · {r.auditTime || "09:04 AM"} · {r.trigger || "Pre-Bill"}</span> <span style={{fontSize:9,opacity:.7,flexShrink:0}}>▾</span>
                <select value={pbRowKey(r)} onChange={(e)=>{ const nx = pbAuditsFor(r).find(x=>pbRowKey(x)===e.target.value); if (nx && onSwitchAudit) onSwitchAudit(nx); }} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,cursor:"pointer",border:"none"}}>
                  {pbAuditsFor(r).length ? pbAuditsFor(r).map(x=>(<option key={pbRowKey(x)} value={pbRowKey(x)}>{pbAuditLabel(x)}</option>)) : <option value={pbRowKey(r)}>{pbAuditLabel(r)}</option>}
                </select>
              </span>
              <span style={{display:"inline-flex",background:"rgba(52,71,169,.12)",borderRadius:8,padding:2}}>
                {[["Document",true]].map(([lb,v])=>(
                  <button key={lb} type="button" onClick={()=>{ setDocMode(v); setDocPanelOpen(true); setShowAutoLog(false); setLogOpen(false); }} style={{height:28,padding:"0 14px",border:"none",borderRadius:6,cursor:"pointer",font:"500 12.5px/16px Roboto",background:(docMode===v && !showAutoLog && !logOpen)?"#fff":"transparent",boxShadow:(docMode===v && !showAutoLog && !logOpen)?"0 1px 3px rgba(52,71,169,.28)":"none",color:"#333333"}}>{lb}</button>
                ))}
                <button type="button" onClick={()=>{ setShowAutoLog(false); setLogOpen(true); setEditRow(null); }} style={{height:28,padding:"0 14px",border:"none",borderRadius:6,cursor:"pointer",font:"500 12.5px/16px Roboto",background:logOpen?"#fff":"transparent",boxShadow:logOpen?"0 1px 3px rgba(52,71,169,.28)":"none",color:"#333333"}}>Audit Log</button>
              </span>
              <span onClick={close} title="Close" style={{width:32,height:32,borderRadius:8,display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer",background:"rgba(52,71,169,.12)"}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#333333" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
              </span>
            </div>
          </div>
        )}
        {!fullScreenDoc && !PBS && <div style={{height:window.__PB_SHEET?60:72,boxShadow:"0 4px 4px rgba(0,0,0,0.06)",display:"flex",alignItems:"center",padding:"0 24px",flexShrink:0,gap:14}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#3F7EA1"/></svg>
          <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",textTransform:"capitalize"}}>{r.name || "Patient"} - {r.mrn}</span>
          <span style={{font:"500 20px/24px Roboto",color:"rgba(0,0,0,.75)",marginLeft:20}}>SOC : {r.soc}</span>
          <span style={{display:"inline-flex",alignItems:"center",gap:8,background:allMet?"#2E9E4A":"#D6392C",color:"#fff",borderRadius:20,padding:"6px 14px",font:"500 13px/16px Roboto",marginLeft:16,whiteSpace:"nowrap"}}>{allMet ? "✓ Pre-bill Requirement Met" : "✕ Pre-bill Requirement Unmet"}</span>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:11}}>
            <span style={{font:"400 16px/24px Roboto",color:"rgba(0,0,0,.75)"}}>Audit :</span>
            <span style={{position:"relative",display:"inline-flex",alignItems:"center",gap:8,borderRadius:6,boxShadow:"inset 0 0 0 1px #1677FF",padding:"2px 16px",font:"400 14px/22px Roboto",color:"#1677FF"}}>
              {r.auditDate || "07/18/25"} · {r.auditTime || "09:04 AM"} — {r.trigger || "Pre-Bill"} <span style={{fontSize:10}}>▾</span>
              <select value={pbRowKey(r)} onChange={(e)=>{ const nx = pbAuditsFor(r).find(x=>pbRowKey(x)===e.target.value); if (nx && onSwitchAudit) onSwitchAudit(nx); }} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,cursor:"pointer",border:"none"}}>
                {pbAuditsFor(r).length ? pbAuditsFor(r).map(x=>(<option key={pbRowKey(x)} value={pbRowKey(x)}>{pbAuditLabel(x)}</option>)) : <option value={pbRowKey(r)}>{pbAuditLabel(r)}</option>}
              </select>
            </span>
            <button type="button" onClick={()=>{ setDocMode(v=>!v); setDocPanelOpen(true); }} title="Work inside the document — questions, references and edit float over it" style={{display:"inline-flex",alignItems:"center",gap:7,borderRadius:6,border:"1px solid "+(docMode?"#1677FF":"#CFCFCF"),background:docMode?"#1677FF":"#fff",color:docMode?"#fff":"#334155",padding:"3px 14px",font:"500 14px/22px Roboto",cursor:"pointer",whiteSpace:"nowrap"}}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              Document mode
            </button>
            <span onClick={close} style={{cursor:"pointer",fontSize:22,color:"#333",marginLeft:14}}>✕</span>
          </div>
        </div>}

        {(fullScreenDoc || PBS) ? null : !showAutoLog ? (
          <div style={{display:"flex",alignItems:"flex-end",padding:"8px 24px 0",background:"#fff",flexShrink:0}}>
            <button onClick={()=>setShowAutoLog(false)} style={{appearance:"none",WebkitAppearance:"none",outline:"none",boxShadow:"none",background:"#fff",border:"1px solid #CFCFCF",borderBottom:"none",borderRadius:"6px 6px 0 0",cursor:"pointer",padding:"9px 18px",font:"500 14px/18px Roboto",color:"#1677FF",marginRight:4,marginBottom:-1,position:"relative",zIndex:2}}>Pre Bill Audit</button>
            <a href="#" onClick={(e)=>{e.preventDefault(); setShowAutoLog(true);}} style={{marginLeft:"auto",marginBottom:10,font:"400 13px/16px Roboto",color:"#1677FF",textDecoration:"none",cursor:"pointer"}}>Automation Log</a>
          </div>
        ) : (
          <div style={{padding:"8px 24px 0",flexShrink:0}}>
            <a href="#" onClick={(e)=>{e.preventDefault(); setShowAutoLog(false);}} style={{display:"inline-flex",alignItems:"center",gap:6,font:"400 13px/18px Roboto",color:"#1677FF",textDecoration:"none",marginBottom:8,paddingBottom:6}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke="#1677FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Back to Patient Information
            </a>
            <div style={{display:"flex",alignItems:"flex-end",position:"relative"}}>
              <div style={{background:"#fff",border:"1px solid #CFCFCF",borderBottom:"none",borderRadius:"6px 6px 0 0",padding:"9px 18px",font:"500 14px/18px Roboto",color:"#1677FF",marginBottom:-1,position:"relative",zIndex:2}}>Automation Log</div>
            </div>
          </div>
        )}

        {showAutoLog ? (
          <div style={{flex:1,overflow:"hidden",margin:PBS?0:"0 24px 24px",border:PBS?"none":"1px solid #CFCFCF",borderRadius:PBS?0:"0 0 6px 6px",display:"flex",flexDirection:"column"}}>
            <PBAutomationLogView patient={r} onRefClick={()=>{ if (onOpenLog) { onOpenLog(r.name); close(); } }} />
          </div>
        ) : (
        <div data-pb-dochost="" style={{flex:1,overflow:"hidden",display:"flex",position:"relative",margin:(fullScreenDoc||PBS)?0:"0 24px 24px",padding:fullScreenDoc?0:(PBS?"0":16),gap:PBS?0:24,border:(fullScreenDoc||PBS)?"none":"1px solid #CFCFCF",borderRadius:(fullScreenDoc||PBS)?0:"0 0 6px 6px",background:PBS?"#DDE3EC":undefined}}>
          {!fullScreenDoc && docMode && (
            <div className="pb-thin-scroll" style={PBS ? {position:"relative",width:480,flexShrink:0,background:"#F3F5F9",borderRight:"1px solid #DCE2EA",overflowY:editRow?"hidden":"auto",overflowX:"hidden",display:"flex",flexDirection:"column",gap:12,padding:"0 16px 24px",zIndex:5,opacity:editRow?0:1,pointerEvents:editRow?"none":"auto",transition:"width .28s ease, opacity .2s ease"} : {position:"absolute",top:68,left:30,bottom:20,width:300,zIndex:30,overflowY:"auto",overflowX:"hidden",display:"flex",flexDirection:"column",gap:10,paddingRight:4}}>
              {PBS && (
                <div style={{position:"sticky",top:0,zIndex:3,background:"#F3F5F9",margin:"0 -16px",padding:"20px 24px 14px",display:"flex",alignItems:"baseline",gap:8}}>
                  <span style={{font:"700 11px/14px Roboto",letterSpacing:".08em",textTransform:"uppercase",color:"#14233A"}}>Audit rules</span>
                  <span style={{font:"400 12px/16px Roboto",color:"#7A8BA3"}}>{pbFlattenIndicators(groups).length} · {totalUnmet} unmet</span>
                </div>
              )}
              {pbFlattenIndicators(groups).map((row)=>{
                const res = resultOverride[row.indicator] || row.matches;
                const sel = selected && selected.indicator===row.indicator;
                const qs = pbSubCriteriaFor(row);
                return (
                  <div key={row.indicator} style={{flexShrink:0,background:"#fff",border:PBS?"1px solid "+(sel?"#0E8F7E":"#E3E8EF"):"1px solid "+(sel?"#1677FF":"#d8dee6"),boxShadow:PBS?(sel?"0 0 0 3px rgba(14,143,126,.14)":"0 1px 2px rgba(15,27,45,.04)"):(sel?"0 0 0 2px rgba(22,119,255,.18), 0 8px 20px rgba(15,23,42,.16)":"0 4px 12px rgba(15,23,42,.12)"),borderRadius:PBS?12:8,overflow:"hidden"}}>
                    <div onClick={()=>{ if (sel && focusQ===null) setSelected(null); else { setSelected(row); setFocusQ(null); } }} title="Click to highlight all of this rule's values in the document" style={{display:"flex",alignItems:"center",gap:12,padding:PBS?"16px 14px 12px 16px":"8px 8px 8px 10px",cursor:"pointer",background:sel&&focusQ===null?(PBS?"#EEF7F5":"#F5F9FF"):"#fff",borderBottom:qs.length&&!PBS?"1px solid #eef1f5":"none"}}>
                      <span style={{flex:1,minWidth:0,font:PBS?"600 14px/20px Roboto":"500 12px/16px Roboto",color:PBS?"#14233A":"#334155",overflowWrap:"anywhere",textWrap:"pretty"}}>{row.indicator}</span>
                      <PBMatchPill value={res} source={row.reviewSource} />
                    </div>
                    {qs.map((q,qi)=>{
                      const qsel = sel && focusQ===qi;
                      return (
                      <div key={qi} onClick={()=>{ if (qsel) { setSelected(null); setFocusQ(null); } else { setSelected(row); setFocusQ(qi); } }} title="Click to highlight this question's annotation" style={{display:"flex",alignItems:"center",gap:10,padding:PBS?"10px 14px 10px 16px":"6px 8px 6px 10px",margin:PBS?"0 16px":0,borderRadius:PBS?8:0,borderTop:(qi&&PBS)?"1px solid #E6EAF0":"none",cursor:"pointer",background:qsel?(PBS?"#DDF0EC":"#F5F9FF"):"#fff",boxShadow:qsel?"inset 3px 0 0 "+(PBS?"#0E8F7E":"#1677FF"):"none"}}>
                        <span style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:3}}>
                          <span style={{font:PBS?"400 13px/19px Roboto":"400 12px/16px Roboto",color:"#475569",overflowWrap:"anywhere",textWrap:"pretty"}}>{q.label}</span>
                          {PBS && <span title={pbQWhy(row, groups, qi, q)} style={{font:"400 11.5px/16px Roboto",color:q.met?"#6B8F7B":"#B5655A",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",textWrap:"pretty"}}>{pbQWhy(row, groups, qi, q)}</span>}
                        </span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}} aria-label={q.met?"Met":"Unmet"}><title>{q.met?"Met":"Unmet"}</title>{q.met ? <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#2E9E4A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/> : <path d="M6 6l12 12M18 6L6 18" stroke="#D6392C" strokeWidth="2.4" strokeLinecap="round"/>}</svg>
                        
                      </div>
                    ); })}
                    {PBS && <div style={{height:6}}></div>}
                  </div>
                );
              })}
            </div>
          )}
          {!fullScreenDoc && docMode && !logOpen && chip && selected && !editRow && typeof focusQ==="number" && (()=>{
            const items = pbAnnoGroup(selected, groups, focusQ);
            if (!items.length) return null;
            const q = pbSubCriteriaFor(selected)[focusQ] || {};
            const pname = q.param || pbParamName(q.slotLabels || [q.label]);
            if (reann && reann.newKey) {
              const oi = reann.key.indexOf("."), of_ = (PB_DOC_FIELDS[reann.key.slice(0,oi)]||{})[reann.key.slice(oi+1)];
              const ni = reann.newKey.indexOf("."), nf = (PB_DOC_FIELDS[reann.newKey.slice(0,ni)]||{})[reann.newKey.slice(ni+1)];
              const canSave = reann.draft.trim() && reann.note.trim();
              const save = ()=>{ if (!canSave) return;
                const oInf = pbLineInfo(reann.key), nInf = pbLineInfo(reann.newKey);
                addLog(selected.indicator, { sid:null, type:"Unlinked & re-annotated", tag:reann.tag, line:pbLineText(oInf)+" → "+pbLineText(nInf), subRule:q.label, action:"Annotation changed", field:pname, prev:oInf.label+" "+oInf.value, next:reann.draft.trim(), note:reann.note.trim() });
                setKeyRemap(m=>({ ...m, [selected.indicator]:{ ...(m[selected.indicator]||{}), [reann.key]:reann.newKey } }));
                endReann(reann.tag); };
              return (
                <div style={{position:"absolute",left:chip.x,top:chip.y,zIndex:35,width:400,background:"#fff",border:"1px solid #E3E8EF",borderRadius:10,boxShadow:"0 14px 34px rgba(15,27,45,.22)",padding:"10px 12px 10px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 2px 8px"}}>
                    <span style={{minWidth:18,height:16,padding:"0 5px",boxSizing:"border-box",borderRadius:8,background:"#E2A700",color:"#fff",font:"600 10px/16px Roboto",textAlign:"center"}}>{reann.tag}</span>
                    <span style={{flex:1,minWidth:0,font:"500 12px/16px Roboto",color:"#334155"}}>Change annotation · {pname}</span>
                  </div>
                  <div style={{font:"500 11px/14px Roboto",color:"#8a95a3",marginBottom:6}}>New value</div>
                  <textarea autoFocus value={reann.draft} rows={2} onChange={ev=>setReann({ ...reann, draft:ev.target.value })} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #3547B8",borderRadius:6,padding:"6px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                  <div style={{font:"500 11px/14px Roboto",color:"#8a95a3",margin:"10px 0 6px"}}>Rationale <span style={{color:"#D6392C"}}>*</span></div>
                  <textarea value={reann.note} rows={2} placeholder="Why is this annotation being changed?" onChange={ev=>setReann({ ...reann, note:ev.target.value })} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #d8dee6",borderRadius:6,padding:"6px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                  <div style={{display:"flex",justifyContent:"flex-end",gap:6,marginTop:8}}>
                    <button type="button" onClick={()=>endReann(reann.tag)} title="Cancel" style={{width:28,height:28,border:"1px solid #d8dee6",borderRadius:6,background:"#fff",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                    <button type="button" onClick={save} disabled={!canSave} title="Save" style={{width:28,height:28,border:"none",borderRadius:6,background:canSave?"#3547B8":"#cbd5e1",cursor:canSave?"pointer":"default",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
                  </div>
                </div>
              );
            }
            return (
              <div style={{position:"absolute",left:chip.x,top:chip.y,zIndex:35,width:400,background:"#fff",border:"1px solid #E3E8EF",borderRadius:10,boxShadow:"0 14px 34px rgba(15,27,45,.22)",padding:"10px 12px 8px"}}>
                {!tipEdit && (()=>{ const ak = selected.indicator+"|"+focusQ; const ok = typeof q.met==="boolean" ? q.met : !!(q.pass && q.answer!=null && q.pass.includes(ansOv[ak]!=null?ansOv[ak]:q.answer)); const ans = ansOv[ak] != null ? ansOv[ak] : String(q.answer != null ? q.answer : (q.value != null ? q.value : "—")); const editing = ansEdit && ansEdit.k===ak; return (
                  <div style={{margin:"-10px -12px 8px",background:"#EEF2F9",borderBottom:"1px solid #D9E0EC",borderRadius:"10px 10px 0 0"}}>
                    <div style={{padding:"12px 14px 12px"}}>
                    <div style={{font:"500 12.5px/18px Roboto",color:"#334155",overflowWrap:"anywhere",textWrap:"pretty"}}>{q.label}</div>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginTop:8}}>
                      {editing ? (
                        <React.Fragment>
                          {q.options ? (
                            <select value={ansEdit.v} onChange={ev=>setAnsEdit({ k:ak, v:ev.target.value })} style={{flex:1,minWidth:0,height:26,border:"1px solid #3547B8",borderRadius:6,padding:"0 6px",font:"500 12px/16px Roboto",color:"#0f172a",background:"#fff",outline:"none"}}>{q.options.map(o=><option key={o} value={o}>{o}</option>)}</select>
                          ) : (
                            <input value={ansEdit.v} onChange={ev=>setAnsEdit({ k:ak, v:ev.target.value })} style={{flex:1,minWidth:0,height:26,boxSizing:"border-box",border:"1px solid #3547B8",borderRadius:6,padding:"0 8px",font:"500 12px/16px Roboto",color:"#0f172a",outline:"none"}} />
                          )}
                          <button type="button" onClick={()=>setAnsEdit(null)} title="Cancel" style={{width:24,height:24,border:"1px solid #d8dee6",borderRadius:6,background:"#fff",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                          <button type="button" onClick={()=>{ if (ansEdit.v.trim()) setAnsOv(m=>({ ...m, [ak]:ansEdit.v.trim() })); setAnsEdit(null); }} title="Save" style={{width:24,height:24,border:"none",borderRadius:6,background:"#3547B8",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
                        </React.Fragment>
                      ) : (
                        <React.Fragment>
                          <span style={{minWidth:0,display:"inline-flex",alignItems:"center",height:26,padding:"0 12px",borderRadius:13,background:ok?"#fff":"#fff",border:"1.5px solid "+(ok?"#2E9E4A":"#D6392C"),color:ok?"#1B6B32":"#B3261E",font:"600 13px/18px Roboto",boxSizing:"border-box",overflowWrap:"anywhere"}}>{ans}</span>
                          <button type="button" onClick={()=>setAnsEdit({ k:ak, v:ans })} title="Edit answer" style={{width:24,height:24,border:"none",background:"transparent",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3547B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5z"/></svg></button>
                        </React.Fragment>
                      )}
                    </div>
                    </div>
                  </div>
                ); })()}
                {items.filter(it=>!tipEdit || (it.key===tipEdit.key && it.tag===tipEdit.tag)).map((it)=>{ const on = it.key===focusAnno; return (
                  <div key={it.tag+it.key} onClick={()=>{ setFocusAnno(it.key); window.__pbFocusTag && window.__pbFocusTag(it.tag); }} style={{display:"grid",gridTemplateColumns:"auto 1fr auto",columnGap:8,alignItems:"center",padding:"7px 4px",borderTop:"1px solid #F1F4F8",cursor:"pointer"}}>
                    <span style={{minWidth:18,height:16,padding:"0 5px",boxSizing:"border-box",borderRadius:8,background:on?"#E2A700":"#E5E8ED",color:on?"#fff":"#8794A6",font:"600 10px/16px Roboto",textAlign:"center"}}>{it.tag}</span>
                    <span style={{minWidth:0,font:on?"600 12px/16px Roboto":"400 12px/16px Roboto",color:on?"#0F1B2D":"#94A3B8",overflowWrap:"anywhere"}}>{it.label}</span>
                    <span style={{display:"inline-flex",alignItems:"center",gap:8,justifySelf:"end"}}>
                      {tipEdit ? null : <span title={String(it.full)} style={{font:on?"600 12px/16px Roboto":"400 12px/16px Roboto",color:on?"#0F1B2D":"#94A3B8",textAlign:"right",overflowWrap:"anywhere",display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden",maxWidth:190}}>{String(it.full)}</span>}
                      {on && !tipEdit && <button type="button" onClick={(ev)=>{ ev.stopPropagation(); setReann({ key:it.key, tag:it.tag, newKey:null }); }} title="Change annotation — pick another line" style={{width:22,height:22,border:"none",background:"transparent",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3547B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg></button>}
                      {on && !tipEdit && <button type="button" onClick={(ev)=>{ ev.stopPropagation(); setTipEdit({ key:it.key, tag:it.tag, draft:String(it.full), note:"" }); }} title="Edit" style={{width:22,height:22,border:"none",background:"transparent",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3547B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5z"/></svg></button>}
                    </span>
                  </div>
                ); })}
                {tipEdit && (()=>{ const it = items.find(x=>x.key===tipEdit.key && x.tag===tipEdit.tag); if (!it) return null; const save = ()=>{ const v = tipEdit.draft.trim(); if (!v || !tipEdit.note.trim()) return; if (v===String(it.full)) { setTipEdit(null); return; }
                    const i = it.key.indexOf("."), f = (PB_DOC_FIELDS[it.key.slice(0,i)]||{})[it.key.slice(i+1)]; const fl = String(it.fieldLabel||""); const raw = v.toLowerCase().startsWith(fl.toLowerCase()+" ") ? v.slice(fl.length+1).trim() : v;
                    if (f) { f.value = raw; if (f.valueUnmet) f.valueUnmet = raw; }
                    addLog(selected.indicator, { sid:null, type:"Edit text", tag:it.tag, line:it.fieldLabel+" · "+it.doc+(it.page?" p."+it.page:""), subRule:q.label, action:"Reference edited", field:it.label, prev:String(it.full), next:v, note:tipEdit.note.trim() }); setTipEdit(null); bumpDoc(n=>n+1); };
                  return (
                  <div style={{padding:"2px 4px 2px"}}>
                    <div style={{font:"500 11px/14px Roboto",color:"#8a95a3",marginBottom:6}}>Edit {it.tag} · {it.label}</div>
                    <textarea autoFocus value={tipEdit.draft} rows={2} onChange={(ev)=>setTipEdit({ ...tipEdit, draft:ev.target.value })} onKeyDown={(ev)=>{ if (ev.key==="Escape") setTipEdit(null); if (ev.key==="Enter" && (ev.metaKey||ev.ctrlKey)) save(); }} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #3547B8",borderRadius:6,padding:"6px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                    <div style={{font:"500 11px/14px Roboto",color:"#8a95a3",margin:"10px 0 6px"}}>Rationale <span style={{color:"#D6392C"}}>*</span></div>
                    <textarea value={tipEdit.note} rows={2} placeholder="Why is this being changed?" onChange={(ev)=>setTipEdit({ ...tipEdit, note:ev.target.value })} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #d8dee6",borderRadius:6,padding:"6px 8px",font:"400 12px/17px Roboto",color:"#0f172a",outline:"none"}} />
                    <div style={{display:"flex",justifyContent:"flex-end",gap:6,marginTop:8}}>
                      <button type="button" onClick={()=>setTipEdit(null)} title="Cancel" style={{width:28,height:28,border:"1px solid #d8dee6",borderRadius:6,background:"#fff",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                      <button type="button" onClick={save} disabled={!tipEdit.draft.trim() || !tipEdit.note.trim()} title="Save" style={{width:28,height:28,border:"none",borderRadius:6,background:(tipEdit.draft.trim() && tipEdit.note.trim())?"#3547B8":"#cbd5e1",cursor:"pointer",padding:0,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
                    </div>
                  </div>); })()}
              </div>
            );
          })()}
          {!fullScreenDoc && (
          <div data-pb-docpanel="" style={docMode ? (PBS ? {display:"flex",position:"absolute",left:0,right:0,top:0,bottom:0,zIndex:40,flexDirection:"column",pointerEvents:"none"} : {display:"flex",position:"absolute",inset:0,zIndex:40,flexDirection:"column",pointerEvents:"none"}) : {width:"42%",minWidth:380,maxWidth:740,display:"flex",flexDirection:"column",position:"relative",transition:"width .22s ease, min-width .22s ease"}}>
            <div style={{display:docMode?"none":"flex",alignItems:"center",gap:14,rowGap:10,flexWrap:"wrap",paddingBottom:14,flexShrink:0,opacity:editRow?0.18:1,pointerEvents:editRow?"none":"auto",transition:"opacity .12s"}}>
              {(()=>{ const all = pbFlattenIndicators(groups);
                const unmetRows = all.filter(r=>r.matches==="Unmet");
                const on = showOnlyUnmet==="unmet";
                return (
                  <React.Fragment>
                    <span style={{flexShrink:0,background:"#FDF2F1",border:"1px solid #f4dbd8",borderRadius:6,padding:"5px 11px",font:"500 12px/16px Roboto",color:"#B3261E",whiteSpace:"nowrap"}}>
                      {unmetRows.length} Unmet overall
                    </span>
                    <select value={groupBy} onChange={e=>setGroupBy(e.target.value)} style={{flexShrink:0,maxWidth:150,border:"1px solid #d8dee6",borderRadius:5,padding:"5px 6px",font:"400 12px/16px Roboto",color:"#334155",background:"#fff",outline:"none",cursor:"pointer"}}>
                      <option value="function">Group by Functional Section</option>
                      <option value="none">No Grouping</option>
                    </select>
                    <div onClick={()=>setRowFilter(on?"all":"unmet")} style={{marginLeft:"auto",flexShrink:0,display:"inline-flex",alignItems:"center",gap:9,cursor:"pointer",whiteSpace:"nowrap"}}>
                      <span style={{font:"400 12px/16px Roboto",color:"#475569"}}>Show Only Unmet</span>
                      <span style={{width:34,height:18,borderRadius:999,background:on?"#1677FF":"#cbd5e1",position:"relative",transition:"background .18s ease",flexShrink:0}}>
                        <span style={{position:"absolute",top:2,left:on?18:2,width:14,height:14,borderRadius:"50%",background:"#fff",transition:"left .18s ease"}} />
                      </span>
                    </div>
                  </React.Fragment>
                );
              })()}
            </div>
            <div style={{flex:1,minHeight:0,position:"relative",display:"flex",flexDirection:"column"}}>
            <div className="pb-thin-scroll" style={{flex:1,minHeight:0,overflowY:"auto",overflowX:"hidden",paddingRight:1,display:docMode?"none":undefined}}>
              <div style={{border:"1px solid #e5e7eb",borderRadius:6,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:PB_ROW_GRID,gap:10,padding:"10px 10px",font:"400 12px/16px Roboto",color:"rgba(0,0,0,.65)",background:"#fafbfc",borderBottom:"1px solid #e5e7eb",position:"sticky",top:0,zIndex:2,opacity:editRow?0.18:1,pointerEvents:editRow?"none":"auto",transition:"opacity .12s"}}>
                <div></div><div>Role</div><div>Rule</div><div>Summary</div>
                <div style={{textAlign:"center"}}>Audit Result</div>
                <div style={{textAlign:"center"}}>Actions</div>
              </div>
              <div className="pb-thin-scroll" style={{flex:1,overflow:"auto"}}>
              {shownGroups.map((g,gi)=>(<PBAuditGroup key={groupBy+"-"+g.key} group={g} defaultOpen={groupBy==="none" ? true : (groupBy==="document" ? gi===0 : undefined)} hideHeader={groupBy==="none"} rowFilter={showOnlyUnmet} reviewed={reviewed} flagged={flagged} onToggleFlag={toggleFlag} confirmedRefs={confirmedRefs} onRemoveRef={onRemoveRef} onToggleReviewed={toggleReviewed} onRequestReview={(p)=>{ setReviewPrompt(p); setChangedDocs([]); setResolveNote(""); setSelected(p.row); }} resolved={resolvedMap} onRequestResolve={(row, anchor)=>{ setReviewPrompt({ mode:"resolve", row, anchor, key:null }); setChangedDocs([]); setResolveNote(""); }} onEdit={(r)=>{ if(r) setSelected(r); setEditRow(r); }} editRow={editRow} compact={false} selected={selected} onSelect={setSelected} />))}
              </div>
              </div>
            </div>
            {editRow && (
              <div style={{position:"absolute",inset:0,zIndex:20,display:"flex",alignItems:"center",justifyContent:"center",padding:docMode?0:"6px 2px",pointerEvents:"none"}}>
                <div className="pb-thin-scroll" style={{pointerEvents:"auto",overflowY:"auto",background:"#fff",...(docMode ? (PBS ? {position:"absolute",left:0,top:0,bottom:0,width:480,border:"none",borderRight:"1px solid #DCE2EA",borderRadius:0,boxShadow:"none",animation:"pbSlideIn .3s cubic-bezier(.22,.61,.36,1)"} : {position:"absolute",left:editPos.x,top:editPos.y,width:360,maxHeight:"calc(100% - "+(editPos.y+12)+"px)",border:"1px solid #e6ebf1",borderRadius:10,boxShadow:"0 18px 44px rgba(15,23,42,.20)"}) : {width:"100%",maxHeight:"100%",border:"1px solid #e6ebf1",borderRadius:10,boxShadow:"0 18px 44px rgba(15,23,42,.20)"})}}>
                  <div onMouseDown={dragEdit} title={(docMode&&!PBS)?"Drag to move":undefined} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"12px 14px",borderBottom:"1px solid #eef1f5",background:"#F5F9FF",position:"sticky",top:0,zIndex:2,cursor:(docMode&&!PBS)?"grab":"default"}}>
                    {docMode && typeof editRow._focusQ==="number" && <svg data-nodrag="" onClick={()=>setRuleAcc(v=>!v)} width="14" height="14" viewBox="0 0 24 24" fill="none" style={{flexShrink:0,marginTop:2,cursor:"pointer",transform:ruleAcc?"rotate(0deg)":"rotate(-90deg)",transition:"transform .15s"}}><path d="M6 9l6 6 6-6" stroke="#64748b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    <div style={{minWidth:0,flex:1}}>
                      {docMode && typeof editRow._focusQ==="number" ? (
                        <div style={{font:"600 13px/18px Roboto",color:"#1A2330",overflowWrap:"anywhere",textWrap:"pretty"}}>{editRow.indicator}</div>
                      ) : (<React.Fragment>
                      <div style={{font:"500 13px/18px Roboto",color:"#1A2330",overflowWrap:"anywhere",textWrap:"pretty"}}>{editRow.indicator}</div>
                      <div style={{font:"400 12px/17px Roboto",color:"#64748b",overflowWrap:"anywhere",textWrap:"pretty",marginTop:3}}>{pbFoundValue(editRow)}</div>
                      </React.Fragment>)}
                    </div>
                    <PBMatchPill value={resultOverride[editRow.indicator] || editRow.matches} source={editRow.reviewSource} />
                    <span data-nodrag="" onClick={()=>setEditRow(null)} title="Close" style={{cursor:"pointer",fontSize:16,lineHeight:1,color:"#64748b",padding:2}}>✕</span>
                  </div>
                  {docMode && ruleAcc && typeof editRow._focusQ==="number" && (
                    <div style={{padding:"4px 14px 8px",borderBottom:"1px solid #eef1f5",background:"#fff"}}>
                      {pbSubCriteriaFor(editRow).map((q,qi)=>(
                        <div key={qi} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",font:qi===editRow._focusQ?"500 12px/16px Roboto":"400 12px/16px Roboto",color:qi===editRow._focusQ?"#1A2330":"#64748b"}}>
                          <span style={{flex:1,minWidth:0,overflowWrap:"anywhere"}}>{q.label}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>{q.met ? <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#2E9E4A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/> : <path d="M6 6l12 12M18 6L6 18" stroke="#D6392C" strokeWidth="2.4" strokeLinecap="round"/>}</svg>
                        </div>
                      ))}
                    </div>
                  )}
                  {docMode && typeof editRow._focusQ==="number" && (()=>{
                    const q = pbSubCriteriaFor(editRow)[editRow._focusQ]; if (!q) return null;
                    const pname = q.param || pbParamName(q.slotLabels || [q.label]);
                    const ok = typeof q.met==="boolean" ? q.met : !!(q.pass && q.answer!=null && q.pass.includes(q.answer));
                    return (
                      <div style={{padding:"12px 16px 14px",borderBottom:"1px solid #E6EAF0",background:"#fff"}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <span style={{font:"500 10px/14px Roboto",color:"#8a95a3",textTransform:"uppercase",letterSpacing:".06em"}}>Parameter</span>
                          <span style={{flex:1,minWidth:0,font:"600 13px/18px Roboto",color:"#14233A",overflowWrap:"anywhere"}}>{pname}</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}} aria-label={ok?"Met":"Unmet"}><title>{ok?"Met":"Unmet"}</title>{ok ? <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#2E9E4A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/> : <path d="M6 6l12 12M18 6L6 18" stroke="#D6392C" strokeWidth="2.4" strokeLinecap="round"/>}</svg>
                        </div>
                      </div>
                    );
                  })()}
                  <PBEditPanel row={editRow} floating compact annotateOn={annotateMode} onAnnotateMode={(v,sub,slot)=>{ setAnnotateMode(v); setAnnotSubIdx(v && sub!==undefined ? sub : null); setAnnotSlotIdx(v && slot!==undefined ? slot : null); }} onPickFromDoc={(fn, focusKey)=>{ setPickTarget(fn ? ()=>fn : null); setPickFocus(fn ? (focusKey||null) : null); setLiveAnnotations({}); setAnnotateMode(!!fn); }} onFocusRef={(k)=>setPickFocus(k||null)} onStatusChange={(v)=>setResultOverride(m=>({ ...m, [editRow.indicator]: v }))} onRefKeyChange={(from,to)=>setKeyRemap(m=>({ ...m, [editRow.indicator]: { ...(m[editRow.indicator]||{}), [from]:to } }))} onClose={()=>setEditRow(null)} refs={(confirmedRefs||{})[editRow.indicator]||[]} onRemoveRef={(idx)=>onRemoveRef(editRow.indicator,idx)} onLog={(partial)=>{ addLog(editRow.indicator, partial); if (partial && partial.field==="Audit result" && partial.next) { const v = /unmet/i.test(partial.next) ? "Unmet" : "Met"; setResultOverride(m=>({ ...m, [editRow.indicator]: v })); // an Unmet rule re-annotated and saved as Requirement Met counts as resolved
                    if (v==="Met" && /unmet/i.test(String(partial.prev||""))) setResolvedMap(m=>({ ...m, [editRow.indicator]: { by:"Fiona Gallagher", at:stamp(), note:(partial.note||"").trim(), via:"edit" } }));
                    else if (v==="Unmet") setResolvedMap(m=>{ const rest={...m}; delete rest[editRow.indicator]; return rest; }); } }} />
                </div>
              </div>
            )}
            </div>
          </div>
          )}

          <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,background:PBS?"transparent":"#f4f5f7",borderRadius:PBS?0:6,overflow:"hidden"}}>
            <PBDocumentViewer forceTab={PBS ? (logOpen?1:0) : undefined} reann={reann} onReannPick={(k)=>{ const ni=k.indexOf("."), nf=(PB_DOC_FIELDS[k.slice(0,ni)]||{})[k.slice(ni+1)]; setReann(r=>r?({ ...r, newKey:k, draft:nf?(nf.label+" "+pbDocValue(nf)):"", note:"" }):r); }} onCancelReann={(tg)=>endReann(tg)} onCancelAnnotate={()=>{ setAnnotateMode(false); setAnnotSubIdx(null); setAnnotSlotIdx(null); }} floatCards={docMode} docs={activeDocs} patient={r} onCloseDrawer={close} indicator={selected ? selected.indicator : null} row={selected} flatRows={pbFlattenIndicators(groups)} onSelectRow={setSelected} fullScreen={fullScreenDoc} onToggleFullScreen={()=>setFullScreenDoc(v=>!v)} onClearFilter={()=>setSelected(null)} groups={groups} editRow={docMode ? null : editRow} annotations={liveAnnotations} onFieldClick={onFieldClick} onConfirm={onConfirmAnnotations} annotateOn={annotateMode} picking={!!pickTarget || !!pickFocus} pickFocus={pickFocus} keyRemap={editRow ? (keyRemap[editRow.indicator]||{}) : {}} annotTag={(n)=>{ if (annotSubIdx===null || !editRow) return null; const lt=(i)=>String.fromCharCode(97+i); const q = pbSubCriteriaFor(editRow)[annotSubIdx]; const ev = pbEvidenceFor(editRow); const base = (q && q.logic) ? (q.slotTexts||[]).filter(Boolean).length : q ? pbRefsForSub(q,(ev.sources||[]).map((f,k)=>({ f, k })),x=>x.k).length : 0; const extra = ((confirmedRefs||{})[editRow.indicator]||[]).filter(x=>x.sub===annotSubIdx).length; return (annotSubIdx+1)+lt(base+extra+n-1); }}
              logExtra={logEntries.concat(Object.keys(resolvedMap).map(ind=>({ indicator:ind, action:"Resolved", field:"Audit result", prev:"Unmet", next:"Resolved", by:resolvedMap[ind].by, src:resolvedMap[ind].note || "Findings resolved by auditor", at:resolvedMap[ind].at })))} />
          </div>
        </div>
        )}

        {reviewPrompt && (()=>{
          const isResolve = reviewPrompt.mode === "resolve";
          const promptDocs = (reviewPrompt.row.docs||[]).map(k=>PB_DOCS[k]).filter(Boolean);
          const toggleDoc = (label)=>setChangedDocs(l=>l.includes(label)?l.filter(x=>x!==label):[...l,label]);
          // flip below the anchor when there isn't room above, so the header is never cut off
          const anchorY = reviewPrompt.anchor ? reviewPrompt.anchor.y : 400;
          const EST_H = 420;
          const below = anchorY - EST_H - 20 < 8;
          return (
            <div style={{position:"fixed",left:Math.max(320, Math.min(window.innerWidth-220, (reviewPrompt.anchor?reviewPrompt.anchor.x:600))),top:below ? anchorY+38 : anchorY-14,transform:below?"translate(-50%, 0)":"translate(-50%, -100%)",background:"#fff",borderRadius:10,boxShadow:"0 12px 34px rgba(15,23,42,.22)",border:"1px solid #e2e8f0",padding:"14px 16px",display:"flex",flexDirection:"column",gap:11,zIndex:2100,width:400}}>
              <span style={{position:"absolute",...(below?{top:-7}:{bottom:-7}),left:"50%",transform:"translateX(-50%) rotate(45deg)",width:12,height:12,background:"#fff",...(below?{borderLeft:"1px solid #e2e8f0",borderTop:"1px solid #e2e8f0"}:{borderRight:"1px solid #e2e8f0",borderBottom:"1px solid #e2e8f0"})}} />
              <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
                <div style={{minWidth:0}}>
                  <div style={{font:"500 14px/19px Roboto",color:"#1a1a1a"}}>{isResolve ? "Resolve this finding — was a document changed?" : "This finding is unmet — was a document changed?"}</div>
                  <div style={{font:"400 12px/17px Roboto",color:"#64748b",marginTop:3,overflowWrap:"anywhere",textWrap:"pretty"}}>{reviewPrompt.row.indicator}</div>
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                {promptDocs.map((d)=>{
                  const on = changedDocs.includes(d.label);
                  return (
                    <span key={d.label} onClick={()=>toggleDoc(d.label)} style={{display:"inline-flex",alignItems:"center",gap:8,border:`1px solid ${on?"#1677FF":"#d8dee6"}`,background:on?"#EAF3FF":"#fff",color:on?"#1677FF":"#334155",borderRadius:6,padding:"6px 12px",font:"400 12px/16px Roboto",cursor:"pointer"}}>
                      <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:14,height:14,borderRadius:3,border:`1px solid ${on?"#1677FF":"#c3ccd6"}`,background:on?"#1677FF":"#fff",color:"#fff",fontSize:10,lineHeight:1}}>{on?"✓":""}</span>
                      {d.label}
                    </span>
                  );
                })}
              </div>
              {(()=>{ const promptLabels = promptDocs.map(d=>d.label);
                const otherDocs = Object.keys(PB_DOCS).map(k=>PB_DOCS[k]).filter(d=>d && !promptLabels.includes(d.label));
                const picked = changedDocs.filter(l=>!promptLabels.includes(l));
                return (
                  <div>
                    <div style={{font:"500 11px/15px Roboto",color:"#64748b",marginBottom:5}}>Other documents updated <span style={{color:"#94a3b8",fontWeight:400}}>(optional — changes not tied to this rule)</span></div>
                    <div style={{position:"relative"}}>
                      <div onClick={()=>setOtherOpen(v=>!v)} style={{display:"flex",alignItems:"center",gap:8,border:"1px solid "+(otherOpen?"#1677FF":"#d8dee6"),borderRadius:5,padding:"7px 9px",background:"#fff",cursor:"pointer"}}>
                        <span style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:5,overflow:"hidden"}}>
                          {picked.length===0 ? (
                            <span style={{font:"400 12px/16px Roboto",color:"#94a3b8"}}>Select documents…</span>
                          ) : (
                            <React.Fragment>
                              <span title={picked[0]} style={{minWidth:0,flex:"0 1 auto",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",background:"#EAF3FF",border:"1px solid #bcd9ff",color:"#1677FF",borderRadius:4,padding:"1px 7px",font:"400 11.5px/16px Roboto"}}>{picked[0]}</span>
                              {picked.length>1 && <span title={picked.slice(1).join(", ")} style={{flexShrink:0,background:"#f1f5f9",border:"1px solid #dbe3ec",color:"#475569",borderRadius:4,padding:"1px 7px",font:"500 11.5px/16px Roboto",whiteSpace:"nowrap"}}>+{picked.length-1} more</span>}
                            </React.Fragment>
                          )}
                        </span>
                        <span style={{flexShrink:0,fontSize:10,color:"#64748b",transform:otherOpen?"rotate(180deg)":"none",transition:"transform .15s"}}>▾</span>
                      </div>
                      {otherOpen && (
                        <div style={{position:"absolute",top:"100%",left:0,right:0,marginTop:4,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 10px 24px rgba(15,23,42,.14)",padding:4,zIndex:5,maxHeight:220,overflow:"auto"}}>
                          {(()=>{ const all = otherDocs.length>0 && picked.length===otherDocs.length; const some = picked.length>0 && !all;
                            const row = (label, on, partial, onClick, bold)=>(
                              <div key={label} onClick={onClick} style={{display:"flex",alignItems:"center",gap:9,padding:"7px 8px",borderRadius:4,cursor:"pointer",font:`${bold?500:400} 12px/16px Roboto`,color:"#1a1a1a"}} onMouseEnter={e=>e.currentTarget.style.background="#f5f8fc"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                                <span style={{flexShrink:0,display:"inline-flex",alignItems:"center",justifyContent:"center",width:14,height:14,borderRadius:3,border:`1px solid ${(on||partial)?"#1677FF":"#c3ccd6"}`,background:(on||partial)?"#1677FF":"#fff",color:"#fff",fontSize:10,lineHeight:1}}>{on?"✓":partial?"–":""}</span>
                                {label}
                              </div>
                            );
                            return (
                              <React.Fragment>
                                {row("Select All", all, some, ()=>{ const labels = otherDocs.map(d=>d.label); setChangedDocs(c=> all ? c.filter(l=>!labels.includes(l)) : Array.from(new Set(c.concat(labels)))); }, true)}
                                <div style={{height:1,background:"#eef1f5",margin:"3px 4px"}}></div>
                                {otherDocs.map(d=>row(d.label, picked.includes(d.label), false, ()=>toggleDoc(d.label)))}
                              </React.Fragment>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
              {isResolve && (
                <div>
                  <div style={{font:"500 11px/15px Roboto",color:"#64748b",marginBottom:5}}>Resolution notes</div>
                  <textarea value={resolveNote} onChange={e=>setResolveNote(e.target.value)} placeholder="What was corrected, and where?" rows={3} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #d8dee6",borderRadius:5,padding:"8px 10px",font:"400 12px/17px Roboto",color:"#1a1a1a",outline:"none"}} />
                </div>
              )}
              <div style={{display:"flex",alignItems:"center",gap:10,justifyContent:"flex-end"}}>
                <button type="button" onClick={()=>{ setReviewPrompt(null); setChangedDocs([]); setResolveNote(""); }} style={{background:"#fff",border:"1px solid #d8dee6",borderRadius:4,padding:"7px 14px",font:"400 12px/16px Roboto",color:"#334155",cursor:"pointer",whiteSpace:"nowrap"}}>Cancel</button>
                {isResolve
                  ? <button type="button" onClick={()=>{ resolveRow(reviewPrompt.row, resolveNote); setReviewPrompt(null); setChangedDocs([]); setResolveNote(""); }} style={{background:"#2E7D3A",border:"none",borderRadius:4,padding:"7px 16px",font:"500 12px/16px Roboto",color:"#fff",cursor:"pointer",whiteSpace:"nowrap"}}>Resolve Findings</button>
                  : <button type="button" onClick={()=>{ toggleReviewed(reviewPrompt.row.indicator); setReviewPrompt(null); setChangedDocs([]); }} style={{background:"#2563eb",border:"none",borderRadius:4,padding:"7px 16px",font:"500 12px/16px Roboto",color:"#fff",cursor:"pointer",whiteSpace:"nowrap"}}>Mark as Reviewed</button>}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// Center-wide Automation Log — real pbRows data (not a generic mock), so a
// Ref ID here always maps to an actual patient the drawer can open. Card-row
// and summary-strip styling mirrors the Eligibility/Authorization Automation Log.
const PB_AL_SUMMARY_CARDS = [
  { id:"all",       label:"All Transaction", color:"rgb(21,95,130)",   match:()=>true,                          icon:null },
  { id:"completed", label:"Complete",        color:"rgb(14,165,233)",  match:(r)=>r.status==="completed",       icon:(window.__resources&&window.__resources.atCompleted)||"icons/at-completed.png" },
  { id:"warning",   label:"Incomplete",      color:"rgb(245,158,11)",  match:(r)=>r.status==="needs-attention", icon:(window.__resources&&window.__resources.atNeedsAttention)||"icons/at-needs-attention.png" },
  { id:"inprogress",label:"In Progress",     color:"rgb(148,163,184)", match:(r)=>r.status==="in-progress",     icon:(window.__resources&&window.__resources.atInProgress)||"icons/at-in-progress.png" },
];
function PBALSummaryStrip({ rows, activeCard, onPick }) {
  const pad = (n)=>String(n).padStart(2,"0");
  return (
    <div style={{display:"flex",gap:28,flexShrink:0,flexWrap:"wrap",justifyContent:"flex-end"}}>
      {PB_AL_SUMMARY_CARDS.map(c=>{
        const active=activeCard===c.id, dim=activeCard&&!active, isAll=c.id==="all";
        const val=rows.filter(c.match).length;
        return (
          <div key={c.id} role="button" onClick={()=>onPick(active?null:c.id)}
            style={{minWidth:82,display:"flex",flexDirection:"column",gap:8,cursor:"pointer",opacity:(dim&&!isAll)?0.4:1,transition:"opacity .12s"}}>
            <div style={{height:3,borderRadius:2,background:c.color,opacity:active?1:0.85}}></div>
            <div style={{display:"flex",alignItems:"center",gap:5,font:"400 13px/17px Roboto",color:active?"#0f172a":(dim&&isAll)?"#b0b0b0":"#605D5D",whiteSpace:"nowrap"}}>
              {c.icon && <img src={c.icon} alt="" style={{width:14,height:14,objectFit:"contain",flexShrink:0}} />}
              {c.label}
            </div>
            <div style={{font:"500 16px/20px Roboto",color:active?"#0f172a":(dim&&isAll)?"#b0b0b0":"#605D5D"}}>{pad(val)}</div>
            {activeCard && c.id==="all" && (
              <button type="button" onClick={(e)=>{e.stopPropagation();onPick(null);}} style={{marginTop:2,background:"transparent",border:"none",padding:0,cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:4}}>
                <span style={{fontSize:11}}>↻</span>Reset
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
const PB_AL_COLS = [
  { key:"ref",     label:"Ref ID",              w:"minmax(100px,1fr)",   sort:true },
  { key:"mrn",     label:"MRN",                 w:"minmax(110px,1fr)",   sort:true },
  { key:"name",    label:"Patient Name",        w:"minmax(110px,1fr)",   sort:true },
  { key:"trigger", label:"Audit Type",          w:"minmax(90px,0.85fr)", sort:true },
  { key:"ts",      label:"Start Time",          w:"minmax(100px,0.95fr)",sort:true },
  { key:"te",      label:"End Time",            w:"minmax(100px,0.95fr)",sort:true },
  { key:"status",  label:"AT Status",           w:"104px",               sort:false, align:"center" },
  { key:"reason",  label:"Reason",              w:"minmax(160px,1.5fr)", sort:false, wrap:true },
  { key:"haltedAt",label:"Execution halted at", w:"minmax(125px,1.15fr)",sort:false, wrap:true },
  { key:"action",  label:"Action required",     w:"minmax(120px,1.1fr)", sort:false, wrap:true },
];
const PB_AL_STICKY = PB_AL_COLS[PB_AL_COLS.length-1].key;
const PB_AL_MIN_WIDTH = 1150;
const PB_AL_GRID = PB_AL_COLS.map(c=>c.w).join(" ");
function PBALHeader({ sortKey, sortDir, onSort }) {
  return (
    <div style={{display:"grid",gridTemplateColumns:PB_AL_GRID,alignItems:"stretch",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",minHeight:44,minWidth:PB_AL_MIN_WIDTH,padding:"0 12px",gap:6}}>
      {PB_AL_COLS.map(c=>(
        <div key={c.key} onClick={c.sort?()=>onSort(c.key):undefined}
          style={{display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",gap:3,font:"500 11px/14px Roboto",color:"#64748b",cursor:c.sort?"pointer":"default",userSelect:"none",overflow:"hidden",padding:"4px 2px",whiteSpace:"normal",textWrap:"pretty",...(c.key===PB_AL_STICKY?{position:"sticky",right:-12,background:"#f8fafc",boxShadow:"-8px 0 8px -6px rgba(15,23,42,.14)",paddingRight:14,zIndex:3}:null)}}>
          {c.sort&&<ARVSortArrows active={sortKey===c.key} dir={sortDir} />}
          {c.label}
        </div>
      ))}
    </div>
  );
}
function PBALRow({ row, onOpenRow }) {
  const cell = {font:"500 12px/16px Roboto",color:"#333333",display:"flex",alignItems:"center",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0,padding:"0 2px"};
  const wrapCell = {font:"400 12px/16px Roboto",color:"#334155",display:"flex",alignItems:"center",minWidth:0,padding:"0 2px",whiteSpace:"normal",overflowWrap:"anywhere",textWrap:"pretty"};
  const AT_ICON = {
    completed: (window.__resources&&window.__resources.atCompleted)||"icons/at-completed.png",
    "needs-attention": (window.__resources&&window.__resources.atNeedsAttention)||"icons/at-needs-attention.png",
    "in-progress": (window.__resources&&window.__resources.atInProgress)||"icons/at-in-progress.png",
  };
  const AT_LABEL = { completed:"Complete", "needs-attention":"Incomplete", "in-progress":"In Progress" };
  return (
    <div style={{display:"grid",gridTemplateColumns:PB_AL_GRID,alignItems:"center",minHeight:52,minWidth:PB_AL_MIN_WIDTH,padding:"6px 12px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:6,background:"#fff",boxShadow:"0 1px 2px rgba(15,23,42,0.03)",gap:6,position:"relative"}}>
      <div style={{position:"absolute",left:8,top:8,bottom:8,width:3,background:"#A66092",borderRadius:2}}></div>
      <div style={{...cell,color:"#2563eb",fontWeight:500,cursor:"pointer",paddingLeft:18}} onClick={()=>onOpenRow&&onOpenRow(row)}>{row.ref}</div>
      <div style={cell}>{row.mrn}</div>
      <div style={cell}>{row.name}</div>
      <div style={cell}>{row.trigger}</div>
      <div style={cell}>{row.ts}</div>
      <div style={cell}>{row.te}</div>
      <div style={{...cell,justifyContent:"center",gap:6}}><img src={AT_ICON[row.status]||AT_ICON.completed} alt="" style={{width:18,height:18,objectFit:"contain"}} />{AT_LABEL[row.status]||AT_LABEL.completed}</div>
      <div style={{...wrapCell,color:row.status==="needs-attention"?"#D6392C":"#94a3b8"}}>{row.reason}</div>
      <div style={{...wrapCell,color:row.status==="needs-attention"?"#334155":"#94a3b8"}}>{row.haltedAt}</div>
      <div style={{...wrapCell,color:row.status==="needs-attention"?"#334155":"#94a3b8",position:"sticky",right:-12,background:"#fff",boxShadow:"-8px 0 8px -6px rgba(15,23,42,.14)",paddingRight:14,zIndex:2}}>{row.action}</div>
    </div>
  );
}
function PBCenterAutomationLogView({ rows, onOpenRow, initialSearch }) {
  const [cardFilter, setCardFilter] = useF(null);
  const [searchQ, setSearchQ] = useF(initialSearch || "");
  React.useEffect(()=>{ if (initialSearch) setSearchQ(initialSearch); }, [initialSearch]);
  const [sortKey, setSortKey] = useF(null);
  const [sortDir, setSortDir] = useF("asc");
  const handleSort = (k)=>{ if(sortKey===k) setSortDir(d=>d==="asc"?"desc":"asc"); else { setSortKey(k); setSortDir("asc"); } };
  const base = React.useMemo(()=>rows.map((r,i)=>{
    const status = pbAtOf(r)==="complete" ? "completed" : (pbAtOf(r)==="inprogress" ? "in-progress" : "needs-attention");
    const attention = status === "needs-attention";
    return {
      ...r,
      ref: "REFB3"+(r.mrn||"0000").slice(-6)+String(i+1).padStart(2,"0"),
      status,
      wf: "Pre-Bill Audit — Workflow",
      stage: status==="in-progress"
        ? ["Identify Records for Audit","Collect Data for Audit","Derive Audit Facts from Collected Data"][i % 3]
        : "Validate Audit Information Against Rules",
      ts: (r.auditDate||"07/18/25")+" "+(r.auditTime||"09:04 AM"),
      te: status==="in-progress" ? "—" : (r.auditDate||"07/18/25")+" "+(r.auditEndTime||"09:11 AM"),
      haltedAt: attention ? "Download 485 order from HCHB" : "—",
      reason: attention ? "Unable to fetch documentation for audit" : "—",
      action: attention ? "Audit the record manually" : "—",
    };
  }), [rows]);
  const activeCard = cardFilter ? PB_AL_SUMMARY_CARDS.find(c=>c.id===cardFilter) : null;
  const searched = searchQ ? base.filter(r=>[r.name,r.mrn,r.agent,r.ref].join(" ").toLowerCase().includes(searchQ.toLowerCase())) : base;
  const scoped = activeCard ? searched.filter(activeCard.match) : searched;
  const list = sortKey ? [...scoped].sort((a,b)=>{ const av=String(a[sortKey]||""), bv=String(b[sortKey]||""); return sortDir==="asc"?av.localeCompare(bv):bv.localeCompare(av); }) : scoped;
  return (
    <div style={{background:"#fff",minHeight:"100%"}}>
      <ARVFilterBarChips hideSearch={false} searchValue={searchQ} onSearch={setSearchQ} filterFields={[]} filterRows={base} fieldFilters={[]} onFieldFilters={()=>{}} />
      <div style={{padding:"20px 32px 0"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:24,flexWrap:"wrap",marginBottom:12}}>
          <div>
            <div style={{font:"600 18px/24px Roboto",color:"#0f172a"}}>Automation Log</div>
            <div style={{font:"400 13px/18px Roboto",color:"#3A424A",marginTop:8}}>Transaction Status of Pre-Bill Audit Workflows</div>
          </div>
          <PBALSummaryStrip rows={base} activeCard={cardFilter} onPick={setCardFilter} />
        </div>
        <div style={{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:6,padding:"8px 12px",font:"400 12px/16px Roboto",color:"#64748b",display:"inline-block",marginBottom:16}}>
          Click Ref ID to open that patient's Pre-Bill Audit slider
        </div>
        <div className="pb-thin-scroll" style={{overflow:"auto",maxHeight:"calc(100vh - 300px)",paddingBottom:10}}>
          <div style={{minWidth:PB_AL_MIN_WIDTH}}>
            <div style={{position:"sticky",top:0,zIndex:4}}>
              <PBALHeader sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
            </div>
            <div style={{paddingTop:8}}>
              {list.length===0
                ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No records match the current filters.</div>
                : list.map((r,i)=><PBALRow key={i} row={r} onOpenRow={onOpenRow} />)}
              <div style={{padding:"12px 0",font:"400 12px/16px Roboto",color:"#94a3b8",textAlign:"center"}}>End of list — {list.length} of {base.length} records shown</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function PreBillAuditSection({ sub, onSub }) {
  const subTabs = [
    { label: "Prebill Audit Request View", icon: "☰" },
    { label: "Automation Log",             icon: ""  },
  ];
  const [review, setReview] = useF(()=>window.__v2TakeReview?window.__v2TakeReview():false);
  const [logFocusName, setLogFocusName] = useF("");
  const [openRow, setOpenRow] = useF(null);
  return (
    <div>
      <SectionBand title="Pre-Bill Audit Center" subTabs={subTabs} activeSub={sub||0} onSub={onSub} showReview={true} review={review} onReview={()=>setReview(v=>!v)} />
      {(sub||0)===0
        ? <PreBillRequestView review={review} onExitReview={()=>setReview(false)} onOpenLog={(name)=>{ setLogFocusName(name); onSub(1); }} openRow={openRow} onOpenRowConsumed={()=>setOpenRow(null)} />
        : <PBCenterAutomationLogView rows={pbRows} initialSearch={logFocusName} onOpenRow={(r)=>{ setOpenRow({ ...r, _focusAutoLog:true }); onSub(0); }} />}
    </div>
  );
}
