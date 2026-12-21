# ドット絵工房　研究結果と参考資料の総索引

2026-12-21 15:11 JST　初版。2026-12-21 22:27 JST 更新。第103節まで。G5R-112はエスプレッソ制服の静止試作。袖・手・脚、横顔、変形は未解決。最新判断は[最新引継書](DOTTER_RESEARCH_HANDOFF.md)、実測と反証は[判断研究書](DOTTER_DECISION_RESEARCH.md)、提示・比較手順は[作業ルール](DOT_ART_RESEARCH_WORK_RULES.md)を参照する。

## 何を継承するか

|判断研究書の節|成果と再利用条件|
|---|---|
|1–14|題材の識別、目的、実寸での読みやすさを先に決める。曲線の段差と内部境界を別に検査。修正前後の対照を残す。|
|15–23|形が弱ければ陰影を増やす前に占有、主役、余白、支持、接合を再設計。実在物の構造を調べてから象徴化。Live2Dの分離は手段。|
|24–34|シレンの実画素で外形、内部線、色面の役割を比較。原画のトレースは分析専用。装備、モンスター、地形の識別の根拠を転用。|
|35–45|剣・盾・樽ほかで部材の方向、対称、厚み、開口、光源、木と金属の描き分けを検証。同じ外形で光だけ変え、形の誤りを塗りで隠さない。|
|46–56|スターオーシャンとの比率対照、デザイン先行、袖・肩・腰・髪の接続。箱、盾、樽の教材訂正は第53節。AIデザインと実測図を区別。|
|57–71|PSテイルズ、シレン、トルネコ、SOの顔、視線、姿勢と装備を区別。24×32を32角中央に置くならx+4。78B、黒衣82の成果は保存。|
|72–76|本人左右と画面左右を区別。PSクレスは肩の白と靴の変化が違い、トルネコは左右反転一致例、SOは帽子や髪でなく足と胴も追う。87Cは好評。SOの通常3姿勢とダッシュ6姿勢は別で、映像で背景移動2→4px、切替8→5フレーム。|
|77–84|クレス、ミント、アーチェなどから両目の露出と胴の向きを個別に扱う。奥腕の見えない点は未知。93の動きと不自然な切れ、94の肩のずれを混同しない。肩から袖・手、腰から脚・靴を一周追う。|
|85–89|96の土台を9層に分離。99で肩中心約0.9px、肩当て4px、袖口7px。100の区間切替は不採用。101の距離依存の波は好評。8姿勢×2の16枚、各50ms。肩中心と布、連結と伝播を分ける。|
|90–93|102のXYZ・光源比較は有効。103・104の造形は不採用。AI原案が造形基準。105は原案方向で輪郭IoU 0.96889、側面の色伸びと背面は未解決。照明の焼き込みに注意。|
|94–95|素体と着衣の三面図を計測し、ローポリ全身を動かしてから造形を詰める。105を投影比較用に保存。106は23ボーンで8方向×16コマを試作。造形と部位別の時間変化は未承認。|
|96–98|107Aは固定顔の比較のみ。107Bで後ろ髪9列、108で膝と体幹を検証。可動参考として保持。|
|99–101|109・110は静止形状。線の問題から素体先行へ。111は髪なしの素体と衣装のAI三面図まで。原本は最新引継書参照。|

