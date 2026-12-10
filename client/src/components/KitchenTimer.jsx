import { useState, useEffect } from "react";
import { useRecipe } from "../context/RecipeContext";
import { formatSeconds } from "../utils/recipeFormatting";

const PRESET_MINUTES = [5, 10, 15];

function KitchenTimer() {
  const { showToast } = useRecipe();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showToast("Kitchen timer finished!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, showToast]);

  const startPreset = (minutes) => {
    setSecondsLeft(minutes * 60);
    setRunning(true);
  };

  return (
    <div className="kitchen-timer">
      <span className="timer-label">Kitchen Timer</span>
      <span className={`timer-readout${running ? " running" : ""}`}>
        {formatSeconds(secondsLeft)}
      </span>
      <div className="timer-presets">
        {PRESET_MINUTES.map((mins) => (
          <button
            key={mins}
            type="button"
            className="timer-chip"
            onClick={() => startPreset(mins)}
          >
            {mins}m
          </button>
        ))}
        <button
          type="button"
          className="timer-chip"
          onClick={() => setSecondsLeft((s) => s + 60)}
        >
          +1m
        </button>
        {secondsLeft > 0 && (
          <>
            <button
              type="button"
              className="timer-chip accent"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              className="timer-chip"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(0);
              }}
            >
              Reset
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default KitchenTimer;
