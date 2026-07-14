"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import styles from "../../landing.module.css";

interface SignalData {
  raw: number;
  label: string;
}

interface SnapshotData {
  id: string;
  archetype: {
    key: string;
    name: string;
    emoji: string;
    tagline: string;
    description: string;
    strengths: string[];
    blindSpots: string[];
    color: string;
  };
  signals: {
    visibility: SignalData;
    networking: SignalData;
    opportunity: SignalData;
    growth: SignalData;
  };
  strengths: string[];
  growthAreas: string[];
  nextSteps: { week: number; action: string; description: string }[];
  recommendations: { title: string; description: string; category: string }[];
  summary: string;
  createdAt: string;
}

export default function SnapshotPage() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<SnapshotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [email, setEmail] = useState("");
  const [interviewInterest, setInterviewInterest] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/snapshot/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    // Setup reveal observers
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          window.requestAnimationFrame(() => {
            entry.target.classList.remove(styles.revealHidden);
            entry.target.classList.add(styles.revealVisible);
            observer.unobserve(entry.target);
          });
        }
      });
    }, { root: null, rootMargin: '0px 0px -50px 0px', threshold: 0.1 });

    document.querySelectorAll(`.${styles.revealTarget}`).forEach((el) => {
      el.classList.add(styles.revealHidden);
      revealObserver.observe(el);
    });

    const typeWriterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const text = el.getAttribute('data-text');
          if (!text) return;
          
          let i = 0;
          el.textContent = '';
          el.classList.add(styles.terminalCursor);
          
          const type = () => {
            if (i < text.length) {
              el.textContent += text.charAt(i);
              i++;
              setTimeout(type, 40 + Math.random() * 40); 
            } else {
              setTimeout(() => el.classList.remove(styles.terminalCursor), 2000);
            }
          };
          type();
          observer.unobserve(el);
        }
      });
    }, { threshold: 1.0 });

    document.querySelectorAll('.typewriter').forEach((el) => {
      typeWriterObserver.observe(el);
    });
  }, [loading, data]);

  const submitEmail = async () => {
    if (!email || !email.includes("@")) return;
    setSubmitting(true);
    try {
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          interviewInterest,
          source: "SNAPSHOT",
        }),
      });
      setEmailSubmitted(true);
    } catch (e) {}
    setSubmitting(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className={styles.pageContainer} style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
        <div className={`${styles.card} ${styles.revealTarget}`} style={{ padding: "60px 40px", backgroundColor: "#ffffff", border: "2px solid #0A0A0A", textAlign: "center", display: "inline-block" }}>
          <h2 className={styles.fontSans} style={{ fontSize: "2rem", margin: 0, fontWeight: 900, textTransform: "uppercase" }}>
            LOADING_SNAPSHOT<span className={styles.terminalCursor}></span>
          </h2>
        </div>
      </div>
    );
  }

  if (error || !data || !data.archetype) {
    return (
      <div className={styles.pageContainer} style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
        <div className={`${styles.card} ${styles.revealTarget}`} style={{ padding: "40px", textAlign: "center", maxWidth: "500px", margin: "0 auto", backgroundColor: "#ffffff" }}>
          <div style={{ fontSize: "3rem", marginBottom: "24px" }}>ERR_404</div>
          <h2 className={styles.fontSans} style={{ marginBottom: "16px", fontWeight: 900, textTransform: "uppercase" }}>SNAPSHOT NOT FOUND</h2>
          <p className={styles.fontSans} style={{ marginBottom: "32px", color: "#6B7280" }}>The snapshot record is missing or expired from the database.</p>
          <Link href="/assessment" style={{ textDecoration: "none" }}>
            <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.fontSans}`} style={{ width: "100%", padding: "16px", fontWeight: "bold", border: "2px solid #0A0A0A", boxShadow: "4px 4px 0px 0px #0A0A0A", cursor: "pointer", textTransform: "uppercase" }}>REINITIALIZE_ASSESSMENT</button>
          </Link>
        </div>
      </div>
    );
  }

  const a = data.archetype;

  return (
    <div className={styles.pageContainer} style={{ padding: "40px", display: "flex", flexDirection: "column" }}>
      {/* Navigation */}
      <nav style={{ display: "flex", justifyContent: "space-between", marginBottom: "40px", paddingBottom: "20px", borderBottom: "2px solid #0A0A0A" }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <div className={styles.fontMono} style={{ fontWeight: 700, fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "8px", color: "#0A0A0A" }}>
            <div className={styles.bgBase} style={{ width: "16px", height: "16px" }} />
            <span>ENGINE_V1</span>
          </div>
        </Link>
        <div className={styles.fontMono} style={{ fontWeight: 700, fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "16px" }}>
          <span className={styles.textAccent}>SNAPSHOT_{id.substring(0, 8).toUpperCase()}</span>
          <Link href="/assessment">
            <button className={`${styles.btnHard} ${styles.bgWhite} ${styles.fontSans}`} style={{ padding: "4px 8px", fontSize: "0.75rem", fontWeight: "bold", border: "2px solid #0A0A0A", cursor: "pointer" }}>RETAKE</button>
          </Link>
        </div>
      </nav>

      <div style={{ flex: 1, width: "100%", maxWidth: "900px", margin: "0 auto", position: "relative" }}>
        
        {/* ARCHETYPE HERO */}
        <section className={`${styles.card} ${styles.revealTarget}`} style={{ padding: "40px", backgroundColor: "#ffffff", marginBottom: "40px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "40px", right: "40px", fontSize: "6rem", opacity: 0.1, pointerEvents: "none" }}>{a.emoji}</div>
          
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
            <div className={styles.fontMono} style={{ background: a.color, color: "#fff", border: "2px solid #0A0A0A", padding: "4px 12px", fontSize: "0.75rem", fontWeight: "bold", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>PRIMARY_ARCHETYPE</div>
            <span className={`${styles.fontMono} ${styles.textGray500}`} style={{ fontSize: "0.875rem", fontWeight: 700 }}>
              VERIFIED_{new Date(data.createdAt).toISOString().split('T')[0].replace(/-/g, '')}
            </span>
          </div>

          <h1 className={styles.fontSans} style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", marginBottom: "1rem", color: a.color, textTransform: "uppercase", fontWeight: 900, lineHeight: 1 }}>{a.name}</h1>
          <h3 className={`${styles.fontSans} ${styles.textBase}`} style={{ fontSize: "1.5rem", marginBottom: "24px", fontWeight: 900, letterSpacing: "-0.025em" }}>"{a.tagline}"</h3>
          
          <div className={styles.bgBase} style={{ width: "60px", height: "4px", marginBottom: "24px" }} />
          
          <p className={`${styles.fontSans} ${styles.textGray700}`} style={{ fontSize: "1.125rem", maxWidth: "600px", lineHeight: "1.625", fontWeight: 500 }}>
            {a.description}
          </p>
        </section>

        {/* METRICS GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "40px", marginBottom: "40px" }}>
          
          {/* SIGNALS */}
          <div className={`${styles.revealTarget} ${styles.delay100}`}>
            <div className={`${styles.fontMono} ${styles.bgBase} ${styles.textWhite}`} style={{ display: "inline-block", padding: "4px 12px", fontWeight: "bold", fontSize: "0.75rem", marginBottom: "16px" }}>CAREER_SIGNALS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {(["visibility", "networking", "opportunity", "growth"] as const).map((key) => {
                const signal = data.signals[key];
                return (
                  <div key={key} className={styles.card} style={{ padding: "16px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                      <span className={styles.fontMono} style={{ fontWeight: 700, fontSize: "0.875rem", textTransform: "uppercase" }}>{key}</span>
                      <span className={`${styles.fontMono} ${styles.textAccent}`} style={{ fontWeight: 700, fontSize: "0.875rem" }}>{signal.label.toUpperCase()}</span>
                    </div>
                    <div className={styles.bgGray100} style={{ width: "100%", height: "12px", border: "2px solid #0A0A0A", position: "relative" }}>
                      <div className={styles.bgBase} style={{ position: "absolute", top: 0, left: 0, height: "100%", width: `${signal.raw}%`, transition: "width 1s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STRENGTHS / VECTORS */}
          <div className={`${styles.revealTarget} ${styles.delay200}`} style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            <div>
              <div className={styles.fontMono} style={{ display: "inline-block", padding: "4px 12px", fontWeight: "bold", fontSize: "0.75rem", marginBottom: "16px", backgroundColor: "#6C6CE0", color: "#fff", border: "2px solid #0A0A0A", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>IDENTIFIED_STRENGTHS</div>
              <ul className={styles.fontSans} style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "12px", color: "#374151" }}>
                {data.strengths.map((s, i) => (
                  <li key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "1rem", fontWeight: 500 }}>
                    <span style={{ color: "#6C6CE0", fontWeight: 900 }}>+</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            
            <div style={{ width: "100%", height: "2px", backgroundColor: "#e5e7eb" }} />
            
            <div>
              <div className={styles.fontMono} style={{ display: "inline-block", padding: "4px 12px", fontWeight: "bold", fontSize: "0.75rem", marginBottom: "16px", backgroundColor: "#EF4444", color: "#fff", border: "2px solid #0A0A0A", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>GROWTH_VECTORS</div>
              <ul className={styles.fontSans} style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "12px", color: "#374151" }}>
                {data.growthAreas.map((g, i) => (
                  <li key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "1rem", fontWeight: 500 }}>
                    <span style={{ color: "#EF4444", fontWeight: 900 }}>!</span> {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ACTION PLAN */}
        <div style={{ marginBottom: "60px" }}>
          <div className={`${styles.revealTarget} ${styles.delay300}`} style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
            <div className={`${styles.fontMono} ${styles.bgBase} ${styles.textWhite}`} style={{ padding: "4px 12px", fontWeight: "bold", fontSize: "0.75rem" }}>EXECUTION_PLAN</div>
            <div style={{ height: "2px", backgroundColor: "#0A0A0A", flex: 1 }} />
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "24px" }}>
            {data.nextSteps.map((step, i) => (
              <div key={i} className={`${styles.card} ${styles.revealTarget} ${styles.delay400}`} style={{ padding: "24px", display: "flex", flexDirection: "column" }}>
                <div className={`${styles.fontMono} ${styles.textGray400}`} style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "16px", lineHeight: 1 }}>
                  W0{step.week}
                </div>
                <h4 className={styles.fontSans} style={{ marginBottom: "12px", fontSize: "1.125rem", color: "#0A0A0A", fontWeight: 900 }}>
                  {step.action}
                </h4>
                <p className={`${styles.fontSans} ${styles.textGray600}`} style={{ fontSize: "0.875rem", flex: 1, lineHeight: "1.6" }}>
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* EMAIL CAPTURE */}
        <section className={`${styles.section} ${styles.revealTarget}`} style={{ padding: "40px", backgroundColor: "#ffffff", border: "2px solid #0A0A0A", marginBottom: "40px", position: "relative" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.bracketTopLeft}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.bracketTopRight}`}></div>
          
          {!emailSubmitted ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "center", position: "relative", zIndex: 10 }}>
              <div style={{ flex: "1 1 300px" }}>
                <div className={styles.fontMono} style={{ display: "inline-block", marginBottom: "16px", backgroundColor: "#2E9EE8", color: "#fff", padding: "4px 12px", fontWeight: "bold", fontSize: "0.75rem", border: "2px solid #0A0A0A", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>FOUNDER_ACCESS</div>
                <h3 className={styles.fontSans} style={{ marginBottom: "12px", fontSize: "1.5rem", fontWeight: 900 }}>Save your telemetry.</h3>
                <p className={`${styles.fontSans} ${styles.textGray600}`} style={{ fontSize: "1rem", lineHeight: "1.5" }}>
                  Secure this snapshot and get early access to the full Making Talent Visible protocol when it launches.
                </p>
              </div>
              
              <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="email"
                    placeholder="ENTER_EMAIL_ADDRESS"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ flex: 1, padding: "12px", border: "2px solid #0A0A0A", fontFamily: "'Inter', sans-serif", fontSize: "0.875rem", outline: "none" }}
                  />
                  <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.fontMono}`} onClick={submitEmail} disabled={submitting} style={{ padding: "0 24px", fontWeight: "bold", border: "2px solid #0A0A0A", cursor: "pointer" }}>
                    {submitting ? "[...]" : "SUBMIT"}
                  </button>
                </div>
                <label className={`${styles.fontMono} ${styles.textBase}`} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer", fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={interviewInterest}
                    onChange={(e) => setInterviewInterest(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "#0A0A0A" }}
                  />
                  OPT-IN: 20-MIN RESEARCH INTERVIEW
                </label>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "20px", position: "relative", zIndex: 10 }}>
              <div style={{ fontSize: "2rem", marginBottom: "16px", fontFamily: "'JetBrains Mono', monospace", fontWeight: "bold" }}>[ACKNOWLEDGED]</div>
              <h3 className={styles.fontSans} style={{ marginBottom: "8px", fontSize: "1.5rem", fontWeight: 900 }}>Access Granted.</h3>
              <p className={`${styles.fontSans} ${styles.textGray600}`}>
                Your data is secured. We will notify you when the system fully deploys.
                {interviewInterest && " An operative will contact you regarding the research interview."}
              </p>
            </div>
          )}
        </section>

        {/* SHARE CONTROLS */}
        <div className={styles.revealTarget} style={{ borderTop: "2px solid #0A0A0A", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div className={`${styles.fontMono} ${styles.textGray500}`} style={{ fontSize: "0.875rem", fontWeight: 700 }}>
            SESSION_ID: {data.id.substring(0, 12)}
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <button className={`${styles.btnHard} ${styles.bgWhite} ${styles.fontMono}`} onClick={copyLink} style={{ padding: "8px 16px", fontWeight: "bold", border: "2px solid #0A0A0A", fontSize: "0.875rem", cursor: "pointer", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>
              {copied ? "[COPIED]" : "COPY_LINK"}
            </button>
            <a
              href={`https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.fontMono}`} style={{ padding: "8px 16px", fontWeight: "bold", border: "2px solid #0A0A0A", fontSize: "0.875rem", cursor: "pointer", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>
                BROADCAST_LINKEDIN
              </button>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
