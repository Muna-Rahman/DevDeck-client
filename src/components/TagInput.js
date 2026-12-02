"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { normalizeTags, MAX_TAGS, MAX_TAG_LENGTH } from "@/lib/tags";

export default function TagInput({ value = [], onChange, placeholder = "Add a tag and press Enter", className = "" }) {
  const [draft, setDraft] = useState("");
  const atLimit = value.length >= MAX_TAGS;

  // Turns whatever is in the box into tags (handles comma-separated pastes too)
  const commitDraft = (text) => {
    const next = normalizeTags([...value, ...String(text).split(",")]);
    if (next.length !== value.length) onChange(next);
    setDraft("");
  };

  const removeTag = (tag) => onChange(value.filter((t) => t !== tag));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // keep Enter from submitting anything behind the modal
      if (draft.trim()) commitDraft(draft);
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-1.5 min-h-11 w-full px-3 py-2 rounded-xl border border-black/10 dark:border-white/8 bg-black/[0.02] dark:bg-[#1A1D29]/60 backdrop-blur-md hover:border-black/25 dark:hover:border-white/20 focus-within:border-[#E94FD1]/80 transition-all duration-300">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full text-xs font-mono bg-[#E94FD1]/10 text-[#D6249F] dark:text-[#E94FD1] border border-[#E94FD1]/20"
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="p-0.5 rounded-full hover:bg-[#E94FD1]/20 transition-colors cursor-pointer"
            >
              <X size={11} />
            </button>
          </span>
        ))}

        <input
          type="text"
          value={draft}
          maxLength={MAX_TAG_LENGTH * 4} // room for a pasted list; each tag is trimmed to MAX_TAG_LENGTH
          disabled={atLimit}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          // Clicking "Save" straight after typing shouldn't lose the last tag
          onBlur={() => draft.trim() && commitDraft(draft)}
          placeholder={atLimit ? `Tag limit reached (${MAX_TAGS})` : value.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-[#1A1D29] dark:text-[#F5F6FA] placeholder:text-[#5B5F72]/50 dark:placeholder:text-[#9CA3B5]/50 outline-none disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}