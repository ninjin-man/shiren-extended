# 鍔工房

弧形・翼形・菱端の3系統を、共通の上下輪郭・面・中央金具の描画処理から生成する。幅3段階、反り3段階、厚み2段階で54形状。金属3種を含め162案。各系統の基準設定は、ユーザー評価済みの鍔単体3案の画素と一致する。

iPhoneでは guard_studio.html を開き、系統と寸法を選ぶ。「生成する」で設定範囲内の別形状を生成し、透過PNGを保存できる。「長押し保存用の画像」も使える。設計JSONで設定を保存・再読込できる。

## 再生成

Python 3、Pillow、NumPy、SciPyが必要。

```sh
python build.py
```

HTML、162枚の32×32透過PNG、比較画像とmetrics.jsonを出力する。形状と陰影はPythonで確定し、ブラウザは同じ色スロットを展開する。実行時の通信やAI推論は不要。

## 操作検証

PlaywrightとChromiumが必要。

```sh
CHROMIUM_EXECUTABLE=/path/to/chromium python check.py
```

全162案でPython/ブラウザの画素一致、PNG/JSON往復、ランダム生成、320/390/430px幅を検査する。

現段階は正面向きの鍔単体。剣全体への接続・斜め格子への配置は今後の対象。iPhone実機の保存・読込は未検証。
