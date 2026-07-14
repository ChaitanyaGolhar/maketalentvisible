"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS, Question, Option } from "@/lib/questions";
import styles from "../landing.module.css";

// ─── Types ────────────────────────────────────────────────────────────────

type Phase =
  | "welcome"
  | "assessment"
  | "reflection"
  | "processing";

interface Answers {
  [questionId: string]: string | string[];
}

const PROCESSING_STEPS = [
  "ANALYZING_CAREER_SIGNALS...",
  "MEASURING_VISIBILITY_PATTERNS...",
  "MAPPING_NETWORK_STRENGTH...",
  "EVALUATING_OPPORTUNITY_ACCESS...",
  "IDENTIFYING_ARCHETYPE...",
  "GENERATING_INSIGHTS...",
  "COMPILING_SNAPSHOT...",
];

const EMOTIONS = [
  { value: "HOPEFUL", emoji: "🌟", label: "HOPEFUL" },
  { value: "MOTIVATED", emoji: "⚡", label: "MOTIVATED" },
  { value: "CURIOUS", emoji: "🔍", label: "CURIOUS" },
  { value: "CONFUSED", emoji: "🌀", label: "CONFUSED" },
  { value: "FRUSTRATED", emoji: "😤", label: "FRUSTRATED" },
  { value: "EXCITED", emoji: "🚀", label: "EXCITED" },
];

