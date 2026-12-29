# OpenLive Apps

[软件广场](https://ihaveaplan.live/) · [Fork 本仓库](https://github.com/lc6261/openlive-apps/fork)

打开网页即可使用。四个应用都能独立运行，无需安装依赖或配置 API 密钥。仓库只包含软件广场和四个浏览器应用。

| 应用 | 体验 | 可定制项 |
| --- | --- | --- |
| [PulseBoard](apps/pulse-kanban/index.html) | [任务看板](https://ihaveaplan.live/apps/pulse-kanban/) | 空白或示例看板 |
| [InkFlow Studio](apps/inkflow-md/index.html) | [Markdown 编辑器](https://ihaveaplan.live/apps/inkflow-md/) | 编辑字号 |
| [WaveLab Synth](apps/pixel-synth/index.html) | [节奏鼓机](https://ihaveaplan.live/apps/pixel-synth/) | 70–160 BPM 初始速度 |
| [PathForge Arena](apps/pathforge/index.html) | [寻路实验室](https://ihaveaplan.live/apps/pathforge/) | 小型、标准或大型网格 |

## 保存个人版本

在「软件广场」点击「定制」，填写版本名称、选择主题色和初始设置。在「我的版本」中再次打开或修改。版本设置通过地址中的 `#` 片段传递。复制链接会分享设置和版本名称，请勿把敏感信息写进名称。

个人版本列表、看板任务和编辑器草稿只保存在当前网站的当前浏览器中。不同域名、浏览器和设备之间不自动同步。看板和文稿请定期下载备份。移除列表项不会清除本地内容。鼓机节拍和迷宫布局只在本次页面中有效。

## 创建自己的代码分支

1. 登录 GitHub，点击上方 Fork，把软件广场和四款应用复制到自己的账号。单独修改某一款应用时，只需编辑对应的 `apps/<名称>/index.html`。
2. 在自己的副本中创建分支，例如 `feature/my-board`。克隆到本机后在仓库根目录执行下方命令。
3. 浏览器访问 [本地软件广场](http://localhost:8000/)，检查应用功能、手机布局和旧版本数据。部署到自己的站点时请使用 HTTPS。
4. 可以独立维护自己的版本，也可向原仓库提交 Pull Request，说明改动和验证方法。发布到官方站点需要项目维护者审核。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 使用许可

本仓库中的软件广场和四款应用采用 [Mozilla Public License 2.0](LICENSE)。允许商业使用。对外分发时请保留许可声明，并按 MPL 2.0 向接收者提供受许可文件及其修改的源码。独立新增且不包含受许可代码的文件可另选许可。请参阅 [Mozilla 官方说明](https://www.mozilla.org/en-US/MPL/2.0/FAQ/)。

This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
