"use client";

import { useState, useEffect } from "react";

type Tab = "overview" | "research" | "pipeline" | "archetypes" | "waitlist";

interface DashboardData {
  kpis: {
    totalSessions: number;
    completedSessions: number;
    abandonedSessions: number;
    completionRate: number;
    foundingMembers: number;
    emailCaptureRate: number;
    interviewCandidates: number;
    interviewOptIn: number;
  };
  archetypeDistribution: { archetype: string; count: number }[];
  signalAverages: { visibility: number; networking: number; opportunity: number; growth: number };
  recentReflections: { reflection: string; emotion: string; surprised: boolean; submittedAt: string }[];
  recentQuotes: { quote: string; emotion: string; theme: string; createdAt: string }[];
  emotions: { emotion: string; count: number }[];
  interviewPipeline: {
    id: string;
    priorityScore: number;
    reason: string;
    status: string;
    archetype: string;
    email: string | null;
    createdAt: string;
  }[];
}

const ARCHETYPE_COLORS: Record<string, string> = {
  SILENT_BUILDER: "#6366F1",
  HIDDEN_ACHIEVER: "#F59E0B",
  EMERGING_CONNECTOR: "#14B8A6",
  OPPORTUNITY_SEEKER: "#EC4899",
  GROWTH_EXPLORER: "#8B5CF6",
  OPPORTUNITY_READY: "#10B981",
};

const ARCHETYPE_EMOJIS: Record<string, string> = {
  SILENT_BUILDER: "🔨",
  HIDDEN_ACHIEVER: "🏆",
  EMERGING_CONNECTOR: "🌐",
  OPPORTUNITY_SEEKER: "🧭",
  GROWTH_EXPLORER: "🔭",
  OPPORTUNITY_READY: "🚀",
};

