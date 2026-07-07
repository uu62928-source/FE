# 5日目 実装計画

テーマ：優先順位に沿って最小機能から実装する

関連資料：[ドキュメント案内](./README.md) / [要件整理](./requirements.md) / [設計メモ](./design.md) / [学習ガイド](./study-guide.md) / [学習ノート](./learning-notes.md) / [振り返り](./retrospective.md)

## 目的

読書メモアプリを一度に全部作らず、依存関係が小さい順に実装する。

UIへ進む前に、型、validation、domain logic、storage境界を固める。これにより、Codexへ依頼する単位を小さくし、生成コードをレビューしやすくする。

## 実装優先順位

## P0: 土台

### 1. Domain型を定義する

対象：

- `ReadingMemo`
- `ReadingMemoId`
- `ReadingStatus`
- `Rating`
- `Tag`

完了条件：

- 読書メモの検証済みデータを表す型がある
- 読書状態と評価がunion型で表現されている
- 入力途中の値がDomain型に入っていない

### 2. Form型を定義する

対象：

- `ReadingMemoFormValues`
- `ReadingMemoFormErrors`

完了条件：

- 入力途中の値を表す型がある
- `rating` や `tagsText` など、Form固有の値がDomain型から分離されている
- field errorをfield単位で持てる

### 3. 定数を定義する

対象：

- 読書状態一覧
- 読書状態ラベル
- 評価候補
- 初期フォーム値

完了条件：

- UIとvalidationで使う候補値が散らばっていない
- 表示ラベルと内部値が分かれている

## P1: 入力をDomainへ変換する

### 4. タグ正規化を作る

対象：

- `normalizeTags`

完了条件：

- カンマ区切り文字列をタグ配列に変換できる
- 前後空白を削除できる
- 空タグを除外できる
- 大文字小文字を区別せず重複タグをまとめられる

### 5. validationを作る

対象：

- `validateReadingMemoForm`

完了条件：

- title、author、status、rating、tags、noteを検証できる
- fieldごとのエラーメッセージを返せる
- 不正値をDomainへ渡さない

### 6. Form値からCreate/Update inputへ変換する

対象：

- `parseReadingMemoForm`
- `CreateReadingMemoInput`
- `UpdateReadingMemoInput`

完了条件：

- 成功時は検証済みinputを返せる
- 失敗時はfield errorを返せる
- `rating: ''` を `rating?: Rating` に変換できる
- `tagsText` を正規化済みタグ配列に変換できる

## P2: Domain操作

### 7. 読書メモ作成

対象：

- `createReadingMemo`

完了条件：

- idを付与できる
- `createdAt` と `updatedAt` を付与できる
- 検証済みinputからDomain型を作れる

### 8. 読書メモ更新

対象：

- `updateReadingMemo`

完了条件：

- 対象idのメモを更新できる
- `id` と `createdAt` を維持できる
- `updatedAt` を更新できる

### 9. 読書メモ削除

対象：

- `deleteReadingMemo`

完了条件：

- 指定idのメモを除外できる
- 対象外のメモを変更しない

### 10. 一覧並び替え

対象：

- `sortReadingMemosByUpdatedAt`

完了条件：

- 更新日時の新しい順に並べられる
- 元配列を破壊しない

## P3: 検索・絞り込み

### 11. キーワード検索

対象：

- `filterReadingMemos`

完了条件：

- title、author、noteを検索対象にできる
- 空キーワードの場合は全件を返す
- 大文字小文字の違いで検索漏れしない

### 12. タグ絞り込み

対象：

- `filterReadingMemos`

完了条件：

- `all` の場合はタグで絞り込まない
- 指定タグを持つメモだけを返せる
- 正規化済みタグで一致判定できる

### 13. 読書状態絞り込み

対象：

- `filterReadingMemos`

完了条件：

- `all` の場合は読書状態で絞り込まない
- 指定状態のメモだけを返せる

### 14. 利用可能タグ一覧を作る

対象：

- `getAvailableTags`

完了条件：

- 登録済みメモから重複なしのタグ一覧を作れる
- 表示順を安定させられる

### 15. 読書状態ごとの件数を作る

対象：

- `getReadingStatusCounts`

完了条件：

