
// CDM · VPOC Evaluation — mirrors the Notifications View: filter strip, title + clickable
// VPOC Status summary (top right) with the AT Status row beneath, grid table, review mode.
const { useState: useVPE, useEffect: useVPEE, useRef: useVPER } = React;

// id, name, mrn, branch, episode, stage, oasisType, oasisDate, evalInit, at, vpoc, ehr{note,disc,stage}, reason
const _VP = [
  ["v1","Marvin Mckinney","01500017797001","BC001","12345","Start of Care Eval","SOC","10/19/26","10/20/26","thumb","approved",["success","na","success"]],
  ["v2","Esther Howard","01500017797007","BC002","12736","Recert Eval","Recertification","10/20/26","10/21/26","thumb","approved",["na","na","success"]],
  ["v3","Cameron Williamson","01500017797005","BC001","12345","Start of Care Eval","SOC","10/21/26","10/22/26","hourglass","pending",["success","na","pending"]],
  ["v4","Darrell Steward","01500017797003","BC003","12789","ROC Eval","ROC","10/21/26","10/22/26","warning","exception",["failed","na","pending"],"Unable to add Coordination Note in HCHB"],
  ["v6","Floyd Miles","01500017797006","BC002","12567","Start of Care Eval","SOC","10/23/26","10/24/26","thumb","exception",["dash","success","dash"]],
  ["v15","Marvin Mckinney","01500017797001","BC001","12098","Recert Eval","Recertification","08/18/26","08/19/26","thumb","approved",["success","na","success"]],
  ["v16","Cameron Williamson","01500017797005","BC001","12102","Recert Eval","Recertification","08/22/26","08/23/26","warning","exception",["success","failed","na"],"Discrepancy between VPOC and OASIS"],
  ["v17","Floyd Miles","01500017797006","BC002","12301","ROC Eval","ROC","09/02/26","09/03/26","thumb","approved",["success","na","success"]],
];
const vpePad = n => String(n).padStart(2,"0");
const VPE_PAYORS = ["Medicare","Humana MA","Aetna MA","Medicaid","BCBS","Medicare","Humana MA"];
const VPE_WAIT = { v3:1, v10:1 };
const VPE_CODES = { "SOC":["RN00","PSY00","PT00"], "Recertification":["RN02","RN03","RN04","RN05","CCRN02","CCRN03","CCRN04","CCRN05","PT03","PT04","PT05"], "ROC":["RN15","CCRN15","PSY15","PT15"] };
const vpeAdd = (s,n)=>{ const [m,d,y]=s.split("/").map(Number); const x=new Date(2000+y,m-1,d+n); return vpePad(x.getMonth()+1)+"/"+vpePad(x.getDate())+"/"+String(x.getFullYear()).slice(2); };
const VPE_ROWS = _VP.map((r,i)=>({ visitCode:VPE_CODES[r[6]][i%VPE_CODES[r[6]].length], payor:VPE_PAYORS[i%VPE_PAYORS.length], atSub: VPE_WAIT[r[0]]?"Wait":"",  id:r[0], name:r[1], mrn:r[2], branchId:r[3], episodeId:r[4], stageName: r[6]==="ROC" ? "Review ROC Evaluation Documentation" : "Review Evaluation Documentation", oasisType:r[6], oasisDate:r[7], evalInitDate:r[8], at:r[9], vpoc:r[10], ehr:{ note:r[11][0], disc:r[11][1], stage:r[11][2] }, atReason:r[12]|| (VPE_WAIT[r[0]] ? "Waiting for practitioner response" : r[9]==="hourglass" ? "Awaiting VPOC approval in HCHB" : ""), approvalDate: r[10]==="approved" ? (()=>{ const [m,d,y]=r[8].split("/").map(Number); const x=new Date(2000+y,m-1,d+1); return vpePad(x.getMonth()+1)+"/"+vpePad(x.getDate())+"/"+String(x.getFullYear()).slice(2); })() : "" }));
VPE_ROWS.forEach(r=>{ if(r.at!=="warning") return; const tech={v13:"Unable to open VPOC note in HCHB - session timed out",v16:"HCHB login failed during note extraction"}[r.id]; if(tech){ r.atReason=tech; r.naGroup="failed"; } else r.naGroup="terminated"; r.naReason=r.atReason||"Reason not recorded"; });
const vpeDt = s=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(s||""); return m?new Date(2000+ +m[3],+m[1]-1,+m[2]):null; };
VPE_ROWS.forEach((r,i)=>{ if(r.vpoc==="exception") r.statusUpdated = vpeAdd(r.evalInitDate, 2 + (i%4)); const a = vpeDt(r.evalInitDate), b = vpeDt(r.vpoc==="exception" ? r.statusUpdated : r.approvalDate); r.respAging = (a && b) ? Math.max(0, Math.round((b-a)/864e5)) : null; });
VPE_ROWS.forEach(r=>{ r.respAgingCalc=r.respAging; if(r.id==="v3") r.respAging=1; if(r.respAging==null){ const pe=VPE_ROWS.map(x=>vpeDt(x.evalInitDate)).filter(Boolean), a=vpeDt(r.evalInitDate); r.respAging = a ? Math.max(0, Math.round((Math.max(...pe)-a)/864e5)) : null; } if(r.name==="Marvin Mckinney") r.ehr={...r.ehr,note:"dash"}; });
const vpeNA = (rows)=>{ const b={terminated:{},failed:{}}; rows.filter(r=>r.at==="warning"&&r.naGroup).forEach(r=>{ b[r.naGroup][r.naReason]=(b[r.naGroup][r.naReason]||0)+1; }); const p=o=>Object.keys(o).map(k=>[k,o[k]]).sort((x,y)=>y[1]-x[1]); return { manualReasons:[], termReasons:p(b.terminated), failReasons:p(b.failed) }; };
if (typeof window !== "undefined") window.VPOC_EVAL_ROWS = VPE_ROWS;

const vpeIcon = (k, fb) => (typeof window !== "undefined" && window.__resources && window.__resources[k]) || fb;
const VPE_DASH = <span style={{color:"#cbd5e1"}}>—</span>;
const VPE_AT_MAP = { completed:"thumb", warning:"warning", inprogress:"hourglass" };
const VPE_AT_ITEMS = [
  { id:"completed",  label:"Completed",       kind:"thumb" },
  { id:"warning",    label:"Needs Attention", kind:"warning", num:"#d97706" },
  { id:"inprogress", label:"In Progress",     kind:"hourglass" },
];
const VPE_STATUS = {
  approved:  { bg:"#f0fdf4", bd:"#16a34a", c:"#16a34a", label:"Approved" },
  pending:   { bg:"#eaf2f8", bd:"#3f7ba8", c:"#3f7ba8", label:"Pending" },
  exception: { bg:"#fff1f0", bd:"#dc2626", c:"#dc2626", label:"Exception" },
};
const VPE_BIZ = [
  { id:"all",       label:"All Records", color:"#64748b" },
  { id:"approved",  label:"Approved",    color:"#16a34a" },
  { id:"pending",   label:"Pending",     color:"#3f7ba8" },
  { id:"exception", label:"Exception",   color:"#dc2626" },
];

