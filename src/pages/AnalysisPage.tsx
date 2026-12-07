import { ChangeEvent, useEffect, useRef, useState } from "react";
import {
  Upload,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Download,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDemo } from "../demo/store";
import { PageHeading, DemoNotice, downloadFile } from "../demo/ui";
export default function AnalysisPage() {
  const s = useDemo();
  const [image, setImage] = useState("");
  const [sample, setSample] = useState(false);
  const [phase, setPhase] = useState<"ready" | "running" | "done">("ready");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const url = useRef("");
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function select(file?: File) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Your image is too large. Please choose one under 8 MB.");
      return;
    }
    const next = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = next;
      setImage(next);
      setSample(false);
      setPhase("ready");
    };
    img.onerror = () => {
      URL.revokeObjectURL(next);
      setError("This image could not be opened. Try another photo.");
    };
    img.src = next;
  }
  function run() {
    setPhase("running");
    timer.current = setTimeout(() => {
      s.addAnalysis();
      setPhase("done");
    }, 2200);
  }
  const report = () =>
    downloadFile(
      "SkinAlyze-demo-report.txt",
      `SkinAlyze — SIMULATED DEMO REPORT\n${new Date().toLocaleString()}\nProfile: ${s.skinType}\nSample score: 84/100\nHydration: 78/100\nTexture: 86/100\nBalance: 88/100\nThese fixed illustrative scores are not derived from your photo and are not medical assessments. No AI or diagnostic model was used.\nYour photo was not uploaded or saved.\nFor personal skin concerns, consult a qualified dermatologist.`,
    );
  return (
    <>
      <PageHeading
        eyebrow="MEET YOUR SKIN"
        title="A closer look. A kinder routine."
        description="Explore how a skin analysis experience could guide your daily care."
      />
      <DemoNotice />
      <div className="two-col analysis-layout">
        <section className="panel">
          <div className="panel-heading">
            <h2>
              {phase === "done" ? "Your demo is ready" : "Start with a photo"}
            </h2>
            <ScanFace size={22} />
          </div>
          <div
            className={`upload-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (phase !== "running") void select(e.dataTransfer.files[0]);
            }}
          >
            {image ? (
              <img
                className="photo-preview"
                src={image}
                alt="Your selected photo, kept only in this browser session"
              />
            ) : (
              <>
                <div className="upload-icon">
                  <Upload size={30} />
                </div>
                <h3>
                  {sample
                    ? "Sample profile selected"
                    : "Your skin, in the spotlight"}
                </h3>
                <p>
                  {sample
                    ? "A combination-skin example is ready to explore."
                    : "Drop a photo here, or choose one from your device."}
                </p>
              </>
            )}
            <label className="button secondary upload-label">
              {image ? "Change photo" : "Choose photo"}
              <input
                aria-label="Upload skin photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={phase === "running"}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  void select(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <small>JPG, PNG or WebP · Up to 8 MB</small>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="analysis-actions">
            <button
              className="button primary"
              disabled={(!image && !sample) || phase === "running"}
              onClick={run}
            >
              {phase === "running" ? (
                <>
                  <span className="spinner" />
                  Preparing demo results…
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  {phase === "done" ? "Run again" : "Run simulated analysis"}
                </>
              )}
            </button>
            <button
              className="text-link"
              disabled={phase === "running"}
              onClick={() => {
                setSample(true);
                setImage("");
                setPhase("ready");
              }}
            >
              Use sample profile <ArrowRight size={15} />
            </button>
          </div>
          <p className="privacy-note">
            <ShieldCheck size={16} />
            Photos stay in memory on your device. Nothing is uploaded.
          </p>
        </section>
        <section className="panel analysis-result" aria-live="polite">
          {phase === "done" ? (
            <>
              <span className="tag">
                <CheckCircle2 size={15} />
                SIMULATED RESULTS
              </span>
              <h2>A fresh perspective on your routine.</h2>
              <p>
                Fixed sample scores for exploring the demo. Your photo is not
                evaluated.
              </p>
              <div className="result-score">
                84<small>/100 sample score</small>
              </div>
              {[
                ["Hydration", 78],
                ["Texture", 86],
                ["Balance", 88],
              ].map(([label, value]) => (
                <div className="metric" key={label}>
                  <div>
                    <span>{label}</span>
                    <strong>{value}/100</strong>
                  </div>
                  <progress max={100} value={value} />
                </div>
              ))}
              <button className="button secondary" onClick={report}>
                <Download size={16} />
                Download demo report
              </button>
              <Link to="/recommendations" className="text-link">
                Discover your routine <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <div
                className={`scan-orb ${phase === "running" ? "scanning" : ""}`}
              >
                <ScanFace size={62} />
              </div>
              <p className="eyebrow">
                {phase === "running"
                  ? "PREPARING YOUR EXPERIENCE"
                  : "THOUGHTFUL CARE STARTS HERE"}
              </p>
              <h2>
                {phase === "running"
                  ? "A moment for your skin."
                  : "Get to know your glow."}
              </h2>
              <p>
                {phase === "running"
                  ? "Loading a fixed sample report. No photo processing takes place."
                  : "Upload a photo or explore with a sample profile to see an illustrative report, care suggestions, and your next steps."}
              </p>
              <div className="tags">
                <span>Hydration</span>
                <span>Texture</span>
                <span>Balance</span>
              </div>
            </>
          )}
        </section>
      </div>
      <section className="panel">
        <h3>Before you begin</h3>
        <div className="three-col tips">
          <p>
            <strong>01 · Keep it natural</strong>For a realistic product
            walkthrough, use a well-lit, unfiltered photo.
          </p>
          <p>
            <strong>02 · Stay in control</strong>Your image is never persisted.
            Only the date and sample score are saved locally.
          </p>
          <p>
            <strong>03 · Know the limits</strong>This demo cannot identify skin
            conditions. Seek professional care for health concerns.
          </p>
        </div>
      </section>
      {s.analyses.length > 0 && (
        <section className="panel">
          <h2>Your analysis history</h2>
          {s.analyses.slice(0, 5).map((a) => (
            <div className="history-row" key={a.id}>
              <span>
                <ScanFace size={18} />
                Simulated analysis
              </span>
              <span>{new Date(a.date).toLocaleString()}</span>
              <strong>{a.score}/100</strong>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
