# WorthMatch ABTI v2 主动物测试 MVP

这是一个独立的 V2 静态 MVP，只做“主动物大类”测试，不做具体品种细分。

原 MVP 保留在：

```text
/Users/leo/Desktop/worthmatch/dazi-animal-ti
```

本工程目录：

```text
/Users/leo/Desktop/worthmatch/dazi-animal-mainclass-v2
```

## 当前内容

| 文件/目录 | 说明 |
| --- | --- |
| `index.html` | 单页测试页面 |
| `styles.css` | V2 页面样式 |
| `app.js` | 答题交互、评分器、结果页 |
| `data/animal_catalog_v2.json` | 28 个主动物、层级、先验、10 维原型 |
| `data/question_bank_v2.json` | 36 道核心题 + 8 道场景题 |
| `data/scoring_config_v2.json` | 维度权重、场景微调、低权重动物策略 |
| `data/subtype_bank_v2.json` | 10 个开放主类的模拟注册后细分题库，共 100 道题 |
| `scripts/process_visual_assets.js` | 从生图拼版重新裁剪题图和低多边形细分类 hero，保证可复现 |
| `assets/animals/transparent/` | 28 个动物 x 5 姿势透明图 |
| `assets/home_orbit/transparent/` | 首页动物 orbit 的独立规范裁剪图，不改原始动物资产 |
| `assets/main_scenes/highres_source/` | 11 张 2x2 高清主类题图源，每组 4 张 |
| `assets/main_scenes/transparent/` | 44 张主类题图，逐题映射 MQ01-MQ44 |
| `assets/subtype_family_scenes/highres_source/` | 25 张 2x2 高清细分题图源，每组 4 张 |
| `assets/subtype_family_scenes/transparent/` | 10 个开放主类 x 10 张专属细分题图 |
| `assets/subtype_heroes/transparent/` | 51 张低多边形实体感细分小类 hero 图 |
| `assets/generated_reference/` | 生图 sheet 原图和抽样检查图 |

## 动物池

V2 目前有 26 个主动物：

- S：猫、犬
- A：兔、马、羊、牛、熊、企鹅、鸟鸟
- B：狐、鹿、松鼠、水獭、猫头鹰、鹰、狼、海豚、鲸、仓鼠
- C：刺猬、羊驼、水豚、雪貂、狮子、老虎、小猪

当前结果只到主类，例如：

```text
猫系主调，带一点兔系和猫头鹰系气质
```

不会输出：

```text
布偶猫型
```

品种只作为注册后的二阶段延展方向保存在动物目录里。

## 细分测试模拟

主结果页点击“继续细分测试”后，会进入一个假的登录页，然后进入细分测试中心。

当前细分测试是聚焦模拟版：

- 只开放猫、犬、兔、马、羊、牛、熊、企鹅、鸟鸟、狐。
- 低频或当前不适合硬拆的动物会显示“暂不开放细分”，保留主类结果。
- 开放主类各有 10 道动物专属题，不再套用同一套通用题。
- 小类命名使用俗名/可爱名，例如“布偶”“金毛”“小蓝企鹅”，不再加“型”。
- 细分中心可以展开查看全部 100 道开放题。
- 这些细分题不会影响第一阶段主动物结果。

这部分用于验证“注册后继续测”的产品路径，不代表最终细分量表已经完全定稿。

## 本地运行

```bash
cd /Users/leo/Desktop/worthmatch/dazi-animal-mainclass-v2
python3 -m http.server 8772 --bind 127.0.0.1
```

打开：

```text
http://127.0.0.1:8772/
```

## 资产说明

旧 16 动物直接复制自：

```text
/Users/leo/Desktop/worthmatch/dazi-animal-ti/assets/animals_v2/transparent
```

新增 12 动物来自一次生图 sheet，并裁成 hero 图。当前为了快速跑通 MVP，新增动物的 `happy/thinking/active/mini` 暂时复用 hero 裁图。后续如果进入精修，应按旧资产规范补齐 5 姿势。

新增动物：

```text
horse
sheep
cow
bird
hamster
capybara
ferret
lion
tiger
pig
```

主类测试已改为 11 张 2x2 高清 sheet，并裁成 44 张逐题图片：

```text
assets/main_scenes/transparent/MQ01_transparent.png
...
assets/main_scenes/transparent/MQ44_transparent.png
```

细分测试已改为 25 张 2x2 高清 sheet，并裁成 100 张专属题图：

```text
assets/subtype_family_scenes/transparent/cat_SQ01_transparent.png
...
assets/subtype_family_scenes/transparent/fox_SQ10_transparent.png
```

细分小类 hero 图已重做为低多边形实体玩具风格，保存为：

```text
assets/subtype_heroes/transparent/cat_ragdoll_hero_transparent.png
...
assets/subtype_heroes/transparent/fox_silver_fox_hero_transparent.png
```
