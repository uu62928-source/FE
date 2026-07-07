# 5日目 設計メモ

テーマ：読書メモアプリ

関連資料：[ドキュメント案内](./README.md) / [要件整理](./requirements.md) / [学習ガイド](./study-guide.md) / [学習ノート](./learning-notes.md) / [振り返り](./retrospective.md)

## 設計方針

読書メモアプリを、UI、状態管理、domain logic、validation、storage境界、testに分けて設計する。

Day5では実装量よりも、Codexへ工程ごとに依頼できる設計単位を作ることを優先する。UIから直接 `localStorage` や検索・タグ正規化ロジックを呼び散らかさず、後からレビューしやすい境界に分ける。

## 画面設計

### 全体構成

1画面構成にする。

- ヘッダー
- 検索・絞り込みエリア
- 読書メモ一覧
- 追加・編集フォーム
- 保存・削除エラー表示

ルーティングや詳細ページは作らない。詳細表示が必要な情報は一覧カードと編集フォームで扱う。

### 見た目・体験の方針

読書メモアプリは、登録した内容を後から眺めたり探したりする時間が長い。単にフォームと一覧を並べるだけではなく、読書記録を見返したくなるリッチな見た目にする。

方針：

- 書籍管理らしい落ち着いた雰囲気にする
- 一覧カードはタイトル、著者、状態、評価、タグ、メモの要約が読みやすい情報設計にする
- 読書状態はテキストだけでなく、色やバッジで区別できるようにする
- 評価は数字だけでなく、視覚的に分かる表示にする
- タグは小さなチップとして表示する
- 空状態はただのテキストではなく、次の操作が自然に分かる見た目にする
- 検索・絞り込みエリアは操作しやすく、現在条件が分かりやすい配置にする
- フォームは入力項目を詰め込みすぎず、保存・キャンセル操作を見失わない配置にする
- mobileでもカード、フォーム、フィルタが破綻しないようにする

ただし、見た目をリッチにするために、domain logicや状態管理をUI都合へ寄せすぎない。表示用の変換が増える場合はViewModelまたは表示用ヘルパーへ分ける。

### 検索・絞り込みエリア

役割：

- キーワード検索
- 読書状態フィルタ
- タグフィルタ
- 絞り込み結果件数の表示

入力：

- keyword
- status
- tag

表示：

- 現在の検索条件
- 一致件数
- 条件に一致しない場合の空状態

### 読書メモ一覧

役割：

- 更新日時の新しい順で読書メモを表示する
- 各メモの概要をカードとして表示する
- 編集・削除操作を提供する

カードに表示するもの：

- タイトル
- 著者
- 読書状態ラベル
- 評価
- タグ
- メモ本文の先頭部分
- 更新日時
- 編集ボタン
- 削除ボタン

空状態：

- 登録が0件の場合は、最初の読書メモ作成を促す
- 検索・絞り込み結果が0件の場合は、条件変更を促す

### 追加・編集フォーム

役割：

- 読書メモの新規作成
- 既存メモの編集
- field errorの表示
- 保存失敗時の復旧

フォーム項目：

- タイトル
- 著者
- 読書状態
- 評価
- タグ
- メモ本文

操作：

- 保存
- キャンセル

編集開始時は、対象メモを `ReadingMemoFormValues` へ変換してフォームに入れる。キャンセル時は編集対象と入力内容を破棄する。

### 削除確認

初回は `window.confirm` を使う。

専用ダイアログは今回の非対象とし、アクセシビリティやUIテスト上の改善候補として記録する。

## 状態設計

### Client State

アプリの主状態：

- `readingMemos`
- `editingMemoId`
- `formValues`
- `filters`
- `saveState`
- `deleteState`
- `loadState`

`readingMemos` はDomain型の配列として保持する。表示順や絞り込み結果は保持せず、derived stateとして計算する。

### Form State

入力途中の値を `ReadingMemoFormValues` として保持する。

Domain型と違い、未入力や入力途中の値を許容する。

- `title`: string
- `author`: string
- `status`: ReadingStatus
- `rating`: '' | '1' | '2' | '3' | '4' | '5'
- `tagsText`: string
- `note`: string

`rating` はHTMLフォームとの相性を優先し、Form上では文字列として扱う。Domainへ変換するときに `Rating | undefined` へ変換する。

### Filter State

```ts
type ReadingMemoFilters = {
  keyword: string
  status: 'all' | ReadingStatus
  tag: 'all' | string
}
```

検索・絞り込み条件はURLには同期しない。Day5ではURL stateの設計判断として「今回は見送る」と記録する。

