"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function SortableItem({ id, children }: any) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: "flex", alignItems: "center" }}>
        
        {/* ← 左側のドラッグハンドル */}
        <div
          {...attributes}
          {...listeners}
          style={{
            cursor: "grab",
            padding: "0 10px",
            userSelect: "none",
            fontSize: 20,
          }}
        >
          ☰
        </div>

        {/* ← 右側はドラッグ対象外（ボタンがクリックできる） */}
        <div style={{ flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
