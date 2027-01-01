# 《极其智能》代码索引

双击 index.html 即可运行。离线分发请保留根目录的 HTML、CSS、JS、SVG 和 data、game、ui 三个目录。没有构建步骤。

## 改哪里

| 需求 | 文件 |
| --- | --- |
| 页面结构、脚本加载顺序、样式 | index.html、game.css、desktop.css |
| 桌面、壁纸、任务栏、窗口切换 | ui/desktop.js |
| 终端日志、指令和提问 | ui/terminal.js |
| 开机、按钮绑定、弹窗和快捷键 | ui/start.js |
| 像素图标、终端仓鼠、动画 | ui/studio.js（原房间保留在 media/studio.js） |
| 主界面、敲键盘、训练进度条 | ui/dashboard.js |
| 语料来源、问题、词块 | data/corpus.js |
| 拼句、复读、语言阶段、对齐后的回答 | game/language.js |
| 读书、语料口味、训练和对齐 | game/training.js |
| 试吃、换种子、版本对照 | ui/tasting.js |
| 资源和价格、购物、商店界面 | game/economy.js、ui/shop.js |
| 版本快照、开源、发布会和部署 | game/versions.js、release.js |
| 能力与评测、成绩展示 | game/abilities.js、benchmark.js |
| 订单条件、收入、招聘界面 | game/orders.js、ui/orders.js |
| 插件、运营、经营面板 | game/community.js、game/operations.js、ui/business.js |
| 动态生成和收录、网友和互动量、刷手机 | game/news.js、circle.js、ui/phone.js |
| 公司概览和快讯滚动 | desk.js |
| 存档读写、新开局、导入导出 | game/state.js、ui/saves.js |
| 每秒结算、成就、教程 | game/clock.js、game/achievements.js、guide.js |

## 启动和验证

脚本按首页顺序共享作用域。函数可以引用后加载的定义，顶层立即执行的表达式只能使用已经加载的值。初始化和游戏计时器由 ui/start.js 启动。部分规则函数仍会刷新界面，换桌面时注意保留这些调用。

在仓库根目录运行 node tests/release.cjs。测试按首页顺序从磁盘加载脚本，使用模拟存档和控件。带 data-browser 标记的画布与启动脚本只检查语法。界面变动另用浏览器打开 index.html 验证，记得检查窄屏和刷新读档。
