# travel

## 投稿データの保存設定

1. SupabaseのSQL Editorで[`supabase-schema.sql`](./supabase-schema.sql)を実行する。
2. Supabase Authでユーザー登録・ログインする。
3. ログイン後に投稿すると、画像は`spot-photos` Storageバケットへ、本文は`spots`テーブルへ保存される。

既に`spots`テーブルを作成済みの場合は、403対策と`likes`/`wants`の権限設定のため[`supabase-spots-policies.sql`](./supabase-spots-policies.sql)を実行する。

投稿の読み込みはページ表示時に自動で行われる。
