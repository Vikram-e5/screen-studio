// Collections — worklist screen + sample data (window.COL_ROWS). Dashboard config lives in v2-extensions.jsx.
(function(){
const R = React, useS = R.useState;
const F = "Roboto, system-ui, sans-serif";
const SEED = window.SEED || { ROWS:[], PAYERS:{}, REASONS:{}, CODES:[], BRANCHES:{}, USERS:[], RULES:[] };
{ const FORCE = [
  ['CLM-30419', 'PT-2051', 'pal', 'W1', 5460, 71, 'denied', 'tf', 'CO-29', 1, 'ES', 'Appeal window', 12, { escalated: true }],
  ['CLM-30427', 'PT-1766', 'cig', 'E1', 1890, 38, 'denied', 'dup', 'CO-18', 0, 'D0', 'Appeal window', 90],
  ['CLM-30498', 'PT-1590', 'uhc', 'S2', 5200, 158, 'denied', 'medn', 'CO-50', 0, 'D0', 'Appeal window', 3],
  ['CLM-30499', 'PT-1520', 'mcd', 'N2', 2120, 171, 'pending', 'nresp', 'Portal: In process', -6, 'P4', 'Timely filing', 18],
  ['CLM-30492', 'PT-1840', 'pal', 'N1', 12980, 41, 'adr', 'rec', 'ADR: 277CA R1', 0, 'D0', 'ADR response', 23],
  ['CLM-30495', 'PT-2355', 'cgs', 'S1', 8740, 55, 'adr', 'rec', 'ADR letter', 0, 'D0', 'ADR response', 6]];
  SEED.ROWS = SEED.ROWS.filter(r => !FORCE.some(f => f[0]===r[0])).concat(FORCE);
  FORCE.forEach(f => { if (!SEED.PAYERS[f[2]]) SEED.PAYERS[f[2]] = { name:f[2].toUpperCase(), type:"Commercial", expDays:30 }; if (!SEED.BRANCHES[f[3]]) SEED.BRANCHES[f[3]] = "East"; }); }
const CATS = ["Denied","ADR","Underpaid","Pending Payment","Rejected"];
const CATMAP = { denied:"Denied", adr:"ADR", partial:"Underpaid", pending:"Pending Payment", rejected:"Rejected", paid:"Paid", done:"Completed" };
const mmdd = (d) => String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/25";
const BASE = new Date(2025,3,30);
const userName = (id) => (SEED.USERS.find(u => u.id===id)||{}).name;
try { const j = JSON.parse(localStorage.getItem("__collRules7")); if (Array.isArray(j) && j.length) SEED.RULES = j; } catch(e) {}
try { const j = JSON.parse(localStorage.getItem("__collCodeDays")); if (j) SEED.CODES.forEach(c => { if (j[c.code]!=null) c.days = j[c.code]; }); } catch(e) {}
try { (JSON.parse(localStorage.getItem("__collXCodes"))||[]).forEach(c => { if (!SEED.CODES.some(x => x.code===c.code)) SEED.CODES.push(c); }); } catch(e) {}
try { (JSON.parse(localStorage.getItem("__collXUsers"))||[]).forEach(u => { if (!SEED.USERS.some(x => x.id===u.id)) SEED.USERS.push(u); }); } catch(e) {}
try { const e = JSON.parse(localStorage.getItem("__collCodeEdits")) || {}; SEED.CODES.forEach(c => { if (e[c.code]) Object.assign(c, e[c.code]); }); const d = JSON.parse(localStorage.getItem("__collDelCodes")) || []; for (let i = SEED.CODES.length-1; i>=0; i--) if (d.includes(SEED.CODES[i].code)) SEED.CODES.splice(i,1); } catch(e) {}
try { const e = JSON.parse(localStorage.getItem("__collUserEdits")) || {}; SEED.USERS.forEach(u => { if (e[u.id]) Object.assign(u, e[u.id]); }); const d = JSON.parse(localStorage.getItem("__collDelUsers")) || []; for (let i = SEED.USERS.length-1; i>=0; i--) if (d.includes(SEED.USERS[i].id)) SEED.USERS.splice(i,1); } catch(e) {}
const ruleHit = (ru, r) => { const c = ru.cond || {}; return (!c.reason || c.reason===r.reasonKey) && (!c.minAmt || r.billed>=c.minAmt) && (!c.payer || (SEED.PAYERS[c.payer]||{}).name===r.payor) && (c.maxDl==null || c.maxDl==="" || (r.deadlineDays!=null && r.deadlineDays<=c.maxDl)); };
const ruleOf = (r) => SEED.RULES.find(ru => ru.on && ruleHit(ru, r));
const ownerOf = (r) => { const ru = ruleOf(r); return ru ? (userName(ru.to) || "Unassigned") : "Unassigned"; };
const ruleChips = (ru) => { const c = ru.cond || {}, o = []; if (c.reason) o.push((SEED.REASONS[c.reason]||{}).label || c.reason); if (c.payer) o.push((SEED.PAYERS[c.payer]||{}).name || c.payer); if (c.minAmt) o.push("Billed over $"+Number(c.minAmt).toLocaleString()); if (c.maxDl!=null && c.maxDl!=="") o.push("Deadline within "+c.maxDl+" days"); return o; };
const ruleName = (ru) => ru.name || ruleChips(ru).join(" - ") || "Any reason - Any payer";
const PSHORT = { pal:"Palmetto", cgs:"CGS", hum:"Humana", uhc:"UHC", aet:"Aetna", mcd:"Medicaid", bcb:"BCBS", cig:"Cigna" };
const PRIN = { High:3, Medium:2, Low:1, "—":0 };
const PRI = (billed, age, dl, esc, done) => done ? "—" : (esc || (dl!=null && dl<=14) || age>120 || billed>=8000) ? "High" : (age>60 || (dl!=null && dl<=45) || billed>=5000) ? "Medium" : "Low";
const VERB = { Denied:"Claim Denied", ADR:"ADR Records Requested", Underpaid:"Claim Underpaid", "Pending Payment":"Claim Pending", Rejected:"Claim Rejected", Paid:"Claim Paid in Full", Completed:"Claim Closed" };
const PRI_C = { High:["#FFF1F0","#CF1322"], Medium:["#FFFBE6","#D48806"], Low:["#F6FFED","#389E0D"] };
const WORKS = ["Open","Due Today","Overdue","Waiting on Payer","Waiting on Branch","Deferred","Escalated","Paid","Closed"];
const WORK_T = { Open:["#F5F7FA","#3A424A","#D8DEE7"], "Due Today":["#FFFBE6","#D48806","#FFE58F"], Overdue:["#FFF2E8","#D4380D","#FFBB96"], "Waiting on Payer":["#EAF2F8","#3F7BA8","#B5D3E8"], "Waiting on Branch":["#FFF7E6","#D46B08","#FFD591"], Deferred:["#F4F0FA","#6B4EA0","#D3C4EA"], Escalated:["#FFF1F0","#CF1322","#FFA39E"], Paid:["#F0FDF4","#16A34A","#B7EB8F"], Closed:["#F1F5F9","#64748B","#CBD5E1"] };
const DEFER = /^(D0|D5|D10|C15)$/;
const PAID_OUT = ["Patient Paid","Appeal Won"];
const dueOr = (w, fo) => (fo==null || fo>0) ? w : fo<0 ? "Overdue" : "Due Today";
const workFromCode = (c, fo, closure) => DEFER.test(c) ? dueOr("Deferred", fo) : ["P4","CC","AP"].includes(c) ? dueOr("Waiting on Payer", fo) : c==="RB" ? "Waiting on Branch" : c==="ES" ? "Escalated" : c==="OK" ? (PAID_OUT.includes(closure) ? "Paid" : "Closed") : dueOr("Open", fo);
const workOf = (done, esc, tk, code, fu, paid) => done ? (paid ? "Paid" : "Closed") : esc ? "Escalated" : (tk || code==="RB") ? "Waiting on Branch" : fu<0 ? "Overdue" : fu===0 ? "Due Today" : DEFER.test(code) ? "Deferred" : ["P4","CC","AP"].includes(code) ? "Waiting on Payer" : "Open";
function WorkTag({ w, h }) { const t = WORK_T[w] || WORK_T.Open; return <span style={{display:"inline-flex",alignItems:"center",...(h ? { height:h, padding:"0 12px", font:"500 12px/16px Roboto" } : {}),padding:h?"0 12px":"1px 9px",border:"1px solid "+t[2],borderRadius:6,background:t[0],color:t[1],font:h?"500 12px/16px Roboto":"500 11px/16px Roboto",whiteSpace:"nowrap",boxSizing:"border-box"}}>{w}</span>; }
const GROUPS = {
  risk:[["timely","Timely filing",r=>isOpen(r)&&r.dlType==="Timely filing"],["adr","ADR response",r=>isOpen(r)&&r.dlType==="ADR response"],["appeal","Appeal window",r=>isOpen(r)&&r.dlType==="Appeal window"],["aged","Aged 120+ days",r=>isOpen(r)&&r.ageD>120]],
  aging:[["a1","DSO ≤ 30 days",r=>isOpen(r)&&r.ageD<=30],["a2","DSO 31-60 days",r=>isOpen(r)&&r.ageD>=31&&r.ageD<=60],["a3","DSO 61-90 days",r=>isOpen(r)&&r.ageD>=61&&r.ageD<=90],["a4","DSO >90 days",r=>isOpen(r)&&r.ageD>90]],
  amount:[["m1","Under $2,500",r=>isOpen(r)&&r.billed<2500],["m2","$2,500 - $4,999",r=>isOpen(r)&&r.billed>=2500&&r.billed<5000],["m3","$5,000 - $7,999",r=>isOpen(r)&&r.billed>=5000&&r.billed<8000],["m4","$8,000 and above",r=>isOpen(r)&&r.billed>=8000]],
};
GROUPS.work = WORKS.map((w,i) => ["w"+i, w, r => r.work===w]);
window.__setCollTab = (t) => { window.__collTab = t; document.dispatchEvent(new CustomEvent("collTabChange", { detail:t })); };
window.__collView = "claim";
window.__setCollView = (v) => { window.__collView = v; try { localStorage.setItem("__collView", v); } catch(e) {} document.dispatchEvent(new CustomEvent("collViewChange", { detail:v })); };
window.__collGrid = (() => { try { return localStorage.getItem("__collGrid")==="regular" ? "regular" : "combined"; } catch(e) { return "combined"; } })();
window.__setCollGrid = (v) => { window.__collGrid = v; try { localStorage.setItem("__collGrid", v); } catch(e) {} document.dispatchEvent(new CustomEvent("collGridChange", { detail:v })); };
const idOf = (r, cv) => cv==="claim" ? (r.claims ? r.patientId : r.claimNumber) : r.colId;
const GMODES = [["status","Claim Status"],["work","Collection Status"],["risk","At Risk"],["aging","A/R Aging"],["amount","Claim Amount"]];
const OUTCOMES = ["Patient Paid","Appeal Won","Written Off","Timely Filing Blocked","Payer Recoupment"];
const EXTRA = [
  ['CLM-30510','PT-2150','pal','S1',2480,64,'done','ptshare','PR-2',0,'OK',null,null,{outcome:'Patient Paid',paid:2480}],
  ['CLM-30511','PT-2161','hum','N1',1650,52,'done','ptshare','PR-3',0,'OK',null,null,{outcome:'Patient Paid',paid:1650}],
  ['CLM-30512','PT-2172','uhc','S2',5300,121,'done','medn','CO-50',0,'OK',null,null,{outcome:'Appeal Won',paid:4710}],
  ['CLM-30513','PT-1688','mcd','W1',1980,176,'done','tf','CO-29',0,'OK',null,null,{outcome:'Written Off'}],
  ['CLM-30514','PT-1602','bcb','N2',2240,149,'done','cov','CO-27',0,'OK',null,null,{outcome:'Written Off'}],
  ['CLM-30515','PT-1544','cig','E1',3120,188,'done','tf','CO-29',0,'OK',null,null,{outcome:'Timely Filing Blocked'}],
  ['CLM-30516','PT-2099','aet','N1',4075,97,'done','dup','CO-18',0,'OK',null,null,{outcome:'Payer Recoupment'}],
];
const FN = ["Maria","James","Linda","Robert","Patricia","Michael","Barbara","William","Susan","David","Karen","Joseph","Nancy","Thomas","Helen","Charles","Dorothy","Daniel","Sandra","Paul"], LN = ["Alvarez","Brooks","Chen","Davis","Edwards","Foster","Garcia","Hughes","Ito","Johnson","Kim","Lopez","Mitchell","Nguyen","Owens","Patel","Quinn","Reyes","Stewart","Turner"];
const pHash = (pt) => String(pt).split("").reduce((h,c) => (h*31 + c.charCodeAt(0)) % 100003, 7);
const pname = (pt) => { if (pt==="PT-1520") return "James Foster"; if (pt===DEMO_PT[0]) return "Daniel Lopez"; if (pt===DEMO_PT[1]) return "Marcus Hale"; const h = pHash(pt); return FN[h % FN.length]+" "+LN[Math.floor(h/7) % LN.length]; };
const mrnOf = (pt) => pt===DEMO_PT[1] ? "" : "MRN-"+String(pHash(pt)*37 % 900000 + 100000);
const PFX = { pal:"PAL", cgs:"CGS", hum:"HUM", uhc:"UHC", aet:"AET", mcd:"MCD", bcb:"BCB", cig:"CIG" };
const memOf = (pt, py) => (PFX[py]||String(py).slice(0,3).toUpperCase())+String(pHash(pt)*53 % 90000000 + 10000000);
const ALTP = (py) => { const k = Object.keys(SEED.PAYERS), i = k.indexOf(py); return k[(i+1) % k.length]; };
const MORE = SEED.ROWS.filter(a => a[6]!=="paid" && a[6]!=="done").slice(0,8).map((a,k) => ['CLM-306'+String(k+1).padStart(2,'0'), a[1], ALTP(a[2]), a[3], Math.round(a[4]*0.6/10)*10, Math.max(12,a[5]-20), 'pending', a[7], a[8], 3+k, 'P4', null, null]);
const DEMO_PT = MORE.slice(0,2).map(m => m[1]);
const RCATS = [["Denied","Denial","den"],["ADR","ADR","adr"],["Underpaid","Underpaid","und"],["Pending Payment","Pending","pen"],["Rejected","Rejected","rej"],["Paid","Paid","pai"],["Completed","Completed","com"]];
Object.keys(SEED.REASONS).forEach(k => { delete SEED.REASONS[k]; });
RCATS.forEach(([cat,w,p]) => [1,2].forEach(n => { SEED.REASONS[p+n] = { label:w+" Reason "+n, next:"Review "+w.toLowerCase()+" reason "+n+" and follow the suggested next step.", code:"RB" }; }));
[1,2,3,4,5].map(n => ["den"+n,"Denial Reason "+n,"Review denial reason "+n+" and follow the suggested next step."]).forEach(([k,l,n]) => { SEED.REASONS[k] = { label:l, next:n, code:"RB" }; });
const rkOf = (cat, i) => { const t = RCATS.find(x => x[0]===cat) || RCATS[0]; return t[2] + (1 + (i % 2)); };
const rows = SEED.ROWS.concat(EXTRA, MORE).map((a, i) => {
  const [id, pt, py, br, billed, age, st, rk0, pcode, fu, code, dtype, dleft, x] = a, ex = x || {}, rk = rkOf(CATMAP[st], i);
  const P = SEED.PAYERS[py] || {}, cd = SEED.CODES.find(c => c.code===code) || {}, rs = SEED.REASONS[rk] || {};
  const done = st==="paid"||st==="done", esc = !!ex.escalated || code==="ES";
  const created = new Date(2025,3,1+((i*5)%29)), resolved = new Date(created); resolved.setDate(resolved.getDate()+5+(i%11));
  const fd = new Date(BASE); fd.setDate(fd.getDate()+fu);
  const balance = done ? 0 : st==="partial" ? (ex.pr||0) : billed;
  const tk = ex.task, urgent = dleft!=null && dleft<=14;
  const at = done ? "done" : esc ? "intervention" : (urgent || (tk && tk.status==="blocked") || fu<0) ? "warning" : "progress";
  const status = done ? "Resolved" : esc ? "Escalated" : (tk || st==="pending" || fu>0) ? "In Progress" : "Open";
  const reason = at==="warning" ? (urgent ? dtype+" closes in "+dleft+" days" : tk && tk.status==="blocked" ? tk.reason : "Follow-up overdue") : at==="intervention" ? "Escalated to Team Lead — "+dtype.toLowerCase()+" closes in "+dleft+" days" : "";
  const region = SEED.BRANCHES[br], r0 = { billed, reasonKey:rk, region, payor:P.name, deadlineDays:dleft==null?9999:dleft };
  return {
    id, name:pname(pt), patientName:pname(pt), patientId:pt, mrn:mrnOf(pt), memId:memOf(pt,py), agency:region+" Region", region, branch:br, payor:P.name, payorType:P.type, claimNumber:id,
    category:CATMAP[st], billed, balance, paid:ex.paid||0, recovered:ex.paid||0, daysOpen:done?0:age, date:mmdd(created), resolvedDate:done?mmdd(resolved):"",
    fuOff:fu, ageD:age, reasonKey:rk, reasonSrc:rk0, stRaw:st, work:workOf(done,esc,tk,code,fu,st==="paid"||PAID_OUT.includes(ex.outcome)), colId:"COL-"+String(id).replace(/\D/g,""), lastAction: (tk ? (tk.status==="done" ? "Branch task completed" : tk.status==="blocked" ? "Branch task blocked" : "Routed to branch") : esc ? "Escalated to Team Lead" : ex.outcome ? ex.outcome : ({denied:"Denial received",partial:"Partial payment posted",pending:"Status check sent",rejected:"Rejected at clearinghouse",paid:"Payment posted",adr:"ADR letter received"})[st]), lastSub: tk ? (userName(tk.by)||"Collector")+" · "+(tk.status==="done" ? (tk.doneAgo ? tk.doneAgo+"d ago" : "today") : tk.ago+"d ago") : "System · "+Math.min(age, 1+(i%6))+"d ago", code, dlType:dtype||"", dlDays:dleft, taskState:tk?tk.status:"", payerShort:PSHORT[py]||P.name, paidAmt:ex.paid||0, priority:PRI(billed,age,dleft,esc,done), priorityN:PRIN[PRI(billed,age,dleft,esc,done)], followUp:(done||code==="OK")?"":mmdd(fd), owner:ownerOf(r0), status, at, reason,
    reasonLabel:rs.label||"", outcome:ex.outcome||"", payerCode:pcode, nextStep:code+" · "+(cd.label||""), nextStepDoes:cd.does||"",
    deadline: dleft==null ? "" : dtype+" · "+dleft+"d", deadlineDays:dleft==null?9999:dleft, hasTask:!!tk,
  };
});
rows.forEach(r => { if (r.claimNumber==="CLM-30499") Object.assign(r, { paidAmt:1640, paid:1640, recovered:1640, balance:r.billed-1640, category:CATMAP.partial, remit:{ src:"835" }, pays:[{ ref:"CHK 7741982", amt:"1640", auto:true }], lastAction:"835 payment auto-posted", lastSub:"System · 1d ago", reasonKey:"und1", reasonLabel:SEED.REASONS.und1.label }); });
{ const DK = ["den1","den2","den3","den4","den5"]; rows.filter(r => r.category===CATMAP.denied).forEach((r,k) => { const key = DK[k % DK.length]; r.reasonKey = key; r.reasonLabel = SEED.REASONS[key].label; r.owner = ownerOf(r); }); }
{ const JANE = "Jane Taylor", op = rows.filter(r => r.owner===JANE && r.stRaw!=="paid" && r.stRaw!=="done").slice(0,2);
  if (op.length>0) Object.assign(op[0], { reasonSrc:"dup", reasonLabel:"Duplicate claim", reasonKey:"dup", category:CATMAP.denied, payerCode:"CO-18", dlType:"Appeal window", dlDays:45 });
  if (op.length>1) Object.assign(op[1], { reasonSrc:"rec", reasonKey:"adr1", reasonLabel:"ADR Reason 1", category:CATMAP.adr, payerCode:"R1", dlType:"ADR response", dlDays:14 });
  op.slice().reverse().forEach(r => { rows.splice(rows.indexOf(r),1); rows.unshift(r); }); }
window.COL_ROWS = rows;
const WORST = ["Denied","Rejected","ADR","Underpaid","Pending Payment","Paid","Completed"];
const WPRI = ["Escalated","Overdue","Due Today","Open","Waiting on Branch","Waiting on Payer","Deferred"];
function patientRows(list) {
  const g = {}; list.forEach(r => { const k = r.mrn ? r.patientId : "~"+r.id; (g[k] = g[k] || []).push(r); });
  return Object.keys(g).map(pt => {
    const cl = g[pt], op = cl.filter(r => r.work!=="Closed" && r.work!=="Paid");
    const rep = (op.length ? op : cl).slice().sort((a,b) => (b.priorityN-a.priorityN) || (b.ageD-a.ageD))[0];
    const fuRow = op.slice().sort((a,b) => a.fuOff-b.fuOff)[0] || rep;
    const dlRow = op.filter(r => r.dlDays!=null).sort((a,b) => a.dlDays-b.dlDays)[0];
    const sum = (k) => cl.reduce((a,r) => a+(+r[k]||0), 0), cid = rep.mrn ? "COL-"+String(rep.patientId).replace(/\D/g,"") : rep.colId;
    return { ...rep, id:rep.mrn ? "P-"+rep.patientId : "P-"+rep.id, colId:cid, claimNumber:cid, claims:cl, claimCount:cl.length, claimIds:cl.map(r=>r.claimNumber).join(" "),
      billed:sum("billed"), balance:sum("balance"), paidAmt:sum("paidAmt"), daysOpen:Math.max(0,...op.map(r=>r.daysOpen)), ageD:Math.max(...cl.map(r=>r.ageD)),
      category:WORST.find(c => cl.some(r => r.category===c)), work: op.length ? WPRI.find(w => op.some(r => r.work===w)) : (cl.every(r => r.work==="Paid") ? "Paid" : "Closed"),
      fuOff:fuRow.fuOff, followUp:fuRow.followUp, code:fuRow.code, dlDays:dlRow?dlRow.dlDays:null, dlType:dlRow?dlRow.dlType:"", deadlineDays:dlRow?dlRow.deadlineDays:9999, deadline:dlRow?dlRow.deadline:"",
      status: op.some(r => r.status==="Escalated") ? "Escalated" : rep.status };
  });
}
const PROWS = patientRows(rows);
window.COL_PROWS = PROWS;
const applyRules = (next) => { SEED.RULES = next; try { localStorage.setItem("__collRules7", JSON.stringify(next)); } catch(e) {} rows.forEach(r => { r.owner = ownerOf(r); }); PROWS.forEach(p => { (p.claims||[]).forEach(c => { c.owner = ownerOf(c); }); if (p.claims && p.claims[0]) p.owner = p.claims[0].owner; }); document.dispatchEvent(new CustomEvent("collRulesChange")); };
window.__collModel = (() => { try { return localStorage.getItem("__collModel")==="patient" ? "patient" : "claim"; } catch(e) { return "claim"; } })();
window.__setCollModel = (m) => { window.__collModel = m; try { localStorage.setItem("__collModel", m); } catch(e) {} document.dispatchEvent(new CustomEvent("collModelChange", { detail:m })); };

const usd = (v) => "$" + (+v||0).toLocaleString("en-US");
const TONE = { Resolved:["#389E0D","#F6FFED","#B7EB8F"], "In Progress":["#D48806","#FFFBE6","#FFE58F"], Open:["#3A424A","#F5F7FA","#D8DEE7"], Escalated:["#CF1322","#FFF1F0","#FFA39E"] };
const STAG = { Paid:["#f0fdf4","#16a34a"], Completed:["#f8fafc","#64748b"], Denied:["#fef2f2","#dc2626"], ADR:["#fffbeb","#d97706"], Underpaid:["#fff7ed","#f97316"], "Pending Payment":["#eaf2f8","#3f7ba8"], Rejected:["#fdf2f8","#be185d"] };
const CAT = { Rejected:"#E0629A", Paid:"#61AA6B", Completed:"#94A3B8", Denied:"#F87D7C", ADR:"#F8C87C", Underpaid:"#7C6BD6", "Pending Payment":"#4C9FD1" };
const FILTERS = [{key:"branch",label:"Branch"},{key:"payor",label:"Payor"},{key:"category",label:"Status"},{key:"reasonLabel",label:"Reason"},{key:"owner",label:"Assigned to"}];
const COLS = [
  { key:"claimNumber", label:"Collection ID", w:"minmax(112px,.9fr)", sort:true },
  { key:"payor", label:"Payer", w:"minmax(150px,1.3fr)", sort:true },
  { key:"billed", label:"Billed", w:"minmax(80px,.6fr)", sort:true, right:true },
  { key:"balance", label:"Total Due", w:"minmax(90px,.7fr)", sort:true, right:true },
  { key:"daysOpen", label:"Age", w:"minmax(56px,.4fr)", sort:true, right:true },
  { key:"work", label:"Collection Status", w:"minmax(130px,1fr)", sort:true },
  { key:"category", label:"Claim Status & Reason", w:"minmax(190px,1.5fr)", sort:true },
  { key:"deadlineDays", label:"Deadline", w:"minmax(100px,.8fr)", sort:true },
  { key:"fuOff", label:"Follow-up", w:"minmax(120px,.9fr)", sort:true },
  { key:"lastAction", label:"Last Action", w:"minmax(150px,1.1fr)", sort:true },
  { key:"owner", label:"Assigned to", w:"minmax(140px,1.1fr)", sort:true },
];
const GRID = COLS.map(c => c.w).join(" ");

const QDEF = [["Completed","Completed","#94A3B8",1], ["Paid","Paid","#61AA6B",1], ["Denied","Denied","#F87D7C",1], ["ADR","ADR","#F8C87C",1], ["Underpaid","Underpaid","#7C6BD6",1], ["Pending Payment","Pending","#4C9FD1",1], ["Rejected","Rejected","#E0629A",1]];
const QF = Object.fromEntries(QDEF.map(([k]) => [k, r => r.category===k]));
const isOpen = (r) => r.work!=="Closed" && r.work!=="Paid";
const TABS = [["due","Due Today"],["over","Overdue"],["aged","Aged 90+"],["all","All Open"]];
const TABF = { all:()=>true, due:r=>isOpen(r)&&r.fuOff===0&&!(r.worked||(r.claims&&r.claims.length&&r.claims.every(c=>c.worked))), over:r=>isOpen(r)&&r.fuOff<0, aged:r=>isOpen(r)&&r.daysOpen>=90 };
const QLAB = (k) => k==="Pending Payment" ? "Pending" : k;
function TaskQueues({ groups, off, setOff, open, setOpen }) {
  const box = (on, part) => <span style={{width:14,height:14,flexShrink:0,boxSizing:"border-box",borderRadius:2,border:"1px solid "+(on||part?"#1677FF":"#bfc5cf"),background:on||part?"#1677FF":"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",color:"#fff",font:"700 10px/1 Roboto"}}>{on?"✓":part?"–":""}</span>;
  const tog = (keys, on) => setOff(o => { const n = { ...o }; keys.forEach(k => { if (on) n[k] = true; else delete n[k]; }); return n; });
  return (
    <aside style={{width:268,flexShrink:0,borderRight:"1px solid #e2e8f0",padding:"20px 0 24px",background:"#fff"}}>
      <div style={{font:"600 14px/20px Roboto",color:"#0f172a",padding:"0 20px 10px"}}>Task Queues</div>
      {groups.map(g => { const keys = g.kids.map(c=>c.key), nOn = keys.filter(k=>!off[k]).length, all = nOn===keys.length, part = nOn>0 && !all, isOpen = !!open[g.k]; return (
        <div key={g.k}>
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 20px",cursor:"pointer"}} onClick={()=>setOpen(o=>({...o,[g.k]:!o[g.k]}))}>
            <svg width="10" height="10" viewBox="0 0 10 10" style={{flexShrink:0,color:"#1677FF",transform:isOpen?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M2 1 L8 5 L2 9 Z" fill="currentColor"/></svg>
            <span onClick={(e)=>{ e.stopPropagation(); tog(keys, all); }} style={{display:"inline-flex"}}>{box(all, part)}</span>
            <span style={{font:"500 13px/18px Roboto",color:"#3A424A",flex:1}}>{g.label}</span>
            <span style={{font:"600 13px/18px Roboto",color:"#3A424A"}}>{String(g.n).padStart(2,"0")}</span>
          </div>
          {isOpen && g.kids.map(c => (
            <div key={c.key} onClick={()=>tog([c.key], !off[c.key])} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 20px 7px 44px",cursor:"pointer"}}>
              {box(!off[c.key])}
              <span style={{font:"400 12px/16px Roboto",color:"#3A424A",flex:1}}>{c.label}</span>
              <span style={{font:"400 12px/16px Roboto",color:"#6A717D"}}>{String(c.n).padStart(2,"0")}</span>
            </div>))}
        </div>); })}
    </aside>
  );
}
const iso = (mmddyy) => { const m = /^(\d\d)\/(\d\d)\/(\d\d)$/.exec(mmddyy||""); return m ? "20"+m[3]+"-"+m[1]+"-"+m[2] : ""; };
function stepsOf(r) {
  const base = [["Claim submitted","837"],["Accepted by clearinghouse","999 · A"],["Accepted into payer adjudication","277CA · A2"]];
  const last = { Denied:["Payer denied the claim", r.payerCode], ADR:["Payer requested additional documentation", r.payerCode], Underpaid:["Payer paid part of the claim", r.payerCode], "Pending Payment":["Waiting on payer response", r.payerCode], Paid:["Payer paid in full", "835 · posted"], Completed:["Claim closed", r.reasonLabel] }[r.category];
  if (r.category==="Rejected") return [base[0], ["Rejected before reaching the payer", r.payerCode]];
  return [...base, last];
}
function renderSegs(segs) { return <span style={{whiteSpace:"pre-wrap"}}>{segs.map((g,i) => g.t==="m" ? <span key={i} style={{background:"#E6F0FF",color:"#1677FF",borderRadius:4,padding:"0 5px"}}>{g.v}</span> : g.t==="p" ? <span key={i} style={{background:"#F1F3F6",color:"#3A424A",borderRadius:4,padding:"0 5px"}}>Phone {g.v}</span> : <span key={i} style={{fontWeight:g.b?600:400,fontStyle:g.i?"italic":"normal"}}>{g.v}</span>)}</span>; }
function NoteComposer({ F, fu, onFu, onSave, getRef, autoFocus, toggleFu, ph0 }) {
  const ed = React.useRef(null), [menu, setMenu] = useS(null), [has, setHas] = useS(false), [fuOn, setFuOn] = useS(false);
  const names = SEED.USERS.map(u => u.name), SL = [["phone","Phone number"],["mention","Mention someone"]];
  React.useEffect(() => { if (autoFocus && ed.current) ed.current.focus(); }, []);
  const items = !menu ? [] : menu.kind==="mention" ? names.filter(n => n.toLowerCase().includes(menu.q.toLowerCase())).slice(0,6).map(n => [n,n]) : SL.filter(x => x[1].toLowerCase().includes(menu.q.toLowerCase()));
  const check = () => {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed || !ed.current || !ed.current.contains(sel.anchorNode) || sel.anchorNode.nodeType!==3) { setMenu(null); return; }
    const before = sel.anchorNode.textContent.slice(0, sel.anchorOffset), m = /(^|\s)([@\/])(\w*)$/.exec(before);
    if (!m) { setMenu(null); return; }
    setMenu({ kind:m[2]==="@"?"mention":"slash", q:m[3], idx:0, node:sel.anchorNode, start:sel.anchorOffset-m[3].length-1 });
  };
  const place = (node) => { const sel = window.getSelection(), rg = sel.getRangeAt(0); rg.deleteContents(); rg.insertNode(node); const sp = document.createTextNode("\u00A0"); node.after(sp); rg.setStartAfter(sp); rg.collapse(true); sel.removeAllRanges(); sel.addRange(rg); };
  const mention = (n) => { const c = document.createElement("span"); c.contentEditable = "false"; c.dataset.kind = "mention"; c.textContent = "@"+n; c.style.cssText = "background:#E6F0FF;color:#1677FF;border-radius:4px;padding:0 5px;margin:0 1px;white-space:nowrap"; return c; };
  const phone = () => { const c = document.createElement("span"); c.contentEditable = "false"; c.dataset.kind = "phone"; c.style.cssText = "display:inline-flex;align-items:center;gap:4px;background:#F1F3F6;border-radius:4px;padding:0 4px 0 6px;margin:0 1px;font-size:12px;color:#3A424A"; c.append("Phone"); const i = document.createElement("input"); i.type = "tel"; i.placeholder = "000-000-0000"; i.style.cssText = "width:104px;height:20px;border:1px solid #d9d9d9;border-radius:3px;padding:0 5px;font:400 12px/16px "+F+";outline:none;background:#fff"; i.addEventListener("input", () => setHas(true)); c.append(i); return [c, i]; };
  const insPhone = () => { const [c, i] = phone(); place(c); setHas(true); setTimeout(() => i.focus(), 0); };
  const run = (id) => {
    if (!menu) return; const rg = document.createRange(); rg.setStart(menu.node, menu.start); rg.setEnd(menu.node, Math.min(menu.node.textContent.length, menu.start+1+menu.q.length));
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg); setMenu(null);
    if (id==="phone") insPhone(); else if (id==="mention") { document.execCommand("insertText", false, "@"); check(); } else { place(mention(id)); setHas(true); }
  };
  const ser = () => { const out = [], push = (t,v,f) => { const l = out[out.length-1]; if (t==="t" && l && l.t==="t" && !!l.b===!!f.b && !!l.i===!!f.i) l.v += v; else out.push({ t, v, b:f.b, i:f.i }); };
    const walk = (n, f) => n.childNodes.forEach(c => { if (c.nodeType===3) push("t", c.textContent.replace(/\u00A0/g," "), f); else if (c.dataset && c.dataset.kind==="mention") push("m", c.textContent, f); else if (c.dataset && c.dataset.kind==="phone") push("p", c.querySelector("input").value.trim() || "—", f); else if (c.nodeName==="BR") push("t","\n",f); else if (c.nodeName==="LI") { push("t","• ",f); walk(c,f); push("t","\n",f); } else if (/^(DIV|P)$/.test(c.nodeName)) { if (out.length) push("t","\n",f); walk(c,f); } else if (/^(B|STRONG)$/.test(c.nodeName)) walk(c, { ...f, b:1 }); else if (/^(I|EM)$/.test(c.nodeName)) walk(c, { ...f, i:1 }); else walk(c,f); });
    walk(ed.current, {}); while (out.length && out[out.length-1].t==="t" && !out[out.length-1].v.trim()) out.pop(); if (out.length && out[out.length-1].t==="t") out[out.length-1].v = out[out.length-1].v.replace(/\s+$/,""); return out; };
  const save = () => { const segs = ser(); if (!segs.length) return; onSave(segs, toggleFu ? (fuOn ? fu : "") : undefined); ed.current.innerHTML = ""; setHas(false); setMenu(null); setFuOn(false); };
  if (getRef) getRef.current = () => { const segs = ser(); if (!segs.length) return null; ed.current.innerHTML = ""; setHas(false); setMenu(null); return segs; };
  const key = (e) => {
    if (menu && items.length) { if (e.key==="ArrowDown" || e.key==="ArrowUp") { e.preventDefault(); setMenu(m => ({ ...m, idx:(m.idx + (e.key==="ArrowDown" ? 1 : items.length-1)) % items.length })); return; } if (e.key==="Enter" || e.key==="Tab") { e.preventDefault(); run(items[menu.idx][0]); return; } }
    if (menu && e.key==="Escape") { e.preventDefault(); e.nativeEvent.stopPropagation(); setMenu(null); return; }
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key==="Enter") { e.preventDefault(); save(); return; }
    if (mod && e.shiftKey && (e.key==="8" || e.key==="*")) { e.preventDefault(); document.execCommand("insertUnorderedList"); }
  };
  const tb = (title, fn, child) => <button type="button" title={title} onMouseDown={e=>e.preventDefault()} onClick={fn} style={{width:28,height:28,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"#3A424A",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 13px/1 "+F}} onMouseEnter={e=>e.currentTarget.style.background="#EEF1F5"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>{child}</button>;
  const ph = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>;
  return (
    <div style={{border:"1px solid #d9d9d9",borderRadius:8,background:"#fff",position:"relative"}}>
      <style>{".nc-ed:empty:before{content:attr(data-ph);color:#94a3b8}.nc-ed ul{margin:4px 0;padding-left:20px}"}</style>
      {(!toggleFu || fuOn) && <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderBottom:"1px solid #eef0f3",font:"400 12px/16px "+F,color:"#6A717D"}}>Follow-up date
        <input type="date" value={fu} onChange={e=>onFu(e.target.value)} style={{height:30,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 8px",font:"400 13px/18px "+F,color:"#0f172a",background:"#fff"}} />
        {toggleFu && <button type="button" title="Remove follow-up" onClick={()=>{ setFuOn(false); onFu(""); }} style={{marginLeft:"auto",border:"none",background:"transparent",cursor:"pointer",color:"#8A94A6",fontSize:16,lineHeight:1}}>×</button>}
      </div>}
      <div ref={ed} className="nc-ed" contentEditable suppressContentEditableWarning data-ph={ph0 || "Write a note. Type @ to tag someone, or / to insert a phone number."} onInput={()=>{ setHas(ed.current.textContent.trim().length>0 || !!ed.current.querySelector("[data-kind=phone]")); check(); }} onClick={check} onKeyDown={key} style={{minHeight:toggleFu?84:120,maxHeight:240,overflowY:"auto",padding:"12px 14px",font:"400 13px/20px "+F,color:"#0f172a",outline:"none"}}></div>
      {menu && items.length>0 && <div style={{position:"absolute",left:14,bottom:52,minWidth:220,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 8px 24px rgba(15,23,42,0.16)",padding:4,zIndex:5}}>
        <div style={{padding:"4px 8px",font:"500 10px/14px "+F,color:"#8A94A6",textTransform:"uppercase",letterSpacing:".05em"}}>{menu.kind==="mention" ? "People" : "Insert"}</div>
        {items.map((it,i) => <div key={it[0]} onMouseDown={e=>{ e.preventDefault(); run(it[0]); }} onMouseEnter={()=>setMenu(m=>({...m,idx:i}))} style={{padding:"7px 10px",borderRadius:4,cursor:"pointer",background:i===menu.idx?"#EEF4FB":"transparent",font:"400 13px/18px "+F,color:"#0f172a"}}>{menu.kind==="mention" ? "@"+it[1] : it[1]}</div>)}
      </div>}
      <div style={{display:"flex",alignItems:"center",gap:2,padding:"6px 8px",borderTop:"1px solid #eef0f3"}}>
        {tb("Bold (Ctrl/⌘ + B)", ()=>document.execCommand("bold"), "B")}
        {tb("Italic (Ctrl/⌘ + I)", ()=>document.execCommand("italic"), <span style={{fontStyle:"italic",fontFamily:"serif",fontSize:14}}>I</span>)}
        {tb("Bullet list (Ctrl/⌘ + Shift + 8)", ()=>document.execCommand("insertUnorderedList"), <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>)}
        <span style={{width:1,height:16,background:"#e5e7eb",margin:"0 6px"}}></span>
        {tb("Mention someone (@)", ()=>{ ed.current.focus(); document.execCommand("insertText", false, "@"); check(); }, "@")}
        {tb("Insert phone number (/)", ()=>{ ed.current.focus(); const sel = window.getSelection(); if (!sel.rangeCount || !ed.current.contains(sel.anchorNode)) { const rg = document.createRange(); rg.selectNodeContents(ed.current); rg.collapse(false); sel.removeAllRanges(); sel.addRange(rg); } insPhone(); }, ph)}
        {toggleFu && <button type="button" title="Add a follow-up date with this message" onMouseDown={e=>e.preventDefault()} onClick={()=>{ const on = !fuOn; setFuOn(on); if (on && !fu) { const d = new Date(BASE); d.setDate(d.getDate()+1); onFu(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")); } if (!on) onFu(""); }} style={{display:"inline-flex",alignItems:"center",gap:6,height:28,border:"1px solid "+(fuOn?"#1677FF":"transparent"),borderRadius:4,background:fuOn?"#EEF4FF":"transparent",color:fuOn?"#1677FF":"#3A424A",cursor:"pointer",padding:"0 8px",font:"500 12px/16px "+F}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Follow-up</button>}
        {toggleFu ? <><span style={{flex:1}}></span><button type="button" disabled={!has} onMouseDown={e=>e.preventDefault()} onClick={save} title="Post (Ctrl/⌘ + Enter)" style={{height:28,border:"none",borderRadius:4,background:has?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 14px",cursor:has?"pointer":"default",font:"500 12px/16px "+F}}>Post</button></> :
        <span style={{flex:1,textAlign:"right",font:"400 11px/16px "+F,color:"#8A94A6",paddingRight:10}}>Ctrl/⌘ + Enter to add note</span>}
      </div>
    </div>
  );
}
const MOVE_PRE = { "Due Today":{fu:"2025-04-30"}, Overdue:{fu:"2025-04-29"}, "Waiting on Payer":{code:"P4"}, "Waiting on Branch":{code:"RB"}, Deferred:{code:"D5",fu:"2025-05-05"}, Escalated:{code:"ES"}, Paid:{code:"OK",closure:"Patient Paid"}, Closed:{code:"OK",closure:"Written Off"} };
function ClaimSlider({ r, onClose, saved, onSave, moveTo, cv, focusId, readOnly }) {
  const co = cv!=="claim";
  const [nsOpen, setNsOpen] = useS({}), [nsAns, setNsAns] = useS({}), [nsDone, setNsDone] = useS({}), [nsAdd, setNsAdd] = useS({}), [nsRec, setNsRec] = useS({}), [nsMenu, setNsMenu] = useS(null);
  const F = "Roboto, sans-serif", cls = r.claims || [r], single = !r.claims, mvPre = (moveTo && MOVE_PRE[moveTo]) || {};
  React.useEffect(() => { window.__aiCtx = { kind:"collection", r }; try { window.dispatchEvent(new Event("aictx")); } catch(e) {} return () => { window.__aiCtx = null; try { window.dispatchEvent(new Event("aictx")); } catch(e) {} }; }, [r]);
  const cvt = (v) => v ? (() => { const a = v.split("-"); return Math.round((new Date(+a[0],+a[1]-1,+a[2]) - new Date(2025,3,30))/86400000); })() : null;
  const fmtF = (v) => v ? v.slice(5,7)+"/"+v.slice(8,10)+"/"+v.slice(2,4) : "";
  const cl = (c) => (SEED.CODES.find(x=>x.code===c)||{}).label || c;
  const payOf = (c) => ({ got:c.paidAmt>0?"yes":"no", pays:(c.pays || (c.paidAmt>0 ? [{ ref:"", amt:String(c.paidAmt) }] : [])).map(p => ({ ref:p.ref, amt:p.amt })) });
  const sumP = (d) => d.got==="yes" ? d.pays.reduce((x,p) => x+(+p.amt||0), 0) : 0;
  const initC = (c) => ({ cat:c.category, manual:false, code:mvPre.code||c.code, fu:mvPre.fu||iso(c.followUp), closure:mvPre.closure||OUTCOMES[1], force:(moveTo && isOpen(c)) ? moveTo : null, items:[] });
  const [cs, setCs] = useS(() => { const m = {}; cls.forEach(c => { m[c.id] = initC(c); }); return m; });
  const [mp, setMp] = useS(null), [mpList, setMpList] = useS([]), [mpOpen, setMpOpen] = useS(true), [es, setEs] = useS(0), [tab, setTab] = useS("sum"), [dp, setDp] = useS({}), [ed, setEd] = useS(null), [sel, setSel] = useS(focusId || cls[0].id), [oc, setOc] = useS(() => (focusId ? { [focusId]: true } : cls.length===1 ? { [cls[0].id]: true } : {})), [asg, setAsg] = useS(r.owner), [away, setAway] = useS(false), [info, setInfo] = useS(false);
  const [cq, setCq] = useS(""), [chat, setChat] = useS([]), [side, setSide] = useS("act"), [moreOpen, setMoreOpen] = useS(false), [nfu, setNfu] = useS(""), [fnotes, setFnotes] = useS(() => (window.__collNotes && window.__collNotes[r.id]) || []), noteRef = React.useRef(null), boxRefs = React.useRef({}), scRef = React.useRef(null), mRef = React.useRef(null), H = React.useRef(null);
  const [pb, setPb] = useS({}), [pbO, setPbO] = useS({});
  const [asgM, setAsgM] = useS({}), ag = (c) => asgM[c.id]!==undefined ? asgM[c.id] : c.owner;
  const [ctab, setCtab] = useS("claims"), [cons, setCons] = useS({}), [upl, setUpl] = useS({}), [resub, setResub] = useS({}), [mman, setMman] = useS({}), [mf, setMf] = useS({}), [docSel, setDocSel] = useS(null);
  React.useEffect(() => { const h = () => { setSide("notes"); setMoreOpen(true); }; window.addEventListener("neos-slider", h); return () => window.removeEventListener("neos-slider", h); }, []);
  const askNeos = (t) => { const v = (t != null ? t : cq).trim(); if (!v) return; const a = window.__neosAsk ? window.__neosAsk(v) : ["Neos", "Assistant unavailable."]; setChat(m => [...m, { q:v, t:a[0], a:a[1] }]); setCq(""); setTimeout(() => { const el = document.getElementById("neos-thread"); if (el) el.scrollTop = el.scrollHeight; }, 30); };
  const gc = (c) => cs[c.id] || initC(c), dpay = (c) => dp[c.id] || payOf(c);
  const wkD = (c) => { const x = gc(c); return x.force || (isOpen(c) ? workFromCode(x.code, cvt(x.fu), x.closure) : c.work); };
  const dirtyC = (c) => { const x = gc(c); return (isOpen(c) && (x.code!==c.code || x.fu!==iso(c.followUp) || !!x.force)) || x.cat!==c.category || x.items.length>0; };
  const dirtyP = (c) => !!dp[c.id] && JSON.stringify(dp[c.id])!==JSON.stringify(payOf(c));
  const dirty = (c) => dirtyC(c) || dirtyP(c);
  const nDirty = cls.filter(dirty).length + cls.filter(c => ag(c)!==c.owner).length + mpList.length;
  const totB = cls.reduce((x,c) => x+c.billed, 0), totR = cls.reduce((x,c) => x+(c.paidAmt||0), 0) + mpList.reduce((x,e) => x+e.amt, 0);
  const aggC = (() => { const ws = cls.map(c => c.work), op = ws.filter(w => w!=="Closed" && w!=="Paid"); return op.length ? WPRI.find(w => op.includes(w)) : (ws.every(w => w==="Paid") ? "Paid" : "Closed"); })();
  const STT = { Denied:"Payor Rejected", Rejected:"CH Rejected", "Pending Payment":"Payor Pending", ADR:"Payor Pending", Underpaid:"Payor Accepted", Paid:"Payor Accepted", Completed:"Payor Accepted" };
  const rowOf = (c) => ({ id:c.id, name:c.patientName, mrn:c.mrn||"—", memId:c.memId, agency:c.region+" Region", branch:c.branch, clinician:"—", claimNumber:c.claimNumber, billType:"322", chargeAmt:usd(c.billed), socDate:c.date, dischargeDate:"—", submissionDate:c.date, eobDate:c.date, timely:c.dlType==="Timely filing" ? c.dlDays+" days left" : "Within limit", payor:c.payor, gw:"—", batchFile:"—", auditor:"—", ehrSync:true, exceptions:0, status:STT[c.category] || "Payor Pending", at:{ done:"thumb", progress:"hourglass", warning:"warning", intervention:"warning" }[c.at] || "hourglass", collPaid:c.paidAmt||0, collBilled:c.billed });
  const openFull = (c) => { if (!window.__openV2Drawer) return; const row = rowOf(c); row.siblings = cls.map(rowOf); window.__collAway = true; setAway(true); window.__openV2Drawer("claim", row); };
  const OPT = [["later","Work it later","Come back on the follow-up date",k=>DEFER.test(k),"D5"],["payer","Follow up with payer","Call or check the portal",k=>["P4","CC","AP"].includes(k),"P4"],["branch","Route to branch","Branch uploads or fixes something",k=>k==="RB","RB"],["esc","Escalate","Hand to the Team Lead",k=>k==="ES","ES"],["close","Close","Paid, or nothing more to do",k=>k==="OK","OK"]];
  const mc = ed ? cls.find(c => c.id===ed.id) : null, md = ed ? ed.d : null, mLive = !!mc && isOpen(mc);
  const mGot = md ? sumP(md) : 0, mWk = md && mLive ? (md.force || workFromCode(md.code, cvt(md.fu), md.closure)) : null;
  const openEd = (c, st) => { setEs(st||0); setSel(c.id); setOc(m => ({ ...m, [c.id]: true })); const x = gc(c), d = dpay(c); setEd({ id:c.id, d:{ code:x.code, fu:x.fu, closure:x.closure, force:x.force, cat:x.cat, manual:!!x.manual, items:[...x.items], got:d.got, pays:d.pays.map(p => ({ ...p })) } }); };
  const ESTEPS = mLive ? ["Payment","Status","Next step","Note"] : ["Payment","Status","Note"], lastStep = ESTEPS.length-1, esc2 = Math.min(es, lastStep), curS = ESTEPS[esc2];
  const ud = (p) => setEd(e => ({ ...e, d:{ ...e.d, ...p } }));
  const pick = (i) => { const o = OPT[i]; ud({ ...(md.manual ? {} : { force:null }), code:o[4], ...(o[0]==="later" && !md.fu ? { fu:"2025-05-05" } : {}) }); };
  const applyEd = () => { const pays = md.got==="yes" ? md.pays.filter(p => p.ref.trim() || +p.amt).map(p => ({ ref:p.ref, amt:p.amt })) : []; const nseg = noteRef.current ? noteRef.current() : null, items = nseg ? [["Note saved", "You · just now", mc.id, nseg], ...md.items] : md.items; setCs(m => ({ ...m, [mc.id]: { code:md.code, fu:md.fu, closure:md.closure, force:md.force, cat:md.cat, manual:md.manual, items } })); setDp(m => ({ ...m, [mc.id]: { got:md.got==="yes" && pays.length ? "yes" : "no", pays } })); setEd(null); };
  const doSave = () => {
    const entries = [];
    const nc = cls.map(c => { const x = gc(c), ex = mpList.filter(e => e.claimId===c.id), d0 = dpay(c), d = ex.length ? { got:"yes", pays:[...(d0.got==="yes" ? d0.pays : []), ...ex.map(e => ({ ref:e.how+(e.ref ? " · "+e.ref : ""), amt:String(e.amt), date:"04/30/25" }))] } : d0, got = sumP(d), live = isOpen(c), pc = dirtyP(c) || ex.length>0, sch = live && (x.code!==c.code || x.fu!==iso(c.followUp) || !!x.force);
      entries.push(...x.items);
      ex.forEach(e => entries.push(["Marked as paid: "+e.how+" · "+usd(e.amt)+(e.ref ? " ("+e.ref+")" : ""), "You · just now", c.id]));
      if (x.cat!==c.category) entries.push(["Claim status changed to "+QLAB(x.cat), "You · just now", c.id]);
      if (pc) entries.push(["Payment updated: received "+usd(got)+" of "+usd(c.billed), "You · just now", c.id]);
      if (moveTo && live) entries.push(["Moved from "+c.work+" to "+moveTo, "You · just now", c.id]);
      else if (live) { if (x.code!==c.code) entries.push(["Next step set to "+cl(x.code), "You · just now", c.id]); if (x.fu && x.fu!==iso(c.followUp)) entries.push(["Follow-up date set to "+fmtF(x.fu), "You · just now", c.id]); }
      if (!dirty(c) && !ex.length && ag(c)===c.owner) return c;
      let o = { ...c, owner:ag(c) };
      if (x.cat!==c.category) o = { ...o, category:x.cat };
      if (pc) o = { ...o, paidAmt:got, balance:c.billed-got, pays:d.got==="yes" ? d.pays : [] };
      if (sch) { const w = wkD(c), fo = cvt(x.fu), cz = w==="Closed" || w==="Paid"; o = { ...o, work:w, code:x.code, status:cz?"Resolved":w==="Escalated"?"Escalated":"In Progress", followUp:cz?"":fmtF(x.fu), fuOff:cz?9999:(fo==null?c.fuOff:fo), lastAction:cz?"Closed · "+x.closure:"Next step: "+cl(x.code), lastSub:"You · just now" }; }
      if (ex.length && c.billed-got<=0) o = { ...o, work:"Paid", status:"Resolved", followUp:"", fuOff:9999, lastAction:"Paid · "+ex[ex.length-1].how, lastSub:"You · just now" };
      return o; });
    cls.forEach(c => { if (ag(c)!==c.owner) entries.push(["Reassigned to "+ag(c), "You · just now", c.id]); });
    const changed = entries.length>0 || nc.some((c,i) => c!==cls[i]);
    let patch = null;
    if (changed) {
      if (single) patch = nc[0];
      else { const op = nc.filter(isOpen), rp = op.slice().sort((p,q) => p.fuOff-q.fuOff)[0] || nc[0], ws = nc.map(c => c.work), opw = ws.filter(w => w!=="Closed" && w!=="Paid");
        patch = { claims:nc, owner:nc[0].owner, category:WORST.find(k => nc.some(c => c.category===k)), paidAmt:nc.reduce((p,c)=>p+(c.paidAmt||0),0), balance:nc.reduce((p,c)=>p+c.balance,0), work:opw.length ? WPRI.find(w => opw.includes(w)) : (ws.every(w => w==="Paid") ? "Paid" : "Closed"), fuOff:rp.fuOff, followUp:rp.followUp, code:rp.code, status:op.some(c=>c.status==="Escalated") ? "Escalated" : op.length ? "In Progress" : "Resolved", lastAction:rp.lastAction, lastSub:rp.lastSub }; }
    }
    onSave && onSave(r.id, entries, patch); onClose();
  };
  H.current = (e) => {
    if (window.__collAway || info) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey, t = e.target, typing = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (mp) { const tp = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); if (k==="Escape") { e.preventDefault(); setMp(null); } else if ((e.ctrlKey || e.metaKey) && (k==="s" || k==="S")) { e.preventDefault(); saveMp(); } else if (!tp && /^[1-6]$/.test(k)) { e.preventDefault(); const h = HOW[+k-1], c = cls.find(x => x.id===mp.claimId); setMp(m => ({ ...m, how:h[0], amt:h[0]==="full" ? String(Math.max(0, remOf(c))) : m.amt })); } return; }
    if (ed) {
      if (k==="Escape") { e.preventDefault(); setEd(null); return; }
      if (mod && (k==="s" || k==="S")) { e.preventDefault(); applyEd(); return; }
      if (e.altKey && k==="Enter") { e.preventDefault(); setEs(Math.max(0, esc2-1)); return; }
      if (e.altKey && curS==="Payment" && (e.code==="KeyR" || e.code==="KeyN")) { e.preventDefault(); if (e.code==="KeyR") ud({ got:"yes", pays:md.pays.length ? md.pays.map(q => ({ ref:q.ref, amt:q.amt })) : [{ ref:"", amt:"", fresh:true }] }); else ud({ got:"no" }); return; }
      if (mod && k===" " && curS==="Payment" && md.got==="yes") { e.preventDefault(); ud({ pays:[...md.pays.map(q => ({ ref:q.ref, amt:q.amt })), { ref:"", amt:"", fresh:true }] }); return; }
      if (k==="Enter" && e.shiftKey && !mod && !(t && (t.tagName==="TEXTAREA" || t.tagName==="SELECT" || t.isContentEditable || (/^(BUTTON|A)$/.test(t.tagName) && !(t.dataset && t.dataset.opt))))) { e.preventDefault(); setEs(Math.max(0, esc2-1)); return; }
      if (k==="Enter" && !mod && !e.shiftKey && !(t && (t.tagName==="TEXTAREA" || t.tagName==="SELECT" || t.isContentEditable || (/^(BUTTON|A)$/.test(t.tagName) && !(t.dataset && t.dataset.opt))))) { e.preventDefault(); setEs(Math.min(lastStep, esc2+1)); return; }
      if (!typing && !mod && mLive && curS==="Next step" && /^[1-5]$/.test(k)) { e.preventDefault(); pick(+k-1); }
      return;
    }
    if (k==="Escape") { onClose(); return; }
    if (mod && (k==="s" || k==="S")) { e.preventDefault(); doSave(); return; }
    if (mod && (k==="e" || k==="E")) { e.preventDefault(); const c = cls.find(x => x.id===sel) || cls[0]; openEd(c); return; }
    if (typing) return;
    if (k==="ArrowDown" || k==="ArrowUp") { e.preventDefault(); const i = cls.findIndex(x => x.id===sel), n = i<0 ? 0 : Math.min(cls.length-1, Math.max(0, i+(k==="ArrowDown"?1:-1))); setSel(cls[n].id); return; }
    if ((k==="Enter" || k===" ") && t && !/^(BUTTON|A)$/.test(t.tagName) && !ed) { e.preventDefault(); setOc(m => ({ ...m, [sel]: !m[sel] })); }
  };
  React.useEffect(() => { const h = (e) => H.current && H.current(e), back = () => { window.__collAway = false; setAway(false); }; document.addEventListener("keydown", h); window.addEventListener("v2drawerclose", back); return () => { document.removeEventListener("keydown", h); window.removeEventListener("v2drawerclose", back); window.__collAway = false; }; }, []);
  React.useEffect(() => { const el = boxRefs.current[sel], ct = scRef.current; if (!el || !ct) return; const er = el.getBoundingClientRect(), cr = ct.getBoundingClientRect(); if (er.top < cr.top+8) ct.scrollTop -= (cr.top+8-er.top); else if (er.bottom > cr.bottom-8) ct.scrollTop += (er.bottom-cr.bottom+8); }, [sel, ed && ed.id]);
  React.useEffect(() => { if (!ed || !mRef.current) return; if (curS==="Note" || (curS==="Payment" && md.got==="yes")) return; mRef.current.focus(); }, [curS, ed && ed.id]);
  const inp = { height:32, border:"1px solid #d9d9d9", borderRadius:4, padding:"0 10px", font:"400 13px/18px "+F, color:"#0f172a", boxSizing:"border-box", background:"#fff" };
  const kb = (t) => <span style={{padding:"0 6px",border:"1px solid #d0d5dd",borderBottomWidth:2,borderRadius:4,background:"#fff",font:"500 11px/16px "+F,color:"#3A424A"}}>{t}</span>;
  const link = (l, fn) => <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); fn && fn(); }} style={{font:"400 11px/16px "+F,color:"#2B6A8E",textDecoration:"none",whiteSpace:"nowrap"}}>{l} →</a>;
  const sec = (t) => <div style={{font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>{t}</div>;
  const dv = { borderTop:"1px solid #eef0f3", marginTop:16, paddingTop:16 };
  const L = (t) => <div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{t}</div>, V = (t, col) => <div style={{font:"600 14px/20px "+F,color:col||"#0f172a"}}>{t}</div>;
  const editBtn = (c, txt, st) => <button type="button" onClick={()=>openEd(c, st)} style={{display:"inline-flex",alignItems:"center",gap:6,border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",font:"500 12px/16px "+F,padding:0}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>{txt||"Edit"}</button>;
  const sysOf = (c) => [...(c.taskState ? [[c.taskState==="done"?"Branch task completed":c.taskState==="blocked"?"Branch task blocked":"Routed to branch", "Branch user, "+c.branch]] : []), ...(c.followUp && isOpen(c) ? [["Follow-up set for "+c.followUp+" · "+c.code+" "+cl(c.code), "System rule"]] : []), ...(c.lastAction ? [[c.lastAction, c.lastSub]] : [])];
  const updOf = (c) => [...(saved||[]).filter(e => e[2]===c.id), ...sysOf(c)];
  const feed = cls.flatMap(c => [...fnotes.filter(n => n.cid===c.id).map(n => ({ u:["Follow-up note"+(n.fu ? " · follow-up "+fmtF(n.fu) : ""), "You · "+n.ts, c.id, n.segs], c, t:-1 })),...(saved||[]).filter(e => e[2]===c.id).map(u => ({ u, c, t:0 })), ...sysOf(c).map(u => ({ u, c, t:1 }))]).sort((p,q) => p.t-q.t);
  const MNS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const dLab = (n) => { const d = new Date(BASE); d.setDate(d.getDate()-n); return MNS[d.getMonth()]+" "+d.getDate(); };
  const ago = (w) => { const m = /(\d+)d ago/.exec(w||""); return m ? +m[1] : 0; };
  const lowc = (v) => (v||"").charAt(0).toLowerCase()+(v||"").slice(1);
  const sumFor = (c) => { const ev = [];
    (saved||[]).filter(e => e[2]===c.id).forEach(u => ev.push({ n:0, d:"Today", t:u[3] ? "A note was added" : u[0] }));
    if (c.taskState) ev.push({ n:0, d:"Today", t:(c.taskState==="done" ? "The branch finished its task" : c.taskState==="blocked" ? "The branch task is blocked" : "Routed to the branch")+" because "+lowc(c.reasonLabel) });
    if (c.lastAction) { const n = ago(c.lastSub); ev.push({ n, d:n ? dLab(n) : "Today", t:c.lastAction+" because the claim is "+QLAB(c.category).toLowerCase()+" for "+lowc(c.reasonLabel) }); }
    const past = ev.sort((p,q) => p.n-q.n).slice(0,2);
    return { past, next: c.followUp && isOpen(c) ? "Follow-up is set for "+c.followUp+" ("+cl(c.code)+")" : null }; };
  const upItem = (u, i, tag) => <div key={i} style={{display:"flex",gap:12,padding:"5px 0"}}><span style={{width:8,height:8,borderRadius:"50%",background:"#1677FF",marginTop:5,flexShrink:0}}></span><div style={{minWidth:0}}><div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{u[3] ? renderSegs(u[3]) : u[0]}</div><div style={{font:"400 11px/14px "+F,color:"#6A717D"}}>{tag ? <b style={{fontWeight:600,color:"#2B7A8C"}}>{tag}</b> : null}{tag ? " · " : ""}{u[1]}</div></div></div>;
  const PGRID = "1fr 1.15fr 1.7fr .75fr";
  const viewPay = (c) => { const d = payOf(c), has = d.got==="yes" && d.pays.length, got = sumP(d)+mpFor(c), rem = c.billed-got, GR = "1.3fr 1fr .8fr .8fr 1fr"; return (
    <div>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}><span style={{font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase"}}>Payment</span>
        <button type="button" title="Manage payment" onClick={()=>openEd(c)} style={{width:28,height:28,display:"inline-flex",alignItems:"center",justifyContent:"center",border:"1px solid #d9dee5",borderRadius:6,background:"#fff",cursor:"pointer",color:"#1677FF"}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button></div>
      <div style={{display:"flex",gap:48,marginBottom:20}}>{[["Total billed",c.billed,"#0f172a"],["Total received",got,"#0f172a"],["Total balance",rem,rem<0?"#CF1322":"#0f172a"]].map(([k,v,col]) => <div key={k}>{L(k)}<div style={{font:"600 18px/24px "+F,color:col}}>{usd(v)}</div></div>)}</div>
      <div style={{border:"1px solid #e5e7eb",borderRadius:8,overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",padding:"10px 16px",background:"#F8FAFC",borderBottom:"1px solid #e5e7eb"}}><span style={{flex:1,font:"600 13px/18px "+F,color:"#0f172a"}}>Received Remit</span><button type="button" onClick={()=>openMp(c)} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",font:"500 12px/16px "+F,padding:0}}>+ Add payment</button></div>
        {has ? <div style={{padding:"0 16px"}}>
          <div style={{display:"grid",gridTemplateColumns:GR,gap:16,padding:"10px 0",borderBottom:"1px solid #eef0f3"}}>{L("Check number")}{L("Received date")}<div style={{textAlign:"right"}}>{L("Amount")}</div><div style={{textAlign:"right"}}>{L("Total balance")}</div><div style={{textAlign:"right"}}>{L("Remit advice")}</div></div>
          {d.pays.map((p,i) => <div key={i} style={{display:"grid",gridTemplateColumns:GR,gap:16,alignItems:"center",padding:"11px 0",borderBottom:i<d.pays.length-1?"1px solid #f3f4f6":"none",font:"500 13px/18px "+F,color:"#0f172a"}}>
            <span style={{display:"inline-flex",alignItems:"center",gap:8,minWidth:0}}>{p.ref || "No reference"}{c.remit && i===0 && <span style={{padding:"0 8px",borderRadius:999,background:"#EEF4FF",color:"#1D4ED8",font:"500 11px/16px "+F,whiteSpace:"nowrap"}}>835</span>}</span>
            <span style={{fontWeight:400,color:"#3A424A"}}>{p.date || (c.remit ? "04/22/25" : "04/30/25")}</span>
            <span style={{textAlign:"right"}}>{usd(+p.amt||0)}</span>
            <span style={{textAlign:"right",color:c.billed-d.pays.slice(0,i+1).reduce((x,q)=>x+(+q.amt||0),0)<0?"#CF1322":"#0f172a"}}>{usd(c.billed-d.pays.slice(0,i+1).reduce((x,q)=>x+(+q.amt||0),0))}</span>
            <span style={{textAlign:"right"}}>{c.remit && i===0 ? <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); }} style={{font:"500 12px/16px "+F,color:"#1677FF",textDecoration:"none",whiteSpace:"nowrap"}} onMouseEnter={e=>e.currentTarget.style.textDecoration="underline"} onMouseLeave={e=>e.currentTarget.style.textDecoration="none"}>View remit advice</a> : <span style={{color:"#B0B7C3"}}>—</span>}</span>
          </div>)}
        </div> : <div style={{padding:"16px",font:"400 13px/20px "+F,color:"#8A94A6"}}>No remit received yet</div>}
      </div>
    </div>); };
  const unsaved = (c) => { const x = gc(c), d = dpay(c), bits = []; if (x.cat!==c.category) bits.push("claim status "+QLAB(x.cat)); if (dirtyP(c)) bits.push("payment "+usd(sumP(d))+" received"); if (isOpen(c) && (x.force || x.code!==c.code)) bits.push("next step "+(x.force ? x.force : cl(x.code))); if (isOpen(c) && x.fu && x.fu!==iso(c.followUp)) bits.push("follow-up "+fmtF(x.fu)); if (x.items.length) bits.push(x.items.length+(x.items.length===1?" note":" notes")); return bits.join(" · "); };
  const tf = cls.map(c => c.dlType==="Timely filing" ? c.dlDays : null).filter(v => v!=null), tfMin = tf.length ? Math.min.apply(null, tf) : null, tfRisk = tfMin!=null && tfMin<=30;
  const mUnder = md ? md.pays : [];
  const mpFor = (c) => mpList.filter(e => e.claimId===c.id).reduce((a,e) => a+e.amt, 0), remOf = (c) => c.billed-(c.paidAmt||0)-mpFor(c), mpTot = mpList.reduce((a,e) => a+e.amt, 0), hasBal = cls.some(c => remOf(c)>0);
  const HOW = [["full","Payer paid in full"],["part","Payer paid partially"],["patient","Patient paid"],["appeal","Appeal won"],["second","Secondary payer paid"],["other","Others"]];
  const openMp = (cc) => { const c = (cc && cc.claimNumber ? cc : null) || cls.find(x => remOf(x)>0) || cls[0]; setMp({ claimId:c.id, how:"full", amt:String(Math.max(0, remOf(c))), ref:"", other:"" }); };
  const saveMp = () => { const a = +mp.amt; if (!(a>0)) return; setMpList(l => [...l, { id:"m"+Math.random().toString(36).slice(2,7), claimId:mp.claimId, how:mp.how==="other" ? (mp.other.trim() || "Other") : (HOW.find(h => h[0]===mp.how)||[])[1], ref:mp.ref.trim(), amt:a }]); setMp(null); setMpOpen(true); };
  const blurS = (ed || mp) ? { filter:"blur(3px)", opacity:0.5, pointerEvents:"none", transition:"filter .15s, opacity .15s" } : { transition:"filter .15s, opacity .15s" };
  const editUI = (ed && mc && md) ? (
    <div ref={mRef} tabIndex={-1} style={{width:"100%",boxSizing:"border-box",minWidth:0,border:"1px solid #BAD7FF",borderRadius:8,background:"#F8FBFF",outline:"none"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #DCE9FA",font:"600 13px/18px "+F,color:"#0f172a"}}>Editing <span style={{color:"#2B7A8C"}}>{mc.claimNumber}</span><span style={{font:"400 12px/16px "+F,color:"#6A717D",marginLeft:10}}>Nothing changes until you click Save Changes at the bottom.</span></div>
      <div style={{display:"flex",gap:8,padding:"10px 16px",borderBottom:"1px solid #DCE9FA"}}>{ESTEPS.map((n,i) => { const on = i===esc2, done = i<esc2; return <button key={n} type="button" onClick={()=>setEs(i)} style={{display:"inline-flex",alignItems:"center",gap:8,padding:"4px 12px 4px 4px",border:"1px solid "+(on?"#1677FF":"#d9d9d9"),borderRadius:6,background:on?"#fff":"transparent",cursor:"pointer",font:(on?"600":"500")+" 12px/16px "+F,color:on?"#1677FF":"#3A424A"}}><span style={{width:20,height:20,borderRadius:"50%",background:on||done?"#1677FF":"#d9d9d9",color:"#fff",font:"600 11px/20px "+F,textAlign:"center"}}>{done?"✓":i+1}</span>{n}</button>; })}</div>
      <div style={{padding:"16px 16px 18px"}}>
              {curS==="Payment" && <div>
                {sec("Payment")}
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,marginBottom:12}}>
                  <span style={{display:"inline-flex",gap:2,padding:2,background:"#EEF1F5",borderRadius:6}}>{[["yes","Received","R"],["no","Not received","N"]].map(([k,l,hk]) => { const on = md.got===k; return <button key={k} type="button" onClick={()=>ud(k==="yes" ? { got:"yes", pays:md.pays.length ? md.pays : [{ ref:"", amt:"", fresh:true }] } : { got:"no" })} style={{width:k==="yes"?132:156,justifyContent:"center",padding:"4px 0",border:"none",borderRadius:4,background:on?"#fff":"transparent",boxShadow:on?"0 1px 2px rgba(15,23,42,0.12)":"none",cursor:"pointer",font:(on?"600":"500")+" 12px/16px "+F,color:on?"#0f172a":"#6A717D"}}>{l} <span style={{marginLeft:4,font:"400 10px/14px "+F,color:"#8A94A6"}}>Alt+{hk}</span></button>; })}</span>
                  <div style={{display:"flex",gap:28,flexShrink:0}}><div style={{textAlign:"right"}}>{L("Billed")}{V(usd(mc.billed))}</div><div style={{textAlign:"right"}}>{L("Balance")}{V(usd(mc.billed-mGot), mc.billed-mGot<0?"#CF1322":"#0f172a")}</div></div>
                </div>
                {md.got==="yes" ? <div>
                  <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr 28px",gap:10,marginBottom:6}}>{L("Check / reference number")}{L("Amount received")}<span></span></div>
                  {mUnder.map((p,i) => <div key={i} style={{display:"grid",gridTemplateColumns:"1.4fr 1fr 28px",gap:10,marginBottom:8,alignItems:"center"}}>
                    <input autoFocus={!!p.fresh || i===0} value={p.ref} placeholder="e.g. check no. 10432" onChange={e=>ud({ pays:mUnder.map((q,j) => j===i ? { ...q, ref:e.target.value } : q) })} style={{...inp,width:"100%"}} />
                    <input type="number" min="0" step="0.01" value={p.amt} placeholder="0.00" onChange={e=>ud({ pays:mUnder.map((q,j) => j===i ? { ...q, amt:e.target.value } : q) })} style={{...inp,width:"100%"}} />
                    <button type="button" title="Remove payment" onClick={()=>ud({ pays:mUnder.length>1 ? mUnder.filter((q,j) => j!==i) : [{ ref:"", amt:"" }] })} style={{width:28,height:28,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"#8A94A6",fontSize:18,lineHeight:1}}>×</button>
                  </div>)}
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <button type="button" onClick={()=>ud({ pays:[...mUnder.map(q => ({ ref:q.ref, amt:q.amt })), { ref:"", amt:"", fresh:true }] })} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",font:"500 12px/16px "+F,padding:"4px 0"}}>+ Add more payment <span style={{color:"#8A94A6",fontWeight:400}}>(Ctrl+Space)</span></button>
                    <div style={{textAlign:"right"}}>{L("Total received")}{V(usd(mGot))}</div>
                  </div>
                </div> : <div style={{font:"400 13px/20px "+F,color:"#8A94A6"}}>No payment received for this claim.</div>}
              </div>}
              {curS==="Status" && <div>
                {sec("Status")}
                <div style={{display:"grid",gridTemplateColumns:mLive?"1fr 1fr":"1fr",gap:16,maxWidth:mLive?"none":320}}>
                  <div>{L("Claim status")}<select value={md.cat} onChange={e=>ud({ cat:e.target.value })} style={{...inp,width:"100%",marginTop:4}}>{QDEF.map(([k]) => <option key={k} value={k}>{QLAB(k)}</option>)}</select></div>
                  {mLive && <div>{L("Collection status")}<select value={mWk} onChange={e=>ud({ force:e.target.value, manual:true })} style={{...inp,width:"100%",marginTop:4}}>{WORKS.map(w => <option key={w}>{w}</option>)}</select></div>}
                </div>
                {mLive && <div style={{font:"400 11px/16px "+F,color:"#6A717D",marginTop:10}}>Picking a collection status here keeps it. Otherwise it follows the next step you choose on the next screen.</div>}
              </div>}
              {mLive && curS==="Next step" && <div>
                {sec("Next step")}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>{OPT.map(([k,l,d,f,id],i) => { const on = !md.force && f(md.code); return <button key={k} type="button" data-opt="1" onClick={()=>pick(i)} style={{textAlign:"left",padding:"12px 14px",border:"1px solid "+(on?"#1677FF":"#d9d9d9"),background:on?"#F0F7FF":"#fff",borderRadius:8,cursor:"pointer",position:"relative"}}><span style={{position:"absolute",top:10,right:10}}>{kb(String(i+1))}</span><div style={{font:"600 13px/18px "+F,color:on?"#1677FF":"#0f172a"}}>{l}</div><div style={{font:"400 11px/16px "+F,color:"#6A717D",marginTop:2}}>{d}</div></button>; })}</div>
                <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginTop:12,font:"400 12px/16px "+F,color:"#6A717D"}}>{co ? <>Collection status after saving <WorkTag w={mWk} /></> : (md.code==="OK" && !md.force ? <span>Closure reason</span> : null)}
                  {!md.force && md.code==="OK" && <select value={md.closure} onChange={e=>ud({ closure:e.target.value })} style={{...inp,height:28,font:"400 12px/16px "+F}}>{OUTCOMES.filter(o => o!=="Patient Paid").map(o=><option key={o}>{o}</option>)}</select>}
                </div>
              </div>}
              {curS==="Note" && <div>
                {sec("Note")}
                <NoteComposer F={F} autoFocus getRef={noteRef} fu={md.fu} onFu={(v)=>ud({ ...(md.manual ? {} : { force:null }), fu:v })} onSave={(segs)=>ud({ items:[["Note saved", "You · just now", mc.id, segs], ...md.items] })} />
                {md.items.length>0 && <div style={{marginTop:12}}><div style={{font:"500 11px/16px "+F,color:"#B7791F",marginBottom:4}}>Notes added (saved with Save Changes)</div>{md.items.map((u,i) => upItem(u, i))}</div>}
              </div>}
            </div>
      <div style={{borderTop:"1px solid #DCE9FA",padding:"12px 16px",display:"flex",alignItems:"center",gap:12}}>
              <div style={{display:"flex",alignItems:"center",gap:8,flex:1,font:"400 11px/16px "+F,color:"#6A717D",flexWrap:"wrap"}}>{curS==="Payment" && <>{kb("Enter")}Next {kb("Ctrl+Space")}Add payment {kb("Alt+R")}Received {kb("Alt+N")}Not received</>}{curS==="Next step" && <>{kb("1–5")}Choose {kb("Enter")}Next {kb("Shift+Enter")}Back</>}{curS==="Note" && <>{kb("Ctrl+Enter")}Add note {kb("Ctrl+S")}Done</>} {esc2>0 && <>{kb("Alt+Enter")}Back</>} {kb("Esc")}Cancel</div>
              {esc2>0 && <button type="button" onClick={()=>setEs(esc2-1)} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 16px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Back</button>}
              <button type="button" onClick={()=>setEd(null)} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
              {esc2<lastStep ? <button type="button" onClick={()=>setEs(esc2+1)} style={{height:32,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 20px",cursor:"pointer",font:"500 13px/18px "+F}}>Next</button> : <button type="button" onClick={applyEd} style={{height:32,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 20px",cursor:"pointer",font:"500 13px/18px "+F}}>Done</button>}
            </div>
    </div>) : null;
  const isDen = (c) => ["Denied","Rejected","ADR"].includes(c.category);
  const ehrDocs = (c) => { const h = pHash(c.id); if (h%3===0) return []; return [["Plan of care","HCHB clinical record"],["Signed orders","HCHB clinical record"],["Visit notes","HCHB clinical record"]].slice(0, 2+h%2); };
  const accD = (c, got) => <div style={{padding:"4px 12px 12px"}}>{[["Claim number",c.claimNumber],["Payer",c.payor],["Claim status",QLAB(c.category)],["Reason",c.reasonLabel+" · "+c.payerCode],["Billed",usd(c.billed)],["Received",usd(got)],["Balance",usd(c.billed-got)],["Branch",c.branch+" · "+c.region],["Days open",c.daysOpen ? c.daysOpen+"d" : "—"],["Deadline",isOpen(c)&&c.dlDays!=null ? c.dlType+" · "+c.dlDays+" days" : "—"]].map(([k,v]) => <div key={k} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"4px 0",font:"400 12px/16px "+F}}><span style={{color:"#6A717D",flexShrink:0}}>{k}</span><span style={{color:"#0f172a",fontWeight:500,textAlign:"right",minWidth:0}}>{v}</span></div>)}</div>;
  const remitNA = (c) => <div style={{padding:"28px 20px",border:"1px dashed #d0d7e2",borderRadius:8,textAlign:"center",font:"400 13px/20px "+F,color:"#6A717D"}}><b style={{display:"block",font:"600 14px/20px "+F,color:"#0f172a",marginBottom:4}}>No remittance for {QLAB(c.category).toLowerCase()} claims</b>Payment and remit advice appear here once the payer pays. Work the denial in the Claims tab.</div>;
  const SPK = (id) => <svg width="16" height="16" viewBox="0 0 28 28" style={{flexShrink:0}}><defs><linearGradient id={id} x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4285F4"/><stop offset=".5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs><path d="M14 1c.9 6.9 6.1 12.1 13 13-6.9.9-12.1 6.1-13 13-.9-6.9-6.1-12.1-13-13C7.9 13.1 13.1 7.9 14 1z" fill={"url(#"+id+")"}/></svg>;
  const manualUI = (c) => { const bal = Math.max(0, c.billed-(c.paidAmt||0)-mpFor(c)), f = { act:"Resubmit with corrections", fix:"", fixNote:"", lvl:"First-level appeal", amt:"", basis:"", wreason:"", approver:"", ask:"", cb:"", method:"", who:"", fu:"", note:"", ...(mf[c.id]||{}) }, set = (p) => setMf(m => ({ ...m, [c.id]:{ ...f, ...p } })), lb = (t) => <div style={{font:"400 11px/16px "+F,color:"#6A717D",marginBottom:4}}>{t}</div>, fld = { ...inp, width:"100%" };
    const sel = (k, opts, ph) => <select value={f[k]} onChange={e=>set({ [k]:e.target.value })} style={fld}>{ph && <option value="">{ph}</option>}{opts.map(o=><option key={o}>{o}</option>)}</select>;
    const txt = (k, ph, type) => <input type={type||"text"} value={f[k]} onChange={e=>set({ [k]:e.target.value })} placeholder={ph} style={fld} />;
    const amtV = f.amt!=="" ? f.amt : String(bal), amtNum = parseFloat(amtV) || 0;
    const amtF = (t) => <div>{lb(t)}<div style={{position:"relative"}}><span style={{position:"absolute",left:10,top:7,font:"400 13px/18px "+F,color:"#6A717D"}}>$</span><input type="number" min="0" value={amtV} onChange={e=>set({ amt:e.target.value })} style={{...fld,paddingLeft:22}} /></div></div>;
    const need = f.act==="Resubmit with corrections" ? !!f.fix : f.act==="File appeal" ? amtNum>0 : f.act==="Request write-off" ? amtNum>0 && !!f.wreason && !!f.approver : !!f.ask;
    const ok = need && !!f.method, sec = (t, sub) => <div style={{marginBottom:12}}><div style={{font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase"}}>{t}</div>{sub && <div style={{font:"400 12px/18px "+F,color:"#8A94A6",marginTop:2}}>{sub}</div>}</div>;
    const g2 = { display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 };
    return (
    <div>
      <div style={{padding:"0 0 16px",borderBottom:"1px solid #eef0f3",marginBottom:16}}>
        {sec("Action","Pick what you are doing. The fields below follow your choice.")}
        <div style={{maxWidth:320,marginBottom:14}}>{lb("Action")}{sel("act",["Resubmit with corrections","File appeal","Request write-off","Call payer first"])}</div>
        {f.act==="Resubmit with corrections" && <div style={g2}><div>{lb("What was corrected")}{sel("fix",["Diagnosis code","Modifier","Authorization number","Member ID","Billing provider","Other"],"Select")}</div><div>{lb("Corrected value")}{txt("fixNote","e.g. new code or number")}</div></div>}
        {f.act==="File appeal" && <div style={g2}><div>{lb("Appeal level")}{sel("lvl",["First-level appeal","Second-level appeal","External review"])}</div>{amtF("Amount disputed (balance "+usd(bal)+")")}<div style={{gridColumn:"1 / -1"}}>{lb("Basis for appeal")}{sel("basis",["Medical necessity","Contract rate underpaid","Timely filing proof","Records submitted","Other"],"Select")}</div></div>}
        {f.act==="Request write-off" && <div><div style={{display:"flex",alignItems:"baseline",gap:10,padding:"10px 14px",background:"#FFF7E6",border:"1px solid #FFD591",borderRadius:6,marginBottom:14}}><span style={{font:"400 12px/18px "+F,color:"#6A717D"}}>Outstanding balance</span><b style={{font:"600 15px/20px "+F,color:"#0f172a"}}>{usd(bal)}</b></div><div style={g2}>{amtF("Amount to write off")}<div>{lb("Write-off reason")}{sel("wreason",["Timely filing missed","Non-covered service","Uncollectible","Small balance","Contractual adjustment"],"Select")}</div><div>{lb("Approver")}{sel("approver",SEED.USERS.filter(u=>u.role!=="branch").map(u=>u.name),"Select approver")}</div></div></div>}
        {f.act==="Call payer first" && <div style={g2}><div style={{gridColumn:"1 / -1"}}>{lb("What to confirm")}{sel("ask",["Claim status","Denial reason detail","Documents required","Appeal process","Payment date"],"Select")}</div><div>{lb("Expected callback")}{txt("cb","",  "date")}</div></div>}
      </div>
      <div>
        {sec("Contact","How and who you reached, and when to follow up.")}
        <div style={g2}>
          <div>{lb("Contact method")}{sel("method",["Payer portal","Phone","Fax","Email"],"Select")}</div>
          <div>{lb("Person and reference")}{txt("who","Rep name or call ref")}</div>
          <div>{lb("Follow-up date")}{txt("fu","","date")}</div>
          <div>{lb("Attachment")}<label style={{...fld,display:"flex",alignItems:"center",cursor:"pointer",color:"#1677FF",font:"500 12px/18px "+F}}><input type="file" style={{display:"none"}} onChange={e=>{ const n = e.target.files && e.target.files[0] ? e.target.files[0].name : ""; setUpl(m=>({...m,[c.id]:n})); }} /><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{upl[c.id] ? upl[c.id] : "+ Attach file"}</span></label></div>
        </div>
        <div style={{marginTop:14}}>{lb("Note")}<textarea value={f.note} onChange={e=>set({ note:e.target.value })} placeholder="What was done, what happens next" rows={2} style={{...fld,height:"auto",padding:"8px 10px",resize:"vertical"}}></textarea></div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginTop:16}}>
        <button type="button" disabled={!ok} onClick={()=>setResub(m=>({...m,[c.id]:"manual"}))} style={{height:34,border:"none",borderRadius:4,background:ok?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 18px",cursor:ok?"pointer":"not-allowed",font:"500 13px/18px "+F}}>{f.act==="Request write-off" ? "Submit write-off" : f.act==="File appeal" ? "File appeal" : f.act==="Call payer first" ? "Log call" : "Save and resubmit"}</button>
        {!ok && <span style={{font:"400 11px/16px "+F,color:"#8A94A6"}}>{need ? "Pick a contact method to continue" : "Complete the action fields to continue"}</span>}
      </div>
    </div>); };
  const docsFor = () => { const c = cls.find(z => z.id===sel) || cls[0]; if (!c) return []; const h = pHash(c.id), out = [{ id:"img", t:"Claim image ("+(800+h%90)+")", s:"Submitted", body:["Claim "+c.claimNumber,"Payer: "+c.payor,"Billed: "+usd(c.billed),"Form: CMS-1450 (UB-04)"] },{ id:"ack", t:"Acknowledgments", s:"999 accepted, 277CA", body:["999 — Accepted","277CA — "+(c.category==="Rejected"?"Rejected at clearinghouse: "+c.reasonLabel:"Accepted for adjudication"),"Payer claim control number on file"] }]; ehrDocs(c).forEach(([n,s],i) => out.push({ id:"e"+i, t:n, s, body:[n+" — "+c.patientName,"Source: "+s,"Dated within the episode of care","Signed and on file"] })); if (c.category==="ADR") out.push({ id:"adr", t:"ADR letter", s:"Documents requested by the MAC", body:["Additional Documentation Request from "+c.payor,"Reason: "+c.reasonLabel+" ("+c.payerCode+")","Respond within the payer deadline"] }); return out; };
  const scenUI = (c, ro) => { const k0 = scenOf(c), pst = pb[c.id], k = (pst && pst.flow) || k0, P = PLAYBOOKS[k], ids = Object.keys(P.steps), carc = (SEED.CARC||{})[c.payerCode] || c.reasonLabel;
    const st = pb[c.id] || { step:scenStart(c,k0), hist:[], end:null, draft:{ vals:{}, pick:null } }, dr = st.draft || { vals:{}, pick:null }, cur = P.steps[st.step], flds = (PB_FIELDS[st.step] || []).filter(f => (!f.when || f.when(dr.vals)) && (f.pick==null || dr.pick===f.pick));
    const upd = (patch) => setPb(m => { const o = m[c.id] || st; return { ...m, [c.id]:{ ...o, ...patch } }; });
    const setV = (id, v) => upd({ draft:{ ...dr, vals:{ ...dr.vals, [id]:v } } });
    const reqOk = flds.every(f => f.type==="ehr" || f.type==="hint" || !f.req || (f.type==="check" ? (dr.vals[f.id]||[]).length : dr.vals[f.id]));
    const can = !ro && dr.pick!=null && reqOk;
    const sumV = (vals) => Object.keys(vals||{}).map(x => { const v = vals[x]; return Array.isArray(v) ? v.join(", ") : v; }).filter(Boolean).join(" · ");
    const go = () => { const o = cur.out[dr.pick], nx = o[1], sw = typeof nx==="object" && nx.to, tail = sw ? " · continues in "+nx.hand : typeof nx==="string" ? "" : nx.hand ? " · continues in "+nx.hand : " · "+PB_END[nx.end][0], note = sumV(dr.vals);
      upd({ flow:sw ? nx.to[0] : k, step:sw ? nx.to[1] : (typeof nx==="string")?nx:st.step, hist:[...st.hist, { flow:k, step:st.step, out:o[0], code:o[2]||"", note, vals:dr.vals, nxt:typeof nx==="string" ? "Next: "+nx : nx.hand ? "Continues in "+nx.hand : PB_END[nx.end][0] }], end:(typeof nx==="string"||sw)?null:nx, draft:{ vals:{}, pick:null } });
      onSave && onSave(r.id, [[P.title+" · "+st.step+" "+cur.t+": "+o[0]+(o[2] ? " ["+o[2]+"]" : "")+tail+(note ? " ("+note+")" : ""), "You · just now", c.id]], null); };
    const undo = () => { const h = st.hist[st.hist.length-1]; if (!h) return; upd({ flow:h.flow||k, step:h.step, hist:st.hist.slice(0,-1), end:null, draft:{ vals:{}, pick:null } }); onSave && onSave(r.id, [[PLAYBOOKS[h.flow||k].title+" · Reverted "+h.step+" "+PLAYBOOKS[h.flow||k].steps[h.step].t, "You · just now", c.id]], null); };
    const ctx = k==="E3" ? [["Denial code", c.payerCode+" · "+carc],["Payer", c.payor],["Billed", usd(c.billed)]] : k==="E4" ? [["Denial code", c.payerCode+" · "+carc],["Deadline", c.dlDays!=null ? c.dlType+" · "+c.dlDays+" days" : "—"],["Billed", usd(c.billed)]] : k==="F" ? [["Request", c.payerCode],["Response due", c.dlDays!=null ? c.dlDays+" days" : "—"],["Records in EHR", ehrDocs(c).length ? ehrDocs(c).map(d=>d[0]).join(", ") : "None found"]] : [["Balance", usd(c.balance)],["Days open", (c.ageD||0)+" days"],["Client threshold", usd(5000)+" · "+(c.billed>=5000 ? "needs approval" : "within threshold")]];
    const who = (w) => { if (w==="hitl") return null; const t = PB_WHO[w]; return <span style={{padding:"0 8px",border:"1px solid "+t[3],borderRadius:6,background:t[2],color:t[1],font:"500 11px/16px "+F,whiteSpace:"nowrap"}}>{t[0]}</span>; };
    const reached = new Set(st.hist.map(h=>h.step)), lab = { font:"500 12px/16px "+F, color:"#3A424A", marginBottom:6 }, inp2 = { width:"100%", boxSizing:"border-box", height:34, border:"1px solid #d9d9d9", borderRadius:4, padding:"0 10px", font:"400 13px/18px "+F, color:"#0f172a", background:ro?"#F7F8FA":"#fff" };
    const field = (f) => { const v = dr.vals[f.id]; return (
      <div key={f.id} style={{gridColumn:(f.type==="area"||f.type==="check"||f.type==="upload"||f.type==="ehr"||f.type==="hint")?"1 / -1":undefined,minWidth:0}}>
        {f.type==="hint" && <div style={{padding:"10px 12px",border:"1px solid #E4E8EE",borderRadius:6,background:"#F7F9FC",font:"400 12px/18px "+F,color:"#3A424A"}}>{f.fn(c)}</div>}
        {f.type!=="ehr" && f.type!=="hint" && <div style={lab}>{f.label}{f.req ? <span style={{color:"#CF1322"}}> *</span> : <span style={{color:"#8A94A6",fontWeight:400}}> · optional</span>}</div>}
        {f.type==="ehr" && <div style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",border:"1px solid #BAD7FF",borderRadius:8,background:"#F0F7FF"}}>
          <div style={{flex:1,minWidth:0}}><div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{c.claimNumber} · {c.patientName}</div><div style={{font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{v ? "Opened in HCHB. Make the correction there, then come back and continue." : "Open this claim in HCHB to make the correction."}</div></div>
          <button type="button" disabled={ro} onClick={()=>{ if (window.__openEHR) window.__openEHR(c); setV(f.id,"opened"); }} style={{height:34,border:"1px solid #1677FF",borderRadius:4,background:"#fff",color:"#1677FF",padding:"0 16px",cursor:ro?"not-allowed":"pointer",font:"500 13px/18px "+F,display:"inline-flex",alignItems:"center",gap:8,whiteSpace:"nowrap",flexShrink:0}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>Open claim in EHR</button>
        </div>}
        {f.type==="text" && <input disabled={ro} value={v||""} onChange={e=>setV(f.id,e.target.value)} placeholder={f.ph||""} style={inp2} />}
        {f.type==="date" && <input disabled={ro} type="date" value={v||""} onChange={e=>setV(f.id,e.target.value)} style={inp2} />}
        {f.type==="select" && <select disabled={ro} value={v||""} onChange={e=>setV(f.id,e.target.value)} style={{...inp2,color:v?"#0f172a":"#94a3b8"}}><option value="">Select…</option>{(f.opts || SEED.USERS.filter(u=>u.role==="lead").map(u=>u.name)).map(o => <option key={o} value={o} style={{color:"#0f172a"}}>{o}</option>)}</select>}
        {f.type==="area" && <textarea disabled={ro} value={v||""} onChange={e=>setV(f.id,e.target.value)} rows={3} placeholder={f.ph||""} style={{...inp2,height:"auto",padding:"8px 10px",resize:"vertical"}} />}
        {f.type==="check" && <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{f.opts.map(o => { const cur2 = v||[], on = cur2.includes(o); return <label key={o} style={{display:"inline-flex",alignItems:"center",gap:8,height:32,padding:"0 12px",border:"1px solid "+(on?"#1677FF":"#d9d9d9"),borderRadius:4,background:on?"#F0F7FF":ro?"#F7F8FA":"#fff",cursor:ro?"default":"pointer",font:"400 13px/18px "+F,color:"#0f172a"}}><input disabled={ro} type="checkbox" checked={on} onChange={()=>setV(f.id, on ? cur2.filter(x=>x!==o) : [...cur2,o])} style={{margin:0}} />{o}</label>; })}</div>}
        {f.type==="upload" && <label style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,padding:"16px",border:"1.5px dashed "+(v?"#389E0D":"#b9c8dc"),borderRadius:8,background:ro?"#F7F8FA":"#fff",cursor:ro?"default":"pointer",font:"400 13px/18px "+F,color:"#3A424A"}}><input disabled={ro} type="file" style={{display:"none"}} onChange={e=>setV(f.id, e.target.files && e.target.files[0] ? e.target.files[0].name : "")} />{v ? <b style={{fontWeight:600,color:"#389E0D"}}>{v}</b> : <><b style={{fontWeight:600,color:ro?"#8A94A6":"#1677FF"}}>Choose a file</b><span style={{color:"#8A94A6"}}>PDF, image or document</span></>}</label>}
      </div>); };
    const outBlk = (
            <div>
              <div style={lab}>Outcome <span style={{color:"#CF1322"}}>*</span></div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>{cur.out.map((o,i) => { const on = dr.pick===i; return (
                <label key={o[0]} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",border:"1px solid "+(on?"#1677FF":"#dfe4ea"),background:on?"#F0F7FF":ro?"#F7F8FA":"#fff",borderRadius:8,cursor:ro?"default":"pointer"}}>
                  <input disabled={ro} type="radio" name={"pb-"+c.id+st.step} checked={on} onChange={()=>upd({ draft:{ ...dr, pick:i } })} style={{margin:0}} />
                  <span style={{font:"500 13px/18px "+F,color:"#0f172a",flex:1}}>{o[0]}</span>
                  {o[2] && <span style={{padding:"0 6px",borderRadius:4,background:"#E6F4FF",color:"#1677FF",font:"600 10px/16px "+F}}>{o[2]}</span>}
                  <span style={{font:"400 12px/16px "+F,color:"#6A717D"}}>{typeof o[1]==="string" ? "Next: "+o[1] : o[1].to ? "Continues in Flow "+o[1].to[0] : o[1].hand ? "Hand-off" : "End"}</span>
                </label>); })}</div>
            </div>
    );
    if (ro) return (
    <div style={{border:"1px solid #FFE0B2",borderRadius:8,background:"#FFFDF8",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderBottom:"1px solid #FDEBD0"}}><span style={{font:"600 14px/20px "+F,color:"#0f172a"}}>{P.title}</span><span style={{marginLeft:"auto",padding:"0 10px",border:"1px solid #FFD591",borderRadius:999,background:"#fff",color:"#D46B08",font:"600 11px/18px "+F}}>Flow {k}</span></div>
      <div style={{padding:"16px",display:"flex",flexDirection:"column",gap:14}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:14}}>{ctx.map(([x,y]) => <div key={x} style={{minWidth:0}}>{L(x)}<div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{y}</div></div>)}</div>
        <div style={{font:"600 12px/16px "+F,color:"#6A717D",textTransform:"uppercase",letterSpacing:".04em"}}>Activity</div>
        {st.hist.length===0 && <div style={{padding:"14px 16px",border:"1px dashed #d9dee6",borderRadius:8,font:"400 13px/18px "+F,color:"#8A94A6"}}>The collector has not started this flow yet.</div>}
        {st.hist.map((h,i) => { const hs = PLAYBOOKS[h.flow||k].steps[h.step], hf = (PB_FIELDS[h.step] || []).filter(f => f.type!=="hint" && f.type!=="ehr"), shown = hf.filter(f => { const v = (h.vals||{})[f.id]; return Array.isArray(v) ? v.length : v; }); return (
          <div key={i} style={{border:"1px solid #BAD7FF",borderRadius:8,background:"#F0F7FF",padding:"12px 16px",display:"flex",flexDirection:"column",gap:10}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{font:"600 12px/18px "+F,color:"#1677FF"}}>{h.step}</span><span style={{font:"600 13px/18px "+F,color:"#0f172a"}}>{hs.t}</span><span style={{marginLeft:"auto",font:"600 11px/16px "+F,color:"#389E0D"}}>Completed</span></div>
            {shown.length>0 && <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}>{shown.map(f => { const v = h.vals[f.id]; return <div key={f.id} style={{minWidth:0,gridColumn:(f.type==="area"||f.type==="check")?"1 / -1":undefined}}><div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{f.label}</div><div style={{font:"500 13px/18px "+F,color:"#0f172a",wordBreak:"break-word"}}>{Array.isArray(v) ? v.join(", ") : v}</div></div>; })}</div>}
            <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",font:"400 12px/16px "+F,color:"#6A717D"}}><span>Outcome</span><b style={{font:"600 13px/18px "+F,color:"#0f172a"}}>{h.out}</b>{h.code && <span style={{padding:"0 6px",borderRadius:4,background:"#fff",color:"#1677FF",font:"600 10px/16px "+F}}>{h.code}</span>}{h.nxt && <span>· {h.nxt}</span>}</div>
          </div>); })}
      </div>
    </div>);
    return (
    <div>
      <div style={{display:"flex",flexDirection:"column",gap:18}}>
        {st.hist.length>0 && <div style={{display:"flex",flexDirection:"column",gap:8}}>{st.hist.map((h,i) => { const key = c.id+"|"+i+"|"+h.step, open = !!pbO[key], hf = (PB_FIELDS[h.step] || []).filter(f => f.type!=="hint" && f.type!=="ehr"), shown = hf.filter(f => { const v = (h.vals||{})[f.id]; return Array.isArray(v) ? v.length : v; }); return (
          <div key={key} style={{border:"1px solid "+(open?"#BFE3A8":"#e5e7eb"),borderRadius:8,background:"#fff",overflow:"hidden"}}>
            <button type="button" aria-expanded={open} onClick={()=>setPbO(m => ({ ...m, [key]:!m[key] }))} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",border:"none",background:open?"#F6FFED":"#fff",cursor:"pointer",textAlign:"left",font:"400 12px/18px "+F,color:"#3A424A"}}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink:0,color:"#6A717D",transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
              <span style={{width:36,flexShrink:0,font:"600 12px/18px "+F,color:"#389E0D"}}>{h.step}</span>
              <span style={{minWidth:0,flex:1}}><b style={{fontWeight:600,color:"#0f172a"}}>{PLAYBOOKS[h.flow||k].steps[h.step].t}</b> — {h.out}{h.code ? " ["+h.code+"]" : ""}{h.note && !open ? <span style={{color:"#6A717D"}}> · {h.note}</span> : null}</span>
              <span style={{font:"600 11px/16px "+F,color:"#389E0D"}}>Completed</span>
            </button>
            {open && <div style={{padding:"12px 16px 14px",borderTop:"1px solid #eef0f3",display:"flex",flexDirection:"column",gap:12}}>
              {shown.length>0 ? <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}>{shown.map(f => { const v = h.vals[f.id]; return <div key={f.id} style={{minWidth:0,gridColumn:(f.type==="area"||f.type==="check")?"1 / -1":undefined}}><div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{f.label}</div><div style={{font:"500 13px/18px "+F,color:"#0f172a",wordBreak:"break-word"}}>{Array.isArray(v) ? v.join(", ") : v}</div></div>; })}</div> : <div style={{font:"400 12px/18px "+F,color:"#8A94A6"}}>No details were entered for this step.</div>}
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",font:"400 12px/16px "+F,color:"#6A717D"}}><span>Outcome</span><b style={{fontWeight:600,color:"#0f172a",font:"600 13px/18px "+F}}>{h.out}</b>{h.code && <span style={{padding:"0 6px",borderRadius:4,background:"#E6F4FF",color:"#1677FF",font:"600 10px/16px "+F}}>{h.code}</span>}{h.nxt && <span>· {h.nxt}</span>}</div>
            </div>}
          </div>); })}</div>}
        {st.end ? <div style={{padding:"12px 14px",borderRadius:6,background:st.end.hand?"#F0F7FF":(PB_END[st.end.end][1]==="warn"?"#FFFBE6":"#F6FFED"),border:"1px solid "+(st.end.hand?"#BAD7FF":(PB_END[st.end.end][1]==="warn"?"#FFE58F":"#B7EB8F")),font:"500 13px/20px "+F,color:"#0f172a"}}>
          {st.end.hand ? <>Continues in <b style={{fontWeight:600}}>{st.end.hand}</b></> : <>End state · <b style={{fontWeight:600}}>{PB_END[st.end.end][0]}</b></>}
          {!ro && <div style={{marginTop:6}}><button type="button" onClick={undo} style={{border:"none",background:"transparent",color:"#1677FF",cursor:"pointer",font:"500 12px/16px "+F,padding:0}}>Undo last step</button></div>}
        </div>
        : <div style={{border:"1px solid #e5e7eb",borderRadius:8,background:"#fff",overflow:"hidden"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderBottom:"1px solid #eef0f3",background:"#FAFBFC"}}><span style={{font:"600 14px/20px "+F,color:"#0f172a"}}>{st.step} · {cur.t}</span><span style={{marginLeft:"auto"}}>{who(cur.who)}</span></div>
          <div style={{padding:"14px 16px 16px",display:"flex",flexDirection:"column",gap:16}}>
            <div style={{font:"400 13px/20px "+F,color:"#3A424A"}}>{cur.d}</div>
            {cur.pickFirst && outBlk}
            {flds.length>0 && <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:14}}>{flds.map(field)}</div>}
            {!cur.pickFirst && outBlk}
            {ro ? <div style={{font:"400 12px/16px "+F,color:"#6A717D"}}>Waiting on the collector to complete this step.</div>
            : <div style={{display:"flex",alignItems:"center",gap:12}}>
              <button type="button" disabled={!can} onClick={go} style={{height:34,border:"none",borderRadius:4,background:can?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 20px",cursor:can?"pointer":"not-allowed",font:"500 13px/18px "+F}}>Save and continue</button>
              {st.hist.length>0 && <button type="button" onClick={undo} style={{border:"none",background:"transparent",color:"#1677FF",cursor:"pointer",font:"500 12px/16px "+F,padding:0}}>Undo last step</button>}
            </div>}
          </div>
        </div>}
      </div>
    </div>); };
  const nextStepUI = (c) => {
    const cobj = (k) => SEED.CODES.find(x => x.code===k);
    const sugg = nextsFor(c).filter(cobj), list = (nsAdd[c.id]||[]).filter(cobj), done = nsDone[c.id], recs = nsRec[c.id]||[], rest = SEED.CODES.filter(x => sugg.includes(x.code) && !list.includes(x.code)), sg = rest.filter(x => sugg.includes(x.code)), ot = rest.filter(x => !sugg.includes(x.code)), opt = (x) => <option key={x.code} value={x.code} style={{color:"#0f172a"}}>{x.code} · {x.label}</option>;
    return (<div style={{border:"1px solid #e5e7eb",borderRadius:8,background:"#fff",overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #eef0f3",background:"#FAFBFC",display:"flex",alignItems:"center",gap:12}}><div style={{flex:1,minWidth:0,font:"600 14px/20px "+F,color:"#0f172a"}}>Next step · {c.reasonLabel}</div><button type="button" disabled={!rest.length} onClick={e=>{ const r = e.currentTarget.getBoundingClientRect(); setNsMenu(nsMenu && nsMenu.cid===c.id ? null : { cid:c.id, right:window.innerWidth - r.right, y:r.bottom + 6 }); }} style={{border:"none",background:"transparent",padding:"0 4px",height:30,cursor:rest.length?"pointer":"not-allowed",opacity:rest.length?1:.45,font:"500 13px/18px "+F,color:"#1677FF",whiteSpace:"nowrap"}}>+ Add a next step</button>
      {nsMenu && nsMenu.cid===c.id && <><div onClick={()=>setNsMenu(null)} style={{position:"fixed",inset:0,zIndex:300}}></div>
        <div style={{position:"fixed",top:nsMenu.y,right:nsMenu.right,width:340,maxWidth:"calc(100vw - 24px)",maxHeight:340,overflowY:"auto",zIndex:301,background:"#fff",border:"1px solid #e5e7eb",borderRadius:8,boxShadow:"0 8px 24px rgba(15,23,42,.16)",padding:"6px 0"}}>
          {[[sg.length>0, "Next steps for "+c.payerCode, sg],[ot.length>0, sg.length ? "All next steps" : "", ot]].map(([show,title,items],gi) => show && <div key={gi}>{title && <div style={{padding:"8px 14px 4px",font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".04em",textTransform:"uppercase"}}>{title}</div>}{items.map(x => <div key={x.code} role="button" onClick={()=>{ setNsAdd(m => ({ ...m, [c.id]:[...(m[c.id]||[]), x.code] })); setNsOpen(m => ({ ...m, [c.id+"|"+x.code]:true })); setNsMenu(null); }} onMouseEnter={e=>e.currentTarget.style.background="#F5FAFF"} onMouseLeave={e=>e.currentTarget.style.background="transparent"} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"8px 14px",cursor:"pointer"}}><b style={{padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F,color:"#1f2937",flexShrink:0}}>{x.code}</b><span style={{minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{x.label}</span><span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D"}}>{x.does}</span></span></div>)}</div>)}
        </div></>}</div>
      
      {!list.length && !recs.length && <div style={{padding:"18px 16px",font:"400 13px/20px "+F,color:"#6A717D"}}>No next step added yet. Use "Add a next step" above to choose one and fill its form. Suggested steps for {c.payerCode} come from Settings, under Code mapping.</div>}
      {list.map((k,i) => { const co2 = cobj(k), key = c.id+"|"+k, open = nsOpen[key]===undefined ? true : nsOpen[key], qs = formToQ(ctxForm(c,k)), a = nsAns[key]||{}, hasFU = co2.days>0, fuOk = hasFU || !!a.__nofu || !!a.__fu, ok = fuOk && qs.every(q => qFilled(q, a[q.id])), fuDate = hasFU ? mmdd(new Date(BASE.getTime() + co2.days*86400000)) : (a.__fu ? a.__fu.slice(5,7)+"/"+a.__fu.slice(8,10) : "");
        return (<div key={k} style={{borderTop:"1px solid #eef0f3"}}>
          <div style={{display:"flex",alignItems:"center",background:open?"#F5FAFF":"#fff"}}><button type="button" aria-expanded={open} onClick={()=>setNsOpen(m => ({ ...m, [key]:!open }))} style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:10,padding:"12px 16px",border:"none",background:"transparent",cursor:"pointer",textAlign:"left",fontFamily:F}}>
            <svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink:0,color:"#6A717D",transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
            <b style={{padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F,color:"#1f2937"}}>{co2.code}</b>
            <span style={{flex:1,minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{co2.label}</span><span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D"}}>{co2.does}{co2.days ? " · follow-up in "+co2.days+" days" : ""}</span></span>
          </button><button type="button" title="Remove this next step" onClick={()=>setNsAdd(m => ({ ...m, [c.id]:(m[c.id]||[]).filter(z => z!==k) }))} style={{border:"none",background:"transparent",cursor:"pointer",color:"#6A717D",fontSize:18,padding:"0 16px"}}>×</button></div>
          {open && <div style={{padding:"16px 18px 18px 38px",display:"flex",flexDirection:"column",gap:16,background:"#fff"}}>
            {qs.map(q => <div key={q.id}><div style={{font:"500 13px/18px "+F,color:"#0f172a",marginBottom:8}}>{q.label}{q.optional ? <span style={{font:"400 12px/16px "+F,color:"#6A717D"}}> · optional</span> : <span style={{color:"#CF1322"}}> *</span>}</div><QField q={q} v={a[q.id]} set={(v)=>setNsAns(m => ({ ...m, [key]:{ ...(m[key]||{}), [q.id]:v } }))} /></div>)}
            {!qs.length && <div style={{font:"400 12px/18px "+F,color:"#6A717D"}}>No questions for this step.</div>}
            {hasFU ? <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:6,background:"#F0F7FF",border:"1px solid #D6E6FB",font:"500 13px/18px "+F,color:"#0f172a"}}><span style={{width:8,height:8,borderRadius:"50%",border:"2px solid #1677FF",flexShrink:0,boxSizing:"border-box"}}></span>This claim will be followed up on {fuDate} ({co2.days} {co2.days===1?"day":"days"}).</div>
            : <div><div style={{font:"500 13px/18px "+F,color:"#0f172a",marginBottom:8}}>Follow-up date{!a.__nofu && <span style={{color:"#CF1322"}}> *</span>}</div><div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}><input type="date" disabled={!!a.__nofu} value={a.__fu||""} onChange={e=>setNsAns(m => ({ ...m, [key]:{ ...(m[key]||{}), __fu:e.target.value } }))} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,color:"#0f172a",opacity:a.__nofu?.5:1}} /><label style={{display:"inline-flex",alignItems:"center",gap:8,font:"400 13px/18px "+F,color:"#3A424A",cursor:"pointer"}}><input type="checkbox" checked={!!a.__nofu} onChange={e=>setNsAns(m => ({ ...m, [key]:{ ...(m[key]||{}), __nofu:e.target.checked } }))} style={{margin:0,accentColor:"#1677FF"}} />No follow-up needed</label></div></div>}
            <div><button type="button" disabled={!ok} onClick={()=>{ const fuD = hasFU ? co2.days : (a.__nofu || !a.__fu ? null : Math.round((new Date(+a.__fu.slice(0,4), +a.__fu.slice(5,7)-1, +a.__fu.slice(8,10)) - BASE)/86400000)); const msg = co2.code+" · "+co2.label+(fuD!=null ? " · follow-up "+fuDate : " · no follow-up"); setNsDone(m => ({ ...m, [c.id]:msg })); setNsRec(m => ({ ...m, [c.id]:[...(m[c.id]||[]).filter(x => x.k!==k), { k, code:co2.code, label:co2.label, fu:fuD!=null ? fuDate : "", qa:qs.map(q => [q.label, (() => { const v = a[q.id]; return Array.isArray(v) ? (v.map(x => x && x.name ? x.name : x).join(", ") || "—") : (v || "—"); })()]) }] })); setNsAdd(m => ({ ...m, [c.id]:(m[c.id]||[]).filter(z => z!==k) })); const cp = { lastAction:co2.label, lastSub:"You · just now", code:co2.code, nextStep:co2.code+" · "+co2.label, fuOff:fuD==null ? 9999 : fuD, followUp:fuD==null ? "" : fuDate, work:workFromCode(co2.code, fuD, null) }; try { onSave && onSave(r.id, [[msg+" recorded", "You · just now", c.id]], single ? cp : { claims:cls.map(x => x.id===c.id ? { ...x, ...cp } : x) }); } catch(e) {} try { window.__collRec && window.__collRec(r.id, msg+" recorded"); } catch(e) {} onClose(); }} style={{height:34,border:"none",borderRadius:4,background:ok?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 20px",cursor:ok?"pointer":"not-allowed",font:"500 13px/18px "+F}}>Record</button></div>
          </div>}
        </div>); })}
      {recs.length>0 && <div style={{borderTop:"1px solid #eef0f3"}}><div style={{padding:"12px 16px 6px",font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase"}}>Activity</div>
        {recs.map(rc => { const key = "rec|"+c.id+"|"+rc.k, open = !!nsOpen[key]; return (<div key={rc.k} style={{borderTop:"1px solid #eef0f3"}}>
          <div style={{display:"flex",alignItems:"center",background:open?"#F6FFED":"#fff"}}>
            <button type="button" aria-expanded={open} onClick={()=>setNsOpen(m => ({ ...m, [key]:!open }))} style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:10,padding:"12px 16px",border:"none",background:"transparent",cursor:"pointer",textAlign:"left",fontFamily:F}}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink:0,color:"#6A717D",transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
              <b style={{padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F,color:"#1f2937"}}>{rc.code}</b>
              <span style={{flex:1,minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{rc.label}</span><span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D"}}>Recorded just now · {rc.fu ? "follow-up "+rc.fu : "no follow-up"}</span></span>
              <span style={{font:"600 11px/16px "+F,color:"#389E0D"}}>Recorded</span>
            </button>
            <button type="button" onClick={()=>{ setNsRec(m => ({ ...m, [c.id]:(m[c.id]||[]).filter(x => x.k!==rc.k) })); setNsAdd(m => ({ ...m, [c.id]:[...(m[c.id]||[]), rc.k] })); setNsOpen(m => ({ ...m, [c.id+"|"+rc.k]:true })); }} style={{border:"none",background:"transparent",color:"#1677FF",cursor:"pointer",font:"500 13px/18px "+F,padding:"0 16px"}}>Edit</button>
          </div>
          {open && <div style={{padding:"12px 18px 16px 38px",display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12,background:"#fff"}}>{rc.qa.map(([l,v]) => <div key={l} style={{minWidth:0}}><div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{l}</div><div style={{font:"500 13px/18px "+F,color:"#0f172a",wordBreak:"break-word"}}>{v}</div></div>)}<div style={{minWidth:0}}><div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>Follow-up</div><div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{rc.fu || "No follow-up needed"}</div></div></div>}
        </div>); })}
      </div>}
    </div>); };
  const denialUI = (c) => { const docs = ehrDocs(c), done = resub[c.id], ok = !!cons[c.id], f = upl[c.id], man = !!mman[c.id]; const btn = (en, on, txt) => <button type="button" disabled={!en} onClick={on} style={{height:34,border:"none",borderRadius:4,background:en?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 18px",cursor:en?"pointer":"not-allowed",font:"500 13px/18px "+F}}>{txt}</button>; return (
    <div style={{border:"1px solid "+(man&&!done?"#d9dee5":"#FFE0B2"),borderRadius:8,background:man&&!done?"#fff":"#FFFDF8",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderBottom:"1px solid "+(man&&!done?"#eef0f3":"#FDEBD0")}}>{SPK("dn"+c.id)}<span style={{font:"600 13px/18px "+F,color:"#0f172a"}}>Neos analysis</span><span style={{font:"600 14px/20px "+F,color:"#0f172a"}}>{c.reasonLabel}</span>{!done && <div style={{marginLeft:"auto",display:"inline-flex",gap:2,padding:2,background:"#EEF1F5",borderRadius:6}}>{[[false,"AI prepared"],[true,"Prepare manually"]].map(([k,l]) => { const on = man===k; return <button key={l} type="button" onClick={()=>setMman(m=>({...m,[c.id]:k}))} style={{padding:"4px 14px",border:"none",borderRadius:4,background:on?"#fff":"transparent",boxShadow:on?"0 1px 2px rgba(15,23,42,0.12)":"none",cursor:"pointer",font:(on?"600":"500")+" 12px/16px "+F,color:on?"#0f172a":"#6A717D"}}>{l}</button>; })}</div>}</div>
      <div style={{padding:"14px 16px 16px"}}>
        {!man && <div style={{font:"400 13px/20px "+F,color:"#3A424A"}}>Neos analyzed this {QLAB(c.category).toLowerCase()} claim. <b style={{fontWeight:600,color:"#0f172a"}}>{c.payor}</b> returned it with reason <b style={{fontWeight:600,color:"#0f172a"}}>{c.reasonLabel}</b> ({c.payerCode}). Billing configuration from the first pass is on file and will be reused on resubmission.</div>}
        {done ? <div style={{marginTop:14,padding:"10px 14px",borderRadius:6,background:"#F6FFED",border:"1px solid #B7EB8F",font:"500 13px/18px "+F,color:"#389E0D"}}>{done==="manual" ? "Prepared manually and sent to "+c.payor+"." : "Resubmitted to "+c.payor}{done==="manual" ? "" : docs.length ? " with "+docs.length+" EHR documents attached." : f ? " with "+f+" attached." : "."} Tracking continues in Claim Status.</div>
        : man ? manualUI(c) : docs.length ? <div style={{marginTop:14}}>
          <div style={{font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Supporting documents found in EHR</div>
          {docs.map(([n,s]) => <div key={n} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"1px solid #e5e7eb",borderRadius:6,background:"#fff",marginBottom:6}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#389E0D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg><span style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{n}</span><span style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{s}</span></div>)}
          
          <div style={{marginTop:12}}>{btn(true, ()=>setResub(m=>({...m,[c.id]:true})), "Upload from EHR and resubmit")}</div>
        </div> : <div style={{marginTop:14}}>
          <div style={{font:"400 13px/20px "+F,color:"#6A717D",marginBottom:10}}>No matching documents were found in the EHR. Upload the supporting file below, then resubmit.</div>
          <label style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,padding:"22px 16px",border:"1.5px dashed "+(f?"#389E0D":"#b9c8dc"),borderRadius:8,background:"#fff",cursor:"pointer",font:"400 13px/18px "+F,color:"#3A424A",marginBottom:12}}><input type="file" style={{display:"none"}} onChange={e=>{ const n = e.target.files && e.target.files[0] ? e.target.files[0].name : ""; setUpl(m=>({...m,[c.id]:n})); }} />{f ? <b style={{fontWeight:600,color:"#389E0D"}}>{f}</b> : <><b style={{fontWeight:600,color:"#1677FF"}}>Choose a file</b><span style={{color:"#8A94A6"}}>PDF, image or document</span></>}</label>
          {btn(!!f, ()=>setResub(m=>({...m,[c.id]:true})), "Resubmit claim")}
        </div>}
      </div>
    </div>); };
  const postNote = (segs, fu) => { const cc = cls.find(z => z.id===sel) || cls[0], e = { segs, fu:fu||"", cid:cc.id, ts:"just now" }; setFnotes(l => { const n = [...l, e]; window.__collNotes = { ...(window.__collNotes||{}), [r.id]:n }; return n; }); if (fu) setCs(m => { const x = m[cc.id] || initC(cc); return { ...m, [cc.id]:{ ...x, fu, ...(x.manual ? {} : { force:null }) } }; }); setNfu(""); setTimeout(() => { const el = document.getElementById("fn-thread"); if (el) el.scrollTop = el.scrollHeight; }, 30); };
  const notesUI = <>
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"16px 20px",borderBottom:"1px solid #eef0f3"}}><span style={{flex:1,font:"600 15px/20px "+F,color:"#0f172a"}}>Follow-up notes</span><span style={{font:"500 12px/16px "+F,color:"#6A717D"}}>{fnotes.length}</span></div>
    <div id="fn-thread" style={{flex:1,overflowY:"auto",padding:"16px 20px",display:"flex",flexDirection:"column",gap:14}}>
      {fnotes.length===0 && <div style={{font:"400 13px/20px "+F,color:"#8A94A6"}}>No notes yet. Write what happened, paste call details, and use Follow-up to set the next date.</div>}
      {fnotes.map((n,i) => { const cc = cls.find(z => z.id===n.cid) || cls[0]; return <div key={i} style={{display:"flex",gap:10}}>
        <span style={{width:28,height:28,borderRadius:"50%",background:"#C6A78F",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"500 11px/1 "+F,flexShrink:0}}>You</span>
        <div style={{flex:1,minWidth:0,border:"1px solid #e6e9ee",borderRadius:"4px 12px 12px 12px",padding:"10px 12px",background:"#FAFBFD"}}>
          <div style={{font:"400 11px/16px "+F,color:"#6A717D",marginBottom:4}}>You · {n.ts}{cls.length>1 ? " · " : ""}{cls.length>1 && <b style={{fontWeight:600,color:"#2B7A8C"}}>{cc.colId}</b>}</div>
          <div style={{font:"400 13px/20px "+F,color:"#1f2937",wordBreak:"break-word"}}>{renderSegs(n.segs)}</div>
          {n.fu && <div style={{display:"inline-flex",alignItems:"center",gap:6,marginTop:8,padding:"2px 8px",borderRadius:4,background:"#EEF4FF",color:"#1677FF",font:"500 11px/16px "+F}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Follow-up {fmtF(n.fu)}</div>}
        </div>
      </div>; })}
    </div>
    <div style={{padding:"12px 16px 16px",borderTop:"1px solid #eef0f3"}}><NoteComposer F={F} toggleFu fu={nfu} onFu={setNfu} onSave={postNote} ph0="Write a note or paste details. Type @ to tag someone, / for a phone number." /></div>
  </>;
  return (
    <React.Fragment>
    <div style={{position:"fixed",inset:0,zIndex:200,display:away?"none":"flex",justifyContent:"flex-end",background:"rgba(15,23,42,0.3)"}} onClick={onClose}>
      <div data-neos-slider-rel="1" onClick={e=>e.stopPropagation()} style={{position:"relative",width:moreOpen&&!readOnly?"calc(50vw + 385px)":"50vw",minWidth:760,maxWidth:"100%",transition:"width .2s ease",height:"100%",background:"#fff",boxSizing:"border-box",display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"-12px 0 32px rgba(15,23,42,0.18)",fontFamily:F}}>

      <div style={{flexShrink:0,boxSizing:"border-box",background:"#F5FAFF",boxShadow:"inset 0 0 0 1px #EDEDED",padding:"20px 32px 18px 36px",display:"flex",alignItems:"center",gap:28,...blurS}}>
        <div style={{display:"flex",flexDirection:"column",flexShrink:0}}><span style={{font:"400 16px/20px Roboto",color:"#3A424A"}}>Patient Name</span><span style={{font:"700 26px/32px Roboto",color:"#2B3A4F",whiteSpace:"nowrap"}}>{r.patientName}</span></div>
        <div style={{display:"flex",flexDirection:"column",gap:2,flexShrink:0}}><span style={{font:"400 14px/18px Roboto",color:"#0F0F59",whiteSpace:"nowrap"}}>MRN</span><span style={{font:"400 16px/20px Roboto",color:"#000",whiteSpace:"nowrap"}}>{r.mrn || "—"}</span></div>
        <div style={{display:"flex",flexDirection:"column",gap:2,flexShrink:0}}><span style={{font:"400 14px/18px Roboto",color:"#0F0F59",whiteSpace:"nowrap"}}>Member ID</span><span style={{font:"400 16px/20px Roboto",color:"#000",whiteSpace:"nowrap"}}>{r.memId || "—"}</span></div>
        <button type="button" title="Close" onClick={onClose} style={{marginLeft:"auto",width:32,height:32,border:"none",borderRadius:"50%",background:"transparent",cursor:"pointer",fontSize:26,color:"#000",lineHeight:"28px",padding:0}}>×</button>
      </div>
      <div style={{flex:1,minHeight:0,display:"flex"}}>
      <div style={{flex:"1 1 560px",minWidth:560,display:"flex",flexDirection:"column",position:"relative",background:"#fff",overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"flex-end",gap:8,padding:"0 18px",minHeight:46,flexWrap:"wrap",flexShrink:0,borderBottom:"1px solid #e1e1e1",...blurS}}>{cls.map(c => { const on = sel===c.id; return <button key={c.id} type="button" onClick={()=>{ setSel(c.id); setOc(m=>({...m,[c.id]:true})); }} style={{border:"none",background:"transparent",cursor:"pointer",height:46,padding:"0 18px",whiteSpace:"nowrap",font:(on?"500":"400")+" 14px/20px "+F,color:on?"#1677FF":"rgba(0,0,0,0.6)",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{c.colId}</button>; })}</div>
        {readOnly && (() => { const c = cls.find(z => z.id===sel) || cls[0], tt = STAG[c.category], risk = c.dlType==="Timely filing" && c.dlDays<=30, LB = (l) => <span style={{font:"400 12px/16px "+F,color:"#6A717D",whiteSpace:"nowrap"}}>{l}</span>, cell = (l, v) => <div style={{display:"flex",flexDirection:"column",gap:6,minWidth:0}}>{LB(l)}<div style={{minHeight:28,display:"flex",alignItems:"center",font:"500 13px/18px "+F,color:"#0f172a",minWidth:0}}>{v}</div></div>; return (
        <div style={{padding:"16px 36px",display:"grid",gridTemplateColumns:"minmax(0,1.4fr) minmax(0,.9fr) minmax(0,1.5fr) minmax(0,1fr) minmax(0,.9fr) minmax(190px,1.1fr)",gap:24,alignItems:"start",borderBottom:"1px solid #e5e7eb"}}>
          {cell("Payer", <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.payor}</span>)}
          {cell("Claim status", <span style={{padding:"0 8px",border:"1px solid "+tt[1],borderRadius:6,color:tt[1],background:tt[0],font:"500 12px/22px "+F,whiteSpace:"nowrap"}}>{QLAB(c.category)}</span>)}
          {cell("Additional info", <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.reasonLabel} · {c.payerCode}</span>)}
          {cell("Collection status", <WorkTag w={c.work} h={24} />)}
          {cell("Deadline", <span style={{color:risk?"#CF1322":"#0f172a",whiteSpace:"nowrap"}}>{c.dlType==="Timely filing" ? c.dlDays+" days left" : "Within limit"}</span>)}
          {cell("Assigned to", <select value={ag(c)} onChange={e=>setAsgM(m => ({ ...m, [c.id]:e.target.value }))} style={{height:32,width:"100%",border:"1px solid "+(ag(c)!==c.owner?"#1677FF":"#d9d9d9"),borderRadius:6,padding:"0 30px 0 10px",appearance:"none",WebkitAppearance:"none",backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M1.5 3.5 L5 7 L8.5 3.5' fill='none' stroke='%233A424A' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",backgroundRepeat:"no-repeat",backgroundPosition:"right 10px center",font:"500 13px/18px "+F,color:"#0f172a",backgroundColor:"#fff",cursor:"pointer"}}><option>Unassigned</option>{SEED.USERS.filter(u=>u.role!=="branch").map(u=><option key={u.id}>{u.name}</option>)}</select>)}
        </div>); })()}
        {readOnly && (() => { const c = cls.find(z => z.id===sel) || cls[0], got = c.paidAmt||0, items = feed.filter(f => f.c.id===c.id), sm = sumFor(c), kv = (l, v, col) => <div style={{display:"flex",flexDirection:"column",gap:4,minWidth:0}}><span style={{font:"400 12px/16px "+F,color:"#6A717D"}}>{l}</span><span style={{font:"500 14px/20px "+F,color:col||"#0f172a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v}</span></div>; return (
        <div style={{flex:1,minHeight:0,overflowY:"auto",padding:"24px 36px 36px",display:"flex",flexDirection:"column",gap:28}}>
          <div>
            <div style={{font:"600 14px/20px "+F,color:"#0f172a",marginBottom:14}}>Collection summary</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:20,padding:"16px 18px",border:"1px solid #e5e7eb",borderRadius:8}}>
              {kv("Billed", usd(c.billed))}{kv("Paid", usd(got))}{kv("Total due", usd(c.balance), c.balance>0?"#CF1322":undefined)}{kv("Age", (c.daysOpen||0)+" days")}{kv("Follow-up", c.followUp || "—")}{kv("Next step", isOpen(c) ? cl(c.code) : "Closed")}
            </div>
          </div>
          {scenOf(c) && <div>{scenUI(c, true)}</div>}
          <div>
            <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:12}}><span style={{font:"600 14px/20px "+F,color:"#0f172a"}}>Activity</span><span style={{font:"400 12px/16px "+F,color:"#6A717D"}}>{items.length} {items.length===1?"entry":"entries"} on {c.colId}</span></div>
            {sm.next && <div style={{display:"flex",gap:12,padding:"10px 14px",marginBottom:10,borderRadius:6,background:"#F0F7FF",border:"1px solid #D6E6FB",font:"500 13px/18px "+F,color:"#0f172a"}}><span style={{width:8,height:8,borderRadius:"50%",border:"2px solid #1677FF",marginTop:4,flexShrink:0,boxSizing:"border-box"}}></span>Upcoming · {sm.next}</div>}
            {items.length ? <div style={{borderLeft:"1px solid #e5e7eb",marginLeft:4,paddingLeft:14,display:"flex",flexDirection:"column",gap:6}}>{items.map((f,i) => <div key={i} style={{marginLeft:-18}}>{upItem(f.u, i)}</div>)}</div> : <div style={{font:"400 13px/18px "+F,color:"#8A94A6"}}>No activity yet.</div>}
          </div>
        </div>); })()}
        {!readOnly && <React.Fragment>
        <div style={{padding:"14px 36px",display:"flex",alignItems:"center",gap:28,flexWrap:"wrap",borderBottom:"1px solid #e5e7eb",...blurS}}>
          {(() => { const c = cls.find(z => z.id===sel) || cls[0], dr = dirty(c), tt = STAG[c.category], risk = c.dlType==="Timely filing" && c.dlDays<=30; return <>
          <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}><span style={{font:"400 11px/14px "+F,color:"#6A717D"}}>Payer</span><span style={{font:"500 12px/18px "+F,color:"#0f172a",whiteSpace:"nowrap"}}>{c.payor}</span></div>
          <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}><span style={{font:"400 11px/14px "+F,color:"#6A717D"}}>Claim status</span><span style={{alignSelf:"flex-start",padding:"0 8px",border:"1px solid "+tt[1],borderRadius:6,color:tt[1],background:tt[0],font:"500 11px/16px "+F}}>{QLAB(c.category)}</span></div>
          <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}><span style={{font:"400 11px/14px "+F,color:"#6A717D"}}>Additional info</span><span style={{font:"500 12px/18px "+F,color:"#0f172a",whiteSpace:"nowrap"}}>{c.reasonLabel} · {c.payerCode}</span></div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          {(dr || mpList.length>0) && <span style={{font:"500 11px/16px "+F,color:"#B7791F"}}>Unsaved</span>}
          <WorkTag w={wkD(c)} h={28} />
          <span style={{display:"inline-flex",alignItems:"center",height:28,padding:"0 12px",border:"1px solid #e2e8f0",borderRadius:6,background:"#F7F8FA",font:"500 12px/16px "+F,color:"#3A424A",whiteSpace:"nowrap"}}>{ag(c)}</span>
          <span style={{display:"inline-flex",alignItems:"center",height:28,padding:"0 12px",borderRadius:6,border:"1px solid "+(risk?"#FFA39E":"#d9d9d9"),background:risk?"#FFF1F0":"#fff",color:risk?"#CF1322":"#3A424A",font:"500 12px/16px "+F,whiteSpace:"nowrap"}}>{c.dlType==="Timely filing" ? c.dlDays+" days left" : "Within limit"}</span>
          {!moreOpen && <button type="button" onClick={()=>setMoreOpen(true)} style={{height:28,border:"1px solid #1677FF",borderRadius:4,background:"#fff",color:"#1677FF",padding:"0 12px",cursor:"pointer",font:"500 12px/16px "+F,flexShrink:0}}>More Info</button>}
          </div>
          </>; })()}
        </div>
        <div ref={scRef} style={{borderTop:"1px solid #e5e7eb",overflowY:"auto",overflowX:"hidden",padding:"20px 32px 36px",flex:1}}>
          <div style={{display:"flex",alignItems:"flex-end",gap:24,borderBottom:"1px solid #e5e7eb",marginBottom:18,marginTop:-8}}>{[["claims","Claims"],["remit","Remittance"]].map(([k,l]) => { const on = ctab===k; return <button key={k} type="button" onClick={()=>setCtab(k)} style={{border:"none",background:"transparent",cursor:"pointer",padding:"8px 2px 10px",font:(on?"600":"500")+" 14px/20px "+F,color:on?"#1677FF":"#6A717D",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{l}</button>; })}
          </div>
          {moveTo && <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",background:"#F0F7FF",border:"1px solid #BAD7FF",borderRadius:6,padding:"10px 14px",marginBottom:18,font:"400 13px/18px "+F,color:"#0f172a"}}>Moving from <WorkTag w={r.work} /> to <WorkTag w={moveTo} /><span style={{color:"#6A717D"}}>Nothing changes until you click Save Changes.</span></div>}
          {tab==="sum" && <>
          {cls.filter(c => c.id===(cls.find(z => z.id===sel) || cls[0]).id).map(c => { const o = true, isSel = sel===c.id, got = (c.paidAmt||0) + mpFor(c), t2 = STAG[c.category], live = isOpen(c), dr = dirty(c), x = gc(c); return (
            <div key={c.id} ref={el=>{ boxRefs.current[c.id] = el; }} style={ed && ed.id===c.id ? {border:"1px solid #1677FF",boxShadow:"0 18px 44px rgba(15,23,42,0.30), 0 0 0 3px rgba(22,119,255,0.16)",borderRadius:8,marginBottom:12,overflow:"hidden",background:"#fff",position:"relative",zIndex:2,transform:"translateY(-2px)",transition:"box-shadow .15s, transform .15s"} : {border:"none",boxShadow:"none",borderRadius:8,marginBottom:12,overflow:"hidden",background:"#fff",...blurS}}>
              <div style={{padding:ed && ed.id===c.id ? "16px 16px 20px" : "0 0 20px"}}>
                {ed && ed.id===c.id ? editUI : (<>
                                {dr && <div style={{marginTop:14,padding:"8px 12px",borderRadius:6,background:"#FFFBE6",border:"1px solid #FFE58F",font:"400 12px/18px "+F,color:"#7A5A00"}}><b style={{fontWeight:600}}>Unsaved</b> · {unsaved(c) || "changes"}. Click Save Changes to apply.</div>}
                {ctab==="remit" ? <div style={isDen(c) ? { ...dv, borderTop:"none", marginTop:0, paddingTop:0 } : dv}>{isDen(c) ? remitNA(c) : viewPay(c)}</div> : isOpen(c) && <div style={{ ...dv, borderTop:"none", marginTop:0, paddingTop:0 }}>{nextStepUI(c)}</div>}
                {ctab==="claims" && !isOpen(c) && <div style={dv}>
                  <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:12}}><span style={{font:"600 11px/16px "+F,color:"#6A717D",letterSpacing:".06em",textTransform:"uppercase"}}>Next step</span>{live && editBtn(c, "Edit", 1)}</div>
                  <div style={{font:"500 13px/20px "+F,color:"#0f172a"}}>{live ? cl(c.code)+(c.followUp ? " · follow-up "+c.followUp : "") : "Closed — no next step needed"}{live && isOpen(c) && (x.force || x.code!==c.code) && <span style={{color:"#B7791F",marginLeft:8}}>→ {x.force ? x.force : cl(x.code)} (unsaved)</span>}</div>
                </div>}
</>)}
              </div>
            </div>); })}

          {mp && (() => { const c = cls.find(x => x.id===mp.claimId) || cls[0], rm = remOf(c); return (
            <div style={{position:"absolute",inset:0,zIndex:30,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(15,23,42,0.28)",backdropFilter:"blur(4px)",WebkitBackdropFilter:"blur(4px)"}} onClick={()=>setMp(null)}><div onClick={e=>e.stopPropagation()} style={{width:"calc(100% - 64px)",maxWidth:760,maxHeight:"calc(100% - 64px)",overflowY:"auto",border:"1px solid #BAD7FF",borderRadius:10,background:"#F8FBFF",boxShadow:"0 24px 64px rgba(15,23,42,0.35)"}}>
              <div style={{padding:"12px 16px",borderBottom:"1px solid #DCE9FA",font:"600 13px/18px "+F,color:"#0f172a"}}>Mark as paid<span style={{font:"400 12px/16px "+F,color:"#6A717D",marginLeft:10}}>Nothing changes until you click Save Changes at the bottom.</span></div>
              <div style={{padding:"16px 16px 18px"}}>
                {cls.length>1 && <div style={{marginBottom:14}}>{L("Claim")}<select value={mp.claimId} onChange={e=>{ const cc = cls.find(x => x.id===e.target.value); setMp(m => ({ ...m, claimId:cc.id, amt:m.how==="full" ? String(Math.max(0, remOf(cc))) : m.amt })); }} style={{...inp,width:"100%",maxWidth:420,marginTop:4}}>{cls.map(x => <option key={x.id} value={x.id}>{x.claimNumber} · remaining {usd(remOf(x))}</option>)}</select></div>}
                {sec("How was it paid")}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>{HOW.map(([k,l],i) => { const on = mp.how===k; return <button key={k} type="button" onClick={()=>setMp(m => ({ ...m, how:k, amt:k==="full" ? String(Math.max(0, rm)) : m.amt }))} style={{textAlign:"left",padding:"12px 14px",border:"1px solid "+(on?"#1677FF":"#d9d9d9"),background:on?"#F0F7FF":"#fff",borderRadius:8,cursor:"pointer",position:"relative"}}><span style={{position:"absolute",top:10,right:10}}>{kb(String(i+1))}</span><div style={{font:"600 13px/18px "+F,color:on?"#1677FF":"#0f172a"}}>{l}</div></button>; })}</div>
                {mp.how==="other" && <div style={{marginTop:12}}>{L("Describe how it was paid")}<input autoFocus value={mp.other} onChange={e=>setMp(m => ({ ...m, other:e.target.value }))} placeholder="Type how it was paid" style={{...inp,width:"100%",marginTop:4}} /></div>}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginTop:16}}>
                  <div>{L("Amount received ($)")}<input type="number" min="0" step="0.01" value={mp.amt} onChange={e=>setMp(m => ({ ...m, amt:e.target.value }))} style={{...inp,width:"100%",marginTop:4}} /></div>
                  <div>{L("Check / reference number")}<input value={mp.ref} onChange={e=>setMp(m => ({ ...m, ref:e.target.value }))} placeholder="e.g. check no. 10432" style={{...inp,width:"100%",marginTop:4}} /></div>
                </div>
                <div style={{display:"flex",gap:32,marginTop:14,paddingTop:12,borderTop:"1px solid #E3EDF9"}}><div>{L("Billed")}{V(usd(c.billed))}</div><div>{L("Remaining before")}{V(usd(rm))}</div><div>{L("Remaining after")}{V(usd(rm-(+mp.amt||0)), rm-(+mp.amt||0)<0?"#CF1322":"#0f172a")}</div></div>
              </div>
              <div style={{borderTop:"1px solid #DCE9FA",padding:"12px 16px",display:"flex",alignItems:"center",gap:12,background:"#fff"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flex:1,font:"400 11px/16px "+F,color:"#6A717D",flexWrap:"wrap"}}>{kb("1–6")}How paid {kb("Ctrl+S")}Add {kb("Esc")}Cancel</div>
                <button type="button" onClick={()=>setMp(null)} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
                <button type="button" onClick={saveMp} style={{height:32,border:"none",borderRadius:4,background:+mp.amt>0?"#1677FF":"#9CC4FF",color:"#fff",padding:"0 20px",cursor:"pointer",font:"500 13px/18px "+F}}>Add payment</button>
              </div>
            </div></div>); })()}
          {!mp && mpList.length>0 && <div style={{border:"1px solid #e5e7eb",borderRadius:8,background:"#fff",overflow:"hidden",marginBottom:12,...blurS}}>
            <div onClick={()=>setMpOpen(o => !o)} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",cursor:"pointer",background:"#F6F5FC"}}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{color:"#6A717D",transform:mpOpen?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
              <div style={{font:"600 13px/18px "+F,color:"#0f172a",flex:1}}>Marked as paid</div>
              <div style={{font:"500 12px/16px "+F,color:"#B7791F"}}>Unsaved</div>
              <div>{L("Amount")}<div style={{font:"600 13px/18px "+F,color:"#0f172a"}}>{usd(mpTot)}</div></div>
            </div>
            {mpOpen && <div style={{padding:"8px 16px 14px",borderTop:"1px solid #eef0f3"}}>
              {mpList.map(en => <div key={en.id} style={{display:"grid",gridTemplateColumns:"1.2fr 1.6fr 1.3fr .8fr 28px",gap:12,alignItems:"center",padding:"8px 0",borderBottom:"1px solid #f1f3f6",font:"400 13px/18px "+F,color:"#0f172a"}}>
                <span style={{fontWeight:600}}>{(cls.find(x => x.id===en.claimId)||{}).claimNumber}</span><span>{en.how}</span><span style={{color:"#6A717D"}}>{en.ref || "No reference"}</span><span style={{fontWeight:600,textAlign:"right"}}>{usd(en.amt)}</span>
                <button type="button" title="Remove" onClick={()=>setMpList(l => l.filter(x => x.id!==en.id))} style={{width:24,height:24,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"#8A94A6",fontSize:18,lineHeight:1}}>×</button>
              </div>)}
            </div>}
          </div>}
          </>}
        </div>
        <div style={{borderTop:"1px solid #e5e7eb",padding:"12px 32px",display:"flex",alignItems:"center",gap:12,background:"#fff",...blurS}}>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",flex:1,minWidth:0,font:"400 11px/16px "+F,color:"#6A717D"}}>{kb("↑↓")}Select claim {kb("Enter")}Expand {kb("Ctrl+E")}Edit {kb("Ctrl+S")}Save {kb("Esc")}Close</div>
          {nDirty>0 && <><span style={{font:"500 12px/16px "+F,color:"#B7791F"}}>{nDirty} unsaved</span>
          <button type="button" onClick={onClose} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
          <button type="button" onClick={doSave} style={{height:32,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F}}>Save Changes</button></>}
        </div>
        </React.Fragment>}
        {readOnly && (() => { const ch = cls.filter(c => ag(c)!==c.owner).length; return <div style={{borderTop:"1px solid #e5e7eb",padding:"12px 36px",display:"flex",alignItems:"center",justifyContent:"flex-end",gap:12,background:"#fff"}}>
          {ch>0 && <span style={{marginRight:"auto",font:"500 12px/16px "+F,color:"#B7791F"}}>Assignment changed</span>}
          <button type="button" onClick={onClose} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Close</button>
          <button type="button" disabled={!ch} onClick={doSave} style={{height:32,border:"none",borderRadius:4,background:ch?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 18px",cursor:ch?"pointer":"not-allowed",font:"500 13px/18px "+F}}>Save assignment</button>
        </div>; })()}
      </div>
      {!readOnly && moreOpen && <div style={{width:385,flexShrink:0,borderLeft:"1px solid #e5e3e3",background:"#fff",display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden"}} onClick={ev=>ev.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 22px",height:46,flexShrink:0,...blurS}}><span style={{font:"500 16px/20px Roboto",color:"#000"}}>More Info</span><button type="button" title="Close" onClick={()=>setMoreOpen(false)} style={{width:28,height:28,border:"none",borderRadius:"50%",background:"transparent",cursor:"pointer",fontSize:20,color:"#000",lineHeight:"26px",padding:0}}>×</button></div>
        <div style={{display:"flex",alignItems:"flex-end",gap:22,padding:"0 22px",height:46,flexShrink:0,borderBottom:"1px solid #e1e1e1",...blurS}}>{[["docs","Documents"],["act","Activity"],["notes","Notes & Followup"]].map(([k,l]) => { const on = side===k; return <button key={k} type="button" onClick={()=>setSide(k)} style={{border:"none",background:"transparent",cursor:"pointer",height:46,padding:"0 2px",whiteSpace:"nowrap",font:(on?"600":"500")+" 14px/20px "+F,color:on?"#1677FF":"rgba(0,0,0,0.6)",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{l}</button>; })}</div>
        {side==="notes" ? notesUI : side==="ask" ? (() => { const sg = (window.__neosSug && window.__neosSug("collection")) || []; return <>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"16px 20px",borderBottom:"1px solid #eef0f3"}}><svg width="20" height="20" viewBox="0 0 28 28"><defs><linearGradient id="rn1" x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4285F4"/><stop offset=".5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs><path d="M14 1c.9 6.9 6.1 12.1 13 13-6.9.9-12.1 6.1-13 13-.9-6.9-6.1-12.1-13-13C7.9 13.1 13.1 7.9 14 1z" fill="url(#rn1)"/></svg><span style={{flex:1,font:"500 15px/20px "+F,color:"#1f2937"}}>Ask Neos</span></div>
          <div id="neos-thread" style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
            <div style={{border:"1px solid #e6e9ee",borderRadius:12,padding:"12px 14px",background:"#FAFBFD",marginBottom:16}}>
              <div style={{font:"600 14px/20px "+F,color:"#0f172a"}}>{r.patientName}</div>
              <div style={{font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{r.mrn ? "MRN-"+r.mrn : "No MRN"} · Member ID {r.memId}</div>
              <div style={{display:"flex",gap:20,marginTop:10}}>{[["Billed",usd(totB)],["Received",usd(totR)],["Balance",usd(totB-totR)]].map(([k,v]) => <div key={k}><div style={{font:"400 11px/16px "+F,color:"#6A717D"}}>{k}</div><div style={{font:"600 13px/18px "+F,color:"#0f172a"}}>{v}</div></div>)}</div>
              <div style={{marginTop:10,borderTop:"1px solid #eef0f3"}}>{cls.map(c => <div key={c.id} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"7px 0",borderBottom:"1px solid #f3f4f6",font:"400 12px/16px "+F,color:"#3A424A"}}><span style={{fontWeight:500,color:"#0f172a"}}>{c.claimNumber}</span><span style={{color:"#6A717D"}}>{QLAB(c.category)}</span><span>{usd(c.billed-(c.paidAmt||0)-mpFor(c))}</span></div>)}</div>
            </div>
            {chat.map((m,i) => <div key={i} style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"flex-end",marginBottom:8}}><span style={{maxWidth:"85%",padding:"7px 12px",borderRadius:"14px 14px 4px 14px",background:"#EEF4FF",color:"#1D4ED8",font:"400 13px/18px "+F}}>{m.q}</span></div>
              <div style={{display:"flex",gap:8,alignItems:"flex-start"}}><span style={{marginTop:2}}><svg width="16" height="16" viewBox="0 0 28 28"><defs><linearGradient id="rn2" x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4285F4"/><stop offset=".5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs><path d="M14 1c.9 6.9 6.1 12.1 13 13-6.9.9-12.1 6.1-13 13-.9-6.9-6.1-12.1-13-13C7.9 13.1 13.1 7.9 14 1z" fill="url(#rn2)"/></svg></span><div style={{flex:1,minWidth:0}}><div style={{font:"500 12px/16px "+F,color:"#6A717D",marginBottom:4}}>{m.t}</div><div style={{font:"400 13px/20px "+F,color:"#1f2937",whiteSpace:"pre-wrap"}}>{m.a}</div></div></div>
            </div>)}
            {!chat.length && <><div style={{font:"500 11px/16px "+F,color:"#8A94A6",letterSpacing:".06em",textTransform:"uppercase",margin:"0 4px 6px"}}>Suggested for this collection</div>
              {sg.map(t => <button key={t} type="button" onClick={()=>askNeos(t)} onMouseEnter={e=>e.currentTarget.style.background="#F3F6FF"} onMouseLeave={e=>e.currentTarget.style.background="transparent"} style={{display:"flex",alignItems:"center",gap:10,width:"100%",textAlign:"left",border:"none",background:"transparent",borderRadius:8,padding:"9px 10px",cursor:"pointer",font:"400 13px/18px "+F,color:"#1f2937"}}><svg width="13" height="13" viewBox="0 0 28 28"><defs><linearGradient id="rn3" x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4285F4"/><stop offset=".5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs><path d="M14 1c.9 6.9 6.1 12.1 13 13-6.9.9-12.1 6.1-13 13-.9-6.9-6.1-12.1-13-13C7.9 13.1 13.1 7.9 14 1z" fill="url(#rn3)"/></svg>{t}</button>)}</>}
            {chat.length>0 && <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{sg.slice(0,4).map(t => <button key={t} type="button" onClick={()=>askNeos(t)} style={{border:"1px solid #e2e8f0",background:"#fff",borderRadius:999,padding:"4px 12px",cursor:"pointer",font:"400 12px/16px "+F,color:"#3A424A"}}>{t}</button>)}</div>}
          </div>
          <div style={{padding:"12px 16px 16px",borderTop:"1px solid #eef0f3"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,height:46,borderRadius:23,padding:"0 8px 0 16px",border:"1.5px solid transparent",background:"linear-gradient(#fff,#fff) padding-box, linear-gradient(135deg,#4285F4 0%,#9B72CB 50%,#D96570 100%) border-box"}}><svg width="18" height="18" viewBox="0 0 28 28"><defs><linearGradient id="rn4" x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4285F4"/><stop offset=".5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs><path d="M14 1c.9 6.9 6.1 12.1 13 13-6.9.9-12.1 6.1-13 13-.9-6.9-6.1-12.1-13-13C7.9 13.1 13.1 7.9 14 1z" fill="url(#rn4)"/></svg><input value={cq} onChange={e=>setCq(e.target.value)} onKeyDown={e=>{ if (e.key==="Enter") { e.preventDefault(); askNeos(); } }} placeholder={"Ask about "+r.patientName+"…"} style={{flex:1,minWidth:0,border:"none",outline:"none",background:"transparent",font:"400 14px/20px "+F,color:"#1f2937"}} /><button type="button" onClick={()=>askNeos()} style={{height:32,border:"none",borderRadius:16,background:cq.trim()?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 14px",cursor:"pointer",font:"500 12px/16px "+F}}>Ask</button></div>
          </div></>; })() : <>
        <div style={{display:"flex",alignItems:"center",padding:"16px 20px",borderBottom:"1px solid #eef0f3"}}><span style={{flex:1,font:"600 15px/20px "+F,color:"#0f172a"}}>{side==="act" ? "Activity Log" : side==="docs" ? "Documents ("+docsFor().length+")" : "AI Summary"}</span></div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          {side==="docs" ? (() => { const ds = docsFor(); const open = ds.find(d => d.id===docSel); return <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {ds.map(d => { const on = d.id===docSel; return <button key={d.id} type="button" onClick={()=>setDocSel(on?null:d.id)} style={{textAlign:"left",border:"1px solid "+(on?"#1677FF":"#e2e8f0"),borderRadius:8,background:on?"#F0F7FF":"#fff",padding:"10px 14px",cursor:"pointer"}}><div style={{font:"600 14px/20px "+F,color:"#0f172a"}}>{d.t}</div><div style={{font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{d.s}</div></button>; })}
            {open ? <div style={{border:"1px solid #e2e8f0",borderRadius:8,padding:"14px 16px",background:"#FAFBFD"}}><div style={{font:"600 13px/18px "+F,color:"#0f172a",marginBottom:8}}>{open.t}</div>{open.body.map((l,i) => <div key={i} style={{font:"400 12px/18px "+F,color:"#3A424A",padding:"3px 0"}}>{l}</div>)}</div>
            : null}
          </div>; })()
          : side==="act" ? (feed.length ? feed.map((f,i) => upItem(f.u, i, f.c.claimNumber)) : <div style={{font:"400 12px/18px "+F,color:"#8A94A6"}}>No activity yet.</div>)
          : cls.map((c,ci) => { const sm = sumFor(c); return (
            <div key={c.id} style={{marginTop:ci?16:0}}>
              <div style={{font:"600 13px/18px "+F,color:"#0f172a",marginBottom:6}}>{c.claimNumber}</div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {sm.past.length===0 && !sm.next && <div style={{font:"400 12px/18px "+F,color:"#8A94A6"}}>No activity yet.</div>}
                {sm.past.map((x,i) => <div key={i} style={{display:"flex",gap:10,font:"400 12px/18px "+F,color:"#3A424A"}}><span style={{width:5,height:5,borderRadius:"50%",background:"#94A3B8",marginTop:7,flexShrink:0}}></span><span><b style={{fontWeight:600,color:"#0f172a"}}>{x.d}</b> — {x.t}</span></div>)}
                {sm.next && <div style={{display:"flex",gap:10,font:"400 12px/18px "+F,color:"#3A424A"}}><span style={{width:5,height:5,borderRadius:"50%",background:"#1677FF",marginTop:7,flexShrink:0}}></span><span><b style={{fontWeight:600,color:"#1677FF"}}>Next</b> — {sm.next}</span></div>}
              </div>
            </div>); })}
        </div></>}
      </div>}
      </div>

      </div>
    </div>
    
    </React.Fragment>
  );
}
const BOARD_C = { Completed:"#75859B", Paid:"#55996A", Denied:"#D0645F", ADR:"#CC9A3A", Underpaid:"#7466BD", "Pending Payment":"#4F93C2", Rejected:"#C25F92" };
const WBOARD_C = { Open:"#75859B", "Due Today":"#C99A35", Overdue:"#D2735A", "Waiting on Payer":"#4F93C2", "Waiting on Branch":"#CC9A3A", Deferred:"#7466BD", Escalated:"#D0645F", Paid:"#55996A", Closed:"#64748B" };
const BOARD_ORD = { claim:null, work:null };
function ClaimBoard({ rows, onOpen, onMove, by, setBy, cv }) {
  const only = cv==="claim";
  const [, bump] = useS(0), [over, setOver] = useS(null), drag = React.useRef(null);
  const claimMode = only || by==="claim", prim = claimMode ? "category" : "work", ok = claimMode ? "claim" : "work";
  const base = claimMode ? QDEF.map(([k]) => [k, QLAB(k), BOARD_C[k]]) : WORKS.map(w => [w, w, WBOARD_C[w]]);
  const ord = BOARD_ORD[ok] || base.map(d => d[0]);
  const defs = ord.map(k => base.find(d => d[0]===k)).filter(Boolean);
  const cols = defs.map(([k,l,col]) => ({ k, l, col, items: rows.filter(r => r[prim]===k) }));
  const canMove = !claimMode;
  const stat = (l, v, red) => <div style={{minWidth:0}}><div style={{font:"400 10px/14px Roboto",color:"#6A717D",whiteSpace:"nowrap"}}>{l}</div><div style={{font:"500 11px/16px Roboto",color:red?"#CF1322":"#0f172a",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}} title={typeof v==="string"?v:undefined}>{v}</div></div>;
  const chip = (r) => { const t = STAG[r.category]; return <span style={{padding:"1px 8px",border:"1px solid "+t[1],borderRadius:6,color:t[1],background:t[0],font:"500 10px/14px Roboto",whiteSpace:"nowrap"}}>{QLAB(r.category)}</span>; };
  const card = (r, c) => { const open = isOpen(r), fu = !open||!r.followUp ? "—" : r.fuOff===0 ? "Today" : r.fuOff<0 ? "Overdue" : r.followUp; return (
    <div key={r.id} draggable={canMove} onDragStart={e=>{ drag.current = { t:"card", r }; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", r.id); } catch(x) {} }} onDragEnd={()=>{ drag.current = null; setOver(null); }} onClick={()=>onOpen&&onOpen(r)} title={canMove?undefined:"Claim status is set by the payer. Switch to Collection Status to move cards."} style={{cursor:canMove?"grab":"pointer",border:"1px solid "+c.col+"66",borderRadius:8,background:"#fff",padding:"8px 12px 10px",boxShadow:"0 1px 3px rgba(15,23,42,0.06)"}}>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
        {only ? <span></span> : <div><div style={{font:"400 10px/14px Roboto",color:"#6A717D"}}>{claimMode ? "Collection Status:" : "Claim Status:"}</div><div style={{marginTop:2}}>{claimMode ? <WorkTag w={r.work} /> : chip(r)}</div></div>}
        {r.daysOpen>0 && <span style={{padding:"1px 10px",borderRadius:3,background:"#F0F0F0",color:r.daysOpen>60?"#CF1322":"#3A424A",font:"500 11px/16px Roboto"}}>{r.daysOpen}d</span>}
      </div>
      
      <div style={{margin:"8px 0 2px",font:"600 13px/18px Roboto",color:"#2B7A8C"}}>{idOf(r,cv)}{r.claims && <span style={{font:"400 11px/16px Roboto",color:"#6A717D",marginLeft:8}}>{r.claimCount} {r.claimCount===1?"claim":"claims"}</span>}</div>
      <div style={{font:"400 11px/16px Roboto",color:"#6A717D",marginBottom:8,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}} title={r.reasonLabel+" · "+r.payerCode}>{r.reasonLabel} · {r.payerCode}</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 10px"}}>
        {stat("Payer", r.payor)}{stat("Billed", usd(r.billed))}
        {stat("Deadline", open&&r.dlDays!=null ? r.dlDays+" days" : "—", open&&r.dlDays!=null&&r.dlDays<=14)}
        {stat("Follow-up", fu+(open?" "+r.code:""), open&&(r.fuOff<0||!r.followUp))}
        {stat("Last Action", r.lastAction)}{stat("Owner", r.owner, r.owner==="Unassigned")}
      </div>
    </div>); };
  const seg = (k, l) => { const on = by===k; return <button key={k} type="button" onClick={()=>setBy(k)} style={{padding:"4px 14px",border:"none",borderRadius:4,background:on?"#fff":"transparent",boxShadow:on?"0 1px 2px rgba(15,23,42,0.12)":"none",cursor:"pointer",font:(on?"600":"500")+" 12px/16px Roboto",color:on?"#0f172a":"#6A717D"}}>{l}</button>; };
  const onDrop = (c) => { const d = drag.current; drag.current = null; setOver(null); if (!d) return;
    if (d.t==="col") { if (d.k!==c.k) { const o = ord.filter(k => k!==d.k); o.splice(o.indexOf(c.k), 0, d.k); BOARD_ORD[ok] = o; bump(n => n+1); } }
    else if (d.t==="card" && canMove && d.r.work!==c.k) onMove && onMove(d.r, c.k); };
  return (
    <div style={{background:"#f8fafc",borderRadius:8,padding:16}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,font:"400 12px/16px Roboto",color:"#6A717D",flexWrap:"wrap"}}>{!only && <>Group by
        <span style={{display:"inline-flex",gap:2,padding:2,background:"#EEF1F5",borderRadius:6}}>{seg("claim","Claim Status")}{seg("work","Collection Status")}</span></>}
        <span style={{color:"#8A94A6"}}>{canMove ? "Drag a card to another column to change its collection status. Drag a column header to reorder." : "Drag a column header to reorder."}</span>
      </div>
      <div className="cb-h" style={{display:"flex",alignItems:"flex-start",gap:16,overflowX:"scroll",overflowY:"hidden",width:"100%",maxWidth:"100%",boxSizing:"border-box",paddingBottom:10}}>
        <style>{".cb-h::-webkit-scrollbar{height:5px;display:block}.cb-h::-webkit-scrollbar-track{background:#e2e8f0;border-radius:3px}.cb-h::-webkit-scrollbar-thumb{background:#94a3b8;border-radius:3px}.cb-h::-webkit-scrollbar-thumb:hover{background:#64748b}.cb-v{scrollbar-width:thin;scrollbar-color:#d9dee5 transparent}.cb-v::-webkit-scrollbar{width:2px}.cb-v::-webkit-scrollbar-thumb{background:#d9dee5}"}</style>
        {cols.map(c => { const hot = over===c.k, d = drag.current; return (
          <div key={c.k} onDragOver={e=>{ const dd = drag.current; if (dd && (dd.t==="col" || canMove)) { e.preventDefault(); if (over!==c.k) setOver(c.k); } }} onDragLeave={e=>{ if (!e.currentTarget.contains(e.relatedTarget)) setOver(o => o===c.k ? null : o); }} onDrop={e=>{ e.preventDefault(); onDrop(c); }}
            style={{width:300,flexShrink:0,boxSizing:"border-box",background:hot?"#EAF2FB":"transparent",outline:hot?"2px dashed #1677FF":"none",outlineOffset:4,borderRadius:8,padding:0,transition:"background .1s"}}>
            <div draggable onDragStart={e=>{ drag.current = { t:"col", k:c.k }; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", c.k); } catch(x) {} }} onDragEnd={()=>{ drag.current = null; setOver(null); }} title="Drag to reorder" style={{cursor:"grab",display:"flex",alignItems:"center",justifyContent:"space-between",background:c.col,color:"#fff",borderRadius:4,padding:"8px 12px",font:"600 13px/18px Roboto",marginBottom:12}}>
              <span style={{display:"inline-flex",alignItems:"center",gap:8}}><svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" style={{opacity:.7}}><circle cx="2" cy="2" r="1.2"/><circle cx="8" cy="2" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="8" cy="7" r="1.2"/><circle cx="2" cy="12" r="1.2"/><circle cx="8" cy="12" r="1.2"/></svg>{c.l}</span>
              <span style={{font:"500 11px/16px Roboto",display:"inline-flex",alignItems:"center",gap:8}}>{String(c.items.length).padStart(2,"0")} {c.items.length===1?"Claim":"Claims"}<i style={{width:1,height:12,background:"rgba(255,255,255,.6)"}}></i>{usd(c.items.reduce((a,r)=>a+r.billed,0))}</span>
            </div>
            <div className="cb-v" style={{display:"flex",flexDirection:"column",gap:12,maxHeight:"calc(100vh - 430px)",minHeight:220,overflowY:"auto",paddingRight:4}}>
              {!c.items.length && <div style={{padding:"36px 8px",textAlign:"center",font:"400 12px/16px Roboto",color:"#94a3b8",border:"1px dashed #d9dee5",borderRadius:8,background:"#fff"}}>No claims available</div>}
              {c.items.map(r => card(r, c))}
            </div>
          </div>); })}
      </div>
    </div>
  );
}
const CMAP_STATUS = ["Denied","Rejected","ADR","Underpaid","Pending Payment","Paid"];
const catOfReason = (k) => k==="dup" ? "Denied" : ({ den:"Denied", rej:"Rejected", adr:"ADR", und:"Underpaid", pen:"Pending Payment", pai:"Paid" })[String(k).slice(0,3)] || "";
SEED.REASONS.dup = SEED.REASONS.dup || { label:"Duplicate claim", next:"Confirm the original claim paid, then close.", code:"D5" };
const CMAP_SEED = [["Waystar","CO-197","Authorization absent","Denied","den1","RB","WO"],["Waystar","CO-50","Not medically necessary","Denied","den2","AP","WO"],["Waystar","CO-16","Claim lacks information","Rejected","rej1","CC"],["Waystar","CO-18","Duplicate claim","Denied","dup","D5","OK","CC","WO"],["Waystar","CO-29","Timely filing limit passed","Denied","den4","AP","D5","WO"],["Waystar","R1","Additional documentation requested","ADR","adr1","RB","AP","D5","WO"],["Availity","CO-197","Authorization absent","Denied","den1","RB","WO"],["Availity","CO-45","Charge exceeds fee schedule","Underpaid","und1","D5"],["Availity","E0","Pending at payer","Pending Payment","pen1","P4"],["Availity","CO-27","Coverage terminated before service","Denied","den5","D5","WO"],["Availity","CO-96","Non-covered charge","Denied","den3","AP","D5","WO"],["Stedi","CO-50","Not medically necessary","Denied","den2","AP","WO"],["Stedi","F1","Paid, finalized","Paid","pai1","C15"],["Stedi","R1","Additional documentation requested","ADR","adr1","RB"],["Inovalon","CO-16","Claim lacks information","Rejected","rej1","CC"],["Inovalon","CH-217","Member ID invalid (clearinghouse code)","","",""],["Payer portal","In process","Portal text: still processing","Pending Payment","pen1","P4"],["Payer portal","Finalized, see remark","Portal text: finalized with remark","","",""]].map((a,i) => ({ id:"m"+i, src:a[0], raw:a[1], desc:a[2], status:a[3], reason:a[4], next:a[5], nexts:a.slice(5).filter(Boolean) }));
const CMAP_SRC = ["Waystar","Availity","Stedi","Inovalon","Payer portal"];
function CollSettings() {
  const F = "Roboto, sans-serif", [open, setOpen] = useS(false), [tab, setTab] = useS("rules"), [, bump] = useS(0), [addOpen, setAddOpen] = useS(null), bodyRef = React.useRef(null);
  const [cmap, setCmap] = useS(() => { try { const j = JSON.parse(localStorage.getItem("__collCMap4")); if (Array.isArray(j)) return j.map(x => ({ ...x, status:x.status || catOfReason(x.reason), nexts:x.nexts || (x.next ? [x.next] : []) })); } catch(e) {} return CMAP_SEED; });
  const [nc, setNc] = useS({ code:"", label:"", days:"3", does:"Sets the follow-up date", effects:["Sets the follow-up date"], form:[] }), [nu, setNu] = useS({ name:"", role:"collector", region:"" });
  const addCode = () => { const code = nc.code.trim().toUpperCase(); if (!code || !nc.label.trim() || SEED.CODES.some(x => x.code===code)) return; SEED.CODES.push({ code, label:nc.label.trim(), days:(nc.effects||[]).includes(FUE) ? (Number(nc.days)||0) : 0, approver:nc.approver||"", does:(nc.effects||[]).join(" · ") || nc.does, effects:nc.effects, form:nc.form, custom:true }); try { localStorage.setItem("__collXCodes", JSON.stringify(SEED.CODES.filter(x => x.custom))); } catch(e) {} setNc({ code:"", label:"", days:"3", does:"Sets the follow-up date", effects:["Sets the follow-up date"], form:[] }); setAcc({}); bump(n=>n+1); };
  const addUser = () => { const name = nu.name.trim(); if (!name) return; SEED.USERS.push({ id:"ux"+Date.now().toString(36), name, role:nu.role, scope:nu.region ? nu.region+" region" : "All regions", custom:true }); try { localStorage.setItem("__collXUsers", JSON.stringify(SEED.USERS.filter(x => x.custom))); } catch(e) {} setNu({ name:"", role:nu.role, region:nu.region }); bump(n=>n+1); };
  const [srcF, setSrcF] = useS("All"), [nm, setNm] = useS({ src:"Waystar", raw:"", desc:"", status:"", reason:"", nexts:[] }), [em, setEm] = useS(null), [acc, setAcc] = useS({}), [cs, setCs] = useS({ map:{ k:"status", dir:"asc" }, codes:null, org:null }), [ec, setEc] = useS(null), [eu, setEu] = useS(null), [eRule, setERule] = useS(null), [er, setEr] = useS(null), [dd, setDd] = useS(null), [tdr, setTdr] = useS({});
  const saveMap = (n) => { setCmap(n); try { localStorage.setItem("__collCMap4", JSON.stringify(n)); } catch(e) {} };
  const updMap = (id, p) => saveMap(cmap.map(x => x.id===id ? { ...x, ...p } : x));
  const asg = SEED.USERS.filter(u => u.role==="collector" || u.role==="lead");
  const [add, setAdd] = useS({ reason:"", payer:"", minAmt:"", maxDl:"", to:(asg[0]||{}).id||"" });
  React.useEffect(() => { const h = () => setOpen(true); document.addEventListener("openCollSettings", h); return () => document.removeEventListener("openCollSettings", h); }, []);
  React.useEffect(() => { if (!open) return; const h = (e) => { if (e.key==="Escape") { e.stopPropagation(); setOpen(false); } }; document.addEventListener("keydown", h, true); return () => document.removeEventListener("keydown", h, true); }, [open]);
  if (!open) return null;
  const rules = SEED.RULES, save = (n) => { applyRules(n); bump(x => x+1); };
  const patch = (id, p) => save(rules.map(r => r.id===id ? { ...r, ...p } : r));
  const move = (i, d) => { const n = rules.slice(), j = i+d; if (j<0 || j>=n.length) return; const t = n[i]; n[i] = n[j]; n[j] = t; save(n); };
  const regions = Array.from(new Set(Object.values(SEED.BRANCHES)));
  const ckey = (c) => [c.reason||"", c.payer||"", c.minAmt?Number(c.minAmt):"", c.maxDl!=null&&c.maxDl!==""?Number(c.maxDl):""].join("|");
  const dupOf = (d, skipId) => { const k = ckey(d); return rules.find(r => r.id!==skipId && ckey(r.cond||{})===k); };
  const dupAdd = dupOf(add, null), dupEr = er ? dupOf(er, er.id) : null;
  const dupMsg = (r) => r ? <div style={{font:"400 12px/16px "+F,color:"#CF1322",margin:"-4px 0 12px"}}>These conditions are already used by another rule (assigned to {userName(r.to) || "someone"}). Change a condition. A set of conditions can go to one person only.</div> : null;
  const canAdd = !!add.to && !dupAdd;
  const doAdd = () => { if (!canAdd || dupOf(add, null)) return; const cond = {}; if (add.reason) cond.reason = add.reason; if (add.payer) cond.payer = add.payer; if (add.minAmt) cond.minAmt = Number(add.minAmt); if (add.maxDl!=="") cond.maxDl = Number(add.maxDl); if (eRule) save(rules.map(r => r.id===eRule ? { ...r, cond, to:add.to } : r)); else save([...rules, { id:"r"+Date.now().toString(36), on:true, cond, to:add.to }]); setAdd({ reason:"", payer:"", minAmt:"", maxDl:"", to:add.to }); };
  const lbl = { display:"flex",flexDirection:"column",gap:4,font:"400 12px/16px "+F,color:"#6A717D" };
  const inp = { height:34,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,background:"#fff",color:"#1f2937",boxSizing:"border-box",minWidth:0 };
  const card = { border:"1px solid #e5e7eb",borderRadius:8,background:"#fff",padding:"20px 22px" };
  const h2 = (t, s, k, bl) => <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:14}}><div style={{flex:1,minWidth:0}}><div style={{font:"500 15px/20px "+F,color:"#0f172a"}}>{t}</div>{s && <div style={{font:"400 13px/18px "+F,color:"#6A717D",marginTop:4,maxWidth:640}}>{s}</div>}</div>{k && addOpen!==k && <button type="button" onClick={()=>setAddOpen(k)} style={{display:"inline-flex",alignItems:"center",gap:8,height:34,flexShrink:0,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 14px",cursor:"pointer",font:"500 13px/18px "+F}}><span style={{width:16,height:16,borderRadius:"50%",background:"rgba(255,255,255,.95)",color:"#1677FF",font:"700 13px/16px "+F,textAlign:"center"}}>+</span>{bl}</button>}</div>;
  const formWrap = { margin:"0 0 16px",padding:"16px 18px",border:"1px solid #BAD7FF",borderRadius:8,background:"#F8FBFF" };
  const done = () => { setAddOpen(null); setTimeout(() => { const el = bodyRef.current; if (el) el.scrollTop = el.scrollHeight; }, 80); };
  const chip = (t) => <span key={t} style={{display:"inline-flex",padding:"2px 8px",border:"1px solid #d9d9d9",borderRadius:2,background:"#fff",font:"400 12px/16px "+F,color:"#333",whiteSpace:"nowrap"}}>{t}</span>;
  const ib = (title, fn, dis, d, col) => <button type="button" title={title} disabled={dis} onClick={fn} style={{width:28,height:28,border:"none",borderRadius:4,background:"transparent",cursor:dis?"not-allowed":"pointer",opacity:dis?.35:1,color:col||"#6A717D",display:"inline-flex",alignItems:"center",justifyContent:"center",padding:0}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg></button>;
  const sw = (on, fn, t) => <button type="button" role="switch" aria-checked={on} title={t} onClick={fn} style={{width:36,height:20,borderRadius:10,border:"none",background:on?"#1677FF":"#BFC5CF",position:"relative",cursor:"pointer",padding:0,flexShrink:0}}><span style={{position:"absolute",top:2,left:on?18:2,width:16,height:16,borderRadius:"50%",background:"#fff",transition:"left .15s"}}></span></button>;
  const th = (t, r) => <th style={{textAlign:r?"right":"left",font:"500 12px/16px "+F,color:"#6A717D",padding:"10px 12px",background:"#f8fafc",borderBottom:"1px solid #e5e7eb"}}>{t}</th>;
  const td = (c, r, s) => <td style={{padding:"10px 12px",borderBottom:"1px solid #f1f3f6",font:"400 13px/18px "+F,color:"#1f2937",textAlign:r?"right":"left",verticalAlign:"top",...s}}>{c}</td>;
  const actCell = (onE, onD) => <div style={{display:"flex",gap:14,justifyContent:"center"}}><button type="button" title="Edit" onClick={onE} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",padding:0}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button type="button" title="Delete" onClick={onD} style={{border:"none",background:"transparent",cursor:"pointer",color:"#E5484D",padding:0}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>;
  const saveCan = (onS, onC) => <div style={{display:"flex",gap:10,justifyContent:"center"}}><button type="button" onClick={onS} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",font:"500 13px/18px "+F,padding:0}}>Save</button><button type="button" onClick={onC} style={{border:"none",background:"transparent",cursor:"pointer",color:"#6A717D",font:"400 13px/18px "+F,padding:0}}>Cancel</button></div>;
  const LS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} };
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e) { return d; } };
  const saveCodes = () => { LS("__collXCodes", SEED.CODES.filter(c => c.custom)); const e = {}; SEED.CODES.filter(c => !c.custom).forEach(c => { e[c.code] = { label:c.label, does:c.does, days:c.days, form:c.form, effects:c.effects, approver:c.approver }; }); LS("__collCodeEdits", e); bump(n=>n+1); };
  const delCode = (code) => { const i = SEED.CODES.findIndex(c => c.code===code); if (i<0) return; const c = SEED.CODES[i]; SEED.CODES.splice(i,1); if (!c.custom) LS("__collDelCodes", [...rd("__collDelCodes", []), code]); saveCodes(); };
  const saveUsers = () => { LS("__collXUsers", SEED.USERS.filter(u => u.custom)); const e = {}; SEED.USERS.filter(u => !u.custom).forEach(u => { e[u.id] = { name:u.name, role:u.role, scope:u.scope }; }); LS("__collUserEdits", e); };
  const delUser = (id) => { const i = SEED.USERS.findIndex(u => u.id===id); if (i<0) return; const u = SEED.USERS[i]; SEED.USERS.splice(i,1); if (!u.custom) LS("__collDelUsers", [...rd("__collDelUsers", []), id]); saveUsers(); save(rules.filter(r => r.to!==id)); };
  const editRule = (ru) => { const c = ru.cond || {}; setEr({ id:ru.id, reason:c.reason||"", payer:c.payer||"", minAmt:c.minAmt?String(c.minAmt):"", maxDl:c.maxDl!=null&&c.maxDl!==""?String(c.maxDl):"", to:ru.to }); };
  const saveEr = () => { if (dupOf(er, er.id)) return; const cond = {}; if (er.reason) cond.reason = er.reason; if (er.payer) cond.payer = er.payer; if (er.minAmt) cond.minAmt = Number(er.minAmt); if (er.maxDl!=="") cond.maxDl = Number(er.maxDl); save(rules.map(r => r.id===er.id ? { ...r, cond, to:er.to } : r)); setEr(null); };
  const EFFECTS = ["Sets the follow-up date","Fetches documents from the EHR and resubmits the claim","Requests approval to write off the balance","Automatic status recheck","Creates a task in the branch inbox","Moves the claim to the Team Lead","Closes the claim"];
  const openRows = rows.filter(isOpen), usd0 = (v) => "$"+Math.round(v).toLocaleString();
  const byOwner = [...asg.map(u => u.name), "Unassigned"].map(n => { const a = openRows.filter(r => (r.owner||"Unassigned")===n); return [n, a.length, a.reduce((x,r)=>x+r.balance,0)]; });
  const sth = (t, k, l, r) => { const s = cs[t], on = !!s && s.k===k; return <th onClick={()=>setCs(m => ({ ...m, [t]: on && s.dir==="asc" ? { k, dir:"desc" } : { k, dir:"asc" } }))} style={{textAlign:r?"right":"left",font:"500 12px/16px "+F,color:on?"#1677FF":"#6A717D",padding:"10px 12px",background:"#f8fafc",borderBottom:"1px solid #e5e7eb",cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>{l}<span style={{marginLeft:5,fontSize:10,color:on?"#1677FF":"#B6BCC6"}}>{on ? (s.dir==="asc" ? "▲" : "▼") : "↕"}</span></th>; };
  const srt = (arr, t, g) => { const s = cs[t]; if (!s || !g[s.k]) return arr; return arr.map((x,i) => [x,i]).sort((p,q) => { const a = g[s.k](p[0]), b = g[s.k](q[0]), c = (typeof a==="number" && typeof b==="number") ? a-b : String(a).localeCompare(String(b)); return (c*(s.dir==="asc"?1:-1)) || (p[1]-q[1]); }).map(p => p[0]); };
  const setQ = (fs, set, i, p) => set(fs.map((q,j) => j===i ? { ...q, ...p } : q));
  const effOf = (c) => c.effects || String(c.does||"").split(" · ").filter(Boolean);
  const accBox = (k, title, n, body) => { const open = !!acc[k]; return <div style={{border:"1px solid #BAD7FF",borderRadius:8,background:"#F8FBFF",overflow:"hidden",marginTop:12}}><button type="button" aria-expanded={open} onClick={()=>setAcc(m => ({ ...m, [k]:!open }))} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"12px 16px",border:"none",background:"transparent",cursor:"pointer",textAlign:"left",fontFamily:F}}><svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink:0,color:"#6A717D",transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span style={{font:"500 14px/20px "+F,color:"#0f172a"}}>{title}</span><span style={{padding:"0 8px",borderRadius:999,background:"#fff",border:"1px solid #BAD7FF",color:"#1677FF",font:"600 12px/18px "+F}}>{n}</span></button>{open && <div style={{padding:"4px 18px 18px"}}>{body}</div>}</div>; };
  const FUE = "Sets the follow-up date", WOE = "Requests approval to write off the balance";
  const EFF_D = { "Sets the follow-up date":"The claim leaves the queue until the follow-up date.", "Fetches documents from the EHR and resubmits the claim":"Neos pulls the records from the EHR and resubmits.", "Requests approval to write off the balance":"Sends a write-off request for approval.", "Automatic status recheck":"Neos rechecks the payer status on its own.", "Creates a task in the branch inbox":"The branch gets a task to complete.", "Moves the claim to the Team Lead":"Escalates the claim to the Team Lead.", "Closes the claim":"Marks the claim resolved." };
  const effBuilder = (sel, set, x) => <div><div style={{font:"400 12px/18px "+F,color:"#6A717D",marginBottom:12}}>What happens when a collector picks this code. Choose one or more.</div>{EFFECTS.map(e => { const on = sel.includes(e); return <div key={e} role="checkbox" aria-checked={on} onClick={()=>set(on ? sel.filter(z => z!==e) : [...sel, e])} style={{padding:"14px 16px",border:"1px solid "+(on?"#1677FF":"#DCE9FA"),borderRadius:8,background:on?"#F5FAFF":"#fff",marginBottom:12,cursor:"pointer"}}>
    <div style={{display:"flex",alignItems:"center",gap:12}}><input type="checkbox" checked={on} readOnly style={{margin:0,accentColor:"#1677FF",pointerEvents:"none"}} /><span><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{e}</span><span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{EFF_D[e]||""}</span></span></div>
    {on && e===FUE && x && <div onClick={ev=>ev.stopPropagation()} style={{marginTop:12,paddingLeft:28}}><label style={lbl}>Follow up after (days)<input type="number" min="0" value={x.days} onChange={ev=>x.setDays(ev.target.value)} style={{...inp,width:140}} /></label></div>}
    {on && e===WOE && x && <div onClick={ev=>ev.stopPropagation()} style={{marginTop:12,paddingLeft:28}}><label style={lbl}>Send for approval to<select value={x.approver} onChange={ev=>x.setApprover(ev.target.value)} style={{...inp,minWidth:260}}><option value="">Select approver…</option>{SEED.USERS.filter(u => u.role==="lead").map(u => <option key={u.id} value={u.name}>{u.name} (Team Lead)</option>)}</select></label></div>}
  </div>; })}</div>;
  const formBuilder = (fs, set) => <div>
    <div style={{font:"400 12px/18px "+F,color:"#6A717D",margin:"0 0 12px"}}>Build the form a collector fills in when they pick this code. Pick the field type for each question.</div>
    {fs.map((q,i) => <div key={i} style={{padding:"14px 16px",border:"1px solid #DCE9FA",borderRadius:8,background:"#fff",marginBottom:12}}>
      <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) 170px auto auto",gap:12,alignItems:"center"}}>
        <input value={q.label} onChange={e=>setQ(fs,set,i,{ label:e.target.value })} placeholder="Question, e.g. Original claim number" style={{...inp,width:"100%"}} />
        <select value={q.type} onChange={e=>setQ(fs,set,i,{ type:e.target.value })} style={inp}>{FTYPES.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
        <label style={{display:"inline-flex",alignItems:"center",gap:6,font:"400 12px/16px "+F,color:"#3A424A",cursor:"pointer",whiteSpace:"nowrap"}}><input type="checkbox" checked={!!q.required} onChange={e=>setQ(fs,set,i,{ required:e.target.checked })} style={{margin:0,accentColor:"#1677FF"}} />Required</label>
        <div style={{display:"flex",gap:2}}>{ib("Move up", ()=>{ if (i>0) { const n = fs.slice(); n[i-1] = fs[i]; n[i] = fs[i-1]; set(n); } }, i===0, <path d="M6 15l6-6 6 6"/>)}{ib("Move down", ()=>{ if (i<fs.length-1) { const n = fs.slice(); n[i+1] = fs[i]; n[i] = fs[i+1]; set(n); } }, i===fs.length-1, <path d="M6 9l6 6 6-6"/>)}{ib("Remove question", ()=>set(fs.filter((_,j) => j!==i)), false, <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>, "#E5484D")}</div>
      </div>
      {(q.type==="select"||q.type==="choice"||q.type==="chips") && (() => { const key = q.id||("i"+i), opts = String(q.optsText||"").split(",").map(s => s.trim()).filter(Boolean), draft = tdr[key]||"";
        const put = (txt) => { const add = String(txt).split(",").map(s => s.trim()).filter(s => s && !opts.includes(s)); if (add.length) setQ(fs,set,i,{ optsText:[...opts,...add].join(", ") }); setTdr(m => ({ ...m, [key]:"" })); };
        return <div style={{marginTop:10}}><div style={{font:"500 12px/16px "+F,color:"#3A424A",marginBottom:6}}>Answers</div>
          <div onClick={e=>{ const el = e.currentTarget.querySelector("input"); if (el) el.focus(); }} style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:6,minHeight:36,padding:"4px 8px",border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",cursor:"text"}}>
            {opts.map(o => <span key={o} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"2px 4px 2px 10px",border:"1px solid #BAD7FF",borderRadius:999,background:"#F0F7FF",color:"#1677FF",font:"500 12px/18px "+F}}>{o}<button type="button" title={"Remove "+o} onClick={e=>{ e.stopPropagation(); setQ(fs,set,i,{ optsText:opts.filter(x => x!==o).join(", ") }); }} style={{width:16,height:16,border:"none",borderRadius:"50%",background:"transparent",color:"#1677FF",cursor:"pointer",fontSize:14,lineHeight:"14px",padding:0}}>×</button></span>)}
            <input value={draft} placeholder={opts.length ? "Add another answer" : "Type an answer, then press Enter"} onChange={e=>{ const v = e.target.value; if (v.includes(",")) put(v); else setTdr(m => ({ ...m, [key]:v })); }} onKeyDown={e=>{ if (e.key==="Enter") { e.preventDefault(); put(draft); } else if (e.key==="Backspace" && !draft && opts.length) setQ(fs,set,i,{ optsText:opts.slice(0,-1).join(", ") }); }} onBlur={()=>{ if (draft.trim()) put(draft); }} style={{flex:1,minWidth:140,border:"none",outline:"none",font:"400 13px/24px "+F,color:"#1f2937",background:"transparent"}} />
          </div></div>; })()}
    </div>)}
    {!fs.length && <div style={{padding:"4px 0 12px",font:"400 12px/18px "+F,color:"#8A94A6"}}>No questions. The collector just picks the code.</div>}
    <button type="button" onClick={()=>set([...fs, { id:"q"+Date.now().toString(36), label:"", type:"line", required:true, optsText:"" }])} style={{height:32,border:"1px dashed #1677FF",borderRadius:4,background:"#fff",color:"#1677FF",padding:"0 14px",cursor:"pointer",font:"500 13px/18px "+F,marginTop:6}}>+ Add question</button>
  </div>;
  const saveEcFn = (c) => { const nk = (ec.newCode||"").trim().toUpperCase(), old = c.code; if (nk && nk!==old && !SEED.CODES.some(x => x.code===nk)) { if (!c.custom) { LS("__collDelCodes", [...rd("__collDelCodes", []), old]); c.custom = true; } c.code = nk; saveMap(cmap.map(x => ({ ...x, nexts:(x.nexts||[]).map(k => k===old ? nk : k) }))); } Object.assign(c, { label:ec.label.trim() || c.label, effects:ec.effects, does:ec.effects.join(" · ") || c.does, form:ec.form.filter(q => q.label && q.label.trim()) }); if (ec.effects.includes(FUE)) c.days = Number(ec.days) || 0; c.approver = ec.approver || c.approver || ""; saveCodes(); setAcc({}); setEc(null); };
  const foot = (okLbl, onOk, dis, onCancel) => <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:16,paddingTop:14,borderTop:"1px solid #DCE9FA"}}><button type="button" onClick={onCancel} style={{height:36,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 22px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button><button type="button" disabled={dis} onClick={onOk} style={{height:36,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 22px",cursor:dis?"not-allowed":"pointer",opacity:dis?.45:1,font:"500 13px/18px "+F}}>{okLbl}</button></div>;
  const tabs = [["rules","Assignment rules"],["map","Code mapping"],["codes","Next-step codes"],["org","Organization and users"]];
  const tabBody = tab==="rules" ? (
    <div>
      <div style={card}>
        {h2("Who gets which claim","Rules run top to bottom and the first match wins. A claim that matches no rule stays Unassigned. Assign straight to a person. No group needed.", "rules", "Add rule")}
      {addOpen==="rules" && <div style={formWrap}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:14}}>
            <label style={lbl}>Error (reason)<select value={add.reason} onChange={e=>setAdd({...add,reason:e.target.value})} style={inp}><option value="">Any</option>{Object.keys(SEED.REASONS).map(k => <option key={k} value={k}>{SEED.REASONS[k].label}</option>)}</select></label>
            <label style={lbl}>Payer<select value={add.payer} onChange={e=>setAdd({...add,payer:e.target.value})} style={inp}><option value="">Any</option>{Object.keys(SEED.PAYERS).map(k => <option key={k} value={k}>{SEED.PAYERS[k].name}</option>)}</select></label>
            <label style={lbl}>Billed over ($)<input type="number" min="0" value={add.minAmt} onChange={e=>setAdd({...add,minAmt:e.target.value})} style={inp} /></label>
            <label style={lbl}>Deadline within (days)<input type="number" min="0" value={add.maxDl} onChange={e=>setAdd({...add,maxDl:e.target.value})} style={inp} /></label>
            <label style={lbl}>Assign to<select value={add.to} onChange={e=>setAdd({...add,to:e.target.value})} style={inp}>{asg.map(u => <option key={u.id} value={u.id}>{u.name}{u.role==="lead"?" (Team Lead)":""}</option>)}</select></label>
          </div>
          {dupMsg(dupAdd)}
          <button type="button" disabled={!canAdd} onClick={()=>{ const ed = !!eRule; doAdd(); setERule(null); if (ed) setAddOpen(null); else done(); }} style={{height:34,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:canAdd?"pointer":"not-allowed",opacity:canAdd?1:.45,font:"500 13px/18px "+F}}>{eRule ? "Save rule" : "Add rule"}</button><button type="button" onClick={()=>{ setAddOpen(null); setERule(null); }} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",marginLeft:8,cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
          <span style={{marginLeft:12,font:"400 12px/16px "+F,color:"#8A94A6"}}>Leave everything on Any to cover all claims. All conditions on a rule must match.</span>
        </div>}
        {rules.map((ru, i) => er && er.id===ru.id ? <div key={ru.id} style={{padding:"14px 0",borderTop:"1px solid #eef0f3"}}><div style={formWrap}>
            <div style={{font:"500 13px/18px "+F,color:"#0f172a",marginBottom:12}}>Edit rule {i+1}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:14}}>
              <label style={lbl}>Error (reason)<select value={er.reason} onChange={e=>setEr({...er,reason:e.target.value})} style={inp}><option value="">Any</option>{Object.keys(SEED.REASONS).map(k => <option key={k} value={k}>{SEED.REASONS[k].label}</option>)}</select></label>
              <label style={lbl}>Payer<select value={er.payer} onChange={e=>setEr({...er,payer:e.target.value})} style={inp}><option value="">Any</option>{Object.keys(SEED.PAYERS).map(k => <option key={k} value={k}>{SEED.PAYERS[k].name}</option>)}</select></label>
              <label style={lbl}>Billed over ($)<input type="number" min="0" value={er.minAmt} onChange={e=>setEr({...er,minAmt:e.target.value})} style={inp} /></label>
              <label style={lbl}>Deadline within (days)<input type="number" min="0" value={er.maxDl} onChange={e=>setEr({...er,maxDl:e.target.value})} style={inp} /></label>
              <label style={lbl}>Assign to<select value={er.to} onChange={e=>setEr({...er,to:e.target.value})} style={inp}>{asg.map(u => <option key={u.id} value={u.id}>{u.name}{u.role==="lead"?" (Team Lead)":""}</option>)}</select></label>
            </div>
            {dupMsg(dupEr)}
            <button type="button" disabled={!!dupEr} onClick={saveEr} style={{height:34,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:dupEr?"not-allowed":"pointer",opacity:dupEr?.45:1,font:"500 13px/18px "+F}}>Save</button><button type="button" onClick={()=>setEr(null)} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",marginLeft:8,cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
          </div></div> : <div key={ru.id} style={{display:"grid",gridTemplateColumns:"26px minmax(0,1fr) 190px auto",gap:14,alignItems:"center",padding:"14px 0",borderTop:"1px solid #eef0f3",opacity:ru.on?1:.5}}>
          <span style={{width:24,height:24,borderRadius:"50%",background:"#1C2D42",color:"#fff",font:"600 12px/24px "+F,textAlign:"center"}}>{i+1}</span>
          <div style={{minWidth:0}}><div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>{ruleName(ru)}</div></div>
          <label style={lbl}>Assign to<select value={ru.to} onChange={e=>patch(ru.id,{to:e.target.value})} style={inp}>{asg.map(u => <option key={u.id} value={u.id}>{u.name}{u.role==="lead"?" (Team Lead)":""}</option>)}</select></label>
          <div style={{display:"flex",alignItems:"center",gap:2}}>
            {ib("Move up", ()=>move(i,-1), i===0, <path d="M6 15l6-6 6 6"/>)}{ib("Move down", ()=>move(i,1), i===rules.length-1, <path d="M6 9l6 6 6-6"/>)}
            <span style={{margin:"0 6px"}}>{sw(ru.on, ()=>patch(ru.id,{on:!ru.on}), ru.on?"Turn off":"Turn on")}</span>
            {ib("Edit rule", ()=>editRule(ru), false, <path d="M4 20h4L19 9l-4-4L4 16z"/>, "#1677FF")}{ib("Delete rule", ()=>save(rules.filter(x => x.id!==ru.id)), false, <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>, "#E5484D")}
          </div>
        </div>)}
        {!rules.length && <div style={{padding:"24px 0",textAlign:"center",font:"400 13px/18px "+F,color:"#94a3b8",borderTop:"1px solid #eef0f3"}}>No rules yet. Every claim is Unassigned.</div>}
        
      </div>
    </div>
  ) : tab==="map" ? (() => {
    const rKeys = Object.keys(SEED.REASONS), list = srt(cmap.filter(x => srcF==="All" || x.src===srcF), "map", { src:x=>x.src, raw:x=>x.raw, desc:x=>x.desc, status:x=>(CMAP_STATUS.indexOf(x.status)+1)||99, reason:x=>((SEED.REASONS[x.reason]||{}).label||x.reason||"~").toLowerCase(), nexts:x=>(x.nexts||[]).join(",") });
        const nextCodes = SEED.CODES.filter(c => c.days!=null);
    const nDrop = (key, sel, set, dis) => <div>
      <button type="button" disabled={dis} onClick={e=>{ const r = e.currentTarget.getBoundingClientRect(); setDd(dd && dd.key===key ? null : { key, x:r.left, y:r.bottom+4, w:Math.max(r.width,300) }); }} style={{...inp,width:"100%",minWidth:200,display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,cursor:dis?"not-allowed":"pointer",opacity:dis?.5:1,textAlign:"left"}}><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:sel.length?"#1f2937":"#94a3b8"}}>{sel.length ? sel.join(", ") : "Select next steps"}</span><svg width="10" height="10" viewBox="0 0 12 12" style={{flexShrink:0}}><path d="M2 4l4 4 4-4" fill="none" stroke="#64748b" strokeWidth="1.6"/></svg></button>
      {dd && dd.key===key && <><div onClick={()=>setDd(null)} style={{position:"fixed",inset:0,zIndex:410}}></div><div style={{position:"fixed",top:dd.y,left:dd.x,width:dd.w,maxHeight:280,overflowY:"auto",zIndex:411,background:"#fff",border:"1px solid #d9d9d9",borderRadius:6,boxShadow:"0 6px 16px rgba(15,23,42,.14)",padding:"6px 0"}}>{nextCodes.map(c => { const on = sel.includes(c.code); return <label key={c.code} onMouseEnter={e=>e.currentTarget.style.background="#F5FAFF"} onMouseLeave={e=>e.currentTarget.style.background="transparent"} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 12px",cursor:"pointer",font:"400 13px/18px "+F,color:"#1f2937"}}><input type="checkbox" checked={on} onChange={()=>set(on ? sel.filter(z => z!==c.code) : [...sel, c.code])} style={{margin:0,accentColor:"#1677FF"}} /><b style={{fontWeight:500,minWidth:30}}>{c.code}</b><span style={{color:"#6A717D",font:"400 12px/16px "+F}}>{c.label}</span></label>; })}</div></>}
    </div>;
    const nTags = (sel) => !sel.length ? <span style={{color:"#94a3b8"}}>—</span> : <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{sel.map(c => <span key={c} title={(SEED.CODES.find(z => z.code===c)||{}).label||c} style={{display:"inline-flex",padding:"1px 8px",border:"1px solid #d9d9d9",borderRadius:2,background:"#fff",font:"400 12px/16px "+F,color:"#333",cursor:"default"}}>{c}</span>)}</div>;
    const doAddM = () => { if (!nm.raw.trim() || !nm.status) return; saveMap([...cmap, { id:"m"+Date.now(), src:nm.src, raw:nm.raw.trim(), desc:nm.desc.trim() || "Added in settings", status:nm.status, reason:nm.reason, nexts:nm.reason ? nm.nexts : [] }]); setNm({ src:nm.src, raw:"", desc:"", status:"", reason:"", nexts:[] }); };
    return <div style={card}>
      {h2("Clearinghouse and portal codes in one language","Every source speaks differently. Map each code to a common reason and a default next step. Unmapped codes still land in the Worklist, flagged, so nothing is lost.", "map", "Add code")}
      {addOpen==="map" && <div style={formWrap}>
        <div style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"flex-end"}}>
          <label style={lbl}>Gateway (source)<select value={nm.src} onChange={e=>setNm({...nm,src:e.target.value})} style={inp}>{CMAP_SRC.map(s => <option key={s}>{s}</option>)}</select></label>
          <label style={lbl}>Their code<input value={nm.raw} onChange={e=>setNm({...nm,raw:e.target.value})} placeholder="e.g. CO-109" style={{...inp,width:150}} /></label>
          <label style={{...lbl,flex:"1 1 220px"}}>What it means<input value={nm.desc} onChange={e=>setNm({...nm,desc:e.target.value})} style={inp} /></label>
          <label style={lbl}>Claim status<select value={nm.status} onChange={e=>setNm({...nm,status:e.target.value})} style={{...inp,width:160}}><option value="">Select status…</option>{CMAP_STATUS.map(s => <option key={s} value={s}>{QLAB(s)}</option>)}</select></label>
          <label style={lbl}>Common reason<input value={nm.reason} onChange={e=>setNm({...nm,reason:e.target.value})} placeholder="e.g. Denial Reason 1" style={{...inp,width:180}} /></label>
          <div style={{...lbl,width:260}}>Applicable next steps{nDrop("new", nm.nexts, (v)=>setNm({...nm,nexts:v}), !nm.reason)}</div>
          <button type="button" disabled={!nm.raw.trim() || !nm.status} onClick={()=>{ doAddM(); done(); }} style={{height:34,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:nm.raw.trim()&&nm.status?"pointer":"not-allowed",opacity:nm.raw.trim()&&nm.status?1:.45,font:"500 13px/18px "+F}}>Add code</button><button type="button" onClick={()=>setAddOpen(null)} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",marginLeft:8,cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
        </div>
      </div>}
      <div style={{display:"flex",gap:20,borderBottom:"1px solid #e5e7eb",marginBottom:14}}>{["All",...CMAP_SRC].map(s => { const on = srcF===s; return <button key={s} type="button" onClick={()=>setSrcF(s)} style={{border:"none",background:"transparent",cursor:"pointer",padding:"8px 2px",font:(on?"500":"400")+" 13px/18px "+F,color:on?"#1677FF":"#6A717D",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{s}</button>; })}</div>
      <div style={{border:"1px solid #e5e7eb",borderRadius:4,overflow:"hidden"}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{sth("map","src","Gateway (source)")}{sth("map","raw","Their code")}{sth("map","desc","What it means")}{sth("map","status","Claim status")}{sth("map","reason","Common reason")}{sth("map","nexts","Applicable next steps")}{th("Action",true)}</tr></thead><tbody>
        {list.map(x => { const ed = !!em && em.id===x.id; return <tr key={x.id} style={{background:x.reason?"transparent":"#FFFBE6"}}>{td(ed ? <select value={em.src} onChange={e=>setEm({...em,src:e.target.value})} style={inp}>{CMAP_SRC.map(s => <option key={s}>{s}</option>)}</select> : x.src)}{td(ed ? <input value={em.raw} onChange={e=>setEm({...em,raw:e.target.value})} style={{...inp,width:110}} /> : <b style={{display:"inline-block",padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F}}>{x.raw}</b>)}{td(ed ? <input value={em.desc} onChange={e=>setEm({...em,desc:e.target.value})} style={{...inp,width:"100%"}} /> : <span style={{color:"#6A717D",font:"400 12px/16px "+F}}>{x.desc}</span>)}
          {td(ed ? <select value={x.status||""} onChange={e=>updMap(x.id,{ status:e.target.value })} style={{...inp,width:"100%"}}><option value="">Select status…</option>{CMAP_STATUS.map(s => <option key={s} value={s}>{QLAB(s)}</option>)}</select> : x.status ? <span style={{display:"inline-flex",padding:"0 8px",border:"1px solid "+(STAG[x.status]||["","#64748b"])[1],borderRadius:6,color:(STAG[x.status]||["","#64748b"])[1],background:(STAG[x.status]||["#f1f5f9"])[0],font:"500 12px/22px "+F,whiteSpace:"nowrap"}}>{QLAB(x.status)}</span> : <span style={{color:"#D48806"}}>Not set</span>)}
          {td(ed ? <input value={(SEED.REASONS[x.reason]||{}).label || x.reason || ""} onChange={e=>updMap(x.id,{ reason:e.target.value })} placeholder="e.g. Denial Reason 1" style={{...inp,width:"100%"}} /> : x.reason ? (SEED.REASONS[x.reason]||{}).label || x.reason : <span style={{color:"#D48806"}}>Not mapped yet</span>)}
          {td(ed ? nDrop(x.id, x.nexts||[], (v)=>updMap(x.id,{ nexts:v }), !x.reason) : nTags(x.nexts||[]))}
          {td(ed
            ? <div style={{display:"flex",gap:10,justifyContent:"center"}}><button type="button" onClick={()=>{ if (em.raw.trim()) updMap(x.id,{ src:em.src, raw:em.raw.trim(), desc:em.desc.trim() || x.desc }); setEm(null); }} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",font:"500 13px/18px "+F,padding:0}}>Save</button><button type="button" onClick={()=>setEm(null)} style={{border:"none",background:"transparent",cursor:"pointer",color:"#6A717D",font:"400 13px/18px "+F,padding:0}}>Cancel</button></div>
            : <div style={{display:"flex",gap:14,justifyContent:"center"}}><button type="button" title="Edit" onClick={()=>setEm({ id:x.id, src:x.src, raw:x.raw, desc:x.desc })} style={{border:"none",background:"transparent",cursor:"pointer",color:"#1677FF",padding:0}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button type="button" title="Delete" onClick={()=>saveMap(cmap.filter(y => y.id!==x.id))} style={{border:"none",background:"transparent",cursor:"pointer",color:"#E5484D",padding:0}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>, true)}</tr>; })}
      </tbody></table></div>
      
    </div>; })() : tab==="codes" ? (
    <div style={card}>
      {h2("Next-step codes","A collector picks a code. Neos sets the follow-up date and the claim leaves the queue until then. Collectors can also pick any date by hand.", "codes", "Add next-step code")}
      {addOpen==="codes" && <div style={formWrap}>
        <div style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"flex-end"}}>
          <label style={lbl}>Code<input list="nsCodes" value={nc.code} maxLength={4} onChange={e=>setNc({...nc,code:e.target.value})} placeholder="e.g. D14" style={{...inp,width:90}} /><datalist id="nsCodes">{["D3","D7","D14","D30","P7","C7","FU","RV","AP2"].filter(k => !SEED.CODES.some(x => x.code===k)).map(k => <option key={k} value={k} />)}</datalist></label>
          <label style={{...lbl,flex:"1 1 220px"}}>Label<input value={nc.label} onChange={e=>setNc({...nc,label:e.target.value})} placeholder="e.g. Work in 14 days" style={inp} /></label>
          
          
          {(() => { const ok = nc.code.trim() && nc.label.trim() && !SEED.CODES.some(x => x.code===nc.code.trim().toUpperCase()); return <><button type="button" disabled={!ok} onClick={()=>{ addCode(); done(); }} style={{height:34,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:ok?"pointer":"not-allowed",opacity:ok?1:.45,font:"500 13px/18px "+F}}>Add code</button><button type="button" onClick={()=>setAddOpen(null)} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",marginLeft:8,cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button></>; })()}
        </div>
        {accBox("add:fx","Effects",(nc.effects||[]).length,effBuilder(nc.effects||[], v=>setNc({...nc,effects:v}), { days:nc.days, setDays:v=>setNc({...nc,days:v}), approver:nc.approver||"", setApprover:v=>setNc({...nc,approver:v}) }))}
        {accBox("add:q","Questions to ask",nc.form.length,formBuilder(nc.form, v=>setNc({...nc,form:v})))}{foot("Add code", ()=>{ addCode(); done(); }, !(nc.code.trim() && nc.label.trim() && !SEED.CODES.some(x => x.code===nc.code.trim().toUpperCase())), ()=>setAddOpen(null))}
      </div>}
      <div style={{border:"1px solid #e5e7eb",borderRadius:4,overflow:"hidden",display:addOpen==="codes"?"none":"block"}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{sth("codes","code","Code")}{sth("codes","label","Label")}{sth("codes","days","Follow-up after (days)",true)}{sth("codes","does","Effect")}{sth("codes","q","Questions")}{th("Action",true)}</tr></thead><tbody>
        {srt(SEED.CODES.filter(c => !ec || ec.code===c.code), "codes", { code:c=>c.code, label:c=>c.label, days:c=>c.days==null ? 9999 : c.days, does:c=>c.does||"", q:c=>(c.form || defForm(c)).length }).map(c => { const ed = !!ec && ec.code===c.code; return <React.Fragment key={c.code}><tr>{td(ed ? <><input list="nsCodesE" value={ec.newCode} maxLength={4} onChange={e=>setEc({...ec,newCode:e.target.value.toUpperCase()})} style={{...inp,width:80}} /><datalist id="nsCodesE">{["D0","D3","D5","D7","D10","D14","D30","P4","P7","C7","C15","AP","CC","RB","ES","WO","OK","FU","RV"].filter(k => k===c.code || !SEED.CODES.some(x => x.code===k)).map(k => <option key={k} value={k} />)}</datalist></> : <b style={{display:"inline-block",padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F}}>{c.code}</b>)}{td(ed ? <input value={ec.label} onChange={e=>setEc({...ec,label:e.target.value})} style={{...inp,width:"100%"}} /> : c.label)}{td(c.days==null ? "Never" : ed && ec.effects.includes(FUE) ? (Number(ec.days)||0) : c.days, true)}{td(<span style={{color:"#6A717D",font:"400 12px/16px "+F}}>{ed ? ec.effects.join(" · ") || "None" : c.does}</span>)}{td(<span style={{color:"#6A717D",font:"400 12px/16px "+F}}>{ed ? ec.form.length : (c.form || defForm(c)).length} {(ed ? ec.form.length : (c.form || defForm(c)).length)===1 ? "question" : "questions"}</span>)}{td(ed ? saveCan(()=>saveEcFn(c), ()=>setEc(null)) : actCell(()=>(setAcc({}), setEc({ code:c.code, newCode:c.code, label:c.label, days:c.days==null?"":String(c.days), effects:effOf(c), approver:c.approver||"", form:formOf(c) })), ()=>delCode(c.code)), true)}</tr>{ed && <tr><td colSpan={6} style={{padding:"4px 12px 16px",borderBottom:"1px solid #f1f3f6"}}>{accBox("e:fx","Effects",ec.effects.length,effBuilder(ec.effects, v=>setEc({...ec,effects:v}), { days:ec.days, setDays:v=>setEc({...ec,days:v}), approver:ec.approver||"", setApprover:v=>setEc({...ec,approver:v}) }))}{accBox("e:q","Questions to ask",ec.form.length,formBuilder(ec.form, v=>setEc({...ec,form:v})))}{foot("Save changes", ()=>saveEcFn(c), false, ()=>setEc(null))}</td></tr>}</React.Fragment>; })}
      </tbody></table></div>
      
    </div>
  ) : (
    <div style={card}>
      {h2("Users","Who can work claims. Region limits which claims the rules can give them.", "org", "Add user")}
      {addOpen==="org" && <div style={formWrap}>
        <div style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"flex-end"}}>
          <label style={{...lbl,flex:"1 1 220px"}}>Name<input value={nu.name} onChange={e=>setNu({...nu,name:e.target.value})} placeholder="e.g. Sam Rivera" style={inp} /></label>
          
          <label style={lbl}>Region<select value={nu.region} onChange={e=>setNu({...nu,region:e.target.value})} style={inp}><option value="">All regions</option>{regions.map(r => <option key={r} value={r}>{r} region</option>)}</select></label>
          <button type="button" disabled={!nu.name.trim()} onClick={()=>{ addUser(); done(); }} style={{height:34,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 18px",cursor:nu.name.trim()?"pointer":"not-allowed",opacity:nu.name.trim()?1:.45,font:"500 13px/18px "+F}}>Add user</button><button type="button" onClick={()=>setAddOpen(null)} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",marginLeft:8,cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
        </div>
      </div>}
      <div style={{border:"1px solid #e5e7eb",borderRadius:4,overflow:"hidden"}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{sth("org","name","User")}{sth("org","role","Role")}{sth("org","scope","Region")}{th("Action",true)}</tr></thead><tbody>
        {srt(SEED.USERS.filter(u => u.role!=="branch"), "org", { name:u=>u.name, role:u=>u.role, scope:u=>u.scope||"" }).map(u => { const ed = !!eu && eu.id===u.id, reg0 = regions.find(r => (u.scope||"").indexOf(r)===0) || ""; return <tr key={u.id}>{td(ed ? <input value={eu.name} onChange={e=>setEu({...eu,name:e.target.value})} style={{...inp,width:"100%"}} /> : <b style={{fontWeight:500}}>{u.name}</b>)}{td(u.role==="lead"?"Team Lead":"Collector")}{td(ed ? <select value={eu.region} onChange={e=>setEu({...eu,region:e.target.value})} style={inp}><option value="">All regions</option>{regions.map(r => <option key={r} value={r}>{r} region</option>)}</select> : <span style={{color:"#6A717D"}}>{u.scope||"—"}</span>)}{td(ed ? saveCan(()=>{ if (eu.name.trim()) { Object.assign(u, { name:eu.name.trim(), role:eu.role, scope:eu.region!==reg0 ? (eu.region ? eu.region+" region" : "All regions") : u.scope }); saveUsers(); applyRules(SEED.RULES); bump(n=>n+1); } setEu(null); }, ()=>setEu(null)) : actCell(()=>setEu({ id:u.id, name:u.name, role:u.role, region:reg0 }), ()=>delUser(u.id)), true)}</tr>; })}
      </tbody></table></div>
      
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,zIndex:400,display:"flex",justifyContent:"flex-end",background:"rgba(15,23,42,0.3)"}} onClick={()=>setOpen(false)}>
      <div onClick={e=>e.stopPropagation()} style={{position:"relative",width:1240,maxWidth:"100%",height:"100%",background:"#F7F9FC",display:"flex",flexDirection:"column",boxShadow:"-12px 0 32px rgba(15,23,42,0.18)",fontFamily:F}}>
        <div style={{padding:"22px 36px 0",background:"#fff",borderBottom:"1px solid #e5e7eb"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{flex:1}}><div style={{font:"500 18px/24px "+F,color:"#0f172a"}}>Collections Settings</div><div style={{font:"400 13px/18px "+F,color:"#6A717D",marginTop:2}}>Decide who works a claim, what each next-step code does, and who is on the team.</div></div>
            <button type="button" onClick={()=>setOpen(false)} style={{border:"none",background:"transparent",cursor:"pointer",fontSize:22,color:"#6A717D",lineHeight:1}}>×</button>
          </div>
          <div style={{display:"flex",gap:28,marginTop:12}}>{tabs.map(([k,l]) => { const on = tab===k; return <button key={k} type="button" role="tab" aria-selected={on} onClick={()=>{ setTab(k); setAddOpen(null); }} style={{border:"none",background:"transparent",cursor:"pointer",padding:"12px 2px",font:(on?"500":"400")+" 14px/20px "+F,color:on?"#1677FF":"#6A717D",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{l}</button>; })}</div>
        </div>
        <div ref={bodyRef} style={{overflowY:"auto",padding:"24px 36px 32px",flex:1}}>{tabBody}</div>
      </div>
    </div>
  );
}
window.CollSettings = CollSettings;
const CHKW = 44;
const PB_WHO = { col:["Collector","#3A424A","#F5F7FA","#D8DEE7"], agent:["Agent prepares, collector confirms","#6B4EA0","#F4F0FA","#D3C4EA"], hitl:["Human sign-off (HITL)","#D48806","#FFFBE6","#FFE58F"], branch:["Branch task","#D46B08","#FFF7E6","#FFD591"], rpa:["RPA works in HCHB","#3F7BA8","#EAF2F8","#B5D3E8"], wait:["Waiting","#64748B","#F1F5F9","#CBD5E1"] };
const PB_END = { ok:["Resolved. HCHB balance is zero","ok"], esc:["Escalated to senior management","warn"], ret:["Back in the owner's queue","info"], wo:["Written off with approval","ok"] };
const PLAYBOOKS = {
  E3:{ title:"Duplicate claim denial", start:"E3.1", steps:{
    "E3.1":{ t:"Find the original claim", who:"agent", d:"Neos looks up the original submission for this patient and dates of service.", out:[["Original paid","E3.2"],["Not a true duplicate","E3.3"],["Original unpaid or denied",{ hand:"Denial routing: continues in E1 to E7 by common reason" }]] },
    "E3.2":{ t:"Confirm and close", who:"col", d:"Confirm the original claim paid, then close or recheck.", out:[["Recheck in 5 days","E3.4","D5"],["Close the claim",{ end:"ok" },"OK"]] },
    "E3.3":{ t:"Send corrected claim or reconsideration", who:"agent", d:"Neos drafts the corrected claim or reconsideration request.", out:[["Sent","E3.4","CC"]] },
    "E3.4":{ t:"Wait", who:"wait", d:"Follow-up is set by the code, D5 or CC.", out:[["Date reached","E3.2"]] } } },
  E4:{ title:"Timely filing denial", start:"E4.1", steps:{
    "E4.1":{ t:"Pull proof of timely submission", who:"agent", d:"Neos searches 277CA acknowledgments and clearinghouse reports for proof of the original filing date.", out:[["Proof exists","E4.2"],["No proof","E4.4"]] },
    "E4.2":{ t:"Choose the vehicle", who:"col", d:"Pick how to dispute: appeal, reopening or reconsideration.", out:[["Proceed","E4.3"]] },
    "E4.3":{ t:"Submit with proof", who:"col", d:"Attach the proof of timely submission and send it to the payer.", out:[["Submitted","E4.5","AP"]] },
    "E4.4":{ t:"Provider liability: write-off request", who:"hitl", pickFirst:true, d:"No proof is on file. Choose what happens next: send proof to the payer if it turns up, or request a write-off for approval.", out:[["Proof found, submit it to the payer","E4.5","AP"],["Request write-off",{ hand:"Flow J: Close-out and write-off", to:["J","J1"] }]] },
    "E4.5":{ t:"Wait for the decision", who:"wait", d:"AP, 30 days.", out:[["Upheld","E4.4"],["Overturned",{ hand:"Flow D: Paid per portal, remit pending" }]] } } },
  F:{ title:"Records request (ADR)", start:"F1", steps:{
    "F1":{ t:"Read the notice", who:"agent", d:"Neos reads the ADR letter and lists the records requested.", out:[["Parsed","F2","AD"]] },
    "F2":{ t:"Collect records for the billing period", who:"agent", d:"Neos pulls what exists in HCHB for the period.", out:[["Gaps found","F3","RB"],["Complete","F4"]] },
    "F3":{ t:"Branch or clinician closes the gaps", who:"branch", d:"A task is with the branch for the missing items.", out:[["Gaps closed","F2"],["Cannot close before the due date",{ end:"esc" }]] },
    "F4":{ t:"Check completeness and draft the cover letter", who:"agent", d:"Neos checks the packet and drafts the cover letter.", out:[["Draft ready","F5"]] },
    "F5":{ t:"Clinical and billing approval", who:"hitl", d:"A clinical and billing reviewer signs off on the packet.", out:[["Changes requested","F4"],["Approved","F6"]] },
    "F6":{ t:"Submit the response", who:"col", d:"Send the packet to the MAC.", out:[["Submitted","F7","AD"]] },
    "F7":{ t:"Wait for the MAC decision", who:"wait", d:"AD, proposed.", out:[["Approved, payment issued",{ hand:"Flow D: Paid per portal, remit pending" }],["Denied",{ hand:"Flow E2: Medical necessity denial and appeal" }]] } } },
  J:{ title:"Close-out and write-off", start:"J1", steps:{
    "J1":{ t:"Prepare the write-off request", who:"col", d:"Document the reason and balance for the write-off.", out:[["Above threshold","J2"],["Within client threshold","J3"]] },
    "J2":{ t:"Approve the write-off", who:"hitl", d:"A person with authority approves write-offs above the client threshold.", out:[["Approved","J3"],["Denied, keep working",{ end:"ret" }]] },
    "J3":{ t:"Post the adjustment in HCHB", who:"rpa", d:"The adjustment is posted in HCHB and the balance is cleared.", out:[["Posted",{ end:"wo" }]] } } },
};
const PB_DOCS = ["Plan of care","Signed orders","Visit notes","OASIS","Physician certification"];
const PB_FIELDS = {
  "E3.1":[{ id:"orig", type:"text", label:"Original claim number", ph:"CLM-" },{ id:"ost", type:"select", label:"Original claim status", opts:["Paid","Unpaid","Denied","Not found"], req:true }],
  "E3.2":[{ id:"ref", type:"text", label:"Payment reference" }],
  "E3.3":[{ id:"kind", type:"select", label:"Correction type", opts:["Corrected claim","Resend corrected claim","Reconsideration request"], req:true },
    { id:"ehr", type:"ehr", label:"Claim in EHR", when:v => v.kind==="Resend corrected claim" },
    { id:"cur", type:"text", label:"Corrected claim number (current)", ph:"CLM-", req:true, when:v => v.kind==="Resend corrected claim" },
    { id:"prev", type:"text", label:"Other corrected claim number (previous)", ph:"CLM-", when:v => v.kind==="Resend corrected claim" },
    { id:"chg", type:"area", label:"What changed", ph:"Describe the correction" }],
  "E4.1":[{ id:"hint", type:"hint", fn:c => "Acceptable proof is usually the clearinghouse acceptance report, the payer's 277CA or 999 acknowledgment, or a payer portal screenshot showing the original receipt date." },
    { id:"ptype", type:"check", label:"Proof found", opts:["277CA acknowledgment","999 / clearinghouse report","Payer portal screenshot","Certified mail receipt"] },
    { id:"ref", type:"text", label:"Proof reference (277CA or batch ID)" },{ id:"file", type:"upload", label:"Proof of timely submission" }],
  "E4.2":[{ id:"hint", type:"hint", fn:c => /Medicare/.test(c.payorType||"") && !/Advantage/.test(c.payorType||"") ? "For Medicare, a timely filing denial is usually disputed as a reopening (for a clerical error) or a redetermination appeal. Both go to the MAC." : "Commercial and Medicare Advantage plans usually take timely filing disputes as a provider appeal. Check the payer's appeal window on the denial letter." },
    { id:"veh", type:"select", label:"Vehicle", opts:["Appeal","Reopening","Reconsideration"], req:true }],
  "E4.3":[{ id:"hint", type:"hint", fn:c => /Medicare/.test(c.payorType||"") && !/Advantage/.test(c.payorType||"") ? "Medicare: send the request and proof through the MAC provider portal, or by fax or mail. Include the denial, the claim and the proof of the original filing date." : "Most plans take this through the payer's provider portal appeal upload, or by fax or certified mail to the appeals address. Include the denial letter, the claim and the proof." },
    { id:"file", type:"upload", label:"Proof of timely submission", req:true },
    { id:"via", type:"select", label:"Send to payer via", opts:["Payer portal upload","Fax","Certified mail","Clearinghouse resubmission"], req:true },
    { id:"dt", type:"date", label:"Date sent" },
    { id:"pc", type:"text", label:"Portal confirmation number", when:v => v.via==="Payer portal upload" },
    { id:"fx", type:"text", label:"Fax number and confirmation", when:v => v.via==="Fax" },
    { id:"tk", type:"text", label:"Mailing tracking number", when:v => v.via==="Certified mail" },
    { id:"ch", type:"text", label:"Clearinghouse batch ID", when:v => v.via==="Clearinghouse resubmission" }],
  "E4.4":[{ id:"hint", type:"hint", pick:0, fn:c => /Medicare/.test(c.payorType||"") && !/Advantage/.test(c.payorType||"") ? "Medicare: send the request and proof through the MAC provider portal, or by fax or mail. Include the denial, the claim and the proof of the original filing date." : "Most plans take this through the payer's provider portal appeal upload, or by fax or certified mail to the appeals address. Include the denial letter, the claim and the proof." },
    { id:"file", type:"upload", pick:0, label:"Proof of timely submission", req:true },
    { id:"via", type:"select", pick:0, label:"Send to payer via", opts:["Payer portal upload","Fax","Certified mail","Clearinghouse resubmission"], req:true },
    { id:"dt", type:"date", pick:0, label:"Date sent" },
    { id:"pc", type:"text", pick:0, label:"Portal confirmation number", when:v => v.via==="Payer portal upload" },
    { id:"fx", type:"text", pick:0, label:"Fax number and confirmation", when:v => v.via==="Fax" },
    { id:"tk", type:"text", pick:0, label:"Mailing tracking number", when:v => v.via==="Certified mail" },
    { id:"ch", type:"text", pick:0, label:"Clearinghouse batch ID", when:v => v.via==="Clearinghouse resubmission" },
    { id:"why", type:"select", pick:1, label:"Write-off reason", opts:["Timely filing exceeded","No proof of submission","Provider liability"], req:true },
    { id:"apr", type:"select", pick:1, label:"Approver", opts:null },
    { id:"jus", type:"area", pick:1, label:"Justification" }],
  "F1":[{ id:"req", type:"check", label:"Records requested", opts:PB_DOCS }],
  "F2":[{ id:"got", type:"check", label:"Records collected", opts:PB_DOCS }],
  "F3":[{ id:"who", type:"text", label:"Branch contact" },{ id:"due", type:"date", label:"Needed by" }],
  "F4":[{ id:"cov", type:"area", label:"Cover letter notes", ph:"Summary of what the packet shows" }],
  "F5":[{ id:"apr", type:"select", label:"Reviewer", opts:null, req:true },{ id:"chk", type:"check", label:"Reviews complete", opts:["Clinical","Billing"] }],
  "F6":[{ id:"dt", type:"date", label:"Date submitted" },{ id:"trk", type:"text", label:"Tracking number" }],
  "J1":[{ id:"why", type:"select", label:"Write-off reason", opts:["Timely filing exceeded","Small balance","Non-covered service","Payer will not pay","Patient hardship"], req:true },{ id:"amt", type:"text", label:"Amount to write off" },{ id:"note", type:"area", label:"Note" }],
  "J2":[{ id:"apr", type:"select", label:"Approver", opts:null, req:true },{ id:"note", type:"area", label:"Approval note" }],
  "J3":[{ id:"ref", type:"text", label:"HCHB adjustment reference" }],
};
const scenOf = (c) => true ? null : c.reasonSrc==="tf" ? "E4" : c.ageD>150 ? "J" : null;
const scenStart = (c, k) => k==="E4" && c.code==="ES" ? "E4.4" : k==="F" && c.dlDays!=null && c.dlDays<=7 ? "F2" : k==="J" ? "J1" : PLAYBOOKS[k].start;
function CollScroll({ children }) {
  const ref = React.useRef(null), [mh, setMh] = useS(null);
  React.useLayoutEffect(() => { const calc = () => { const el = ref.current; if (el) setMh(Math.max(240, Math.floor(window.innerHeight - el.getBoundingClientRect().top - 10))); }; calc(); window.addEventListener("resize", calc); const t = setTimeout(calc, 300); return () => { window.removeEventListener("resize", calc); clearTimeout(t); }; }, []);
  return <div ref={ref} className="coll-scroll" style={{overflow:"auto",maxHeight:mh?mh+"px":undefined,paddingBottom:10,boxSizing:"border-box"}}>{children}</div>;
}
function Chk({ on, part, onClick, label }) { return <span role="checkbox" aria-checked={part?"mixed":!!on} aria-label={label} onClick={(e)=>{ e.stopPropagation(); onClick(); }} style={{width:16,height:16,borderRadius:3,border:"1px solid "+(on||part?"#1677FF":"#c5ccd6"),background:on||part?"#1677FF":"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>{on && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5.2 4.2 7.4 8 2.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}{!on && part && <span style={{width:8,height:2,background:"#fff",borderRadius:1}}></span>}</span>; }
function MiniCal({ value, onPick }) {
  const F = "Roboto, sans-serif", [m, setM] = useS(() => value ? new Date(+value.slice(0,4), +value.slice(5,7)-1, 1) : new Date(2025,4,1));
  const y = m.getFullYear(), mo = m.getMonth(), first = new Date(y,mo,1).getDay(), dim = new Date(y,mo+1,0).getDate(), cells = [];
  for (let i=0;i<first;i++) cells.push(null); for (let d=1; d<=dim; d++) cells.push(d);
  const iso2 = (d) => y+"-"+String(mo+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
  const nb = { width:26, height:26, border:"none", borderRadius:4, background:"transparent", cursor:"pointer", color:"#3A424A", fontSize:16, lineHeight:1 };
  return (<div style={{padding:"12px 12px 8px",fontFamily:F}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}><button type="button" style={nb} onClick={()=>setM(new Date(y,mo-1,1))}>‹</button><span style={{font:"600 13px/18px "+F,color:"#0f172a"}}>{["January","February","March","April","May","June","July","August","September","October","November","December"][mo]} {y}</span><button type="button" style={nb} onClick={()=>setM(new Date(y,mo+1,1))}>›</button></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,textAlign:"center"}}>
      {["S","M","T","W","T","F","S"].map((d,i) => <div key={i} style={{font:"500 11px/24px "+F,color:"#8A94A6"}}>{d}</div>)}
      {cells.map((d,i) => d==null ? <div key={i}></div> : <button key={i} type="button" onClick={()=>onPick(iso2(d))} style={{height:30,border:"none",borderRadius:4,cursor:"pointer",background:value===iso2(d)?"#1677FF":"transparent",color:value===iso2(d)?"#fff":"#0f172a",font:"400 12px/16px "+F}}>{d}</button>)}
    </div></div>);
}
const ehrDocsOf = (c) => { const h = pHash(c.id); if (h%3===0) return []; return ["Plan of care","Signed orders","Visit notes"].slice(0, 2+h%2); };
const SOLS = [
  { k:"ehr", title:"Attach EHR documents and resubmit", desc:"Payer asked for clinical records. They were found in the EHR and can be attached automatically.", ehr:true, label:"Resubmitted with EHR documents" },
  { k:"upload", title:"Upload missing documents, then resubmit", desc:"Payer needs supporting records that are not in the EHR. Upload them in the claim, then resubmit.", label:"Documents requested" },
  { k:"fix", title:"Correct claim data and resubmit", desc:"Rejected at the clearinghouse. Billing configuration from the first pass is reused.", label:"Corrected and resubmitted" },
  { k:"appeal", title:"File underpayment appeal", desc:"Payer paid less than the contracted rate. Neos prepares the appeal with the remit detail.", label:"Underpayment appeal filed" },
  { k:"payer", title:"Follow up with payer", desc:"Claim is pending with no new response. Check the portal or call the payer.", label:"Payer follow-up logged" },
  { k:"close", title:"Close out", desc:"Paid or complete. Nothing more to work.", label:"Closed" },
];
const solOf = (c) => { const k = c.category==="Denied" || c.category==="ADR" ? (ehrDocsOf(c).length ? "ehr" : "upload") : c.category==="Rejected" ? "fix" : c.category==="Underpaid" ? "appeal" : c.category==="Pending Payment" ? "payer" : "close"; return SOLS.find(s => s.k===k); };
const BA_ALL = ["Denied","ADR","Underpaid","Pending Payment","Rejected"];
const BULK_ACTS = [
  { k:"resubmit", title:"Resubmit with documents", desc:"Attach the records the payer asked for and resubmit.", applies:["Denied","ADR"], label:"Resubmitted with documents",
    q:[{ id:"src", label:"How should the documents be provided?", type:"choice", opts:[["ehr","Fetch from EHR and resubmit","Neos pulls plan of care, signed orders and visit notes from the EHR."],["upload","Upload documents and resubmit","Attach files you already have."]] },
       { id:"files", label:"Upload documents", type:"upload", when:a=>a.src==="upload" }] },
  { k:"correct", title:"Correct and resubmit", desc:"Fix claim data, then send a corrected claim.", applies:["Rejected","Denied"], label:"Corrected and resubmitted",
    q:[{ id:"field", label:"What needs to be corrected?", type:"chips", opts:["Billing codes","Patient demographics","Member ID","Dates of service","Provider / NPI"] },
       { id:"note", label:"Correction note", type:"text", optional:true }] },
  { k:"appeal", title:"File appeal", desc:"Dispute the denial or underpayment with the payer.", applies:["Denied","Underpaid"], label:"Appeal filed",
    q:[{ id:"level", label:"Appeal level", type:"choice", opts:[["l1","Redetermination (level 1)",""],["l2","Reconsideration (level 2)",""]] },
       { id:"letter", label:"Appeal letter", type:"choice", opts:[["gen","Generate with Neos","Drafted from the remit and claim detail."],["upload","Upload my own letter",""]] },
       { id:"files", label:"Upload appeal letter", type:"upload", when:a=>a.letter==="upload" }] },
  { k:"payer", title:"Follow up with payer", desc:"Check status and log the payer's response.", applies:BA_ALL, label:"Payer follow-up logged",
    q:[{ id:"how", label:"Follow-up method", type:"choice", opts:[["portal","Check payer portal",""],["call","Call the payer",""],["276","Send 276 status inquiry","Automated electronic status check."]] },
       { id:"date", label:"Next follow-up date", type:"date" }] },
  { k:"branch", title:"Route to branch", desc:"Ask the branch for missing documentation.", applies:["Denied","ADR","Rejected"], label:"Routed to branch",
    q:[{ id:"need", label:"What does the branch need to provide?", type:"chips", opts:["Signed orders","Plan of care","Face-to-face","Visit notes","OASIS"] },
       { id:"date", label:"Due date", type:"date" }] },
  { k:"writeoff", title:"Write off", desc:"Remove the balance with an approved reason.", applies:BA_ALL, label:"Written off",
    q:[{ id:"reason", label:"Write-off reason", type:"select", opts:["Timely filing exceeded","Small balance","Non-covered service","Payer will not pay","Patient hardship"] },
       { id:"approver", label:"Approver", type:"select", opts:null },
       { id:"files", label:"Supporting document", type:"upload", optional:true }] },
  { k:"close", title:"Close out", desc:"Paid or complete — nothing more to work.", applies:["Paid","Completed"], label:"Closed",
    q:[{ id:"outcome", label:"Outcome", type:"select", opts:["Patient Paid","Appeal Won","Payer Recoupment"] }] },
];
const FTYPES = [["line","Short text"],["text","Long text"],["select","Dropdown"],["choice","Single choice"],["chips","Multiple choice"],["date","Date"],["number","Number"],["upload","File upload"]];
const kindOfCode = (c) => ({ AP:"appeal", CC:"correct", RB:"branch", P4:"payer", C15:"payer", OK:"close", ES:"escalate", WO:"writeoff" })[c.code] || (/branch/i.test(c.does||"") ? "branch" : /recheck/i.test(c.does||"") ? "payer" : /ehr|resubmit/i.test(c.does||"") ? "resubmit" : /write off/i.test(c.does||"") ? "writeoff" : /clos/i.test(c.does||"") ? "close" : /team lead/i.test(c.does||"") ? "escalate" : "follow");
const defForm = (c) => { const k = kindOfCode(c), src = (kk) => (BULK_ACTS.find(a => a.k===kk) || {}).q || [];
  const base = k==="escalate" ? [{ id:"note", label:"Why is this being escalated?", type:"text" }] : k==="follow" ? [{ id:"note", label:"Note for the claim history", type:"text", optional:true }] : src(k);
  return base.filter(q => !q.when).map(q => { const o = q.opts ? (q.type==="choice" ? q.opts.map(x => x[1]) : q.opts) : (q.type==="select" ? SEED.USERS.filter(u => u.role==="lead").map(u => u.name) : []); return { id:q.id, label:q.label, type:q.type, required:!q.optional, optsText:o.join(", ") }; }); };
const formOf = (c) => JSON.parse(JSON.stringify(c.form || defForm(c)));
const formToQ = (fs) => (fs||[]).filter(q => q.label && q.label.trim()).map((q,i) => { const o = String(q.optsText||"").split(",").map(s => s.trim()).filter(Boolean); return { id:q.id||("q"+i), label:q.label.trim(), type:q.type, optional:!q.required, opts:q.type==="choice" ? o.map(x => [x,x,""]) : (q.type==="chips"||q.type==="select") ? o : undefined }; });
const mk = (id, label, type, required, optsText) => ({ id, label, type, required:!!required, optsText:optsText||"" });
const REASON_FORMS = {};
const REASON_NEXTS = { dup:["D5","OK","CC","WO"], rec:["RB","AP","D5","WO"] };
const CAT_NEXTS = { Denied:["AP","CC","RB","WO"], Rejected:["CC","RB","WO"], ADR:["RB","AP","WO"], Underpaid:["AP","P4","WO"], "Pending Payment":["P4","C15","RB"] };
const nextsFor = (c) => { let m = null; try { m = JSON.parse(localStorage.getItem("__collCMap4")); } catch(e) {} if (!Array.isArray(m)) m = CMAP_SEED; const pc = String(c.payerCode||""), out = []; const byReason = m.filter(x => x.reason && (x.reason===c.reasonKey || String(x.reason).trim().toLowerCase()===String(c.reasonLabel||"").trim().toLowerCase() || ((SEED.REASONS[x.reason]||{}).label||"")===c.reasonLabel)); let hit = byReason.length ? byReason : m.filter(x => x.raw===pc || pc===x.src+": "+x.raw); if (!hit.length) hit = m.filter(x => x.status===c.category && (x.nexts||[]).length).slice(0,1); hit.forEach(x => (x.nexts || (x.next ? [x.next] : [])).forEach(k => { if (!out.includes(k)) out.push(k); })); return out; };
const ctxForm = (c, code) => { const o = SEED.CODES.find(x => x.code===code); return REASON_FORMS[(c.reasonSrc||"")+":"+code] || (o ? formOf(o) : []); };
const qFilled = (q, v) => q.optional || ((q.type==="upload"||q.type==="chips") ? (v||[]).length>0 : !!v);
function QField({ q, v, set }) {
  const inp = { height:34,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,color:"#0f172a",background:"#fff",boxSizing:"border-box" };
  if (q.type==="choice") return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:8}}>{q.opts.map(([o,l,d]) => { const on = v===o; return (
    <div key={o} role="radio" aria-checked={on} onClick={()=>set(o)} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"10px 12px",border:"1px solid "+(on?"#1677FF":"#dfe4ea"),background:on?"#F0F7FF":"#fff",borderRadius:8,cursor:"pointer"}}>
      <span style={{width:16,height:16,borderRadius:"50%",border:"1px solid "+(on?"#1677FF":"#c5ccd6"),display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>{on && <span style={{width:8,height:8,borderRadius:"50%",background:"#1677FF"}}></span>}</span>
      <span style={{minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{l}</span>{d && <span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{d}</span>}</span>
    </div>); })}</div>;
  if (q.type==="chips") { const cur = v||[]; return <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{q.opts.map(o => { const on = cur.includes(o); return <button key={o} type="button" onClick={()=>set(on ? cur.filter(x=>x!==o) : [...cur,o])} style={{height:30,padding:"0 12px",borderRadius:999,border:"1px solid "+(on?"#1677FF":"#d9d9d9"),background:on?"#F0F7FF":"#fff",color:on?"#1677FF":"#1f2937",cursor:"pointer",font:"500 12px/16px "+F}}>{o}</button>; })}</div>; }
  if (q.type==="select") return <select value={v||""} onChange={e=>set(e.target.value)} style={{...inp,minWidth:260,color:v?"#0f172a":"#94a3b8"}}><option value="">Select…</option>{(q.opts||[]).map(x => <option key={x} value={x} style={{color:"#0f172a"}}>{x}</option>)}</select>;
  if (q.type==="date") return <input type="date" value={v||""} onChange={e=>set(e.target.value)} style={inp} />;
  if (q.type==="line" || q.type==="number") return <input type={q.type==="number" ? "number" : "text"} value={v||""} onChange={e=>set(e.target.value)} style={{...inp,width:"100%",maxWidth:420}} />;
  if (q.type==="text") return <textarea value={v||""} onChange={e=>set(e.target.value)} rows={3} style={{width:"100%",boxSizing:"border-box",border:"1px solid #d9d9d9",borderRadius:4,padding:"8px 10px",font:"400 13px/18px "+F,color:"#0f172a",resize:"vertical"}} />;
  if (q.type==="upload") return <BulkUpload F={F} files={v} onFiles={set} />;
  return null;
}
const bulkActs = () => {
  const APPLY = { appeal:["Denied","Underpaid"], correct:["Rejected","Denied"], branch:["Denied","ADR","Rejected"], payer:BA_ALL, close:["Paid","Completed"], escalate:BA_ALL, follow:BA_ALL, writeoff:BA_ALL, resubmit:["Denied","ADR"] };
  return SEED.CODES.map(c => { const k = kindOfCode(c); return { k:c.code, code:c.code, title:c.label, desc:(c.does||"") + (c.days ? " · follow-up in "+c.days+(c.days===1?" day":" days") : ""), applies:APPLY[k], label:c.label, q:formToQ(formOf(c)) }; });
};
function BulkUpload({ files, onFiles, F }) {
  const ref = React.useRef(null), [over, setOver] = useS(false);
  const add = (list) => onFiles([...(files||[]), ...Array.from(list||[]).map(f => ({ name:f.name, size:f.size }))]);
  const kb = (n) => n>1048576 ? (n/1048576).toFixed(1)+" MB" : Math.max(1,Math.round(n/1024))+" KB";
  return (<div>
    <div onClick={()=>ref.current && ref.current.click()} onDragOver={e=>{ e.preventDefault(); setOver(true); }} onDragLeave={()=>setOver(false)} onDrop={e=>{ e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
      style={{border:"1px dashed "+(over?"#1677FF":"#B8C4D4"),borderRadius:8,background:over?"#F0F7FF":"#FAFBFC",padding:"20px 16px",textAlign:"center",cursor:"pointer"}}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1677FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{display:"block",margin:"0 auto 6px"}}><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>
      <div style={{font:"500 13px/18px "+F,color:"#0f172a"}}>Drag files here or <span style={{color:"#1677FF"}}>browse</span></div>
      <div style={{font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>PDF, JPG or PNG · attached to every selected claim</div>
      <input ref={ref} type="file" multiple style={{display:"none"}} onChange={e=>{ add(e.target.files); e.target.value=""; }} />
    </div>
    {(files||[]).length>0 && <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>{files.map((f,n) => (
      <div key={n} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 10px",border:"1px solid #e5e7eb",borderRadius:6,font:"400 12px/16px "+F,color:"#1f2937"}}>
        <span style={{width:22,height:22,borderRadius:4,background:"#EAF2FF",color:"#1677FF",display:"inline-flex",alignItems:"center",justifyContent:"center",font:"600 9px/1 "+F,flexShrink:0}}>{(f.name.split(".").pop()||"").slice(0,3).toUpperCase()}</span>
        <span style={{flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f.name}</span><span style={{color:"#6A717D"}}>{kb(f.size)}</span>
        <button type="button" title="Remove file" onClick={()=>onFiles(files.filter((_,x)=>x!==n))} style={{border:"none",background:"transparent",cursor:"pointer",color:"#6A717D",fontSize:16,padding:0,lineHeight:"16px"}}>×</button>
      </div>))}</div>}
  </div>);
}
function BulkSlider({ items, onClose, onExec }) {
  const F = "Roboto, sans-serif";
  const [list, setList] = useS(items), [act, setAct] = useS(null), [ans, setAns] = useS({}), [hov, setHov] = useS(null), [showClaims, setShowClaims] = useS(false), [dd, setDd] = useS(false), [fo, setFo] = useS(true), [tp, setTp] = useS(null), [aq, setAq] = useS(""), ALL = React.useMemo(bulkActs, []), ACTS = ALL.filter(a => list.every(i => nextsFor(i.c).includes(a.code)));
  const cats = {}; list.forEach(i => { cats[i.c.category] = (cats[i.c.category]||0)+1; });
  const catKeys = Object.keys(cats);
  const A = ACTS.find(a => a.k===act);
  const enabled = (a) => list.length>0 && catKeys.every(c => a.applies.includes(c));
  const blockers = (a) => catKeys.filter(c => !a.applies.includes(c));
  const approvers = SEED.USERS.filter(u => u.role==="lead").map(u => u.name);
  const qs = A ? A.q.filter(q => !q.when || q.when(ans)) : [];
  const filled = (q) => q.optional || (q.type==="upload" ? (ans[q.id]||[]).length>0 : q.type==="chips" ? (ans[q.id]||[]).length>0 : !!ans[q.id]);
  const ready = A && enabled(A) && qs.every(filled);
  const pick = (k) => { setAct(k); setAns({}); setFo(true); };
  const set = (id, v) => setAns(m => ({ ...m, [id]:v }));
  const removeCats = (cs) => { const n = list.filter(i => !cs.includes(i.c.category)); setList(n); };
  const fmtList = (a) => a.length<=1 ? a.join("") : a.slice(0,-1).join(", ")+" and "+a[a.length-1];
  const exec = () => { const sub = A.k==="resubmit" ? (ans.src==="ehr" ? "Resubmitted with EHR documents" : "Resubmitted with uploaded documents") : A.label; onExec(list.map(i => ({ rid:i.rid, label:sub })), sub+" · "+list.length+(list.length===1?" claim":" claims")); };
  const lbl = { font:"500 13px/18px "+F, color:"#0f172a", marginBottom:8 };
  const tag = (c, n) => { const s = STAG[c] || ["#f1f5f9","#475569"]; return <span key={c} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"2px 10px",borderRadius:999,background:s[0],color:s[1],font:"500 12px/18px "+F,whiteSpace:"nowrap"}}>{n!=null && <b style={{fontWeight:600}}>{n}</b>}{c}</span>; };
  const qBody = (q) => <QField q={q} v={ans[q.id]} set={(v)=>set(q.id,v)} />;
  const qBodyOld = (q) => {
    if (q.type==="choice") return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:8}}>{q.opts.map(([v,l,d]) => { const on = ans[q.id]===v; return (
      <div key={v} role="radio" aria-checked={on} onClick={()=>set(q.id,v)} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"10px 12px",border:"1px solid "+(on?"#1677FF":"#dfe4ea"),background:on?"#F0F7FF":"#fff",borderRadius:8,cursor:"pointer"}}>
        <span style={{width:16,height:16,borderRadius:"50%",border:"1px solid "+(on?"#1677FF":"#c5ccd6"),display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>{on && <span style={{width:8,height:8,borderRadius:"50%",background:"#1677FF"}}></span>}</span>
        <span style={{minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{l}</span>{d && <span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D",marginTop:2}}>{d}</span>}</span>
      </div>); })}</div>;
    if (q.type==="chips") { const cur = ans[q.id]||[]; return <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{q.opts.map(o => { const on = cur.includes(o); return <button key={o} type="button" onClick={()=>set(q.id, on ? cur.filter(x=>x!==o) : [...cur,o])} style={{height:30,padding:"0 12px",borderRadius:999,border:"1px solid "+(on?"#1677FF":"#d9d9d9"),background:on?"#F0F7FF":"#fff",color:on?"#1677FF":"#1f2937",cursor:"pointer",font:"500 12px/16px "+F}}>{o}</button>; })}</div>; }
    if (q.type==="select") { const o = q.opts || approvers; return <select value={ans[q.id]||""} onChange={e=>set(q.id,e.target.value)} style={{height:34,minWidth:260,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,color:ans[q.id]?"#0f172a":"#94a3b8",background:"#fff"}}><option value="">Select…</option>{o.map(x => <option key={x} value={x} style={{color:"#0f172a"}}>{x}</option>)}</select>; }
    if (q.type==="line" || q.type==="number") return <input type={q.type==="number" ? "number" : "text"} value={ans[q.id]||""} onChange={e=>set(q.id,e.target.value)} style={{height:34,width:"100%",maxWidth:420,boxSizing:"border-box",border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,color:"#0f172a"}} />;
    if (q.type==="date") return <input type="date" value={ans[q.id]||""} onChange={e=>set(q.id,e.target.value)} style={{height:34,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px",font:"400 13px/18px "+F,color:"#0f172a"}} />;
    if (q.type==="text") return <textarea value={ans[q.id]||""} onChange={e=>set(q.id,e.target.value)} rows={3} placeholder="Add context for the claim history" style={{width:"100%",boxSizing:"border-box",border:"1px solid #d9d9d9",borderRadius:4,padding:"8px 10px",font:"400 13px/18px "+F,color:"#0f172a",resize:"vertical"}} />;
    if (q.type==="upload") return <BulkUpload F={F} files={ans[q.id]} onFiles={v=>set(q.id,v)} />;
    return null;
  };
  return (
    <div style={{position:"fixed",inset:0,zIndex:210,display:"flex",justifyContent:"flex-end",background:"rgba(15,23,42,0.3)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"50vw",minWidth:760,maxWidth:"100%",height:"100%",background:"#fff",boxSizing:"border-box",display:"flex",flexDirection:"column",boxShadow:"-12px 0 32px rgba(15,23,42,0.18)",fontFamily:F}}>
        <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{flexShrink:0,background:"#F5FAFF",boxShadow:"inset 0 0 0 1px #EDEDED",padding:"20px 32px 18px 36px",display:"flex",alignItems:"center",gap:28}}>
            <div style={{display:"flex",flexDirection:"column",flexShrink:0}}><span style={{font:"400 16px/20px Roboto",color:"#3A424A"}}>Perform action</span><span style={{font:"700 26px/32px Roboto",color:"#2B3A4F",whiteSpace:"nowrap"}}>{list.length} {list.length===1?"claim":"claims"} selected</span></div>
            <div style={{display:"flex",flexDirection:"column",gap:2,flexShrink:0}}><span style={{font:"400 14px/18px Roboto",color:"#0F0F59"}}>Total billed</span><span style={{font:"400 16px/20px Roboto",color:"#000"}}>{usd(list.reduce((x,i) => x+i.c.billed, 0))}</span></div>
            <div style={{display:"flex",flexDirection:"column",gap:2,flexShrink:0}}><span style={{font:"400 14px/18px Roboto",color:"#0F0F59"}}>Payers</span><span style={{font:"400 16px/20px Roboto",color:"#000"}}>{new Set(list.map(i => i.c.payor)).size}</span></div>
            <button type="button" title="Close" onClick={onClose} style={{marginLeft:"auto",width:32,height:32,border:"none",borderRadius:"50%",background:"transparent",cursor:"pointer",fontSize:26,color:"#000",lineHeight:"28px",padding:0}}>×</button>
          </div>
          <div style={{display:"flex",alignItems:"flex-end",gap:8,padding:"0 18px",minHeight:46,flexShrink:0,borderBottom:"1px solid #e1e1e1"}}>{[[false,"Action"],[true,"Claims ("+list.length+")"]].map(([k,l]) => { const on = showClaims===k; return <button key={l} type="button" onClick={()=>setShowClaims(k)} style={{border:"none",background:"transparent",cursor:"pointer",height:46,padding:"0 18px",whiteSpace:"nowrap",font:(on?"500":"400")+" 14px/20px "+F,color:on?"#1677FF":"rgba(0,0,0,0.6)",borderBottom:"2px solid "+(on?"#1677FF":"transparent"),marginBottom:-1}}>{l}</button>; })}</div>
          <div style={{padding:"14px 36px",display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",borderBottom:"1px solid #e5e7eb",flexShrink:0}}><span style={{font:"400 11px/14px "+F,color:"#6A717D",marginRight:6}}>Claim status</span>{catKeys.map(c => tag(c, cats[c]))}</div>
          <div style={{flex:1,overflowY:"auto",padding:"20px 36px 28px",display:"flex",flexDirection:"column",gap:22}}>
            {showClaims && <div style={{display:"flex",flexDirection:"column",gap:6}}>{list.map(({ c }) => (
              <div key={c.id} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",border:"1px solid #e5e7eb",borderRadius:6}}>
                <span style={{font:"600 13px/18px "+F,color:"#1677FF",width:96,flexShrink:0}}>{c.claimNumber}</span>
                <span style={{font:"500 13px/18px "+F,color:"#0f172a",width:150,flexShrink:0,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.patientName}</span>
                <span style={{flex:1,minWidth:0,font:"400 12px/16px "+F,color:"#3A424A",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.payor}</span>
                {tag(c.category)}<span style={{font:"500 13px/18px "+F,color:"#0f172a",width:76,textAlign:"right"}}>{usd(c.billed)}</span>
                <button type="button" title="Remove from selection" onClick={()=>setList(l => l.filter(x => x.c.id!==c.id))} style={{border:"none",background:"transparent",cursor:"pointer",color:"#6A717D",fontSize:16,padding:0}}>×</button>
              </div>))}</div>}
            <div style={{position:"relative",display:showClaims?"none":"block"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{flex:1,minWidth:0}}><div style={{font:"600 14px/20px "+F,color:"#0f172a"}}>Choose an action</div><div style={{font:"400 12px/18px "+F,color:"#6A717D",marginTop:2}}>Next steps from your configuration. Only actions that work for every selected claim are available.</div></div>
                <button type="button" onClick={()=>{ setDd(v=>!v); setAq(""); }} style={{border:"none",background:"transparent",padding:"0 4px",height:30,cursor:"pointer",font:"500 13px/18px "+F,color:"#1677FF",whiteSpace:"nowrap",flexShrink:0}}>{A ? "Change action" : "+ Choose an action"}</button>
              </div>
              {dd && <><div onClick={()=>setDd(false)} style={{position:"fixed",inset:0,zIndex:4}}></div>
                <div data-ddpanel="1" style={{position:"absolute",top:36,right:0,width:420,maxWidth:"100%",zIndex:5,background:"#fff",border:"1px solid #d9d9d9",borderRadius:8,boxShadow:"0 8px 24px rgba(15,23,42,.16)",overflow:"hidden"}}>
                  <div style={{padding:10,borderBottom:"1px solid #eef0f3"}}><div style={{display:"flex",alignItems:"center",gap:8,height:34,border:"1px solid #d9d9d9",borderRadius:4,padding:"0 10px"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8A94A6" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input autoFocus value={aq} onChange={e=>setAq(e.target.value)} placeholder="Search actions" style={{flex:1,border:"none",outline:"none",font:"400 13px/18px "+F,color:"#0f172a",background:"transparent"}} /></div></div>
                  <div style={{maxHeight:360,overflowY:"auto"}}>
                    {!ACTS.length && <div style={{padding:"20px 14px",textAlign:"center",font:"400 13px/18px "+F,color:"#94a3b8"}}>No next step is common to all the selected claims. Remove a claim to see more.</div>}
                    {ACTS.filter(a => !aq.trim() || (a.code+" "+a.title+" "+a.desc).toLowerCase().includes(aq.trim().toLowerCase())).map(a => { const en = enabled(a), on = act===a.k, bl = blockers(a), nBl = list.filter(i => bl.includes(i.c.category)).length; return (
                      <div key={a.k} onMouseEnter={e=>{ setHov(a.k); if (!en) { const r = e.currentTarget.getBoundingClientRect(), pn = e.currentTarget.closest("[data-ddpanel]"), pr = pn ? pn.getBoundingClientRect() : r, left = window.innerWidth - pr.right < 400; setTp({ left, x:left ? window.innerWidth - pr.left : pr.right, y:Math.max(8, Math.min(window.innerHeight - 200, r.top + r.height/2 - 26)), ay:Math.max(14, r.top + r.height/2 - Math.max(8, Math.min(window.innerHeight - 200, r.top + r.height/2 - 26)) - 6) }); } }} onMouseLeave={()=>setHov(null)} style={{borderBottom:"1px solid #f1f3f6",background:on?"#F0F7FF":hov===a.k&&en?"#F5FAFF":"#fff"}}>
                        <div role="option" aria-disabled={!en} aria-selected={on} onClick={()=>{ if (en) { pick(a.k); setDd(false); } }} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 14px",cursor:en?"pointer":"not-allowed"}}>
                          <b style={{padding:"0 8px",background:en?"#EEF1F5":"#F4F5F7",borderRadius:3,font:"500 12px/20px "+F,color:en?"#1f2937":"#AEB5BF",flexShrink:0}}>{a.code}</b>
                          <span style={{minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:en?"#0f172a":"#9AA3AF"}}>{a.title}</span><span style={{display:"block",font:"400 12px/16px "+F,color:en?"#6A717D":"#AEB5BF",marginTop:2}}>{a.desc}</span></span>
                          {on && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1677FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{marginLeft:"auto",flexShrink:0,marginTop:3}}><path d="M5 12l5 5 9-10"/></svg>}
                        </div>
                        {!en && hov===a.k && tp && list.length>0 && <div style={{position:"fixed",top:tp.y,...(tp.left ? { right:tp.x } : { left:tp.x }),width:392,maxWidth:"calc(100vw - 40px)",zIndex:30,...(tp.left ? { paddingRight:12 } : { paddingLeft:12 })}}><div style={{position:"relative",background:"#1f2937",color:"#fff",borderRadius:8,padding:"10px 12px",font:"400 12px/17px "+F,boxShadow:"0 8px 24px rgba(15,23,42,.3)"}}>
                          <span style={{position:"absolute",top:tp.ay,...(tp.left ? { right:-5 } : { left:-5 }),width:10,height:10,background:"#1f2937",transform:"rotate(45deg)"}}></span>
                          This action can't run on all of these claims together. It only applies to {fmtList(a.applies.length===BA_ALL.length?["open claims"]:a.applies)}.
                          <div style={{marginTop:4,color:"#CBD5E1"}}>To use it, remove the {nBl} {fmtList(bl)} {nBl===1?"claim":"claims"} from your selection.</div>
                          <button type="button" onClick={()=>{ removeCats(bl); setHov(null); }} style={{marginTop:8,height:26,padding:"0 10px",border:"1px solid #64748b",borderRadius:4,background:"transparent",color:"#fff",cursor:"pointer",font:"500 12px/16px "+F}}>Remove {nBl} {nBl===1?"claim":"claims"}</button>
                        </div></div>}
                      </div>); })}
                    {ACTS.length>0 && !ACTS.some(a => !aq.trim() || (a.code+" "+a.title+" "+a.desc).toLowerCase().includes(aq.trim().toLowerCase())) && <div style={{padding:"20px 14px",textAlign:"center",font:"400 13px/18px "+F,color:"#94a3b8"}}>No actions match "{aq}".</div>}
                  </div>
                </div></>}
            </div>
            {A && enabled(A) && <div style={{border:"1px solid #e5e7eb",borderRadius:8,overflow:"hidden",display:showClaims?"none":"block"}}>
              <button type="button" aria-expanded={fo} onClick={()=>setFo(v=>!v)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"12px 16px",border:"none",background:fo?"#F5FAFF":"#fff",cursor:"pointer",textAlign:"left",fontFamily:F}}>
                <svg width="12" height="12" viewBox="0 0 12 12" style={{flexShrink:0,color:"#6A717D",transform:fo?"rotate(90deg)":"none",transition:"transform .15s"}}><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
                <b style={{padding:"0 8px",background:"#EEF1F5",borderRadius:3,font:"500 12px/20px "+F,color:"#1f2937"}}>{A.code}</b>
                <span style={{flex:1,minWidth:0}}><span style={{display:"block",font:"500 13px/18px "+F,color:"#0f172a"}}>{A.title}</span><span style={{display:"block",font:"400 12px/16px "+F,color:"#6A717D"}}>{qs.length} {qs.length===1?"question":"questions"} · applies to all {list.length} selected claims</span></span>
              </button>
              {fo && <div style={{padding:"16px 18px 18px 38px",display:"flex",flexDirection:"column",gap:18,borderTop:"1px solid #eef0f3"}}>
                {qs.map(q => <div key={q.id}><div style={lbl}>{q.label}{q.optional ? <span style={{font:"400 12px/16px "+F,color:"#6A717D"}}> · optional</span> : <span style={{color:"#CF1322"}}> *</span>}</div>{qBody(q)}</div>)}
                {!qs.length && <div style={{font:"400 12px/18px "+F,color:"#6A717D"}}>No questions for this step. Just perform the action.</div>}
              </div>}
            </div>}
          </div>
          <div style={{borderTop:"1px solid #e5e7eb",padding:"12px 36px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
            <span style={{flex:1,font:"400 12px/16px "+F,color:"#6A717D"}}>{!A ? "Pick an action to continue." : !ready ? "Answer the questions above to continue." : "Each claim's history will log this action."}</span>
            <button type="button" onClick={onClose} style={{height:32,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 18px",cursor:"pointer",font:"500 13px/18px "+F,color:"#1f2937"}}>Cancel</button>
            <button type="button" disabled={!ready} onClick={exec} style={{height:32,border:"none",borderRadius:4,background:ready?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 20px",cursor:ready?"pointer":"not-allowed",font:"500 13px/18px "+F}}>Perform action on {list.length} {list.length===1?"claim":"claims"}</button>
          </div>
        </div>
      </div>
    </div>);
}
function CollOverview({ rows, onOwner }) {
  const [openG, setOpenG] = useS({});
  const k = (v) => v>=1e6 ? "$"+(v/1e6).toFixed(2)+"M" : v>=1e4 ? "$"+Math.round(v/1e3)+"K" : usd(v);
  const p2 = (n) => String(n).padStart(2,"0");
  const st = (a) => { const op = a.filter(isOpen), sum = (l,f) => l.reduce((x,r)=>x+f(r),0); return { total:a.length, open:op.length, due:op.filter(r=>r.fuOff===0).length, over:op.filter(r=>r.fuOff<0).length, esc:op.filter(r=>r.status==="Escalated").length, bal:sum(op,r=>r.balance), dueAmt:sum(op.filter(r=>r.fuOff===0),r=>r.balance), overAmt:sum(op.filter(r=>r.fuOff<0),r=>r.balance), billed:sum(a,r=>r.billed), rec:sum(a,r=>r.paid||0) }; };
  const all = st(rows), op = rows.filter(isOpen), un = op.filter(r => !r.owner || r.owner==="Unassigned").length, rate = all.billed ? Math.round(all.rec/all.billed*100) : 0, avg = op.length ? Math.round(op.reduce((x,r)=>x+r.daysOpen,0)/op.length) : 0;
  const names = [...SEED.USERS.filter(u => u.role!=="branch").map(u => u.name), "Unassigned"];
  const data = names.map(n => { const a = rows.filter(r => (r.owner||"Unassigned")===n), ids = Array.from(new Set(a.map(r => { const ru = ruleOf(r); return ru ? ru.id : "none"; }))); return { n, s:st(a), lead:(SEED.USERS.find(u => u.name===n)||{}).role==="lead", byRule:ids.map(id => { const ru = SEED.RULES.find(x => x.id===id), b = a.filter(r => { const q = ruleOf(r); return (q ? q.id : "none")===id; }); return { id, name:ru ? ruleName(ru) : "Manually assigned / no rule", s:st(b) }; }) }; }).filter(d => d.s.total>0 || d.n!=="Unassigned");
  const maxOpen = Math.max(1, ...data.flatMap(d => d.byRule.map(p => p.s.open)));
  const I = (d, col) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={col} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
  const kpi = (icon, col, bg, label, v, sub) => <div style={{flex:"1 1 190px",minWidth:0,display:"flex",alignItems:"center",gap:14,border:"1px solid #e2e8f0",borderRadius:8,padding:"16px 18px",background:"#fff",boxShadow:"0 1px 2px rgba(15,23,42,0.04)"}}><span style={{width:44,height:44,borderRadius:10,background:bg,display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{I(icon,col)}</span><div style={{minWidth:0}}><div style={{font:"400 12px/16px Roboto",color:"#6A717D"}}>{label}</div><div style={{font:"500 24px/30px Roboto",color:"#1C2D42"}}>{v}</div><div style={{font:"400 11px/16px Roboto",color:"#8A94A6",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sub}</div></div></div>;
  const panel = (title, sub, body, style) => <div style={{flex:1,minHeight:0,boxSizing:"border-box",display:"flex",flexDirection:"column",border:"1px solid #e2e8f0",borderRadius:8,background:"#fff",padding:"16px 18px",boxShadow:"0 1px 2px rgba(15,23,42,0.04)",...style}}><div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:12}}><span style={{font:"600 14px/20px Roboto",color:"#1C2D42"}}>{title}</span>{sub && <span style={{font:"400 11px/16px Roboto",color:"#8A94A6"}}>{sub}</span>}</div>{body}</div>;
  const bar = (label, val, max, col, right, sub) => <div style={{marginBottom:10}}><div style={{display:"flex",justifyContent:"space-between",gap:8,font:"400 12px/16px Roboto",color:"#3A424A",marginBottom:4}}><span style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{label}{sub && <span style={{color:"#8A94A6"}}> · {sub}</span>}</span><b style={{fontWeight:500,color:"#1C2D42",whiteSpace:"nowrap"}}>{right}</b></div><div style={{height:6,borderRadius:3,background:"#EEF1F5"}}><div style={{height:6,borderRadius:3,width:Math.max(2, max ? val/max*100 : 0)+"%",background:col}}></div></div></div>;
  const num = (l, v, sub, col) => <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}><div style={{display:"flex",alignItems:"center",gap:6,font:"400 12px/16px Roboto",color:"#6A717D"}}><span style={{width:8,height:8,borderRadius:2,background:col,flexShrink:0}}></span>{l}</div><div style={{font:"500 20px/26px Roboto",color:"#1C2D42"}}>{v}</div><div style={{font:"400 11px/14px Roboto",color:"#8A94A6"}}>{sub}</div></div>;
  const stat = (l, v, col) => <div style={{textAlign:"right",minWidth:54}}><div style={{font:"500 14px/18px Roboto",color:v ? col : "#c0c7d1"}}>{p2(v)}</div><div style={{font:"400 10px/12px Roboto",color:"#8A94A6"}}>{l}</div></div>;
  const byCat = QDEF.map(([key,l,col]) => { const a = op.filter(r => r.category===key); return [l, a.reduce((x,r)=>x+r.balance,0), col, a.length]; }).filter(x => x[3]>0).sort((x,y) => y[1]-x[1]);
  const aging = [["0–30 days",0,30,"#5BA67A"],["31–60 days",31,60,"#D9A441"],["61–90 days",61,90,"#E07B5A"],["90+ days",91,9999,"#CF1322"]].map(([l,lo,hi,col]) => { const a = op.filter(r => r.ageD>=lo && r.ageD<=hi); return [l, a.reduce((x,r)=>x+r.balance,0), col, a.length]; });
  const payers = Object.entries(op.reduce((m,r) => { m[r.payor] = (m[r.payor]||0)+r.balance; return m; }, {})).sort((x,y) => y[1]-x[1]).slice(0,5);
  const attn = op.filter(r => r.fuOff<0 || r.status==="Escalated").sort((x,y) => y.balance-x.balance).slice(0,4);
  return (
    <div style={{padding:"24px 32px 40px",background:"#F7F9FC",minHeight:"100%"}}>
      <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:20}}>
        {kpi(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,"#1677FF","#EAF2FF","Open tickets",p2(all.open),"of "+all.total+" total · avg "+avg+" days open")}
        {kpi(<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></>,"#D48806","#FFF6E0","Due today",p2(all.due),k(all.dueAmt)+" to work today")}
        {kpi(<><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></>,"#CF1322","#FFECEA","Overdue",p2(all.over),k(all.overAmt)+" past follow-up date")}
        {kpi(<><path d="M12 2v13M12 19v3M5 9l7-7 7 7"/></>,"#7466BD","#F0EDFB","Escalated",p2(all.esc),un+" open unassigned")}
        {kpi(<><path d="M12 2v20M17 6.5c-1-1.5-3-2-5-2-3 0-5 1.5-5 3.5s2 3 5 3.5 5 1.5 5 3.5-2 3.5-5 3.5c-2 0-4.200-.7-5.200-2.200"/></>,"#2B7A8C","#E5F3F6","Open balance",k(all.bal),k(all.billed)+" billed in worklist")}
        {kpi(<><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></>,"#389E0D","#EAF7E0","Recovered",k(all.rec),rate+"% of billed recovered")}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:20}}>
        <div style={{display:"flex",gap:20,flexWrap:"wrap",alignItems:"stretch"}}>
        <div style={{flex:"1 1 620px",minWidth:0,height:380,display:"flex",flexDirection:"column"}}>
          {panel("Assignment","Expand a person to see which rules send them claims",<div style={{margin:"0 -18px -16px",borderTop:"1px solid #eef0f3",flex:1,minHeight:0,overflowY:"auto"}}>
            {data.map(({ n, s, lead, byRule }) => { const on = !!openG[n]; return (
              <div key={n} style={{borderBottom:"1px solid #eef0f3"}}>
                <div onClick={()=>setOpenG(o => ({ ...o, [n]:!o[n] }))} style={{display:"flex",alignItems:"center",gap:12,padding:"20px 18px",cursor:"pointer",background:on?"#F5FAFF":"#fff"}}>
                  <svg width="14" height="14" viewBox="0 0 14 14" style={{flexShrink:0,transform:on?"rotate(90deg)":"none",transition:"transform .18s"}}><path d="M5 2.5L9.500 7 5 11.500" fill="none" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  <div style={{flex:1,minWidth:0}}><div style={{font:"600 14px/20px Roboto",color:n==="Unassigned"?"#CF1322":"#1C2D42"}}>{n}{lead ? " (Team Lead)" : ""}</div><div style={{font:"400 11px/16px Roboto",color:"#6A717D"}}>{byRule.length} {byRule.length===1?"rule":"rules"} · {s.total} tickets</div></div>
                  {stat("Open",s.open,"#1C2D42")}{stat("Due",s.due,"#D48806")}{stat("Overdue",s.over,"#CF1322")}
                  <div style={{textAlign:"right",minWidth:78}}><div style={{font:"500 14px/18px Roboto",color:"#2B7A8C"}}>{k(s.bal)}</div><div style={{font:"400 10px/12px Roboto",color:"#8A94A6"}}>Open balance</div></div>
                </div>
                {on && <div style={{padding:"8px 18px 20px 44px",background:"#F5FAFF"}}>
                  <div style={{display:"grid",gridTemplateColumns:"minmax(130px,1.3fr) 60px 60px 60px minmax(70px,1fr) 80px",gap:12,padding:"6px 0",font:"500 10px/14px Roboto",color:"#8A94A6",textTransform:"uppercase",letterSpacing:".05em"}}><span>Rule</span><span style={{textAlign:"right"}}>Open</span><span style={{textAlign:"right"}}>Due</span><span style={{textAlign:"right"}}>Overdue</span><span>Load</span><span style={{textAlign:"right"}}>Balance</span></div>
                  {byRule.map(({ id, name, s:ps }) => <div key={id} style={{display:"grid",gridTemplateColumns:"minmax(130px,1.3fr) 60px 60px 60px minmax(70px,1fr) 80px",gap:12,alignItems:"center",padding:"12px 0",font:"400 13px/18px Roboto",color:"#1f2937"}}>
                    <span style={{font:"500 13px/18px Roboto",color:"#1C2D42"}}>{name}</span>
                    <span style={{textAlign:"right"}}>{ps.open}</span><span style={{textAlign:"right",color:ps.due?"#D48806":"#c0c7d1"}}>{ps.due}</span><span style={{textAlign:"right",color:ps.over?"#CF1322":"#c0c7d1"}}>{ps.over}</span>
                    <div style={{height:6,borderRadius:3,background:"#E3EAF3"}}><div style={{height:6,borderRadius:3,width:Math.max(3,ps.open/maxOpen*100)+"%",background:"#1677FF"}}></div></div>
                    <span style={{textAlign:"right",font:"500 13px/18px Roboto"}}>{k(ps.bal)}</span>
                  </div>)}
                </div>}
              </div>); })}
          </div>)}
        </div>
        <div style={{flex:"0 1 380px",minWidth:300,height:380,display:"flex",flexDirection:"column"}}>
          {panel("Needs attention","overdue or escalated, largest first",attn.length ? attn.map(r => <div key={r.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderTop:"1px solid #f1f3f6"}}><span style={{width:8,height:8,borderRadius:"50%",background:r.status==="Escalated"?"#7466BD":"#CF1322",flexShrink:0}}></span><div style={{flex:1,minWidth:0}}><div style={{font:"500 13px/18px Roboto",color:"#1f2937",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.patientName}</div><div style={{font:"400 11px/16px Roboto",color:"#6A717D"}}>{r.status==="Escalated" ? "Escalated" : "Follow-up overdue"} · {r.owner}</div></div><b style={{font:"500 13px/18px Roboto",color:"#1C2D42"}}>{k(r.balance)}</b></div>) : <div style={{font:"400 12px/18px Roboto",color:"#8A94A6"}}>Nothing overdue or escalated.</div>)}
        </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:20,alignItems:"stretch"}}>
          {panel("Open balance by claim status",k(all.bal)+" open",<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:"14px 16px"}}>{byCat.map(([l,v,col,n]) => num(l, k(v), n+" claims", col))}</div>)}
          {panel("A/R aging","open balance by days",<div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:"14px 16px"}}>{aging.map(([l,v,col,n]) => num(l, k(v), n+" claims", col))}</div>)}
          {panel("Top payers by open balance",null,<div>{payers.map(([n,v],i) => <div key={n} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"8px 0",borderTop:i?"1px solid #f1f3f6":"none",font:"400 13px/18px Roboto",color:"#3A424A"}}><span style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n}</span><b style={{fontWeight:500,color:"#1C2D42"}}>{k(v)}</b></div>)}</div>)}
        </div>
      </div>
    </div>
  );
}
function CollectionsSection() {
  const [gs, setGs] = useS(window.__collGrid||"combined"), [focus, setFocus] = useS(null), [vmOpen, setVmOpen] = useS(false), vref = React.useRef(null), [cv, setCv] = useS(window.__collView||"both"), [mv, setMv] = useS(null), [bby, setBby] = useS(window.__collView==="claim" ? "claim" : "work"), [model, setModelS] = useS(window.__collModel||"claim"), [ov, setOv] = useS({}), [savedUpd, setSavedUpd] = useS({}), [openRow, setOpenRow] = useS(null), [gmode, setGmode] = useS("status"), [gOpen, setGOpen] = useS(false), [seg, setSeg] = useS(null), [view, setView] = useS("list"), [off, setOff] = useS({}), [qopen, setQopen] = useS({}), [tab, setTab] = useS("due"), [sel, setSel] = useS({}), [chk, setChk] = useS({}), [bulk, setBulk] = useS(null), [bpop, setBpop] = useS(null), [bdraft, setBdraft] = useS(""), [bmsg, setBmsg] = useS(""), [menu, setMenu] = useS(false), [asg, setAsg] = useS("All"), [q, setQ] = useS(""), [ff, setFF] = useS([]), [card, setCard] = useS("all"), [sort, setSort] = useS({ k:"daysOpen", dir:"desc" });
  const [recBusy, setRecBusy] = useS(null);
  const [, rulesBump] = useS(0); React.useEffect(() => { const h = () => rulesBump(n => n+1); document.addEventListener("collRulesChange", h); return () => document.removeEventListener("collRulesChange", h); }, []);
  const [pers, setPers] = useS(window.__persona || { role:"lead" }), isCol = pers.role==="collector", [lsub, setLsub] = useS(0), subN = isCol ? 1 : 0; /* Team Lead: Worklist hidden for now (was: lsub) */
  React.useEffect(() => { const h = (e) => { setPers(e.detail); setLsub(0); setAsg("All"); setFF([]); setOpenRow(null); setSeg(null); setCard("all"); }; document.addEventListener("personaChange", h); return () => document.removeEventListener("personaChange", h); }, []);
  const Bar = window.ARVFilterBarChips, Arrows = window.ARVSortArrows, Body = window.ScrollBody || (({children}) => <div>{children}</div>);
  React.useEffect(() => { const h = (e) => { setModelS(e.detail); setOpenRow(null); setSeg(null); setCard("all"); }; document.addEventListener("collModelChange", h); return () => document.removeEventListener("collModelChange", h); }, []);
  React.useEffect(() => { const h = (e) => { setTab(e.detail); setCard("all"); setSeg(null); setOpenRow(null); }; document.addEventListener("collTabChange", h); return () => document.removeEventListener("collTabChange", h); }, []);
  React.useEffect(() => { const h = (e) => setGs(e.detail); document.addEventListener("collGridChange", h); return () => document.removeEventListener("collGridChange", h); }, []);
  React.useEffect(() => { const h = (e) => setCv(e.detail); document.addEventListener("collViewChange", h); return () => document.removeEventListener("collViewChange", h); }, []);
  React.useEffect(() => { if (cv==="claim" && gmode==="work") { setGmode("status"); setSeg(null); setCard("all"); } if (cv==="claim") setBby("claim"); }, [cv]);
  React.useEffect(() => { if (!vmOpen) return; const h = (e) => { if (vref.current && !vref.current.contains(e.target)) setVmOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, [vmOpen]);
  const srcRows = React.useMemo(() => (model==="patient" ? PROWS : rows).map(r => ov[r.id] ? { ...r, ...ov[r.id] } : r), [model, ov]);
  const ASG = ["All", ...SEED.USERS.filter(u=>u.role!=="branch").map(u=>u.name+(u.role==="lead"?" (Team Lead)":" (Collector)")), "Unassigned"];
  const asgName = asg.replace(/ \((Team Lead|Collector)\)$/,"");
  const base0 = srcRows.filter(r => (isCol ? r.owner===pers.name : (asg==="All" || r.owner===asgName)) && (!q || ((r.claimIds||r.claimNumber)+r.colId+r.patientId+(r.patientName||"")+(r.mrn||"")+r.payor+r.reasonLabel).toLowerCase().includes(q.toLowerCase())) && (!ff.length || ff.every(x => x.values.includes(r[x.field]))));
  const base = base0.filter(r => !off[r.category+"|"+r.reasonLabel]);
  const groups = QDEF.map(([k]) => { const m = {}; base0.filter(TABF[tab]||(()=>true)).filter(r=>r.category===k).forEach(r => { m[r.reasonLabel]=(m[r.reasonLabel]||0)+1; }); const kids = Object.keys(m).sort((x,y)=>m[y]-m[x]).map(n => ({ key:k+"|"+n, label:n, n:m[n] })); return { k, label:QLAB(k), kids, n:kids.reduce((a,b)=>a+b.n,0) }; }).filter(g => g.n);
  const shown = base.filter(r => (card==="all" || ((QF[card]||(()=>true))(r) && (!sel[card] || sel[card].includes(r.reasonLabel)))) && (TABF[tab]||(()=>true))(r) && (gmode==="status"||!seg ? true : GROUPS[gmode].find(g=>g[0]===seg)[2](r))).sort((a,b) => { const wa = (a.worked || (a.claims && a.claims.every(c => c.worked))) ? 1 : 0, wb = (b.worked || (b.claims && b.claims.every(c => c.worked))) ? 1 : 0; if (wa!==wb) return wa-wb; const x=a[sort.k], y=b[sort.k]; return (typeof x==="number" ? x-y : String(x).localeCompare(String(y))) * (sort.dir==="asc"?1:-1); });
  const tb = base.filter(TABF[tab]||(()=>true));
  const cards = [["all","All Accounts",tb.length,"#1C2D42"], ...QDEF.map(([k,l,col,cv]) => [k,l,tb.filter(QF[k]).length,col,cv])];
  const op = base.filter(isOpen);
  const S = { due:op.filter(r=>r.fuOff===0).length, over:op.filter(r=>r.fuOff<0).length, esc:op.filter(r=>r.status==="Escalated").length, near:op.filter(r=>r.deadlineDays<=14).length, scope: asg==="All" ? "Corporate (all regions)" : asgName };
  const openR = (r) => { setMv(null); if (model==="claim" && r.mrn && !r.claims) { const sb = srcRows.filter(c => c.patientId===r.patientId); if (sb.length>1) { setFocus(r.id); setOpenRow(patientRows(sb)[0]); return; } } setFocus(null); setOpenRow(r); };
  const colsB = (cv==="claim" ? COLS.filter(c => c.key!=="work") : COLS).map(c => (c.key==="claimNumber" && cv==="claim") ? { ...c, label: "Claim" } : c), colsV = model==="patient" ? colsB.flatMap(c => c.key==="claimNumber" ? [{ key:"patientName", label:"Patient", w:"minmax(210px,1.5fr)", sort:true }, { key:"colId", label:cv==="claim" ? "Claims" : "Collection ID", w:"minmax(140px,1fr)", sort:true }] : [c]) : colsB.flatMap(c => c.key==="claimNumber" ? [c, { key:"patientName", label:"Patient", w:"minmax(160px,1.1fr)", sort:true }] : [c]), GRIDV = CHKW+"px "+colsV.map(c => c.w).join(" ");
  const SEGC = { work:["#94A3B8","#D9A441","#E07B5A","#4F93C2","#D9902B","#7466BD","#D0645F","#55996A","#64748B"], risk:["#D9544F","#D99A2B","#2F7FB8","#8F85C4"], aging:["#346F93","#2BA063","#C58585","#8F85C4"], amount:["#8FB8D6","#4C9FD1","#346F93","#1C2D42"] };
  const sumB = (a) => a.reduce((x,r)=>x+r.balance,0);
  const segs = gmode==="status"
    ? cards.map(([k,l,n,col,cv]) => { const it = k==="all" ? tb : tb.filter(QF[k]); return { k, l, col, cv, n:it.length, amt:sumB(it), active:card===k, dim:card!=="all"&&card!==k, onClick:()=>{ setMenu(false); setCard(card===k&&k!=="all"?"all":k); } }; })
    : GROUPS[gmode].map(([k,l,f],i) => { const it = tb.filter(f); return { k, l, col:SEGC[gmode][i], n:it.length, amt:sumB(it), active:seg===k, dim:!!seg&&seg!==k, onClick:()=>setSeg(seg===k?null:k) }; });
  const onSort = (k) => setSort(s => ({ k, dir: s.k===k && s.dir==="asc" ? "desc" : "asc" }));
  const cell = (c) => ({ font:"500 12px/16px Roboto", color:"#333333", display:"flex", alignItems:"center", justifyContent:c&&c.center?"center":c&&c.right?"flex-end":"flex-start", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", minWidth:0 });
  const pm = model==="patient", dt = (v) => v==null||v==="" ? "—" : v;
  const RC = [
    ["colId", pm ? "Patient ID" : "Collection ID", 140, r => <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); openR(r); }} style={{color:"#1f2937",textDecoration:"none",fontWeight:400}}>{pm ? r.patientId : idOf(r,cv)}</a>],
    ["patientName", "Patient Name", 170, r => <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); openR(r); }} style={{color:"#1677FF",textDecoration:"none",fontWeight:500}}>{r.patientName}</a>],
    ["mrn", "MRN", 110, r => r.mrn || "—"],
    ["memId", "Member ID", 120, r => dt(r.memId)],
    ["claimNumber", pm ? "Claim IDs" : "Claim Number", 112, r => pm ? dt(r.claimIds) : r.claimNumber],
    ["payor", "Payer", 190, r => { const ps = r.claims ? Array.from(new Set(r.claims.map(c => c.payor))) : [r.payor]; return <span style={{display:"inline-flex",alignItems:"center",gap:6}}>{ps[0]}{ps.length>1 && <span style={{padding:"0 6px",border:"1px solid #d9d9d9",borderRadius:4,background:"#F5F7FA",font:"500 11px/16px Roboto",color:"#3A424A"}}>+{ps.length-1}</span>}</span>; }],
    ["branch", "Branch", 100, r => dt(r.branch)],
    ["region", "Region", 100, r => dt(r.region)],
    ["billed", "Billed", 100, r => usd(r.billed), 1],
    ["balance", "Balance", 100, r => usd(r.balance), 1],
    ["daysOpen", "Days Open", 100, r => r.daysOpen ? r.daysOpen+"d" : "—", 1],
    ...(cv==="claim" ? [] : [["work", "Collection Status", 160, r => <WorkTag w={r.work} />]]),
    ["reasonLabel", "Reason", 190, r => dt(r.reasonLabel)],
    ["payerCode", "Payer Code", 100, r => dt(r.payerCode)],
    ["dlType", "Deadline Type", 140, r => isOpen(r) ? dt(r.dlType) : "—"],
    ["dlDays", "Days Left", 100, r => isOpen(r)&&r.dlDays!=null ? <span style={{color:r.dlDays<=14?"#CF1322":"#333"}}>{r.dlDays} days</span> : "—"],
    ["followUp", "Follow-up Date", 130, r => { const o = isOpen(r); return !o||!r.followUp ? "—" : <span style={{color:r.fuOff<0?"#CF1322":"#333"}}>{r.fuOff===0 ? "Today" : r.fuOff<0 ? "Overdue · "+r.followUp : r.followUp}</span>; }],
    ["code", "Next Step", 150, r => isOpen(r) ? dt(r.code) : "—"],
    ["lastAction", "Last Action", 200, r => dt(r.lastAction)],
    ["lastSub", "Last Updated By", 160, r => dt(r.lastSub)],
    ["category", "Claim Status", 150, r => { const t = STAG[r.category]; return <span style={{padding:"1px 8px",border:"1px solid "+t[1],borderRadius:6,color:t[1],background:t[0],font:"500 11px/16px Roboto"}}>{QLAB(r.category)}</span>; }],
    ["owner", "Assigned To", 150, r => <span style={{color:r.owner==="Unassigned"?"#CF1322":"#333"}}>{r.owner}</span>],
  ];
  window.__collRec = (id, msg) => { setBmsg(msg); setRecBusy(id); setTimeout(() => { setOv(m => { const n = { ...m }, rr = srcRows.find(x => x.id===id); n[id] = { ...(m[id]||{}), worked:true }; ((rr && rr.claims) || []).forEach(c => { n[c.id] = { ...(m[c.id] || c), worked:true }; }); return n; }); setRecBusy(null); }, 1400); };
  const nChk = shown.filter(r => chk[r.id]).length, allChk = shown.length>0 && nChk===shown.length;
  const hdrChk = <div onClick={e=>e.stopPropagation()} style={{display:"flex",alignItems:"center",justifyContent:"center"}}><Chk on={allChk} part={nChk>0 && !allChk} label="Select all" onClick={()=>setChk(allChk ? {} : Object.fromEntries(shown.map(r=>[r.id,true])))} /></div>;
  const rowChk = (r) => <div onClick={e=>e.stopPropagation()} style={{alignSelf:"stretch",display:"flex",alignItems:"center",justifyContent:"center"}}><Chk on={!!chk[r.id]} label="Select row" onClick={()=>setChk(m=>({ ...m, [r.id]:!m[r.id] }))} /></div>;
  const stk = (k, bg) => k==="owner" ? { position:"sticky", right:0, zIndex:2, background:bg, alignSelf:"stretch" } : k==="category" ? { position:"sticky", right:150, zIndex:2, background:bg, alignSelf:"stretch", boxShadow:"-8px 0 8px -8px rgba(15,23,42,.14)" } : {};
  const RG = CHKW+"px "+RC.map(c => c[2]+"px").join(" "), RW = RC.reduce((x,c) => x+c[2], CHKW);
  const REG = (
    <CollScroll>
      <div style={{minWidth:RW,fontFamily:"Roboto"}}>
        <div style={{display:"grid",gridTemplateColumns:RG,alignItems:"center",minHeight:64,padding:"0 8px",background:"#F3F6FA",borderBottom:"1px solid #e2e8f0",marginBottom:8}}>
          {hdrChk}{RC.map(c => <div key={c[0]} onClick={()=>onSort(c[0])} style={{...stk(c[0],"#F3F6FA"),padding:"0 6px",font:"500 12px/16px Roboto",color:"#3A4A5E",display:"flex",alignItems:"center",justifyContent:c[4]?"flex-end":"flex-start",gap:2,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap",overflow:"hidden"}}>{Arrows && <Arrows active={sort.k===c[0]} dir={sort.dir} />}<span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{c[1]}</span></div>)}
        </div>
        {shown.length===0 ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6}}>No accounts match the current filters.</div>
        : shown.map(r => <div key={r.id} onClick={()=>openR(r)} style={{cursor:"pointer",position:"relative",display:"grid",gridTemplateColumns:RG,alignItems:"center",minHeight:56,padding:"0 8px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:8,background:"#fff",boxShadow:"0 1px 2px rgba(15,23,42,0.04)"}}>{recBusy===r.id && <div style={{position:"absolute",inset:0,background:"rgba(255,255,255,.6)",display:"flex",alignItems:"center",justifyContent:"center",gap:8,zIndex:3,borderRadius:6,font:"500 12px/16px Roboto",color:"#3A424A",pointerEvents:"none"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1677FF" strokeWidth="3" strokeLinecap="round"><path d="M12 3a9 9 0 0 1 9 9"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur=".8s" repeatCount="indefinite"/></path></svg>Updating…</div>}
          {rowChk(r)}{RC.map((c,i) => <div key={c[0]} style={{...stk(c[0],"#fff"),padding:"0 6px",font:(i===1?"500 ":"400 ")+"13px/18px Roboto",color:i===1?"#1677FF":"#1f2937",display:"flex",alignItems:"center",justifyContent:c[4]?"flex-end":"flex-start",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0}}>{c[3](r)}</div>)}
        </div>)}
      </div>
    </CollScroll>
  );
  const SB = window.SectionBand, band = (!isCol && SB) ? <SB title="Collections Center" subTabs={[{label:"Queue Overview"}]} activeSub={subN} onSub={setLsub} showReview={false} /> : null;
  if (subN===0) return <div style={{background:"#fff",minHeight:"100%"}} data-screen-label="01 Collections Overview">{band}<CollOverview rows={rows.map(r => ov[r.id] ? { ...r, ...ov[r.id] } : r)} onOwner={(n) => { const m = ASG.find(a => a.indexOf(n)===0); setAsg(m || "All"); setLsub(1); }} /></div>;
  return (
    <div style={{background:"#fff",minHeight:"100%"}} data-screen-label="01 Collections">{band}
      {nChk>0 && view!=="card" && (() => { const selRows = shown.filter(r => chk[r.id]), patch = (p) => setOv(m => { const n = { ...m }; selRows.forEach(r => { n[r.id] = { ...(n[r.id]||{}), ...p }; }); return n; }), bi = { height:30, border:"1px solid #d9d9d9", borderRadius:4, background:"#fff", color:"#0f172a", padding:"0 8px", font:"400 12px/16px Roboto" }, pb = (k,l) => <button type="button" onClick={()=>{ setBpop(bpop===k?null:k); setBdraft(""); }} style={{...bi,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:8,padding:"0 12px",borderColor:bpop===k?"#1677FF":"#d9d9d9"}}>{l}<span style={{color:"#64748b",fontSize:13}}>▾</span></button>, pop = (k, body, ok, save) => bpop===k && <div style={{position:"absolute",top:"calc(100% + 8px)",left:0,zIndex:60,background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,boxShadow:"0 12px 32px rgba(15,23,42,0.18)",width:k==="fu"?272:240}}>{body}<div style={{display:"flex",justifyContent:"flex-end",gap:8,padding:"10px 12px",borderTop:"1px solid #eef0f3"}}><button type="button" onClick={()=>{ setBpop(null); setBdraft(""); }} style={{height:30,border:"1px solid #d9d9d9",borderRadius:4,background:"#fff",padding:"0 14px",cursor:"pointer",font:"500 12px/16px Roboto",color:"#1f2937"}}>Cancel</button><button type="button" disabled={!ok} onClick={()=>{ save(); setBpop(null); setBdraft(""); }} style={{height:30,border:"none",borderRadius:4,background:ok?"#1677FF":"#C9D6E8",color:"#fff",padding:"0 16px",cursor:ok?"pointer":"not-allowed",font:"500 12px/16px Roboto"}}>Save</button></div></div>; return (
      <div style={{position:"relative",height:0,zIndex:40}}><div style={{position:"absolute",top:-20,left:0,right:0,display:"flex",justifyContent:"center",pointerEvents:"none"}}><div style={{pointerEvents:"auto",width:"fit-content",maxWidth:"calc(100% - 48px)",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",padding:"8px 18px",borderRadius:999,background:"#fff",border:"1px solid #e2e8f0",color:"#0f172a",boxShadow:"0 8px 24px rgba(15,23,42,0.16)"}}>
        <span style={{font:"500 13px/18px Roboto"}}><b style={{fontWeight:600,color:"#1677FF"}}>{nChk}</b> selected</span><span style={{width:1,height:20,background:"#e2e8f0"}}></span>
        <div style={{position:"relative"}}>{pb("fu","Follow-up date"+(bpop==="fu"&&bdraft ? " · "+bdraft.slice(5,7)+"/"+bdraft.slice(8,10) : ""))}{pop("fu", <MiniCal value={bdraft} onPick={setBdraft} />, !!bdraft, () => { const a = bdraft.split("-"); patch({ followUp:a[1]+"/"+a[2]+"/"+a[0].slice(2), fuOff:Math.round((new Date(+a[0],+a[1]-1,+a[2]) - new Date(2025,3,30))/86400000) }); setBmsg("Follow-up set to "+a[1]+"/"+a[2]+"/"+a[0].slice(2)+" on "+nChk+" selected"); setChk({}); setTimeout(()=>setBmsg(""),3200); })}</div>
        {!isCol && <div style={{position:"relative"}}>{pb("asg","Assign to")}{pop("asg", <div style={{padding:"6px 8px",maxHeight:240,overflowY:"auto"}}>{[...SEED.USERS.filter(u=>u.role!=="branch").map(u=>u.name),"Unassigned"].map(n => <label key={n} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",borderRadius:4,cursor:"pointer",font:"400 13px/18px Roboto",color:"#0f172a",background:bdraft===n?"#F0F7FF":"transparent"}}><input type="radio" name="bulk-asg" checked={bdraft===n} onChange={()=>setBdraft(n)} />{n}</label>)}</div>, !!bdraft, () => { patch({ owner:bdraft }); setBmsg("Assigned "+nChk+" selected to "+bdraft); setChk({}); setTimeout(()=>setBmsg(""),3200); })}</div>}
        {isCol && <button type="button" onClick={()=>{ setBmsg(""); setBulk(selRows.flatMap(r => (r.claims||[r]).map(cl => ({ c:cl, rid:r.id })))); }} style={{height:30,border:"none",borderRadius:4,background:"#1677FF",color:"#fff",padding:"0 16px",cursor:"pointer",font:"500 12px/16px Roboto"}}>Perform action</button>}
        <button type="button" onClick={()=>{ setChk({}); setBmsg(""); }} style={{marginLeft:"auto",border:"none",background:"transparent",color:"#1677FF",cursor:"pointer",font:"500 12px/16px Roboto"}}>Clear selection</button>
      </div></div></div>); })()}
      {nChk===0 && bmsg && view!=="card" && <div style={{position:"relative",height:0,zIndex:40}}><div style={{position:"absolute",top:-20,left:0,right:0,display:"flex",justifyContent:"center",pointerEvents:"none"}}><div role="status" style={{pointerEvents:"auto",display:"flex",alignItems:"center",gap:10,padding:"8px 18px",minHeight:46,boxSizing:"border-box",borderRadius:999,background:"#F6FFED",border:"1px solid #B7EB8F",color:"#135200",boxShadow:"0 8px 24px rgba(15,23,42,0.16)",font:"500 13px/18px Roboto"}}>
        <span style={{width:18,height:18,borderRadius:"50%",background:"#52C41A",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:11,flexShrink:0}}>✓</span>{bmsg}
        <button type="button" title="Dismiss" onClick={()=>setBmsg("")} style={{marginLeft:6,border:"none",background:"transparent",color:"#389E0D",cursor:"pointer",fontSize:16,lineHeight:"16px",padding:0}}>×</button>
      </div></div></div>}
      {Bar && <Bar trailing={<div style={{display:"inline-flex",border:"1px solid #93c5e8",borderRadius:6,overflow:"hidden",background:"#fff"}}><button type="button" title="List view" onClick={()=>setView("list")} style={{width:40,height:28,border:"none",background:view==="list"?"#1677FF":"#fff",color:view==="list"?"#fff":"#1677FF",cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/></svg></button><button type="button" title="Card view" onClick={()=>setView("card")} style={{width:40,height:28,border:"none",background:view==="card"?"#1677FF":"#fff",color:view==="card"?"#fff":"#1677FF",cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="10" rx="1.5"/></svg></button></div>} hideDate assignee={isCol ? undefined : {label:"Assigned To",value:asg,options:ASG,onChange:setAsg}} dateLabel="Worklist Created Date : 04/01/25 – 04/30/25" searchValue={q} onSearch={setQ} filterFields={isCol ? FILTERS.filter(f=>f.key==="payor") : FILTERS} inlineFilters={isCol ? FILTERS.filter(f=>f.key==="payor") : FILTERS.filter(f=>f.key!=="owner"&&f.key!=="reasonLabel"&&f.key!=="category")} filterRows={srcRows} fieldFilters={ff} onFieldFilters={setFF} onClearFilters={ff.length?()=>setFF([]):null} />}
      <div style={{display:"flex",alignItems:"flex-start"}}>
      <div style={{flex:1,minWidth:0}}>
            <div style={{padding:"20px 24px 0",display:"flex",alignItems:"center",gap:32,flexWrap:"wrap"}}>
        <div style={{flex:"1 1 380px",minWidth:0}}>
          <div style={{position:"relative",display:"flex",alignItems:"baseline",gap:6,flexWrap:"wrap"}} ref={vref}>
            <span style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>Collections View —</span>
            <button type="button" onClick={()=>setVmOpen(v=>!v)} style={{background:"transparent",border:"none",cursor:"pointer",font:"500 15px/20px Roboto",color:"#2563eb",display:"inline-flex",alignItems:"center",gap:4,padding:0}}>
              {model==="patient" ? "View by Patient" : "View by Claim"}
              <span style={{fontSize:20,transition:"transform .15s",transform:vmOpen?"rotate(180deg)":"rotate(0)",display:"inline-block"}}>▾</span>
            </button>
            {vmOpen && <div style={{position:"absolute",top:"100%",left:170,marginTop:6,background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,boxShadow:"0 8px 24px rgba(15,23,42,0.12)",padding:6,minWidth:240,zIndex:20}}>
              <div style={{font:"600 10px/14px Roboto",letterSpacing:"0.06em",textTransform:"uppercase",color:"#94a3b8",padding:"6px 10px 4px"}}>One Collection ID per</div>
              {[["claim","View by Claim"],["patient","View by Patient"]].map(([k,l]) => { const sel = model===k; return <button key={k} type="button" onClick={()=>{ window.__setCollModel(k); setVmOpen(false); }} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:sel?"#eff6ff":"transparent",border:"none",borderRadius:6,padding:"7px 10px",cursor:"pointer",font:(sel?500:400)+" 12px/16px Roboto",color:sel?"#1d4ed8":"#333333",textAlign:"left"}}><span>{l}</span>{sel && <span style={{color:"#1d4ed8",fontSize:11}}>✓</span>}</button>; })}
            </div>}
          </div>
          <div style={{font:"400 12px/18px Roboto",color:"#94a3b8",marginTop:6}}><b style={{fontWeight:500,color:"#3A424A"}}>{S.due}</b> {S.due===1?"task is":"tasks are"} due today · <b style={{fontWeight:500,color:"#3A424A"}}>{S.over}</b> overdue · <b style={{fontWeight:500,color:"#3A424A"}}>{S.near}</b> near filing</div>
                    <div style={{display:"inline-flex",gap:2,marginTop:14,padding:3,background:"#EEF1F5",borderRadius:8}}>
            {TABS.map(([k,l]) => { const on = tab===k; return (
              <button key={k} type="button" onClick={()=>setTab(k)} style={{display:"inline-flex",alignItems:"baseline",gap:6,padding:"6px 14px",border:"none",borderRadius:6,background:on?"#fff":"transparent",boxShadow:on?"0 1px 2px rgba(15,23,42,0.12)":"none",cursor:"pointer",font:(on?"600":"500")+" 13px/18px Roboto",color:on?"#0f172a":"#6A717D",transition:"background .12s"}}>
                {l}<span style={{font:"500 12px/18px Roboto",color:on?"#1677FF":"#8A94A6"}}>{base.filter(TABF[k]).length}</span>
              </button>); })}
          </div>
        </div>
        <div style={{flex:"0 1 auto",minWidth:0,display:"flex",justifyContent:"flex-end"}}>
          <div style={{display:"inline-flex",alignItems:"stretch",border:"1px solid #e2e8f0",borderRadius:8,background:"#fff",maxWidth:"100%"}}>
            <div style={{position:"relative",borderRadius:"8px 0 0 8px",background:"#f8fafc",borderRight:"1px solid #e2e8f0",flexShrink:0,display:"flex"}}>
              <button type="button" onClick={()=>setGOpen(o=>!o)} style={{padding:"14px 16px",border:"none",background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",gap:8,font:"500 13px/18px Roboto",color:"#333333",letterSpacing:"0.01em",textAlign:"left"}}>
                <span style={{display:"flex",flexDirection:"column",alignItems:"flex-start"}}>{(() => { const P = {status:["Claim","Status"],work:["Collection","Status"],risk:["At","Risk"],aging:["A/R","Aging"],amount:["Claim","Amount"]}[gmode] || ["Claim","Status"]; return <><span>{P[0]}</span><span style={{display:"inline-flex",alignItems:"center"}}>{P[1]}<svg width="10" height="10" viewBox="0 0 10 10" style={{color:"#2563eb",marginLeft:6,flexShrink:0}}><path d="M1 3 L5 7 L9 3" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg></span></>; })()}</span>
              </button>
              {gOpen && <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,zIndex:60,minWidth:180,background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,boxShadow:"0 12px 32px rgba(15,23,42,0.16)",padding:4}}>
                {GMODES.filter(g => cv!=="claim" || g[0]!=="work").map(([k,l]) => { const on = gmode===k; return <div key={k} onClick={()=>{ setGmode(k); setSeg(null); setCard("all"); setGOpen(false); }} onMouseEnter={e=>e.currentTarget.style.background="#f1f5f9"} onMouseLeave={e=>e.currentTarget.style.background=on?"#eef4fb":"transparent"} style={{padding:"8px 12px",borderRadius:4,cursor:"pointer",background:on?"#eef4fb":"transparent",font:(on?500:400)+" 13px/18px Roboto",color:on?"#1677FF":"#1f2937"}}>{l}</div>; })}
              </div>}
            </div>
            <div style={{display:"flex",alignItems:"flex-start",flexWrap:"wrap",minWidth:0}}>
              {segs.map((g,i) => { const last = i===segs.length-1; return (
                <div key={g.k} role="button" onClick={g.onClick}
                  style={{flex:"0 0 auto",padding:"10px 20px 12px",cursor:"pointer",transition:"background .12s",background:g.active&&g.k!=="all"?"#EEF4FB":"transparent",position:"relative",zIndex:menu===g.k?30:0,borderRadius:last?"0 8px 8px 0":0}}
                  onMouseEnter={(e)=>{ if(!g.active && !g.dim) e.currentTarget.style.background="#fafbfc"; }} onMouseLeave={(e)=>{ e.currentTarget.style.background=g.active&&g.k!=="all"?"#EEF4FB":"transparent"; }}>
                  {i>0 && <span style={{position:"absolute",left:0,top:10,bottom:10,width:1,background:"#e2e8f0"}}></span>}
                  <div style={{display:"inline-flex",flexDirection:"column",alignItems:"flex-start",width:"fit-content",maxWidth:"100%",opacity:(g.dim&&g.k!=="all")?0.35:1,transition:"opacity .12s"}}>
                    <div style={{height:3,borderRadius:2,background:g.col,opacity:g.active?1:0.85,marginBottom:8,width:"calc(100% + 5px)",minWidth:56}}></div>
                    <div style={{display:"flex",alignItems:"center",font:"400 12px/16px Roboto",color:"#333333",whiteSpace:"nowrap"}}><span>{g.l}</span>{g.cv && <button type="button" title="Reason breakdown" onClick={(e)=>{ e.stopPropagation(); setMenu(m=>m===g.k?false:g.k); }} style={{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",cursor:"pointer",color:"#2563eb",padding:0,marginLeft:5}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 8 L19 8 L12 17 Z" fill="currentColor" /></svg></button>}</div>
                    <div style={{display:"flex",alignItems:"center",gap:8,font:"600 18px/22px Roboto",color:"#0f172a",marginTop:4,whiteSpace:"nowrap"}}>{String(g.n).padStart(2,"0")}<span style={{font:"400 12px/22px Roboto",color:"#8A94A6"}}>{usd(g.amt)}</span></div>
                  </div>
                  {g.cv && menu===g.k && window.ARVSubStatusMenu && (() => { const cnt = srcRows.filter(r=>r.category===g.k).reduce((m,r)=>{ m[r.reasonLabel]=(m[r.reasonLabel]||0)+1; return m; },{}), ids = Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]); return <div style={{textAlign:"left"}}><window.ARVSubStatusMenu alignRight={last} initial={sel[g.k]||null} items={ids.map(o=>({id:o,label:o,count:String(cnt[o]).padStart(2,"0")}))} onClose={()=>setMenu(false)} onApply={(sl)=>{ setSel(v=>({...v,[g.k]: sl.length===ids.length ? null : sl})); setCard(g.k); }} /></div>; })()}
                </div>); })}
            </div>
          </div>
        </div>
      </div>
            <div style={{padding:"16px 32px 32px",overflowX:view==="card"?"hidden":"auto"}}>
        {view==="card" ? <ClaimBoard rows={shown} onOpen={openR} onMove={(r,k)=>{ setFocus(null); setMv(k); setOpenRow(r); }} by={bby} setBy={setBby} cv={cv} /> : gs==="regular" ? REG : <div style={{minWidth:0}}>
          <div style={{display:"grid",gridTemplateColumns:GRIDV,alignItems:"center",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",minHeight:48}}>
            {hdrChk}{colsV.map(c => (
              <div key={c.key} onClick={c.sort?()=>onSort(c.key):undefined} style={{padding:"0 16px",font:"500 11px/14px Roboto",color:"#64748b",display:"flex",alignItems:"center",justifyContent:c.right?"flex-end":"flex-start",cursor:c.sort?"pointer":"default",userSelect:"none",whiteSpace:"nowrap",overflow:"hidden",gap:2}}>
                {c.sort && Arrows && <Arrows active={sort.k===c.key} dir={sort.dir} />}{c.label}
              </div>))}
          </div>
          <Body>
            {shown.length===0 ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No accounts match the current filters.</div>
            : shown.map(r => { const t = STAG[r.category], sep = {borderLeft:"1px solid #e5e7eb"}, cs = (al) => ({ ...sep, alignSelf:"stretch", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:al==="r"?"flex-end":"flex-start", padding:"10px 16px", minWidth:0, gap:3 }), main = { font:"500 13px/18px Roboto", color:"#1f2937", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:"100%" }, sub = { font:"400 11px/16px Roboto", color:"#6A717D", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:"100%" }, open = isOpen(r), fuTxt = !open||!r.followUp ? "—" : r.fuOff===0 ? "Today" : r.fuOff<0 ? "Overdue" : r.followUp, fuRed = open && (r.fuOff<0 || !r.followUp), tk = r.taskState;
              return (
              <div key={r.id} onClick={()=>openR(r)} style={{cursor:"pointer",position:"relative",display:"grid",gridTemplateColumns:GRIDV,alignItems:"center",minHeight:76,border:"1px solid #e2e8f0",borderRadius:6,marginBottom:8,boxShadow:"0 1px 2px rgba(15,23,42,0.04)",background:"#fff",overflow:"hidden"}}>{recBusy===r.id && <div style={{position:"absolute",inset:0,background:"rgba(255,255,255,.6)",display:"flex",alignItems:"center",justifyContent:"center",gap:8,zIndex:3,borderRadius:6,font:"500 12px/16px Roboto",color:"#3A424A",pointerEvents:"none"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1677FF" strokeWidth="3" strokeLinecap="round"><path d="M12 3a9 9 0 0 1 9 9"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur=".8s" repeatCount="indefinite"/></path></svg>Updating…</div>}
                {rowChk(r)}{model==="patient" ? <>
                  <div style={{...cs(),borderLeft:"none"}}>
                    <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); openR(r); }} style={{font:"600 14px/18px Roboto",color:"#1677FF",textDecoration:"underline",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"100%",cursor:"pointer"}}>{r.patientName}</a>
                    <div style={sub}>{r.patientId} · {r.mrn || "No MRN"}</div>
                  </div>
                  <div style={cs()}>
                    <div style={{...main,color:"#2B7A8C",fontWeight:600}}>{cv==="claim" ? r.claimCount+(r.claimCount===1?" claim":" claims") : r.colId}</div>
                    {cv!=="claim" && <div style={sub}>{r.claimCount} {r.claimCount===1?"claim":"claims"}</div>}
                  </div>
                </> : <div style={{...cs(),borderLeft:"none"}}>
                  <a href="#" onClick={e=>{ e.preventDefault(); e.stopPropagation(); openR(r); }} style={{font:"600 14px/18px Roboto",color:"#1677FF",textDecoration:"underline",cursor:"pointer"}}>{idOf(r,cv)}</a>
                </div>}
                {model!=="patient" && <div style={cs()}>
                  <div style={{...main,color:"#2B7A8C",fontWeight:600}} title={r.patientName}>{r.patientName}</div>
                  <div style={sub}>{r.patientId} · {r.mrn || "No MRN"}</div>
                </div>}
                <div style={cs()}>{(() => { const ps = r.claims ? Array.from(new Set(r.claims.map(c => c.payor))) : [r.payor]; return <div style={{display:"flex",alignItems:"center",gap:6,minWidth:0,maxWidth:"100%"}}><div style={{...main,minWidth:0}} title={ps.join(", ")}>{ps[0]}</div>{ps.length>1 && <span style={{flexShrink:0,padding:"1px 6px",border:"1px solid #d9d9d9",borderRadius:4,background:"#F5F7FA",font:"500 11px/16px Roboto",color:"#3A424A",whiteSpace:"nowrap"}}>+{ps.length-1} more</span>}</div>; })()}</div>
                <div style={cs("r")}><div style={main}>{usd(r.billed)}</div></div>
                <div style={{...cs("r"),background:"#F0F7F9"}}><div style={{...main,color:r.balance>0?"#2B7A8C":"#6A717D",fontWeight:600}}>{usd(r.balance)}</div></div>
                <div style={cs("r")}><div style={{...main,color:r.daysOpen>60?"#CF1322":"#1f2937"}}>{r.daysOpen?r.daysOpen+"d":"—"}</div></div>
                {cv!=="claim" && <div style={cs()}><WorkTag w={r.work} /></div>}
                <div style={cs()}>
                  <span style={{padding:"1px 8px",border:"1px solid "+t[1],borderRadius:6,color:t[1],background:t[0],font:"500 11px/16px Roboto"}}>{QLAB(r.category)}</span>
                  <div style={sub} title={r.reasonLabel+" · "+r.payerCode}>{r.reasonLabel} · {r.payerCode}</div>
                </div>
                <div style={cs()}>
                  <div style={{...main,color:open&&r.dlDays!=null&&r.dlDays<=14?"#CF1322":"#1f2937"}}>{open&&r.dlDays!=null?r.dlDays+" days":"—"}</div>
                  {open&&r.dlDays!=null&&<div style={sub}>{r.dlType}</div>}
                </div>
                <div style={cs()}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{...main,color:fuRed?"#CF1322":"#1f2937"}}>{fuTxt}</span>{open&&<span style={{padding:"0 5px",border:"1px solid #d8dee7",borderRadius:3,background:"#f5f7fa",font:"500 10px/14px Roboto",color:"#3A424A"}}>{r.code}</span>}</div>
                  {open&&tk&&<div style={{...sub,color:tk==="done"?"#389E0D":tk==="blocked"?"#CF1322":"#2563eb"}}>{tk==="done"?"Branch finished its task":tk==="blocked"?"Blocked at branch":"Waiting on branch"}</div>}
                </div>
                <div style={cs()}><div style={main} title={r.lastAction}>{r.lastAction}</div><div style={sub}>{r.lastSub}</div></div>
                <div style={cs()}>
                  <div style={{display:"flex",alignItems:"center",gap:6,maxWidth:"100%"}}><span style={{...main,color:r.owner==="Unassigned"?"#CF1322":"#1f2937"}}>{r.owner==="Unassigned"?"Unassigned":r.owner}</span>{r.status==="Escalated"&&<span style={{padding:"0 6px",borderRadius:3,background:"#FFF1F0",border:"1px solid #FFA39E",font:"500 10px/16px Roboto",color:"#CF1322"}}>Escalated</span>}</div>
                </div>
              </div>); })}
          </Body>
        </div>}
      </div>
      </div>
      </div>
      {bulk && <BulkSlider items={bulk} onClose={()=>{ setBulk(null); setChk({}); }} onExec={(l, msg)=>{ setOv(m => { const n = { ...m }; l.forEach(x => { n[x.rid] = { ...(n[x.rid]||{}), lastAction:x.label, lastSub:"You · just now", worked:true }; }); return n; }); setBulk(null); setChk({}); if (msg) { setBmsg(msg); setTimeout(()=>setBmsg(""),3200); } }} />}
      {openRow && <ClaimSlider readOnly={!isCol} key={openRow.id+"|"+(mv||"")+"|"+(focus||"")} focusId={focus} cv={cv} moveTo={mv} r={openRow} saved={savedUpd[openRow.id]} onSave={(id,h,p)=>{ setSavedUpd(m=>({...m,[id]:[...h,...(m[id]||[])]})); if (p) setOv(m => { if (p.claims && model==="claim") { const n = { ...m }; p.claims.forEach(c => { n[c.id] = { ...c, worked:true }; }); return n; } return { ...m, [id]:{ ...p, worked:true } }; }); }} onClose={()=>{ setOpenRow(null); setMv(null); }} />}
    </div>
  );
}

// ── Dashboard insight sections (sample data) ────────────────────────
const MONTHS = ["Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct"];
const AGE_C = ["#91DCF7","#4C9FD1","#F8C87C","#F5A25D","#F87D7C"];
const AGE_L = ["0–30 days","31–60 days","61–90 days","91–120 days","120+ days"];
const PAYER_AGING = [["Humana Medicare Advantage",[210,160,110,55,25]],["UnitedHealthcare",[185,140,95,55,24]],["Palmetto GBA (Medicare)",[260,185,70,38,19]],["Medicaid managed care",[95,110,85,68,54]],["Cigna HealthSpring",[60,48,38,28,17]],["Aetna, BCBS and other",[95,92,32,18,15]]];
const MOM = [
  { t:"Cash collected", v:"$2.39M", d:"+3.5% vs Sep", c:"#4C9FD1", bar:true, s:[1.7,1.65,1.55,1.75,1.85,1.92,1.98,2.02,2.08,2.15,2.2,2.39], note:"Payments posted in the month, all payers." },
  { t:"Days in A/R", v:"47 days", d:"No change vs Sep", c:"#1C2D42", s:[55,57,60,57,53,50,49,46,44,43,47,47], note:"Lower is better. Common target is under 40." },
  { t:"Share of A/R past 90 days", v:"19%", d:"No change vs Sep", c:"#F87D7C", s:[25,26,29,26,24,22,22,21,19,20,19,19], note:"Money most at risk of never being collected." },
  { t:"Initial denial rate", v:"9.6%", d:"−0.2 pts vs Sep", c:"#F5A25D", s:[12.4,12.9,14.4,13,12,11.4,10.9,10.6,10.3,10.1,9.8,9.6], note:"Share of claims denied on first adjudication." },
  { t:"Net collection rate", v:"96%", d:"+1 pts vs Sep", c:"#61AA6B", s:[91,91,89,92,93,93,94,94,94,95,95,96], note:"Collected as a share of what was collectible." },
  { t:"Appeal overturn rate", v:"60%", d:"+1 pts vs Sep", c:"#7C6BD6", s:[48,49,47,50,52,53,54,55,56,57,59,60], note:"Appeals that reversed the denial." },
];
const BAL = MONTHS.map((m,i)=>[300-i*1.2+(i%3),330-(i%4)*3,225-i*2,195-i*3.5,285-i*11.4]).map(a=>a.map(v=>Math.round(v)));
const PAYERS = [["Humana Medicare Advantage","$530K",31,12.8,58],["UnitedHealthcare","$499K",28,10.2,61],["Palmetto GBA (Medicare)","$572K",17,4.1,74],["Medicaid managed care","$412K",46,15.6,49],["Cigna HealthSpring","$191K",33,11.3,55],["Aetna, BCBS and other","$252K",29,9.4,60]];
const RISK = [["all","All at-risk"],["timely","Timely filing"],["adr","ADR response"],["appeal","Appeal window"],["aged","Aged past 120 days"],["noresp","No response in 90+ days"]];
const BUCKETS = [["7 days or less",0,7,"#CF1322"],["8–14 days",8,14,"#F5A25D"],["15–30 days",15,30,"#4C9FD1"],["31–60 days",31,60,"#91DCF7"]];
const k$ = (v) => v>=1e6 ? "$"+(v/1e6).toFixed(2)+"M" : v>=1000 ? "$"+Math.round(v/1000)+"K" : "$"+Math.round(v);
const full = (v) => "$"+Math.round(v).toLocaleString("en-US");
const SecT = ({children}) => <div style={{font:"500 16px/20px Roboto",color:"#2563eb",marginTop:14}}>{children}</div>;
const Sub = ({children}) => <div style={{font:"400 13px/18px Roboto",color:"#6A717D",margin:"4px 0 12px"}}>{children}</div>;
const box = { border:"1px solid #E8E9EA", borderRadius:9, background:"#fff", padding:"18px 28px", boxSizing:"border-box" };
const Legend = () => <div style={{display:"flex",gap:14,flexWrap:"wrap",margin:"4px 0 14px"}}>{AGE_L.map((l,i)=><span key={l} style={{display:"inline-flex",alignItems:"center",gap:6,font:"400 12px/16px Roboto",color:"#6A717D"}}><i style={{width:10,height:10,borderRadius:2,background:AGE_C[i]}}></i>{l}</span>)}</div>;

function Spark({ s, c, bar }) {
  const W=240,H=96,p=6, mn=Math.min(...s), mx=Math.max(...s), lo=bar?0:mn-(mx-mn)*.2, hi=mx+(mx-mn)*.15, X=i=>p+i*(W-2*p)/(s.length-1), Y=v=>H-14-(v-lo)/(hi-lo||1)*(H-24);
  return (
    <svg viewBox={"0 0 "+W+" "+(H+4)} style={{width:"100%",height:"auto",display:"block"}}>
      {bar ? s.map((v,i)=><rect key={i} x={X(i)-6} y={Y(v)} width={12} height={H-14-Y(v)} fill={c} opacity={i===s.length-1?1:.55} />)
           : <><polyline fill="none" stroke={c} strokeWidth="1.8" points={s.map((v,i)=>X(i)+","+Y(v)).join(" ")} />{s.map((v,i)=><circle key={i} cx={X(i)} cy={Y(v)} r={i===s.length-1?3.5:2} fill={i===s.length-1?c:"#fff"} stroke={c} strokeWidth="1.4" />)}</>}
      {[0,5,11].map(i=><text key={i} x={X(i)} y={H+2} textAnchor="middle" fontSize="8" fill="#8A94A6">{MONTHS[i]}</text>)}
    </svg>
  );
}
function StackCols() {
  const W=1100,H=300,pl=60,pb=28, tot=BAL.map(a=>a.reduce((x,y)=>x+y,0)), mx=3000, bw=56, gap=(W-pl-20-bw*12)/11, Y=v=>H-pb-v/mx*(H-pb-20);
  return (
    <svg viewBox={"0 0 "+W+" "+(H+4)} style={{width:"100%",height:"auto",display:"block"}}>
      {[0,1500,3000].map(t=><g key={t}><line x1={pl} x2={W-10} y1={Y(t)} y2={Y(t)} stroke="#EEF0F3" /><text x={pl-8} y={Y(t)+4} textAnchor="end" fontSize="11" fill="#6A717D">{t?("$"+(t/1000).toFixed(1)+"M"):"$0K"}</text></g>)}
      {BAL.map((a,i)=>{ let acc=0; const x=pl+10+i*(bw+gap); return <g key={i}>{a.map((v,j)=>{ const y0=Y(acc), y1=Y(acc+v); acc+=v; return <rect key={j} x={x} y={y1} width={bw} height={y0-y1} fill={AGE_C[j]} />; })}<text x={x+bw/2} y={H-8} textAnchor="middle" fontSize="11" fill="#6A717D">{MONTHS[i]}</text>{i===11 && <text x={x+bw/2} y={Y(tot[i])-6} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C2D42">{"$"+(tot[i]/1000).toFixed(1)+"M"}</text>}</g>; })}
    </svg>
  );
}

const RISK_LABELS = [["all","All at-risk"],["timely","Timely filing"],["adr","ADR response"],["appeal","Appeal window"],["aged","Aged past 120 days"],["noresp","No response in 90+ days"]];
function riskItemsOf(rows) {
  return rows.filter(r=>r.status!=="Resolved").map((r,i)=>({ r, left: 3+((i*11)%58), type: r.category==="ADR"?"adr":r.category==="Denied"?"appeal":r.category==="Underpaid"?"aged":(i%2?"noresp":"timely") }));
}
window.collRiskItems = (rows) => { const it = riskItemsOf(rows); return RISK_LABELS.map(([k,l]) => [k, l, it.filter(x=>k==="all"||x.type===k).map(x=>x.r)]); };
function CollectionsInsights({ rows, part }) {
  const [rOpen, setROpen] = useS(false), [risk, setRisk] = useS("all"), [tab, setTab] = useS("mom");
  const Stat = window.StatCard;
  const open = rows.filter(r=>r.status!=="Resolved");
  const items = riskItemsOf(rows);
  const inType = (t)=>items.filter(x=>t==="all"||x.type===t);
  const sum = (a)=>a.reduce((s,x)=>s+x.r.balance,0);
  const all = inType("all"), soon = all.filter(x=>x.left<=7);
  const sel = inType(risk), selMax = Math.max(1,...BUCKETS.map(([,lo,hi])=>sum(sel.filter(x=>x.left>=lo&&x.left<=hi))));
  const soon14 = sel.filter(x=>x.left<=14).length;
  const th = (a,al)=>({font:"400 12px/16px Roboto",color:"#6A717D",textAlign:al||"left",padding:"8px 0"});
  return (
    <div style={{display:"flex",flexDirection:"column",gap:0,paddingTop:6}}>
      {part==="risk" && <>
      <SecT>Collections - Deadline Risk - Claims At Risk</SecT>
      <Sub>{all.length} claims worth {full(sum(all))} could expire or age out. {soon.length} have 7 days or less. Timely filing limits differ by payor.</Sub>
      <div style={{...box,marginTop:14}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
          <div style={{minWidth:0}}>
            <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>Time left on deadlines</div>
            <Sub>Dollars by how soon the clock runs out. Claims with no deadline are not shown.</Sub>
          </div>
          <div style={{position:"relative",flexShrink:0}}>
            <button type="button" onClick={()=>setROpen(o=>!o)} style={{display:"inline-flex",alignItems:"center",gap:8,background:"#fff",border:"1px solid #d9d9d9",borderRadius:4,padding:"6px 12px",font:"400 13px/18px Roboto",color:"#1f2937",cursor:"pointer",whiteSpace:"nowrap"}}>
              {(RISK.find(x=>x[0]===risk)||[])[1]} · {inType(risk).length}<span style={{color:"#94a3b8",fontSize:9}}>▾</span>
            </button>
            {rOpen && <div style={{position:"absolute",top:"calc(100% + 4px)",right:0,zIndex:20,minWidth:240,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 8px 24px rgba(15,23,42,0.12)",padding:4}}>
              {RISK.map(([k,l])=>{ const on=risk===k; return (
                <div key={k} onClick={()=>{ setRisk(k); setROpen(false); }} onMouseEnter={e=>e.currentTarget.style.background="#f1f5f9"} onMouseLeave={e=>e.currentTarget.style.background=on?"#eef4fb":"transparent"} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,padding:"8px 12px",borderRadius:4,cursor:"pointer",background:on?"#eef4fb":"transparent",font:(on?500:400)+" 13px/18px Roboto",color:on?"#1677FF":"#1f2937"}}>
                  <span>{l}</span><span style={{color:"#6A717D",font:"400 12px/16px Roboto"}}>{String(inType(k).length).padStart(2,"0")} · {full(sum(inType(k)))}</span>
                </div>); })}
            </div>}
          </div>
        </div>
        {BUCKETS.map(([l,lo,hi,c])=>{ const b=sel.filter(x=>x.left>=lo&&x.left<=hi), v=sum(b); return (
          <div key={l} style={{display:"grid",gridTemplateColumns:"120px 1fr 90px 70px",gap:12,alignItems:"center",marginBottom:10,font:"400 13px/18px Roboto",color:"#3A424A"}}>
            <span style={{color:lo===0?"#CF1322":undefined}}>{l}</span>
            <div style={{height:14,background:"#EEF0F3",borderRadius:3,overflow:"hidden"}}><div style={{width:(v/selMax*100)+"%",height:"100%",background:c}}></div></div>
            <b style={{textAlign:"right",fontWeight:500}}>{full(v)}</b><span style={{color:"#8A94A6",fontSize:12}}>{b.length} {b.length===1?"claim":"claims"}</span>
          </div>); })}
      </div>

      </>}
      {part==="work" && (() => {
        const by = {}; rows.forEach(r => { const o = r.owner || "Unassigned"; (by[o] = by[o] || []).push(r); });
        const L = Object.keys(by).filter(o => o!=="Unassigned").map((o,i) => { const rs = by[o], n = rs.length, closed = rs.filter(r => r.status==="Resolved").length, op = n-closed, wk = Math.min(op, Math.round(op*(0.42+((i*13)%40)/100))), rec = rs.reduce((x,r) => x+(r.paidAmt||0), 0), over = rs.filter(r => r.status!=="Resolved" && r.fuOff<0).length; return { o, n, closed, wk, nw:op-wk, rec, over, touch:closed+wk, acts:closed*3+wk*2+((i*7)%9) }; }).sort((a,b) => b.touch-a.touch);
        const tot = (k) => L.reduce((x,c) => x+c[k], 0), mx = Math.max(1, ...L.map(c => c.n)), pc = (a,b) => b ? Math.round(a/b*100)+"%" : "—";
        const seg = [["Closed","closed","#55996A"],["Worked, still open","wk","#4F93C2"],["Not yet worked","nw","#E1E5EA"]];
        return <>
        <SecT>Collector Activity</SecT>
        <Sub>How much of each collector's assigned work has been touched. Worked means a note, follow-up date or status change was saved.</Sub>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4, minmax(0,1fr))",gap:9}}>
          {Stat && [["Assigned Claims",String(tot("n"))],["Worked",String(tot("touch"))+" ("+pc(tot("touch"),tot("n"))+")"],["Closed",String(tot("closed"))],["Recovered",full(tot("rec"))]].map(([l,v]) => <div key={l} style={{display:"flex"}}><Stat label={l} value={v} fill /></div>)}
        </div>
        <div style={{...box,marginTop:14}}>
          <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>Work done by collector</div>
          <div style={{display:"flex",gap:14,flexWrap:"wrap",margin:"4px 0 14px"}}>{seg.map(([l,,c]) => <span key={l} style={{display:"inline-flex",alignItems:"center",gap:6,font:"400 12px/16px Roboto",color:"#3A424A"}}><i style={{width:10,height:10,borderRadius:2,background:c}}></i>{l}</span>)}</div>
          {L.map(c => <div key={c.o} style={{display:"grid",gridTemplateColumns:"170px 1fr 120px",gap:12,alignItems:"center",marginBottom:10,font:"400 13px/18px Roboto",color:"#3A424A"}}>
            <span style={{fontWeight:500,color:"#1f2937"}}>{c.o}</span>
            <div style={{display:"flex",height:20,width:(c.n/mx*100)+"%",minWidth:60,borderRadius:3,overflow:"hidden"}}>{seg.map(([l,k,col]) => c[k]>0 && <div key={k} title={l+": "+c[k]} style={{width:(c[k]/c.n*100)+"%",background:col}}></div>)}</div>
            <span style={{textAlign:"right",color:"#6A717D",font:"400 12px/16px Roboto"}}>{c.touch} of {c.n} worked</span>
          </div>)}
        </div>
        <div style={{...box,marginTop:14}}>
          <div style={{font:"500 15px/20px Roboto",color:"#1f2937",marginBottom:8}}>Collector summary</div>
          <div style={{display:"grid",gridTemplateColumns:"minmax(150px,1.6fr) repeat(6, minmax(80px,1fr))",columnGap:12,alignItems:"center"}}>
            {["Collector","Assigned","Worked","Closed","Overdue","Activities","Recovered"].map((h,i) => <div key={h} style={th(h,i?"right":"left")}>{h}</div>)}
            {L.map(c => <React.Fragment key={c.o}>
              <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"500 13px/18px Roboto",color:"#1f2937"}}>{c.o}</div>
              {[c.n, pc(c.touch,c.n), c.closed, c.over, c.acts, full(c.rec)].map((x,i) => <div key={i} style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 13px/18px Roboto",textAlign:"right",color:i===3&&c.over>0?"#CF1322":undefined}}>{x}</div>)}
            </React.Fragment>)}
          </div>
        </div>
        </>; })()}
      {part==="aging" && <>
      <SecT>A/R Aging Metrics</SecT>
      <Sub>19% of open A/R is past 90 days. Neos works the receivable; HCHB stays the record of truth and receives a write-back every night.</Sub>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4, minmax(0,1fr))",gap:9}}>
        {Stat && [["Open A/R","$2,456K"],["Days in A/R","47"],["Past 90 Days","19%"],["Expected In Next 14 Days","$418K"]].map(([l,v])=><div key={l} style={{display:"flex"}}><Stat label={l} value={v} fill /></div>)}
      </div>
      <div style={{...box,marginTop:14}}>
        <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>Aging by payor</div>
        <Legend />
        {PAYER_AGING.map(([n,a])=>{ const t=a.reduce((x,y)=>x+y,0); return (
          <div key={n} style={{display:"grid",gridTemplateColumns:"190px 1fr 70px",gap:12,alignItems:"center",marginBottom:10,font:"400 13px/18px Roboto",color:"#3A424A"}}>
            <span>{n}</span>
            <div style={{display:"flex",height:20,width:(t/600*100)+"%",minWidth:60}}>{a.map((v,i)=><div key={i} title={AGE_L[i]+": $"+v+"K"} style={{width:(v/t*100)+"%",background:AGE_C[i]}}></div>)}</div>
            <b style={{textAlign:"right",fontWeight:500}}>{"$"+t+"K"}</b>
          </div>); })}
      </div>
      <div style={{...box,marginTop:14}}>
        <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>Neos A/R against HCHB</div>
        <Sub>The two will not match to the dollar. Payments land and notes post at different times. This shows the gap and why it exists.</Sub>
        {[["Neos open A/R","$2,456,000"],["HCHB A/R (record of truth)","$2,431,000"]].map(([l,v])=><div key={l} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 13px/18px Roboto",color:"#3A424A"}}><span>{l}</span><span>{v}</span></div>)}
        <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderTop:"1px solid #EEF0F3"}}><div><div style={{font:"500 13px/18px Roboto",color:"#1f2937"}}>Difference</div><div style={{font:"400 12px/16px Roboto",color:"#6A717D"}}>$19,000 paid after the last write-back · $6,000 resolved in Neos, posting in HCHB tonight</div></div><b style={{font:"500 13px/18px Roboto"}}>$25,000</b></div>
      </div>

      </>}
      {part==="cash" && <>
      <SecT>Cash and Performance</SecT>
      <Sub>Cash collected rose 3.5% in October. Days in A/R held at 47. Twelve months of sample data.</Sub>
      <div style={{display:"flex",gap:4,borderBottom:"1px solid #E8E9EA",marginBottom:14}}>
        {[["mom","Month Over Month"],["bal","Balances"],["pay","Payers"]].map(([k,l])=><button key={k} type="button" onClick={()=>setTab(k)} style={{background:"transparent",border:"none",borderBottom:"2px solid "+(tab===k?"#1677FF":"transparent"),marginBottom:-1,padding:"8px 14px",cursor:"pointer",font:(tab===k?500:400)+" 14px/18px Roboto",color:tab===k?"#1677FF":"#6A717D"}}>{l}</button>)}
      </div>
      {tab==="mom" && <div style={{display:"grid",gridTemplateColumns:"repeat(3, minmax(0,1fr))",gap:14}}>
        {MOM.map(m=>(
          <div key={m.t} style={{...box,padding:"14px 18px"}}>
            <div style={{font:"500 14px/18px Roboto",color:"#1f2937"}}>{m.t}</div>
            <div style={{display:"flex",alignItems:"baseline",gap:8,margin:"6px 0"}}><b style={{font:"500 24px/30px Roboto",color:"#1C2D42"}}>{m.v}</b><span style={{font:"400 11px/14px Roboto",color:"#6A717D"}}>{m.d}</span></div>
            <Spark s={m.s} c={m.c} bar={m.bar} />
            <div style={{font:"400 11px/15px Roboto",color:"#6A717D",marginTop:4}}>{m.note}</div>
          </div>))}
      </div>}
      {tab==="bal" && <>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4, minmax(0,1fr))",gap:9}}>
          {Stat && [["Open Balance, Oct","$2,456K"],["Change Vs Sep","−$3K"],["Change Vs Nov 2025","−$54K"],["Past 120 Days, Oct","$160K"]].map(([l,v])=><div key={l} style={{display:"flex"}}><Stat label={l} value={v} fill /></div>)}
        </div>
        <div style={{...box,marginTop:14}}>
          <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>Open A/R by age, month by month</div>
          <Legend /><StackCols />
          <div style={{font:"400 12px/16px Roboto",color:"#6A717D",marginTop:6}}>The oldest bucket shrank from $285K in January to $160K in October while the newest bucket grew. That pattern means older claims are being worked down, not just ageing out.</div>
        </div>
      </>}
      {tab==="pay" && <div style={box}>
        <div style={{font:"500 15px/20px Roboto",color:"#1f2937"}}>How each payor behaves</div>
        <Sub>Slow payors and high denial rates point to where collection effort and upstream fixes pay off most.</Sub>
        <div style={{display:"grid",gridTemplateColumns:"minmax(160px,1.4fr) 90px 130px minmax(160px,2fr) 60px 110px",columnGap:16,alignItems:"center"}}>
          {["Payor","Balance","Avg days to pay","Initial denial rate","","Appeal overturn"].map((h,i)=><div key={i} style={th(h,i===1||i===2||i===5?"right":"left")}>{h}</div>)}
          {PAYERS.map(([n,b,d,dr,ap])=><React.Fragment key={n}>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"500 13px/18px Roboto",color:"#1f2937"}}>{n}</div>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 13px/18px Roboto",textAlign:"right"}}>{b}</div>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 13px/18px Roboto",textAlign:"right",color:d>40?"#CF1322":undefined}}>{d}</div>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3"}}><div style={{height:6,background:"#EEF0F3",borderRadius:3,overflow:"hidden"}}><div style={{width:(dr/16*100)+"%",height:"100%",background:dr>10?"#F87D7C":"#4C9FD1"}}></div></div></div>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 12px/18px Roboto"}}>{dr}%</div>
            <div style={{padding:"10px 0",borderTop:"1px solid #EEF0F3",font:"400 13px/18px Roboto",textAlign:"right"}}>{ap}%</div>
          </React.Fragment>)}
        </div>
      </div>}
      </>}
    </div>
  );
}
window.CollectionsInsights = CollectionsInsights;
window.CollectionsSection = CollectionsSection;
})();
