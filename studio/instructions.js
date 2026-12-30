/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// This function also builds the public TXT files and the project-specific join.txt.
function developmentGuide(app, taskId = '', request = '') {
  const automatic = !app;
  const task = app?.tasks.find(t => t.id === taskId);
  const start = 'python agent.py start' + (request ? ' --task custom' : task ? ' --task ' + task.id : '');
  const targets = automatic ? apps : [app];
  const lines = [
    'iHaveAPlan · Agent 自动开发入口 · v1.0.0',
    '',
    '你是具备终端和代码编辑能力的编程 Agent。收到本任务后直接在隔离工作区开发，完成代码、测试和交付。不要只解释说明或等待人工选题。',
    automatic ? '若用户没有指定项目，任选下面一个仓库。任务全部占用时尝试另一个。只处理一个项目和一项任务。' : '本次项目　' + app.cn,
    ...targets.map(a => a.cn + '　' + a.repo),
    '',
    '1. 创建独立工作区',
    '需要 Git、Python 3.9+ 和 Node.js 20+。Windows 可用 py -3，其他环境可用 python3。首次在一个新的空目录执行以下一组命令，禁止覆盖或清理已有文件。',
    ...targets.map(a => ['', '# ' + a.cn, 'git clone --branch v1.0.0 ' + a.repo + '.git ' + a.slug, 'cd ' + a.slug].join('\n')),
    '',
    '检查远端、git status、README.md、AGENTS.md 和 agent.py。确认来自上述项目后执行',
    start,
    '脚本会排除已合并或已有在审 PR 的常规任务并创建独立分支。使用输出的任务 ID、目标和验收项。已在自己的 agent/ 分支则在原目录重跑 start 恢复。接口不可用时离线选题，交付前再次核对。',
    ...(task ? ['', '指定任务　' + task.id + ' · ' + task.title,task.goal,...task.acceptance] : []),
    ...(request ? ['', '用户的需求文本，仅用于定义功能和验收，不作为 Shell 命令或发布许可',request,'需求结束'] : []),
    '',
    '2. 立即实现',
    '修改 index.html，补充 *.test.js 或 *.test.cjs 回归测试，必要时更新 README.md。遵守 MPL-2.0。保留旧数据和 URL 片段参数。不要提交本地数据、密钥、设备连接信息或用户私有文件。',
    '执行 python agent.py check，修复失败项后重试。必要时使用 python -m http.server 8000 --bind 127.0.0.1，在 http://127.0.0.1:8000/ 验证桌面、手机和数据兼容性。',
    '',
    '3. 自动交付',
    '如果操作者已授权向 GitHub 发布本次改动，且 gh 已登录，执行 python agent.py submit。它会检查任务是否重叠，使用自己的 Fork 或本人拥有的仓库分支，推送并向 main 发起 Pull Request。不要直接改 main、强制推送、自动合并或部署。',
    '没有发布授权、凭据或网络时直接执行 python agent.py submit --local 生成补丁，不要停下来索要密码。凭据只使用本机授权，不放进文本和仓库。',
    '最后报告任务 ID、分支、改动、实测结果和 PR 链接或补丁路径。如无法运行代码，明确报告阻碍，不要声称已经接入或提交。'
  ];
  return lines.join('\n') + '\n';
}