export default function AssessmentPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("welcome");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [reflection, setReflection] = useState("");
  const [surprised, setSurprised] = useState<boolean | null>(null);
  const [emotion, setEmotion] = useState<string | null>(null);
  const questionStartTime = useRef<number>(Date.now());

  // ── Session initialization ──────────────────────────────────────────────
  const startSession = useCallback(async () => {
    try {
      const res = await fetch("/api/assessment/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trafficSource: document.referrer || "direct" }),
      });
      const data = await res.json();
      if (data.sessionId) setSessionId(data.sessionId);
    } catch (e) {
      console.error("Session init failed", e);
    }
  }, []);

  useEffect(() => {
    startSession();
  }, [startSession]);

  useEffect(() => {
    questionStartTime.current = Date.now();
  }, [currentQuestion]);

  // Setup animations on phase change
  useEffect(() => {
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
  }, [phase, currentQuestion]);

  const logEvent = useCallback(async (event: string, extra: Record<string, any> = {}) => {
    if (!sessionId) return;
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, event, page: "/assessment", ...extra }),
    }).catch(() => {});
  }, [sessionId]);

  const saveAnswer = useCallback(async (questionId: string, selected: string | string[], changed: boolean) => {
    if (!sessionId) return;
    const responseTime = Date.now() - questionStartTime.current;
    fetch("/api/assessment/response", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        questionId,
        selectedOption: selected,
        responseTime,
        answerChanged: changed,
        previousAnswer: answers[questionId] ?? null,
      }),
    }).catch(() => {});
  }, [sessionId, answers]);

  const handleOptionSelect = (question: Question, option: Option) => {
    const prevAnswer = answers[question.id];
    let newAnswer: string | string[];

    if (question.type === "MULTI_CHOICE") {
      const current = (prevAnswer as string[]) ?? [];
      if (current.includes(option.value)) {
        newAnswer = current.filter((v) => v !== option.value);
      } else {
        newAnswer = [...current, option.value];
      }
    } else {
      newAnswer = option.value;
    }

    const changed = prevAnswer !== undefined;
    setAnswers((prev) => ({ ...prev, [question.id]: newAnswer }));
    saveAnswer(question.id, newAnswer, changed);

    if (question.type === "SINGLE_CHOICE") {
      setTimeout(() => navigateQuestion("next"), 250);
    }
  };

  const navigateQuestion = (dir: "next" | "prev") => {
    if (dir === "next") {
      if (currentQuestion < QUESTIONS.length - 1) {
        setCurrentQuestion((q) => q + 1);
      } else {
        setPhase("reflection");
        logEvent("REFLECTION_VIEWED");
      }
    } else {
      if (currentQuestion > 0) setCurrentQuestion((q) => q - 1);
      else setPhase("welcome");
    }
  };

  const completeAssessment = async () => {
    if (!sessionId) return;
    setPhase("processing");

    let step = 0;
    const interval = setInterval(() => {
      step++;
      setProcessingStep(step);
      if (step >= PROCESSING_STEPS.length - 1) clearInterval(interval);
    }, 500);

    try {
      const res = await fetch("/api/assessment/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data.snapshotId) {
        setTimeout(() => {
          router.push(`/snapshot/${data.snapshotId}`);
        }, PROCESSING_STEPS.length * 500 + 500);
      }
    } catch (e) {
      console.error("Completion failed", e);
    }
  };

  const submitReflection = async () => {
    if (sessionId) {
      fetch("/api/assessment/reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, surprised, reflection, emotion }),
      }).catch(() => {});
    }
    await completeAssessment();
  };

  const question = QUESTIONS[currentQuestion];
  const progress = ((currentQuestion) / QUESTIONS.length) * 100;
  const currentAnswer = answers[question?.id];

  return (
    <div className={styles.pageContainer} style={{ display: "flex", flexDirection: "column", padding: "40px" }}>
      {/* Blueprint Navigation Bar */}
      <nav style={{ display: "flex", justifyContent: "space-between", marginBottom: "40px", paddingBottom: "20px", borderBottom: "2px solid #0A0A0A" }}>
        <div className={styles.fontMono} style={{ fontWeight: 700, fontSize: "0.875rem", color: "#0A0A0A" }}>
          ENGINE_V1 <span className={styles.textAccent} style={{ marginLeft: "8px" }}>● RUNNING</span>
        </div>
        <div className={styles.fontMono} style={{ fontWeight: 700, fontSize: "0.875rem", color: "#0A0A0A" }}>
          {phase === "welcome" ? "INITIALIZATION" : phase === "assessment" ? `PHASE_01 // Q${currentQuestion + 1}` : "COMPLETION"}
        </div>
      </nav>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", maxWidth: "800px", margin: "0 auto", position: "relative" }}>
        
        {/* ── WELCOME ── */}
        {phase === "welcome" && (
          <div className={`${styles.section} ${styles.revealTarget}`} style={{ width: "100%", padding: "60px 40px", backgroundColor: "#ffffff", border: "2px solid #0A0A0A" }}>
            <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.bracketTopLeft}`}></div>
            <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.bracketTopRight}`}></div>
            
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px", position: "relative", zIndex: 10 }}>
              <div className={styles.bgBase} style={{ width: "16px", height: "16px" }} />
              <span className={styles.fontMono} style={{ color: "#0A0A0A", fontWeight: 700, fontSize: "0.875rem", letterSpacing: "0.1em" }}>SYSTEM BOOT</span>
            </div>
            
            <h1 className={styles.fontSans} style={{ marginBottom: "24px", fontSize: "3.5rem", lineHeight: 1, fontWeight: 900, textTransform: "uppercase", position: "relative", zIndex: 10 }}>
              CAREER IDENTITY<br/>
              <span className={styles.textAccent}>ENGINE</span>
            </h1>
            
            <div className={styles.bgBase} style={{ width: "60px", height: "6px", marginBottom: "32px", position: "relative", zIndex: 10 }} />

            <p className={`${styles.fontSans} ${styles.textGray700}`} style={{ fontSize: "1.125rem", marginBottom: "40px", maxWidth: "600px", fontWeight: 500, lineHeight: "1.6", position: "relative", zIndex: 10 }}>
              In the next 4 minutes, you'll answer 10 questions about your current career visibility and network. You'll leave with a verifiable Career Snapshot and specific next steps.
            </p>

            <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.fontSans}`} style={{ position: "relative", zIndex: 10, padding: "16px 32px", fontSize: "1rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.1em", border: "2px solid #0A0A0A", boxShadow: "6px 6px 0px 0px #0A0A0A", cursor: "pointer" }} onClick={() => { setPhase("assessment"); logEvent("ASSESSMENT_STARTED"); }}>
              INITIALIZE_ASSESSMENT &rarr;
            </button>
          </div>
        )}

        {/* ── ASSESSMENT ── */}
        {phase === "assessment" && question && (
          <div style={{ width: "100%" }}>
            
            {/* Progress Bar */}
            <div style={{ marginBottom: "40px", width: "100%", height: "12px", border: "2px solid #0A0A0A", backgroundColor: "#ffffff", position: "relative" }}>
              <div style={{ height: "100%", width: `${progress}%`, backgroundColor: "#2E9EE8", transition: "width 0.3s ease" }} />
            </div>

            <div className={`${styles.card} ${styles.revealTarget}`} style={{ padding: "40px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
                <span className={styles.fontMono} style={{ display: "inline-block", padding: "4px 12px", border: "2px solid #0A0A0A", fontWeight: "bold", fontSize: "0.75rem", textTransform: "uppercase" }}>SEC_{question.section.replace(" ", "_")}</span>
                <span className={`${styles.fontMono} ${styles.textGray400}`} style={{ fontSize: "1.5rem", fontWeight: 700 }}>
                  {(currentQuestion + 1).toString().padStart(2, "0")}
                </span>
              </div>

              <h2 className={styles.fontSans} style={{ fontSize: "2rem", marginBottom: "16px", textTransform: "none", fontWeight: 900 }}>{question.question}</h2>
              {question.subtext && (
                <p className={`${styles.fontSans} ${styles.textGray600}`} style={{ marginBottom: "32px", fontSize: "1rem", fontWeight: 500 }}>
                  {question.subtext}
                </p>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px", marginBottom: "32px" }}>
                {question.options.map((option, idx) => {
                  const isSelected = question.type === "MULTI_CHOICE"
                    ? ((currentAnswer as string[]) ?? []).includes(option.value)
                    : currentAnswer === option.value;

                  return (
                    <button
                      key={option.value}
                      className={styles.btnHard}
                      onClick={() => handleOptionSelect(question, option)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "20px",
                        border: "2px solid #0A0A0A",
                        backgroundColor: isSelected ? "#2E9EE8" : "#ffffff",
                        color: isSelected ? "#ffffff" : "#0A0A0A",
                        cursor: "pointer",
                        boxShadow: isSelected ? "4px 4px 0px 0px #0A0A0A" : "6px 6px 0px 0px #0A0A0A",
                        transform: isSelected ? "translate(2px, 2px)" : "none",
                        textAlign: "left",
                        position: "relative"
                      }}
                    >
                      <div className={styles.fontMono} style={{ 
                        fontSize: "0.875rem", 
                        fontWeight: 700, 
                        marginRight: "16px",
                        color: isSelected ? "#ffffff" : "#2E9EE8"
                      }}>
                        0{idx + 1}
                      </div>
                      <span className={styles.fontSans} style={{ fontWeight: 600, fontSize: "1.0625rem" }}>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button className={`${styles.btnHard} ${styles.fontMono}`} onClick={() => navigateQuestion("prev")} style={{ backgroundColor: "#ffffff", border: "2px solid #0A0A0A", padding: "8px 16px", fontWeight: "bold", fontSize: "0.875rem", cursor: "pointer", boxShadow: "2px 2px 0px 0px #0A0A0A" }}>
                  &larr; BACK
                </button>

                {question.type === "MULTI_CHOICE" && (
                  <button
                    className={`${styles.btnHard} ${styles.fontMono}`}
                    disabled={!currentAnswer || (currentAnswer as string[]).length === 0}
                    onClick={() => navigateQuestion("next")}
                    style={{ backgroundColor: "#2E9EE8", color: "#ffffff", border: "2px solid #0A0A0A", padding: "8px 16px", fontWeight: "bold", fontSize: "0.875rem", cursor: "pointer", boxShadow: "2px 2px 0px 0px #0A0A0A", opacity: (!currentAnswer || (currentAnswer as string[]).length === 0) ? 0.5 : 1 }}
                  >
                    CONTINUE &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── REFLECTION ── */}
        {phase === "reflection" && (
          <div className={`${styles.card} ${styles.revealTarget}`} style={{ width: "100%", padding: "40px" }}>
            <div className={styles.fontMono} style={{ display: "inline-block", padding: "4px 12px", border: "2px solid #0A0A0A", fontWeight: "bold", fontSize: "0.75rem", marginBottom: "24px" }}>SYS_CHECK</div>
            <h2 className={styles.fontSans} style={{ marginBottom: "16px", fontWeight: 900, textTransform: "uppercase" }}>FINAL CALIBRATION</h2>
            <p className={`${styles.fontSans} ${styles.textGray700}`} style={{ marginBottom: "40px", fontWeight: 500 }}>
              Your data is complete. Provide optional telemetry to finalize the snapshot.
            </p>

            <div style={{ marginBottom: "32px" }}>
              <label className={styles.fontMono} style={{ display: "block", fontWeight: 700, marginBottom: "16px", color: "#0A0A0A" }}>
                &gt; SURPRISE_FACTOR
              </label>
              <div style={{ display: "flex", gap: "16px" }}>
                {[
                  { val: true, label: "YES" },
                  { val: false, label: "NO" },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    className={`${styles.btnHard} ${styles.fontMono}`}
                    style={{
                      flex: 1,
                      backgroundColor: surprised === opt.val ? "#2E9EE8" : "#ffffff",
                      color: surprised === opt.val ? "#ffffff" : "#0A0A0A",
                      padding: "12px",
                      fontWeight: "bold",
                      border: "2px solid #0A0A0A",
                      boxShadow: "4px 4px 0px 0px #0A0A0A",
                      cursor: "pointer"
                    }}
                    onClick={() => setSurprised(opt.val)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "32px" }}>
              <label className={styles.fontMono} style={{ display: "block", fontWeight: 700, marginBottom: "16px", color: "#0A0A0A" }}>
                &gt; USER_LOG
              </label>
              <textarea
                className={`${styles.fontSans} ${styles.textBase}`}
                placeholder="Enter field notes..."
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                rows={3}
                style={{ width: "100%", padding: "16px", border: "2px solid #0A0A0A", backgroundColor: "#ffffff", boxShadow: "4px 4px 0px 0px #0A0A0A", outline: "none", resize: "vertical" }}
              />
            </div>

            <div style={{ marginBottom: "40px" }}>
              <label className={styles.fontMono} style={{ display: "block", fontWeight: 700, marginBottom: "16px", color: "#0A0A0A" }}>
                &gt; EMOTION_STATE
              </label>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {EMOTIONS.map((e) => (
                  <button
                    key={e.value}
                    className={`${styles.btnHard} ${styles.fontMono}`}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: emotion === e.value ? "#2E9EE8" : "#ffffff",
                      color: emotion === e.value ? "#ffffff" : "#0A0A0A",
                      fontWeight: "bold",
                      border: "2px solid #0A0A0A",
                      boxShadow: "4px 4px 0px 0px #0A0A0A",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                    onClick={() => setEmotion(e.value)}
                  >
                    <span>{e.emoji}</span> <span>{e.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button className={`${styles.btnHard} ${styles.fontMono}`} style={{ width: "100%", padding: "16px", backgroundColor: "#0A0A0A", color: "#ffffff", fontWeight: "bold", border: "2px solid #0A0A0A", boxShadow: "4px 4px 0px 0px #0A0A0A", cursor: "pointer", fontSize: "1rem" }} onClick={submitReflection}>
              GENERATE_SNAPSHOT
            </button>
          </div>
        )}

        {/* ── PROCESSING ── */}
        {phase === "processing" && (
          <div className={`${styles.section} ${styles.revealTarget}`} style={{ width: "100%", padding: "60px 40px", backgroundColor: "#ffffff", border: "2px solid #0A0A0A" }}>
            <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.bracketTopLeft}`}></div>
            <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.bracketTopRight}`}></div>
            
            <h2 className={styles.fontMono} style={{ marginBottom: "40px", fontSize: "2rem", position: "relative", zIndex: 10, fontWeight: 700 }}>
              COMPILING_DATA<span className={styles.terminalCursor}></span>
            </h2>
            <div className={styles.fontMono} style={{ display: "flex", flexDirection: "column", gap: "16px", fontSize: "0.875rem", position: "relative", zIndex: 10 }}>
              {PROCESSING_STEPS.map((step, i) => (
                <div
                  key={step}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    opacity: i <= processingStep ? 1 : 0.3,
                  }}
                >
                  <div style={{ width: "30px", color: i < processingStep ? "#2E9EE8" : "#0A0A0A", fontWeight: "bold" }}>
                    {i < processingStep ? "[OK]" : i === processingStep ? "[..]" : "[  ]"}
                  </div>
                  <div>{step}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