- 読書状態ごとの件数を計算できる
- 初回UIで不要なら後回しにできる

## P4: Storage境界

### 16. storage keyを定義する

対象：

- `READING_MEMOS_STORAGE_KEY`

完了条件：

- storage keyが文字列ベタ書きで散らばらない

### 17. `loadReadingMemos` を作る

完了条件：

- `localStorage` から読み込める
- データがない場合は空配列を返せる
- JSON parse errorを扱える
- 想定外のデータ形式を失敗として扱える

### 18. `saveReadingMemos` を作る

完了条件：

- 読書メモ一覧を全件保存できる
- 書き込み失敗を呼び出し側へ返せる

### 19. storage errorを扱う

完了条件：

- parse失敗、書き込み失敗をUIへ返せる形にできる
- UIやhookが `localStorage` に直接依存しない

## P5: Hook / 状態管理

### 20. 初期読み込み

完了条件：

- `loadState` を管理できる
- 読み込んだメモを `readingMemos` に保持できる
- 読み込み失敗を表示用stateへ反映できる

### 21. form state管理

完了条件：

- 入力変更を扱える
- 新規作成開始を扱える
- 編集開始時に対象メモをフォームへ入れられる
- キャンセルで編集状態を破棄できる

### 22. submit処理

完了条件：

- validationできる
- 新規作成と編集を切り替えられる
- 保存できる
- 保存失敗時に入力値を保持できる

### 23. delete処理

完了条件：

- 指定idを削除できる
- 削除後に保存できる
- 削除失敗を表示用stateへ反映できる

### 24. filters管理

完了条件：

- keyword、status、tagを更新できる
- 条件リセットを扱える

### 25. visibleMemos算出

完了条件：

- 検索、絞り込み、並び替えを組み合わせられる
- 表示用の一覧をstateとして重複保持しない

## P6: 最小UI

### 26. アプリレイアウト

完了条件：

- ヘッダー、検索エリア、一覧、フォームを配置できる
- mobileでも破綻しない

### 27. 検索・絞り込みUI

完了条件：

- keyword、status、tagを操作できる
- 現在条件と件数が分かる

### 28. 読書メモカード

完了条件：

- タイトル、著者、状態バッジ、評価、タグチップ、メモ要約、更新日を表示できる
- 編集、削除操作ができる
- リッチな見た目でも情報が読みやすい

### 29. 追加・編集フォーム

完了条件：

- labelとinputが関連付いている
- field errorを表示できる
- 保存、キャンセルができる

### 30. 空状態・エラー状態

完了条件：

- 登録0件を表示できる
- 検索結果0件を表示できる
- 保存失敗を表示できる

### 31. 編集・削除操作

完了条件：

- 編集開始、保存、キャンセルができる
- 削除できる
- 初回は `window.confirm` を使う

## P7: テスト

### 32. domain logic test

対象：

- タグ正規化
- 作成
- 更新
- 削除
- 検索
- 絞り込み
- 並び替え

### 33. validation test

対象：

- 必須
- 文字数
- 評価
- タグ数
- メモ本文の長さ

### 34. storage test

対象：

- 読み込み
- 保存
- 壊れたJSON
- 書き込み失敗

### 35. hook test

対象：

- 追加
- 編集
- 削除
- 保存失敗
- フィルタ変更

### 36. UI test

対象：

- 追加
- 編集
- 削除
- 検索
- タグ絞り込み
- 状態絞り込み
- エラー表示

## おすすめの実装順

実際に進める順番は次のとおり。

1. 型・定数
2. タグ正規化
3. validation / parse
4. create / update / delete
5. search / filter / sort
6. storage境界
7. hook
8. UI
9. test
10. Codexレビュー

## 実装チャンク1

最初にCodexへ依頼する範囲は、UIを含めない。

```text
読書メモアプリの最初の実装として、まだUIは作らず、
Domain型、Form型、定数、タグ正規化、validation、Form値からCreate/Update inputへの変換だけを実装してください。

対象：
- ReadingMemo
- ReadingMemoId
- ReadingStatus
- Rating
- Tag
- ReadingMemoFormValues
- ReadingMemoFormErrors
- readingStatusLabels
- ratingOptions
- initialReadingMemoFormValues
- normalizeTags
- validateReadingMemoForm
- parseReadingMemoForm

まだReactコンポーネント、hook、localStorageは実装しないでください。
最後に次のチャンクを提案して
```

