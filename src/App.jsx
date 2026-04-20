import { useState, useRef } from "react";

const T = {
  bg: "#FFFFFF", surface: "#F9F9F9", border: "#EBEBEB", borderStrong: "#D4D4D4",
  text: "#111111", sub: "#555555", muted: "#999999", accent: "#111111", accentFg: "#FFFFFF",
  green: "#16A34A", greenBg: "#F0FDF4", greenBorder: "#BBF7D0",
  red: "#DC2626", redBg: "#FEF2F2", redBorder: "#FECACA",
  amber: "#D97706", amberBg: "#FFFBEB", amberBorder: "#FDE68A",
  blue: "#2563EB", blueBg: "#EFF6FF", blueBorder: "#BFDBFE",
};

const CATS = {
  food:          { label: "Food & Dining",    icon: "🍽️", color: "#EF4444" },
  transport:     { label: "Transport",         icon: "🚗", color: "#3B82F6" },
  shopping:      { label: "Shopping",          icon: "🛍️", color: "#8B5CF6" },
  entertainment: { label: "Entertainment",     icon: "🎬", color: "#F59E0B" },
  utilities:     { label: "Bills & Utilities", icon: "⚡", color: "#10B981" },
  health:        { label: "Health",            icon: "💊", color: "#06B6D4" },
  transfers:     { label: "Transfers",         icon: "🤝", color: "#6B7280" },
  subscriptions: { label: "Subscriptions",     icon: "📱", color: "#EC4899" },
  other:         { label: "Other",             icon: "📦", color: "#9CA3AF" },
};

const SOURCE_TYPES = [
  { id: "bank",   label: "Bank Statement",        icon: "🏦", desc: "HDFC, ICICI, SBI, Axis, IDFC…" },
  { id: "credit", label: "Credit Card Statement", icon: "💳", desc: "Any bank credit card" },
  { id: "upi",    label: "UPI / GPay Export",     icon: "📲", desc: "Google Pay, PhonePe, Paytm" },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const fmt  = n => "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN");
const fmtK = n => n >= 1000 ? "₹" + (Math.abs(n) / 1000).toFixed(1) + "k" : fmt(n);
const fileSize = b => b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB";

function readFile(file) {
  return new Promise((res, rej) => {
    if (file.type === "application/pdf") {
      const r = new FileReader();
      r.onload = e => res({ isPdf: true, data: e.target.result.split(",")[1], name: file.name });
      r.onerror = rej;
      r.readAsDataURL(file);
    } else {
      const r = new FileReader();
      r.onload = e => res({ text: e.target.result, name: file.name });
      r.onerror = rej;
      r.readAsText(file);
    }
  });
}

function Tag({ children, color }) {
  return (
    <span style={{ display:"inline-block", padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600, background:color+"18", color }}>{children}</span>
  );
}

function FileChip({ file, onRemove }) {
  const ext = file.name.split(".").pop().toUpperCase();
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, border:`1px solid ${T.border}`, borderRadius:10, padding:"10px 12px", background:T.bg, marginBottom:6 }}>
      <div style={{ width:32, height:32, borderRadius:7, background:T.surface, border:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:T.sub, fontFamily:"monospace", flexShrink:0 }}>{ext}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:13, fontWeight:500, color:T.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{file.name}</div>
        <div style={{ fontSize:11, color:T.muted, marginTop:1 }}>{file.sourceLabel} · {fileSize(file.size)}</div>
      </div>
      <button onClick={onRemove} style={{ background:"none", border:"none", cursor:"pointer", color:T.muted, fontSize:16, padding:"2px 4px", borderRadius:4 }}>×</button>
    </div>
  );
}

