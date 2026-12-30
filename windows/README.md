# Windows 桌宠

这里提供桌宠的实现源码，供想在 Windows 上自行编译的玩家使用。直接打开仓库根目录的 `index.html` 仍然能玩原来的网页版。

## 怎么玩

编译后把程序和仓库根目录的 `index.html` 放在同一个文件夹里。

- 小冻取好名字后，关掉冰箱等面板。按 `D` 让它跟着电脑播放的声音动，或把它拖到屋外的天空安静陪伴。小屋会最小化，桌面上只留下小冻。
- 按 `D` 外出后，点一下桌宠再按 `R` 可以暂停或恢复律动。小喇叭亮绿表示正在跟随，红色表示已暂停或设备不可用。这个开关在本次运行期间有效。
- 按住小冻可以拖动。松手后它会留在原地，周围的透明区域可以点到下面的窗口。
- 双击小冻回家，或在小冻获得焦点后按 `D` 或 `Esc`。长按 5 秒可以看名字。
- 启动时加上 `--demo` 即可试玩。首次试玩会直接领养桃冻，之后用同一参数启动会继续上次的试玩进度。试玩和正常领养使用独立存档。

## 音乐律动

鼓点重时，小冻会先压低身子再弹起，落地后轻轻回弹。轻拍带动横摆，中频带动嘴形，高频会让它眨眼、动耳朵。按住、拖动或显示名字时，它会停下舞步。没有声音时恢复日常动作。

只有按 `D` 并成功显示桌宠后，程序才会通过 WASAPI 回环读取 Windows 默认播放设备的混音。视频、语音和通知声也可能触发动效。程序在本机计算低、中、高频和总音量，只把这四个强度值交给本地页面绘制。它不打开麦克风，不录屏，不保存或上传音频。请使用本仓库随附的 `index.html`。

按 `R` 暂停、召回小冻或退出程序会停止读取播放设备。设备不可用时，小冻仍可正常外出，程序会尝试重新连接。如果希望全程不读取声音，请拖出小冻。这次外出中按 `R` 也不会启动声音分析。

## 自行编译

适用于 Windows x64。需要 Visual Studio 的 C++ 桌面开发工具（含 MSVC 和 Windows SDK），以及 [WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。

1. 从 NuGet 获取 [Microsoft.Web.WebView2 1.0.4443.33](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4443.33)，把开发包解压到单独的文件夹。下文把解压后包含 `build` 目录的位置记为 `WV2`。
2. 打开 Visual Studio 的 **x64 Native Tools Command Prompt**，进入一个空的输出目录。将下面的 `SRC` 和 `WV2` 改成本机的仓库根目录和开发包目录。
3. 执行下面的编译命令，再将仓库根目录的 `index.html` 复制到输出目录。启动生成的 OneJellyLite 即可。

```text
set "SRC=D:\hzmdong"
set "WV2=D:\SDK\WebView2"
cl /nologo /std:c++17 /utf-8 /O1 /EHsc /MT /DUNICODE /D_UNICODE /DNDEBUG /W3 /Gy /guard:cf /I"%WV2%\build\native\include" /FeOneJellyLite "%SRC%\windows\main.cpp" /link /SUBSYSTEM:WINDOWS /OPT:REF /OPT:ICF /DYNAMICBASE /NXCOMPAT /guard:cf "%WV2%\build\native\x64\WebView2LoaderStatic.lib" user32.lib gdi32.lib shell32.lib shlwapi.lib ole32.lib oleaut32.lib uuid.lib version.lib advapi32.lib
```

编译时只链接本地开发包。若自行分发编译结果，请同时保留开发包中的 `LICENSE.txt` 和 `NOTICE.txt`。

## 源码结构

| 文件 | 用途 |
| --- | --- |
| `main.cpp` | 创建小屋窗口，读取同目录的 HTML，管理程序启动和退出 |
| `browser.h` | 初始化 WebView2，限制页面跳转，处理小屋和桌宠间的消息 |
| `bridge.h` | 内嵌的 JavaScript 源码，调用原网页的小冻绘制、计时和出门逻辑 |
| `pet.h` | 绘制透明置顶窗口，处理鼠标拖动、长按和召回 |
| `audio.h` | 仅在律动开启时用后台线程分析默认播放设备，处理静音和设备切换 |
| `rhythm.h` | 内嵌的律动算法，用频段强度、起音和节拍间隔计算姿势与表情 |

正常进度保存在 `%LOCALAPPDATA%\OneJellyLite\Profile`，试玩使用 `%LOCALAPPDATA%\OneJellyLite\Preview`。它们和浏览器版的存档分开。程序只在自己的窗口处理快捷键，无需注册全局热键。

本实现使用《一颗小冻》2.12.8 的页面接口。如果后续修改了网页里的小窗函数或绘制接口，请同步检查 `bridge.h`。
