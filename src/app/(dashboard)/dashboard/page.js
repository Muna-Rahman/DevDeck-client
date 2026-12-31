"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Layers, 
  Link2, 
  Code, 
  FileText, 
  Cpu, 
  Lightbulb,
  Bookmark,
  Star,
  ArrowUpRight,
  Copy,
  Check,
  Folder,
  GripVertical
} from 'lucide-react'; 
import { useBookmarks } from '@/context/BookmarkContext';
import CardDetailsDrawer from '@/components/CardDetailsDrawer';
import DeckStack from '@/components/DeckStack';
import AssetsPulse from '@/components/AssetsPulse';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import TagFilterBar, { hasTag } from '@/components/TagFilterBar';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Kept in sync with the same maps in CardItem.js — this dashboard grid uses
// its own local DashboardCardItem instead of importing CardItem, so it
// needs the same method/auth handling duplicated here. Previously this
// component still had the pre-fix logic (POST vs everything-else coloring,
// no auth display at all) even after CardItem.js itself was corrected,
// since nothing here re-used that file.
const METHOD_BADGE_CLASSES = {
  GET: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
  POST: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400",
  PUT: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
  PATCH: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400",
  DELETE: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400",
};

// Light-mode accent per card type: a thin top bar + type label colour.
// (Dark mode ignores these, so the dark look is unchanged.)
const CARD_ACCENTS = {
  repos:    { bar: "from-[#7C3AED] to-[#D6249F]", label: "text-[#6D28D9]", hover: "hover:border-[#7C3AED]/45" },
  snippets: { bar: "from-[#0E9F8A] to-[#2FD1FF]", label: "text-[#0B7F6E]", hover: "hover:border-[#0E9F8A]/45" },
  apis:     { bar: "from-[#4F46E5] to-[#2FA8FF]", label: "text-[#4338CA]", hover: "hover:border-[#4F46E5]/45" },
  other:    { bar: "from-[#D6249F] to-[#7C3AED]", label: "text-[#A21B7C]", hover: "hover:border-[#D6249F]/45" },
};
const accentFor = (type) => {
  if (type === 'GitHub Repository' || type === 'repos') return CARD_ACCENTS.repos;
  if (type === 'Snippet' || type === 'snippets') return CARD_ACCENTS.snippets;
  if (type === 'API Endpoint' || type === 'apis') return CARD_ACCENTS.apis;
  return CARD_ACCENTS.other;
};

const AUTH_LABELS = { none: "None", bearer: "Bearer Token", apikey: "API Key", basic: "Basic" };

