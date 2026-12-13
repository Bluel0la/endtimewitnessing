"use client";

import type { BlockType, TractBlock } from "@/lib/tracts";

const BLOCK_TYPES: { value: BlockType; label: string; placeholder: string }[] = [
  { value: "paragraph", label: "Paragraph", placeholder: "Write your paragraph…" },
  { value: "heading", label: "Heading", placeholder: "Section heading…" },
  { value: "quote", label: "Quote / Scripture", placeholder: "“Quote or Scripture verse…”" },
  { value: "list-item", label: "Bullet point", placeholder: "List item…" },
];

export function TractCanvas({
  blocks,
  onChange,
}: {
  blocks: TractBlock[];
  onChange: (next: TractBlock[]) => void;
}) {
  function updateBlock(index: number, patch: Partial<TractBlock>) {
    const next = blocks.map((block, i) =>
      i === index ? { ...block, ...patch } : block,
    );
    onChange(next);
  }

  function addBlock(type: BlockType, afterIndex?: number) {
    const insertAt =
      afterIndex !== undefined ? afterIndex + 1 : blocks.length;
    const next = [
      ...blocks.slice(0, insertAt),
      { type, text: "" },
      ...blocks.slice(insertAt),
    ];
    onChange(next);
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function removeBlock(index: number) {
    if (blocks.length <= 1) {
      onChange([{ type: "paragraph", text: "" }]);
      return;
    }
    onChange(blocks.filter((_, i) => i !== index));
  }

  function handlePaste(
    event: React.ClipboardEvent<HTMLTextAreaElement>,
    index: number,
  ) {
    const pasted = event.clipboardData.getData("text/plain");
    const chunks = pasted
      .split(/\n\s*\n+/)
      .map((chunk) => chunk.trim())
      .filter(Boolean);
    if (chunks.length <= 1) return;

    event.preventDefault();
    const currentText = blocks[index].text.trim();
    const inserted: TractBlock[] = chunks.map((text, idx) => ({
      type: idx === 0 ? blocks[index].type : "paragraph",
      text: idx === 0 && currentText ? `${currentText}\n${text}` : text,
    }));
    const next = [
      ...blocks.slice(0, index),
      ...inserted,
      ...blocks.slice(index + 1),
    ];
    onChange(next);
  }

  return (
    <div className="canvas-root">
      <div className="canvas-header">
        <span className="admin-label">Writeup body</span>
        <span className="canvas-hint">
          Tip: Paste multi-paragraph text into any block to split automatically.
        </span>
      </div>

      <div className="canvas-blocks">
        {blocks.map((block, index) => {
          const meta =
            BLOCK_TYPES.find((t) => t.value === block.type) || BLOCK_TYPES[0];
          return (
            <div className={`canvas-block canvas-block-${block.type}`} key={index}>
              <div className="canvas-block-bar">
                <select
                  aria-label={`Block ${index + 1} type`}
                  className="canvas-type-select"
                  onChange={(event) =>
                    updateBlock(index, {
                      type: event.target.value as BlockType,
                    })
                  }
                  value={block.type}
                >
                  {BLOCK_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <div className="canvas-block-controls">
                  <button
                    aria-label="Move block up"
                    className="canvas-icon-btn"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    title="Move up"
                    type="button"
                  >
                    ↑
                  </button>
                  <button
                    aria-label="Move block down"
                    className="canvas-icon-btn"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    title="Move down"
                    type="button"
                  >
                    ↓
                  </button>
                  <button
                    aria-label="Remove block"
                    className="canvas-icon-btn canvas-icon-danger"
                    onClick={() => removeBlock(index)}
                    title="Remove block"
                    type="button"
                  >
                    ×
                  </button>
                </div>
              </div>

              <textarea
                className={`canvas-textarea canvas-textarea-${block.type}`}
                onChange={(event) =>
                  updateBlock(index, { text: event.target.value })
                }
                onPaste={(event) => handlePaste(event, index)}
                placeholder={meta.placeholder}
                rows={block.type === "heading" ? 1 : block.type === "list-item" ? 2 : 3}
                value={block.text}
              />
            </div>
          );
        })}
      </div>

      <div className="canvas-add-bar">
        {BLOCK_TYPES.map((item) => (
          <button
            className="canvas-add-btn"
            key={item.value}
            onClick={() => addBlock(item.value)}
            type="button"
          >
            + {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