追加参考　[Ameli3／あれいら](https://note.com/ameli3)の[3D髪型のつくり方とヒミツ](https://note.com/ameli3/n/n1a7f4a4abea9)。第97・100節で参照。

本表は要点。棄却例や実測表は下の全節索引から原文を引く。D011の合格・シレン研究の終了は宣言しない。本人の評価、プログラム検査、仮説は別記する。

## 三面図から歩行までの新規資料

- [ち～ぽん氏の投稿](https://x.com/gamemangaanime/status/2134770008698044802)（[本文確認先](https://www.teapaw.org/gamemangaanime/status/2134770008698044802)）。本人の制作経験として、三面図、先に低ポリゴンで着衣まで通す、リグを早めに組む、後から品質を上げる順を参照。素体だけを作り込んで衣服が合わなくなった例が根拠。投稿動画の目視比較や実行時間の追試は未実施。引用元の頭身・面数は今回の指定値にしない。
- [notargs氏の投稿](https://x.com/notargs/status/2134837728151994739)（[本文確認先](https://www.teapaw.org/notargs/status/2134837728151994739)）。複数の視点を持つ映像を参考にした例。本文のみ、動画の再現性は未確認。
- D13は解像度、投影、マネキン、安定化。D14は足接地・胸郭・鎖骨・腕・膝・靴の連鎖。D15は先に構造を決めて部位と遮蔽を別管理する参考。掲載の外部コードは未実行。人体の標準値とみなさない。
- Library原本「優雅に歩む漆黒髪のちび令嬢.png」「ちびRPGヒロインの三面図と低ポリマネキン.png」。前者がデザイン基準。後者は衣装ありと素体の正面・左側面・背面の生成案。画像を新たな原作測定の証拠にしない。
- 順番は①三面図の軸合わせ、②低ポリ素体、③関節とリグ、④衣装・髪・装備、⑤足裏・部位接続・干渉・一周、⑥顔・髪・服の精緻化、⑦8方向書き出しと実寸確認。工程を一度通すことと品質合格を分ける。

## 資料台帳

- D1 [DOTTER_DECISION_RESEARCH.md](DOTTER_DECISION_RESEARCH.md)
- D2 [DOT_ART_RESEARCH_STRATEGY.md](DOT_ART_RESEARCH_STRATEGY.md)
- D3 [DOT_ART_RESEARCH_WORK_RULES.md](DOT_ART_RESEARCH_WORK_RULES.md)
- D4 [DOTTER_RESEARCH_HANDOFF.md](DOTTER_RESEARCH_HANDOFF.md)
- D5 [DOT_ART_HANDOFF_G5R83.md](DOT_ART_HANDOFF_G5R83.md)
- D6 [DOT_ART_RULES.md](DOT_ART_RULES.md)
- D7 [DOT_ART_RESEARCH.md](DOT_ART_RESEARCH.md)
- D8 [DOT_ART_QUALITY_RESEARCH.md](DOT_ART_QUALITY_RESEARCH.md)
- D9 [SWORD_STUDIO_HANDOFF.md](SWORD_STUDIO_HANDOFF.md)
- D10 [DOT_ART_HANDOFF.md](DOT_ART_HANDOFF.md)
- D11 [DOT_ART_WORK_HANDOFF.md](DOT_ART_WORK_HANDOFF.md)
- D12 [docs/research/2026-12-18/DOTTER_RESEARCH_REPORT.md](docs/research/2026-12-18/DOTTER_RESEARCH_REPORT.md)
- D13 Library提供資料　PIXEL_ART_RESEARCH_SUPPLEMENT_CAYDEN_2026-12-17.md
- D14 Library提供資料　nabe-3d-gait-article-summary.md
- D15 Library提供資料　cayden-pixel-scene-skill-summary.md

## 判断研究書の全節索引

初版時の行番号。追加記録は末尾に追記し、節番号でも探索できる。第9節はG5R-7を含み、第57節は53・54、第71節は68〜83を内包。

- [1. 研究目的と評価の訂正](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L7)
- [2. 今回の一次資料から抽出した具体的な判断](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L21)
- [3. 判断体系の暫定ルール（T01〜T10）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L36)
- [4. 低い項目の検証計画と現状（採点未実施）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L55)
- [5. 今回の状態・次の課題](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L65)
- [6. R003-G5R-3 判断の競合・優先順位・例外の深掘り（2026-12-14 23:52 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L69)
- [7. R003-G5R-4 具体的な修正判断と原因の識別（2026-12-15 00:00 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L104)
- [8. R003-G5R-5 制作工程の実画像による判断検証（2026-12-15 00:08 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L141)
- [9. R003-G5R-6 美的判断を新規設計へ適用（2026-12-15 00:22 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L180)
- [10. R003-G5R-8 別題材への判断転用と内部境界の再設計（2026-12-15 00:42 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L211)
- [11. R003-G5R-9 輪郭の安定と色面の整理（2026-12-15 01:29 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L231)
- [12. R003-G5R-10 色面の整理を分離した追加比較（2026-12-15 11:18 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L246)
- [13. 曲線・斜線の描き方と印象（補助判断資料、2026-12-15 16:35 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L255)
- [14. R003-G5R-11 描画判断から再現可能な設計情報への接続（2026-12-15 16:49 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L274)
- [15. R003-G5R-12 Shape段階の不合格と造形判断（2026-12-15 17:58 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L285)
- [16. R003-G5R-13 実物のイメージを起点とする造形判断（2026-12-15 19:37 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L302)
- [17. R003-G5R-14 実物理解から選択的な造形・色面への転用（2026-12-15 21:32 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L325)
- [18. 将来のスプライト制作研究：Live2Dの処理概念の転用（2026-12-15 21:40 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L343)
- [19. R003-G5R-15 視点・比率と機能の読みやすさ（2026-12-15 21:40 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L357)
- [20. R003-G5R-16 Shape再研究：立体の占有・余白・接続・支持（2026-12-15 22:05 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L363)
- [21. R003-G5R-17 ゲーム映え・象徴性を目的にした造形訓練（2026-12-15 22:21 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L378)
- [22. R003-G5R-18 象徴形の逆解析・概略模写と独立題材への応用（2026-12-15 22:33 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L400)
- [23. R003-G5R-19 退行防止・不足項目の順次検証（2026-12-15 22:43 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L416)
- [24. R003-G5R-20 初代SFC実画素トレース・形と内部情報の分離（2026-12-15 22:57 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L432)
- [25. R003-G5R-21 前背面と階段の実画素トレース・再構成（2026-12-15 23:04 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L446)
- [26. R003-G5R-22 内部線画による構造の分離・検証（2026-12-16 08:53 JST（通話時刻概算））](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L458)
- [27. R003-G5R-23 内部境界の幾何と題材横断検証（2026-12-16 08:55 JST（通話時刻概算））](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L485)
- [28. R003-G5R-24 構造境界から色面への接続（2026-12-16 19:18 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L499)
- [29. R003-G5R-25 原作の色面の機能を分離する比較（2026-12-16 19:23 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L508)
- [30. R003-G5R-26 原作の色面配置・連続性の対照（2026-12-16 19:25 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L522)
- [31. R003-G5R-27 原作同士の描き分け比較（2026-12-16 19:32 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L535)
- [32. R003-G5R-28 ゲームアセットの魅力・識別・造形の統合（2026-12-16 22:16 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L542)
- [33. R003-G5R-29 識別・系統・価値の描き分け（2026-12-16 22:30 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L556)
- [34. R003-G5R-30 造形の主役・余白・構造と魅力（2026-12-16 22:35 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L564)
- [35. R003-G5R-31 造形・投影・部品の方向と色面の統合（2026-12-16 22:40 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L570)
- [36. R003-G5R-32 形態・役割・画風の一貫性と多様性（2026-12-16 22:46 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L578)
- [37. R003-G5R-33 主役の競合と用途に適した造形選択（2026-12-16 22:52 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L590)
- [38. R003-G5R-34 同用途の造形・比率・材質の選択（2026-12-16 22:55 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L603)
- [39. R003-G5R-35 左右対称の構造と陰影の分離（2026-12-16 22:59 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L610)
- [40. R003-G5R-36 対称構造を維持した曲面・平面・反射の分離（2026-12-16 23:02 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L616)
- [41. R003-G5R-37 厚みを示す構造と曲面の統合（2026-12-16 23:04 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L624)
- [42. R003-G5R-38 凸面・開口・部材の接合を別題材に転用（2026-12-16 23:08 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L632)
- [43. R003-G5R-39 材質・表面状態・構造の描き分け（2026-12-16 23:11 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L640)
- [44. R003-G5R-40 造形力の再研究：部品の統合と比率（2026-12-16 23:15 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L648)
- [45. R003-G5R-41 造形の比較：共通形状・部位比率・形の分節（2026-12-16 23:19 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L655)
- [46. R003-G5R-42 スターオーシャンの造形比較・初回（2026-12-16 23:26 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L670)
- [47. R003-G5R-43 人物造形・比率の実践（2026-12-16 23:35 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L678)
- [48. R003-G5R-44 人物の比率・関節のつながり・画素予算（2026-12-16 23:40 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L684)
- [49. R003-G5R-45 キャラクターデザイン先行実験（2026-12-17 07:00 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L690)
- [50. R003-G5R-46 デザイン先行の実画素描画（2026-12-17 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L694)
- [51. R003-G5R-47 部位構造と色面の分離（2026-12-17 12:42 JSTに追記）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L697)
- [52. R003-G5R-48 原画照合と人物の部位接続（2026-12-17 12:42 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L701)
- [53. R003-G5R-49 知識の相互適用・教材の矛盾修正と人物造形の再検証（2026-12-18 10:25 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L705)
- [54. R003-G5R-50 実物に基づく造形・識別特徴と独自性（2026-12-18 10:43 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L716)
- [55. R003-G5R-51 失敗試作の再評価（2026-12-18 11:37 JST 追記）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L722)
- [56. R003-G5R-52 人体参照・デフォルメの検証（2026-12-18 11:37 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L725)
- [57. R003-G5R-53/54 実ゲーム3作の画素比較・内部境界と立体（2026-12-18 12:52 JST（会話開始時刻））](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L733)
- [58. R003-G5R-55 光の位置・顔の文脈・身体の色と明暗（2026-12-18 18:06 JST（会話開始時刻））](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L743)
- [59. R003-G5R-56 境界画素の検証と人物への統合適用（2026-12-19 JST（時刻未確認））](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L756)
- [60. R003-G5R-57 PS版テイルズ正面：顔の文脈・色面・外周の役割（2026-12-19 14:49 JST）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L766)
- [61. G5R-58 三作品の比較と冒険者の対照実験](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L785)
- [62. G5R-59 正面の再設計と原作との部位比較](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L788)
- [63. G5R-60 テイルズ風の保存とシレン風の比較](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L791)
- [64. G5R-61 手と袖の同定・冒険者の左右確認](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L794)
- [65. 目と手の位置を固定した視線比較](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L797)
- [66. G5R-63 全身の照合](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L800)
- [67. G5R-64 ダンジョン内の盾の位置と中心軸](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L803)
- [68. G5R-65 静止姿勢の足元と胴の中心](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L806)
- [69. G5R-66 正面と俯瞰の見え方](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L809)
- [70. G5R-67 別人物での正面作画と目の間隔](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L812)
- [71. G5R-68〜83　正面32×32の体格、毛束、光の方向](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L815)
- [72. G5R-84 正面移動11姿勢の比較](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L832)
- [73. G5R-85 肩と手、胴と布の分離](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L839)
- [74. G5R-86 正面歩行の足先・下端3px差の内訳](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L846)
- [75. G5R-87 黒衣82・テイルズ風の正面歩行比較](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L853)
- [76. G5R-88 正面Cの評価・SFC走行・横と背面](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L859)
- [77. G5R-89 黒衣82・左右の静止画](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L873)
- [78. G5R-90 横顔の平坦さと後ろ髪](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L878)
- [79. G5R-91 正面と横向きでの瞳の位置](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L885)
- [80. G5R-92 奥の腕と投影](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L890)
- [81. G5R-93 横歩行・奥腕の遮蔽](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L898)
- [82. G5R-94 部位ごとの連続性](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L904)
- [83. G5R-95 右肩の付け根の再測定](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L909)
- [84. G5R-96 手前の肩と袖口](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L915)
- [85. G5R-97 関節中心と衣装の目印の分離（96の検証のみ）](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L920)
- [86. G5R-98 部位別の保存と遮蔽の検査](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L927)
- [87. G5R-99 肩関節と袖を分けた横歩行](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L933)
- [88. G5R-100 後ろ髪の揺れと奥の肩](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L938)
- [89. G5R-101 後ろ髪の波](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L942)
- [90. G5R-102 XYZと光源から2D切り出し](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L945)
- [91. G5R-103 立体デザインを現代的なアニメ調に変更](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L949)
- [92. G5R-104 AI原案の静止立体](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L953)
- [93. G5R-105 原案視点での一致を優先](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L956)
- [94. G5R-106 三面図からリグを先行する方針](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L959)
- [95. G5R-106 三面図から着衣歩行と32角までの検証](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L962)
- [96. G5R-107A 頭部を描き直した対照実験](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L975)
- [97. G5R-107B 後ろ髪の連動](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L978)
- [98. G5R-108 骨格による側面姿勢の確認](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L981)
- [99. G5R-109 静止三面図に対する形状調整](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L984)
- [100. G5R-110 髪の造形と線の問題](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L996)
- [101. G5R-111 着手前のAI設計画像と位置合わせ](https://github.com/ninjin-man/shiren-extended/blob/main/DOTTER_DECISION_RESEARCH.md#L1000)

## 既存資料の外部参照先

D1〜D15に記載されたHTTP系URLの重複を除いた195件。§は各資料の数字節。上記新規リンクは別掲。リンクの到達性・権利・原文確認の程度は元の記録に従う。出典名だけの記録、ローカルファイル、画像の切出し位置は元資料に残している。

- D1 §2　<https://yourclip.life/post/20200722interview/>
- D1 §2　<https://thepixel-mag.jp/articles/shibuya-muscat-3/>
- D1 §2、D1 §32　<https://thepixel-mag.jp/articles/shibuya-muscat-4/>
- D1 §2、D1 §32、D1 §37、D1 §56、D1 §57、D2 §15　<https://saint11.art/blog/thoughts_on_low_resolution/>
- D1 §2、D1 §6　<https://note.com/ari_ori/n/nd77e2c3fe470>
- D1 §2、D1 §6、D1 §35　<https://derekyu.com/makegames/pixelart2.html>
- D1 §2　<https://www.slynyrd.com/blog?offset=1748870220792>
- D1 §2、D1 §9、D1 §14、D1 §19、D1 §32、D1 §33、D1 §34、D4 §5　<https://www.slynyrd.com/blog/2019/12/21/pixelblog-24-items>
- D1 §2　<https://www.slynyrd.com/blog/2019/1/22/pixelblog-13-rocks>
- D1 §2　<https://boundless-art.com/event/5243/>
- D1 §6　<https://pixel-art.jp/article-interview01/75.html>
- D1 §6、D1 §15、D1 §20、D1 §21、D1 §34　<https://www.patreon.com/saint11/posts/character-design-7530899>
- D1 §6　<https://note.com/at2m/n/n9cbf1fdde31f>
- D1 §6、D1 §35　<https://www.slynyrd.com/blog/2022/11/28/pixelblog-41-isometric-pixel-art>
- D1 §6　<https://www.slynyrd.com/blog/2025/11/28/pixelblog-59-tiny-sci-fi-pixels>
- D1 §6　<https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds>
- D1 §7、D8　<https://innkeepgame.com/eight-ways-to-improve-your-pixel-art/>
- D1 §7　<https://www.slynyrd.com/blog?offset=1501824282381>
- D1 §8、D4 §5　<https://finalbossblues.com/form-and-light/>
- D1 §8　<https://tips.clip-studio.com/en-us/articles/11408>
- D1 §8　<https://github.com/saint11/Saint11Tutorials>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/Top-Down-Houses-Compressed.gif>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/Planning1x.gif>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/Fundamentals2_1x.gif>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/TopDownWalkCycle1x.gif>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/TopDownRun1x.gif>
- D1 §8　<https://github.com/saint11/Saint11Tutorials/blob/master/Vegetation1x.gif>
- D1 §10　<https://www.slynyrd.com/blog/>
- D1 §10、D1 §13、D1 §14、D1 §57、D2 §12、D4 §5、D8　<https://saint11.art/pixel_art_articles/article2/>
- D1 §10、D1 §14、D1 §16、D1 §17、D1 §40、D1 §42、D1 §45、D1 §57、D2 §15、D4 §5、D8　<https://saint11.art/pixel_art_articles/article4/>
- D1 §13　<https://pubmed.ncbi.nlm.nih.gov/16913943/>
- D1 §13　<https://pmc.ncbi.nlm.nih.gov/articles/PMC10091794/>
- D1 §14、D1 §40、D1 §42、D2 §14　<https://www.slynyrd.com/blog/2018/6/15/pixelblog-6-light-and-shadow>
- D1 §15　<https://www.metmuseum.org/art/collection/search/27960>
- D1 §15　<https://www.metmuseum.org/art/collection/search/897883>
- D1 §16、D4 §5　<https://www.metmuseum.org/art/collection/search/666573>
- D1 §16、D4 §5　<https://www.metmuseum.org/art/collection/search/839091>
- D1 §16　<https://www.sothebys.com/en/buy/auction/2020/chinese-art-including-property-from-the-collection-of-cheng-huan/a-bronze-tripod-incense-burner-and-cover-ming>
- D1 §16、D4 §5　<https://www.metmuseum.org/art/collection/search/23236>
- D1 §17　<https://datazone.birdlife.org/species/factsheet/common-kingfisher-alcedo-atthis>
- D1 §17　<https://www.metmuseum.org/art/collection/search/204560>
- D1 §17　<https://auction.conros.ru/lot/3789530/1093/1/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/divide-the-material/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/concept-of-artmesh/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/system-of-parent-child-relation/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/setting-of-parent-child-relation/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/keyform-parent-chilid-relation/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/draworder/>
- D1 §18　<https://docs.live2d.com/cubism-editor-manual/physics-operation/?locale=ja>
- D1 §19　<https://www.metmuseum.org/art/collection/search/449344>
- D1 §20　<https://www.allaboutbirds.org/guide/Great_Horned_Owl/id>
- D1 §20　<https://www.birdnote.org/podcasts/birdnote-daily/great-horned-owl-menu>
- D1 §20　<https://birdfact.com/birds/great-horned-owl>
- D1 §20　<https://www.audubon.org/field-guide/bird/great-horned-owl>
- D1 §21、D2 §17、D2 §24　<https://www.famitsu.com/news/201807/19160741.html>
- D1 §21　<https://www.famitsu.com/article/202501/29959>
- D1 §21　<https://qrius.si.edu/browse/object/10026771>
- D1 §21　<https://nationalzoo.si.edu/animals/la-plata-three-banded-armadillo>
- D1 §21　<https://biokids.umich.edu/critters/Dasypus_novemcinctus/>
- D1 §24、D2 §22　<https://github.com/zoiteki/shiren-1/blob/HEAD/content/images/screenshots/f12.png>
- D1 §25　<https://github.com/zoiteki/shiren-1/blob/HEAD/content/images/screenshots/f17.png>
- D1 §29、D1 §31　<https://github.com/zoiteki/shiren-1/blob/main/content/images/screenshots/f17.png>
- D1 §31　<https://github.com/zoiteki/shiren-1/blob/main/content/images/screenshots/f8.png>
- D1 §32　<https://www.gamedeveloper.com/design/game-design-deep-dive-creating-the-striking-pixel-art-of-i-crawl-i->
- D1 §32、D1 §33、D1 §34、D2 §16、D2 §18、D8　<https://openretro.org/game/b40a0ce9-bbed-4d24-8729-a047b3bb3bfa>
- D1 §32、D1 §34　<https://dengekionline.com/elem/000/001/167/1167761/>
- D1 §33　<https://alfabetajuega.com/guia/guia-completa-de-terraria-consejos-y-todo-lo-que-debes-saber/guia-de-pociones-en-terraria-cuales-son-y-como-prepararlas>
- D1 §33　<https://terraria.wiki.gg/wiki/Recovery_potions>
- D1 §36　<https://www.slynyrd.com/blog/2023/5/22/pixelblog-44-top-down-trees>
- D1 §36、D2 §15　<https://saint11.art/blog/3d-ref/>
- D1 §36、D2 §20　<https://saint11.art/blog/consistency/>
- D1 §37、D1 §47、D1 §48、D1 §56　<https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation>
- D1 §37　<https://www.slynyrd.com/blog/2025/7/28/pixelblog-57-knights-monsters-amp-castles>
- D1 §37、D2 §12　<https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation>
- D1 §38　<https://github.com/themanaworld/evol-client-data/tree/master/graphics/items/equipment/shields>
- D1 §38　<https://github.com/themanaworld/evol-client-data/blob/master/LICENSE>
- D1 §43　<https://itch.io/t/2176027/pixel-tutorial-metal-surfaces>
- D1 §43、D2 §20　<https://www.slynyrd.com/blog/2018/2/15/pixelblog-2-texture>
- D1 §44　<https://www.worldcooperage.com/the-anatomy-of-a-wine-barrel/>
- D1 §44　<https://smws.com.au/anatomy-of-a-cask/>
- D1 §44　<https://help.steampowered.com/ja/faqs/view/0688-7692-4D5A-1935>
- D1 §45　<https://github.com/watabou/pixel-dungeon/blob/master/assets/items.png>
- D1 §45　<https://github.com/watabou/pixel-dungeon/blob/master/src/com/watabou/pixeldungeon/sprites/ItemSpriteSheet.java>
- D1 §45、D1 §47、D1 §48、D1 §56、D1 §57　<https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites>
- D1 §45　<https://www.gamedeveloper.com/art/in-depth-how-valve-makes-art-to-enhance-gameplay>
- D1 §46　<https://www.spriters-resource.com/snes/starocean/asset/37763/page-1/>
- D1 §46、D8　<https://www.spriters-resource.com/snes/starocean/asset/509100/page-1/>
- D1 §46　<https://www.spriters-resource.com/psp/staroceanfirstdeparture/page-1/>
- D1 §46　<https://shrines.rpgclassics.com/snes/so1/armor.shtml>
- D1 §46　<https://cgworld.jp/article/202404-so2r-1.html>
- D1 §54　<https://tbossuet.fr/en/our-range-of-products/brand-new-barrels/>
- D1 §54　<https://www.tonnellerie-billon.com/en/our-range.html>
- D1 §56　<https://www.proko.com/course-lesson/human-proportions-average-figure/>
- D1 §56　<https://www.clipstudio.net/how-to-draw/archives/155423>
- D1 §56、D1 §57　<https://www.slynyrd.com/blog/2024/3/25/pixelblog-49-realistic-human-anatomy>
- D1 §56　<https://commons.wikimedia.org/wiki/File:Clothed_human_male_front.jpg>
- D1 §56　<https://www.nintendoblast.com.br/2015/10/blast-from-japan-star-ocean-snes.html>
- D1 §57、D12　<https://github.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System/blob/master/Named_Snaps/Fushigi%20no%20Dungeon%202%20-%20Fuurai%20no%20Shiren%20(Japan).png>
- D1 §57、D12　<https://github.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System/blob/master/Named_Snaps/Star%20Ocean%20(Japan).png>
- D1 §57、D12　<https://github.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System/blob/master/Named_Snaps/Tales%20of%20Phantasia%20(Japan).png>
- D1 §57、D2 §14、D2 §20、D8　<https://pixeljoint.com/forum/forum_posts.asp?TID=11299>
- D1 §57、D2 §12、D7　<https://derekyu.com/makegames/pixelart.html>
- D1 §60、D1 §72　<https://www.spriters-resource.com/playstation/talesofphan/asset/32430/>
- D1 §60　<https://www.spriters-resource.com/playstation/talesofphan/asset/33178/>
- D1 §72　<https://www.spriters-resource.com/snes/tornekonodaiboukenfushiginodungeon/asset/277370/>
- D1 §72　<https://www.spriters-resource.com/snes/starocean/asset/508405/>
- D1 §75　<https://www.gamingalexandria.com/highquality/sfc/Star%20Ocean/Star%20Ocean%20-%20Manual.pdf>
- D1 §76　<https://tasvideos.org/993S>
- D1 §76　<https://archive.org/details/SnesStarOceanjpnIn15313.43ByFuzi2>
- D1 §78　<https://www.spriters-resource.com/playstation/talesofphan/asset/>
- D1 §85、D14　<https://x.com/nabe_ai_dev_pt/status/2134499594671366246>
- D1 §86、D15　<https://x.com/cayden970207/status/2133619534431232369>
- D2 §10　<https://www.pixellab.ai/image-to-pixel-art>
- D2 §10　<https://www.pixellab.ai/landing/image-to-pixel-art/scene-pixel-photo.webp>
- D2 §10　<https://www.pixellab.ai/landing/image-to-pixel-art/scene-pixel.png>
- D2 §10　<https://www.pixellab.ai/docs/guides/rotating-a-character>
- D2 §10　<https://www.pixellab.ai/docs/guides/rotating-a-character/pirate_south.png>
- D2 §10　<https://www.pixellab.ai/docs/guides/rotating-a-character/pirate-south-east.png>
- D2 §10　<https://www.pixellab.ai/docs/tools/resize>
- D2 §10　<https://www.pixellab.ai/docs/tools/image-to-image-depth>
- D2 §10　<https://www.pixellab.ai/docs/options/guidance>
- D2 §10　<https://www.pixellab.ai/docs/tools/inpaint>
- D2 §12　<https://www.slynyrd.com/blog?offset=1759592820297>
- D2 §12　<https://news.denfaminicogamer.jp/kikakuthetower/dotter-taidan/2>
- D2 §12　<https://news.denfaminicogamer.jp/kikakuthetower/dotter-taidan/3>
- D2 §13　<https://jp.pinterest.com/pin/330029478933918821/>
- D2 §13　<https://www.pinterest.com/ideas/pixel-art-tutorial/949272606229/>
- D2 §13　<https://note.com/nue_dotter/n/n6eff882f91bb>
- D2 §13　<https://note.com/nkonote913/n/nacfc79827f0d>
- D2 §13　<https://note.com/chacosense/n/nef8527577208>
- D2 §13　<https://thepixel-mag.jp/topics/techniques-for-dotters/>
- D2 §14　<https://note.com/hpnm/n/n412c4e0bd3df>
- D2 §14　<https://itch.io/t/2755899/pixel-tutorial-swords>
- D2 §14　<https://moshi-nara.com/20572/>
- D2 §14　<https://www.slynyrd.com/blog/2020/7/28/pixelblog-29-anime-faces-and-hair>
- D2 §15　<https://note.com/yossign/n/ne31044a859fb>
- D2 §15、D8　<https://saint11.art/pixel_art_articles/article5/>
- D2 §16、D2 §18　<https://www.uvlist.net/groups/info/shiren>
- D2 §16、D2 §17、D2 §18、D2 §19、D7、D11 §5　<https://mysterydungeonwiki.com/wiki/Category:Shiren_1_SFC_Monster_Sprites>
- D2 §16、D8　<https://www.spriters-resource.com/snes/mysterydungeonshirenthewandererjpn/asset/603624/>
- D2 §17　<https://mysterydungeonwiki.com/wiki/Meta:Shiren_1_DS_Source_Book_Special_Interview:_Koichi_Nakamura>
- D2 §17　<https://www.famitsu.com/news/201406/08054671.html>
- D2 §17、D2 §18　<https://milutkalik.blog31.fc2.com/blog-entry-258.html>
- D2 §17　<https://zapanet.info/shiren/db-sfc-monster.html>
- D2 §17　<https://onwagames.com/shiren-the-wanderer/shiren1-monster-list/>
- D2 §17、D2 §19　<https://mysterydungeonwiki.com/wiki/Shiren_1_SFC:Mamel_Family>
- D2 §18　<https://snes.nesdev.org/wiki/Sprites>
- D2 §18　<https://www.ndw.jp/shiren6-interview-250509-01/>
- D2 §18　<https://automaton-media.com/articles/interviewsjp/20231122-273067/>
- D2 §18　<https://superfamicom.org/info/fushigi-no-dungeon-2-furai-no-shiren>
- D2 §19、D11 §5　<https://mobile.mysterydungeonwiki.com/wiki/Shiren_1_SFC:List_of_Monsters>
- D2 §19　<https://mobile.mysterydungeonwiki.com/wiki/Category:Shiren_1_SFC_Monster_Art>
- D2 §19　<https://mobile.mysterydungeonwiki.com/wiki/Gallery:Shiren_the_Wanderer_(series)_Mamels>
- D2 §19　<https://mysterydungeonwiki.com/wiki/Shiren_1_SFC:Gaze_Family>
- D2 §19　<https://mysterydungeonwiki.com/wiki/Shiren_1_SFC:Cell_Armor_Family>
- D2 §19　<https://mobile.mysterydungeonwiki.com/wiki/Shiren_1_SFC:Ghost_Radish_Family>
- D2 §19　<https://mysterydungeonwiki.com/wiki/Shiren_1_SFC:Dragon_Family>
- D2 §19　<https://mysterydungeonwiki.com/images/d/d2/Shiren_1_SFC_Source_Book_-_Green_Slime.png>
- D2 §20　<https://www.slynyrd.com/blog/2019/9/18/pixelblog-21-top-down-objects>
- D2 §20　<https://www.slynyrd.com/blog?offset=1585271160210>
- D2 §21　<https://www.derekyu.com/makegames/pixelart.html>
- D2 §22　<https://github.com/zoiteki/shiren-1>
- D2 §22　<https://github.com/zoiteki/shiren-1/blob/HEAD/content/images/screenshots/f1.png>
- D2 §22　<https://github.com/zoiteki/shiren-1/blob/HEAD/content/images/screenshots/bamboovillage.png>
- D7、D11 §5　<https://www.spriters-resource.com/snes/starocean/>
- D7、D11 §5　<https://www.spriters-resource.com/playstation/valkyrieprofile/>
- D7、D11 §5　<https://www.spriters-resource.com/snes/mysterydungeonshirenthewandererjpn/>
- D7、D11 §5　<https://mysterydungeonwiki.com/wiki/Meta:Shiren_the_Wanderer_(series)_Monster_Sprite_Sheets>
- D7　<https://gfx.cs.princeton.edu/gfx/pubs/Gerstner_2012_PIA/index.php>
- D7　<https://www.sciencedirect.com/science/article/abs/pii/S0097849313000046>
- D7　<https://pubmed.ncbi.nlm.nih.gov/1495405/>
- D8　<https://gfx.cs.princeton.edu/pubs/Gerstner_2012_PIA/>
- D8　<https://diglib.eg.org/items/3468d785-2fb6-498f-8947-e1fc587f6675>
- D8　<https://www.spriters-resource.com/snes/talephantasia/asset/281687/>
- D8　<https://tips.clip-studio.com/ja-jp/articles/10901?org=1>
- D8　<https://tips.clip-studio.com/en-us/articles/2964>
- D9 §3　<https://ninjin-man.github.io/shiren-extended/sword_studio/sword_studio.html>
- D10 §1　<https://github.com/ninjin-man/shiren-extended/blob/main/shiren_sfc_reference_viewer.html>
- D10 §1　<https://ninjin-man.github.io/shiren-extended/shiren_sfc_reference_viewer.html>
- D10 §9　<https://ninjin-man.github.io/shiren-extended/shiren_sfc_reference_viewer.html?v=63>
- D10 §10　<https://ninjin-man.github.io/shiren-extended/shiren_sfc_reference_viewer.html?v=64>
- D10 §11　<https://ninjin-man.github.io/shiren-extended/shiren_sfc_reference_viewer.html?v=66>
- D10 §12　<https://ninjin-man.github.io/shiren-extended/assets/monsters/hedoro_v2/>
- D10 §13　<https://ninjin-man.github.io/shiren-extended/assets/tools/pixelizer_b_v1/>
- D13 §8　<https://x.com/Cayden970207>
- D13 §8、D15　<https://github.com/cayden970207/nb3-pixel-character-craft>
- D13 §8　<https://github.com/cayden970207/nb3-pixel-character-craft/blob/main/SKILL.md>
- D13 §8　<https://github.com/cayden970207/nb3-pixel-character-craft/blob/main/tools/build_mannequin_library.py>
- D13 §8　<https://github.com/cayden970207/nb3-pixel-character-craft/blob/main/tools/build_side2_mannequins.py>
- D13 §8　<https://github.com/cayden970207/nb3-pixel-character-craft/blob/main/tools/extract_nb3_strip.py>
- D13 §8　<https://github.com/cayden970207/nb3-pixel-character-craft/blob/main/tools/stabilize_strip.py>
- D14　<https://github.com/na-bey/gait-motion>
- D15　<https://github.com/cayden970207/nb3-pixel-scene-craft>
- D15　<https://github.com/cayden970207/pixel-barista>
- D15　<https://github.com/cayden970207/pixel-water-and-25d-layers>