### Async State

storage境界はPromiseを返すため、読み込み、保存、削除を非同期状態として扱う。

```ts
type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
```

保存や削除では、失敗時にユーザーが復旧できるよう、エラーメッセージを保持する。

```ts
type AsyncState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success' }
  | { status: 'error'; message: string }
```

### Derived State

保存しない派生値：

- 検索・絞り込み後の読書メモ一覧
- 更新日時の新しい順に並べた一覧
- 利用可能なタグ一覧
- 読書状態ごとの件数
- 空状態の種類

派生値はdomain logicまたはselector関数で計算する。

## 型設計

### Domain Types

```ts
type ReadingMemoId = string

type ReadingStatus =
  | 'wantToRead'
  | 'reading'
  | 'finished'
  | 'paused'

type Rating = 1 | 2 | 3 | 4 | 5

type Tag = string

type ReadingMemo = {
  id: ReadingMemoId
  title: string
  author?: string
  status: ReadingStatus
  rating?: Rating
  tags: Tag[]
  note: string
  createdAt: string
  updatedAt: string
}
```

Domain型は検証済みの値だけを持つ。空のタイトル、範囲外の評価、未正規化タグは入れない。

### Form Types

```ts
type ReadingMemoFormValues = {
  title: string
  author: string
  status: ReadingStatus
  rating: '' | '1' | '2' | '3' | '4' | '5'
  tagsText: string
  note: string
}
```

Form型は入力途中の状態を表すため、Domain型より緩い。

### Input Types

```ts
type CreateReadingMemoInput = {
  title: string
  author?: string
  status: ReadingStatus
  rating?: Rating
  tags: Tag[]
  note: string
}

type UpdateReadingMemoInput = CreateReadingMemoInput
```

作成・更新時には、schemaまたはvalidation関数を通過した値だけを渡す。

### ViewModel

最初から大きなViewModel層は作らない。

ただし、表示変換が散らばる場合は次をまとめる。

- 読書状態ラベル
- 評価表示
- タグ表示
- 更新日時表示
- メモ本文の要約

## Validation設計

### Field Validation

- title: 必須、1〜100文字
- author: 100文字以内
- status: union型の範囲内
- rating: 未評価、または1〜5
- tags: 最大10個、各20文字以内、重複なし
- note: 2000文字以内

### Error Types

```ts
type ReadingMemoFormErrors = Partial<{
  title: string
  author: string
  status: string
  rating: string
  tagsText: string
  note: string
}>
```

field errorとstorage errorは分ける。入力ミスはfieldに表示し、保存失敗はフォーム全体のエラーとして表示する。

## Domain Logic設計

純粋関数として切り出す候補：

- `normalizeTags`
- `parseReadingMemoForm`
- `createReadingMemo`
- `updateReadingMemo`
- `deleteReadingMemo`
- `filterReadingMemos`
- `sortReadingMemosByUpdatedAt`
- `getAvailableTags`
- `getReadingStatusCounts`

UIコンポーネント内で検索、タグ正規化、作成日時更新を直接行わない。

## API / Storage境界設計

外部APIは使わない。保存先は `localStorage` とする。

UIやhookから直接 `localStorage` を触らず、storage境界を挟む。

```ts
type ReadingMemoStorage = {
  load: () => Promise<ReadingMemo[]>
  saveAll: (memos: ReadingMemo[]) => Promise<void>
}
```

初回実装では、全件保存方式にする。メモごとのAPI風CRUDに寄せすぎると過剰になるため、`load` と `saveAll` の薄い境界に留める。

失敗条件：

- JSON parse error
- `localStorage` 書き込み失敗
- 想定外のデータ形式

storageから読み込んだ値は信用せず、必要ならschemaまたは復元用validationを通す。

## Hook設計

候補：

```ts
type UseReadingMemosResult = {
  memos: ReadingMemo[]
  visibleMemos: ReadingMemo[]
  availableTags: Tag[]
  filters: ReadingMemoFilters
  formValues: ReadingMemoFormValues
  formErrors: ReadingMemoFormErrors
  editingMemoId?: ReadingMemoId
  loadState: AsyncState
  saveState: AsyncState
  deleteState: AsyncState
  updateFormValue: (name: keyof ReadingMemoFormValues, value: string) => void
  updateFilters: (filters: Partial<ReadingMemoFilters>) => void
  startCreate: () => void
  startEdit: (id: ReadingMemoId) => void
  cancelEdit: () => void
  submitForm: () => Promise<void>
  deleteMemo: (id: ReadingMemoId) => Promise<void>
}
```