function VPEATIcon({ kind, reason, sub, tip, notitle }) {
  const [pos, setPos] = useVPE(null);
  const label = kind==="thumb"?"Completed":kind==="warning"?"Needs Attention":sub==="Wait"?"Wait":"In Progress";
  const inner = <VPEATIconBase kind={kind} reason={reason} sub={sub} notitle={notitle} />;
  if (!tip || !reason) return inner;
  return (
    <span style={{display:"inline-flex"}} onMouseEnter={e=>{ const b=e.currentTarget.getBoundingClientRect(); setPos({x:b.left+b.width/2,y:b.bottom+6,up:window.innerHeight-b.bottom<90}); if(window.innerHeight-b.bottom<90) setPos({x:b.left+b.width/2,y:b.top-6,up:true}); }} onMouseLeave={()=>setPos(null)}>
      {inner}
      {pos && ReactDOM.createPortal(<div style={{position:"fixed",left:pos.x,top:pos.y,transform:pos.up?"translate(-50%,-100%)":"translateX(-50%)",zIndex:1100,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 6px 18px rgba(15,23,42,0.14)",padding:"8px 12px",maxWidth:280,pointerEvents:"none"}}>
        <div style={{font:"500 12px/16px Roboto",color:"#0f172a"}}>{label}</div>
        <div style={{font:"400 12px/16px Roboto",color:"#475569",marginTop:2}}>Failed: {reason}</div>
      </div>, document.body)}
    </span>
  );
}
function VPEATIconBase({ kind, reason, sub, notitle }) {
  const st = {width:18,height:18,objectFit:"contain"};
  if (kind==="thumb")     return <img title="Completed" alt="Completed" src={vpeIcon("atCompleted","icons/at-completed.png")} style={st} />;
  if (kind==="warning")   return <img alt="Needs Attention" src={vpeIcon("atNeedsAttention","icons/at-needs-attention.png")} style={st} />;
  if (kind==="hourglass" && sub==="Wait") return <img title={notitle ? undefined : "Wait"} alt="Wait" src={vpeIcon("atInProgress","icons/at-in-progress.png")} style={st} />;
  if (false) return <svg role="img" aria-label="In Progress - Wait" width="18" height="18" viewBox="0 0 18 18" style={{flex:"none"}}><title>In Progress - Wait</title><circle cx="9" cy="9" r="7.5" fill="#fff" stroke="#d97706" strokeWidth="1.5"/><path d="M9 4.8V9l2.8 1.8" fill="none" stroke="#d97706" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (kind==="hourglass") return <img title={notitle ? undefined : sub ? "In Progress - "+sub : "In Progress"} alt="In Progress" src={vpeIcon("atInProgress","icons/at-in-progress.png")} style={st} />;
  return VPE_DASH;
}

function VPEStatusPill({ kind }) {
  const d = VPE_STATUS[kind]; if (!d) return VPE_DASH;
  return <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"4px 10px",borderRadius:4,background:d.bg,border:`1px solid ${d.bd}`,color:d.c,font:"500 11px/16px Roboto",whiteSpace:"nowrap",minWidth:96,boxSizing:"border-box"}}>{d.label}</span>;
}

const VPE_EHR_STAGES = [["note","Missing VPOC Note"],["disc","Discrepancy Note"],["stage","Stage Complete Status"]];
const VPE_EHR_ST = { na:{ c:"#94a3b8", l:"NA" }, success:{ c:"#16a34a", l:"Success" }, failed:{ c:"#dc2626", l:"Failed" }, pending:{ c:"#94a3b8", l:"Pending" } };
function VPEEhrSync({ ehr: raw, inprog }) {
  const [pos, setPos] = useVPE(null);
  const ehr = { ...raw };
  VPE_EHR_STAGES.forEach(([k])=>{ if(ehr[k]==="na") ehr[k]="dash"; });
  if (raw.note==="failed") { ehr.disc="dash"; ehr.stage="dash"; }
  else if (inprog) VPE_EHR_STAGES.forEach(([k])=>{ if(ehr[k]==="na") ehr[k]="dash"; });
  const vals = VPE_EHR_STAGES.map(([k])=>ehr[k]);
  const all = vals.some(v=>v==="success") && vals.every(v=>v==="success"||v==="na"||v==="dash"), anyFail = vals.some(v=>v==="failed"), dash = !all && !anyFail;
  const icon = all
    ? <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.2 8.6 L6.3 11.7 L12.8 5.2" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
    : anyFail
    ? <svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 4 L12 12 M12 4 L4 12" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round"/></svg>
    : <span style={{color:"#94a3b8",font:"500 12px/16px Roboto"}}>—</span>;
  return (
    <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:28,height:24,cursor:"default"}}
      onMouseEnter={e=>{ const b=e.currentTarget.getBoundingClientRect(); setPos(window.innerHeight-b.bottom<180 ? { x:b.left+b.width/2, y:b.top-6, up:true } : { x:b.left+b.width/2, y:b.bottom+6 }); }}
      onMouseLeave={()=>setPos(null)}>
      {icon}
      {pos && ReactDOM.createPortal(
        <div style={{position:"fixed",left:pos.x,top:pos.y,transform:pos.up?"translate(-50%,-100%)":"translateX(-50%)",zIndex:1100,background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,boxShadow:"0 6px 18px rgba(15,23,42,0.14)",padding:"10px 12px",minWidth:230,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none",whiteSpace:"nowrap"}}>
          <span style={{font:"500 12px/16px Roboto",color:"#0f172a"}}>EHR Sync</span>
          {VPE_EHR_STAGES.map(([k,l])=>{ const st = VPE_EHR_ST[ehr[k]]; return (
            <div key={k} style={{display:"flex",alignItems:"center",gap:8,font:"400 12px/16px Roboto",color:"#333"}}>
              <span style={{flex:1}}>{l}</span>
              {!st || ehr[k]==="dash" || (dash && ehr[k]!=="success" && ehr[k]!=="na") ? <span style={{font:"500 12px/14px Roboto",color:"#94a3b8"}}>—</span> : <span style={{display:"inline-flex",alignItems:"center",gap:5,font:"500 11px/14px Roboto",color:st.c}}><span style={{width:7,height:7,borderRadius:"50%",background:st.c}}></span>{st.l}</span>}
            </div>
          ); })}
        </div>, document.body
      )}
    </span>
  );
}

function VPEChip({ label, onRemove }) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:10,background:"#f4f6f9",border:"1px solid #d8dee6",borderRadius:6,padding:"6px 10px",font:"400 12px/16px Roboto",color:"#334155",whiteSpace:"nowrap",flexShrink:0}}>
      {label}
      <button type="button" title="Remove filter" onClick={onRemove} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",color:"#64748b",fontSize:13,lineHeight:1,cursor:"pointer",padding:0}}>✕</button>
    </span>
  );
}

const VPE_FILTER_FIELDS = [
  { key:"branchId",  label:"Branch" },
  { key:"stageName", label:"HCHB Stage Name" },
  { key:"oasisType", label:"OASIS Type" },
  { key:"oasisDate", label:"OASIS Date" },
  { key:"visitCode", label:"Visit Code" },
];

function VPEFilterBar({ chips, datePicker, fieldFilters, onFieldFilters, onClearAll, searchValue, onSearch }) {
  const [open, setOpen] = useVPE(false);
  const [dpOpen, setDpOpen] = useVPE(false);
  const dref = useVPER(null);
  useVPEE(()=>{ if(!dpOpen) return; const h=(e)=>{ if(dref.current && !dref.current.contains(e.target)) setDpOpen(false); }; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h); },[dpOpen]);
  const DP = typeof window !== "undefined" && window.DatePicker;
  const FP = typeof window !== "undefined" && window.FilterPopover;
  const labelOf = (k) => (VPE_FILTER_FIELDS.find(f=>f.key===k) || {}).label || k;
  const fieldTags = [];
  (fieldFilters||[]).forEach(f => f.values.forEach(v => fieldTags.push({
    id:`${f.field}:${v}`, label:`${labelOf(f.field)}: ${v}`,
    onRemove: () => onFieldFilters(fieldFilters.map(x => x.field===f.field ? {...x, values:x.values.filter(y=>y!==v)} : x).filter(x=>x.values.length)),
  })));
  return (
    <div style={{background:"#eef4fb",borderBottom:"1px solid #e2e8f0",padding:"10px 24px",display:"flex",alignItems:"center",gap:14,flexWrap:"nowrap"}}>
      <div style={{position:"relative",flexShrink:0}} ref={dref}>
        <button type="button" onClick={()=>setDpOpen(v=>!v)} style={{background:"#fff",border:"1px solid #d8d8d8",borderRadius:4,padding:"5px 12px",font:"400 12px/16px Roboto",color:"#0f172a",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:8,whiteSpace:"nowrap"}}>
          {`Evaluation Init Date : ${datePicker.value ? datePicker.value.start + " – " + datePicker.value.end : "All"}`}
          <span style={{color:"#94a3b8",fontSize:9}}>▾</span>
        </button>
        {dpOpen && DP && <DP value={datePicker.value} available={datePicker.available} onChange={(d)=>{ datePicker.onChange(d); setDpOpen(false); }} />}
      </div>
      <div style={{position:"relative",flexShrink:0}}>
        <button type="button" onClick={()=>setOpen(v=>!v)} style={{background:"transparent",border:"none",cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:6,padding:"5px 4px",whiteSpace:"nowrap"}}>
          <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:14,height:14,borderRadius:"50%",background:"#2563eb",color:"#fff",fontSize:10,fontWeight:600,lineHeight:1}}>+</span>
          Add More Filters
        </button>
        {open && FP && <FP fields={VPE_FILTER_FIELDS} rows={VPE_ROWS} initial={fieldFilters} onApply={(f)=>{ onFieldFilters(f); setOpen(false); }} onClose={()=>setOpen(false)} />}
      </div>
      <div className="chip-scroll" style={{display:"flex",alignItems:"center",gap:14,flexWrap:"nowrap",overflowX:"auto",flex:"1 1 auto",minWidth:0}}>
        {chips.map(c => <VPEChip key={c.id} label={c.label} onRemove={c.onRemove} />)}
        {fieldTags.map(t => <VPEChip key={t.id} label={t.label} onRemove={t.onRemove} />)}
      </div>
      {(chips.length + fieldTags.length) > 0 && (
        <button type="button" onClick={onClearAll} style={{background:"transparent",border:"none",cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",padding:"5px 4px",flexShrink:0,whiteSpace:"nowrap"}}>Clear all</button>
      )}
      <div style={{position:"relative",flexShrink:0}}>
        <img src={vpeIcon("searchIcon","icons/search.svg")} alt="search" style={{width:14,height:14,objectFit:"contain",position:"absolute",left:10,top:"50%",transform:"translateY(-50%)"}} />
        <input type="text" value={searchValue} onChange={e=>onSearch(e.target.value)} placeholder="Search Patient, MRN, Episode ID" style={{width:240,background:"#fff",border:"1px solid #93c5e8",borderRadius:6,padding:"6px 12px 6px 32px",font:"400 12px/16px Roboto",color:"#0f172a",outline:"none"}} />
      </div>
    </div>
  );
}

