"use client";

import { useEffect, useState, useRef } from "react";
import { db } from "@/lib/firebase";
import { useParams } from "next/navigation";
import {
  collection,
  onSnapshot,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy,
} from "firebase/firestore";

export default function SignagePage() {
  const params = useParams();

  // 🔥 eventId を string に強制変換（Vercel の型エラー対策）
  const eventId = Array.isArray(params.eventId)
    ? params.eventId[0]
    : params.eventId ?? "";

  const [eventTitle, setEventTitle] = useState("");
  const [worksMap, setWorksMap] = useState<Record<string, string>>({});
  const [results, setResults] = useState<any[]>([]);

  const unsubscribeRef = useRef<null | (() => void)>(null);

  // イベントタイトル取得
  const loadEvent = async () => {
    if (!eventId) return;
    const snap = await getDoc(doc(db, "events", eventId));
    if (snap.exists()) {
      setEventTitle(snap.data().title || "");
    }
  };

  // 作品一覧を読み込む
  const loadWorks = async () => {
    if (!eventId) return;
    const snap = await getDocs(
      query(
        collection(db, `events/${eventId}/works`),
        orderBy("order", "asc")
      )
    );

    const map: Record<string, string> = {};
    snap.docs.forEach((d) => {
      map[d.id] = d.data().title;
    });

    setWorksMap(map);
  };

  // 投票をリアルタイム購読
  const subscribeVotes = () => {
    if (!eventId) return;

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    const unsub = onSnapshot(
      collection(db, `events/${eventId}/votes`),
      (snap) => {
        const votes = snap.docs.map((d) => d.data());

        const count: Record<string, number> = {};
        votes.forEach((v) => {
          v.works.forEach((workId: string) => {
            count[workId] = (count[workId] || 0) + 1;
          });
        });

        const sorted = Object.entries(count)
          .map(([workId, total]) => ({ workId, total }))
          .sort((a, b) => b.total - a.total);

        // 競技会方式の順位付け
        let lastScore: number | null = null;
        let lastRank = 0;
        let index = 0;

        const ranked = sorted.map((item) => {
          index++;
          if (item.total === lastScore) {
            return { ...item, rank: lastRank };
          } else {
            lastScore = item.total;
            lastRank = index;
            return { ...item, rank: lastRank };
          }
        });

        setResults(ranked);
      }
    );

    unsubscribeRef.current = unsub;
  };

  useEffect(() => {
    if (!eventId) return;
    loadEvent();
    loadWorks();
    subscribeVotes();
  }, [eventId]);

  // 🔥 onSnapshot が止まった時の自動復帰（5分ごと）
  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Re-subscribing to Firestore...");
      subscribeVotes();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // 🔥 ネットワーク復帰時に再購読
  useEffect(() => {
    const handler = () => {
      console.log("Network reconnected. Re-subscribing...");
      subscribeVotes();
    };

    window.addEventListener("online", handler);
    return () => window.removeEventListener("online", handler);
  }, []);

  // 上位3位と4位以下に分割
  const top1 = results.filter((r) => r.rank === 1);
  const top2 = results.filter((r) => r.rank === 2);
  const top3 = results.filter((r) => r.rank === 3);
  const others = results.filter((r) => r.rank >= 4);

  return (
    <div style={{ padding: 40 }}>
      <h1 style={{ fontSize: 40, marginBottom: 20 }}>{eventTitle}</h1>

      {/* 1位 */}
      {top1.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 32 }}>1位</h2>
          {top1.map((r) => (
            <div key={r.workId} style={{ fontSize: 28, fontWeight: "bold" }}>
              {worksMap[r.workId]}（{r.total}票）
            </div>
          ))}
        </div>
      )}

      {/* 2位 */}
      {top2.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 28 }}>2位</h2>
          {top2.map((r) => (
            <div key={r.workId} style={{ fontSize: 24 }}>
              {worksMap[r.workId]}（{r.total}票）
            </div>
          ))}
        </div>
      )}

      {/* 3位 */}
      {top3.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 26 }}>3位</h2>
          {top3.map((r) => (
            <div key={r.workId} style={{ fontSize: 22 }}>
              {worksMap[r.workId]}（{r.total}票）
            </div>
          ))}
        </div>
      )}

      {/* 4位以下 */}
      {others.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: 22 }}>4位以下</h2>
          {others.map((r) => (
            <div key={r.workId} style={{ fontSize: 18, opacity: 0.8 }}>
              {r.rank}位：{worksMap[r.workId]}（{r.total}票）
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
