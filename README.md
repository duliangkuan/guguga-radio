<h1 align="center">咕咕嘎嘎 · 怪叫放送站</h1>
<p align="center">把三十一种怪声扔进一个浏览器，让它们合奏，再把满屏乱蹦的现场带走。</p>
<p align="center"><img alt="License MIT" src="https://img.shields.io/badge/code-MIT-b7f24d"> <img alt="Web Audio API" src="https://img.shields.io/badge/audio-Web_Audio-bc96ef"> <img alt="No build step" src="https://img.shields.io/badge/build-none-ffadc7"></p>
<p align="center"><a href="https://guguga-noise-club-x7p.tillfransquim.chatgpt.site">在线试玩</a> · <a href="#玩法">玩法</a> · <a href="#本地运行">本地运行</a> · <a href="#架构">架构</a> · <a href="#素材与许可">素材与许可</a></p>

## 玩法

点豆包姐、奶龙、乌萨奇或猫猫采样垫，让角色开麦并满屏反弹。数字键 1–9 触发当前分类的前九个采样，Esc 急停。

「发癫时刻」可以生成 0–300 秒的随机表演。猫猫接龙轮流接话，九重鬼畜切片变调，山谷对轰用左右声道和长混响，全员大乱炖从全台抽声。癫语与表情同步出现，“梅开九度”会带出九只猫。

**保存视频**。默认只播放。想保存时，先勾选「录制本场视频」再生成，每一场都可单独选择。生成时点「导出视频」，本场结束就会下载。也可以播完再点。网页在本机把弹跳轨迹、角色动画、癫语与立体声混音合成视频，无需麦克风或屏幕录制权限。浏览器优先选择 MP4，也可输出 WebM。保持页面在前台，切走会结束本场。0 秒模式生成一张会动的无声表情短片。

## 本地运行

需要 Python 3。克隆仓库后运行以下命令，在浏览器打开 http://localhost:8000。

```sh
git clone https://github.com/duliangkuan/guguga-radio.git
cd guguga-radio
python -m http.server 8000 --directory public
```

部署到 Vercel 时导入仓库，使用根目录的 vercel.json。静态发布目录是 public，无构建步骤。

## 架构

![怪叫放送站的音画与导出路径](docs/architecture.svg)

public/board.js 处理采样板和弹跳轨迹，mix.js 调度音符、癫语、声像与混响，film.js 从同一场演出的轨迹绘制视频帧，并从混音总线取得音轨。MediaRecorder 在浏览器内编码，录制内容不会上传。

## 素材与许可

[逐条素材来源](docs/sources.md) 列出网页采样与混搭画面。MIT 授权范围为本仓库原创程序代码。音视频、角色形象、表情包、衍生帧图和作者二维码保留各自权利归属。如需另作传播或商用，请核对相应权利人的授权。

## 🤝 关于作者

风云。欢迎通过 Issues 反馈浏览器兼容问题，也欢迎带上来源推荐下一只应该上麦的角色。

## 📱 公众号 · 个人微信 · 交流群 · 支持作者

<table><tr><th>公众号</th><th>个人微信</th><th>交流群</th><th>赞赏码</th></tr><tr><td><img src="assets/wechat_official_qr.png" width="180" alt="公众号二维码"></td><td><img src="assets/wechat_personal_qr.png" width="180" alt="个人微信二维码"></td><td><img src="assets/wechat_group_qr.png" width="180" alt="交流群二维码"></td><td><img src="assets/wechat_reward_qr.png" width="180" alt="赞赏码"></td></tr></table>

## 📜 License

原创代码使用 [MIT License](LICENSE)。