## 実装チャンク2

```text
次はまだUI、hook、localStorageには進まず、
Domain操作だけを実装してください。

対象：
- createReadingMemo
- updateReadingMemo
- deleteReadingMemo
- sortReadingMemosByUpdatedAt

方針：
- createReadingMemoはCreateReadingMemoInputからReadingMemoを作る
- updateReadingMemoはidとcreatedAtを維持し、updatedAtを更新する
- deleteReadingMemoは指定idを除外する
- sortReadingMemosByUpdatedAtはupdatedAtの新しい順に並べる
- テストしやすいようにid生成と現在時刻は外から渡せるようにする
- Reactコンポーネント、hook、localStorageはまだ実装しないでください。
最後に次のチャンクを提案して
```

## 実装チャンク3

```text
次はまだUI、hook、localStorageには進まず、
検索・絞り込み・派生データだけを実装してください。

対象：
- ReadingMemoFilters
- filterReadingMemos
- getAvailableTags
- getReadingStatusCounts

方針：
- keywordはtitle、author、noteを対象にする
- keyword検索は大文字小文字を区別しない
- statusは'all'またはReadingStatusで絞り込む
- tagは'all'またはTagで絞り込む
- getAvailableTagsは重複なしのタグ一覧を返す
- getReadingStatusCountsは読書状態ごとの件数を返す
- Reactコンポーネント、hook、localStorageはまだ実装しないでください。
最後に次のチャンクを提案して
```

## 実装チャンク4

```text
次はまだUI、hookには進まず、
localStorageのstorage境界だけを実装してください。

対象：
- READING_MEMOS_STORAGE_KEY
- ReadingMemoStorage
- loadReadingMemos
- saveReadingMemos
- parseStoredReadingMemos

方針：
- UIやhookから直接localStorageを触らない
- load/saveはPromiseを返す
- データがない場合は空配列を返す
- JSON parse errorを扱う
- 想定外のデータ形式を拒否する
- storageから読んだ値はReadingMemoとして最低限validationする
- Reactコンポーネント、hookはまだ実装しないでください。
最後に次のチャンクを提案して
```

## 実装チャンク5

```text
次はまだUIには進まず、
状態管理hookだけを実装してください。

対象：
- AsyncState
- UseReadingMemosResult
- useReadingMemos

方針：
- storage境界はReadingMemoStorageを注入できるようにする
- 初期読み込みでloadStateを管理する
- formValuesとformErrorsを管理する
- startCreate / startEdit / cancelEditを実装する
- submitFormでparseReadingMemoForm、create/update、saveAllをつなぐ
- deleteMemoでdeleteReadingMemo、saveAllをつなぐ
- filtersを管理し、visibleMemosをfilter + sortで算出する
- 保存失敗時は入力値を保持する
- Reactコンポーネントはまだ実装しないでください。
最後に次のチャンクを提案して
```

## 実装チャンク6

```text
最後に次のチャンクを提案して
次はUI実装へ進む前に、最小のReact + TypeScript開発環境を用意してください。

対象：
- package.json
- tsconfig.json
- Vite設定
- Reactエントリポイント
- 最小App
- npm scripts

方針：
- まだ本格UIは作らない
- useReadingMemosを画面に接続する前段階として、ビルド・型チェック・テストを実行できる土台を作る
- TypeScript strictを有効にする
- exactOptionalPropertyTypes と noUncheckedIndexedAccess を有効にする
- 既存のreading-memosソースが型チェックできる状態にする
最後に次のチャンクを提案して
```

## 実装チャンク7

```text
次は本格UIに入る前に、domain / form / selectors / storage / hook の最小テストを追加してください。

対象：
- normalizeTags
- validateReadingMemoForm
- parseReadingMemoForm
- createReadingMemo
- updateReadingMemo
- deleteReadingMemo
- sortReadingMemosByUpdatedAt
- filterReadingMemos
- getAvailableTags
- getReadingStatusCounts
- parseStoredReadingMemos

方針：
- まずReact Testing Libraryは入れず、純粋関数中心にVitestでテストする
- id生成と時刻は固定値でテストする
- localStorage本体には触れず、storage parseとmock storageをテストする
- UIコンポーネントはまだ実装しない
最後に次のチャンクを提案して
```

