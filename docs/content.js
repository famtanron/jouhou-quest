window.QUEST_CONTENT = {
  updated: '2026-11-23',
  scheme: '2026現行',
  sources: {
    cbt: 'https://www.ipa.go.jp/shiken/2026/ap_koudo_sc_kikan.html',
    syllabus: 'https://www.ipa.go.jp/shiken/syllabus/gaiyou.html',
    ap: 'https://www.ipa.go.jp/shiken/kubun/ap.html',
    nw: 'https://www.ipa.go.jp/shiken/kubun/nw.html',
    sc: 'https://www.ipa.go.jp/shiken/kubun/sc.html',
    reform: 'https://www.ipa.go.jp/shiken/minaoshi/index.html'
  },
  worlds: [
    { id: 'ap-data', track: 'AP', title: 'データの迷宮', kicker: 'STAGE 01', icon: '01', description: '数・データベース・検索の仕組みを見抜く', color: '#3bd6c6' },
    { id: 'ap-system', track: 'AP', title: 'システム要塞', kicker: 'STAGE 02', icon: '02', description: '可用性と信頼性を設計する', color: '#61a9ff' },
    { id: 'ap-dev', track: 'AP', title: '開発ラボ', kicker: 'STAGE 03', icon: '03', description: 'テスト・工程・運用を攻略する', color: '#aa8bff' },
    { id: 'ap-business', track: 'AP', title: '戦略都市', kicker: 'STAGE 04', icon: '04', description: '技術を事業の成果につなげる', color: '#f2b55d' },
    { id: 'nw-ip', track: 'NW', title: 'IPの海', kicker: 'STAGE 05', icon: '05', description: 'アドレスとセグメントの境界を読む', color: '#55c8ff' },
    { id: 'nw-protocol', track: 'NW', title: '通信航路', kicker: 'STAGE 06', icon: '06', description: 'パケットが届くまでを追跡する', color: '#48dfb8' },
    { id: 'nw-route', track: 'NW', title: '経路の森', kicker: 'STAGE 07', icon: '07', description: '経路選択とループ防止を理解する', color: '#8eafff' },
    { id: 'nw-design', track: 'NW', title: '設計司令室', kicker: 'STAGE 08', icon: '08', description: '性能・変換・障害調査に挑む', color: '#b493ff' },
    { id: 'sc-crypto', track: 'SC', title: '暗号の城門', kicker: 'STAGE 09', icon: '09', description: '認証と暗号の役割を使い分ける', color: '#f3a778' },
    { id: 'sc-web', track: 'SC', title: 'Web防衛線', kicker: 'STAGE 10', icon: '10', description: '入力と出力に潜む攻撃を止める', color: '#ff7f9c' },
    { id: 'sc-incident', track: 'SC', title: 'インシデント現場', kicker: 'STAGE 11', icon: '11', description: 'ログから事実を集めて封じ込める', color: '#ffab70' },
    { id: 'sc-risk', track: 'SC', title: 'リスク評議会', kicker: 'STAGE 12', icon: '12', description: '影響を見積もり守りを整える', color: '#d59aff' }
  ],
  questions: [
    {
      id: 'ap-data-01', world: 'ap-data', track: 'AP', type: 'A', difficulty: 1, topic: '2進数',
      prompt: '2進数の 1010 は、10進数でいくつ？',
      choices: ['8', '9', '10', '12'], answer: 2,
      explanation: '左から 8、4、2、1 の位。1 が立つ 8 と 2 を足して 10。',
      visual: 'flow', hint: '各桁の重みは右から 1、2、4、8。', application: 'IPアドレスのビット計算の土台になる。'
    },
    {
      id: 'ap-data-02', world: 'ap-data', track: 'AP', type: 'A', difficulty: 1, topic: 'SQL集計',
      prompt: "orders 表に対する SELECT COUNT(*) FROM orders WHERE status = 'PAID' は何を返す？",
      choices: ['全注文の行数', '支払済みの行数', '状態の種類数', '支払金額の合計'], answer: 1,
      explanation: "WHERE で status が PAID の行だけに絞り、COUNT(*) でその行数を数える。",
      visual: 'sql', hint: 'WHERE が対象を絞り、COUNT が数える。', application: '売上集計の前に対象レコードを確かめられる。'
    },
    {
      id: 'ap-data-03', world: 'ap-data', track: 'AP', type: 'A', difficulty: 2, topic: '主キー',
      prompt: '会員表の会員IDを主キーにしたとき、保証される性質は？',
      choices: ['同じIDの重複を防ぐ', '全検索が最速になる', '表が自動でバックアップされる', '通信が暗号化される'], answer: 0,
      explanation: '主キーは行を一意に識別し、値の重複とNULLを許さない。検索速度やバックアップは別の設計事項。',
      visual: 'sql', hint: '「一人を一つのIDで識別する」ための制約。', application: '会員や注文の取り違えを防ぐ。'
    },
    {
      id: 'ap-system-01', world: 'ap-system', track: 'AP', type: 'A', difficulty: 2, topic: '直列システムの稼働率',
      prompt: '稼働率99%と98%の独立した2機器を直列に使う。全体の稼働率は？',
      choices: ['99.02%', '98.00%', '97.02%', '1.98%'], answer: 2,
      explanation: '直列では両方の稼働が必要なので 0.99 × 0.98 = 0.9702、つまり97.02%。',
      visual: 'availability', hint: '両方が動く確率を掛ける。', application: '構成要素を増やしたときの可用性を見積もる。'
    },
    {
      id: 'ap-system-02', world: 'ap-system', track: 'AP', type: 'A', difficulty: 2, topic: 'RAID 1',
      prompt: '2台のディスクをRAID 1でミラーリングする主な目的は？',
      choices: ['1台故障してもデータを読めるようにする', '誤削除したファイルを必ず戻す', 'ランサムウェアを防ぐ', '利用可能な容量を2倍にする'], answer: 0,
      explanation: '同じデータを2台に書くため、片方の故障に耐えられる。誤削除も複製されるのでバックアップの代わりにはならない。',
      visual: 'layers', hint: '同じ内容を二つのディスクへ書く。', application: 'ディスク故障による停止を減らす。'
    },
    {
      id: 'ap-system-03', world: 'ap-system', track: 'AP', type: 'A', difficulty: 2, topic: 'トランザクション',
      prompt: '銀行振込で「引落し」と「入金」を一体として扱う性質は？',
      choices: ['原子性', '圧縮性', '匿名性', '冗長性'], answer: 0,
      explanation: '原子性は処理を全部実行するか、全部取り消すかを保証する。片方だけ成功する状態を防ぐ。',
      visual: 'flow', hint: '途中で失敗したとき、全体を戻せること。', application: '金額や在庫の不整合を防ぐ。'
    },
    {
      id: 'ap-dev-01', world: 'ap-dev', track: 'AP', type: 'A', difficulty: 1, topic: '単体テスト',
      prompt: '割引額を計算する一つの関数を、他の部品から切り離して確かめるのは？',
      choices: ['単体テスト', '結合テスト', '運用テスト', '受入テスト'], answer: 0,
      explanation: '単体テストは関数やモジュールなど小さな単位を検証する。部品間の連携を試すのは結合テスト。',
      visual: 'layers', hint: '対象は「一つの関数」。', application: '不具合の原因を早く絞り込める。'
    },
    {
      id: 'ap-dev-02', world: 'ap-dev', track: 'AP', type: 'A', difficulty: 2, topic: 'クリティカルパス',
      prompt: '工程表で遅延がそのままプロジェクト完了の遅延につながる作業列は？',
      choices: ['最も費用が高い作業列', '最も作業数が多い作業列', '余裕時間が0の作業列', '最初に始まる作業列'], answer: 2,
      explanation: 'クリティカルパス上の作業には完了を遅らせずに使える余裕時間がない。作業数や費用では決まらない。',
      visual: 'flow', hint: '「何日遅らせても平気か」を考える。', application: '重点的に監視すべき工程を選べる。'
    },
    {
      id: 'ap-dev-03', world: 'ap-dev', track: 'AP', type: 'A', difficulty: 2, topic: '待ち行列',
      prompt: '毎秒20件の要求が来て、毎秒15件しか処理できない。待ち行列はどうなる？',
      choices: ['毎秒5件ずつ増える', '毎秒5件ずつ減る', '常に0件になる', '毎秒35件ずつ増える'], answer: 0,
      explanation: '到着20件から処理15件を引くと、未処理が毎秒5件残る。続けば待ち時間も増える。',
      visual: 'queue', hint: '入ってくる数と出ていく数の差。', application: 'ピーク時に必要な処理能力を見積もる。'
    },
    {
      id: 'ap-business-01', world: 'ap-business', track: 'AP', type: 'A', difficulty: 2, topic: '投資回収',
      prompt: '初期投資100万円、毎年の効果30万円、毎年の運用費10万円。単純な回収期間は？',
      choices: ['2年', '3年', '5年', '10年'], answer: 2,
      explanation: '毎年の純効果は30−10=20万円。100÷20=5年で初期投資を回収する。',
      visual: 'flow', hint: 'まず毎年の純効果を求める。', application: 'システム導入案を金額で比較する。'
    },
    {
      id: 'ap-business-02', world: 'ap-business', track: 'AP', type: 'A', difficulty: 2, topic: 'SWOT分析',
      prompt: 'SWOT分析で「自社に熟練した運用者が多い」はどれ？',
      choices: ['強み', '弱み', '機会', '脅威'], answer: 0,
      explanation: '自社の内部にある有利な要因なので「強み」。機会と脅威は外部環境の要因。',
      visual: 'risk', hint: '内部か外部か、有利か不利かを分ける。', application: '新規事業で生かせる資源を見つける。'
    },
    {
      id: 'ap-business-03', world: 'ap-business', track: 'AP', type: 'A', difficulty: 2, topic: 'RTO',
      prompt: '災害対策でRTOを4時間と定めた。意味は？',
      choices: ['直近4時間分のデータ損失を許容する', '停止から4時間以内の復旧を目標にする', '4時間ごとにバックアップする', '障害発生を4時間前に予測する'], answer: 1,
      explanation: 'RTOは目標復旧時間。失ってよいデータの時点はRPOで表す。',
      visual: 'flow', hint: 'TはTime。復旧までの「時間」。', application: '業務ごとの復旧優先順位を決める。'
    },
    {
      id: 'nw-ip-01', world: 'nw-ip', track: 'NW', type: 'A', difficulty: 2, topic: 'サブネット',
      prompt: '192.0.2.64/27 のブロードキャストアドレスは？',
      choices: ['192.0.2.63', '192.0.2.94', '192.0.2.95', '192.0.2.96'], answer: 2,
      explanation: '/27は32個単位。192.0.2.64〜95 が同一ネットワークで、最後の .95 がブロードキャスト。',
      visual: 'subnet', hint: '32個のアドレスが .64 から始まる。', application: 'アドレス設計とACLの範囲指定に使う。'
    },
    {
      id: 'nw-ip-02', world: 'nw-ip', track: 'NW', type: 'A', difficulty: 1, topic: 'IPv4ホスト数',
      prompt: '一般的なIPv4の /24 サブネットで、ホストに割り当てられるアドレス数は？',
      choices: ['24', '128', '254', '256'], answer: 2,
      explanation: 'ホスト部8ビットで全256個。ネットワークアドレスとブロードキャストアドレスを除き254個。',
      visual: 'subnet', hint: '2の8乗から予約された2個を引く。', application: '必要な端末数からサブネットを選べる。'
    },
    {
      id: 'nw-ip-03', world: 'nw-ip', track: 'NW', type: 'A', difficulty: 2, topic: 'VLAN',
      prompt: '同じスイッチの端末を異なるVLANに分ける主な効果は？',
      choices: ['L2ブロードキャストの範囲を分ける', '全端末のIPアドレスを同じにする', '物理配線を必ず二重化する', '通信を自動で暗号化する'], answer: 0,
      explanation: 'VLANは論理的にL2ネットワークを分割する。異なるVLAN間の通信には通常ルーティングが必要。',
      visual: 'layers', hint: '同じスイッチでも論理的に部屋を分ける。', application: '部門や用途ごとに通信範囲を整理する。'
    },
    {
      id: 'nw-protocol-01', world: 'nw-protocol', track: 'NW', type: 'A', difficulty: 2, topic: 'TCP接続',
      prompt: 'TCP接続開始時の3ウェイハンドシェイクの順序は？',
      choices: ['SYN→SYN/ACK→ACK', 'ACK→SYN→SYN/ACK', 'SYN→ACK→FIN', 'FIN→ACK→SYN'], answer: 0,
      explanation: 'クライアントがSYN、サーバがSYN/ACK、クライアントがACKを返して接続を確立する。',
      visual: 'packet', hint: '最初は接続を要求するSYN。', application: '接続失敗時にパケットキャプチャを読める。'
    },
    {
      id: 'nw-protocol-02', world: 'nw-protocol', track: 'NW', type: 'A', difficulty: 1, topic: 'DNS',
      prompt: 'ドメイン名に対応するIPv4アドレスを示すDNSレコードは？',
      choices: ['A', 'AAAA', 'MX', 'TXT'], answer: 0,
      explanation: 'AレコードがIPv4アドレスを示す。AAAAはIPv6、MXはメール配送先。',
      visual: 'packet', hint: 'IPv6用はAが4個並ぶ。', application: '名前解決の障害を切り分ける。'
    },
    {
      id: 'nw-protocol-03', world: 'nw-protocol', track: 'NW', type: 'A', difficulty: 2, topic: 'TLS',
      prompt: 'HTTPSでTLSを使ったとき、主に保護できる範囲は？',
      choices: ['通信経路上のデータ', '感染した端末内の全ファイル', '送信先サーバの全設定', '利用者の入力ミス'], answer: 0,
      explanation: 'TLSは通信相手との間を暗号化し改ざんを検出する。端末やサーバそのものの侵害は別途対策が必要。',
      visual: 'packet', hint: '暗号化されるのは端末と相手の間を流れる通信。', application: '盗聴や途中改ざんへの対策を説明できる。'
    },
    {
      id: 'nw-route-01', world: 'nw-route', track: 'NW', type: 'A', difficulty: 2, topic: '最長一致',
      prompt: '宛先10.1.2.3に対し、10.0.0.0/8と10.1.0.0/16の経路がある。選ばれるのは？',
      choices: ['10.0.0.0/8', '10.1.0.0/16', '両方へ複製', 'どちらも選ばれない'], answer: 1,
      explanation: '両方一致するが、より長いプレフィックス /16 が宛先を狭く特定するため優先される。',
      visual: 'flow', hint: 'より具体的なネットワークを探す。', application: '意図しない経路選択を調べる。'
    },
    {
      id: 'nw-route-02', world: 'nw-route', track: 'NW', type: 'A', difficulty: 1, topic: 'デフォルトルート',
      prompt: 'IPv4のデフォルトルートを表すプレフィックスは？',
      choices: ['0.0.0.0/0', '0.0.0.0/32', '255.255.255.0/24', '127.0.0.1/8'], answer: 0,
      explanation: '0.0.0.0/0 は全IPv4アドレスに一致し、より具体的な経路がないときの行き先になる。',
      visual: 'flow', hint: '一致させる固定ビットが0個。', application: '外部ネットワークへの出口を設定する。'
    },
    {
      id: 'nw-route-03', world: 'nw-route', track: 'NW', type: 'A', difficulty: 3, topic: 'スパニングツリー',
      prompt: 'L2スイッチを冗長な輪状に接続した。STPが防ぐ主な問題は？',
      choices: ['ブロードキャストのループ', 'IPアドレスの枯渇', 'DNSキャッシュの期限切れ', 'TLS証明書の失効'], answer: 0,
      explanation: 'STPは一部のポートを転送しない状態にして、L2のループを防ぐ。障害時には経路を切り替えられる。',
      visual: 'flow', hint: '輪をそのまま転送するとフレームが回り続ける。', application: '冗長なスイッチ構成を安全に運用する。'
    },
    {
      id: 'nw-design-01', world: 'nw-design', track: 'NW', type: 'A', difficulty: 2, topic: 'NAPT',
      prompt: '複数の社内端末が一つのグローバルIPv4アドレスを共有する仕組みは？',
      choices: ['NAPT', 'STP', 'DNSSEC', 'RAID 1'], answer: 0,
      explanation: 'NAPTはIPアドレスに加えてポート番号も変換し、複数端末の通信を区別する。',
      visual: 'packet', hint: 'アドレスだけでなくポートも変換する。', application: '社内端末のインターネット接続を設計する。'
    },
    {
      id: 'nw-design-02', world: 'nw-design', track: 'NW', type: 'A', difficulty: 2, topic: '帯域換算',
      prompt: '100 Mbit/sは、通信の付加情報を無視すると最大で約何MB/s？',
      choices: ['1.25', '12.5', '100', '800'], answer: 1,
      explanation: '8 bitで1 byteなので、100÷8=12.5 MB/s。実効速度は通信の付加情報などで下がる。',
      visual: 'packet', hint: 'bitからbyteへは8で割る。', application: '回線速度とファイル転送時間を概算する。'
    },
    {
      id: 'nw-design-03', world: 'nw-design', track: 'NW', type: 'A', difficulty: 2, topic: '経路調査',
      prompt: '宛先までの中継ルータを順に調べるときに使う仕組みは？',
      choices: ['TTLを段階的に変えるtraceroute', 'ディスクを複製するRAID', '文書に署名するPKI', '画面を圧縮するHTTP'], answer: 0,
      explanation: 'tracerouteはTTLなどを変えながらパケットを送り、各中継点からの応答で経路を推定する。',
      visual: 'packet', hint: '中継回数の上限を少しずつ増やす。', application: 'どの経路付近で到達できなくなるか調べる。'
    },
    {
      id: 'sc-crypto-01', world: 'sc-crypto', track: 'SC', type: 'A', difficulty: 2, topic: 'デジタル署名',
      prompt: '送信者の秘密鍵で署名し、公開鍵で検証する。主に確認できることは？',
      choices: ['署名者と文書の改ざん有無', '文書の機密性だけ', '通信速度の向上', '受信者のパスワード'], answer: 0,
      explanation: '公開鍵で署名を検証すると、対応する秘密鍵による署名と文書の完全性を確かめられる。署名だけでは内容を隠せない。',
      visual: 'signature', hint: '署名は「誰が」「変わっていないか」を確かめる。', application: '配布ソフトや電子文書の真正性を確かめる。'
    },
    {
      id: 'sc-crypto-02', world: 'sc-crypto', track: 'SC', type: 'A', difficulty: 2, topic: 'パスワードとソルト',
      prompt: 'パスワードのハッシュ化で利用者ごとに異なるソルトを使う目的は？',
      choices: ['同じパスワードでも保存値を異ならせる', '平文を復号できるようにする', '通信を高速化する', 'パスワード入力を不要にする'], answer: 0,
      explanation: '異なるソルトを加えてハッシュ化すると、同じパスワードでも保存値が変わり、事前計算表の使い回しを難しくする。',
      visual: 'lock', hint: '同じ材料に人ごとに違う値を加える。', application: '認証情報が漏れたときの被害を減らす。'
    },
    {
      id: 'sc-crypto-03', world: 'sc-crypto', track: 'SC', type: 'A', difficulty: 1, topic: '多要素認証',
      prompt: '多要素認証の組合せとして適切なのは？',
      choices: ['パスワード＋認証アプリの確認', 'パスワード＋秘密の質問', 'パスワード＋別のパスワード', 'PIN＋パスワード'], answer: 0,
      explanation: 'パスワードは知識要素、認証アプリを使う端末の所持は所持要素。知識要素を二つ重ねても多要素にはならない。',
      visual: 'lock', hint: '「知っている」と「持っている」を組み合わせる。', application: 'パスワード漏えい時の不正ログインを減らす。'
    },
    {
      id: 'sc-web-01', world: 'sc-web', track: 'SC', type: 'A', difficulty: 2, topic: 'SQLインジェクション',
      prompt: '利用者入力をSQLの条件値として安全に扱う代表的な方法は？',
      choices: ['プレースホルダを使って値をバインドする', '入力文字列をSQL文へ連結する', 'エラー画面だけ隠す', 'データベース名を変える'], answer: 0,
      explanation: '値をSQLの構文と分離してバインドすれば、入力が命令として解釈されにくくなる。文字列連結は危険。',
      visual: 'sql', hint: 'SQLの構文とデータを別々に渡す。', application: '検索フォームやログイン処理を守る。'
    },
    {
      id: 'sc-web-02', world: 'sc-web', track: 'SC', type: 'A', difficulty: 2, topic: 'XSS',
      prompt: '利用者の投稿文をHTMLの本文に表示する。XSS対策の基本は？',
      choices: ['HTML本文の文脈に合わせて出力時にエスケープする', '投稿文をそのままHTMLへ連結する', 'ログを削除する', 'TLSを無効にする'], answer: 0,
      explanation: '危険な記号をHTML本文で文字として扱えば、投稿がタグやスクリプトとして動くのを防げる。',
      visual: 'layers', hint: '入力ではなく、画面へ出す場面の文脈を見る。', application: '掲示板やコメント欄でのスクリプト実行を防ぐ。'
    },
    {
      id: 'sc-web-03', world: 'sc-web', track: 'SC', type: 'A', difficulty: 3, topic: 'CSRF',
      prompt: 'ログイン中の利用者を別サイトから誘導して意図しない送金操作をさせる攻撃への対策は？',
      choices: ['送金要求でCSRFトークンを検証する', '送金画面の色を変える', '通信ログの保存をやめる', 'パスワードを画面に表示する'], answer: 0,
      explanation: 'サーバが発行した予測困難なトークンを送金要求で検証すると、別サイトからの偽造要求を拒否できる。',
      visual: 'lock', hint: '本物の画面から来た要求かを確かめる。', application: '利用者の権限を悪用した状態変更を防ぐ。'
    },
    {
      id: 'sc-incident-01', world: 'sc-incident', track: 'SC', type: 'A', difficulty: 2, topic: '初動対応',
      prompt: '端末のマルウェア感染が疑われる。被害拡大を抑えつつ調査する初動は？',
      choices: ['端末をネットワークから隔離し、関連ログを保全する', 'すべてのログを削除する', '端末をそのまま放置する', '感染端末を別の部署へ移す'], answer: 0,
      explanation: '隔離で横展開を抑え、ログを残して原因と影響範囲を調べる。証拠を消すと調査が難しくなる。',
      visual: 'flow', hint: '封じ込めと証拠保全を両立する。', application: 'インシデント対応の最初の判断に使う。'
    },
    {
      id: 'sc-incident-02', world: 'sc-incident', track: 'SC', type: 'A', difficulty: 2, topic: 'ログの時刻',
      prompt: '複数サーバのログを時系列で突き合わせる前に重要な運用は？',
      choices: ['各サーバの時刻を同期する', 'ログの時刻をすべて削除する', 'ログを画像に変換する', 'サーバ名を同じにする'], answer: 0,
      explanation: '時刻がずれると事象の前後関係を誤る。NTPなどで時刻を同期しておくことが重要。',
      visual: 'flow', hint: '「どちらが先か」を判断できる状態にする。', application: '侵入から情報持出しまでの経路を再構成する。'
    },
    {
      id: 'sc-incident-03', world: 'sc-incident', track: 'SC', type: 'A', difficulty: 2, topic: 'EDR',
      prompt: '端末上の不審なプロセスや振る舞いの検知・調査に主に用いるのは？',
      choices: ['EDR', 'RAID', 'NAT', 'UPS'], answer: 0,
      explanation: 'EDRは端末の挙動を収集し、侵害の検知や調査、対応を支援する。RAIDは記憶装置の冗長化。',
      visual: 'layers', hint: 'Endpoint の検知と対応。', application: '侵害された端末の活動を追跡する。'
    },
    {
      id: 'sc-risk-01', world: 'sc-risk', track: 'SC', type: 'A', difficulty: 1, topic: 'リスク評価',
      prompt: '簡易的なリスク評価で「発生可能性」と組み合わせるのは？',
      choices: ['影響の大きさ', '画面の色', '担当者の人数だけ', '製品の発売年'], answer: 0,
      explanation: '発生可能性と影響度を組み合わせると、どのリスクから対応すべきか比較しやすい。',
      visual: 'risk', hint: '起きたときの被害を考える。', application: '限られた対策予算の優先順位を決める。'
    },
    {
      id: 'sc-risk-02', world: 'sc-risk', track: 'SC', type: 'A', difficulty: 2, topic: '最小権限',
      prompt: '閲覧だけ必要な担当者に、更新権限を与えない考え方は？',
      choices: ['最小権限の原則', '可用性の最大化', '公開鍵暗号', '負荷分散'], answer: 0,
      explanation: '業務に必要な権限だけを与えると、誤操作やアカウント悪用時の被害を抑えられる。',
      visual: 'lock', hint: '必要以上の操作を許さない。', application: '管理者権限やデータアクセス権を見直す。'
    },
    {
      id: 'sc-risk-03', world: 'sc-risk', track: 'SC', type: 'A', difficulty: 2, topic: 'RPO',
      prompt: 'RPOを1時間に設定した。災害時に目標とするデータの状態は？',
      choices: ['最大でも障害発生の1時間前までの状態に戻せる', '必ず1時間以内に業務を再開する', 'バックアップを1年間保存する', '1時間ごとに全端末を再起動する'], answer: 0,
      explanation: 'RPOは許容するデータ損失の時間幅。復旧までの目標時間はRTO。',
      visual: 'flow', hint: 'PはPoint、復旧できるデータの時点。', application: 'バックアップ頻度と複製方式を決める。'
    },
    {
      id: 'ap-b-01', world: 'ap-data', track: 'AP', type: 'B', difficulty: 2, topic: 'SQL条件',
      prompt: "通販サイトの売上レポートで、支払済み注文の件数だけを表示したい。orders(id, status) 表では支払済みを 'PAID'、取消を 'CANCELED' と保存している。SELECT COUNT(*) FROM orders WHERE の後に置く条件を書いてください。",
      modelAnswer: "status = 'PAID'", keywords: ['status', 'PAID'],
      explanation: "WHERE status = 'PAID' で対象行を絞ってから COUNT(*) で数える。全件数を数えるなら条件は不要。",
      visual: 'sql', hint: '列名、比較演算子、値の順に書く。', application: '集計対象を誤らずに指定できる。'
    },
    {
      id: 'ap-b-02', world: 'ap-dev', track: 'AP', type: 'B', difficulty: 3, topic: '工程計画',
      prompt: '新アプリ開発では、A設計(2日)の後にB画面実装(3日)とC API実装(5日)を並行する。BとCの両方が終わるまでD総合確認(1日)は始められない。最短の完了日数とクリティカルパスを書いてください。',
      modelAnswer: '8日。クリティカルパスは A→C→D。', keywords: ['8', 'A', 'C', 'D'],
      explanation: 'B側は2+3+1=6日、C側は2+5+1=8日。Dは両方を待つため、長いC側で全体が決まる。',
      visual: 'flow', hint: '並行するBとCのうち、長い側を通る。', application: '納期に影響する作業を重点管理する。'
    },
    {
      id: 'nw-b-01', world: 'nw-ip', track: 'NW', type: 'B', difficulty: 2, topic: '利用可能アドレス',
      prompt: '営業所の新しいLANに 192.0.2.64/27 が割り当てられた。ネットワークアドレスとブロードキャストアドレスは端末に割り当てない。通常の端末に使えるIPv4アドレスの範囲を書いてください。',
      modelAnswer: '192.0.2.65 ～ 192.0.2.94', keywords: ['192.0.2.65', '192.0.2.94'],
      explanation: '/27は32個単位で .64〜.95。先頭の .64 はネットワーク、末尾の .95 はブロードキャストなので除く。',
      visual: 'subnet', hint: 'ネットワークアドレスとブロードキャストアドレスを除く。', application: '端末やサーバへのアドレス割当てを設計する。'
    },
    {
      id: 'nw-b-02', world: 'nw-design', track: 'NW', type: 'B', difficulty: 3, topic: '通信障害の切分け',
      prompt: '本社端末から社内Webポータルにアクセスできない。ポータルの名前解決は成功するが、HTTPS接続だけ失敗する。FWログには「本社端末→Webサーバ TCP 443 DROP」とある。直す設定と理由を短く書いてください。',
      modelAnswer: 'FWで端末からWebサーバへのTCP 443通信を許可する。DNSは成功しており、FWがHTTPSを遮断しているため。',
      keywords: ['FW', '443', '許可'],
      explanation: '名前解決は成功しているのでDNS設定ではない。ログが示す遮断対象に限ってFW規則を直す。',
      visual: 'packet', hint: 'ログのDROPがどの通信に付いているか読む。', application: '通信を広く開放せず、必要な経路だけ復旧する。'
    },
    {
      id: 'sc-b-01', world: 'sc-web', track: 'SC', type: 'B', difficulty: 3, topic: 'SQLインジェクション対策',
      prompt: '通販サイトの商品検索フォームは、利用者が入力した文字列をSQLのWHERE句へ直接連結している。レビューでSQLインジェクションの危険が指摘された。根本的な修正方法と、その理由を書いてください。',
      modelAnswer: 'プレースホルダを用いたパラメータ化クエリに変更し、入力値をバインドする。SQLの構文とデータを分離できるため。',
      keywords: ['プレースホルダ', 'バインド', '分離'],
      explanation: '単にエラー表示を隠しても入力がSQL構文として解釈される危険は残る。構文と値を分離する。',
      visual: 'sql', hint: '入力をSQL文の一部として連結しない。', application: '検索や認証処理のSQLを安全に実装する。'
    },
    {
      id: 'sc-b-02', world: 'sc-incident', track: 'SC', type: 'B', difficulty: 3, topic: '侵害時の初動',
      prompt: '管理者アカウントの認証ログに、短時間のログイン失敗が多数記録された。直後にログイン成功と機密ファイルの大量ダウンロードが続いている。調査のために保全すべき情報と、追加のアクセスを止めるための対応を一つずつ書いてください。',
      modelAnswer: '認証ログとダウンロードログを時刻付きで保全し、該当アカウントを停止して有効なセッションを失効させる。',
      keywords: ['ログ', 'アカウント', 'セッション'],
      explanation: 'ログは侵入と持出しの範囲を調べる証拠。アカウントとセッションを止めると追加操作を抑えられる。',
      visual: 'flow', hint: '証拠を残すことと、追加のアクセスを止めること。', application: '不正アクセスの初動を漏れなく進める。'
    }
  ]
};
