import type { TractBlock } from "@/lib/tracts";

export function TractBody({
  blocks,
  closingNote,
}: {
  blocks: TractBlock[];
  closingNote?: string | null;
}) {
  const elements: React.ReactNode[] = [];
  let firstParagraphRendered = false;

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (!block?.text?.trim()) continue;

    if (block.type === "list-item") {
      const items: string[] = [];
      while (i < blocks.length && blocks[i].type === "list-item") {
        if (blocks[i].text.trim()) items.push(blocks[i].text.trim());
        i += 1;
      }
      i -= 1;
      elements.push(
        <ul className="article-list" key={`list-${i}`}>
          {items.map((text, idx) => (
            <li key={`${i}-${idx}`}>{text}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (block.type === "heading") {
      elements.push(<h2 key={`h-${i}`}>{block.text}</h2>);
      continue;
    }

    if (block.type === "quote") {
      elements.push(<blockquote key={`q-${i}`}>{block.text}</blockquote>);
      continue;
    }

    const isOpening = !firstParagraphRendered;
    firstParagraphRendered = true;
    elements.push(
      <p className={isOpening ? "article-opening" : undefined} key={`p-${i}`}>
        {block.text}
      </p>,
    );
  }

  return (
    <div className="article-body">
      {elements}
      {closingNote?.trim() && (
        <footer className="article-closing">
          <span aria-hidden="true" />
          <p>{closingNote.trim()}</p>
        </footer>
      )}
    </div>
  );
}
