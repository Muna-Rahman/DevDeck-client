import { normalizeTags } from "@/lib/tags";

const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// Maps the modal's internal tab id to the card "type" the server expects
// (must match the server's allowedTypes list exactly).
const TAB_TO_TYPE = {
  links: "Resource Link",
  repos: "GitHub Repository",
  snippets: "Snippet",
  notes: "Markdown Note",
  apis: "API Endpoint",
  ideas: "Project Idea",
  // Custom categories don't have their own card type on the server —
  // they ride on "Markdown Note" and are told apart by `category`.
  custom: "Markdown Note",
};

// Builds the { title, content } pair the server needs from whatever shape
// CreateCardModal's activeTab put the form data in.
function buildCardPayload(type, data) {
  switch (type) {
    case "links":
      return {
        title: data.title || data.url,
        content: { url: data.url, notes: data.notes },
      };
    case "repos":
      return {
        title: data.customLabel || data.repoUrl,
        content: { repoUrl: data.repoUrl, url: data.repoUrl },
      };
    case "snippets":
      return {
        title: data.purpose?.trim() ? data.purpose.slice(0, 80) : `${data.language} snippet`,
        content: { code: data.code, language: data.language, notes: data.purpose },
      };
    case "notes":
      return {
        title: data.noteTitle,
        content: { title: data.noteTitle, body: data.markdownContent, notes: data.markdownContent },
      };
    case "apis":
      return {
        title: `${data.apiMethod} ${data.apiUrl}`,
        content: { url: data.apiUrl, method: data.apiMethod, auth: data.apiAuth },
      };
    case "ideas":
      return {
        title: data.ideaTitle,
        content: { title: data.ideaTitle, status: data.ideaStatus, body: data.ideaTitle },
      };
    case "custom":
      return {
        title: data.customCategoryTitle,
        content: {
          title: data.customCategoryTitle,
          body: data.customCategoryContent,
          notes: data.customCategoryContent,
        },
      };
    default:
      return { title: data.title || "Untitled", content: {} };
  }
}

// Saves what CreateCardModal collected. Throws on failure so the modal stays open.
export async function createCard({ type, data }) {
  const resolvedType = TAB_TO_TYPE[type] || "Markdown Note";
  const category = type === "custom" ? (data.category || "General") : type;
  const { title, content } = buildCardPayload(type, data);

  const res = await fetch(`${backendUrl}/api/cards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      title,
      type: resolvedType,
      category,
      // Tags picked in the modal (any card type); the server cleans them again
      tags: normalizeTags(data.tags),
      content,
      clientRequestId: data.clientRequestId,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    alert(errBody.error || "Failed to create card.");
    throw new Error(errBody.error || "Failed to create card.");
  }

  return res.json();
}