'use client';

import { Lightbulb, PenLine } from 'lucide-react';
import type { ReactNode } from 'react';
import type { NoteBlock } from '@/data/study/types';

/** Wraps saved highlight quotes inside plain note text with a <mark>. */
export function renderHighlighted(text: string, quotes: string[]): ReactNode {
  const usable = quotes.filter((quote) => quote.length >= 2);
  if (usable.length === 0) return text;

  const nodes: ReactNode[] = [];
  let remaining = text;
  let key = 0;
  while (remaining.length > 0) {
    let bestIndex = -1;
    let bestQuote = '';
    for (const quote of usable) {
      const found = remaining.indexOf(quote);
      if (
        found >= 0 &&
        (bestIndex < 0 || found < bestIndex || (found === bestIndex && quote.length > bestQuote.length))
      ) {
        bestIndex = found;
        bestQuote = quote;
      }
    }
    if (bestIndex < 0) {
      nodes.push(remaining);
      break;
    }
    if (bestIndex > 0) nodes.push(remaining.slice(0, bestIndex));
    nodes.push(
      <mark key={`mark-${key}`} className="study-mark">
        {bestQuote}
      </mark>,
    );
    key += 1;
    remaining = remaining.slice(bestIndex + bestQuote.length);
  }
  return nodes;
}

function renderInline(text: string, quotes: string[]): ReactNode {
  return renderHighlighted(text, quotes);
}

/** Renders the original note blocks of one sub-section. */
export function StudyNoteBlocks({
  blocks,
  highlights,
}: {
  blocks: NoteBlock[];
  highlights: string[];
}) {
  return (
    <div className="study-note-blocks">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'p':
            return (
              <p key={index} className="study-note-p">
                {renderInline(block.text, highlights)}
              </p>
            );
          case 'h':
            return (
              <h3 key={index} className="study-note-h">
                {renderInline(block.text, highlights)}
              </h3>
            );
          case 'list':
            return (
              <ul key={index} className="study-note-list">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{renderInline(item, highlights)}</li>
                ))}
              </ul>
            );
          case 'table':
            return (
              <div key={index} className="study-note-table-wrap">
                <table className="study-note-table">
                  <thead>
                    <tr>
                      {block.headers.map((header, headerIndex) => (
                        <th key={headerIndex} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex}>{renderInline(cell, highlights)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'tip':
            return (
              <div key={index} className="study-callout study-callout-tip">
                <span className="study-callout-icon">
                  <Lightbulb size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>Exam tip</strong>
                  <p>{renderInline(block.text, highlights)}</p>
                </div>
              </div>
            );
          case 'example':
            return (
              <div key={index} className="study-callout study-callout-example">
                <span className="study-callout-icon">
                  <PenLine size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>Worked example</strong>
                  <p>{renderInline(block.text, highlights)}</p>
                </div>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
