import React, { useState, useRef } from "react";

// ---- Design tokens ----
const COLORS = {
  paper: "#F7F5F0",
  paperDim: "#EFEBE1",
  ink: "#1C2541",
  inkSoft: "#5B6478",
  signal: "#3E92CC",
  gold: "#C9A227",
  line: "#D8D3C4",
  cardShadow: "rgba(28, 37, 65, 0.10)",
};

const LANGUAGE_SUGGESTIONS = [
  "English", "Spanish", "French", "Igbo", "Arabic", "Hindi",
  "Portuguese", "Swahili", "Mandarin", "Yoruba", "Hausa",
];
const LEVELS = ["Elementary", "Middle School", "High School", "College"];

function SignalBars({ stage }) {
  // stage: 'idle' | 'searching' | 'connecting' | 'ready'
  const bars = [0, 1, 2, 3];
  const activeCount =
    stage === "idle" ? 0 : stage === "searching" ? 1 : stage === "connecting" ? 3 : 4;
  return (
    <div className="flex items-end gap-[3px]" aria-hidden="true">
      {stage === "ready" ? (
        <div className="flex items-center gap-1.5">
          <div className="relative flex items-end gap-[3px]">
            {bars.map((i) => (
              <div
                key={i}
                style={{
                  width: 4,
                  height: 6 + i * 4,
                  backgroundColor: COLORS.line,
                  borderRadius: 1,
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: -2,
                right: -2,
                top: "50%",
                height: 1.5,
                backgroundColor: COLORS.ink,
                transform: "rotate(-38deg)",
              }}
            />
          </div>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke={COLORS.gold}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : (
        bars.map((i) => (
          <div
            key={i}
            style={{
              width: 4,
              height: 6 + i * 4,
              backgroundColor: i < activeCount ? COLORS.signal : COLORS.line,
              borderRadius: 1,
              transition: "background-color 0.35s ease",
              animation:
                stage !== "idle" && i < activeCount ? "sb-pulse 1.1s ease-in-out infinite" : "none",
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))
      )}
    </div>
  );
}

function StudyBridge() {
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("English");
  const [level, setLevel] = useState("Middle School");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [signalStage, setSignalStage] = useState("idle");
  const [currentPack, setCurrentPack] = useState(null);
  const [packs, setPacks] = useState([]);
  const printRef = useRef(null);

  async function generatePack() {
    if (!topic.trim()) {
      setError("Enter a topic or paste some text first.");
      return;
    }
    setError(null);
    setLoading(true);
    setSignalStage("searching");

    const stageTimer1 = setTimeout(() => setSignalStage("connecting"), 500);

    const effectiveLanguage = language.trim() || "English";

    const prompt = `You are creating an offline study pack for a ${level} student. Their input (a topic or a pasted excerpt) is:
"""
${topic.trim()}
"""
Respond in ${effectiveLanguage}. Return ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:
{
  "title": "short title for the study pack, max 8 words",
  "key_concepts": ["4 to 6 short bullet phrases, each under 12 words"],
  "explanation": "a plain-language explanation in 60-90 words, no jargon",
  "questions": [
    {"question": "a self-check question", "answer": "a short answer, under 20 words"},
    {"question": "a self-check question", "answer": "a short answer, under 20 words"},
    {"question": "a self-check question", "answer": "a short answer, under 20 words"},
    {"question": "a self-check question", "answer": "a short answer, under 20 words"},
    {"question": "a self-check question", "answer": "a short answer, under 20 words"}
  ]
}`;

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      const textBlock = (data.content || []).find((b) => b.type === "text");
      if (!textBlock) throw new Error("No response text");

      const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      const pack = {
        id: Date.now(),
        title: parsed.title,
        keyConcepts: parsed.key_concepts || [],
        explanation: parsed.explanation || "",
        questions: parsed.questions || [],
        language: effectiveLanguage,
        level,
      };

      clearTimeout(stageTimer1);
      setSignalStage("ready");
      setCurrentPack(pack);
      setPacks((prev) => [pack, ...prev]);
      setTopic("");
    } catch (e) {
      clearTimeout(stageTimer1);
      setSignalStage("idle");
      setError("Couldn't generate a pack right now. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: COLORS.paper, color: COLORS.ink }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
        .sb-display { font-family: 'Fraunces', Georgia, serif; }
        .sb-body { font-family: 'Inter', system-ui, sans-serif; }
        .sb-mono { font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.06em; }
        @keyframes sb-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        @media print {
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; border: none !important; }
          body { background: white !important; }
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-6 py-10 sb-body">
        {/* Header */}
        <header className="no-print flex items-center justify-between mb-10 pb-6" style={{ borderBottom: `1px solid ${COLORS.line}` }}>
          <div>
            <div className="sb-mono text-[11px] uppercase" style={{ color: COLORS.inkSoft }}>
              StudyBridge
            </div>
            <h1 className="sb-display text-3xl mt-1" style={{ fontWeight: 600 }}>
              Study packs that don't need a signal.
            </h1>
          </div>
          <SignalBars stage="ready" />
        </header>

        <div className="no-print grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8">
          {/* Left: input form */}
          <div>
            <div
              className="p-5 rounded-sm"
              style={{ backgroundColor: "white", border: `1px solid ${COLORS.line}` }}
            >
              <label className="sb-mono text-[10px] uppercase block mb-2" style={{ color: COLORS.inkSoft }}>
                Topic or pasted text
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={7}
                placeholder="e.g. photosynthesis, or paste a paragraph from your textbook..."
                className="w-full p-3 text-sm rounded-sm resize-none focus:outline-none"
                style={{
                  border: `1px solid ${COLORS.line}`,
                  backgroundColor: COLORS.paperDim,
                }}
              />

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <label className="sb-mono text-[10px] uppercase block mb-1.5" style={{ color: COLORS.inkSoft }}>
                    Language
                  </label>
                  <input
                    list="sb-language-suggestions"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    placeholder="Type any language"
                    className="w-full p-2 text-sm rounded-sm focus:outline-none"
                    style={{ border: `1px solid ${COLORS.line}`, backgroundColor: "white" }}
                  />
                  <datalist id="sb-language-suggestions">
                    {LANGUAGE_SUGGESTIONS.map((l) => (
                      <option key={l} value={l} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="sb-mono text-[10px] uppercase block mb-1.5" style={{ color: COLORS.inkSoft }}>
                    Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full p-2 text-sm rounded-sm focus:outline-none"
                    style={{ border: `1px solid ${COLORS.line}`, backgroundColor: "white" }}
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="mt-3 text-sm" style={{ color: "#B3452C" }}>
                  {error}
                </div>
              )}

              <button
                onClick={generatePack}
                disabled={loading}
                className="w-full mt-4 py-2.5 rounded-sm text-sm font-medium flex items-center justify-center gap-2"
                style={{
                  backgroundColor: COLORS.ink,
                  color: COLORS.paper,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? (
                  <>
                    <SignalBars stage={signalStage} />
                    <span>{signalStage === "searching" ? "Searching..." : "Building pack..."}</span>
                  </>
                ) : (
                  "Generate study pack"
                )}
              </button>
            </div>

            {/* Session index */}
            {packs.length > 0 && (
              <div className="mt-6">
                <div className="sb-mono text-[10px] uppercase mb-2" style={{ color: COLORS.inkSoft }}>
                  This session
                </div>
                <div className="flex flex-col gap-1.5">
                  {packs.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => setCurrentPack(p)}
                      className="text-left px-3 py-2 rounded-sm text-sm truncate"
                      style={{
                        backgroundColor: currentPack?.id === p.id ? "white" : "transparent",
                        border: `1px solid ${currentPack?.id === p.id ? COLORS.line : "transparent"}`,
                      }}
                    >
                      <span className="sb-mono text-[10px] mr-2" style={{ color: COLORS.inkSoft }}>
                        {String(packs.length - idx).padStart(2, "0")}
                      </span>
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: generated pack, empty state, or print area */}
          <div>
            {!currentPack && (
              <div
                className="h-full flex flex-col items-center justify-center text-center py-24 rounded-sm"
                style={{ border: `1px dashed ${COLORS.line}` }}
              >
                <SignalBars stage="idle" />
                <p className="sb-body text-sm mt-4" style={{ color: COLORS.inkSoft, maxWidth: 280 }}>
                  Enter a topic on the left. Once a pack is built, it's yours to keep — no
                  connection needed to read it again.
                </p>
              </div>
            )}

            {currentPack && (
              <>
                <div className="flex justify-end mb-3 no-print">
                  <button
                    onClick={handlePrint}
                    className="sb-mono text-[11px] uppercase px-4 py-2 rounded-sm"
                    style={{ backgroundColor: COLORS.gold, color: COLORS.ink }}
                  >
                    Download / Print
                  </button>
                </div>

                <div
                  ref={printRef}
                  className="print-area p-8 rounded-sm relative"
                  style={{
                    backgroundColor: "white",
                    border: `1px solid ${COLORS.line}`,
                    boxShadow: `0 4px 14px ${COLORS.cardShadow}`,
                  }}
                >
                  {/* perforation */}
                  <div
                    className="no-print absolute left-0 right-0"
                    style={{
                      top: 58,
                      borderTop: `1.5px dashed ${COLORS.line}`,
                    }}
                  />
                  <div className="flex items-center justify-between pb-4 mb-6" style={{ borderBottom: `1px solid ${COLORS.paperDim}` }}>
                    <span className="sb-mono text-[10px] uppercase" style={{ color: COLORS.inkSoft }}>
                      {currentPack.level} · {currentPack.language}
                    </span>
                    <span className="sb-mono text-[10px] uppercase" style={{ color: COLORS.gold }}>
                      Offline ready
                    </span>
                  </div>

                  <h2 className="sb-display text-2xl mb-6" style={{ fontWeight: 600 }}>
                    {currentPack.title}
                  </h2>

                  <div className="mb-6">
                    <div className="sb-mono text-[10px] uppercase mb-2" style={{ color: COLORS.inkSoft }}>
                      Key concepts
                    </div>
                    <ul className="space-y-1.5">
                      {currentPack.keyConcepts.map((k, i) => (
                        <li key={i} className="text-sm flex gap-2">
                          <span style={{ color: COLORS.signal }}>—</span>
                          <span>{k}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mb-6">
                    <div className="sb-mono text-[10px] uppercase mb-2" style={{ color: COLORS.inkSoft }}>
                      In plain terms
                    </div>
                    <p className="text-sm leading-relaxed">{currentPack.explanation}</p>
                  </div>

                  <div>
                    <div className="sb-mono text-[10px] uppercase mb-2" style={{ color: COLORS.inkSoft }}>
                      Check yourself
                    </div>
                    <div className="space-y-3">
                      {currentPack.questions.map((q, i) => (
                        <div key={i} className="text-sm">
                          <div className="font-medium">{i + 1}. {q.question}</div>
                          <div style={{ color: COLORS.inkSoft }} className="mt-0.5">{q.answer}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Print-only version (clean, single column, no UI chrome) */}
        {currentPack && (
          <div className="hidden print:block sb-body">
            <div className="mb-6">
              <div className="sb-mono text-[10px] uppercase">{currentPack.level} · {currentPack.language}</div>
              <h2 className="sb-display text-2xl mt-1" style={{ fontWeight: 600 }}>{currentPack.title}</h2>
            </div>
            <div className="mb-5">
              <div className="sb-mono text-[10px] uppercase mb-2">Key concepts</div>
              <ul>
                {currentPack.keyConcepts.map((k, i) => <li key={i} className="text-sm">— {k}</li>)}
              </ul>
            </div>
            <div className="mb-5">
              <div className="sb-mono text-[10px] uppercase mb-2">In plain terms</div>
              <p className="text-sm leading-relaxed">{currentPack.explanation}</p>
            </div>
            <div>
              <div className="sb-mono text-[10px] uppercase mb-2">Check yourself</div>
              {currentPack.questions.map((q, i) => (
                <div key={i} className="text-sm mb-2">
                  <div className="font-medium">{i + 1}. {q.question}</div>
                  <div>{q.answer}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudyBridge;
