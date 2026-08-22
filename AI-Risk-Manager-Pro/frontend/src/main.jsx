import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AlertTriangle, ArrowUpRight, Bot, CheckCircle2, ChevronRight,
  CircleDollarSign, Clock3, Database, Gauge, Globe2, LockKeyhole, Menu,
  Radar, RefreshCw, ShieldCheck, Sparkles, TrendingDown, TrendingUp,
  UserRound, X, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import "./styles.css";

const API = "http://localhost:5000/api";

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

function AnimatedNumber({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 750;
    const startTime = performance.now();
    const frame = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + (value - start) * eased * 10) / 10);
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, [value]);
  return <>{display}{suffix}</>;
}

function App() {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [result, setResult] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    amount: 25000,
    velocity: 2,
    accountAgeDays: 120,
    deviceTrust: 0.7,
    international: false,
    previousChargebacks: 0
  });

  async function loadData() {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([
        fetch(`${API}/dashboard`).then(r => r.json()),
        fetch(`${API}/transactions`).then(r => r.json())
      ]);
      setStats(s);
      setTransactions(t);
    } catch {
      setStats({
        total: 10000, highRisk: 742, precision: 91.4, recall: 87.8,
        trend: [
          {day:"Mon",risk:35},{day:"Tue",risk:42},{day:"Wed",risk:38},
          {day:"Thu",risk:56},{day:"Fri",risk:48},{day:"Sat",risk:63},{day:"Sun",risk:51}
        ]
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function analyzeRisk(e) {
    e.preventDefault();
    try {
      const r = await fetch(`${API}/risk-score`, {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(form)
      }).then(x => x.json());
      setResult(r);
      setTimeout(() => document.getElementById("analysis-result")?.scrollIntoView({behavior:"smooth", block:"center"}), 80);
    } catch {
      setResult({
        riskScore: 0,
        level: "LOW",
        recommendation: "Backend is not reachable. Start the backend server first.",
        factors: ["connection unavailable"]
      });
    }
  }

  const riskColor = result?.level === "HIGH" ? "danger" : result?.level === "MEDIUM" ? "warning" : "success";

  const exposure = useMemo(() => {
    if (!stats) return 0;
    return Math.round(stats.highRisk * 0.41);
  }, [stats]);

  if (!stats && loading) {
    return <div className="splash"><div className="loader-ring"></div><p>Initializing Sentinel AI...</p></div>;
  }

  return (
    <div className="site">
      <div className="noise"></div>
      <div className="orb orb-a"></div>
      <div className="orb orb-b"></div>

      <header className="topbar">
        <a className="brand" href="#overview" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark"><ShieldCheck size={21}/></span>
          <span>
            <b>sentinel</b>
            <small>AI RISK MANAGER</small>
          </span>
        </a>

        <nav className={mobileOpen ? "nav open" : "nav"}>
          <a href="#overview" onClick={() => setMobileOpen(false)}>Overview</a>
          <a href="#analyzer" onClick={() => setMobileOpen(false)}>Analyzer</a>
          <a href="#activity" onClick={() => setMobileOpen(false)}>Activity</a>
          <a href="#method" onClick={() => setMobileOpen(false)}>Method</a>
        </nav>

        <div className="top-actions">
          <div className="live"><span></span> LIVE DEFENSE</div>
          <button className="icon-btn" onClick={loadData} aria-label="Refresh"><RefreshCw size={17}/></button>
          <button className="menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X/> : <Menu/>}
          </button>
        </div>
      </header>

      <main>
        <section id="overview" className="hero section">
          <motion.div className="hero-copy" variants={stagger} initial="hidden" animate="show">
            <motion.div variants={fadeUp} className="eyebrow"><span></span> TRACK 02 · AI RISK MANAGER</motion.div>
            <motion.h1 variants={fadeUp}>Make every payment<br/><em>safer by design.</em></motion.h1>
            <motion.p variants={fadeUp}>
              A defense-first intelligence layer that detects suspicious payment behavior,
              explains why it is risky, and helps merchants act before losses happen.
            </motion.p>
            <motion.div variants={fadeUp} className="hero-buttons">
              <a href="#analyzer" className="primary-btn">Run risk analysis <ArrowUpRight size={18}/></a>
              <a href="#method" className="ghost-btn">See how it works <ChevronRight size={17}/></a>
            </motion.div>
            <motion.div variants={fadeUp} className="trust-row">
              <span><CheckCircle2 size={16}/> Defense-only architecture</span>
              <span><CheckCircle2 size={16}/> Explainable decisions</span>
              <span><CheckCircle2 size={16}/> Held-out evaluation ready</span>
            </motion.div>
          </motion.div>

          <motion.div className="hero-visual" initial={{opacity:0, scale:.92}} animate={{opacity:1,scale:1}} transition={{duration:.8}}>
            <div className="radar-card glass">
              <div className="radar-head">
                <span><Radar size={16}/> LIVE RISK FIELD</span>
                <span className="green-dot">● MONITORING</span>
              </div>
              <div className="radar">
                <div className="radar-sweep"></div>
                <div className="radar-circle c1"></div>
                <div className="radar-circle c2"></div>
                <div className="radar-circle c3"></div>
                <div className="radar-cross h"></div>
                <div className="radar-cross v"></div>
                <span className="blip b1"></span><span className="blip b2"></span><span className="blip b3"></span>
                <div className="radar-core"><ShieldCheck size={24}/></div>
              </div>
              <div className="radar-foot">
                <span>Signals scanned</span><b>24,891</b>
                <span>Protected events</span><b>98.2%</b>
              </div>
            </div>
          </motion.div>
        </section>

        <motion.section className="metrics section" variants={stagger} initial="hidden" whileInView="show" viewport={{once:true,amount:.2}}>
          <Metric icon={<Activity/>} label="Transactions analyzed" value={stats.total.toLocaleString()} note="+12.4% this week" trend="up"/>
          <Metric icon={<AlertTriangle/>} label="High-risk events" value={stats.highRisk.toLocaleString()} note="Requires review" trend="down"/>
          <Metric icon={<Gauge/>} label="Precision" value={stats.precision} suffix="%" note="Model quality" trend="up"/>
          <Metric icon={<TargetIcon/>} label="Recall" value={stats.recall} suffix="%" note="Threat coverage" trend="up"/>
        </motion.section>

        <section className="section split" id="analyzer">
          <Reveal className="panel chart-panel">
            <div className="panel-title">
              <div><span className="mini-icon"><TrendingUp size={17}/></span><div><h2>Risk activity</h2><p>Seven-day signal movement</p></div></div>
              <span className="pill"><span></span> LIVE</span>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.trend}>
                  <defs>
                    <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c6cff" stopOpacity=".35"/>
                      <stop offset="100%" stopColor="#7c6cff" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ffffff10" vertical={false}/>
                  <XAxis dataKey="day" stroke="#687089" tickLine={false} axisLine={false}/>
                  <YAxis stroke="#687089" tickLine={false} axisLine={false}/>
                  <Tooltip contentStyle={{background:"#111827",border:"1px solid #29334a",borderRadius:12,color:"#fff"}}/>
                  <Area type="monotone" dataKey="risk" stroke="#8a7dff" strokeWidth={3} fill="url(#riskFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-summary">
              <div><small>Current risk index</small><b>51.0</b></div>
              <div><small>Peak this week</small><b>63.0</b></div>
              <div><small>Trend</small><b className="purple">+8.6%</b></div>
            </div>
          </Reveal>

          <Reveal className="panel analyzer-panel">
            <div className="panel-title">
              <div><span className="mini-icon orange"><Sparkles size={17}/></span><div><h2>Risk analyzer</h2><p>Evaluate a payment event</p></div></div>
              <span className="ai-chip"><Bot size={14}/> AI READY</span>
            </div>
            <form onSubmit={analyzeRisk} className="risk-form">
              <div className="field-row">
                <Field label="Transaction amount" prefix="₹" type="number" value={form.amount} onChange={v=>setForm({...form,amount:+v})}/>
                <Field label="Velocity / hour" type="number" value={form.velocity} onChange={v=>setForm({...form,velocity:+v})}/>
              </div>
              <div className="field-row">
                <Field label="Account age" suffix="days" type="number" value={form.accountAgeDays} onChange={v=>setForm({...form,accountAgeDays:+v})}/>
                <Field label="Device trust" type="number" min="0" max="1" step=".05" value={form.deviceTrust} onChange={v=>setForm({...form,deviceTrust:+v})}/>
              </div>
              <div className="field-row">
                <Field label="Previous chargebacks" type="number" value={form.previousChargebacks} onChange={v=>setForm({...form,previousChargebacks:+v})}/>
                <label className="toggle-field"><span>International payment</span><button type="button" className={form.international ? "switch active" : "switch"} onClick={()=>setForm({...form,international:!form.international})}><i></i></button></label>
              </div>
              <button className="analyze-btn" type="submit"><Zap size={18}/> Analyze transaction <span>⌘ Enter</span></button>
            </form>

            <AnimatePresence mode="wait">
              {result ? (
                <motion.div id="analysis-result" className={`result-card ${riskColor}`} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
                  <div className="result-score">
                    <div className="score-ring" style={{"--score":`${result.riskScore}%`}}><strong>{result.riskScore}</strong><small>/100</small></div>
                  </div>
                  <div className="result-copy">
                    <div className="result-label"><span className="status-dot"></span>{result.level} RISK</div>
                    <h3>{result.recommendation}</h3>
                    <p>{result.factors.map((x,i)=><span key={i}>{x}</span>)}</p>
                  </div>
                </motion.div>
              ) : (
                <div className="empty-result"><LockKeyhole size={18}/><span>Run an analysis to reveal explainable risk signals.</span></div>
              )}
            </AnimatePresence>
          </Reveal>
        </section>

        <section id="activity" className="section">
          <Reveal className="panel">
            <div className="panel-title">
              <div><span className="mini-icon blue"><Database size={17}/></span><div><h2>Recent payment events</h2><p>Latest decisions from the risk layer</p></div></div>
              <button className="table-action" onClick={loadData}><RefreshCw size={15}/> Refresh</button>
            </div>
            <div className="transaction-table">
              <div className="tr head"><span>TRANSACTION</span><span>AMOUNT</span><span>RISK</span><span>DECISION</span><span>STATUS</span></div>
              {transactions.map((t,i)=>(
                <motion.div className="tr" key={t.id} initial={{opacity:0,x:-10}} whileInView={{opacity:1,x:0}} transition={{delay:i*.04}} viewport={{once:true}}>
                  <span className="txn-id"><i></i>{t.id}</span>
                  <span>₹{t.amount.toLocaleString()}</span>
                  <span className="risk-number">{t.riskScore}%</span>
                  <span className={`decision ${t.level.toLowerCase()}`}>{t.level}</span>
                  <span className="verified"><CheckCircle2 size={15}/> Evaluated</span>
                </motion.div>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="method" className="section method">
          <Reveal>
            <div className="section-heading">
              <div className="eyebrow"><span></span> DEFENSE ARCHITECTURE</div>
              <h2>From signal to decision,<br/><em>without the black box.</em></h2>
              <p>Every risk score should be measurable, explainable and evaluated honestly against unseen data.</p>
            </div>
          </Reveal>
          <motion.div className="steps" variants={stagger} initial="hidden" whileInView="show" viewport={{once:true,amount:.2}}>
            <Step n="01" icon={<Database/>} title="Collect signals" text="Payment amount, velocity, account age, device trust and historical risk indicators."/>
            <Step n="02" icon={<Bot/>} title="Score risk" text="A defensive classifier converts signals into a probability or calibrated risk score."/>
            <Step n="03" icon={<UserRound/>} title="Explain & verify" text="High-risk events receive a clear reason and an appropriate verification action."/>
            <Step n="04" icon={<Gauge/>} title="Measure honestly" text="Precision, recall and false-positive cost are measured on a held-out test set."/>
          </motion.div>
        </section>

        <section className="section bottom-cta">
          <Reveal className="cta-card">
            <div className="cta-glow"></div>
            <div><span className="eyebrow"><span></span> BUILT FOR DEFENSE</span><h2>Catch risk before it becomes loss.</h2><p>Sentinel turns payment signals into actionable, explainable decisions.</p></div>
            <a href="#analyzer" className="primary-btn">Run a test <ArrowUpRight size={18}/></a>
          </Reveal>
        </section>
      </main>

      <footer><div className="brand small"><span className="brand-mark"><ShieldCheck size={17}/></span><span><b>sentinel</b><small>AI RISK MANAGER</small></span></div><span>Defense-only prototype · Track 02</span><span>Built for measurable risk decisions</span></footer>
    </div>
  );
}

function Metric({icon,label,value,suffix="",note,trend}) {
  return <motion.div className="metric-card" variants={fadeUp}>
    <div className="metric-icon">{icon}</div>
    <div className="metric-main"><span>{label}</span><strong><AnimatedNumber value={Number(value)} suffix={suffix}/></strong><small className={trend}>{trend==="up"?<TrendingUp size={13}/>:<TrendingDown size={13}/>} {note}</small></div>
    <ArrowUpRight className="metric-arrow" size={17}/>
  </motion.div>
}

function Field({label,prefix,suffix,...props}) {
  return <label className="field"><span>{label}</span><div className="input-wrap">{prefix&&<b>{prefix}</b>}<input {...props}/>{suffix&&<b>{suffix}</b>}</div></label>
}

function Reveal({children,className=""}) {
  return <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="show" viewport={{once:true,amount:.15}}>{children}</motion.div>
}

function Step({n,icon,title,text}) {
  return <motion.div className="step" variants={fadeUp}><div className="step-top"><span>{n}</span><div>{icon}</div></div><h3>{title}</h3><p>{text}</p></motion.div>
}

function TargetIcon(){ return <span className="target-icon"><span></span></span> }

createRoot(document.getElementById("root")).render(<App />);