## 実装チャンク8

```text
次は本格UIの前に、最小AppからuseReadingMemosを接続してください。

対象：
- App.tsx
- 必要なら最小CSS

方針：
- まだリッチな見た目にはしない
- 追加フォーム、一覧、検索、タグ/状態フィルタを最低限表示する
- useReadingMemosの戻り値を画面から操作できるようにする
- アクセシビリティのためlabelとinputを関連付ける
- 保存・読み込み・削除エラーを表示する
- ここではコンポーネント分割を増やしすぎない
- 動作確認後、次チャンクでリッチなUIへ整える
最後に次のチャンクを提案して
```

## 実装チャンク9

```text
次は最小UIを自己レビューし、リッチUIへ整える前に問題を潰してください。

観点：
- useReadingMemosとの接続に不自然な状態遷移がないか
- label / aria-invalid / aria-describedby が不足していないか
- 保存成功・失敗・削除失敗の表示が妥当か
- 編集中と新規作成中の見分けがつくか
- 削除確認が今回の規模で十分か
- コンポーネント分割すべき箇所と、まだ分けなくてよい箇所を判断する

まだリッチな見た目への作り込みはしないでください。
最後に次のチャンクを提案して
```

## 実装チャンク10

```text
次は最小UIをリッチな見た目へ整えてください。

対象：
- App.tsx
- App.css
- 必要なら小さな表示用ヘルパー

方針：
- 読書メモアプリらしい落ち着いた見た目にする
- 状態バッジ、評価表示、タグチップを見やすくする
- 空状態を次の操作が分かる表示にする
- 検索・フィルタ・フォーム・一覧の情報密度を整理する
- mobileでも破綻しないようにする
- domain logicやhookには原則触らない
- 必要なら表示用ヘルパーだけ追加する
最後に次のチャンクを提案して
```

## 実装チャンク11

```text
次はリッチUIを自己レビューし、必要な微調整だけ行ってください。

観点：
- mobile幅でフォーム、フィルタ、カードが破綻しないか
- label / aria-invalid / aria-describedby が維持されているか
- 状態バッジ、評価表示、タグチップの情報が読み取りやすいか
- 空状態、保存エラー、削除エラーの表示が自然か
- App.tsx が大きくなりすぎていれば、MemoForm / MemoCard / FilterBar 程度の分割を検討する
- domain logic / hook の仕様変更はしない

レビュー指摘：
- 「新規メモ」ボタンの役割がわかりづらい
- フィルターが横長なせいで、一覧にだけかかっていることがわかりづらい
- 削除確認ダイアログの見た目を全体の雰囲気に合わせる

最後に次のチャンクを提案して
```

## 実装チャンク12

```text
次はApp.tsxの責務を見直し、必要な範囲だけコンポーネント分割してください。

対象：
- MemoForm
- MemoFilters
- MemoCard
- ConfirmDialog
- 必要なら小さな表示用ヘルパー

方針：
- domain logic / hook の仕様は変えない
- App.tsxは画面全体の接続役に寄せる
- propsの型を明示する
- 見た目と挙動は今のまま維持する
- 分割しすぎず、読みやすくなる箇所だけ切り出す

最後に次のチャンクを提案して
```

## 実装チャンク13

```text
次はReact Testing Libraryを導入して、主要UIフローの最小テストを追加してください。

対象：
- メモ追加
- バリデーションエラー表示
- 検索・状態・タグフィルター
- 編集開始と保存
- 削除確認ダイアログの表示とキャンセル

方針：
- domain / hook の既存テストは維持する
- UIテストは主要フローに絞る
- localStorageはmock storageまたはテスト用storageを使う
- 見た目の作り込みはしない

最後に次のチャンクを提案して
```

## 実装前の確認

- [ ] 型とForm値の境界を説明できる
- [ ] 最初の実装チャンクがUIを含んでいない
- [ ] タグ正規化とvalidationの責務を分けられている
- [ ] CRUD、検索、storage、hook、UIを別チャンクに分けられている
- [ ] リッチな見た目はUIチャンクまで待つ
- [ ] 各チャンクの完了条件がある
