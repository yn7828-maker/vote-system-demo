"use client";

import { useParams, useRouter } from "next/navigation";

export default function DonePage() {
  const { eventId } = useParams();
  const router = useRouter();

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>投票ありがとうございました！</h1>
      <p>あなたの投票は正常に送信されました。</p>

      <button
        onClick={() => router.push(`/event/${eventId}/vote`)}
        style={{
          marginTop: 30,
          padding: "12px 20px",
          fontSize: 16,
          borderRadius: 6,
          border: "1px solid #333",
          cursor: "pointer",
        }}
      >
        他の回答を送信する
      </button>
    </div>
  );
}
