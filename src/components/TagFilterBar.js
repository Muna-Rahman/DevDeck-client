'use client';
import React from 'react';

// True when the card carries this tag (case doesn't matter). No tag selected matches everything.
export function hasTag(card, tag) {
  if (!tag) return true;
  const wanted = tag.toLowerCase();
  return Array.isArray(card.tags) && card.tags.some((t) => t?.toLowerCase() === wanted);
}

// Every tag used by the given cards with its count, most used first
function countTags(cards) {
  const counts = new Map();
  cards.forEach((card) => {
    (Array.isArray(card.tags) ? card.tags : []).forEach((tag) => {
      if (!tag) return;
      const key = tag.toLowerCase();
      const entry = counts.get(key) || { name: tag, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    });
  });
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// Row of tag chips. Click one to filter, click it again to clear.
export default function TagFilterBar({ cards, selected, onSelect, className = '' }) {
  const tags = countTags(cards);
  // Keep the bar (and its Clear button) visible if the selected tag has just been removed
  if (tags.length === 0 && !selected) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {tags.map(({ name, count }) => {
        const isActive = selected?.toLowerCase() === name.toLowerCase();
        return (
          <button
            key={name}
            type="button"
            onClick={() => onSelect(isActive ? null : name)}
            aria-pressed={isActive}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border backdrop-blur-md transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-gradient-to-r from-[#E94FD1] to-[#FF6FB5] text-white border-transparent'
                : 'bg-white/85 dark:bg-black/60 border-black/10 dark:border-white/10 text-[#5B5F72] dark:text-[#9CA3B5] hover:text-[#1A1D29] dark:hover:text-white hover:border-[#E94FD1]/40'
            }`}
          >
            #{name}
            <span className={isActive ? 'opacity-80' : 'opacity-50'}>{count}</span>
          </button>
        );
      })}
      {selected && (
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="px-2 py-1 rounded-full text-xs font-mono bg-white/85 dark:bg-black/60 text-[#D6249F] dark:text-[#E94FD1] hover:underline cursor-pointer"
        >
          Clear
        </button>
      )}
    </div>
  );
}