import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell } from "recharts";

const TARGETS = { sleep: 8, water: 8, exercise: 1, ai: 2, reading: 1, journaling: 1 };

const HABIT_COLORS = {
  sleep: "#818cf8", water: "#38bdf8", exercise: "#34d399",
  ai: "#f472b6", reading: "#fbbf24", journaling: "#fb923c",
};

const HABIT_LABELS = {
  sleep: "Sleep (hrs)", water: "Water (glasses)", exercise: "Exercise (sessions)",
  ai: "AI Learning (hrs)", reading: "Reading (hrs)", journaling: "Journaling (entries)",
};

const rawHabits = [
  { day: "Mon", sleep: 7, water: 6, exercise: 1, ai: 2, reading: 1, journaling: 1 },
  { day: "Tue", sleep: 6, water: 8, exercise: 0, ai: 3, reading: 2, journaling: 0 },
  { day: "Wed", sleep: 8, water: 7, exercise: 1, ai: 1, reading: 1, journaling: 1 },
  { day: "Thu", sleep: 7, water: 5, exercise: 1, ai: 4, reading: 0, journaling: 1 },
  { day: "Fri", sleep: 5, water: 9, exercise: 1, ai: 2, reading: 2, journaling: 0 },
  { day: "Sat", sleep: 9, water: 8, exercise: 1, ai: 3, reading: 3, journaling: 1 },
  { day: "Sun", sleep: 8, water: 7, exercise: 0, ai: 1, reading: 2, journaling: 1 },
];

const fitnessData = [
  { day: "Mon", steps: 7200, mins: 42 },
  { day: "Tue", steps: 9100, mins: 55 },
  { day: "Wed", steps: 5400, mins: 30 },
  { day: "Thu", steps: 11200, mins: 68 },
  { day: "Fri", steps: 8700, mins: 50 },
  { day: "Sat", steps: 13500, mins: 80 },
  { day: "Sun", steps: 6300, mins: 38 },
];

const financeData = [
  { month: "Sep", income: 18000, expenses: 14500 },
  { month: "Oct", income: 18000, expenses: 15200 },
  { month: "Nov", income: 18000, expenses: 13800 },
  { month: "Dec", income: 20000, expenses: 17500 },
  { month: "Jan", income: 20000, expenses: 15000 },
  { month: "Feb", income: 20000, expenses: 14200 },
  { month: "Mar", income: 22000, expenses: 16000 },
];

// Convert raw to % of target, capped at 100
const habitsData = rawHabits.map(d => {
  const row = { day: d.day };
  Object.keys(TARGETS).forEach(k => {
    row[k] = Math.min(100, Math.round((d[k] / TARGETS[k]) * 100));
    row[`_raw_${k}`] = d[k];
  });
  return row;
});

const tabs = ["Fitness", "Habits", "Finance"];

const getBarColor = (pct) => {
  if (pct >= 100) return "#34d399";
  if (pct >= 70) return "#fbbf24";
  return "#f87171";
};

const AnimatedNumber = ({ value, prefix = "", suffix = "" }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1200, step = value / (duration / 16);
    const t = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(t); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{prefix}{display.toLocaleString()}{suffix}</span>;
};