function UploadZone({ type, files, onAdd, onRemove }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);
  const mine = files.filter(f => f.sourceId === type.id);
  const handle = arr => onAdd(arr, type);
  const onDrop = e => { e.preventDefault(); setDrag(false); handle(Array.from(e.dataTransfer.files)); };
  const onChange = e => { handle(Array.from(e.target.files)); e.target.value = ""; };
  return (
    <div style={{ marginBottom:24 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
        <span style={{ fontSize:18 }}>{type.icon}</span>
        <div>
          <div style={{ fontSize:14, fontWeight:600, color:T.text }}>{type.label}</div>
          <div style={{ fontSize:11, color:T.muted }}>{type.desc}</div>
        </div>
        {mine.length > 0 && <Tag color={T.green}>{mine.length} uploaded</Tag>}
      </div>
      {mine.map(f => <FileChip key={f.id} file={f} onRemove={() => onRemove(f.id)} />)}
      <div
        onClick={() => ref.current.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        style={{ border:`1.5px dashed ${drag ? T.accent : T.borderStrong}`, borderRadius:10, padding:"14px 18px", display:"flex", alignItems:"center", gap:10, cursor:"pointer", background:drag ? T.surface : "transparent", transition:"all 0.15s" }}
      >
        <div style={{ width:28, height:28, borderRadius:6, background:T.surface, border:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>+</div>
        <div>
          <div style={{ fontSize:13, color:T.text, fontWeight:500 }}>{mine.length ? "Add another" : "Upload file"}</div>
          <div style={{ fontSize:11, color:T.muted }}>PDF, CSV, Excel · Drop or click</div>
        </div>
      </div>
      <input ref={ref} type="file" multiple accept=".pdf,.csv,.xlsx,.xls" style={{ display:"none" }} onChange={onChange} />
    </div>
  );
}

function WeeklyChart({ data }) {
  if (!data || data.length !== 7) return null;
  const max = Math.max(...data, 1);
  return (
    <div style={{ display:"flex", gap:6, alignItems:"flex-end", height:80 }}>
      {data.map((val, i) => (
        <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{ fontSize:9, color:T.muted, fontWeight:600 }}>{val > 0 ? fmtK(val) : ""}</div>
          <div style={{ width:"100%", borderRadius:4, height:Math.max((val/max)*56, val>0?4:0), background:val===max?T.accent:T.border, transition:"height 0.6s ease" }} />
          <div style={{ fontSize:10, color:val===max?T.text:T.muted, fontWeight:val===max?700:400 }}>{DAYS[i]}</div>
        </div>
      ))}
    </div>
  );
}

function MoMRow({ label, current, previous, icon }) {
  if (!previous || previous === 0) return null;
  const delta = current - previous;
  const pct = Math.round((delta / previous) * 100);
  const up = delta > 0;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:`1px solid ${T.border}` }}>
      <span style={{ fontSize:16, flexShrink:0 }}>{icon}</span>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:13, fontWeight:500, color:T.text }}>{label}</div>
        <div style={{ fontSize:11, color:T.muted, marginTop:1 }}>{fmt(previous)} → {fmt(current)}</div>
      </div>
      <div style={{ fontSize:12, fontWeight:700, padding:"3px 8px", borderRadius:20, background:up?T.redBg:T.greenBg, color:up?T.red:T.green }}>{up?"▲":"▼"} {Math.abs(pct)}%</div>
    </div>
  );
}

function Insight({ data }) {
  const tones = {
    warn:  { bg:T.redBg,   border:T.redBorder,   color:T.red   },
    amber: { bg:T.amberBg, border:T.amberBorder, color:T.amber },
    good:  { bg:T.greenBg, border:T.greenBorder, color:T.green },
    info:  { bg:T.blueBg,  border:T.blueBorder,  color:T.blue  },
  };
  const s = tones[data.type] || tones.info;
  return (
    <div style={{ border:`1px solid ${s.border}`, borderRadius:12, padding:"14px 16px", marginBottom:10, background:s.bg }}>
      <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
        <span style={{ fontSize:20, flexShrink:0 }}>{data.icon}</span>
        <div>
          <div style={{ fontSize:12, fontWeight:700, color:s.color, marginBottom:3 }}>{data.label}</div>
          <div style={{ fontSize:14, fontWeight:600, color:T.text }}>{data.value}</div>
          {data.sub && <div style={{ fontSize:12, color:T.sub, marginTop:4, lineHeight:1.5 }}>{data.sub}</div>}
        </div>
      </div>
    </div>
  );
}

