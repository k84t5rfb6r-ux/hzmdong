# 一颗小冻

纯静态网页，没有构建步骤。双击 `index.html` 就能玩，也可以直接放到 GitHub Pages。

## 代码结构

| 目录 | 内容 |
| --- | --- |
| `index.html` | 页面骨架，按顺序加载脚本 |
| `css/`、`assets/` | 样式、图标、背景音乐 |
| `js/engine/` | 像素绘图原语、贴图、声音 |
| `js/model/` | 游戏数据、生命规则、存档 |
| `js/art/` | 每样东西长什么样 |
| `js/world/` | 运行时状态、家具与物件的摆放、小冻和小球的行为 |
| `js/view/` | 光照、镜头、名牌，以及每帧合成画面 |
| `js/ui/` | 点击判定、手势、面板、出门小窗 |
| `js/actions/` | 点按和松手之后发生什么 |
| `js/main.js` | 主循环、多标签页同步、事件绑定 |

脚本是普通 `<script>`，共用一个全局作用域。没有用 ES module，因为浏览器不允许双击打开的本地页面加载 module。

- 新增文件后，要在 `index.html` 里按依赖顺序加一行；`js/main.js` 必须最后加载。
- `js/view/room-cache.js` 缓存不动的背景。背景里的画面如果用到新的状态，要把它加进 `backgroundKey()`，否则画面不会更新。
- 会被多个文件改写的全局状态主要在 `js/world/state.js`：`g` 会写入存档，其余只在当前页面有效。

## 端到端测试

```sh
npm install
npx playwright install chromium
npm test
BASE_URL=https://unbearablefate.github.io/hzmdong/ npm test   # 测线上页面
```