const CustomTooltip = ({ active, payload, label, isHabit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1e2030", border: "1px solid #3b3f5c", borderRadius: 10, padding: "10px 16px", minWidth: 160 }}>
      <p style={{ color: "#a0aec0", marginBottom: 6, fontWeight: 600 }}>{label}</p>
      {payload.map((p, i) => {
        const raw = isHabit ? p.payload[`_raw_${p.dataKey}`] : null;
        const target = isHabit ? TARGETS[p.dataKey] : null;
        const unit = isHabit ? HABIT_LABELS[p.dataKey]?.match(/\(([^)]+)\)/)?.[1] || "" : "";
        return (
          <div key={i} style={{ marginBottom: 4 }}>
            <p style={{ color: p.fill || p.color, margin: "2px 0", fontSize: 13 }}>
              <strong>{p.name}</strong>
            </p>
            {isHabit ? (
              <p style={{ color: "#cbd5e1", fontSize: 12, margin: 0 }}>
                {raw} / {target} {unit} — <span style={{ color: getBarColor(p.value), fontWeight: 700 }}>{p.value}%</span>
              </p>
            ) : (
              <p style={{ color: "#cbd5e1", fontSize: 12, margin: 0 }}>{p.value}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Weekly summary card per habit
const HabitSummaryRow = ({ habitKey }) => {
  const vals = rawHabits.map(d => d[habitKey]);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const pct = Math.min(100, Math.round((avg / TARGETS[habitKey]) * 100));
  const metDays = vals.filter(v => v >= TARGETS[habitKey]).length;
  const color = getBarColor(pct);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <div style={{ width: 110, fontSize: 12, color: "#94a3b8", textAlign: "right", flexShrink: 0 }}>
        {habitKey.charAt(0).toUpperCase() + habitKey.slice(1)}
      </div>
      <div style={{ flex: 1, background: "#0f1117", borderRadius: 99, height: 10, overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`, height: "100%", borderRadius: 99,
          background: `linear-gradient(90deg, ${color}99, ${color})`,
          transition: "width 1s ease",
        }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color, width: 38, textAlign: "right" }}>{pct}%</div>
      <div style={{ fontSize: 11, color: "#64748b", width: 48 }}>{metDays}/7 days</div>
    </div>
  );
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Fitness");
  const [activeHabit, setActiveHabit] = useState("sleep");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, [activeTab]);

  const statCards = {
    Fitness: [
      { label: "Avg Steps", value: Math.round(fitnessData.reduce((a, d) => a + d.steps, 0) / 7), suffix: " /day" },
      { label: "Avg Workout", value: Math.round(fitnessData.reduce((a, d) => a + d.mins, 0) / 7), suffix: " mins" },
      { label: "Best Day", value: 13500, suffix: " steps" },
    ],
    Habits: [
      { label: "Weekly Avg Hit", value: Math.round(Object.keys(TARGETS).reduce((sum, k) => {
          const avg = rawHabits.reduce((a, d) => a + d[k], 0) / 7;
          return sum + Math.min(100, (avg / TARGETS[k]) * 100);
        }, 0) / Object.keys(TARGETS).length), suffix: "%" },
      { label: "Perfect Days", value: rawHabits.filter(d => Object.keys(TARGETS).every(k => d[k] >= TARGETS[k])).length, suffix: "/7" },
      { label: "Best Habit", value: 0, label2: "Sleep" },
    ],
    Finance: [
      { label: "Avg Income", value: Math.round(financeData.reduce((a, d) => a + d.income, 0) / financeData.length), prefix: "₹" },
      { label: "Avg Expenses", value: Math.round(financeData.reduce((a, d) => a + d.expenses, 0) / financeData.length), prefix: "₹" },
      { label: "Avg Savings", value: Math.round(financeData.reduce((a, d) => a + (d.income - d.expenses), 0) / financeData.length), prefix: "₹" },
    ],
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", color: "#e2e8f0", fontFamily: "'Inter',sans-serif", padding: "28px 20px" }}>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, margin: 0, background: "linear-gradient(90deg,#818cf8,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            ⚡ Personal Dashboard
          </h1>
          <p style={{ color: "#64748b", fontSize: 13, margin: "4px 0 0" }}>Week of March 10, 2026</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              padding: "8px 20px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: activeTab === t ? "linear-gradient(135deg,#818cf8,#38bdf8)" : "#1e2030",
              color: activeTab === t ? "#fff" : "#64748b",
              transition: "all 0.2s",
              boxShadow: activeTab === t ? "0 0 16px #818cf855" : "none",
            }}>{t}</button>
          ))}
        </div>

        {/* Stat Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
          {statCards[activeTab].map((c, i) => (
            <div key={i} style={{
              background: "#1e2030", borderRadius: 14, padding: "18px 20px",
              border: "1px solid #2d3154",
              opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(12px)",
              transition: `opacity 0.4s ${i * 0.1}s, transform 0.4s ${i * 0.1}s`,
            }}>
              <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 1 }}>{c.label}</p>
              {c.label2 ? (
                <p style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#34d399" }}>{c.label2}</p>
              ) : (
                <p style={{ fontSize: 24, fontWeight: 700, margin: 0, color: "#e2e8f0" }}>
                  <AnimatedNumber value={c.value} prefix={c.prefix || ""} suffix={c.suffix || ""} />
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Chart Area */}
        <div style={{
          background: "#1e2030", borderRadius: 18, padding: "24px 16px 20px",
          border: "1px solid #2d3154",
          opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)",
          transition: "opacity 0.5s 0.2s, transform 0.5s 0.2s",
        }}>

          {/* FITNESS */}
          {activeTab === "Fitness" && (
            <>
              <p style={{ color: "#a0aec0", fontWeight: 600, margin: "0 0 20px 8px" }}>Weekly Fitness Activity</p>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={fitnessData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3154" />
                  <XAxis dataKey="day" stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 13 }} />
                  <Line type="monotone" dataKey="steps" stroke="#818cf8" strokeWidth={2.5} dot={{ fill: "#818cf8", r: 4 }} activeDot={{ r: 6 }} name="Steps" />
                  <Line type="monotone" dataKey="mins" stroke="#38bdf8" strokeWidth={2.5} dot={{ fill: "#38bdf8", r: 4 }} activeDot={{ r: 6 }} name="Workout Mins" />
                </LineChart>
              </ResponsiveContainer>
            </>
          )}

          {/* HABITS */}
          {activeTab === "Habits" && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                <p style={{ color: "#a0aec0", fontWeight: 600, margin: 0 }}>% of Daily Target Hit</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {Object.keys(TARGETS).map(k => (
                    <button key={k} onClick={() => setActiveHabit(k)} style={{
                      padding: "4px 12px", borderRadius: 20, border: `1px solid ${activeHabit === k ? HABIT_COLORS[k] : "#2d3154"}`,
                      background: activeHabit === k ? HABIT_COLORS[k] + "22" : "transparent",
                      color: activeHabit === k ? HABIT_COLORS[k] : "#64748b",
                      fontSize: 12, cursor: "pointer", fontWeight: 600, transition: "all 0.2s",
                    }}>{k.charAt(0).toUpperCase() + k.slice(1)}</button>
                  ))}
                </div>
              </div>

              {/* Single habit bar chart with 100% reference line */}
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={habitsData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3154" />
                  <XAxis dataKey="day" stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis domain={[0, 110]} stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CustomTooltip isHabit />} />
                  <ReferenceLine y={100} stroke="#34d399" strokeDasharray="6 3" strokeWidth={1.5} label={{ value: "Target", fill: "#34d399", fontSize: 11, position: "insideTopRight" }} />
                  <Bar dataKey={activeHabit} name={activeHabit.charAt(0).toUpperCase() + activeHabit.slice(1)} radius={[6, 6, 0, 0]}>
                    {habitsData.map((entry, i) => (
                      <Cell key={i} fill={getBarColor(entry[activeHabit])} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div style={{ display: "flex", gap: 16, justifyContent: "center", margin: "12px 0 20px", fontSize: 12 }}>
                {[["#34d399","≥ 100% (Met)"],["#fbbf24","70–99% (Close)"],["#f87171","< 70% (Missed)"]].map(([c,l]) => (
                  <span key={l} style={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: "inline-block" }} />{l}
                  </span>
                ))}
              </div>

              {/* Weekly summary bars */}
              <div style={{ borderTop: "1px solid #2d3154", paddingTop: 20 }}>
                <p style={{ color: "#64748b", fontSize: 12, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 14px 0" }}>Weekly Average vs Target</p>
                {Object.keys(TARGETS).map(k => <HabitSummaryRow key={k} habitKey={k} />)}
              </div>
            </>
          )}

          {/* FINANCE */}
          {activeTab === "Finance" && (
            <>
              <p style={{ color: "#a0aec0", fontWeight: 600, margin: "0 0 20px 8px" }}>Monthly Income vs Expenses</p>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={financeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3154" />
                  <XAxis dataKey="month" stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis stroke="#4a5568" tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 13 }} />
                  <Line type="monotone" dataKey="income" stroke="#34d399" strokeWidth={2.5} dot={{ fill: "#34d399", r: 4 }} activeDot={{ r: 6 }} name="Income" />
                  <Line type="monotone" dataKey="expenses" stroke="#f472b6" strokeWidth={2.5} dot={{ fill: "#f472b6", r: 4 }} activeDot={{ r: 6 }} name="Expenses" />
                </LineChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
      </div>
    </div>
  );
}