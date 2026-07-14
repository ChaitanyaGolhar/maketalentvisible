"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./landing.module.css";

export default function LandingPage() {
  const [stickyVisible, setStickyVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    // --- ANIMATION OBSERVERS ---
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

    // Mobile Sticky CTA Observer
    if (heroRef.current) {
      const ctaObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          window.requestAnimationFrame(() => {
            setStickyVisible(!entry.isIntersecting);
          });
        });
      }, { threshold: 0.1 });
      ctaObserver.observe(heroRef.current);
    }
  }, []);

  return (
    <div className={styles.fontSans} style={{ selectionBackgroundColor: '#2E9EE8', selectionColor: '#ffffff' }}>
      
      {/* Sticky Mobile CTA */}
      <div className={`${styles.stickyCta} ${stickyVisible ? styles.visible : ''}`}>
        <Link href="/assessment" style={{ width: "100%" }}>
          <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.shadowHardSm} ${styles.borderBase} ${styles.fontSans}`} style={{ width: "100%", padding: "16px", fontWeight: "bold", border: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            Start Career Visibility Assessment <span className={`${styles.fontMono}`} style={{ fontSize: "1.25rem" }}>&rarr;</span>
          </button>
        </Link>
      </div>

      <main className={styles.pageContainer}>
        
        {/* SECTION 1: HERO */}
        <section ref={heroRef} id="hero" className={`${styles.section} ${styles.heroSection}`}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.bracketTopLeft}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.bracketTopRight}`}></div>
          
          <div className={styles.fontMono} style={{ position: "absolute", top: "2rem", left: "5rem", fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", display: "flex", alignItems: "center", gap: "8px", color: "#0A0A0A" }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="CORE_OBJECTIVE"></span>
          </div>

          <div className={`${styles.watermark} ${styles.heroWatermark} ${styles.revealTarget}`}>
            INIT_SEQ
          </div>

          <div style={{ maxWidth: "56rem", position: "relative", zIndex: 10, marginTop: "3rem" }}>
            <div className={`${styles.fontMono} ${styles.revealTarget}`} style={{ fontSize: "0.75rem", fontWeight: "bold", backgroundColor: "#F3F4F6", border: "2px solid #0A0A0A", display: "inline-block", padding: "4px 8px", marginBottom: "2rem", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>
              v2026.01
            </div>
            
            <h1 className={`${styles.heroTitle} ${styles.revealTarget} ${styles.delay100}`}>
              Making<br/>
              <span className={styles.textAccent}>Talent</span><br/>
              Visible.
            </h1>
            
            <p className={`${styles.textGray600} ${styles.fontSans} ${styles.revealTarget} ${styles.delay200}`} style={{ fontSize: "1.25rem", marginBottom: "3rem", lineHeight: "1.625", maxWidth: "42rem", fontWeight: 500 }}>
              Discover how visible your skills, projects, and potential really are &mdash; and help shape the future of career development for students.
            </p>
            
            <div className={`${styles.revealTarget} ${styles.delay300}`} style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center" }}>
              <Link href="/assessment">
                <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.fontSans}`} style={{ padding: "16px 32px", fontWeight: "bold", border: "2px solid #0A0A0A", boxShadow: "6px 6px 0px 0px #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", cursor: "pointer" }}>
                  Start Career Visibility Assessment <span className={styles.fontMono} style={{ fontSize: "1.25rem" }}>&rarr;</span>
                </button>
              </Link>
              <a href="#founder-thesis" className={`${styles.fontMono} ${styles.textGray500}`} style={{ fontSize: "0.875rem", fontWeight: "bold", textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}>
                [ Learn Why We're Building This <span>&darr;</span> ]
              </a>
            </div>
          </div>

          <div className={`${styles.fontMono} ${styles.textGray400} ${styles.revealTarget} ${styles.delay400}`} style={{ position: "absolute", bottom: "1.5rem", left: "1.5rem", right: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", fontWeight: "bold", letterSpacing: "0.1em" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "6px", height: "6px", backgroundColor: "#D1D5DB" }}></span> VISIBILITY_GAP_STUDY
            </div>
            <div>01 &mdash;</div>
          </div>
        </section>

        {/* SECTION 2: THE STORY */}
        <section className={styles.section} style={{ backgroundColor: "#ffffff" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "4rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="TWO_STUDENTS"></span>
          </div>

          <div className={`${styles.watermark} ${styles.storyWatermark}`}>
            OBSERVATION
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "32px", marginBottom: "32px", position: "relative", zIndex: 10 }}>
            {/* Student A */}
            <div className={`${styles.card} ${styles.cardInteractive} ${styles.revealTarget} ${styles.delay100}`}>
              <div className={styles.bgAccent} style={{ height: "4rem", borderBottom: "2px solid #0A0A0A", display: "flex", alignItems: "center", padding: "0 1.5rem" }}>
                <span className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#ffffff", textTransform: "uppercase", letterSpacing: "0.1em" }}>Profile_A // Discovered</span>
              </div>
              <div className={styles.fontSans} style={{ padding: "2rem", color: "#374151", lineHeight: "1.625", flexGrow: 1 }}>
                <p style={{ marginBottom: "1rem" }}>Consider Kabir. He spends his weekends building full-stack applications. He reads documentation deeply, wrestles with complex bugs, and pushes well-structured code.</p>
                <p>When graduation approaches, Kabir has a network of mentors, a steady stream of interview requests, and recruiters reaching out directly.</p>
              </div>
            </div>

            {/* Student B */}
            <div className={`${styles.card} ${styles.cardInteractive} ${styles.revealTarget} ${styles.delay200}`}>
              <div className={styles.bgDarkfill} style={{ height: "4rem", borderBottom: "2px solid #0A0A0A", display: "flex", alignItems: "center", padding: "0 1.5rem" }}>
                <span className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#ffffff", textTransform: "uppercase", letterSpacing: "0.1em" }}>Profile_B // Invisible</span>
              </div>
              <div className={styles.fontSans} style={{ padding: "2rem", color: "#374151", lineHeight: "1.625", flexGrow: 1 }}>
                <p style={{ marginBottom: "1rem" }}>Now consider Rahul. He does the exact same thing. Their technical abilities are nearly identical. He builds, he learns, he pushes code.</p>
                <p>But Rahul is sending hundreds of cold applications into a void, wondering why his hard work isn't translating into opportunities.</p>
              </div>
            </div>
          </div>

          {/* Why Card */}
          <div className={`${styles.card} ${styles.revealTarget} ${styles.delay300}`} style={{ maxWidth: "42rem", margin: "0 auto", width: "100%", position: "relative", zIndex: 10 }}>
            <div className={styles.bgSecondary} style={{ height: "3rem", borderBottom: "2px solid #0A0A0A", display: "flex", alignItems: "center", padding: "0 1.5rem" }}>
              <span className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", color: "#ffffff", textTransform: "uppercase", letterSpacing: "0.1em" }}>Analysis</span>
            </div>
            <div className={styles.fontSans} style={{ padding: "2rem", fontSize: "1.125rem", fontWeight: "bold", color: "#0A0A0A", lineHeight: "1.625", textAlign: "center" }}>
              The difference wasn't their ability, their college tier, or their work ethic. The difference was that Kabir's work was visible, and Rahul's was hidden.
              <br/><br/>
              <span className={styles.textGray500} style={{ fontWeight: 500 }}>You've spent years learning and building. How many people actually know what you're capable of?</span>
            </div>
          </div>
        </section>

        {/* SECTION 3: THE PROBLEM */}
        <section className={styles.section} style={{ backgroundColor: "#ffffff" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "4rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="FRAGMENTED_TOOLS"></span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "32px", marginBottom: "5rem", position: "relative", zIndex: 10 }}>
            
            <div className={`${styles.card} ${styles.revealTarget} ${styles.delay100}`}>
              <div className={styles.bgGray50} style={{ borderBottom: "2px solid #0A0A0A", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 className={styles.fontSans} style={{ fontWeight: 900, fontSize: "1.25rem", textTransform: "uppercase", letterSpacing: "-0.025em", margin: 0 }}>Projects</h3>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", backgroundColor: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ display: "block", width: "8px", height: "8px", backgroundColor: "#0A0A0A" }}></span>
                </div>
              </div>
              <div style={{ padding: "1.5rem" }}>
                <p className={`${styles.textGray600} ${styles.fontSans}`} style={{ fontWeight: 500, margin: 0 }}>They sit in private repositories or unseen portfolios. Nobody sees them.</p>
              </div>
            </div>

            <div className={`${styles.card} ${styles.revealTarget} ${styles.delay200}`}>
              <div className={styles.bgGray50} style={{ borderBottom: "2px solid #0A0A0A", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 className={styles.fontSans} style={{ fontWeight: 900, fontSize: "1.25rem", textTransform: "uppercase", letterSpacing: "-0.025em", margin: 0 }}>Hackathons</h3>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", backgroundColor: "#ffffff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ display: "block", width: "8px", height: "8px", backgroundColor: "#0A0A0A", borderRadius: "50%" }}></span>
                </div>
              </div>
              <div style={{ padding: "1.5rem" }}>
                <p className={`${styles.textGray600} ${styles.fontSans}`} style={{ fontWeight: 500, margin: 0 }}>The code is written, the demo is given, and the effort disappears entirely after the event.</p>
              </div>
            </div>

            <div className={`${styles.card} ${styles.revealTarget} ${styles.delay300}`}>
              <div className={styles.bgGray50} style={{ borderBottom: "2px solid #0A0A0A", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 className={styles.fontSans} style={{ fontWeight: 900, fontSize: "1.25rem", textTransform: "uppercase", letterSpacing: "-0.025em", margin: 0 }}>Skills</h3>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", backgroundColor: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(45deg)" }}>
                  <span style={{ display: "block", width: "8px", height: "8px", backgroundColor: "#0A0A0A" }}></span>
                </div>
              </div>
              <div style={{ padding: "1.5rem" }}>
                <p className={`${styles.textGray600} ${styles.fontSans}`} style={{ fontWeight: 500, margin: 0 }}>Flattened into a single bullet point, hidden behind static, unread résumés.</p>
              </div>
            </div>

          </div>

          <div className={`${styles.bgAccent} ${styles.shadowHard} ${styles.revealTarget} ${styles.delay400}`} style={{ padding: "3rem", border: "2px solid #0A0A0A", textAlign: "center", margin: "0 auto", width: "100%", maxWidth: "56rem", position: "relative", zIndex: 10 }}>
            <h2 className={styles.fontSans} style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase", color: "#ffffff", lineHeight: 1.2, margin: 0 }}>
              <span className={`${styles.highlightText} ${styles.fontSans}`} style={{ fontWeight: 900 }}>Talent exists.</span><br/>
              <span style={{ display: "block", marginTop: "0.5rem" }}>Visibility doesn't.</span>
            </h2>
          </div>
        </section>

        {/* SECTION 4: WHY THIS MATTERS */}
        <section className={styles.section} style={{ backgroundColor: "#ffffff" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "5rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="COMPOUND_EFFECT"></span>
          </div>

          <div style={{ maxWidth: "64rem", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 10, width: "100%" }}>
            
            <div className={styles.fontMono} style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "1rem", marginBottom: "4rem", fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", width: "100%" }}>
              <div className={`${styles.revealTarget}`} style={{ backgroundColor: "#ffffff", border: "2px solid #0A0A0A", padding: "12px 16px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>Student</div>
              <div className={`${styles.textBase} ${styles.revealTarget} ${styles.delay100}`} style={{ fontSize: "1.5rem" }}>&rarr;</div>
              <div className={`${styles.revealTarget} ${styles.delay100}`} style={{ backgroundColor: "#ffffff", border: "2px solid #0A0A0A", padding: "12px 16px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>Recognition</div>
              <div className={`${styles.textBase} ${styles.revealTarget} ${styles.delay200}`} style={{ fontSize: "1.5rem" }}>&rarr;</div>
              <div className={`${styles.revealTarget} ${styles.delay200}`} style={{ backgroundColor: "#ffffff", border: "2px solid #0A0A0A", padding: "12px 16px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>Mentorship</div>
              <div className={`${styles.textBase} ${styles.revealTarget} ${styles.delay300}`} style={{ fontSize: "1.5rem" }}>&rarr;</div>
              <div className={`${styles.revealTarget} ${styles.delay300}`} style={{ backgroundColor: "#ffffff", border: "2px solid #0A0A0A", padding: "12px 16px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>Referral</div>
              <div className={`${styles.textBase} ${styles.revealTarget} ${styles.delay400}`} style={{ fontSize: "1.5rem" }}>&rarr;</div>
              <div className={`${styles.bgAccent} ${styles.textWhite} ${styles.revealTarget} ${styles.delay400}`} style={{ border: "2px solid #0A0A0A", padding: "12px 24px", boxShadow: "4px 4px 0px 0px #0A0A0A" }}>Career</div>
            </div>

            <p className={`${styles.fontSans} ${styles.textBase} ${styles.revealTarget} ${styles.delay400}`} style={{ fontSize: "clamp(1.875rem, 4vw, 3rem)", fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase", margin: 0 }}>
              Recognition compounds.
            </p>
          </div>
        </section>

        {/* SECTION 5: THE ASSESSMENT */}
        <section className={styles.section} style={{ backgroundColor: "#F9FAFB" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "4rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="THE_PRODUCT"></span>
          </div>

          <div className={`${styles.watermark} ${styles.diagnosticWatermark}`}>
            DIAGNOSTIC
          </div>

          <div className={`${styles.card} ${styles.revealTarget}`} style={{ maxWidth: "42rem", margin: "0 auto", position: "relative", zIndex: 10, padding: "2.5rem" }}>
            <h2 className={styles.fontSans} style={{ fontSize: "clamp(1.875rem, 4vw, 2.25rem)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.05em", color: "#0A0A0A", marginBottom: "1.5rem", marginTop: 0 }}>
              The Career Visibility Assessment
            </h2>
            <div className={`${styles.fontMono} ${styles.textGray500}`} style={{ fontSize: "0.875rem", fontWeight: "bold", marginBottom: "2rem", borderLeft: "2px solid #2E9EE8", paddingLeft: "1rem" }}>
              // In under 4 minutes you'll receive:
            </div>
            
            <ul className={styles.fontSans} style={{ listStyle: "none", padding: 0, margin: "0 0 3rem 0", display: "flex", flexDirection: "column", gap: "1.5rem", color: "#1F2937", fontSize: "1.125rem", fontWeight: 500 }}>
              <li className={`${styles.revealTarget} ${styles.delay100}`} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#2E9EE8", color: "#ffffff", flexShrink: 0 }}>
                  <svg style={{ width: "16px", height: "16px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                Visibility Score
              </li>
              <li className={`${styles.revealTarget} ${styles.delay200}`} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#2E9EE8", color: "#ffffff", flexShrink: 0 }}>
                  <svg style={{ width: "16px", height: "16px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                Networking Score
              </li>
              <li className={`${styles.revealTarget} ${styles.delay300}`} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#2E9EE8", color: "#ffffff", flexShrink: 0 }}>
                  <svg style={{ width: "16px", height: "16px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                Career Readiness Insights
              </li>
              <li className={`${styles.revealTarget} ${styles.delay400}`} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "24px", height: "24px", border: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#2E9EE8", color: "#ffffff", flexShrink: 0 }}>
                  <svg style={{ width: "16px", height: "16px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                Personalized Recommendations
              </li>
            </ul>

            <Link href="/assessment" style={{ textDecoration: "none" }}>
              <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite} ${styles.revealTarget} ${styles.delay400}`} style={{ width: "100%", padding: "1.25rem 2rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.1em", fontSize: "0.875rem", border: "2px solid #0A0A0A", boxShadow: "6px 6px 0px 0px #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", cursor: "pointer" }}>
                Start Career Visibility Assessment <span className={styles.fontMono} style={{ fontSize: "1.25rem" }}>&rarr;</span>
              </button>
            </Link>
          </div>
        </section>

        {/* SECTION 6: WHY WE'RE DOING THIS */}
        <section id="founder-thesis" className={styles.section} style={{ backgroundColor: "#ffffff" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "4rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="FOUNDER_THESIS"></span>
          </div>

          <div className={`${styles.revealTarget}`} style={{ maxWidth: "48rem", margin: "0 auto", position: "relative", zIndex: 10 }}>
            <h2 className={styles.fontSans} style={{ fontSize: "2.25rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.05em", color: "#0A0A0A", marginBottom: "2.5rem", marginTop: 0 }}>
              Why We're Doing This
            </h2>
            <div className={`${styles.fontSans} ${styles.textGray700}`} style={{ fontSize: "1.25rem", lineHeight: "1.625", fontWeight: 500, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <p style={{ margin: 0 }}>We're not launching a product today. We're validating a belief.</p>
              <p style={{ margin: 0 }}>We believe talented students deserve better visibility and better access to opportunities. As an engineering student, I know what it feels like to write code that works, build projects that matter, and still feel completely invisible to the industry.</p>
              <p style={{ margin: 0 }}>We're starting by listening. We want to understand exactly where the disconnect happens between your hard work and your career outcomes.</p>
            </div>
            
            <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: "2px solid #0A0A0A", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className={styles.fontSans} style={{ fontWeight: 900, fontSize: "1.25rem", letterSpacing: "-0.025em", textTransform: "uppercase" }}>
                &mdash; Chaitanya
              </div>
              <div className={`${styles.fontMono} ${styles.textGray400}`} style={{ fontSize: "0.75rem", fontWeight: "bold" }}>
                // long-term vision
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: FOUNDING MEMBERS */}
        <section className={styles.section} style={{ backgroundColor: "#ffffff" }}>
          <div className={`${styles.bracketContainer} ${styles.bracketLeft} ${styles.revealTarget}`}></div>
          <div className={`${styles.bracketContainer} ${styles.bracketRight} ${styles.revealTarget}`}></div>
          
          <div className={styles.fontMono} style={{ fontSize: "0.75rem", fontWeight: "bold", letterSpacing: "0.2em", marginBottom: "4rem", display: "flex", alignItems: "center", gap: "8px", position: "relative", zIndex: 10 }}>
            <div className={styles.bgBase} style={{ width: "12px", height: "12px" }}></div>
            <span className="typewriter" data-text="EARLY_ACCESS"></span>
          </div>

          <div style={{ maxWidth: "56rem", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "3rem", position: "relative", zIndex: 10 }}>
            
            <div className={`${styles.revealTarget}`}>
              <h2 className={styles.fontSans} style={{ fontSize: "1.875rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.05em", color: "#0A0A0A", marginBottom: "2rem", marginTop: 0 }}>What Happens Next?</h2>
              <div className={`${styles.fontMono} ${styles.textGray700}`} style={{ fontSize: "0.875rem", fontWeight: "bold", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", gap: "1rem" }}>
                  <span className={styles.textAccent}>[01]</span>
                  <span>Take the assessment.</span>
                </div>
                <div style={{ display: "flex", gap: "1rem" }}>
                  <span className={styles.textAccent}>[02]</span>
                  <span>Receive your personalized report.</span>
                </div>
                <div style={{ display: "flex", gap: "1rem" }}>
                  <span className={styles.textAccent}>[03]</span>
                  <span>Join the Founding Members community <span className={`${styles.textGray400}`} style={{ fontWeight: "normal" }}>(optional)</span>.</span>
                </div>
                <div style={{ display: "flex", gap: "1rem" }}>
                  <span className={styles.textAccent}>[04]</span>
                  <span>Help us shape the platform through interviews and feedback.</span>
                </div>
              </div>
            </div>

            <div className={`${styles.card} ${styles.revealTarget} ${styles.delay200}`} style={{ padding: "2rem", justifyContent: "center" }}>
              <h3 className={styles.fontSans} style={{ fontSize: "1.25rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.025em", color: "#0A0A0A", marginBottom: "0.5rem", marginTop: 0 }}>Become a Founding Member</h3>
              <p className={`${styles.textGray600} ${styles.fontSans}`} style={{ fontSize: "0.875rem", fontWeight: 500, marginBottom: "1.5rem", marginTop: 0 }}>By joining, you will directly:</p>
              <ul className={`${styles.fontSans} ${styles.textGray700}`} style={{ listStyle: "none", padding: 0, margin: "0 0 2.5rem 0", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem", fontWeight: 500 }}>
                <li style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}><span className={styles.textBase} style={{ fontWeight: "bold" }}>&rsaquo;</span> Help shape the product</li>
                <li style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}><span className={styles.textBase} style={{ fontWeight: "bold" }}>&rsaquo;</span> Get early access</li>
                <li style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}><span className={styles.textBase} style={{ fontWeight: "bold" }}>&rsaquo;</span> Influence what gets built</li>
                <li style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}><span className={styles.textBase} style={{ fontWeight: "bold" }}>&rsaquo;</span> Receive research updates</li>
              </ul>

              <Link href="/assessment" style={{ textDecoration: "none" }}>
                <button className={`${styles.btnHard} ${styles.bgAccent} ${styles.textWhite}`} style={{ width: "100%", padding: "1rem 1.5rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.1em", fontSize: "0.75rem", border: "2px solid #0A0A0A", boxShadow: "4px 4px 0px 0px #0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }}>
                  Become a Founding Member <span className={styles.fontMono} style={{ fontSize: "1.125rem" }}>&rarr;</span>
                </button>
              </Link>
              <p className={`${styles.fontMono} ${styles.textGray400}`} style={{ fontSize: "10px", marginTop: "1rem", marginBottom: 0, textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em" }}>* Available after completing assessment</p>
            </div>
          </div>
        </section>

        {/* SECTION 8: FOOTER */}
        <footer className={`${styles.fontMono} ${styles.textGray500} ${styles.revealTarget}`} style={{ padding: "3rem 1.5rem", fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", backgroundColor: "#ffffff", borderTop: "2px solid #0A0A0A" }}>
          <div style={{ maxWidth: "64rem", margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "2rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <p style={{ margin: 0 }}><span className={styles.textAccent}>MISSION:</span> To make student talent undeniably visible.</p>
              <p style={{ margin: 0 }}><span className={styles.textGray400}>VISION:</span> A world where opportunities find the builder, not just the networker.</p>
            </div>
            <div style={{ display: "flex", gap: "2rem" }}>
              <a href="https://chaitanyagolhar.github.io/founders-vision-deck/" target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none", borderBottom: "2px solid transparent", paddingBottom: "4px" }} onMouseOver={(e) => e.currentTarget.style.borderBottomColor = "#0A0A0A"} onMouseOut={(e) => e.currentTarget.style.borderBottomColor = "transparent"}>Founder Deck</a>
              <a href="mailto:hello@example.com" style={{ color: "inherit", textDecoration: "none", borderBottom: "2px solid transparent", paddingBottom: "4px" }} onMouseOver={(e) => e.currentTarget.style.borderBottomColor = "#0A0A0A"} onMouseOut={(e) => e.currentTarget.style.borderBottomColor = "transparent"}>Contact</a>
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}
