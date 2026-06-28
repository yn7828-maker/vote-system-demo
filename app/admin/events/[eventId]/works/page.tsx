"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { useParams } from "next/navigation";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import SortableItem from "./sortable-item";

export default function WorksPage() {
  const { eventId } = useParams();
  const [title, setTitle] = useState("");
  const [works, setWorks] = useState<any[]>([]);

  // 作品一覧を読み込む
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

  // 新規作品追加
  const addWork = async () => {
    if (!title) return alert("作品名を入力してください");

    await addDoc(collection(db, `events/${eventId}/works`), {
      title,
      order: Date.now(),
      createdAt: new Date(),
    });

    setTitle("");
    loadWorks();
  };

  // 作品名変更
  const renameWork = async (workId: string, currentTitle: string) => {
    const newTitle = prompt("新しい作品名を入力してください", currentTitle);
    if (!newTitle) return;

    await updateDoc(doc(db, `events/${eventId}/works/${workId}`), {
      title: newTitle,
    });

    loadWorks();
  };

  // 作品削除
  const deleteWorkItem = async (workId: string) => {
    if (!confirm("本当に削除しますか？")) return;

    await deleteDoc(doc(db, `events/${eventId}/works/${workId}`));
    loadWorks();
  };

  // DnD センサー
  const sensors = useSensors(useSensor(PointerSensor));

  // 並び替え完了時
  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = works.findIndex((w) => w.id === active.id);
    const newIndex = works.findIndex((w) => w.id === over.id);

    const newOrder = arrayMove(works, oldIndex, newIndex);
    setWorks(newOrder);

    // Firestore に order を保存
    await Promise.all(
      newOrder.map((w, i) =>
        updateDoc(doc(db, `events/${eventId}/works/${w.id}`), {
          order: i,
        })
      )
    );
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>作品管理（イベントID: {eventId}）</h1>

      <h2>新規作品追加</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="作品名"
        style={{ padding: 8, marginRight: 8 }}
      />
      <button onClick={addWork} style={{ padding: 8 }}>
        追加
      </button>

      <h2 style={{ marginTop: 30 }}>作品一覧（ドラッグで並び替え）</h2>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={works.map((w) => w.id)}
          strategy={verticalListSortingStrategy}
        >
          {works.map((w) => (
            <SortableItem key={w.id} id={w.id}>
              <div
                style={{
                  padding: 10,
                  margin: "10px 0",
                  border: "1px solid #ccc",
                  borderRadius: 4,
                  background: "#fff",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>{w.number}. {w.title}</strong>

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => renameWork(w.id, w.title)}
                    style={{ padding: "4px 8px" }}
                  >
                    編集
                  </button>

                  <button
                    onClick={() => deleteWorkItem(w.id)}
                    style={{
                      padding: "4px 8px",
                      background: "#f55",
                      color: "#fff",
                    }}
                  >
                    削除
                  </button>
                </div>
              </div>
            </SortableItem>
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
