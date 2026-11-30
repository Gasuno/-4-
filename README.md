# 乙4 一問一答（PWA）

危険物取扱者 乙種第4類の一問一答アプリです。スマホで片手操作でき、ホーム画面に追加すればオフラインでも動きます。

## 使い方（開発）

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド（dist/）
npm run preview  # ビルド結果の確認
```

## 問題の追加

`src/data/questions.json` に追記します。

| 項目 | 内容 |
|---|---|
| `id` | 一意のID（例：`law-027`） |
| `category` | `law` / `physics_chemistry` / `properties_extinguishing` |
| `subCategory` | 小分類（例：指定数量） |
| `type` | `marubatsu`（○×）または `choice`（5択） |
| `choices` | 選択肢。○×は `["○", "×"]` |
| `answerIndex` | 正解の選択肢番号（0始まり） |
| `explanation` | 解説 |

## データの保存

学習履歴・ブックマーク・途中経過は端末の LocalStorage に保存されます（`otsu4_study_history` / `otsu4_active_session` / `otsu4_settings`）。設定画面からバックアップと復元ができます。

## 公開

`base: './'` でビルドしているので、GitHub Pages のサブパスでも Vercel のルートでもそのまま動きます。
