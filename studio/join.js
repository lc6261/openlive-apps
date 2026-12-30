/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
'use strict';

const planJoin = (() => {
  const select = byId('joinProject');
  const field = byId('joinTask');
  const notice = byId('joinNotice');
  const download = byId('downloadJoin');
  const guideURL = byId('joinGuide').href;
  const suggestions = {
    'pulse-kanban': '增加「重置筛选」。同时设置搜索词和优先级后，一次操作恢复全部卡片，保留任务内容、顺序和导出结果。',
    'inkflow-md': '增加只读预览开关。开启时隐藏编辑器，保留 Markdown 渲染。切回编辑时保留原文和滚动位置。',
    'pixel-synth': '给每条音轨增加静音开关。静音时其他音轨照常播放，取消静音时恢复原节拍，已编排的音符不丢失。',
    pathforge: '在同一张网格上对比 A* 和 BFS。显示路径长度和访问格数，正确处理无解情形，保留用户绘制的障碍。',
    studio: '让「我的版本」能按应用筛选。清除筛选后恢复所有版本，保留名称、颜色、参数和原有数据。'
  };
  let dismiss, blobURL;
  // Keep the copy operation synchronous with the click, including on mobile.
  let guide = [
    '请按本次任务在独立分支实现并测试，交付改动和 Pull Request 草稿。',
    '公开仓库 ' + repo + '，主分支 main，许可 MPL-2.0。',
    '先读 README.md。保留用户修改、旧链接和本地存储。未经授权不要推送、合并或部署。',
    '在仓库根目录运行 python -m http.server 8000 --bind 127.0.0.1，验证电脑和手机布局。',
    '无法访问仓库时请索取必要源文件，如实说明未执行的检查。完整说明 ' + guideURL
  ].join('\n');

  function brief(slug, task) {
    const app = apps.find(item => item.slug === slug);
    const title = app ? app.en + ' · ' + app.cn : slug === 'new' ? '全新软件' : 'iHaveAPlan 软件广场';
    const entry = app ? 'apps/' + app.slug + '/index.html' : 'index.html 和 studio/';
    const target = app ? 'apps/' + app.slug + '/' : '#apps';
    const lines = ['请参与 iHaveAPlan 的开发。', '本次项目　' + title];
    if (slug === 'new') {
      lines.push('这是新应用需求。请参考 apps/ 中已有项目，先确定独立目录、最小功能和验收范围。');
    } else {
      lines.push('入口文件　' + entry, '本地验收　http://127.0.0.1:8000/' + target);
      if (app) lines.push('源码　' + repo + '/blob/main/' + entry);
    }
    lines.push('', '本次任务', task.trim() || suggestions[slug],
      '若任务已经完成，请复测并报告结果。若有人正在做同一任务，请先说明重叠之处。', '', guide);
    return lines.join('\n') + '\n';
  }

  function show(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(dismiss);
    dismiss = setTimeout(() => { notice.hidden = true; }, 3600);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      show('已复制开发说明，可直接粘贴给 AI 编程助手。');
    } catch {
      const area = byId('manualCopy');
      area.value = text;
      byId('copyDialog').showModal();
      area.focus();
      area.select();
    }
  }

  for (const app of apps) select.add(new Option(app.cn + ' · ' + app.en, app.slug));
  select.add(new Option('软件广场 · iHaveAPlan', 'studio'));
  function update() {
    field.placeholder = suggestions[select.value];
    if (blobURL) URL.revokeObjectURL(blobURL);
    const text = brief(select.value, field.value);
    blobURL = URL.createObjectURL(new Blob(['\uFEFF', text], {type:'text/plain;charset=utf-8'}));
    download.href = blobURL;
    download.download = 'iHaveAPlan-' + select.value + '.txt';
  }
  select.onchange = update;
  field.oninput = update;
  byId('copyJoin').onclick = () => copy(brief(select.value, field.value));
  byId('copyIdea').onclick = () => {
    const subject = byId('subject').value.trim();
    const why = byId('why').value.trim();
    const done = byId('done').value.trim();
    if (!subject && !why) {
      byId('ideaStatus').textContent = '先写下你想实现的功能，再复制给 AI。';
      byId('subject').focus();
      return;
    }
    const task = [subject, why && '使用场景　' + why, done && '验收方式　' + done].filter(Boolean).join('\n');
    copy(brief(byId('scope').value, task));
  };
  byId('copyDialog').onclose = () => { byId('manualCopy').value = ''; };
  update();
  fetch(guideURL, {credentials:'omit',cache:'no-cache'})
    .then(response => response.ok ? response.text() : '')
    .then(text => {
      if (text.trimStart().startsWith('iHaveAPlan') && text.includes(repo)) {
        guide = text.trim();
        update();
      }
    }).catch(() => {});
  return {
    selectProject(slug) {
      if (field.value.trim() || select.value === slug) return;
      select.value = slug;
      update();
    },
    copyProject: slug => copy(brief(slug, ''))
  };
})();