function VPETitleCluster() {
  return (
    <div>
      <div style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>VPOC Evaluation</div>
      <div style={{font:"400 12px/18px Roboto",color:"#94a3b8",marginTop:6}}>Status Summary of Verbal Plan of Care Evaluations</div>
    </div>
  );
}

function VPEStatusStrip({ activeStatus, onPick, counts, highlight }) {
  return (
    <div style={{display:"flex",alignItems:"stretch",border:"1px solid #e2e8f0",borderRadius:8,background:"#fff"}}>
      <div style={{padding:"14px 16px",background:"#f8fafc",borderRight:"1px solid #e2e8f0",display:"flex",flexDirection:"column",alignItems:"flex-start",justifyContent:"center",font:"500 13px/18px Roboto",color:"#333333",flexShrink:0,letterSpacing:"0.01em",borderRadius:"8px 0 0 8px"}}>
        <span>VPOC</span><span>Status</span>
      </div>
      <div style={{display:"flex",alignItems:"flex-start"}}>
        {VPE_BIZ.map(st=>{
          const active = activeStatus===st.id;
          const dim = activeStatus ? !active : !!(highlight && st.id!=="all" && !highlight.has(st.id));
          return (
            <div key={st.id} role="button" onClick={()=>onPick(active||st.id==="all"?null:st.id)}
              style={{flex:"0 0 auto",width:118,boxSizing:"border-box",padding:"10px 16px 12px",cursor:"pointer",opacity:(dim&&st.id!=="all")?0.35:1,transition:"opacity .12s, background .12s",background:active?"#f8fafc":"transparent"}}
              onMouseEnter={e=>{ if(!active&&!dim) e.currentTarget.style.background="#fafbfc"; }}
              onMouseLeave={e=>{ if(!active) e.currentTarget.style.background="transparent"; }}>
              <div style={{height:3,borderRadius:2,background:st.color,opacity:active?1:0.85,marginBottom:8,marginLeft:-9,marginRight:-9}}></div>
              <div style={{font:"400 12px/16px Roboto",color:(dim&&st.id==="all")?"#b0b0b0":"#333333",whiteSpace:"nowrap"}}>{st.label}</div>
              <div style={{font:"600 18px/22px Roboto",color:(dim&&st.id==="all")?"#b0b0b0":"#0f172a",marginTop:4}}>{vpePad(counts[st.id]||0)}</div>
              {activeStatus && st.id==="all" && (
                <button type="button" onClick={e=>{ e.stopPropagation(); onPick(null); }} style={{marginTop:4,background:"transparent",border:"none",padding:0,cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:4}}><span style={{fontSize:11,lineHeight:1}}>↻</span>Reset</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VPEATRow({ atCounts, atFilter, onFilter, highlight, naRows, naReasons, onNaReasons }) {
  const [menu, setMenu] = useVPE(false);
  const [ipMenu, setIpMenu] = useVPE(false);
  const rootRef = useVPER(null);
  useVPEE(()=>{ if(!menu && !ipMenu) return; const h=(e)=>{ if(rootRef.current && !rootRef.current.contains(e.target)){ setMenu(false); setIpMenu(false); } }; document.addEventListener("mousedown",h); return ()=>document.removeEventListener("mousedown",h); },[menu,ipMenu]);
  const NAMenu = typeof window!=="undefined" && window.ARVNeedsAttentionMenu;
  const na = vpeNA(naRows||[]);
  const naEmpty = !na.termReasons.length && !na.failReasons.length;
  const items = [VPE_AT_ITEMS[0], VPE_AT_ITEMS[1], { id:"inall", label:"In Progress", kind:"hourglass" }];
  return (
    <div ref={rootRef} style={{display:"flex",alignItems:"center",font:"400 13px/16px Roboto",color:"#333333",position:"relative"}}>
      <span style={{color:"#94a3b8",marginRight:12}}>Automation (AT) Status :</span>
      {items.map((it,i)=>{
        const active = it.id==="inall" ? (atFilter==="inall"||atFilter==="inprogress"||atFilter==="wait") : atFilter===it.id;
        const dim = atFilter ? !active : !!(highlight && !highlight.has(it.id));
        return (
          <React.Fragment key={it.id}>
            {i>0 && <span style={{width:1,height:18,background:"#e2e8f0",margin:"0 12px"}}></span>}
            <button type="button" onClick={()=>onFilter(active?null:it.id)} title={`Filter: ${it.label}`}
              style={{background:"transparent",border:"none",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:8,padding:"2px 6px",borderRadius:4,opacity:dim?0.4:1,transition:"opacity .12s"}}>
              <VPEATIcon kind={it.kind} sub={it.sub} />
              <span style={{color:"#0f172a",fontSize:14}}>{it.label}</span>
              {it.id==="warning" && naReasons && naReasons.length
                ? <span style={{display:"inline-flex",alignItems:"center",gap:7,background:"#FBF3DE",borderRadius:8,padding:"2px 10px"}}><span style={{font:"600 13px/16px Roboto",color:"#5c5c5c"}}>{vpePad(atCounts[it.id]||0)}</span></span>
                : <span style={{fontWeight:600,color:it.num||"#0f172a"}}>{vpePad(atCounts[it.id]||0)}</span>}
            </button>
            {it.id==="inall" && (
              <span title="In Progress breakdown" onClick={()=>setIpMenu(m=>!m)} style={{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#2563eb",marginLeft:2}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 8 L19 8 L12 17 Z" fill="currentColor" /></svg>
              </span>
            )}
            {it.id==="warning" && (
              <span title="Sub-status breakdown" onClick={()=>setMenu(m=>!m)} style={{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#2563eb",marginLeft:2}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 8 L19 8 L12 17 Z" fill="currentColor" /></svg>
              </span>
            )}
          </React.Fragment>
        );
      })}
      {ipMenu && <VPEIPMenu atCounts={atCounts} atFilter={atFilter} onApply={f=>{ onFilter(f); setIpMenu(false); }} onClose={()=>setIpMenu(false)} />}
      {menu && NAMenu && (naEmpty
        ? <div style={{position:"absolute",top:"100%",right:0,marginTop:8,zIndex:60,width:280,background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,boxShadow:"0 8px 24px rgba(15,23,42,.14)",padding:"18px 16px",font:"400 13px/18px Roboto",color:"#64748b",textAlign:"center",whiteSpace:"normal"}}>No Needs Attention records for the current selection.</div>
        : <NAMenu na={na} selectedReasons={naReasons} noteOverrides={{ terminated:"Business Exception", failed:"Technical Exception" }}
            onApply={(sel)=>{ onNaReasons && onNaReasons(sel && sel.length ? sel : null); if(sel&&sel.length&&atFilter!=="warning") onFilter("warning"); setMenu(false); }}
            onClose={()=>setMenu(false)} />)}
    </div>
  );
}

function VPEIPMenu({ atCounts, atFilter, onApply, onClose }) {
  const init = atFilter==="inall" ? {inprogress:true,wait:true} : atFilter==="inprogress" ? {inprogress:true} : atFilter==="wait" ? {wait:true} : {inprogress:true,wait:true};
  const [s,setS] = useVPE(init);
  const opts = [{id:"inprogress",label:"In Progress"},{id:"wait",label:"Wait"}];
  const all = opts.every(o=>s[o.id]);
  const Cb = ({on,onClick}) => <span role="checkbox" aria-checked={on} onClick={onClick} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:"1px solid "+(on?"#1677FF":"#d8d8d8"),borderRadius:3,background:on?"#1677FF":"#fff",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,flex:"none"}}>{on?"✓":""}</span>;
  const apply = ()=>{ const a=!!s.inprogress,b=!!s.wait; onApply(a&&b?"inall":a?"inprogress":b?"wait":null); };
  return (
    <div style={{position:"absolute",top:"100%",right:0,marginTop:8,zIndex:60,width:260,background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,boxShadow:"0 8px 24px rgba(15,23,42,.14)",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderBottom:"1px solid #eef0f3"}}>
        <Cb on={all} onClick={()=>setS(all?{}:{inprogress:true,wait:true})} />
        <span onClick={()=>setS(all?{}:{inprogress:true,wait:true})} style={{font:"500 14px/18px Roboto",color:"#1677FF",cursor:"pointer"}}>Select All /Unselect All</span>
      </div>
      <div style={{padding:"6px 16px"}}>
        {opts.map(o=>(
          <div key={o.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0"}}>
            <Cb on={!!s[o.id]} onClick={()=>setS(m=>({...m,[o.id]:!m[o.id]}))} />
            <span style={{flex:1,font:"500 14px/18px Roboto",color:"#1f2937"}}>{o.label}</span>
            <span style={{font:"500 14px/18px Roboto",color:"#d97706"}}>{vpePad(atCounts[o.id]||0)}</span>
          </div>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:16,padding:"12px 16px",borderTop:"1px solid #eef0f3"}}>
        <button type="button" onClick={onClose} style={{border:"none",background:"transparent",font:"400 14px/18px Roboto",color:"#64748b",cursor:"pointer"}}>Cancel</button>
        <button type="button" onClick={apply} style={{border:"none",borderRadius:4,background:"#1677FF",color:"#fff",font:"500 14px/18px Roboto",padding:"8px 18px",cursor:"pointer"}}>Show Records</button>
      </div>
    </div>
  );
}
const VPE_COLS = [
  { key:"name",         label:"Patient Name",     grid:"minmax(130px,1.4fr)", sortable:true },
  { key:"mrn",          label:"MRN",              grid:"minmax(120px,1.2fr)", sortable:true },
  { key:"branchId",     label:"Branch",           grid:"minmax(70px,0.7fr)",  sortable:true },
  { key:"episodeId",    label:"Episode ID",       grid:"minmax(84px,0.85fr)", sortable:true },
  { key:"stageName",    label:"HCHB Stage Name",  grid:"minmax(140px,1.4fr)", sortable:true },
  { key:"visitCode",    label:"Visit Code",       grid:"minmax(84px,0.85fr)", sortable:true },
  { key:"oasisType",    label:"OASIS Type",       grid:"minmax(110px,1.1fr)", sortable:true },
  { key:"oasisDate",    label:"OASIS Date",       grid:"minmax(84px,0.9fr)",  sortable:true },
  { key:"approvalDate", label:"Approval Date",    grid:"minmax(92px,0.9fr)",  sortable:true },
  { key:"evalInitDate", label:"Evaluation Init Date", grid:"minmax(120px,1.1fr)", sortable:true },
  { key:"respAging",    label:"Time to Response",      grid:"84px",  sortable:true,  align:"center" },
  { key:"vpoc",         label:"VPOC Status",      grid:"120px", sortable:true,  align:"center" },
  { key:"ehrSync",      label:"EHR Sync",         grid:"72px",  sortable:false, align:"center" },
  { key:"at",           label:"AT Status",        grid:"70px",  sortable:true,  align:"center" },
  { key:"reviewed",     label:"Reviewed?",        grid:"78px",  sortable:false, align:"center" },
];
const VPE_GRID = VPE_COLS.map(c=>c.grid).join(" ");

function VPESortArrows({ active, dir }) {
  const up   = active && dir==="asc"  ? "#2563eb" : "rgba(0,0,0,0.25)";
  const down = active && dir==="desc" ? "#2563eb" : "rgba(0,0,0,0.25)";
  return (
    <svg width="10" height="15" viewBox="0 0 9 14" fill="none" style={{marginRight:3,flex:"none"}}>
      <path d="M7.74699 7.40234H1.25301C1.05823 7.40234 0.949473 7.608 1.0701 7.7484L4.31708 11.5135C4.41003 11.6213 4.58899 11.6213 4.68291 11.5135L7.9299 7.7484C8.05053 7.608 7.94177 7.40234 7.74699 7.40234Z" fill={down}/>
      <path d="M7.9299 6.24825L4.68291 2.48317C4.58997 2.3754 4.41101 2.3754 4.31708 2.48317L1.0701 6.24825C0.949473 6.38865 1.05823 6.59431 1.25301 6.59431H7.74699C7.94177 6.59431 8.05053 6.38865 7.9299 6.24825Z" fill={up}/>
    </svg>
  );
}

function VPETableHeader({ sortKey, sortDir, onSort, bulk, allSel, onSelAll }) {
  return (
    <div style={{display:"grid",gridTemplateColumns:VPE_GRID,alignItems:"center",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",height:40,padding:"0 12px",gap:6,position:"sticky",top:0,zIndex:6,boxShadow:"0 1px 0 #e2e8f0"}}>
      {VPE_COLS.map(c=>(
        <div key={c.key} onClick={c.sortable?()=>onSort(c.key):undefined}
          style={{font:"500 11px/14px Roboto",color:"#64748b",display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",cursor:c.sortable?"pointer":"default",userSelect:"none",overflow:"hidden",whiteSpace:"nowrap"}}>
          {c.sortable && <VPESortArrows active={sortKey===c.key} dir={sortDir} />}
          {bulk && c.key==="name" && <span role="checkbox" aria-checked={allSel} title="Select all" onClick={e=>{ e.stopPropagation(); onSelAll(); }} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:"1px solid "+(allSel?"#2563eb":"#d8d8d8"),borderRadius:3,background:allSel?"#2563eb":"#fff",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,marginRight:16,flex:"none"}}>{allSel?"✓":""}</span>}
          {c.label}
        </div>
      ))}
    </div>
  );
}

function VPETableRow({ row, reviewed, onReviewed, bulk, selected, onToggle, accent="#2563eb" }) {
  const cell = (align) => ({font:"500 12px/16px Roboto",color:"#333333",display:"flex",alignItems:"center",justifyContent:align==="center"?"center":"flex-start",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0});
  return (
    <div style={{display:"grid",gridTemplateColumns:VPE_GRID,alignItems:"center",height:48,padding:"0 11px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:8,boxShadow:"0 1px 2px rgba(15,23,42,0.03)",background:"#fff",gap:6}}>
      <div style={{...cell(),gap:bulk?16:0}}>{bulk && (reviewed ? <span style={{display:"inline-flex",width:16,height:16,border:"1px solid #cbd5e1",borderRadius:3,background:"#f1f3f5",flex:"none"}}></span> : <span role="checkbox" aria-checked={!!selected} tabIndex={0} onClick={()=>onToggle(row.id)} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:"1px solid "+(selected?"#2563eb":"#d8d8d8"),borderRadius:3,background:selected?"#2563eb":"#fff",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,flex:"none"}}>{selected?"✓":""}</span>)}<span title={"Open patient details — "+row.name} onClick={()=>window.__openVpocDrawer && window.__openVpocDrawer(row)} style={{font:"500 13px/16px Roboto",color:"#2563eb",overflow:"hidden",textOverflow:"ellipsis",cursor:"pointer"}}>{row.name}</span></div>
      <div style={cell()}>{row.mrn}</div>
      <div style={cell()}>{row.branchId}</div>
      <div style={cell()}>{row.episodeId}</div>
      <div style={cell()} title={row.stageName}><span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{row.stageName}</span></div>
      <div style={cell()}>{row.visitCode}</div>
      <div style={cell()}>{row.oasisType}</div>
      <div style={cell()}>{row.oasisDate}</div>
      <div style={cell()}>{row.approvalDate || VPE_DASH}</div>
      <div style={cell()} title="Evaluation Init Date">{row.evalInitDate}</div>
      <div style={cell("center")} title={row.vpoc==="exception" ? "Evaluation Init Date to last status updated date ("+row.statusUpdated+")" : row.vpoc==="approved" ? "Evaluation Init Date to Approval Date" : "Evaluation Init Date to latest evaluation date"}>{row.respAging==null ? VPE_DASH : row.respAging+(row.respAging===1?" day":" days")}</div>
      <div style={cell("center")}><VPEStatusPill kind={row.vpoc} /></div>
      <div style={cell("center")}><VPEEhrSync ehr={row.ehr} inprog={row.at==="hourglass"} /></div>
      <div style={cell("center")}><VPEATIcon tip notitle={row.id==="v3"} kind={row.at} reason={row.atReason} sub={row.atSub} /></div>
      <div style={cell("center")}>
        {reviewed
          ? <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,border:"1px solid #cbd5e1",borderRadius:3,background:"#cbd5e1"}}><span style={{color:"#fff",fontSize:11,lineHeight:1,fontWeight:700}}>✓</span></span>
          : bulk ? VPE_DASH
          : <span role="checkbox" aria-checked="false" tabIndex={0} onClick={()=>onReviewed(row.id)} style={{display:"inline-flex",width:16,height:16,border:"1px solid #d8d8d8",borderRadius:3,background:"#fff",cursor:"pointer"}}></span>}
      </div>
    </div>
  );
}

function VPOCEvaluationView({ review, onExitReview }) {
  const [atFilter, setAtFilter]         = useVPE(null);
  const [statusFilter, setStatusFilter] = useVPE(null);
  const [naReasons, setNaReasons]       = useVPE(null);
  const [searchQ, setSearchQ]           = useVPE("");
  const [idsF, setIdsF] = useVPE(()=>(()=>{const p=window.__v2PendingIds;if(p&&p.kind==="vpoc"){window.__v2PendingIds=null;return p;}return null;})());
  const [sortKey, setSortKey]           = useVPE(null);
  const [sortDir, setSortDir]           = useVPE("asc");
  const [fieldFilters, setFieldFilters] = useVPE([]);
  const [reviewedSet, setReviewedSet]   = useVPE({});
  const BR = window.useBRStore();
  const bulk = BR.active==="vpoc";
  const sel = BR.sel;
  const [dateRange, setDateRange]       = useVPE(()=> window.defaultDateRange ? window.defaultDateRange([...new Set(VPE_ROWS.map(r=>r.evalInitDate))], 30) : null);
  const onSort = (k) => { if(sortKey===k) setSortDir(d=>d==="asc"?"desc":"asc"); else { setSortKey(k); setSortDir("asc"); } };

  let base = VPE_ROWS.filter(r => fieldFilters.every(f => f.values.includes(r[f.field])));
  if (idsF) base = base.filter(r=>idsF.ids.includes(r.id));
  if (searchQ.trim()) { const q = searchQ.toLowerCase(); base = base.filter(r=>[r.name,r.mrn,r.episodeId].join(" ").toLowerCase().includes(q)); }
  if (!idsF && dateRange && window.dateInRange) base = base.filter(r=>window.dateInRange(r.evalInitDate, dateRange));
  if (review) base = base.filter(r => (idsF || r.vpoc==="exception" || r.at==="warning") && !reviewedSet[r.id]);

  const atMatch = (r) => !atFilter || ((atFilter==="inall" ? r.at==="hourglass" : atFilter==="wait" ? r.atSub==="Wait" : atFilter==="inprogress" ? (r.at==="hourglass" && !r.atSub) : r.at===VPE_AT_MAP[atFilter]) && (!(atFilter==="warning" && naReasons) || naReasons.includes(r.naReason)));
  const stMatch = (r) => !statusFilter || r.vpoc===statusFilter;
  const atBase = base.filter(stMatch), bizBase = base.filter(atMatch);
  const atCounts = {}; VPE_AT_ITEMS.forEach(s=>{ atCounts[s.id] = atBase.filter(r=>r.at===s.kind).length; });
  if (naReasons) atCounts.warning = atBase.filter(r=>r.at==="warning" && naReasons.includes(r.naReason)).length;
  atCounts.inprogress = atBase.filter(r=>r.at==="hourglass" && !r.atSub).length;
  atCounts.wait = atBase.filter(r=>r.atSub==="Wait").length;
  atCounts.inall = atBase.filter(r=>r.at==="hourglass").length;
  const bizCounts = { all:0 }; ["approved","pending","exception"].forEach(k=>{ bizCounts[k] = bizBase.filter(r=>r.vpoc===k).length; bizCounts.all += bizCounts[k]; });
  let rows = base.filter(r=>atMatch(r) && stMatch(r));
  const anyFilter = !!(idsF || statusFilter || atFilter || fieldFilters.length || searchQ.trim());
  const bizHi = review ? new Set(["exception"]) : anyFilter ? new Set(Object.keys(bizCounts).filter(k=>k!=="all" && bizCounts[k]>0)) : null;
  const atHi  = review ? new Set(["warning"]) : anyFilter ? new Set([...VPE_AT_ITEMS.filter(s=>atCounts[s.id]>0).map(s=>s.id), ...(atCounts.inall>0?["inall"]:[])]) : null;
  if (sortKey) rows = [...rows].sort((a,b)=>{
    const av = (a[sortKey]==null?"":a[sortKey]), bv = (b[sortKey]==null?"":b[sortKey]);
    if (typeof av==="number" || typeof bv==="number") { const x=av===""?-1:av, y=bv===""?-1:bv; return sortDir==="asc"?x-y:y-x; }
    const as = av.toString().toLowerCase(), bs = bv.toString().toLowerCase();
    return as<bs ? (sortDir==="asc"?-1:1) : as>bs ? (sortDir==="asc"?1:-1) : 0;
  });

  window.useBRScope("vpoc", rows, reviewedSet, setReviewedSet);
  const pend = rows.filter(r=>!reviewedSet[r.id]);
  const selIds = pend.filter(r=>sel[r.id]).map(r=>r.id);
  const chips = [];
  if (idsF) chips.push(...window.v2IdsChips(idsF,setIdsF,rows.length,review));
  if (statusFilter) chips.push({ id:"biz", label:`VPOC Status: ${VPE_STATUS[statusFilter].label}`, onRemove:()=>setStatusFilter(null) });
  if (atFilter) { const a = VPE_AT_ITEMS.find(x=>x.id===atFilter); chips.push({ id:"at", label:`AT Status: ${atFilter==="wait"?"In Progress - Wait":atFilter==="inprogress"?"In Progress - In Progress":atFilter==="inall"?"In Progress":a?a.label:atFilter}`, onRemove:()=>{ setAtFilter(null); setNaReasons(null); } }); }
  if (atFilter==="warning" && naReasons) chips.push({ id:"na", label:`Reason: ${naReasons.length>1?naReasons.length+" selected":naReasons[0]}`, onRemove:()=>setNaReasons(null) });
  if (review && !idsF) [
    { id:"rv-at", label:"Automation Status: Needs Attention" },
    { id:"rv-ex", label:"VPOC Status: Exception" },
    { id:"rv-nr", label:"Reviewed : Not Reviewed" },
  ].forEach(c=>chips.push({ ...c, onRemove:()=>onExitReview&&onExitReview() }));
  const clearAll = () => { setIdsF(null); setStatusFilter(null); setAtFilter(null); setNaReasons(null); setFieldFilters([]); if(review && onExitReview) onExitReview(); };

  const ScrollBodyCmp = (typeof window!=="undefined" && window.ScrollBody) || null;
  const Body = ({children}) => ScrollBodyCmp ? <ScrollBodyCmp>{children}</ScrollBodyCmp> : <div className="ws-scrollbody" style={{maxHeight:"calc(100vh - 400px)",overflowY:"auto",paddingTop:8}}>{children}</div>;

  return (
    <div style={{background:"#fff"}} data-screen-label="01 VPOC Evaluation">
      <VPEFilterBar chips={chips}
        datePicker={{ value:dateRange, available:[...new Set(VPE_ROWS.map(r=>r.evalInitDate))], onChange:setDateRange }}
        fieldFilters={fieldFilters} onFieldFilters={setFieldFilters}
        onClearAll={clearAll} searchValue={searchQ} onSearch={setSearchQ} />
      <div style={{padding:"20px 24px 0",display:"flex",alignItems:"center",gap:32,flexWrap:"wrap"}}>
        <div style={{flex:"1 1 380px",minWidth:0}}><VPETitleCluster /></div>
        <div style={{flex:"0 1 auto",minWidth:0}}>
          <VPEStatusStrip activeStatus={statusFilter} counts={bizCounts} highlight={bizHi} onPick={v=>{ setStatusFilter(v); if(v) setAtFilter(null); }} />
        </div>
      </div>
      <div style={{padding:"10px 24px 0",display:"flex",justifyContent:"flex-end"}}>
        <VPEATRow atCounts={atCounts} atFilter={atFilter} highlight={atHi} naRows={atBase} naReasons={naReasons} onNaReasons={setNaReasons} onFilter={v=>{ setAtFilter(v); if(v!=="warning") setNaReasons(null); if(v) setStatusFilter(null); }} />
      </div>
      <div style={{padding:"12px 24px 0"}}>
        <div>
          <div className="chip-scroll" style={{overflow:"auto",maxHeight:"calc(100vh - 380px)",minHeight:200}}>
            <div style={{minWidth:1680}}>
              <VPETableHeader sortKey={sortKey} sortDir={sortDir} onSort={onSort} bulk={bulk} allSel={pend.length>0 && selIds.length===pend.length} onSelAll={()=>{ BR.sel = selIds.length===pend.length?{}:Object.fromEntries(pend.map(r=>[r.id,true])); BR.emit(); }} />
              {rows.length===0
                ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6,background:"#fff"}}>No VPOC evaluations match the current filters.</div>
                : rows.map(r=><VPETableRow key={r.id} row={r} reviewed={!!reviewedSet[r.id]} onReviewed={id=>setReviewedSet(m=>({...m,[id]:true}))} bulk={bulk} selected={!!sel[r.id]} onToggle={id=>BR.toggle(id)} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function vpeFollowUp(r){
  if (r.followUpNote) return r.followUpNote;
  if (r.name==="Floyd Miles") return "OASIS TYPE: ROC\nOASIS DATE: 09/02/26\nNAME OF PRACTITIONER CONTACTED: JOHN DOE\nDATE OF POC APPROVAL: 09/04/26";
  const disc = r.ehr.disc==="failed";
  if (r.vpoc!=="approved" && !disc) return "";
  const od = disc ? vpeAdd(r.oasisDate,-2) : r.oasisDate;
  return "OASIS TYPE: "+r.oasisType.toUpperCase()+"\nOASIS DATE: "+od+"\nNAME OF PRACTITIONER CONTACTED: JOHN DOE\nDATE OF POC APPROVAL: "+vpeAdd(r.oasisDate,disc?1:0);
}
function vpeEhrFields(r){
  const e={...r.ehr}; VPE_EHR_STAGES.forEach(([k])=>{ if(e[k]==="na") e[k]="dash"; }); if(r.ehr.note==="failed"){ e.disc="dash"; e.stage="dash"; }
  const vals=VPE_EHR_STAGES.map(([k])=>e[k]); const ok=vals.some(v=>v==="success")&&vals.every(v=>v==="success"||v==="dash"), bad=vals.some(v=>v==="failed"), dashAll=!ok&&!bad;
  return VPE_EHR_STAGES.map(([k,l])=>{ const st=VPE_EHR_ST[e[k]]; return [l, (!st||e[k]==="dash"||(dashAll&&e[k]!=="success"))?null:<span style={{display:"inline-flex",alignItems:"center",gap:6,font:"500 14px/18px Roboto",color:st.c}}><span style={{width:8,height:8,borderRadius:"50%",background:st.c}}></span>{st.l}</span>]; });
}
function vpeLogRow(r){ const i=(window.VPOC_EVAL_ROWS||[]).findIndex(x=>x.id===r.id); return { ...r, ref:"VPO"+String(i+1).padStart(10,"0"), event:"VPOC Evaluation Review" }; }
function vpeValid(r){
  const p=s=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(s||""); return m?new Date(2000+ +m[3],+m[1]-1,+m[2]):null; };
  const o=p(r.oasisDate), a=p(r.approvalDate);
  if (r.name==="Darrell Steward" || r.name==="Marvin Mckinney" || r.id==="v3") return VPE_DASH;
  const ok = o && a && (a-o)/864e5 >= 0 && (a-o)/864e5 <= 30;
  return <span style={{color:ok?"#16a34a":"#dc2626"}}>{ok?"Pass":"Fail"}</span>;
}
function VPOCPatientInfo({ patient }) {
  const all = (window.VPOC_EVAL_ROWS||[]).filter(r=>r.name===(patient&&patient.name) || (patient&&patient.mrn&&r.mrn===patient.mrn));
  const focus = window.__vpocForDrawer && window.__vpocForDrawer.id;
  const [logRow, setLogRow] = useVPE(null);
  const [open, setOpen] = useVPE(()=>{ const o={}; if(focus) o[focus]=true; else if(all[0]) o[all[0].id]=true; return o; });
  const L = {font:"400 13px/16px Roboto",color:"#64748b",marginBottom:6};
  const V = {font:"500 16px/22px Roboto",color:"#1f2937",display:"flex",alignItems:"center",gap:8,minHeight:26};
  const F = ({l,children}) => <div style={{minWidth:0}}><div style={L}>{l}</div><div style={V}>{children||VPE_DASH}</div></div>;
  const atLabel = r => r.at==="thumb"?"Completed":r.at==="warning"?"Needs Attention":r.atSub==="Wait"?"Wait":"In Progress";
  return (
    <div style={{padding:"24px 28px 32px"}}>
      {all.length>0 && <div style={{display:"flex",justifyContent:"flex-end",marginBottom:10}}><a href="#" onClick={e=>{ e.preventDefault(); const f=all.find(x=>x.id===focus)||all[0]; setLogRow(vpeLogRow(f)); }} style={{font:"400 13px/16px Roboto",color:"#1677FF",textDecoration:"none"}}>Automation Log</a></div>}
      {logRow && <VPLDetail row={logRow} onClose={()=>setLogRow(null)} />}
      {all.length===0 && <div style={{padding:"40px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6}}>No VPOC audit requests for this patient.</div>}
      {all.map(r=>{ const o=!!open[r.id]; return (
        <div key={r.id} style={{border:"1px solid #e2e8f0",borderRadius:6,marginBottom:10,background:"#fff",overflow:"hidden"}}>
          <button type="button" onClick={()=>setOpen(m=>({...m,[r.id]:!m[r.id]}))} style={{width:"100%",display:"flex",alignItems:"center",gap:36,padding:"16px 20px",border:"none",background:o?"#f8fafc":"#fff",cursor:"pointer",textAlign:"left"}}>
            <svg width="14" height="14" viewBox="0 0 14 14" style={{flex:"none",transform:o?"rotate(180deg)":"none",transition:"transform .2s"}}><path d="M3 5l4 4 4-4" stroke="#64748b" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <div style={{width:150}}><div style={L}>Episode ID</div><div style={V}>{r.episodeId}</div></div>
            <div style={{width:140}}><div style={L}>Eval Init Date</div><div style={V}>{r.evalInitDate}</div></div>
            <div style={{width:150}}><div style={L}>VPOC Status</div><div style={V}><VPEStatusPill kind={r.vpoc} /></div></div>
            <div style={{flex:1}}></div>
          </button>
          {o && <div style={{padding:"20px 20px 22px",borderTop:"1px solid #e2e8f0",display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"22px 28px"}}>
            <F l="MRN">{r.mrn}</F><F l="Branch ID">{r.branchId}</F>
            <F l="Visit Code">{r.visitCode}</F><F l="OASIS Type">{r.oasisType}</F><F l="OASIS Date">{r.oasisDate}</F><F l="Approval Date">{r.approvalDate}</F>
            <F l="Validation">{vpeValid(r)}</F>{vpeEhrFields(r).map(([l,v])=><F key={l} l={"EHR Sync · "+l}>{v}</F>)}
            {r.name!=="Marvin Mckinney" && <div style={{gridColumn:"1 / -1"}}>
              <div style={L}>Follow up note</div>
              {(()=>{ const n=vpeFollowUp(r); return <div style={{font:"400 14px/22px Roboto",color:n?"#1f2937":"#94a3b8",padding:"8px 12px",border:"1px solid #e2e8f0",borderRadius:4,background:"#fafbfc",whiteSpace:"pre-line"}}>{n||"—"}</div>; })()}
            </div>}
          </div>}
        </div>); })}
    </div>
  );
}
if (typeof window !== "undefined") Object.assign(window, { VPOCEvaluationView, VPOCPatientInfo });


// ── VPOC Audit · Automation Log ──
const VPL_STAGES = ["Identification of Records for Review","Verification of VPOC Approval","Completing the Process in HCHB"];
function vplIdx(r){ if (r.vpoc==="approved" || r.at==="thumb") return 2; if (r.at==="hourglass") return 1; return r.ehr.note==="failed"?1:2; }
const VPL_COLS = [
  { key:"ref",       label:"Ref ID",           w:"minmax(130px,1.2fr)", sort:true },
  { key:"name",      label:"Patient Name",     w:"minmax(140px,1.4fr)", sort:true },
  { key:"episodeId", label:"Episode ID",       w:"minmax(100px,1fr)",   sort:true },
  { key:"payor",     label:"Payor Source",     w:"minmax(110px,1fr)",   sort:true },
  { key:"visitCode", label:"Visit Code",       w:"minmax(90px,0.8fr)",  sort:true },
  { key:"oasisType", label:"OASIS Type",       w:"minmax(110px,1fr)",   sort:true },
  { key:"event",     label:"Event",            w:"minmax(150px,1.3fr)", sort:true },
  { key:"stage",     label:"Current stage",    w:"minmax(280px,2.4fr)", sort:true },
  { key:"elUpd",     label:"Elapsed Time since Last Update", w:"minmax(150px,1.3fr)", sort:true },
  { key:"elArr",     label:"Elapsed Time since Transaction Arrived Date", w:"minmax(170px,1.5fr)", sort:true },
  { key:"st",        label:"Transaction Start time", w:"minmax(160px,1.5fr)", sort:true },
  { key:"et",        label:"Transaction end time",   w:"minmax(160px,1.5fr)", sort:true },
  { key:"at",        label:"AT Status",        w:"80px", sort:false, align:"center" },
];
const VPL_GRID = VPL_COLS.map(c=>c.w).join(" ");
const VPL_FIELDS = [{key:"payor",label:"Payor Source"},{key:"visitCode",label:"Visit Code"},{key:"oasisType",label:"OASIS Type"},{key:"stage",label:"Current stage"}];
const VPL_CARDS = [
  { id:"all",        label:"All Transactions", color:"rgb(21,95,130)",   match:()=>true },
  { id:"thumb",      label:"Completed",        color:"rgb(14,165,233)",  match:r=>r.at==="thumb",     kind:"thumb" },
  { id:"warning",    label:"Needs Attention",  color:"rgb(245,158,11)",  match:r=>r.at==="warning",   kind:"warning" },
  { id:"hourglass",  label:"In Progress",      color:"rgb(148,163,184)", match:r=>r.at==="hourglass"&&r.atSub!=="Wait", kind:"hourglass" },
  { id:"wait",       label:"Wait",             color:"rgb(148,163,184)", match:r=>r.atSub==="Wait",   kind:"hourglass", sub:"Wait" },
];
const vplP = s=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d) (\d\d):(\d\d) (AM|PM)$/.exec(s||""); if(!m) return null; let h=+m[4]%12; if(m[6]==="PM") h+=12; return new Date(2000+ +m[3],+m[1]-1,+m[2],h,+m[5]); };
const vplNow = ()=>{ const ds=(window.VPOC_EVAL_ROWS||[]).map(r=>vplP(r.evalInitDate+" 12:00 AM")).filter(Boolean); const mx=ds.length?Math.max(...ds):Date.now(); return new Date(mx+ (24+17)*36e5); };
const vplEl = (s,now)=>{ const d=vplP(s); if(!d) return "—"; const m=Math.max(0,Math.round((now-d)/6e4)); const dd=Math.floor(m/1440), hh=Math.floor(m%1440/60), mm=m%60; return dd>0 ? dd+"d "+hh+"h" : hh>0 ? hh+"h "+mm+"m" : mm+"m"; };
function vplStage(r){ return VPL_STAGES[vplIdx(r)]; }
function VPLDetail({ row, onClose }) {
  useVPEE(()=>{ const h=e=>{ if(e.key==="Escape") onClose(); }; document.addEventListener("keydown",h); return ()=>document.removeEventListener("keydown",h); },[onClose]);
  const dnow = vplNow(), cur = vplIdx(row), blue="#1677FF", dash=<span style={{color:"#cbd5e1"}}>—</span>;
  const hd = {font:"500 11px/14px Roboto",color:"#64748b",padding:"8px 10px",background:"#f8fafc",border:"1px solid #e2e8f0",whiteSpace:"nowrap",textAlign:"left"};
  const td = {padding:"10px 10px",border:"1px solid #e2e8f0",font:"400 12px/16px Roboto",color:"#334155",whiteSpace:"nowrap"};
  const tm = m => { const h=9+Math.floor((39+m)/60), mm=(39+m)%60; return row.evalInitDate+" "+vpePad(h>12?h-12:h)+":"+vpePad(mm)+(h>=12?" PM":" AM"); };
  const stages = []; for (let k=cur;k>=0;k--){ const last=k===cur; stages.push({ stage:VPL_STAGES[k], st:tm(k*13), et:last&&row.at==="hourglass"?"—":tm(k*13+11), at:last?row.at:"thumb", reason:last?row.atReason:null, sub:last?row.atSub:"" }); }
  const fields = [["MRN",row.mrn],["Branch",row.branchId],["Episode ID",row.episodeId]];
  return ReactDOM.createPortal(
    <div style={{position:"fixed",inset:0,zIndex:60}}>
      <div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.25)"}}></div>
      <div style={{position:"fixed",right:0,top:0,height:"100vh",width:"97vw",background:"#fff",borderLeft:"1px solid #e2e8f0",boxShadow:"-12px 0 24px rgba(28,45,66,.10)",display:"flex",flexDirection:"column"}}>
        <div style={{position:"relative",padding:"22px 36px 18px",flexShrink:0}}>
          <button onClick={onClose} aria-label="Close" style={{position:"absolute",top:14,right:14,background:"transparent",border:"none",color:"#6B7280",fontSize:20,cursor:"pointer",lineHeight:1,padding:6}}>✕</button>
          <div style={{display:"flex",alignItems:"flex-start",gap:32,flexWrap:"wrap"}}>
            <div><div style={{font:"400 13px/16px Roboto",color:"#6B7280",marginBottom:4}}>Patient Name</div><span style={{font:"700 28px/1.1 Roboto",color:"#111827",whiteSpace:"nowrap"}}>{row.name}</span></div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"14px 28px",paddingTop:2}}>
              {fields.map(([l,v])=><div key={l}><div style={{font:"400 11px/14px Roboto",color:"#6B7280"}}>{l}</div><div style={{font:"500 14px/18px Roboto",color:"#111827",marginTop:4}}>{v}</div></div>)}
            </div>
          </div>
        </div>
        <div style={{margin:"0 20px",height:1,background:"#CFCFCF"}}></div>
        <div style={{margin:"12px 20px 0",display:"flex",alignItems:"flex-end",borderBottom:"1px solid #CFCFCF"}}>
          <div style={{background:"#fff",border:"1px solid #CFCFCF",borderBottom:"1px solid #fff",borderRadius:"6px 6px 0 0",padding:"9px 18px",font:"500 14px/18px Roboto",color:blue,marginBottom:-1}}>Automation Log</div>
        </div>
        <div className="ws-scrollbody" style={{flex:1,overflow:"auto",margin:"0 20px 20px",borderLeft:"1px solid #CFCFCF",borderRight:"1px solid #CFCFCF",borderBottom:"1px solid #CFCFCF",borderRadius:"0 0 6px 6px"}}>
          <div style={{padding:"16px 28px 32px"}}>
            <div style={{font:"400 12px/16px Roboto",color:"#64748b",marginBottom:12}}>Transaction Status of VPOC Evaluation Workflows</div>
            <div style={{overflowX:"auto"}}>
              <table style={{borderCollapse:"collapse",width:"100%",minWidth:1500}}>
                <thead><tr>{VPL_COLS.filter(c=>c.key!=="elUpd"&&c.key!=="elArr").map(c=><th key={c.key} style={{...hd,textAlign:c.align==="center"?"center":"left"}}>{c.label}</th>)}</tr></thead>
                <tbody>{stages.map((x,j)=>(
                  <tr key={x.stage} style={{background:j%2===0?"#fff":"#fafafa"}}>
                    <td style={{...td,color:blue,fontWeight:500}}>{row.ref}</td>
                    <td style={td}>{row.name}</td><td style={td}>{row.episodeId}</td><td style={td}>{row.payor}</td><td style={td}>{row.visitCode}</td><td style={td}>{row.oasisType}</td><td style={td}>{row.event}</td>
                    <td style={td}>{x.stage}</td><td style={td}>{x.st}</td><td style={td}>{x.et==="—"?dash:x.et}</td>
                    <td style={{...td,textAlign:"center"}}><VPEATIcon kind={x.at} reason={x.reason} sub={x.sub} /></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>, document.body);
}
function VPOCAutomationLogView() {
  const [det,setDet]=useVPE(null);
  const now = vplNow();
  const logRows = (window.VPOC_EVAL_ROWS||[]).map((r,i)=>{ const st=r.evalInitDate+" 09:39 AM", et=r.at==="hourglass"?"—":r.evalInitDate+" 04:12 PM"; return { ...r, ref:"VPO"+String(i+1).padStart(10,"0"), event:"VPOC Evaluation Review", stage:vplStage(r), st, et, elUpd:vplEl(et==="—"?st:et,now), elArr:vplEl(st,now) }; });
  const [card,setCard]=useVPE(null), [q,setQ]=useVPE(""), [sk,setSk]=useVPE(null), [sd,setSd]=useVPE("asc"), [ff,setFf]=useVPE([]), [fp,setFp]=useVPE(false);
  const onSort=k=>{ if(sk===k) setSd(d=>d==="asc"?"desc":"asc"); else { setSk(k); setSd("asc"); } };
  const FP = window.FilterPopover;
  const filtered = ff.length ? logRows.filter(r=>ff.every(f=>f.values.includes(r[f.field]))) : logRows;
  const searched = q ? filtered.filter(r=>[r.ref,r.name,r.episodeId,r.payor,r.visitCode,r.oasisType,r.stage].join(" ").toLowerCase().includes(q.toLowerCase())) : filtered;
  const ac = card ? VPL_CARDS.find(c=>c.id===card) : null;
  const scoped = ac ? searched.filter(ac.match) : searched;
  const rows = sk ? [...scoped].sort((a,b)=>{ const x=String(a[sk]||"").toLowerCase(), y=String(b[sk]||"").toLowerCase(); return sd==="asc"?x.localeCompare(y):y.localeCompare(x); }) : scoped;
  const lab = k=>(VPL_FIELDS.find(f=>f.key===k)||{}).label||k;
  const tags=[]; ff.forEach(f=>f.values.forEach(v=>tags.push({ id:f.field+":"+v, label:lab(f.field)+": "+v, rm:()=>setFf(ff.map(x=>x.field===f.field?{...x,values:x.values.filter(y=>y!==v)}:x).filter(x=>x.values.length)) })));
  const dash=<span style={{color:"#cbd5e1"}}>—</span>;
  return (
    <div style={{background:"#fff",minHeight:"100%"}} data-screen-label="02 VPOC Automation Log">
      <div style={{background:"#eef4fb",borderBottom:"1px solid #e2e8f0",padding:"10px 24px",display:"flex",alignItems:"center",gap:14}}>
        <div style={{position:"relative",flexShrink:0}}>
          <button type="button" onClick={()=>setFp(v=>!v)} style={{background:"transparent",border:"none",cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:6,padding:"5px 4px",whiteSpace:"nowrap"}}>
            <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:14,height:14,borderRadius:"50%",background:"#2563eb",color:"#fff",fontSize:10,fontWeight:600,lineHeight:1}}>+</span>Add More Filters
          </button>
          {fp && FP && <FP fields={VPL_FIELDS} rows={logRows} initial={ff} onApply={f=>{ setFf(f); setFp(false); }} onClose={()=>setFp(false)} />}
        </div>
        <div className="chip-scroll" style={{display:"flex",alignItems:"center",gap:14,overflowX:"auto",flex:"1 1 auto",minWidth:0}}>
          {tags.map(t=><VPEChip key={t.id} label={t.label} onRemove={t.rm} />)}
        </div>
        {tags.length>0 && <button type="button" onClick={()=>setFf([])} style={{background:"transparent",border:"none",cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",padding:"5px 4px",whiteSpace:"nowrap"}}>Clear all</button>}
        <div style={{position:"relative",flexShrink:0}}>
          <img src={vpeIcon("searchIcon","icons/search.svg")} alt="search" style={{width:14,height:14,objectFit:"contain",position:"absolute",left:10,top:"50%",transform:"translateY(-50%)"}} />
          <input type="text" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search Patient Records" style={{width:240,background:"#fff",border:"1px solid #93c5e8",borderRadius:6,padding:"6px 12px 6px 32px",font:"400 12px/16px Roboto",color:"#0f172a",outline:"none"}} />
        </div>
      </div>
      <div style={{padding:"20px 24px 0"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:24,flexWrap:"wrap",marginBottom:12}}>
          <div>
            <div style={{font:"500 15px/20px Roboto",color:"#0f172a"}}>Automation Log</div>
            <div style={{font:"400 12px/18px Roboto",color:"#94a3b8",marginTop:6}}>Transaction Status of VPOC Evaluation Workflows</div>
          </div>
          <div style={{display:"flex",gap:28,flexShrink:0,flexWrap:"wrap",justifyContent:"flex-end"}}>
            {VPL_CARDS.map(c=>{
              const active=card===c.id, dim=card&&!active, isAll=c.id==="all", val=filtered.filter(c.match).length;
              return (
                <div key={c.id} role="button" onClick={()=>setCard(active?null:(isAll?null:c.id))} style={{minWidth:88,display:"flex",flexDirection:"column",gap:8,cursor:"pointer",opacity:(dim&&!isAll)?0.4:1,transition:"opacity .12s"}}>
                  <div style={{height:3,borderRadius:2,background:c.color,opacity:active?1:0.85}}></div>
                  <div style={{display:"flex",alignItems:"center",gap:5,font:"400 13px/17px Roboto",color:active?"#0f172a":(dim&&isAll)?"#b0b0b0":"#605D5D",whiteSpace:"nowrap"}}>
                    {c.kind && <VPEATIconBase kind={c.kind} sub={c.sub} />}{c.label}
                  </div>
                  <div style={{font:"500 16px/20px Roboto",color:active?"#0f172a":(dim&&isAll)?"#b0b0b0":"#605D5D"}}>{vpePad(val)}</div>
                  {card&&isAll&&<button type="button" onClick={e=>{e.stopPropagation();setCard(null);}} style={{marginTop:2,background:"transparent",border:"none",padding:0,cursor:"pointer",color:"#2563eb",font:"500 12px/16px Roboto",display:"inline-flex",alignItems:"center",gap:4}}><span style={{fontSize:11}}>↻</span>Reset</button>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="chip-scroll" style={{overflow:"auto",maxHeight:"calc(100vh - 340px)"}}><div style={{minWidth:2050}}>
          <div style={{display:"grid",gridTemplateColumns:VPL_GRID,alignItems:"stretch",background:"#f8fafc",borderBottom:"1px solid #e2e8f0",minHeight:44,padding:"0 12px",gap:6,position:"sticky",top:0,zIndex:3}}>
            {VPL_COLS.map(c=>(
              <div key={c.key} onClick={c.sort?()=>onSort(c.key):undefined} style={{display:"flex",alignItems:"center",justifyContent:c.align==="center"?"center":"flex-start",gap:3,font:"500 11px/14px Roboto",color:"#64748b",whiteSpace:"nowrap",cursor:c.sort?"pointer":"default",userSelect:"none",overflow:"hidden",padding:"0 2px",...(c.key==="at"?{position:"sticky",right:0,background:"#f8fafc",boxShadow:"-6px 0 8px -6px rgba(15,23,42,0.18)"}:null)}}>
                {c.sort && <VPESortArrows active={sk===c.key} dir={sd} />}{c.label}
              </div>
            ))}
          </div>
          <div style={{paddingTop:8}}>
            {rows.length===0 ? <div style={{padding:"48px 24px",textAlign:"center",font:"400 13px/18px Roboto",color:"#94a3b8",border:"1px solid #e2e8f0",borderRadius:6}}>No records match.</div>
            : rows.map(r=>(
              <div key={r.ref} style={{display:"grid",gridTemplateColumns:VPL_GRID,alignItems:"center",minHeight:52,padding:"6px 12px",border:"1px solid #e2e8f0",borderRadius:6,marginBottom:6,background:"#fff",boxShadow:"0 1px 2px rgba(15,23,42,0.03)",gap:6,position:"relative"}}>
                <div style={{position:"absolute",left:8,top:8,bottom:8,width:3,background:"#A66092",borderRadius:2}}></div>
                <div onClick={()=>setDet(r)} title="View automation log details" style={{font:"500 12px/16px Roboto",color:"#2563eb",paddingLeft:18,whiteSpace:"nowrap",overflow:"hidden",cursor:"pointer"}}>{r.ref}</div>
                {["name","episodeId","payor","visitCode","oasisType","event","stage","elUpd","elArr","st","et"].map(k=>(
                  <div key={k} title={r[k]} style={{font:"500 12px/16px Roboto",color:"#333333",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",minWidth:0,padding:"0 2px"}}>{r[k]==="—"?dash:r[k]}</div>
                ))}
                <div style={{display:"flex",alignItems:"center",justifyContent:"center",position:"sticky",right:0,zIndex:1,background:"#fff",alignSelf:"stretch",boxShadow:"-6px 0 8px -6px rgba(15,23,42,0.18)"}}><VPEATIcon kind={r.at} reason={r.atReason} sub={r.atSub} /></div>
              </div>
            ))}
          </div>
        </div></div>
        {det && <VPLDetail row={det} onClose={()=>setDet(null)} />}
        <div style={{padding:"12px 0",font:"400 12px/16px Roboto",color:"#94a3b8",textAlign:"center"}}>End of list — {rows.length} of {logRows.length} records shown</div>
      </div>
    </div>
  );
}
if (typeof window !== "undefined") window.VPOCAutomationLogView = VPOCAutomationLogView;
