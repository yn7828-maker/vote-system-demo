"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { useParams, useRouter } from "next/navigation";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
} from "firebase/firestore";

export default function VotePage() {
  const { eventId } = useParams();
  const router = useRouter();

  const [works, setWorks] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  // 作品を番号順に読み込む
  const loadWorks = async () => {
    const snap = await getDocs(
      query(
        collection(db, `events/${eventId}/works`),
        orderBy("order", "asc")
      )
    );

    const list = snap.docs.map((d, i) => ({
      id: d.id,
      number: i + 1,
      ...d.data(),
    }));

    setWorks(list);
  };

  useEffect(() => {
    if (!eventId) return;
    loadWorks();
  }, [eventId]);

  // 投票送信
  const submitVote = async () => {
    if (selected.length === 0) {
      alert("作品を選択してください");
      return;
    }

    await addDoc(collection(db, `events/${eventId}/votes`), {
      works: selected,
      createdAt: new Date(),
    });

    router.push(`/event/${eventId}/done`);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>投票ページ</h1>

      {works.map((w) => (
        <div
          key={w.id}
          onClick={() => {
            setSelected((prev) => {
              if (prev.includes(w.id)) {
                return prev.filter((id) => id !== w.id);
              }
              if (prev.length >= 5) {
                alert("選択できるのは最大5作品までです");
                return prev;
              }
              return [...prev, w.id];
            });
          }}
          style={{
            padding: 12,
            margin: "10px 0",
            border: "1px solid #ccc",
            borderRadius: 4,
            cursor: "pointer",
            background: selected.includes(w.id) ? "#def" : "#fff",
          }}
        >
          <strong>{w.number}. {w.title}</strong>
        </div>
      ))}

      <button
        onClick={submitVote}
        disabled={selected.length === 0}
        style={{
          marginTop: 20,
          padding: "12px 20px",
          fontSize: 18,
          borderRadius: 6,
          cursor: selected.length === 0 ? "not-allowed" : "pointer",
          opacity: selected.length === 0 ? 0.5 : 1,
        }}
      >
        投票する（{selected.length} / 5）
      </button>
    </div>
  );
}
