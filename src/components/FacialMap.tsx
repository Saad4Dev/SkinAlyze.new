import { useId, useState } from "react";
import { Droplet, ScanFace, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import FacialStudio from "./FacialStudio";
import { faceRegions, type FaceRegionId } from "../demo/faceRegions";

const icons = { hydration: Droplet, texture: ScanFace, balance: Sun };

export default function FacialMap() {
  const [selected, setSelected] = useState<FaceRegionId>("hydration");
  const region = faceRegions.find((item) => item.id === selected)!;
  const heading = useId();

  return (
    <section
      id="face-map"
      className="face-map-section"
      aria-labelledby={heading}
    >
      <div className="face-map-intro">
        <p className="eyebrow">THE FACE MAP</p>
        <h2 id={heading}>Every face has a story. Get to know the map.</h2>
        <p>
          Choose a zone below or select a marker on the portrait. Each one shows
          what that part of a sample report can describe.
        </p>
        <div
          className="face-zone-list"
          role="group"
          aria-label="Face map zones"
        >
          {faceRegions.map((item) => {
            const Icon = icons[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className="face-zone-option"
                aria-pressed={selected === item.id}
                onClick={() => setSelected(item.id)}
              >
                <span className="face-zone-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="face-zone-copy">
                  <strong>
                    {item.label} <small>{item.zone}</small>
                  </strong>
                  <span>{item.guide}</span>
                </span>
                <span
                  className="face-zone-score"
                  aria-label={`Sample score ${item.score} out of 100`}
                >
                  <strong>{item.score}</strong>
                  <small>/100</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <FacialStudio selection={{ region: selected, onChange: setSelected }} />
      <div className="face-map-fieldnote">
        <img
          src="/images/face-map-fieldnote.webp"
          width="540"
          height="360"
          loading="lazy"
          decoding="async"
          alt="Illustrative editorial portrait with natural freckles and fine lines"
        />
        <div key={region.id} className="map-insight-change">
          <p className="eyebrow">
            JOURNAL PROMPT · {region.label.toUpperCase()}
          </p>
          <p>{region.next}</p>
          <Link to="/daily-log" className="text-link">
            Open your journal
          </Link>
        </div>
      </div>
    </section>
  );
}
