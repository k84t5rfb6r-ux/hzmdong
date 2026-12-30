# 一颗小冻 · 存档 Mod

原版和旅行 DLC 使用同一个 save.js。Mod 负责长按入口、导出、读取和错误提示。房间、时间推进、自动存档和浏览器存储位置仍由游戏本身管理。无需服务器。

## 给玩家

没有 Mod 的原版在线玩家可以使用[原版导出助手](export.html)。请在原网址导出，不要把复制网页误认为复制进度。

- 已经装好的版本可以直接打开。长按番茄钟约 0.7 秒，选「导出」得到 JSON 文件，选「读取」接回旧存档。短按仍控制番茄钟。
- 给其他单文件版本安装时，打开 save-installer.html，选择游戏 HTML，下载新副本。原文件不变。安装器在本地处理，不上传、不执行所选文件。请只打开来源可信的游戏。
- 请保留原游戏和原存档备份。浏览器可能按本地文件路径隔离进度。网页更换域名、浏览器或设备时，也需要手动导出再读入。读取会替换当前进度。
- 如果原版网页尚未安装 Mod，安装新副本不一定能看到旧路径下的自动存档。不要因此删除旧文件或清除浏览器数据。
- 同一网站下的多个版本若使用同一个自动存档键，可能读写同一份进度。避免同时运行多个版本。导入其他版本之前先导出当前存档。

## 给修改版作者

允许同源外部脚本的 HTML 页面可把以下标签放在游戏主脚本之后、关闭 body 标签之前。原版的内容安全策略仅允许内联脚本，请用下面的安装器。保留 mods/save.js 文件。脚本通过页面的经典脚本环境访问游戏变量，按 700 毫秒长按番茄钟打开原有样式的菜单。重复加载会跳过。

    <script src="mods/save.js"></script>

也可在仓库根目录执行以下命令生成新副本。目标文件应为新文件。安装器只会嵌入存档脚本，原本使用的其他外部资源仍要保留。

    node tools/install-save.cjs 原游戏.html 新游戏.html
    node tools/install-save.cjs --installer save-installer.html

已在本项目原版 2.12.4、2.12.5、2.12.6、2.12.7、2.12.8 和旅行 DLC 上验证原生菜单、导出和读回。旧版内嵌存档界面请勿重复安装。其他修改版若保留原始 g、fresh、syncHouse、save、番茄钟命中名称 timer、指针状态和弹层绘图接口，可以尝试自动接入。只改贴图与数值的版本通常改动较少，安装器的接口检查不保证运行时兼容。

把状态藏在模块内部、替换了界面或调整了自动存档逻辑的版本可显式接入。加载以下脚本，再在能访问游戏状态的代码里调用 connect。手动模式不替换游戏函数，不接管手势。read 返回可序列化的状态，write 同步接收完整状态并负责校验、替换、保存与刷新。写入失败需抛出异常或返回 false，Mod 会尝试用写入前的快照恢复。

    <script src="mods/save.js" data-manual></script>

    const saves = window.HzmSave.connect({
      read: () => myGame.snapshot(),
      write: data => myGame.restoreAndPersist(data),
      validate: data => myGame.accepts(data),
      notify: (message, ok) => myGame.toast(message, ok)
    })
    exportButton.onclick = saves.download
    importButton.onclick = saves.choose

原生接入后可调用 HzmSave.open() 打开菜单。两种方式都提供 pack() 返回 JSON 字符串，load(text) 读入并返回是否成功。支持 hzmdong-save 第 1 版和包含 stage、layout 的原始存档。导入上限 8 MiB。导出保留完整数据，包括修改版增加的可序列化字段。其他游戏自己丢弃或改写的字段无法由 Mod 恢复。