export default function DashboardPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");

  const login = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", {
        headers: { authorization: `Bearer ${password}` },
      });
      if (res.ok) {
        const d = await res.json();
        setData(d);
        setAuthed(true);
        document.cookie = `dashboard_auth=${password}; path=/`;
      } else {
        setAuthError(true);
      }
    } catch (e) {
      setAuthError(true);
    }
    setLoading(false);
  };

  const formatArchetypeName = (key: string) =>
    key
      .split("_")
      .map((w) => w[0] + w.slice(1).toLowerCase())
      .join(" ");

  // ── LOGIN SCREEN ─────────────────────────────────────────────────────────

  if (!authed) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{ width: "100%", maxWidth: "400px", textAlign: "center" }}
          className="animate-fadeInUp"
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>🔐</div>
          <h2 style={{ marginBottom: "8px" }}>Founder Dashboard</h2>
          <p style={{ marginBottom: "32px", fontSize: "0.9375rem" }}>
            Research Operating System — internal access only
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input
              id="dashboard-password"
              type="password"
              className="input"
              placeholder="Enter dashboard password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
            />
            {authError && (
              <p style={{ color: "#EC4899", fontSize: "0.875rem" }}>
                Incorrect password. Please try again.
              </p>
            )}
            <button
              className="btn btn--primary"
              id="dashboard-login-btn"
              onClick={login}
              disabled={loading}
            >
              {loading ? "Authenticating..." : "Access Dashboard →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // ── DASHBOARD ────────────────────────────────────────────────────────────

  const KPICard = ({
    label,
    value,
    sub,
    color,
  }: {
    label: string;
    value: string | number;
    sub?: string;
    color?: string;
  }) => (
    <div className="kpi-card">
      <div className="kpi-card__value" style={{ color: color ?? "var(--text-primary)" }}>
        {value}
      </div>
      <div className="kpi-card__label">{label}</div>
      {sub && <div className="kpi-card__change positive">{sub}</div>}
    </div>
  );

  const totalArchetypes = data.archetypeDistribution.reduce((s, a) => s + a.count, 0);

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: "rgba(6,11,24,0.95)",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "16px 0",
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="container flex items-center justify-between">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "var(--accent-teal)",
                  animation: "pulse-dot 2s infinite",
                }}
              />
              <span style={{ fontSize: "0.75rem", color: "var(--accent-teal)", fontWeight: 600 }}>
                LIVE
              </span>
            </div>
            <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem" }}>
              Research Operating System
            </h4>
          </div>
          <span style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
            Career Identity Engine v1.0
          </span>
        </div>
      </div>

      {/* Tab Nav */}
      <div
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          background: "rgba(6,11,24,0.5)",
          position: "sticky",
          top: "65px",
          zIndex: 40,
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="container">
          <div style={{ display: "flex", gap: "4px", overflowX: "auto", paddingBottom: "0" }}>
            {(
              [
                ["overview", "📊 Overview"],
                ["archetypes", "🧬 Archetypes"],
                ["research", "🔬 Research DB"],
                ["pipeline", "🎯 Interview Pipeline"],
                ["waitlist", "📬 Waitlist"],
              ] as [Tab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                id={`tab-${t}`}
                onClick={() => setTab(t)}
                style={{
                  padding: "14px 20px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: tab === t ? 600 : 400,
                  color: tab === t ? "var(--text-primary)" : "var(--text-muted)",
                  borderBottom: tab === t ? "2px solid var(--accent-indigo)" : "2px solid transparent",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: "32px", paddingBottom: "60px" }}>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div className="animate-fadeIn">
            <h3 style={{ marginBottom: "24px" }}>Executive Dashboard</h3>

            {/* KPI Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "16px",
                marginBottom: "40px",
              }}
            >
              <KPICard label="Total Assessments" value={data.kpis.totalSessions} />
              <KPICard
                label="Completed"
                value={data.kpis.completedSessions}
                sub={`${data.kpis.completionRate}% completion rate`}
                color="var(--accent-teal)"
              />
              <KPICard
                label="Founding Members"
                value={data.kpis.foundingMembers}
                sub={`${data.kpis.emailCaptureRate}% email capture`}
                color="var(--accent-indigo-light)"
              />
              <KPICard
                label="Interview Candidates"
                value={data.kpis.interviewCandidates}
                color="var(--accent-amber)"
              />
              <KPICard
                label="Interview Opt-ins"
                value={data.kpis.interviewOptIn}
                color="var(--accent-green)"
              />
              <KPICard
                label="Abandoned"
                value={data.kpis.abandonedSessions}
                color="var(--accent-pink)"
              />
            </div>

            {/* Signal Averages */}
            <div style={{ marginBottom: "40px" }}>
              <h4 style={{ marginBottom: "16px" }}>Average Career Signals (All Students)</h4>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "16px",
                }}
              >
                {(
                  [
                    ["visibility", "👁 Visibility", "#6366F1"],
                    ["networking", "🤝 Networking", "#14B8A6"],
                    ["opportunity", "🎯 Opportunity", "#F59E0B"],
                    ["growth", "📈 Growth", "#10B981"],
                  ] as [string, string, string][]
                ).map(([key, label, color]) => (
                  <div key={key} className="kpi-card">
                    <div className="kpi-card__value" style={{ color }}>
                      {data.signalAverages[key as keyof typeof data.signalAverages]}
                      <span style={{ fontSize: "1rem", fontWeight: 400 }}>/100</span>
                    </div>
                    <div className="kpi-card__label">{label}</div>
                    <div
                      style={{
                        marginTop: "8px",
                        height: "4px",
                        background: "rgba(255,255,255,0.06)",
                        borderRadius: "2px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${data.signalAverages[key as keyof typeof data.signalAverages]}%`,
                          background: color,
                          borderRadius: "2px",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emotion Distribution */}
            {data.emotions.length > 0 && (
              <div>
                <h4 style={{ marginBottom: "16px" }}>Emotional Response Distribution</h4>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {data.emotions.map((e) => (
                    <div
                      key={e.emotion}
                      className="card"
                      style={{ padding: "12px 20px", textAlign: "center", minWidth: "100px" }}
                    >
                      <div style={{ fontSize: "1.5rem", marginBottom: "4px" }}>
                        {e.emotion === "HOPEFUL" ? "🌟" : e.emotion === "MOTIVATED" ? "⚡" : e.emotion === "CURIOUS" ? "🔍" : e.emotion === "CONFUSED" ? "🌀" : e.emotion === "FRUSTRATED" ? "😤" : "🚀"}
                      </div>
                      <div style={{ fontSize: "1.125rem", fontWeight: 700 }}>{e.count}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        {e.emotion?.toLowerCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ARCHETYPES ── */}
        {tab === "archetypes" && (
          <div className="animate-fadeIn">
            <h3 style={{ marginBottom: "8px" }}>Archetype Distribution</h3>
            <p style={{ marginBottom: "28px" }}>How your students segment across the 6 career archetypes.</p>
            {data.archetypeDistribution.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: "48px" }}>
                <p>No assessments completed yet.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {data.archetypeDistribution
                  .sort((a, b) => b.count - a.count)
                  .map((item) => {
                    const pct = totalArchetypes > 0 ? (item.count / totalArchetypes) * 100 : 0;
                    const color = ARCHETYPE_COLORS[item.archetype] ?? "#6366F1";
                    return (
                      <div
                        key={item.archetype}
                        style={{
                          background: "var(--bg-card)",
                          border: "1px solid var(--border-subtle)",
                          borderRadius: "var(--radius-md)",
                          padding: "16px 20px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: "10px",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span style={{ fontSize: "1.25rem" }}>
                              {ARCHETYPE_EMOJIS[item.archetype]}
                            </span>
                            <span style={{ fontWeight: 600, color }}>
                              {formatArchetypeName(item.archetype)}
                            </span>
                          </div>
                          <span style={{ fontWeight: 700, color }}>
                            {item.count} ({Math.round(pct)}%)
                          </span>
                        </div>
                        <div
                          style={{
                            height: "6px",
                            background: "rgba(255,255,255,0.06)",
                            borderRadius: "3px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${pct}%`,
                              background: color,
                              borderRadius: "3px",
                              transition: "width 1s ease",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* ── RESEARCH DB ── */}
        {tab === "research" && (
          <div className="animate-fadeIn">
            <h3 style={{ marginBottom: "8px" }}>Research Database</h3>
            <p style={{ marginBottom: "28px" }}>Reflections, emotions, and student quotes.</p>

            {/* Recent Quotes */}
            {data.recentQuotes.length > 0 && (
              <div style={{ marginBottom: "40px" }}>
                <h4 style={{ marginBottom: "16px" }}>📝 Recent Quotes</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {data.recentQuotes.map((q, i) => (
                    <div
                      key={i}
                      className="card"
                      style={{
                        padding: "20px 24px",
                        borderLeft: "3px solid var(--accent-indigo)",
                      }}
                    >
                      <p
                        style={{
                          fontStyle: "italic",
                          fontSize: "1rem",
                          color: "var(--text-primary)",
                          marginBottom: "10px",
                        }}
                      >
                        "{q.quote}"
                      </p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {q.emotion && <span className="tag">{q.emotion}</span>}
                        {q.theme && <span className="tag">{q.theme}</span>}
                        <span className="tag" style={{ marginLeft: "auto" }}>
                          {new Date(q.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reflections */}
            {data.recentReflections.length > 0 && (
              <div>
                <h4 style={{ marginBottom: "16px" }}>🪞 Recent Reflections</h4>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Reflection</th>
                        <th>Emotion</th>
                        <th>Surprised</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentReflections.map((r, i) => (
                        <tr key={i}>
                          <td style={{ maxWidth: "300px" }}>
                            {r.reflection ?? (
                              <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                                No text
                              </span>
                            )}
                          </td>
                          <td>{r.emotion ?? "—"}</td>
                          <td>{r.surprised ? "Yes" : "No"}</td>
                          <td>{new Date(r.submittedAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.recentReflections.length === 0 && data.recentQuotes.length === 0 && (
              <div className="card" style={{ textAlign: "center", padding: "48px" }}>
                <p>No research data collected yet. Complete some assessments first.</p>
              </div>
            )}
          </div>
        )}

        {/* ── INTERVIEW PIPELINE ── */}
        {tab === "pipeline" && (
          <div className="animate-fadeIn">
            <h3 style={{ marginBottom: "8px" }}>Interview Pipeline</h3>
            <p style={{ marginBottom: "28px" }}>
              Candidates ranked by priority score. Higher score = more interesting research participant.
            </p>
            {data.interviewPipeline.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: "48px" }}>
                <p>No candidates yet.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Score</th>
                      <th>Archetype</th>
                      <th>Email</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.interviewPipeline.map((c, i) => (
                      <tr key={c.id}>
                        <td>#{i + 1}</td>
                        <td>
                          <span
                            style={{
                              fontWeight: 700,
                              color:
                                c.priorityScore > 70
                                  ? "var(--accent-green)"
                                  : c.priorityScore > 40
                                  ? "var(--accent-amber)"
                                  : "var(--text-secondary)",
                            }}
                          >
                            {c.priorityScore}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: ARCHETYPE_COLORS[c.archetype] ?? "inherit" }}>
                            {ARCHETYPE_EMOJIS[c.archetype]} {formatArchetypeName(c.archetype)}
                          </span>
                        </td>
                        <td>{c.email ?? <span style={{ color: "var(--text-muted)" }}>Anonymous</span>}</td>
                        <td style={{ maxWidth: "200px", fontSize: "0.8125rem" }}>
                          {c.reason?.slice(0, 80)}...
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: "rgba(20,184,166,0.1)",
                              color: "var(--accent-teal)",
                              border: "1px solid rgba(20,184,166,0.2)",
                            }}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── WAITLIST ── */}
        {tab === "waitlist" && (
          <div className="animate-fadeIn">
            <h3 style={{ marginBottom: "8px" }}>Founding Members</h3>
            <p style={{ marginBottom: "28px" }}>
              {data.kpis.foundingMembers} total • {data.kpis.interviewOptIn} open to interviews
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>
              Founding member emails are stored securely and not displayed here for privacy.
              Export via API for outreach.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
