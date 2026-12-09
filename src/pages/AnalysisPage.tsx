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
import FacialStudio from "../components/FacialStudio";
import { AnimatedNumber, ScoreNumber, useAnimatedValue } from "../demo/motion";
import { useDemo } from "../demo/store";
import { PageHeading, DemoNotice, downloadFile } from "../demo/ui";
function ResultMetric({ label, value }: { label: string; value: number }) {
  const displayed = useAnimatedValue(value);
  return (
    <div className="metric">
      <div>
        <span>{label}</span>
        <strong>
          <ScoreNumber value={value} displayed={displayed} />
          /100
        </strong>
      </div>
      <progress
        aria-label={label + " sample score"}
        aria-valuenow={value}
        max={100}
        value={displayed}
      />
    </div>
  );
}

export default function AnalysisPage() {
  const s = useDemo();
  const [image, setImage] = useState("");
  const [sample, setSample] = useState(false);
  const [phase, setPhase] = useState<"ready" | "running" | "done">("ready");
  const [scanProgress, setScanProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const url = useRef("");
  const decodeVersion = useRef(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    const decoding = decodeVersion;
    return () => {
      alive.current = false;
      decoding.current++;
      clearTimeout(timer.current);
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, []);
  function clearPhoto() {
    decodeVersion.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setImage("");
    setError("");
    setPhase("ready");
  }
  async function select(file?: File) {
    setError("");
    if (!file) return;
    const version = ++decodeVersion.current;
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
      if (!alive.current || version !== decodeVersion.current) {
        URL.revokeObjectURL(next);
        return;
      }
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = next;
      setImage(next);
      setSample(false);
      setPhase("ready");
    };
    img.onerror = () => {
      URL.revokeObjectURL(next);
      if (alive.current && version === decodeVersion.current)
        setError("This image could not be opened. Try another photo.");
    };
    img.src = next;
  }
  useEffect(() => {
    if (phase !== "running") return;
    const start = performance.now();
    const interval = setInterval(
      () =>
        setScanProgress(
          Math.min(99, Math.round((performance.now() - start) / 46)),
        ),
      90,
    );
    return () => clearInterval(interval);
  }, [phase]);
  const scanStages = [
    "Setting the scene",
    "Mapping the sample",
    "Preparing care insights",
    "Finishing your report",
  ];
  const stageIndex = Math.min(3, Math.floor(scanProgress / 25));
  function run() {
    setScanProgress(0);
    setPhase("running");
    timer.current = setTimeout(() => {
      s.addAnalysis();
      setScanProgress(100);
      setPhase("done");
    }, 4600);
  }
  const report = () =>
    downloadFile(
      "SkinAlyze-demo-report.txt",
      `SkinAlyze — SIMULATED SKIN REPORT\n${new Date().toLocaleString()}\nProfile: ${s.skinType}\nSample score: 84/100\nHydration: 78/100\nTexture: 86/100\nBalance: 88/100\nIllustrative scores only. Your photo was not evaluated. This report is not a medical assessment.\nYour photo was not uploaded or saved.\nFor personal skin concerns, consult a qualified dermatologist.`,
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
              {phase === "done" ? "Your report is ready" : "Start with a photo"}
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
                    ? "Ready to explore a combination-skin example."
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
            {image && phase !== "running" && (
              <button type="button" className="text-link" onClick={clearPhoto}>
                Remove photo
              </button>
            )}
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
                  Preparing report · {scanProgress}%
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
                clearPhoto();
                setSample(true);
              }}
            >
              Use sample profile <ArrowRight size={15} />
            </button>
          </div>
          <p className="privacy-note">
            <ShieldCheck size={16} />
            Your photo stays on this device and is cleared when you leave.
          </p>
        </section>
        <section
          className={`panel analysis-result analysis-result--${phase}`}
          aria-live={phase === "done" ? "polite" : "off"}
        >
          {phase === "done" ? (
            <>
              <span className="tag">
                <CheckCircle2 size={15} />
                SIMULATED RESULTS
              </span>
              <h2>A fresh perspective on your routine.</h2>
              <p>Illustrative scores only. Your photo is not evaluated.</p>
              <div className="result-score">
                <AnimatedNumber value={84} />
                <small>/100 sample score</small>
              </div>
              {[
                ["Hydration", 78],
                ["Texture", 86],
                ["Balance", 88],
              ].map(([label, value]) => (
                <ResultMetric
                  key={label}
                  label={String(label)}
                  value={Number(value)}
                />
              ))}
              <button className="button secondary" onClick={report}>
                <Download size={16} />
                Download sample report
              </button>
              <Link to="/recommendations" className="text-link">
                Discover your routine <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              {phase === "running" ? (
                <div className="analysis-face-preview">
                  <FacialStudio compact scanning />
                </div>
              ) : (
                <span className="analysis-ready-icon" aria-hidden="true">
                  <ScanFace size={32} />
                </span>
              )}
              <p className="eyebrow">
                {phase === "running"
                  ? "PREPARING YOUR EXPERIENCE"
                  : "THOUGHTFUL CARE STARTS HERE"}
              </p>
              <h2>
                {phase === "running"
                  ? scanStages[stageIndex]
                  : "Get to know your glow."}
              </h2>
              <p>
                {phase === "running"
                  ? "Your sample report is taking shape."
                  : "Choose a photo or try the sample profile to explore a preview report."}
              </p>
              {phase === "running" && (
                <div className="scan-stages">
                  <div className="scan-progress-label">
                    <span>SIMULATED SCAN</span>
                    <strong>{scanProgress}%</strong>
                  </div>
                  <progress
                    aria-label="Simulated scan progress"
                    max={100}
                    value={scanProgress}
                  />
                  <ol>
                    {scanStages.map((stage, i) => (
                      <li
                        key={stage}
                        aria-current={i === stageIndex ? "step" : undefined}
                        className={
                          i < stageIndex
                            ? "complete"
                            : i === stageIndex
                              ? "current"
                              : ""
                        }
                      >
                        <span>{i < stageIndex ? "✓" : `0${i + 1}`}</span>
                        {stage}
                      </li>
                    ))}
                  </ol>
                  <button
                    className="text-link"
                    onClick={() => {
                      clearTimeout(timer.current);
                      setPhase("ready");
                      setScanProgress(0);
                    }}
                  >
                    Cancel simulated scan
                  </button>
                </div>
              )}
              <div className="tags">
                <span>Hydration</span>
                <span>Texture</span>
                <span>Balance</span>
              </div>
            </>
          )}
        </section>
      </div>
      <section className="face-map-section">
        <div className="face-map-intro">
          <p className="eyebrow">EXPLORE THE DETAILS</p>
          <h2>
            Every face has a story.
            <br />
            Get to know the map.
          </h2>
          <p>
            Select a marker to explore sample insights on hydration, texture and
            balance.
          </p>
          <div className="map-legend">
            <span>
              <i />
              Hydration
            </span>
            <span>
              <i />
              Texture
            </span>
            <span>
              <i />
              Balance
            </span>
          </div>
        </div>
        <FacialStudio />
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