function Donut({ cats, total }) {
  const size=120, r=46, stroke=16, cx=60, cy=60, circ=2*Math.PI*r;
  let off=0;
  const slices = cats.map(c => {
    const pct = total>0 ? c.amount/total : 0;
    const dash = pct*circ;
    const s = { catId:c.catId, dash, gap:circ-dash, offset:off };
    off += dash;
    return s;
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform:"rotate(-90deg)", flexShrink:0 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={T.border} strokeWidth={stroke} />
      {slices.map((s,i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={CATS[s.catId]?.color||"#ccc"} strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${s.gap}`} strokeDashoffset={-s.offset} strokeLinecap="butt" />
      ))}
    </svg>
  );
}

export default function SpendLens() {
  const [files, setFiles] = useState([]);
  const [stage, setStage] = useState("upload");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState(null);
  const [activeMonth, setActiveMonth] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const addFiles = (arr, type) => {
    const mapped = arr.map(f => ({ file:f, id:Date.now()+Math.random(), name:f.name, size:f.size, sourceId:type.id, sourceLabel:type.label }));
    setFiles(p => [...p, ...mapped]);
  };
  const removeFile = id => setFiles(p => p.filter(f => f.id !== id));

  const analyse = async () => {
    if (!files.length) return;
    setStage("analysing"); setError(null); setProgress(10); setProgressMsg("Reading your files…");
    try {
      const contents = await Promise.all(files.map(async f => {
        const c = await readFile(f.file);
        return { name:f.name, source:f.sourceLabel, content:c };
      }));
      setProgress(35); setProgressMsg("Parsing transactions…");

      const filesText = contents.map((fc, i) => {
        const body = fc.content.isPdf ? "[PDF binary — extract all visible transaction rows]" : (fc.content.text||"").slice(0,9000);
        return `\n=== File ${i+1}: ${fc.name} (${fc.source}) ===\n${body}`;
      }).join("\n");

      const prompt = `You are an expert Indian personal finance analyst. Analyse the uploaded bank/credit card/UPI statements and return ONLY raw valid JSON — no markdown, no explanation, no backticks.

STRICT PRIVACY RULES — never include in output:
- Salary, income, or credit amounts
- Account numbers, card numbers, IFSC codes
- Full name, phone number, email, home address
- Any PII whatsoever

Focus ONLY on DEBIT / SPEND transactions.

Category IDs to use: food, transport, shopping, entertainment, utilities, health, transfers, subscriptions, other

Smart categorisation hints:
- Swiggy/Zomato/Blinkit/BigBasket/Dunzo = food
- Ola/Uber/IRCTC/airline/metro = transport
- Amazon/Flipkart/Myntra/Ajio/Nykaa = shopping
- Netflix/Hotstar/Spotify/BookMyShow/PVR = subscriptions or entertainment
- Electricity/water/gas/wifi/mobile recharge = utilities
- Pharmacy/hospital/doctor/Apollo = health
- UPI to person / peer transfer = transfers
- SIP/insurance/loan EMI = skip (committed spend, not lifestyle)

Return this exact JSON:
{
  "months": [
    {
      "label": "Apr 2025",
      "totalSpent": 42000,
      "txnCount": 94,
      "categories": [{ "catId": "food", "amount": 9200, "count": 28 }],
      "topMerchants": [{ "name": "Swiggy", "amount": 3800, "count": 11, "catId": "food" }],
      "paymentModes": { "upi": 24000, "creditCard": 14000, "debit": 3000, "cash": 1000 },
      "weeklySpend": [4200, 7800, 9100, 12400, 5100, 2600, 800],
      "biggestLeak": { "merchant": "Swiggy", "amount": 3800, "count": 11, "catId": "food", "callout": "You ordered food delivery 11 times — mostly weekday evenings" }
    }
  ],
  "momComparison": [{ "catId": "food", "months": { "Mar 2025": 7200, "Apr 2025": 9200 } }],
  "insights": [{ "type": "warn", "icon": "🔥", "label": "Specific title", "value": "Concrete stat", "sub": "Actionable advice specific to their data" }],
  "dataQuality": "good",
  "periodsFound": "Mar–Apr 2025"
}

Rules for insights:
- Generate 4–6 insights. Reference actual merchants/amounts. Never generic.
- Types: warn, amber, good, info

weeklySpend: [Sun,Mon,Tue,Wed,Thu,Fri,Sat] totals.
If files unreadable, return valid JSON with empty arrays and dataQuality: "limited".

Files:
${filesText}`;

      setProgress(55); setProgressMsg("Claude is reading your data…");

      // ✅ Calls /api/chat — your key stays safe on Vercel
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:4000, messages:[{ role:"user", content:prompt }] }),
      });

      setProgress(80); setProgressMsg("Building your dashboard…");

      const data = await resp.json();
      const raw = data.content?.find(b => b.type==="text")?.text || "";
      const clean = raw.replace(/```json|```/gi,"").trim();
      const parsed = JSON.parse(clean);

      setProgress(100); setProgressMsg("Done!");

      if (!parsed.months?.length) {
        setError("Couldn't parse transactions. Try CSV format for best results.");
        return setStage("upload");
      }

      setResult(parsed);
      setActiveMonth(parsed.months[parsed.months.length-1].label);
      setActiveTab("overview");
      setTimeout(() => setStage("done"), 300);
    } catch (e) {
      console.error(e);
      setError("Something went wrong. Try uploading as CSV for best results.");
      setStage("upload");
    }
  };

  if (stage === "upload") return (
    <div style={{ fontFamily:"'Inter',-apple-system,sans-serif", background:T.bg, minHeight:"100vh", maxWidth:480, margin:"0 auto", padding:"40px 24px 80px" }}>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}button{font-family:inherit;}`}</style>
      <div style={{ marginBottom:36 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <div style={{ width:36, height:36, background:T.accent, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🔍</div>
          <div style={{ fontSize:22, fontWeight:700, color:T.text, letterSpacing:-0.5 }}>SpendLens</div>
        </div>
        <div style={{ fontSize:14, color:T.sub, lineHeight:1.6 }}>Upload your statements and get a clear, private view of where your money actually goes.</div>
      </div>
      <div style={{ border:`1px solid ${T.greenBorder}`, borderRadius:10, padding:"12px 14px", marginBottom:28, background:T.greenBg, display:"flex", gap:10 }}>
        <span style={{ fontSize:16, flexShrink:0 }}>🔒</span>
        <div style={{ fontSize:12, color:T.green, lineHeight:1.5 }}><strong>Your data is private.</strong> No account numbers, names, or income amounts appear in the analysis. Nothing is stored after you close this tab.</div>
      </div>
      {SOURCE_TYPES.map(t => <UploadZone key={t.id} type={t} files={files} onAdd={addFiles} onRemove={removeFile} />)}
      {error && <div style={{ border:`1px solid ${T.redBorder}`, borderRadius:10, padding:"10px 14px", marginBottom:16, background:T.redBg, fontSize:12, color:T.red }}>⚠️ {error}</div>}
      <button onClick={analyse} disabled={!files.length} style={{ width:"100%", padding:16, borderRadius:12, border:"none", background:files.length?T.accent:T.border, color:files.length?T.accentFg:T.muted, fontSize:15, fontWeight:600, cursor:files.length?"pointer":"default", transition:"background 0.15s" }}>
        {files.length ? `Analyse ${files.length} file${files.length>1?"s":""} →` : "Upload at least one file"}
      </button>
      <div style={{ textAlign:"center", fontSize:11, color:T.muted, marginTop:12 }}>Supports PDF, CSV, and Excel</div>
    </div>
  );

  if (stage === "analysing") return (
    <div style={{ fontFamily:"'Inter',-apple-system,sans-serif", background:T.bg, minHeight:"100vh", maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:32 }}>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <div style={{ width:48, height:48, background:T.accent, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, marginBottom:20 }}>🔍</div>
      <div style={{ fontSize:18, fontWeight:700, color:T.text, marginBottom:6 }}>Analysing your data</div>
      <div style={{ fontSize:13, color:T.sub, marginBottom:28, textAlign:"center" }}>{progressMsg}</div>
      <div style={{ width:240, height:4, background:T.border, borderRadius:99, overflow:"hidden" }}>
        <div style={{ width:`${progress}%`, height:"100%", background:T.accent, borderRadius:99, transition:"width 0.5s ease" }} />
      </div>
      <div style={{ fontSize:11, color:T.muted, marginTop:8 }}>{progress}%</div>
    </div>
  );

  const month = result?.months?.find(m => m.label===activeMonth) || result?.months?.[0];
  const cats = [...(month?.categories||[])].sort((a,b)=>b.amount-a.amount);
  const total = month?.totalSpent||0;
  const modes = month?.paymentModes||{};
  const modeTotal = Object.values(modes).reduce((a,b)=>a+b,0);
  const leak = month?.biggestLeak;
  const hasMultiMonth = result?.months?.length>1;
  const tabs = ["overview","patterns",...(hasMultiMonth?["compare"]:[]),"insights"];

  return (
    <div style={{ fontFamily:"'Inter',-apple-system,sans-serif", background:T.bg, minHeight:"100vh", maxWidth:480, margin:"0 auto", padding:"24px 20px 80px" }}>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}button{font-family:inherit;}`}</style>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:28, height:28, background:T.accent, borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>🔍</div>
          <div style={{ fontSize:16, fontWeight:700, color:T.text }}>SpendLens</div>
        </div>
        <button onClick={() => { setStage("upload"); setResult(null); }} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, padding:"6px 12px", fontSize:12, fontWeight:500, color:T.sub, cursor:"pointer" }}>+ Add files</button>
      </div>

      {result.months.length>1 && (
        <div style={{ display:"flex", gap:6, overflowX:"auto", marginBottom:20, paddingBottom:2 }}>
          {result.months.map(m => (
            <button key={m.label} onClick={() => setActiveMonth(m.label)} style={{ flexShrink:0, padding:"5px 14px", borderRadius:20, border:`1px solid ${activeMonth===m.label?T.accent:T.border}`, background:activeMonth===m.label?T.accent:T.bg, color:activeMonth===m.label?T.accentFg:T.sub, fontSize:12, fontWeight:500, cursor:"pointer", transition:"all 0.15s" }}>{m.label}</button>
          ))}
        </div>
      )}

      {leak && (
        <div style={{ border:`1.5px solid ${T.redBorder}`, borderRadius:14, padding:"16px 18px", marginBottom:16, background:T.redBg, display:"flex", gap:14, alignItems:"center" }}>
          <div style={{ fontSize:28, flexShrink:0 }}>{CATS[leak.catId]?.icon||"💸"}</div>
          <div>
            <div style={{ fontSize:11, fontWeight:700, color:T.red, letterSpacing:0.5, textTransform:"uppercase", marginBottom:3 }}>Biggest Leak This Month</div>
            <div style={{ fontSize:17, fontWeight:700, color:T.text }}>{leak.merchant} · {fmt(leak.amount)}</div>
            <div style={{ fontSize:12, color:T.sub, marginTop:3 }}>{leak.callout}</div>
          </div>
        </div>
      )}

      <div style={{ display:"flex", gap:2, background:T.surface, borderRadius:10, padding:3, marginBottom:20, border:`1px solid ${T.border}` }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex:1, padding:"7px 4px", borderRadius:8, border:"none", background:activeTab===tab?T.bg:"transparent", color:activeTab===tab?T.text:T.muted, fontSize:12, fontWeight:activeTab===tab?600:400, cursor:"pointer", transition:"all 0.15s", boxShadow:activeTab===tab?"0 1px 3px rgba(0,0,0,0.08)":"none", textTransform:"capitalize" }}>{tab}</button>
        ))}
      </div>

      {activeTab==="overview" && (
        <>
          <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:20, marginBottom:14, display:"flex", gap:16, alignItems:"center" }}>
            <Donut cats={cats} total={total} />
            <div>
              <div style={{ fontSize:11, color:T.muted, fontWeight:500, textTransform:"uppercase", letterSpacing:0.8, marginBottom:4 }}>Total Spent · {month?.label}</div>
              <div style={{ fontSize:30, fontWeight:700, color:T.text, letterSpacing:-1 }}>{fmt(total)}</div>
              <div style={{ fontSize:12, color:T.muted, marginTop:4 }}>{month?.txnCount||0} transactions</div>
              {result?.dataQuality==="limited" && <Tag color={T.amber}>Partial data</Tag>}
            </div>
          </div>

          <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18, marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:14 }}>Where it went</div>
            {cats.length>0 ? cats.map((c,i) => {
              const cat=CATS[c.catId], pct=total>0?(c.amount/total)*100:0;
              return (
                <div key={i} style={{ marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ fontSize:15 }}>{cat?.icon||"📦"}</span>
                      <span style={{ fontSize:13, fontWeight:500, color:T.text }}>{cat?.label||c.catId}</span>
                      <span style={{ fontSize:11, color:T.muted }}>{c.count}×</span>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:13, fontWeight:600, color:T.text }}>{fmt(c.amount)}</span>
                      <span style={{ fontSize:11, color:T.muted, width:32, textAlign:"right" }}>{Math.round(pct)}%</span>
                    </div>
                  </div>
                  <div style={{ height:5, background:T.surface, borderRadius:99, overflow:"hidden", border:`1px solid ${T.border}` }}>
                    <div style={{ width:`${pct}%`, height:"100%", background:cat?.color||"#ccc", borderRadius:99, transition:"width 0.7s ease" }} />
                  </div>
                </div>
              );
            }) : <div style={{ fontSize:13, color:T.muted, textAlign:"center", padding:"16px 0" }}>No category data found</div>}
          </div>

          {month?.topMerchants?.length>0 && (
            <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18, marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:14 }}>Top merchants</div>
              {month.topMerchants.slice(0,7).map((m,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:i<Math.min(6,month.topMerchants.length-1)?`1px solid ${T.border}`:"none" }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:(CATS[m.catId]?.color||"#ccc")+"18", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{CATS[m.catId]?.icon||"📦"}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:500, color:T.text }}>{m.name}</div>
                    <div style={{ fontSize:11, color:T.muted, marginTop:1 }}>{m.count}× · {CATS[m.catId]?.label||""}</div>
                  </div>
                  <div style={{ fontSize:13, fontWeight:600, color:T.text }}>{fmt(m.amount)}</div>
                </div>
              ))}
            </div>
          )}

          {modeTotal>0 && (
            <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18 }}>
              <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:14 }}>How you paid</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {[{key:"upi",label:"UPI",icon:"📲"},{key:"creditCard",label:"Credit Card",icon:"💳"},{key:"debit",label:"Debit Card",icon:"🏦"},{key:"cash",label:"Cash",icon:"💵"}]
                  .filter(m=>modes[m.key]>0).map(m => (
                    <div key={m.key} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"12px 14px" }}>
                      <div style={{ fontSize:18, marginBottom:6 }}>{m.icon}</div>
                      <div style={{ fontSize:14, fontWeight:700, color:T.text }}>{fmt(modes[m.key])}</div>
                      <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{m.label} · {Math.round((modes[m.key]/modeTotal)*100)}%</div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}

      {activeTab==="patterns" && (
        <>
          {month?.weeklySpend && (
            <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18, marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:4 }}>Which day do you spend most?</div>
              <div style={{ fontSize:12, color:T.muted, marginBottom:16 }}>
                {(() => { const max=Math.max(...month.weeklySpend), dayIdx=month.weeklySpend.indexOf(max); return `You spend the most on ${DAYS[dayIdx]}s — ${fmtK(max)} on average`; })()}
              </div>
              <WeeklyChart data={month.weeklySpend} />
            </div>
          )}
          <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18, marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:14 }}>Transaction frequency</div>
            {cats.map((c,i) => {
              const cat=CATS[c.catId], maxCount=Math.max(...cats.map(x=>x.count),1);
              return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                  <span style={{ fontSize:15, flexShrink:0 }}>{cat?.icon||"📦"}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:12, color:T.text }}>{cat?.label}</span>
                      <span style={{ fontSize:11, color:T.muted }}>{c.count} times · avg {fmt(c.amount/c.count)}</span>
                    </div>
                    <div style={{ height:4, background:T.surface, borderRadius:99, border:`1px solid ${T.border}`, overflow:"hidden" }}>
                      <div style={{ width:`${(c.count/maxCount)*100}%`, height:"100%", background:cat?.color||"#ccc", borderRadius:99 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {modes.creditCard>0 && (
            <div style={{ border:`1px solid ${T.amberBorder}`, borderRadius:14, padding:"14px 16px", background:T.amberBg }}>
              <div style={{ fontSize:13, fontWeight:600, color:T.amber, marginBottom:4 }}>💳 Credit card shadow balance</div>
              <div style={{ fontSize:13, color:T.text, fontWeight:600 }}>{fmt(modes.creditCard)}</div>
              <div style={{ fontSize:12, color:T.sub, marginTop:4, lineHeight:1.5 }}>This is real money you owe but it hasn't left your bank yet. It will hit next billing cycle — don't forget to account for it.</div>
            </div>
          )}
        </>
      )}

      {activeTab==="compare" && hasMultiMonth && (
        <>
          <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18, marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:4 }}>Month-on-month total</div>
            <div style={{ fontSize:12, color:T.muted, marginBottom:16 }}>How your total spend changed</div>
            <div style={{ display:"flex", gap:8, alignItems:"flex-end", marginBottom:8 }}>
              {result.months.map((m,i) => {
                const maxSpend=Math.max(...result.months.map(x=>x.totalSpent),1), h=Math.max((m.totalSpent/maxSpend)*90,8), isLast=i===result.months.length-1;
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                    <div style={{ fontSize:10, color:T.sub, fontWeight:600 }}>{fmtK(m.totalSpent)}</div>
                    <div style={{ width:"100%", height:h, background:isLast?T.accent:T.border, borderRadius:6, transition:"height 0.6s ease" }} />
                    <div style={{ fontSize:10, color:isLast?T.text:T.muted, fontWeight:isLast?700:400, textAlign:"center" }}>{m.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
          {result?.momComparison?.length>0 && (
            <div style={{ border:`1px solid ${T.border}`, borderRadius:14, padding:18 }}>
              <div style={{ fontSize:14, fontWeight:600, color:T.text, marginBottom:14 }}>Category changes</div>
              <div style={{ fontSize:11, color:T.muted, marginBottom:12 }}>Compared to previous month</div>
              {result.momComparison.map((c,i) => {
                const labels=Object.keys(c.months);
                if (labels.length<2) return null;
                const prev=c.months[labels[labels.length-2]], curr=c.months[labels[labels.length-1]], cat=CATS[c.catId];
                return <MoMRow key={i} label={cat?.label||c.catId} icon={cat?.icon||"📦"} current={curr} previous={prev} />;
              })}
            </div>
          )}
        </>
      )}

      {activeTab==="insights" && (
        <>
          <div style={{ fontSize:13, color:T.sub, marginBottom:16, lineHeight:1.5 }}>Based on your actual transactions — not generic advice.</div>
          {result?.insights?.length>0
            ? result.insights.map((ins,i) => <Insight key={i} data={ins} />)
            : <div style={{ fontSize:13, color:T.muted, textAlign:"center", padding:24 }}>No insights generated. Try uploading more data.</div>}
        </>
      )}

      <div style={{ textAlign:"center", fontSize:11, color:T.muted, marginTop:24 }}>🔒 No account numbers or sensitive data shown</div>
    </div>
  );
}
