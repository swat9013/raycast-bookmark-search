import Fuse from "fuse.js";
import { readFile } from "fs/promises";
import { homedir } from "os";
import { join } from "path";

export type Bookmark = {
  id: string;
  title: string;
  url: string;
  folder: string;
};

type ChromeBookmarkNode = {
  id: string;
  type: "url" | "folder";
  name: string;
  url?: string;
  children?: ChromeBookmarkNode[];
};

type ChromeBookmarksFile = {
  roots: {
    bookmark_bar: ChromeBookmarkNode;
    other: ChromeBookmarkNode;
  };
};

type ChromeLocalState = {
  profile: {
    last_used: string;
  };
};

function collectBookmarks(node: ChromeBookmarkNode, folderName: string, results: Bookmark[]): void {
  if (node.type === "url") {
    if (node.url && node.url.startsWith("http")) {
      results.push({
        id: node.id,
        title: node.name,
        url: node.url,
        folder: folderName,
      });
    }
    return;
  }

  if (node.type === "folder" && node.children) {
    for (const child of node.children) {
      collectBookmarks(child, node.name, results);
    }
  }
}

export async function loadBookmarks(): Promise<Bookmark[]> {
  const chromeDir = join(homedir(), "Library", "Application Support", "Google", "Chrome");

  const localStateRaw = await readFile(join(chromeDir, "Local State"), "utf-8");
  const localState = JSON.parse(localStateRaw) as ChromeLocalState;
  const profile = localState.profile?.last_used ?? "Default";

  const bookmarksRaw = await readFile(join(chromeDir, profile, "Bookmarks"), "utf-8");
  const bookmarksFile = JSON.parse(bookmarksRaw) as ChromeBookmarksFile;

  const results: Bookmark[] = [];
  if (bookmarksFile.roots.bookmark_bar) {
    collectBookmarks(bookmarksFile.roots.bookmark_bar, "Bookmarks Bar", results);
  }
  if (bookmarksFile.roots.other) {
    collectBookmarks(bookmarksFile.roots.other, "Other Bookmarks", results);
  }

  return results;
}

export function createSearchIndex(bookmarks: Bookmark[]): Fuse<Bookmark> {
  return new Fuse(bookmarks, {
    keys: [
      { name: "title", weight: 3 },
      { name: "url", weight: 1 },
      { name: "folder", weight: 0.5 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
  });
}
