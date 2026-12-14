状態:提案(ユーザーの確認待ち)
最終確認:2026-12-14
書いた人:Claude

# コンパクトでゲーム性の高い設計

小さな操作から深い遊びを生んでいる作品の作り方を集めたもの。各節の最後の「このゲームへの示唆」は Claude の提案で、決定ではない。

## 要点

1. 良い小品は、作る時間の大半を「足す」より「削る」ことに使っている。
2. 1つの操作や部品に、2つ以上の役目を持たせると、部品を増やさずに深さが出る。
3. 二択が面白くなるのは、両方に代償があり、状況によって答えが変わるとき。
4. 深さは「状態」と「情報の見せ方」から生まれる。操作の数からではない。
5. ゲームの中身は、画面1枚で何のゲームか分かるくらい単純に伝わるのが強い。

---

## 1. 削ることが設計の大半

### Threes(2014、Asher Vollmer / Greg Wohlwend)

- 14か月の開発の記録(メール約570通)を公開している。最初の試作は数字を滑らせるだけの盤だったが、怪物に食べさせる、壁や矢印を置く、などの要素を足し続けて、一度は「出す価値がない」状態まで迷走した。そのときの問題は、1手ごとの重みが無く、20手目の盤面が1手目と同じに見えること、腕前がすぐ頭打ちになることだった。
- 立ち直ったのは、同じ数字同士を合体させるだけ、という最小の形に戻ったとき。Vollmer は、費やした時間の大部分はアイデアを取り除く作業だったと振り返っている。気に入っていた怪物を外すのはつらかったとも。
- 目標は3段階で絞り込まれた:矢印キーだけで遊べるか → スマホに最適か → いつまでも遊べるか。
- 出典:[Wired「Design Is Why 2048 Sucks, and Threes Is a Masterpiece」](http://www.wired.com/2014/05/threes-game-design)、[Kotaku](https://kotaku.com/a-game-you-can-play-forever-1523162749)

### Canabalt(2009、Adam Saltsman)

- 実験的ゲーム制作の企画で「最低限」というお題に応えて作られ、ボタンは1つ(ジャンプ)だけ。
- 主人公がメールを受け取る導入の映像を作りかけたが、本筋の邪魔になると感じていた。ポーズやリトライのボタンも無い。Saltsman は「何かを入れないことのほうが、入れるより難しいことがある」と語っている。
- 建物は走る速さに合わせて1つずつ生成される(速さと地形が連動している)。
- 出典:[Game Developer「Lessons from a master: Adam Saltsman」](https://www.gamedeveloper.com/design/lessons-from-a-master-adam-saltsman)、[Wikipedia: Adam Saltsman](https://en.wikipedia.org/wiki/Adam_Saltsman)、[Game Developer: Storytelling and Reactive Design in Canabalt](https://gamedeveloper.com/design/the-tip-of-the-iceberg-storytelling-and-reactive-design-in-i-canabalt-i-and-i-capsule-i-)

### Sayonara Wild Hearts(2019、Simogo)

- バイクで走り続ける「ポップアルバムのゲーム」。操作は方向入力とボタン1つ。ゲームをしたことがない人に渡せることを基準にしていた。
- 削ったもの:ステージ前の自由に歩ける場面(ステージを短く、アーケード的にするため)/敵を決まった順に撃つ仕組み(テンポが落ちたため)/自分の分身を2人同時に操作するボス戦(焦点を保つため)/普通のチュートリアル(丸ごと)。
- 新しい遊びは、ボタンを増やさず、場所と物を変えることで作った。例:2つの世界が音楽に合わせて入れ替わり、先の障害物を覚えて進むステージ。
- 参考にしたのは無限ランナーではなく、レールの上を進むシューティング(スペースハリアー、スターフォックスなど)。
- 出典:[Game Developer「Paring down the elegant control scheme of Sayonara Wild Hearts」](https://www.gamedeveloper.com/design/paring-down-the-elegant-control-scheme-of-i-sayonara-wild-hearts-i-)、[Simogo 公式](https://www.simogo.com/sayonara-wild-hearts/)、[Apple Developer「デザインの裏」](https://developer.apple.com/jp/news/?id=33kvkagk)

### Mini Metro(2015、Dinosaur Polo Club)

- 最初に「手作りのステージ、絵の量が要るもの、音に頼るもの」を作らないと決めたことで、アイデアの約9割がすぐ消えた。2日で作った試作の範囲が、その後の開発の上限になった。
- 路線図という誰でも知っている題材なので、スクリーンショット1枚で何のゲームか伝わった。それが、合わない客を呼ばず評価を高くした、と振り返っている。
- ブラウザで遊べる版を早くから公開したことが、拡散と存続の決め手だったと考えている。
- 失敗としては、計画が無く「あと2〜3か月」が1年以上続いたこと、コアが固まる前にスマホ対応に手を出したことを挙げている。
- 出典:[Game Developer「Postmortem: Mini Metro」](https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-)

### Into the Breach(2018、Subset Games)

- 敵の次の攻撃を全部前もって見せる。読みやすさを上げるために「敵が次に何をするか、そのまま見せる」という発想。
- UI について、格好いい案と分かりやすさがぶつかったら、毎回分かりやすさを取る、と語っている。マップは1画面に収まる。
- 出典:[Game Developer「Into the Breach dev on UI design」](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)、[Kotaku レビュー](https://kotaku.com/into-the-breach-the-kotaku-review-1823365331)

### Sid Meier(Civilization)

- 試したアイデアの3分の1か、それ以上は、面白さが足りずに外すことになる。だから容赦なく削れ、と述べている。
- 出典:[Game Developer「GDC 2012: Sid Meier on interesting decisions」](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions)

### このゲームへの示唆(提案)

- 「最小で、面白くて、伝わる」は、上の作品と同じ方向。Threes の迷走(足し続けて、1手の重みが消える)は、ショット表を厚くしていくときに起きうる。**カードを足すたびに「1枚を選ぶ重みが薄まっていないか」を確かめる**、という見方を足してはどうか。
- Mini Metro の「作らないものを先に決める」は、`vision.md` の要件と同じ働き。区切り③の前に「作らないもの」の一覧を短く書いておくと、締め切り前の脱線を防げる。
- Sayonara Wild Hearts は、バイク・一本道・音楽という点で一番近い先例。**操作を増やさず、場所と物で変化を付ける**、という方針はこのゲームのショット表の考え方と一致している。

---

## 2. 1つの操作や部品に、複数の役目

### Downwell(2015、Ojiro Fumoto)

- スマホ向けにボタンを左・右・ジャンプの3つに絞った。空中でジャンプを押すと、靴から下に弾が出る(ガンブーツ)。この1つが、攻撃、落下を遅らせる、空中での位置の調整、を全部こなす。
- 宮本茂の「良いアイデアは、1つの問題だけでなく、いくつもの問題を一度に解決する」という言葉に影響を受けたと語られている。
- 部品が半分でも深さが出る。弾を撃つと落ちるのが遅くなるので、攻撃と移動の間で常に判断が生まれる。
- 出典:[Thumbsticks「GDC 2016: Ojiro Fumoto on polishing Downwell's gun boots」](https://www.thumbsticks.com/gdc-2016-ojiro-fumoto-on-polishing-downwells-gun-boots/)、[Game Maker's Toolkit「Downwell's Dual Purpose Design」](https://amara.org/videos/ugr1vJiH2Dpo/en-gb/3101245)

### Neon White(2022、Ben Esposito)

- カード1枚が「武器」と「捨てると出る移動の技(二段ジャンプ、突進など)」の2つの役目を持つ。撃つか、捨てて動くか、が常に選択になる。
- 最初の試作(デッキ構築とランダムなステージ)はうまくいかず、デッキ構築とランダム性を外して、カードを捨てる代わりに移動の技を得る、という危険と見返りを足したところで救われた。
- ステージ作りで一番大事にしたのは分かりやすさで、そのために見せ方の一貫性を使った。
- 出典:[Game Developer「Neon White and designing for player creativity」](https://www.gamedeveloper.com/road-to-igf-2023/-neon-white-and-designing-for-player-creativity)、[GameDaily](https://www.gamedaily.biz/?p=103)

### このゲームへの示唆(提案)

- このゲームのカードは、すでに「映像として流れる」と「空間を変える」の2役を持っている(`decisions/0005-space-from-shots.md`)。Downwell や Neon White と同じ型なので、**この2役が両方とも見えているか**が手触りの鍵になる。1枚のカードで、映像の変化と空間の変化が同時に気持ちよく起きるかを、テストの観察項目にできる。
- 役目が1つしかないカード(例:空間に何も起こさない走行カード)は、コンボの材料という2つ目の役目で支えられている。どのカードにも「もう1つの役目」があるか、ショット表で点検できる。

---

## 3. 二択を面白くする条件

### Reigns(2016、Nerial)

- 左右にスワイプする二択だけで国を治める。作者の François Alliot は、引きつける理由を、指先の軽い操作と、その決断の重さとの落差だと説明している。
- 一方で、二択の形がゲームの深さを制限している、という批評もある(The Guardian ほか)。
- プレイヤーが何をしていても、次のスワイプに進めるように、ループ全体を組んだ。
- 出典:[PC Gamer「How Reigns make their Tinderocracy work」](https://www.pcgamer.com/au/how-reigns-and-its-forthcoming-sequel-make-their-tinderocracy-work)、[Wikipedia: Reigns](https://www.Wikipedia.org/wiki/Nerial)

### Sid Meier の「面白い決断」(GDC 2012)

- 面白くない決断:いつも最初の選択肢を選べばいいもの、ランダムに選んでも同じもの。
- 面白い決断の条件:
  - **代償がある**(速いが曲がりにくい、など)。
  - **状況によって正解が変わる**。
  - **遊び方の個性が出る**(慎重派と攻撃派で違う手になる)。
  - **しばらく効果が続く**。
- 種類:危険と見返り、短期と長期、いくつかの時間の幅を同時に抱える。
- 情報:選択肢の全体が分かることが必要。情報は多すぎるくらいでいい。
- 決断の後:何の反応もなく次に進むのが最悪。効果音1つでもいい。
- テンポ:複雑な決断が連続すると、制御できていない感覚になる。暇な場面に簡単すぎる決断ばかりだと退屈になる。
- 出典:[Game Developer](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions)

### このゲームへの示唆(提案)

- 手札2枚の二択を、Meier の条件で点検する表が作れる。例:
  - 代償:長いショットは安全だが、次の選択の時間が延びて全体の勢いが落ちる。短いショットはコンボを伸ばすが、次を選ぶ時間が減る。→ **すでに代償がある**(`spec/rules.md` の「ショットの長さ」)。
  - 状況:隣に車が並んでいるかでクロスカッティングの価値が変わる。→ **状況依存がある**。
  - 個性:落ち着いた旅派と、コンボ派で選び方が分かれるか。→ テストで確かめる。
  - 問題になりそうな所:2枚のうち一方が明らかに悪い場面(例:車が来ているのにすり抜けが1枚だけ)は、選択ではなく「正解探し」になる。救済の補充(仮)はこれを減らすが、頻度が高いと二択が作業になる。
- Reigns 型の「軽い操作と重い結果の落差」は、このゲームでは「軽い1タップで映画の見せ場ができる」に当たる。見せ場の重みをどう感じさせるかは、次の文書(`game-ux.md`)の「祝い方」を参照。

---

## 4. 深さの出どころ:状態と、情報の見せ方

### Threes の「次の牌」の見せ方

- 開発中、ある攻略法で点がほぼ無限に取れることが見つかった。直し方は、次に来る牌の数字ではなく種類だけを見せ、新しい牌を好きな場所に出させないこと。Saltsman はこれを、ランダムさとプレイヤーの制御のつり合いを取る作業として説明している。
- 出典:[Wired](http://www.wired.com/2014/05/threes-game-design)

### Balatro(2024、LocalThunk)

- ポーカーの役という、誰もが知っている形を入り口にした。遊ぶ人はすでに「フラッシュ」が何かを知っているので、説明なしに仕組みへ入れる。
- 開発中は似たジャンルのゲームをわざと遊ばず、他作品の設計に引っ張られないようにした。
- 出典:[Game Developer「LocalThunk knew Balatro needed to draw players in with poker」](https://gamedeveloper.com/business/localthunk-knew-balatro-needed-to-draw-players-in-with-poker)、[Rogueliker インタビュー](https://rogueliker.com/balatro-interview/)

### MDA(Hunicke, LeBlanc, Zubek 2004)

- ゲームを、仕組み(Mechanics)→ 動き方(Dynamics)→ 感情(Aesthetics)の3層で見る。作る側は仕組みから、遊ぶ側は感情から触れる。だから作る側は、先に狙う感情を決め、そこから逆にたどるべきだ、という考え方。
- 感情の種類の例:感覚、空想、物語、挑戦、仲間、発見、表現、時間つぶし。
- 出典:[論文 PDF](https://users.cs.northwestern.edu/~hunicke/MDA.pdf)、[Wikipedia](https://en.wikipedia.org/wiki/MDA_framework)

### このゲームへの示唆(提案)

- 山札の次のカードをどこまで見せるかは、Threes と同じ問題。今は手札2枚だけが見える。たとえば「次に来るカードの種類(走行/出来事/情景)だけ」を小さく見せると、先読みの楽しさが増え、運任せ感が減るかもしれない。ただし要件1(タップ位置2つ)と要件4(真に必要な物だけ)との兼ね合いがある。
- Balatro の「知っている形を入り口にする」は、このゲームでは「映画で見たことのあるショット」がそれに当たる。カードの名前を、映画を知らない人でも映像が浮かぶ言葉(後ろから追う、夕日)にしているのは正しい方向。
- MDA で言うと、このゲームの狙う感情は「感覚(気持ちいいドライブ)」「表現(自分の見せ場)」「発見(繋がりを見つける)」の3つに見える。どれを一番にするかを決めておくと、迷ったときの判断が速くなる。
