import React, { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebaseConfig";

const LOCAL_STORAGE_KEY = "dayCounter_local";

function getTodayIso() {
  return new Date().toISOString().split("T")[0];
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalState(state) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}

function App() {
  const [dayCount, setDayCount] = useState(null);
  const [lastDate, setLastDate] = useState("");
  const [storageMode, setStorageMode] = useState(
    isFirebaseConfigured() ? "Firestore" : "Local Storage"
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAndUpdateDayCount() {
      const today = getTodayIso();

      if (isFirebaseConfigured() && db) {
        try {
          const docRef = doc(db, "dayCounter", "counter");
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.lastDate < today) {
              const newCount = data.count + 1;
              await setDoc(docRef, { count: newCount, lastDate: today });
              setDayCount(newCount);
            } else {
              setDayCount(data.count);
            }
          } else {
            await setDoc(docRef, { count: 1, lastDate: today });
            setDayCount(1);
          }
          setLastDate(today);
          setStorageMode("Firestore");
          setLoading(false);
          return;
        } catch (err) {
          setError("Firestore unreachable; using local browser storage.");
        }
      }

      const local = readLocalState();
      let nextCount = 1;
      if (local && typeof local.count === "number") {
        nextCount = local.lastDate < today ? local.count + 1 : local.count;
      }
      writeLocalState({ count: nextCount, lastDate: today });
      setDayCount(nextCount);
      setLastDate(today);
      setStorageMode("Local Storage");
      setLoading(false);
    }

    fetchAndUpdateDayCount();
  }, []);

  const handleReset = async () => {
    const today = getTodayIso();
    writeLocalState({ count: 1, lastDate: today });
    if (isFirebaseConfigured() && db) {
      try {
        await setDoc(doc(db, "dayCounter", "counter"), { count: 1, lastDate: today });
      } catch {
        // Keep local reset if Firestore is offline
      }
    }
    setDayCount(1);
    setLastDate(today);
  };

  if (loading) {
    return <div style={{ textAlign: "center", marginTop: "50px" }}>Loading...</div>;
  }

  return (
    <div style={{ textAlign: "center", marginTop: "50px", fontFamily: "sans-serif" }}>
      <h1>Day Counter</h1>
      <p data-testid="day-count">Current day count: {dayCount}</p>
      <p style={{ color: "#666", fontSize: "14px" }}>
        Storage: {storageMode} | Last updated: {lastDate}
      </p>
      {error && <p style={{ color: "#b45309", fontSize: "13px" }}>{error}</p>}
      <button onClick={handleReset} style={{ marginTop: "12px", padding: "8px 16px" }}>
        Reset to Day 1
      </button>
    </div>
  );
}

export default App;
