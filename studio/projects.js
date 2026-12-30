/* This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/. */
const apps = [
  {
    "slug": "opportunity-radar",
    "cn": "接单雷达",
    "en": "Opportunity Radar",
    "accent": "#2F7A5E",
    "wash": "#E3F1EA",
    "desc": "用预算、技能和工作方式筛选商机，比较匹配理由，管理收藏与跟进。内置虚构样例，也可以导入自己的数据。",
    "setting": "初始偏好",
    "values": [
      [
        "all",
        "全部机会"
      ],
      [
        "remote",
        "远程优先"
      ],
      [
        "local",
        "本地优先"
      ]
    ],
    "tasks": [
      {
        "id": "follow-up",
        "group": "跟进管理",
        "title": "跟进日期提醒",
        "goal": "为商机设置下次跟进日期，增加到期筛选。",
        "acceptance": [
          "旧记录没有日期也能读取。",
          "今天到期和逾期的商机都能筛出，日期支持导入导出。"
        ]
      },
      {
        "id": "compare",
        "group": "决策辅助",
        "title": "商机横向对比",
        "goal": "允许选择两到三条商机，比较技能、预算与工作方式。",
        "acceptance": [
          "预算面议时不假设金额为零。",
          "移动端能阅读对比结果，筛选不改变原记录。"
        ]
      },
      {
        "id": "saved-filters",
        "group": "个性化",
        "title": "保存筛选组合",
        "goal": "保存有名称的筛选条件，以便一键恢复。",
        "acceptance": [
          "刷新后可恢复和删除，个人版本之间互不影响。",
          "恢复时同步显示列表和条件。"
        ]
      },
      {
        "id": "import-review",
        "group": "数据导入",
        "title": "导入前预检",
        "goal": "导入 JSON 前显示新增、重复、无效记录的数量并可取消。",
        "acceptance": [
          "取消导入不改变已有数据。",
          "用缺字段、重复和有效记录混合的样例覆盖测试。"
        ]
      },
      {
        "id": "budget-chart",
        "group": "数据分析",
        "title": "预算区间统计",
        "goal": "按当前筛选结果绘制预算区间分布。",
        "acceptance": [
          "面议单独显示，每项只计一次。",
          "零结果和筛选切换时图表准确。"
        ]
      },
      {
        "id": "keyboard",
        "group": "易用性",
        "title": "键盘浏览商机",
        "goal": "提供可见的键盘焦点和上下条导航。",
        "acceptance": [
          "输入框内编辑不触发导航。",
          "排序、翻页和无结果状态不会丢失焦点或越界。"
        ]
      }
    ],
    "repo": "https://github.com/lc6261/opportunity-radar"
  },
  {
    "slug": "arm-lab",
    "cn": "机械臂实验室",
    "en": "Arm Lab",
    "accent": "#2a68a0",
    "wash": "#e3effa",
    "desc": "在三维场景中调节关节、编排关键帧，播放抓取和放置动作，导入或保存轨迹。纯浏览器仿真。",
    "setting": "初始播放速度",
    "values": [
      [
        "normal",
        "标准"
      ],
      [
        "slow",
        "慢速"
      ],
      [
        "fast",
        "快速"
      ]
    ],
    "tasks": [
      {
        "id": "durations",
        "group": "动作编排",
        "title": "分段时长",
        "goal": "让每个关键帧独立设置到下一帧的过渡时长。",
        "acceptance": [
          "旧轨迹自动使用默认时长。",
          "全程进度、暂停恢复与不等时插值均有测试。"
        ]
      },
      {
        "id": "ghost-pose",
        "group": "场景显示",
        "title": "关键帧残影",
        "goal": "增加前一帧姿态的半透明参考轮廓和开关。",
        "acceptance": [
          "首帧不产生错误轮廓。",
          "切换显示不影响姿态、时间和拾取状态。"
        ]
      },
      {
        "id": "waypoint-labels",
        "group": "时间轴",
        "title": "关键帧备注",
        "goal": "给每个关键帧增加可编辑的短备注。",
        "acceptance": [
          "旧数据可加载，备注能随 JSON 保存。",
          "备注以纯文本渲染，支持中文。"
        ]
      },
      {
        "id": "trajectory-stats",
        "group": "数据分析",
        "title": "轨迹长度统计",
        "goal": "在浏览器中估算夹爪末端仿真轨迹长度。",
        "acceptance": [
          "静止帧计算为零，播放速度不影响结果。",
          "明确单位为场景单位，添加可重复的数值测试。"
        ]
      },
      {
        "id": "undo",
        "group": "编辑工具",
        "title": "撤销与重做",
        "goal": "记录编辑操作，使用户能撤销或重做关键帧变更。",
        "acceptance": [
          "连续撤销后新增操作会清空重做栈。",
          "播放和预览不写入编辑历史。"
        ]
      },
      {
        "id": "loop-range",
        "group": "播放控制",
        "title": "区间循环",
        "goal": "允许选定一个关键帧范围重复播放。",
        "acceptance": [
          "切换轨迹后重置范围。",
          "首尾、单帧、逆序选择都能给出明确反馈。"
        ]
      }
    ],
    "repo": "https://github.com/lc6261/arm-lab"
  }
];
