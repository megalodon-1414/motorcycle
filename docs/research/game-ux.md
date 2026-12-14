状態:提案(ユーザーの確認待ち)
最終確認:2026-12-14
書いた人:Claude

# 遊ぶ人を引きつけ、楽しませる仕組み(UX)

説明なしで分からせる、手触り、見せ場の祝い方、テンポ、情報の見せ方について集めたもの。各節の最後の「このゲームへの示唆」は Claude の提案で、決定ではない。

## 要点

1. 良い導入は、説明ではなく「やらないと先に進めない状況」で教える。
2. 手触り(ゲームフィール)は、入力 → 反応 → 文脈 → 演出の4つで組み立てられる。演出は「このゲームが何についてか」を強める方向にだけ足す。
3. 大きな祝いは、プレイヤーが判断している最中ではなく、判断が終わった瞬間に置く。
4. 緊張と緩和の波は、ゲームが作ることも、プレイヤーに選ばせることもできる。
5. 関係のある2つの情報は、空間的にも時間的にも近くに置く。離れると、それだけで頭の負担になる。

---

## 1. 説明なしで分からせる

### スーパーマリオブラザーズ 1-1(1985、宮本茂)

- 説明書なしで基本の操作を全部覚えられることを目標に作られた。最初のクリボーは、ジャンプしないとやり過ごせない位置にいる。後のステージのほとんどの仕組みは、1-1にあるものの変化形になっている。
- 失敗しても大きく罰されない場所で試させる。
- 出典:[Wikipedia: World 1-1](https://en.wikipedia.org/wiki/World_1-1)、[Game Developer「How Miyamoto built World 1-1」](https://gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1)

### 起承転結のステージ設計(林田宏一、マリオ3Dランド/3Dワールド)

- 1つのステージを、1つの仕掛けについての4コマ漫画のように組む:安全な場所で仕掛けを見せる(起)→ 少し発展させる(承)→ ひねりを加える(転)→ まとめて終わる(結)。
- 林田は、漫画でよく言われる「起承転結」を、ステージの組み立てに使っていると説明している。
- 出典:[Nintendo Life](https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much)、[Game Developer「The Structure of Fun」](https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director)

### 認知科学から見たゲームの UX(Celia Hodent『The Gamer's Brain』)

- ゲームの UX を「使いやすさ(usability)」と「引きつける力(engage-ability)」の2本柱に分ける。後者は、動機・感情・フローの3つで設計する。
- どんなゲームも、遊ぶ人にとっては学習の体験である、という立場。
- 伝えたい情報は、目線と注意が向いている場所に出す。画面の隅に探しに行かせない。
- 出典:[Routledge](https://routledge.com/9781498775502)、[Creative Bloq](https://www.creativebloq.com/features/how-neuroscience-and-ux-impacts-video-game-design)、[IxDF](https://ixdf.org/literature/article/design-for-joy-why-games-break-traditional-ux-rules)

### このゲームへの示唆(提案)

- `vision.md` の「最初の6〜8枚のショットにマッチカットなどを見せる並びを入れる」は、起承転結にそのまま乗る。例(仮の案、中身は未定):
  - 起:走行カードだけが配られ、予約して流れることを覚える(マリオの最初のクリボーに当たるのは「予約しないと止まる」)。
  - 承:後ろから→横からの「回り込み」が初めて成立し、名前が出る。
  - 転:回る車輪→沈む夕日の「マッチカット」。形が光る。ここが研究の目的の見せ所。
  - 結:3つ繋がって「見せ場」。
- 山札をランダムにする前の数枚だけ、配る順番を固定すれば実現できる。仕様に関わるので、やるかはユーザーが決めること。

---

## 2. 手触り(ゲームフィール)と演出

### Steve Swink『Game Feel』

- ゲームフィールを「模擬された空間の中で、仮想の物をリアルタイムに操作すること。その操作は演出で強められる」と定義。
- 組み立ての4要素:入力(どう意図を伝えるか)/反応(システムがどう応えるか)/文脈(制約が動きに意味を与える)/演出(動き・音・効果の調和が作る物理感)。
- 出典:[Game Developer「Game Feel: The Secret Ingredient」](https://GamaSutra.com/design/game-feel-the-secret-ingredient)

### 「ジュース」(Jonasson & Purho 2012、Nijman 2013)

- 何の変哲もないブロック崩しに、粒子、画面の揺れ、音、アニメーションを重ねていくだけで、別物のように楽しくなることを見せた講演「Juice it or lose it」。Vlambeer の Nijman「The art of screenshake」と並ぶ定番。
- その後の反省:何でも足せばいいわけではない。演出は、そのゲームが伝えたい感覚を強める方向にだけ足すべき、という考え方が広まった(Lisa Brown の言葉として「ゲームに果汁を足すのではなく、伝えたい感覚を選んで、その感覚に果汁を足す」)。足しすぎると没入を損なう、という逆の講演もある。
- 出典:[Game Developer「Is your game juicy enough?」](https://gamedeveloper.com/design/video-is-your-game-juicy-enough-)、[Designing Game Feel(スライド)](https://pt.slideshare.net/martinpi/designing-game-feel)、[Game Developer「Don't Juice It or Lose It」](https://gamedeveloper.com/design/video-indies-resist-the-urge-to-juice-it-or-lose-it-)

### このゲームへの示唆(提案)

- このゲームの「入力」はタップ2か所だけなので、手触りの大半は「反応」と「演出」で決まる。特に、予約した瞬間の反応(カードが沈む、音が鳴る、空間側に小さな予告が出る)が無いと、Sid Meier の言う「何も起きずに次へ進む」状態になる。
- 演出を足す基準は、`vision.md` の「気持ちいいドライブ」。画面の揺れのような強い演出は、衝突やコンボの頂点だけに取っておく。

---

## 3. 見せ場の祝い方

### Peggle の「Extreme Fever」(2007、PopCap)

- 最後の目標のピンに玉が当たる直前、カメラがスローで寄り、ベートーヴェンの「歓喜の歌」が流れ、虹が飛ぶ。最初は仮置きの冗談だったが、テストした人が毎回喜んだので残り、作品の顔になった。
- 開発者の説明:玉を打つ最中は集中を邪魔できないので、派手な演出を入れられる場所は最後の瞬間しかなかった。
- 出典:[The Cutting Room Floor: Peggle 開発資料](https://new.tcrf.net/Prerelease:Peggle_Deluxe_(Windows,_Mac_OS_X))、[PC Gamer「The Making of Peggle」](https://www.pcgamer.com/the-making-of-peggle/2/)、[MobyGames](https://www.mobygames.com/game/36970/)

### Immortality のマッチカット(2022、Sam Barlow / Half Mermaid)

- 映像の中の物(顔、小道具)を選ぶと、その物が映っている別の場面へ「マッチカット」で飛ぶ。普通の再生とは別の「画像モード」にして、操作に特別な重みを持たせた。
- 遊ぶ人が出発点のコマを選び、行き先はゲームが選ぶ。両者の踊りのような関係を狙った。
- 構図が少しでもずれたり、物の認識を誤ったりすると魔法が消えるので、一般的な画像認識ではなく、映像制作用の追跡データ(マスク)を軽くして使った。
- 1回の遊びで、強いカットが1つは起きることを目標にした。
- 編集の時間軸を操作させる案は、驚きが消えるので採らなかった。
- 出典:[Unity Blog「How Half Mermaid designed IMMORTALITY's match cut mechanic」](https://blog.unity.com/en/games/how-half-mermaid-designed-immortalitys-match-cut-mechanic)、[Game Developer](https://www.gamedeveloper.com/design/how-the-magic-of-immortality-was-informed-but-not-defined-by-film-technique)

### このゲームへの示唆(提案)

- Peggle の理由づけは、このゲームにそのまま当てはまる。プレイヤーが次のカードを選んでいる最中に大きな演出を出すと、判断を邪魔する。**大きな祝い(見せ場、名シーン、伝説の一幕)は、予約が確定して次のショットに切り替わる瞬間に置く**のが安全。
- Immortality は、このゲームと最も近い「マッチカットを遊びにした」先例。学べる点は2つ:
  1. **形の位置がぴったり揃っていないと魔法が消える。** このゲームは3Dで形の画面上の位置と大きさを自動で合わせる計画(`spec/look.md`)なので、ここに力を入れる価値が大きい。
  2. **1回の遊びに強い瞬間が1つあれば十分。** マッチカットを毎回たくさん起こすより、確実に気持ちいい1回を保証する配分のほうがいいかもしれない。

---

## 4. テンポと緊張の波

### フロー(Csikszentmihalyi)と、プレイヤーが選ぶ難しさ(Jenova Chen)

- 挑戦の難しさと腕前がつり合うと、時間を忘れる集中(フロー)が起きる。難しすぎると不安、易しすぎると退屈。
- Jenova Chen(後に『風ノ旅ビト』の監督)は修士論文と『flOw』で、ゲームが勝手に難しさを調整するのではなく、**遊ぶ人が意識しないまま自分で難しさを選べる選択肢を埋め込む**方法を示した。flOw では、大きな生き物に近づくか避けるかで、各自が自分の難しさを選ぶ。
- 出典:[Jenova Chen「Flow in Games」](https://jenovachen.info/abstract)、[Wikipedia: Flow (video game)](https://en.wikipedia.org/wiki/Flow_(video_game))

### Left 4 Dead の「AIディレクター」(2008、Valve)

- 敵の出し方を、盛り上げ → 頂点の維持 → 落ち着き、の波で管理する。プレイヤーが調子良ければ強く、苦しんでいれば緩める。
- ゾンビ映画の「激しい戦いと静かな予感」の組み合わせを、ゲームの中で再現する仕組みとして評価されている。
- 出典:[Michael Booth「The AI Systems of Left 4 Dead」(PDF)](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)、[TechRaptor](https://techraptor.net/content/10-years-of-left-4-dead)

### 音楽と操作を揃える(Rez、Sayonara Wild Hearts)

- Rez(2001)は、撃った結果の音と振動を音楽の拍に合わせ、共感覚のような体験を狙った。
- Sayonara Wild Hearts の各ステージは、単純に言えば音楽に合わせたアニメーションで、ステージの作りが曲の作りと同じ規則に従う、と評された。
- 出典:[Wikipedia: Rez](https://Www.Wikipedia.org/wiki/Rez_HD)、[NPR](https://www.npr.org/2020/09/14/908365152/sayonara-wild-hearts-pop-music-lockdown-depression-recovery)、[Simogo 公式](https://www.simogo.com/sayonara-wild-hearts/)

### このゲームへの示唆(提案)

- 「短いショットを繋ぐほど選ぶ時間が減り、自然に難しくなる」(`spec/rules.md`)は、Jenova Chen の「プレイヤーが選ぶ難しさ」とほぼ同じ構造。これは理論的な裏づけとして論文に書ける。
- 「長いショットに定期的に戻れる配分か」(`backlog.md` の未決)は、AIディレクターの「落ち着き」の段階に当たる。山札の配分を、波(盛り上げ → 頂点 → 落ち着き)を意識して組むか、コンボが一定数続いたら長いショットが配られやすくなる仕組みにするか、という2つの方向がある。
- ショットの切り替えを音楽の拍に合わせる案は、ベイビー・ドライバー(参考作品に既出)とも繋がる。要件を増やすので、今は候補として記録するだけにする。

---

## 5. 情報の見せ方と、注意の分かれ

### 分割注意効果と近接の原則(認知負荷理論)

- 関係のある2つの情報(図と説明など)が離れていると、頭の中でつなぐ作業が増えて理解が落ちる(Sweller ほか)。近くに置くと学習が良くなる(Mayer の空間的近接の原則)。時間が離れても同じことが起きる(時間的近接)。
- ただし、近すぎても関係ない情報が邪魔になる場合があり、中くらいの距離が最適だった実験もある。
- 出典:[Wikipedia: Split-attention effect](https://en.wikipedia.org/wiki/Split_attention_effect)、[Cambridge Handbook of Multimedia Learning](https://cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning/F29A19FCD34C542806F736E0661C05F5)、[Beege et al. 2019](https://doi.org/10.3389/feduc.2019.00086)

### 映画の視線誘導(Walter Murch の eye-trace)

- 編集者 Walter Murch は、良いカットの判断基準の1つに「観客の目がどこを見ているか」を挙げている。速いカットでは、見るべきものを画面の同じ位置に置き続けると読みやすい(『マッドマックス 怒りのデス・ロード』の中央の構図は `references.md` に既出)。
- 出典:[No Film School](https://nofilmschool.com/2016/11/6-rules-good-cutting-according-oscar-winning-editor-walter-murch)

### このゲームへの示唆(提案)

- 要件2の「空間と映像を同時に見る必要は起こさない」は、分割注意効果への正しい対策になっている。論文で根拠として引ける。
- 時間的近接の観点では、**原因(カードを選ぶ)と結果(空間の変化)の間を短く、はっきり繋ぐ**ほど理解しやすい。予約制ではショットが終わるまで結果が出ないので、予約した瞬間に空間側に小さな予告(例:これから現れる車の位置の印)を出すと、原因と結果が近づく。
- 映像側では、ショットが切り替わっても主役(バイク)を画面の近い位置に置き続けると、短いショットでも読みやすくなる。逆に、マッチカットは「形の位置が揃う」こと自体が見どころなので、目線の誘導がそのまま技法の説明になる。
