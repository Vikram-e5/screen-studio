// Unified Automation Log hub — Eligibility | Authorization | PCR as tabs of
// one screen, each delegating to the module's own automation-log component so
// the data and behavior never drift from what those sections already show.
const { useState: useALH } = React;

const ALH_TABS = [
  { id: "elig", label: "Eligibility" },
  { id: "auth", label: "Authorization" },
  { id: "pcr",  label: "PCR" },
];

function AutomationLogHubView({ onEligRef, onAuthRef, onPcrRef }) {
  const [tab, setTab] = useALH("elig");
  const ERV = typeof window !== "undefined" && window.ERVAutomationLogView;
  const ARV = typeof window !== "undefined" && window.ARVAutomationLogView;
  const RCD = typeof window !== "undefined" && window.RCDAutomationLogView;
  const loading = (what) => <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>Loading {what}…</div>;
  return (
    <div style={{ background: "#fff", minHeight: "100%" }} data-screen-label="01 Automation Log">
      <div style={{ padding: "20px 32px 0" }}>
        <div style={{ font: "600 18px/24px Roboto", color: "#0f172a" }}>Automation Log</div>
        <div style={{ font: "400 13px/18px Roboto", color: "#3A424A", marginTop: 8, marginBottom: 16 }}>
          Transaction status across Eligibility, Authorization and PCR workflows
        </div>
        <div style={{ display: "flex", gap: 0 }}>
          {ALH_TABS.map((t, i) => {
            const on = tab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                style={{ minWidth: 128, padding: "9px 18px", cursor: "pointer", font: `${on ? 500 : 400} 14px/18px Roboto`, color: on ? "#1677FF" : "#3A424A", background: "#fff", border: `1px solid ${on ? "#1677FF" : "#d8dee6"}`, borderLeftWidth: i === 0 ? 1 : 0, borderRadius: i === 0 ? "4px 0 0 4px" : i === ALH_TABS.length - 1 ? "0 4px 4px 0" : 0, position: "relative", zIndex: on ? 1 : 0 }}>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      {tab === "elig" && (ERV ? <ERV onRefClick={onEligRef} /> : loading("Eligibility log"))}
      {tab === "auth" && (ARV ? <ARV onRefClick={onAuthRef} /> : loading("Authorization log"))}
      {tab === "pcr"  && (RCD ? <RCD hideTabs={true} onRefClick={onPcrRef} /> : loading("PCR log"))}
    </div>
  );
}

if (typeof window !== "undefined") Object.assign(window, { AutomationLogHubView });
