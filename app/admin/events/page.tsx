"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function AdminEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [title, setTitle] = useState("");

  // Firestore からイベント一覧を取得
  const loadEvents = async () => {
    const snap = await getDocs(collection(db, "events"));
    const list = snap.docs.map((d) => ({
      id: d.id,
    }));
    setEvents(list);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // 新規イベント作成
  const createEvent = async () => {
    const res = await fetch("/api/events/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    const data = await res.json();
    alert(`イベント作成: ${data.eventId}`);

    setTitle("");
    loadEvents(); // 作成後に一覧を更新
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>イベント管理（MVP）</h1>

      <h2>新規イベント作成</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="イベント名"
        style={{ padding: 8, marginRight: 8 }}
      />
      <button onClick={createEvent} style={{ padding: 8 }}>
        作成
      </button>

      <h2 style={{ marginTop: 30 }}>イベント一覧</h2>
      {events.length === 0 && <div>イベントがありません</div>}

      {events.map((e) => (
        <div
          key={e.id}
          style={{
            padding: 10,
            margin: "10px 0",
            border: "1px solid #ccc",
            borderRadius: 4,
          }}
        >
          <strong>{e.id}</strong>
        </div>
      ))}
    </div>
  );
}
