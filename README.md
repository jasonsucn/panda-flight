# 逐风号 · 熊猫飞行日记

64 秒循环的实时飞行动画。双击 [Panda-Flight.html](<Panda-Flight.html>)，在支持 WebGL 2 的现代浏览器中播放。成品可单独复制到其他目录或电脑，不需要联网、安装依赖或启动服务器。建议横屏观看并开启浏览器图形加速。软件渲染设备会自动缩减播放时的内部画布，暂停可查看更高清的画面。

## 观看

移动鼠标或轻触画面可唤出右下角控件。默认自动播放、静音。音效需要用户操作后开启。

| 按键 | 操作 |
| --- | --- |
| 空格 | 暂停或继续 |
| M | 开关合成配乐、风声和引擎声 |
| F | 切换全屏，取决于浏览器支持 |
| ← / → | 后退或前进 5 秒 |
| Shift + ← / → | 后退或前进 0.1 秒 |
| Home | 回到开场 |

## 重建

运行环境为 Node.js 18 或更新的版本。只用 Node 内置模块，无需 npm 安装。

```sh
node build.mjs
node build.mjs --check
node checks/framing.mjs
```

第一行按 [dev.html](<dev.html>) 的加载顺序合并 [src](<src/>) 中的 JavaScript 和 CSS，剔除开发检测脚本，生成 [Panda-Flight.html](<Panda-Flight.html>)。第二行检查字节一致性，第三行按 0.1 秒间隔在四种画幅上采样模型投影，检测主体出画。

## 调试

可直接打开 [dev.html](<dev.html>)，也可在项目目录运行 `python -m http.server 8196 --bind 127.0.0.1` 后使用下面的地址。调试页采用外链脚本。验收页面统计资源请求时请使用本地 HTTP 服务。

| 地址 | 作用 |
| --- | --- |
| `http://127.0.0.1:8196/dev.html?inspect` | 实时显示几何数据、中心像素与前 30 帧的速度 |
| `http://127.0.0.1:8196/dev.html?still&clean&t=3.56` | 定格招手镜头并隐藏控件 |
| `http://127.0.0.1:8196/dev.html?still&clean&t=21.4` | 定格滚转镜头 |
| `http://127.0.0.1:8196/dev.html?still&clean&t=39` | 定格晚霞镜头 |
| `http://127.0.0.1:8196/checks/verify.html` | 以 390 × 844 视口加载成品并检查资源请求和 WebGL 状态 |

## 源码导航

| 模块 | 职责 |
| --- | --- |
| [core.js](<src/core.js>) | 向量、矩阵、可重复随机序列及色彩工具 |
| [studio.js](<src/studio.js>)、[light.js](<src/light.js>) | 参数曲面、网格批次、透视投影、阴影图与材质着色器 |
| [enamel.js](<src/enamel.js>)、[airframe.js](<src/airframe.js>) | 涂装图集、机身、机翼、尾翼、发动机和螺旋桨 |
| [aviator.js](<src/aviator.js>) | 熊猫、护目镜、挥爪、眨眼、转头和飘动围巾 |
| [weather.js](<src/weather.js>)、[islands.js](<src/islands.js>) | 程序化积云、卷云、浮岛、热气球和灯塔 |
| [horizon.js](<src/horizon.js>) | 多层视差、日落、星环、气流和翼尖凝结尾迹 |
| [choreography.js](<src/choreography.js>) | 循环插值相机及飞行动作 |
| [score.js](<src/score.js>) | Web Audio 合成乐器、32 小节乐谱和环境声 |
| [player.js](<src/player.js>)、[screen.css](<src/screen.css>) | 播放时钟、控件和自适应分辨率 |

全部模型、纹理、环境与声音均由代码生成。浏览器实机预览图仅供查看，动画不读取该图。
