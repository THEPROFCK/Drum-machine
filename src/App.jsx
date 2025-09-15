import React, { useEffect, useState, useRef } from "react";
import "./App.css";

/**
 * Data: keyTrigger = letter shown on the pad (also audio id)
 * id = human-readable sound name (used as button id, displayed in "display")
 * url = a publicly hosted sound (FCC-provided drum sounds)
 */
const PADS = [
  { key: "Q", id: "Heater-1", url: "https://s3.amazonaws.com/freecodecamp/drums/Heater-1.mp3" },
  { key: "W", id: "Heater-2", url: "https://s3.amazonaws.com/freecodecamp/drums/Heater-2.mp3" },
  { key: "E", id: "Heater-3", url: "https://s3.amazonaws.com/freecodecamp/drums/Heater-3.mp3" },
  { key: "A", id: "Heater-4", url: "https://s3.amazonaws.com/freecodecamp/drums/Heater-4_1.mp3" },
  { key: "S", id: "Clap",     url: "https://s3.amazonaws.com/freecodecamp/drums/Heater-6.mp3" },
  { key: "D", id: "Open-HH",  url: "https://s3.amazonaws.com/freecodecamp/drums/Dsc_Oh.mp3" },
  { key: "Z", id: "Kick-n'-Hat", url: "https://s3.amazonaws.com/freecodecamp/drums/Kick_n_Hat.mp3" },
  { key: "X", id: "Kick",     url: "https://s3.amazonaws.com/freecodecamp/drums/RP4_KICK_1.mp3" },
  { key: "C", id: "Closed-HH",url: "https://s3.amazonaws.com/freecodecamp/drums/Cev_H2.mp3" },
];

export default function App() {
  const [display, setDisplay] = useState("Press a pad or key");
  const [power, setPower] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const activePadRef = useRef(null);

  // Play a pad (by pad object)
  const playPad = (pad) => {
    if (!power) return;
    const audio = document.getElementById(pad.key);
    if (!audio) return;

    audio.currentTime = 0;
    audio.volume = volume;
    const playPromise = audio.play();
    // modern browsers: handle Promise returned by play()
    if (playPromise !== undefined) {
      playPromise.catch((e) => {
        console.warn("Audio play rejected:", e);
      });
    }
    setDisplay(pad.id);
    // visual feedback: set activePadRef to key then clear
    activePadRef.current = pad.key;
    setTimeout(() => {
      activePadRef.current = null;
      // re-render
      setDisplay((d) => d);
    }, 150);
  };

  // Handle keyboard presses
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toUpperCase();
      const pad = PADS.find((p) => p.key === key);
      if (pad) {
        // allow keypress to trigger
        playPad(pad);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [volume, power]);

  // Update audio volumes if volume changes while playing
  useEffect(() => {
    PADS.forEach((p) => {
      const a = document.getElementById(p.key);
      if (a) a.volume = volume;
    });
  }, [volume]);

  return (
    <div id="drum-machine" className="dm-root">
      <h1 className="title">Drum Machine</h1>

      <div className="dm-container">
        {/* Pads */}
        <div className="pad-grid" role="region" aria-label="drum pads">
          {PADS.map((pad) => (
            <button
              key={pad.key}
              id={pad.id}                 /* button id must equal sound name (FCC checks ids) */
              className={`drum-pad ${activePadRef.current === pad.key ? "active" : ""}`}
              onClick={() => playPad(pad)}
              aria-label={`Play ${pad.id}`}
            >
              {pad.key}
              <audio className="clip" id={pad.key} src={pad.url} preload="auto" />
            </button>
          ))}
        </div>

        {/* Controls / Display */}
        <div className="controls">
          <div id="display" className="display">{power ? display : "Power Off"}</div>

          <div className="control-row">
            <label className="switch">
              <input
                type="checkbox"
                checked={power}
                onChange={() => {
                  setPower((p) => !p);
                  if (power) {
                    setDisplay("Power Off");
                  } else {
                    setDisplay("Power On");
                    setTimeout(() => setDisplay("Press a pad or key"), 1000);
                  }
                }}
              />
              <span className="slider" />
            </label>
            <div className="label">Power</div>
          </div>

          <div className="control-row">
            <label htmlFor="volume">Volume</label>
            <input
              id="volume"
              aria-label="volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setVolume(v);
                setDisplay(`Volume: ${Math.round(v * 100)}`);
                // restore display text after 1s
                setTimeout(() => setDisplay("Press a pad or key"), 1000);
              }}
            />
          </div>

          <div className="footer">
            <small>Click pads or press keys Q W E A S D Z X C</small>
          </div>
        </div>
      </div>
    </div>
  );
}
