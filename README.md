# Beyond the Blue ｜ 向着更远的地方

<p align="center">
  <img src="./Beyond_the_Blue_Cover.png" alt="Beyond the Blue — 向着更远的地方" width="100%" />
</p>

<p align="center">
  <b>单文件离线 WebGL 2 夏日海上列车交互场景 &amp; 1080p 60fps 电影级预告短片</b><br/>
  A single-file offline WebGL 2 seaside railway experience &amp; 60fps cinematic short film
</p>

<p align="center">
  <a href="https://quasarforge-boy.github.io/beyond-the-blue/"><b>▶ 在线立即体验 (GitHub Pages)</b></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/QuasarForge-boy/beyond-the-blue/releases/tag/v1.0.0"><b>⬇ 下载 1080p 60fps 高码率原片 (Release v1.0.0)</b></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://www.bilibili.com/video/BV1gUyFz1E7W"><b>🎬 提示词原作者原视频 (B站 BV1gUyFz1E7W)</b></a>
</p>

---

## 致谢与原作者署名 · Credits & Inspiration

> 本交互场景源自对 **GPT-6.3 Astra** 前端 3D 实时渲染能力的复现与二次影视剪辑展示。
>
> - **提示词 / 创意原作者**：B站 UP 主 **卡尔维诺爱吃面**
> - **原视频传送门**：[《6.3Astra真的进入大前端时代了！》— Bilibili `BV1gUyFz1E7W`](https://www.bilibili.com/video/BV1gUyFz1E7W)
> - **场景生成模型**：`GPT-6.3 Astra`
> - 原作者简介摘录：
>   > 「你现在看到的每一帧，都是一个可以自由探索的 HTML 网页。建模、渲染、运镜、录制、卡点、剪辑，全部由 GPT-6.3 Astra 自主完成。而我在整个项目中提供的最重要的技术指导是——『我觉得这个海还不够灵动。』」

---

## 45 秒电影预告短片 · Cinematic Short Film

基于本场景 Three.js 源码构建独立逐帧锁时钟导演渲染管线（`1.25×` 超采样抗锯齿 + 4K 阴影 + 恒定 `60 fps`），结合复刻自原版 [`studio/sound.js`](./studio/sound.js) 的帧同步立体声海浪/铁轨过缝环境音与原创 96 BPM D 大调夏日钢琴弦乐配乐，剪辑成 8 镜 45 秒电影预告短片：

- **仓库轻量预览版（1080p 60fps，27 MB）**：[`assets/Beyond_the_Blue_Preview_1080p60.mp4`](./assets/Beyond_the_Blue_Preview_1080p60.mp4)
- **满血高码率母带（1080p 60fps，25 Mbps，137 MB）**：前往 [GitHub Release `v1.0.0`](https://github.com/QuasarForge-boy/beyond-the-blue/releases/tag/v1.0.0) 下载 `Beyond_the_Blue_Movie_1080p60.mp4`

| 时段 | 镜头 | 画面内容 |
| --- | --- | --- |
| `00:00 – 07:50` | 开篇启程 | 盛夏五彩花海山坡、跨海石拱桥、红白复古电车与白色灯塔小岛，晴空浮现主标题 |
| `07:50 – 12:50` | 贴海追车 | 低空海面仰拍，贴近“青海 SEASIDE”车头铭牌与受电弓滑过全列三节车厢 |
| `12:50 – 18:75` | 车厢窗景 | 96 BPM 硬切入 2 号车厢：特写窗台“夏蜜柑汽水”与“潮見→青海 一日乗車券”，抬镜望向窗外白色灯塔 |
| `18:75 – 23:75` | 车厢纵深 | 复古木饰车厢走廊漫游，蓝绿绒布座椅、摇曳吊环，窗外海港红瓦小镇渐近 |
| `23:75 – 28:75` | 海港小镇 | 飞出车窗全景巡礼海湾红瓦小镇、木栈码头与飘扬红旗 |
| `28:75 – 33:75` | 风车花岬 | 低贴盛夏野花岬角，三座红尖大风车同步转动与电车同框 |
| `33:75 – 38:75` | 跨海长虹 | 高空大弧线航拍俯冲，无垠翡翠渐层海面与盘旋海鸥 |
| `38:75 – 45:00` | 驶向蔚蓝 | 花海山坡目送电车驶向海天彼方，晴空落版致谢原作者与 GPT-6.3 Astra |

---

## 画面一览 · Visual Showcase

| 车厢窗景 · 汽水、车票与灯塔 | 车厢内部 · 蓝绿座椅与走廊 |
| :---: | :---: |
| ![车厢窗景](./assets/preview_window.jpg) | ![车厢内部](./assets/preview_cabin.jpg) |

<p align="center">
  <img src="./assets/preview_series.jpg" alt="沿线多视角海岸与岛屿风光" width="100%" />
</p>

---

## 在线游览与本地运行 · Play & Controls

### 方式一：浏览器直接在线游览
打开 [https://quasarforge-boy.github.io/beyond-the-blue/](https://quasarforge-boy.github.io/beyond-the-blue/)（需要支持 WebGL 2 与硬件加速的现代浏览器）。

### 方式二：下载单文件离线打开
直接下载仓库根目录的 [`Beyond the Blue.html`](./Beyond%20the%20Blue.html)（约 1.2 MB，全部 Three.js 逻辑、着色器、天空纹理与 WebAudio 合成声均已内联，完全零外链依赖），双击用浏览器打开即可。

### 交互快捷键
- `1` / `2` / `3` / `4`：切换视角（跟随列车 / 车厢视角 / 电影模式 / 自由探索）
- `空格`：暂停 / 继续列车运行
- `M`：开启 / 关闭 WebAudio 实时合成海浪与铁轨环境声
- `H`：隐藏 / 显示界面（纯净观景模式）
- `P`：拍下当前画面的高清 PNG 风景照
- `F`：进入 / 退出全屏
- 鼠标拖拽旋转镜头、滚轮缩放；自由探索模式下支持 `W A S D` 移动、`Q / E` 升降、`Shift` 加速

---

## 项目目录与源码构建 · Repository Layout

```text
.
├── index.html                                  # GitHub Pages 在线入口（与单文件版一致）
├── Beyond the Blue.html                        # 单文件离线可运行交互网页
├── Beyond_the_Blue_Cover.png                   # 1080p 无损封面图
├── assets/
│   ├── Beyond_the_Blue_Preview_1080p60.mp4     # 1080p 60fps 轻量网页预览短片
│   ├── preview_window.jpg                      # 车厢窗景截图
│   ├── preview_cabin.jpg                       # 车厢内景截图
│   └── preview_series.jpg                      # 沿线全视角拼图
└── studio/                                     # 原始 Three.js 场景与打包源码
    ├── main.js                                 # 场景装配、镜头模式、交互控制
    ├── sea.js                                  # 自定义 GLSL 碧海波光、浅滩与岛屿倒影着色器
    ├── coast.js                                # 10 处夏日花海岬角与实例化风动草花系统
    ├── train.js                                # 三节复古红白电车、车厢内景与 Canvas 车票/汽水贴图
    ├── world.js                                # 跨海石拱桥、灯塔岛、海港小镇、风车岛、帆船与海鸥
    ├── sound.js                                # WebAudio 实时程序化海浪、电机与过轨声合成
    ├── sky.webp / clouds.cpp / sky.py          # 体积云天空穹顶资源与生成代码
    ├── template.html & build.cjs               # esbuild 单文件打包配置
    └── package.json
```

如需从 `studio/` 重新打包单文件 HTML：

```bash
cd studio
npm install
node build.cjs
```

---

## License & Notice

- 原始 Three.js 引擎遵循 MIT 协议（详见单文件末尾许可证声明）。
- 场景创意、核心提示词与灵感归属原作者 **B站 @卡尔维诺爱吃面**（[`BV1gUyFz1E7W`](https://www.bilibili.com/video/BV1gUyFz1E7W)），本仓库用于技术展示与致敬分享。
