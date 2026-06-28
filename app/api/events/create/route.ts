import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";

export async function POST(req: Request) {
  try {
    const { title } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }

    // events/{eventId} をドキュメントとして作成
    const eventRef = doc(collection(db, "events"));

    await setDoc(eventRef, {
      title,
      createdAt: serverTimestamp(),
    });

    return NextResponse.json({ eventId: eventRef.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
