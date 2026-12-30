# iHaveAPlan

**一个想法，众人实现。**

[首页](https://ihaveaplan.live/) · [提想法](https://ihaveaplan.live/#idea) · [软件广场](https://ihaveaplan.live/#apps) · [我的版本](https://ihaveaplan.live/#mine) · [版本演化](https://ihaveaplan.live/#tree) · [仓库动态](https://ihaveaplan.live/#activity)

你可以带着一个需求来，也可以先试用现成的软件，再提出改进建议。iHaveAPlan 沿用 OpenLive 的内部名称和 [lc6261/openlive-apps](https://github.com/lc6261/openlive-apps) 仓库。原有应用链接和浏览器中的个人版本继续可用。

## 提出想法，一起实现

1. 在[提想法](https://ihaveaplan.live/#idea)里写下谁遇到了什么问题，以及怎样算解决了它。若要改进已有工具，可以从应用顶部点击「为这款应用提想法」。
2. 没写完时可以在当前浏览器保存草稿。准备公开讨论时，前往 GitHub 核对内容并确认提交 Issue。仅保存草稿或打开 GitHub 页面不会发布想法。请勿填写密钥、私人联系方式或其他敏感信息。
3. 在 [GitHub Issues](https://github.com/lc6261/openlive-apps/issues) 补充使用场景、讨论方案或认领任务。完成改动后提交 [Pull Request](https://github.com/lc6261/openlive-apps/pulls)，附上验证步骤。
4. 在[版本演化](https://ihaveaplan.live/#tree)查看版本之间的关系，在[仓库动态](https://ihaveaplan.live/#activity)了解真实的 GitHub 仓库活动。

## 请 AI 编程助手参与

- 在[实时视图](https://ihaveaplan.live/#live)选中项目，点击「复制给 AI」。说明包含该项目的建议任务、实际源码入口和本地验收步骤。
- 在[参与开发](https://ihaveaplan.live/#activity)可自行填写任务，复制或下载专属 TXT。已在[发起想法](https://ihaveaplan.live/#idea)填写需求时，可直接点击「复制需求给 AI」。
- 也可以把[通用开发说明](studio/join.txt)交给能读写代码的助手。复制和下载在浏览器里完成，内容由你自行粘贴给助手。请先检查是否包含私人信息。

修改应保留在独立分支中。发布 Fork、提交 Pull Request 和部署都需要相应的仓库权限与授权。助手无法执行代码时，可以请它给出补丁和可复现的测试步骤。

## 体验协作演示

[首页](https://ihaveaplan.live/#live)使用 OpenLive 经典协作图。切换项目后，点击角色查看分工，点击消息里的模块编号查看演示代码。图内角色、进度、消息和校验都是模拟数据。实际开发进展请查看对应的 GitHub Issue 和 Pull Request。

- [任务看板](https://ihaveaplan.live/#board)展示演示模块、校验状态和分工。选中一行可以查看对应源码。
- [在线预览](https://ihaveaplan.live/#preview)在隔离环境中运行所选项目的演示版本，临时操作不会写入正式应用。点击「打开在线应用」可进入正式版。
- 在协作图中点击「定制版本」，可基于所选应用保存个人设置。也可在[软件广场](https://ihaveaplan.live/#apps)浏览和定制四款应用。

官网按需读取公开的提交、议题、拉取请求和 Fork，通常会缓存 10 分钟。GitHub 不可用时可能显示较早的数据，页面标有快照时间。协作图、看板和预览依赖官网同域的 `/openlive/` 只读演示服务及其界面组件。独立部署时默认显示软件广场，演示入口指向官网，项目动态直接读取 GitHub 公共接口。

## 使用软件广场

四款应用都能独立运行，无需安装依赖或配置 API 密钥。点击表中的应用名查看源码，点击体验链接直接使用。

| 应用 | 体验 | 可定制项 |
| --- | --- | --- |
| [PulseBoard](apps/pulse-kanban/index.html) | [任务看板](https://ihaveaplan.live/apps/pulse-kanban/) | 空白或示例看板 |
| [InkFlow Studio](apps/inkflow-md/index.html) | [Markdown 编辑器](https://ihaveaplan.live/apps/inkflow-md/) | 编辑字号 |
| [WaveLab Synth](apps/pixel-synth/index.html) | [节奏鼓机](https://ihaveaplan.live/apps/pixel-synth/) | 70–160 BPM 初始速度 |
| [PathForge Arena](apps/pathforge/index.html) | [寻路实验室](https://ihaveaplan.live/apps/pathforge/) | 小型、标准或大型网格 |

- **任务看板**　输入任务标题、标签和优先级，点击「添加任务」。拖动卡片或用箭头调整进度，点击「下载 JSON」备份全部任务。
- **Markdown 编辑器**　在原文区输入标题、列表或引用，在预览区查看排版。可复制 HTML 或下载 Markdown 原文。
- **节奏鼓机**　点击音轨上的格子设置节拍，点击「循环播放」试听，再调整速度和波形。切换预设会替换当前节奏。
- **寻路实验室**　点击网格设置障碍或生成随机迷宫。在同一张图上分别运行 A* 和 BFS，比较访问格数和最短路径。

## 保存个人版本

在「软件广场」点击「定制」，填写版本名称、选择主题色和初始设置。在「我的版本」中再次打开或修改。版本设置通过地址中的 `#` 片段传递。复制链接会分享设置和版本名称，请勿把敏感信息写进名称。

个人版本列表、看板任务和编辑器草稿只保存在当前网站的当前浏览器中。不同域名、浏览器和设备之间不自动同步。看板和文稿请定期下载备份。移除列表项不会清除本地内容。鼓机节拍和迷宫布局只在本次页面中有效。

## 创建自己的代码分支

1. 登录 GitHub，点击 [Fork 本仓库](https://github.com/lc6261/openlive-apps/fork)，把站点和四款应用复制到自己的账号。单独修改某一款应用时，只需编辑对应的 `apps/<名称>/index.html`。
2. 在自己的副本中创建分支，例如 `feature/my-board`。克隆到本机后在仓库根目录执行下方命令。
3. 浏览器访问 [本地软件广场](http://localhost:8000/)，检查应用功能、手机布局和旧版本数据。部署到自己的站点时请使用 HTTPS。
4. 可以独立维护自己的版本，也可向原仓库提交 Pull Request，说明改动和验证方法。发布到官方站点需要项目维护者审核。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 使用许可

本仓库中的软件广场和四款应用采用 [Mozilla Public License 2.0](LICENSE)。允许商业使用。对外分发时请保留许可声明，并按 MPL 2.0 向接收者提供受许可文件及其修改的源码。独立新增且不包含受许可代码的文件可另选许可。请参阅 [Mozilla 官方说明](https://www.mozilla.org/en-US/MPL/2.0/FAQ/)。

This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
