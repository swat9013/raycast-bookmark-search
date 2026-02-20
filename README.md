# Bookmark Search

Chrome ブックマークを即座に検索・選択できる軽量 Raycast 拡張。

公式 browser-bookmarks 拡張の起動の遅さを解消するために、Chrome 専用に最適化した代替実装。

## Features

- Chrome の Bookmarks JSON を直接パースし、高速に一覧表示
- Fuse.js によるタイトル・URL・フォルダ名のファジー検索
- 利用日時ベースのソート（よく使うブックマークが上位に表示）
- マルチプロファイル対応（`Local State` からアクティブプロファイルを自動検出）

## Requirements

- macOS
- Google Chrome

## Getting Started

```bash
npm install
npm run dev
```

## Commands

| Command | Description |
|---------|------------|
| Search Bookmarks | Chrome ブックマークを検索して開く |

## Actions

| Action | Shortcut |
|--------|----------|
| Open in Browser | `Enter` |
| Copy URL | `Cmd + Shift + C` |