hookは状態遷移と副作用をまとめる。domain logicそのものはhook内に閉じ込めず、純粋関数を呼び出す。

## テスト戦略

### Domain Logic Tests

- タグをtrimできる
- 空タグを除外できる
- 大文字小文字を区別せず重複タグをまとめられる
- 読書メモを更新日時の新しい順に並べられる
- キーワードでタイトル、著者、メモ本文を検索できる
- タグで絞り込める
- 読書状態で絞り込める
- 利用可能なタグ一覧を作れる

### Validation Tests

- 空タイトルを拒否する
- 100文字以内のタイトルを受け入れる
- 長すぎるタイトルを拒否する
- 評価の未評価と1〜5を受け入れる
- 範囲外の評価を拒否する
- 20文字を超えるタグを拒否する
- 10個を超えるタグを拒否する
- 2000文字を超えるメモ本文を拒否する

### Storage Tests

- 保存したメモを読み込める
- 壊れたJSONを読み込んだときに失敗状態へできる
- 書き込み失敗時にエラーを返せる
- UIやhookが `localStorage` に直接依存しない

### Hook Tests

- 初期読み込みでメモ一覧を取得できる
- 追加後に一覧へ反映される
- 編集開始時にフォームへ値が入る
- 編集保存後に更新日時が変わる
- 削除後に一覧から消える
- 保存失敗時に入力値を保持する
- フィルタ更新で表示一覧が変わる

### UI Tests

- labelから各入力欄を取得できる
- 読書メモを追加できる
- 読書メモを編集できる
- 読書メモを削除できる
- キーワード検索で一覧が絞り込まれる
- タグフィルタで一覧が絞り込まれる
- 読書状態フィルタで一覧が絞り込まれる
- 入力エラーがfield単位で表示される
- 空状態が表示される

## 実装順

1. Domain型とForm型を定義する
2. タグ正規化とvalidationを作る
3. 作成・更新・削除・検索・絞り込みのdomain logicを作る
4. storage境界を作る
5. 状態管理hookを作る
6. 一覧とフォームUIを作る
7. domain logic、validation、hook、UIの順にテストを書く
8. Codexレビューを受け、採用する修正と見送る修正を分ける

## 設計判断

- 1画面構成にして、ルーティングは扱わない
- 保存先は `localStorage` だが、UIから直接触らない
- storage境界はPromiseを返し、非同期状態の練習対象にする
- 検索・絞り込み結果はstateに保存せず、derived stateとして計算する
- Form値とDomain型を分け、入力途中の値をDomainに入れない
- ViewModel層は最初から厚くしない
- 削除確認は `window.confirm` に留め、専用ダイアログは改善候補にする
- 画面はリッチな見た目を目指すが、装飾のために責務分離を崩さない

## 自己レビュー

### 良い点

- UI、状態、domain logic、validation、storage境界、testの分離方針が明確
- Form型とDomain型を分けており、入力途中の値をDomainへ入れない設計になっている
- 検索、タグ正規化、一覧順序を純粋関数として切り出す方針がある
- `localStorage` を直接UIから触らず、storage境界に閉じ込める方針がある
- テスト対象がdomain logic、validation、storage、hook、UIに分かれている

### 気になる点

- `UseReadingMemosResult` がやや大きく、実装時にhookが肥大化する可能性がある
- `AsyncState` が汎用的すぎるため、保存成功、削除成功、読み込み失敗などのメッセージ設計は実装時に追加判断が必要
- `ReadingMemoViewModel` を厚くしない方針はよいが、リッチな表示を作る場合は表示変換がUIに散らばるリスクがある
- storageから読み込んだ値の復元validationをどこまで厳密に行うかは、まだ決めきれていない
- `window.confirm` は実装が軽い一方で、見た目やテスト、アクセシビリティの観点では弱い

### 追記・調整した方針

- 画面表示はリッチにする
- 読書状態はバッジ、評価は視覚的表示、タグはチップで表現する
- 空状態や検索結果0件も、次の操作が分かるUIとして設計する
- 表示変換が増えた場合は、ViewModelまたは表示用ヘルパーに分ける

### 実装時に注意すること

- 見た目を作り込む前に、型、validation、domain logic、storage境界を先に固める
- UIコンポーネントに検索、タグ正規化、日時更新のロジックを混ぜない
- リッチなカードUIにしても、ボタン名、label、エラーメッセージ、keyboard操作を犠牲にしない
- まずは1画面で完成させ、詳細ページや専用削除ダイアログは改善候補として扱う