function DashboardCardItem({ card, onCardUpdate, onSelectCard, dragHandleProps }) {
  const { toggleBookmark } = useBookmarks();
  const [copied, setCopied] = useState(false);

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const activeTargetId = card._id || card.id;
    const updated = await toggleBookmark(activeTargetId, card.type);
    if (onCardUpdate && updated) onCardUpdate(updated);
  };

  const handleCardClick = (e) => {
    if (e.target.closest('a') || e.target.closest('.copy-action-trigger')) return;
    if (onSelectCard) onSelectCard(card);
  };

  const titleText = card.title || card.content?.title || card.metadata?.url || card.content?.url || "Untitled Configuration";
  const descText = card.description || card.metadata?.description || card.content?.notes || card.content?.body || "";
  const snippetCode = card.code || card.metadata?.code || descText;
  const isBookmarkedState = card.isBookmarked || card.bookmarked || false;
  const accent = accentFor(card.type);

  const handleCopyCode = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(snippetCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderCardContent = () => {
    switch(card.type) {
      case 'GitHub Repository':
      case 'repos':
        return (
          <div className="space-y-3 min-w-0">
            {descText && <p className="text-[#5F5B7A] dark:text-[#9CA3B5] text-xs leading-relaxed line-clamp-2 break-words">{descText}</p>}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2.5 py-0.5 max-w-[120px] truncate rounded bg-[#EDE9FE] text-[#5B21B6] dark:bg-[#8B5CF6]/10 dark:text-[#B084F5] border border-[#7C3AED]/20 dark:border-[#8B5CF6]/25 font-mono">
                {card.metadata?.language || "JavaScript"}
              </span>
              <span className="flex items-center gap-1 text-[#B45309] dark:text-[#FFB84D] font-mono flex-shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#FFB84D]" /> {card.metadata?.stars || 0}
              </span>
            </div>
          </div>
        );
      case 'Snippet':
      case 'snippets':
        return (
          <div className="space-y-2 min-w-0">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-[#0B7F6E] dark:text-[#3FE0C5] uppercase tracking-wider font-mono font-semibold truncate max-w-[120px]">
                {card.language || card.metadata?.language || "Code"}
              </span>
              <button 
                onClick={handleCopyCode}
                className="copy-action-trigger text-[#5F5B7A] dark:text-[#9CA3B5] hover:text-[#0B7F6E] dark:hover:text-[#3FE0C5] transition-colors flex-shrink-0 cursor-pointer"
                title="Copy Code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <pre className="p-3 bg-[#1E1B3A] dark:bg-[#0B0E14]/80 rounded-lg text-[11px] font-mono text-[#7CF0DB] dark:text-[#3FE0C5] overflow-x-auto border border-[#1E1B3A] dark:border-white/5 shadow-inner whitespace-pre-wrap break-all max-h-[120px]">
              <code className="block">{snippetCode}</code>
            </pre>
          </div>
        );
      case 'API Endpoint':
      case 'apis': {
        const method = (card.metadata?.httpMethod || card.content?.method || 'GET').toUpperCase();
        const auth = Array.isArray(card.metadata?.auth)
          ? card.metadata.auth
          : (Array.isArray(card.content?.auth) ? card.content.auth : []);
        const authLabel = (auth.length === 0 || (auth.length === 1 && auth[0] === 'none'))
          ? "No auth"
          : auth.filter((a) => a !== 'none').map((a) => AUTH_LABELS[a] || a).join(' + ');
        return (
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] w-full">
              <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] flex-shrink-0 ${METHOD_BADGE_CLASSES[method] || METHOD_BADGE_CLASSES.GET}`}>
                {method}
              </span>
              <span className="text-[#1E1B3A] dark:text-[#F5F6FA] truncate block flex-1 break-all">
                {card.metadata?.url || card.content?.url}
              </span>
            </div>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-[#6D4AFF]/[0.07] dark:bg-white/[0.04] text-[#5F5B7A] dark:text-[#9CA3B5] border border-[#6D4AFF]/15 dark:border-white/[0.06]">
              {authLabel}
            </span>
            {descText && <p className="text-[11px] text-[#5F5B7A] dark:text-[#9CA3B5] line-clamp-2 break-words">{descText}</p>}
          </div>
        );
      }
      default:
        return descText ? <p className="text-[#5F5B7A] dark:text-[#9CA3B5] text-xs leading-relaxed line-clamp-2 break-words">{descText}</p> : null;
    }
  };

  return (
    <div 
      onClick={handleCardClick}
      className={`group relative rounded-xl border border-[#6D4AFF]/15 dark:border-white/[0.08] bg-gradient-to-b from-white to-[#F7F5FF] hover:to-white dark:bg-none dark:bg-[#12141C]/90 dark:hover:bg-[#1A1D29]/90 backdrop-blur-xl p-5 shadow-[0_1px_2px_rgba(30,27,58,0.06),0_10px_28px_-12px_rgba(79,70,229,0.28)] dark:shadow-md transition-all duration-300 ${accent.hover} dark:hover:border-white/20 hover:shadow-[0_2px_4px_rgba(30,27,58,0.06),0_16px_34px_-12px_rgba(79,70,229,0.38)] dark:hover:shadow-md cursor-pointer min-w-0 overflow-hidden w-full`}
    >
      <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accent.bar} dark:hidden`} />
      <div className="flex justify-between items-start gap-4 mb-3 w-full">
        {dragHandleProps && (
          <button
            type="button"
            aria-label="Drag to reorder"
            title="Drag to reorder"
            {...dragHandleProps}
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 -ml-1.5 rounded-lg text-[#8A86A6] dark:text-[#9CA3B5] hover:text-[#6D28D9] dark:hover:text-[#3FE0C5] hover:bg-[#6D4AFF]/[0.08] dark:hover:bg-white/[0.06] cursor-grab active:cursor-grabbing touch-none flex-shrink-0 transition-colors"
          >
            <GripVertical className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <span className={`text-[10px] uppercase font-bold tracking-widest ${accent.label} dark:text-[#9CA3B5]/60 block mb-1 font-mono truncate`}>{card.type}</span>
          <h4 className="text-base font-semibold text-[#1E1B3A] dark:text-white tracking-tight truncate w-full">{titleText}</h4>
        </div>
        
        <button 
          onClick={handleBookmarkClick}
          className="p-2 rounded-lg bg-[#6D4AFF]/[0.06] dark:bg-white/[0.04] border border-[#6D4AFF]/15 dark:border-white/[0.06] text-[#6B6788] dark:text-[#9CA3B5] hover:text-[#D6249F] dark:hover:text-[#E94FD1] transition-all flex-shrink-0 cursor-pointer"
        >
          {isBookmarkedState ? (
            <Bookmark className="w-4 h-3.5 text-[#E94FD1] drop-shadow-[0_0_6px_#E94FD1] fill-[#E94FD1]" />
          ) : (
            <Bookmark className="w-4 h-3.5" />
          )}
        </button>
      </div>

      {renderCardContent()}

      <div className="mt-4 pt-3 border-t border-[#6D4AFF]/10 dark:border-white/[0.06] flex justify-between items-center text-[11px] text-[#8A86A6] dark:text-white/30 font-mono w-full">
        <span className="truncate">ID: {(card._id || card.id || "SYNC").substring(0, 6)}</span>
        {(card.metadata?.url || card.content?.url) && (
          <a 
            href={card.metadata?.url || card.content?.url} 
            target="_blank" 
            rel="noreferrer" 
            className="text-[#6D28D9] dark:text-[#3FE0C5] font-medium hover:underline flex items-center gap-1 font-sans flex-shrink-0 ml-1"
          >
            Launch <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}


function SortableDashboardCard({ card, ...cardProps }) {
  const id = card._id || card.id;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      onPointerDown={listeners?.onPointerDown}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : undefined,
        opacity: isDragging ? 0.6 : 1,
        touchAction: 'manipulation',
      }}
      className="w-full min-w-0 cursor-grab active:cursor-grabbing"
    >
      <DashboardCardItem card={card} dragHandleProps={{ ...attributes, ...listeners }} {...cardProps} />
    </div>
  );
}

// Each category section is a drop zone, so cards can be dropped into an empty/other section too
function DroppableColumn({ id, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${id}` });
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-4 w-full rounded-xl transition-colors ${isOver ? 'bg-[#3FE0C5]/5 ring-1 ring-[#3FE0C5]/30' : ''}`}
    >
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedTag, setSelectedTag] = useState(null);
  const [dbCards, setDbCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  
  // Track workspace session status and active time
  const [isSystemActive, setIsSystemActive] = useState(true);
  const [uptimeDisplay, setUptimeDisplay] = useState("0m 0s");

  const [customCategories, setCustomCategories] = useState([]);
  
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  
  const startTimeRef = useRef(Date.now());
  const lastActivityTime = useRef(Date.now());

  const { refreshBookmarks } = useBookmarks();

  const streamWorkspaceAssets = async () => {
    try {
      const [cardsRes, snippetsRes] = await Promise.all([
        fetch(`${backendUrl}/api/cards`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }),
        fetch(`${backendUrl}/api/snippets`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        })
      ]);

      let cardsData = cardsRes.ok ? await cardsRes.json() : [];
      let snippetsData = [];

      if (snippetsRes.ok) {
        const rawSnippets = await snippetsRes.json();
        snippetsData = rawSnippets.map((s) => ({
          ...s,
          type: s.type || "Snippet",
          category: "snippets",
          // Snippet-type cards come back here too (source: "cards_collection"); only real
          // snippets-collection documents are "standalone" and use the snippets reorder path
          isStandaloneSnippet: s.source !== "cards_collection"
        }));
      }

      // Merge cards and snippets into one list, removing duplicate IDs
      const unifiedMap = new Map();

      cardsData.forEach((item) => {
        const idKey = (item._id || item.id)?.toString();
        if (idKey) unifiedMap.set(idKey, item);
      });

      snippetsData.forEach((item) => {
        const idKey = (item._id || item.id)?.toString();
        // Keep the real card when a snippet-type card was returned by both endpoints,
        // so it keeps its own category and order
        if (idKey && !unifiedMap.has(idKey)) unifiedMap.set(idKey, item);
      });

      // Cards and snippets share one saved order; unordered (legacy) items go last, newest first
      const orderOf = (c) => (typeof c.order === "number" ? c.order : Infinity);
      setDbCards(Array.from(unifiedMap.values()).sort((a, b) => {
        const ao = orderOf(a), bo = orderOf(b);
        return ao === bo ? 0 : ao < bo ? -1 : 1;
      }));
    } catch (err) {
      console.error("Ecosystem stream connection rejected by infrastructure link.", err);
    }
  };

  useEffect(() => {
    streamWorkspaceAssets();
  }, [backendUrl]);

  useEffect(() => {
    const fetchCustomCategories = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/categories`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setCustomCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to load custom categories.", err);
      }
    };
    fetchCustomCategories();
  }, [backendUrl]);

  const handleCardStateShift = (updatedCard) => {
    // Merge, because a saved snippet comes back without type or category
    setDbCards(prev => prev.map(c => {
      const currentId = c._id || c.id;
      const targetId = updatedCard._id || updatedCard.id;
      return currentId === targetId ? { ...c, ...updatedCard } : c;
    }));
    
    if (selectedCard && ((selectedCard._id === updatedCard._id) || (selectedCard.id === updatedCard.id))) {
      setSelectedCard({ ...selectedCard, ...updatedCard });
    }
    refreshBookmarks();
  };

  // Delete card or snippet using its respective API route
  const handleDeleteCard = async (cardId) => {
    if (!cardId) return;
    if (!confirm("Are you sure you want to delete this card?")) return;

    try {
      const targetItem = dbCards.find(c => (c._id || c.id) === cardId);
      const isSnippet = targetItem?.type === 'Snippet' || targetItem?.type === 'snippets';
      const endpoint = isSnippet ? `${backendUrl}/api/snippets/${cardId}` : `${backendUrl}/api/cards/${cardId}`;

      const res = await fetch(endpoint, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        setDbCards(prev => prev.filter(c => (c._id || c.id) !== cardId));
        if (selectedCard && (selectedCard._id || selectedCard.id) === cardId) {
          setSelectedCard(null);
        }
        refreshBookmarks();
      } else {
        const errText = await res.text().catch(() => "");
        console.error(`Failed to delete card (Status ${res.status}):`, errText);
      }
    } catch (err) {
      console.error("Error deleting card:", err);
    }
  };

  // Save edits: PUT for standard cards, PATCH for code snippets
  const handleUpdateCard = async (updatedCard) => {
    const cardId = updatedCard._id || updatedCard.id;
    try {
      const targetItem = dbCards.find(c => (c._id || c.id) === cardId);
      const isSnippet = targetItem?.type === 'Snippet' || targetItem?.type === 'snippets';
      const endpoint = isSnippet ? `${backendUrl}/api/snippets/${cardId}` : `${backendUrl}/api/cards/${cardId}`;
      const method = isSnippet ? 'PATCH' : 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updatedCard),
      });

      if (res.ok) {
        const savedCard = await res.json();
        handleCardStateShift(savedCard);
        return true;
      } else {
        const errorBody = await res.json().catch(() => ({}));
        console.error(`Failed to update card (Status ${res.status}):`, errorBody);
        alert(errorBody.error || "Failed to update card.");
        return false;
      }
    } catch (err) {
      console.error("Error updating card:", err);
      alert("Failed to update card.");
      return false;
    }
  };

  const handleDrawerBookmarkToggle = async (cardId) => {
    try {
      const targetItem = dbCards.find(c => (c._id || c.id) === cardId);
      const isSnippet = targetItem?.type === 'Snippet' || targetItem?.type === 'snippets';
      
      const endpoint = isSnippet ? `${backendUrl}/api/snippets/${cardId}` : `${backendUrl}/api/cards/${cardId}/bookmark`;

      const res = await fetch(endpoint, { 
        method: 'PATCH',
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: isSnippet ? JSON.stringify({ bookmarked: !targetItem.bookmarked }) : undefined
      });

      if (res.ok) {
        const updatedCard = await res.json();
        handleCardStateShift(updatedCard);
      }
    } catch (err) {
      console.error("Failed to alter bookmark matrix configurations:", err);
    }
  };

  // Track session uptime and flag as idle after 2 minutes without user interaction
  useEffect(() => {
    const runtimeInterval = setInterval(() => {
      if (isSystemActive) {
        const totalSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
        
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
          setUptimeDisplay(`${hours}h ${minutes}m ${seconds}s`);
        } else {
          setUptimeDisplay(`${minutes}m ${seconds}s`);
        }
      }
    }, 1000);

    const idleCheckInterval = setInterval(() => {
      const timeSinceLastAction = Date.now() - lastActivityTime.current;
      if (timeSinceLastAction > 120000) {
        setIsSystemActive(false);
      }
    }, 5000);

    const recordUserHeartbeat = () => {
      lastActivityTime.current = Date.now();
      setIsSystemActive(true);
    };

    window.addEventListener("mousemove", recordUserHeartbeat);
    window.addEventListener("keydown", recordUserHeartbeat);
    window.addEventListener("click", recordUserHeartbeat);

    return () => {
      clearInterval(runtimeInterval);
      clearInterval(idleCheckInterval);
      window.removeEventListener("mousemove", recordUserHeartbeat);
      window.removeEventListener("keydown", recordUserHeartbeat);
      window.removeEventListener("click", recordUserHeartbeat);
    };
  }, [isSystemActive]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const getCardId = (c) => c._id || c.id;

  // Saves the full card order (and the category of a moved card) and rolls back on failure
  const persistOrder = async (nextCards, move) => {
    const previousCards = dbCards;
    setDbCards(nextCards);

    try {
      const res = await fetch(`${backendUrl}/api/resources/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items: nextCards.map((c, index) => ({
            id: getCardId(c),
            order: index,
            ...(c.isStandaloneSnippet ? { collection: 'snippets' } : {}),
            ...(move && move.id === getCardId(c) ? { category: move.category } : {}),
          })),
        }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Reorder failed (${res.status})`);
      }
    } catch (err) {
      console.error('Failed to save card order:', err);
      setDbCards(previousCards);
      alert(err.message || 'Could not save the new order. Please try again.');
    }
  };

  const baseCategories = [
    { id: 'links', ids: ['links', 'Resource Link'], title: 'Links / Docs' },
    { id: 'repos', ids: ['repos', 'GitHub Repository'], title: 'Repositories' },
    { id: 'snippets', ids: ['snippets', 'Snippet'], title: 'Snippets' },
    { id: 'notes', ids: ['notes', 'Markdown Note'], title: 'Notes' },
    { id: 'apis', ids: ['apis', 'API Endpoint'], title: 'APIs' },
    { id: 'ideas', ids: ['ideas', 'Project Idea'], title: 'Ideas' },
  ];

  const baseCategoryNames = new Set(
    baseCategories.flatMap((c) => c.ids.map((id) => id.toLowerCase()))
  );

  const customCategoryEntries = customCategories
    .filter((cat) => cat?.name && !baseCategoryNames.has(cat.name.toLowerCase()))
    .map((cat) => ({ id: cat.name, ids: [cat.name], title: cat.name }));

  const allCategories = [...baseCategories, ...customCategoryEntries];

  const filters = [
    { id: 'All', label: 'All', icon: Layers },
    { id: 'links', label: 'Links', icon: Link2 },
    { id: 'repos', label: 'Repositories', icon: Code },
    { id: 'snippets', label: 'Snippets', icon: Code },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'apis', label: 'APIs', icon: Cpu },
    { id: 'ideas', label: 'Ideas', icon: Lightbulb },
    ...customCategoryEntries.map((cat) => ({ id: cat.id, label: cat.title, icon: Folder })),
  ];

  const getCardGroupKey = (card) => (card.category && card.category.trim()) || card.type || "";

  // Deck counts use the same grouping the sections below use, so a card dragged
  // into another category is counted there and not under its original type
  const countInCategory = (colId) => {
    const ids = allCategories.find((c) => c.id === colId).ids.map((id) => id.toLowerCase());
    return dbCards.filter((card) => ids.includes(getCardGroupKey(card).toLowerCase())).length;
  };

  const deckItems = filters.slice(1).map((f) => ({
    id: f.id,
    title: f.label,
    count: countInCategory(f.id),
    icon: f.icon,
  }));

  const visibleCategories = allCategories.filter((col) => {
    const belongsToActiveFilter = activeFilter === 'All' || col.id.toLowerCase() === activeFilter.toLowerCase();
    const columnCardsCount = dbCards.filter(card => hasTag(card, selectedTag) && col.ids.map(id => id.toLowerCase()).includes(getCardGroupKey(card).toLowerCase())).length;
    
    if (activeFilter === 'All') {
      return columnCardsCount > 0; 
    }
    return belongsToActiveFilter;
  });

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    const dragged = dbCards.find((c) => getCardId(c) === active.id);
    if (!dragged) return;

    const columnOf = (card) =>
      allCategories.find((col) => col.ids.map((id) => id.toLowerCase()).includes(getCardGroupKey(card).toLowerCase()));

    // Work out which section the card was dropped in and where
    let targetCol;
    let overCard = null;
    if (String(over.id).startsWith('column:')) {
      targetCol = allCategories.find((col) => `column:${col.id}` === over.id);
    } else {
      overCard = dbCards.find((c) => getCardId(c) === over.id);
      targetCol = overCard && columnOf(overCard);
    }
    if (!targetCol) return;

    const sourceCol = columnOf(dragged);
    const isMove = !sourceCol || sourceCol.id !== targetCol.id;
    // Standalone snippets can be reordered but not re-categorised
    if (isMove && dragged.isStandaloneSnippet) return;
    const withoutDragged = dbCards.filter((c) => getCardId(c) !== active.id);
    const movedCard = isMove ? { ...dragged, category: targetCol.id } : dragged;

    // Insert before the card it was dropped on, or after the last card of an empty/other section
    let insertAt;
    if (overCard) {
      const overIndex = withoutDragged.findIndex((c) => getCardId(c) === over.id);
      const oldIndex = dbCards.findIndex((c) => getCardId(c) === active.id);
      const overOriginal = dbCards.findIndex((c) => getCardId(c) === over.id);
      // Same section + dragging downward lands after the target, like the sortable preview shows
      insertAt = !isMove && oldIndex < overOriginal ? overIndex + 1 : overIndex;
    } else {
      let last = -1;
      withoutDragged.forEach((c, i) => {
        if (columnOf(c)?.id === targetCol.id) last = i;
      });
      insertAt = last === -1 ? withoutDragged.length : last + 1;
    }

    const nextCards = [...withoutDragged.slice(0, insertAt), movedCard, ...withoutDragged.slice(insertAt)];
    persistOrder(nextCards, isMove ? { id: active.id, category: targetCol.id } : undefined);
  };

  return (
    <div className="w-full flex flex-col justify-start relative z-10 space-y-6 min-w-0">
      
      {/* Hero: total assets + live status on the left, category deck on the right */}
      <div
        style={{ '--i': 0 }}
        className="dash-rise relative overflow-hidden flex flex-col lg:flex-row lg:items-center gap-6 w-full rounded-2xl p-5 sm:p-6 bg-white/85 dark:bg-black/60 backdrop-blur-2xl border border-white/40 dark:border-white/10 shadow-xl transition-all duration-300 hover:border-white/60 dark:hover:border-white/20"
      >
        {/* Ambient glow behind the content */}
        <div className="pointer-events-none absolute -left-16 -top-20 -z-10 h-64 w-64 rounded-full bg-[#E94FD1]/20 dark:bg-[#E94FD1]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 -z-10 h-64 w-64 rounded-full bg-[#3FE0C5]/15 dark:bg-[#3FE0C5]/15 blur-3xl" />

        <AssetsPulse total={dbCards.length} isActive={isSystemActive} uptime={uptimeDisplay} />

        {/* Fills the middle: how the cards split across categories */}
        <div className="flex-1 min-w-0 lg:px-6 lg:border-x border-black/10 dark:border-white/10">
          <CategoryBreakdown items={deckItems} onSelect={setActiveFilter} />
        </div>

        <div className="self-center lg:self-auto">
          <DeckStack
            items={deckItems}
            onSelect={setActiveFilter}
          />
        </div>
      </div>

      {/* Category filter tabs */}
      <div style={{ '--i': 1 }} className="dash-rise w-full bg-white/5 dark:bg-black/20 backdrop-blur-2xl p-2 border border-white/40 dark:border-white/5 rounded-2xl shadow-xl select-none">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-7 gap-2 w-full">
          {filters.map((filter) => {
            const isSelected = activeFilter.toLowerCase() === filter.id.toLowerCase();
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                aria-pressed={isSelected}
                className={`flip-tab ${isSelected ? 'is-active' : ''}`}
              >
                <span className="flip-tab-inner">
                  <span className="flip-tab-face flip-tab-front">{filter.label}</span>
                  <span className="flip-tab-face flip-tab-back">{filter.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <TagFilterBar cards={dbCards} selected={selectedTag} onSelect={setSelectedTag} />

      {/* Category sections and cards list */}
      {visibleCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 backdrop-blur-2xl p-12 text-center max-w-xl mx-auto w-full shadow-2xl">
          <div className="h-2 w-2 bg-[#3FE0C5] rounded-full animate-ping mx-auto mb-4" />
          <h3 className="text-sm font-black uppercase tracking-widest text-white/80">No active card assets found</h3>
          <p className="text-xs text-[#5B5F72] dark:text-white/40 font-medium uppercase mt-2">
            Click "+ Add Card" in the control deck navigation container or create snippets in the Snippets section to initialize resource objects.
          </p>
        </div>
      ) : (
        <DndContext id="dashboard-dnd" sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-6 w-full">
          {visibleCategories.map((col, colIdx) => {
            const columnCards = dbCards.filter(card => hasTag(card, selectedTag) && col.ids.map(id => id.toLowerCase()).includes(getCardGroupKey(card).toLowerCase()));

            return (
              <div 
                key={col.id}
                style={{ '--i': Math.min(colIdx, 6) + 2 }}
                className="dash-rise rounded-2xl bg-black/40 backdrop-blur-2xl border border-white/10 p-6 flex flex-col gap-4 shadow-2xl w-full"
              >
                {/* Section header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/90 font-mono">
                    {col.title.toUpperCase()} ({columnCards.length})
                  </h3>
                </div>

                {/* Cards stack */}
                <SortableContext items={columnCards.map(getCardId)} strategy={verticalListSortingStrategy}>
                  <DroppableColumn id={col.id}>
                    {columnCards.map((card, idx) => {
                      const uniqueKey = `${card.type || 'card'}-${card._id || card.id}-${idx}`;
                      return (
                        <SortableDashboardCard
                          key={uniqueKey}
                          card={card}
                          onCardUpdate={handleCardStateShift}
                          onSelectCard={(c) => setSelectedCard(c)}
                        />
                      );
                    })}
                  </DroppableColumn>
                </SortableContext>
              </div>
            );
          })}
        </div>
        </DndContext>
      )}

      {/* Card details drawer */}
      <CardDetailsDrawer 
        card={selectedCard}
        onClose={() => setSelectedCard(null)}
        onToggleBookmark={handleDrawerBookmarkToggle}
        onDelete={handleDeleteCard}
        onUpdate={handleUpdateCard}
        existingItems={dbCards}
      />

    </div>
  );
}