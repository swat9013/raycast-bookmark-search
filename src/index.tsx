import { List, Action, ActionPanel } from "@raycast/api";
import { useCachedPromise, useCachedState, getFavicon, showFailureToast } from "@raycast/utils";
import { useMemo, useState } from "react";
import { Bookmark, loadBookmarks, createSearchIndex } from "./bookmarks";

function sortByUsage(bookmarks: Bookmark[], usage: Record<string, number>): Bookmark[] {
  return [...bookmarks].sort((a, b) => (usage[b.id] ?? 0) - (usage[a.id] ?? 0));
}

export default function Command() {
  const { data, isLoading, error } = useCachedPromise(loadBookmarks);
  const [usage, setUsage] = useCachedState<Record<string, number>>("bookmark-usage", {});
  const [query, setQuery] = useState("");

  const searchIndex = useMemo(() => (data ? createSearchIndex(data) : undefined), [data]);

  function recordUsage(id: string) {
    setUsage((prev) => ({ ...prev, [id]: Date.now() }));
  }

  const results: Bookmark[] = useMemo(() => {
    if (!data) return [];
    if (!query) return sortByUsage(data, usage);
    if (!searchIndex) return [];
    return sortByUsage(
      searchIndex.search(query).map((r) => r.item),
      usage
    );
  }, [data, searchIndex, query, usage]);

  if (error) {
    showFailureToast(error, { title: "Failed to load bookmarks" });
    return (
      <List>
        <List.EmptyView title="Failed to load bookmarks" description={error.message} />
      </List>
    );
  }

  return (
    <List
      isLoading={isLoading}
      filtering={false}
      onSearchTextChange={setQuery}
      searchBarPlaceholder="Search bookmarks..."
    >
      {results.map((bookmark) => (
        <List.Item
          key={bookmark.id}
          title={bookmark.title}
          subtitle={bookmark.folder}
          icon={getFavicon(bookmark.url)}
          accessories={[{ text: (() => { try { return new URL(bookmark.url).hostname; } catch { return ""; } })() }]}
          actions={
            <ActionPanel>
              <Action.OpenInBrowser url={bookmark.url} onOpen={() => recordUsage(bookmark.id)} />
              <Action.CopyToClipboard title="Copy URL" content={bookmark.url} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
