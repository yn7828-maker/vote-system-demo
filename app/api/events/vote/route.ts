import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(req: Request) {
  try {
    const { eventId, works } = await req.json();

    if (!eventId || !works || works.length === 0) {
      return NextResponse.json({ error: "invalid request" }, { status: 400 });
    }

    await addDoc(collection(db, `events/${eventId}/votes`), {
      works,
      createdAt: serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
