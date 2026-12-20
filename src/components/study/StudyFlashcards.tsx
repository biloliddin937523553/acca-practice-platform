'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import {
  chapterFlashcards,
  chapterLabel,
  type StudyChapter,
} from '@/data/study';

/**
 * Simple flashcard deck built from the chapter's own notes.
 * Front: key point or section title. Back: the answer from the notes.
 */
export function StudyFlashcards({ chapters }: { chapters: StudyChapter[] }) {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const chapter = chapters[Math.min(chapterIndex, chapters.length - 1)];
  const cards = useMemo(() => (chapter ? chapterFlashcards(chapter) : []), [chapter]);
  const card = cards[Math.min(cardIndex, Math.max(cards.length - 1, 0))];

  if (!chapter) return null;

  const goCard = (direction: 1 | -1) => {
    if (cards.length === 0) return;
    setCardIndex((current) => (current + direction + cards.length) % cards.length);
    setFlipped(false);
  };

  return (
    <div className="study-flashcards">
      <div className="study-flash-head">
        <div>
          <h2 className="study-panel-title">Flashcards</h2>
          <p className="study-panel-sub">
            Made from the key points in these notes. Say the answer out loud, then flip the card.
          </p>
        </div>
        <label className="study-flash-select">
          <span>Chapter</span>
          <select
            className="input"
            value={chapterIndex}
            onChange={(event) => {
              setChapterIndex(Number(event.target.value));
              setCardIndex(0);
              setFlipped(false);
            }}
          >
            {chapters.map((item, index) => (
              <option key={item.number} value={index}>
                {chapterLabel(item)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!card ? (
        <div className="card empty-state study-empty">
          <h3>No cards for this chapter yet</h3>
          <p>This chapter has no key points to make cards from.</p>
        </div>
      ) : (
        <>
          <div className="study-flash-meta">
            <span className="chip chip-soft">{chapterLabel(chapter)}</span>
            <span>
              Card {cardIndex + 1} of {cards.length}
            </span>
          </div>

          <button
            type="button"
            className={`study-flash-card ${flipped ? 'is-flipped' : ''}`}
            onClick={() => setFlipped((value) => !value)}
            aria-label={flipped ? 'Show key point' : 'Show answer'}
          >
            <span className="study-flash-card-label">{flipped ? 'Answer' : 'Key point'}</span>
            <span className="study-flash-card-text">{flipped ? card.back : card.front}</span>
            <span className="study-flash-card-hint">Click the card to flip</span>
          </button>

          <div className="study-flash-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => goCard(-1)}>
              <ArrowLeft size={15} aria-hidden="true" /> Previous
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setFlipped((value) => !value)}
            >
              <RotateCw size={15} aria-hidden="true" /> Flip card
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => goCard(1)}>
              Next <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
