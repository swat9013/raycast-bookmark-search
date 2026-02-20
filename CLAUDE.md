# CLAUDE.md

## Project Overview

Chrome ブックマーク検索の Raycast 拡張。2ファイル構成（`src/bookmarks.ts` + `src/index.tsx`）。

## Architecture

- `src/bookmarks.ts` — Chrome Bookmarks JSON の読み取り・パース・Fuse.js インデックス生成（純粋ロジック層）
- `src/index.tsx` — Raycast UI・検索・利用日時ソート・アクション（プレゼンテーション層）

2ファイル構成は意図的な設計判断。~100件のブックマーク検索ツールにレイヤー分離やテストは不要。

## Commands

```bash
npm run build    # ray build（ビルド）
npm run dev      # ray develop（開発サーバー）
npm run lint     # ray lint（Lint チェック）
npm run fix-lint # ray lint --fix（Lint 自動修正）
```

## Tech Stack

- Raycast API (`@raycast/api`, `@raycast/utils`)
- Fuse.js（ファジー検索）
- TypeScript

## Key Design Decisions

- Fuse.js を採用（Raycast 組み込みフィルタリングは URL の特殊文字処理が不明確）
- `useCachedState` による利用日時記録（`useFrecencySorting` の frecency アルゴリズムは「最後に使ったものが上」の要件に合わない）
- bookmarklet（`javascript:` URL）は `url.startsWith("http")` で除外
- `roots.bookmark_bar` と `roots.other` のみ走査（`synced`/`mobile` はデスクトップ Chrome 非標準）
