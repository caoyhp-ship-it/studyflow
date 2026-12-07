# 知学 · StudyFlow

把每天的学习，变成看得见的成长。

StudyFlow 是一个面向个人的学习管理应用，支持每日学习任务、专注计时、学习时长统计、连续学习记录和学习主题分析。界面采用响应式设计，可在电脑和手机浏览器中使用。

## 当前版本：0.1.0

### 已实现
- 今日学习数据总览
- 四个初始学习主题：Daily English、中国历史与文化、AI & Coding、金融与投资研究
- 新增任务、完成打卡
- 专注计时、暂停、完成计时并记录学习时长
- 今日学习时长、任务完成数、连续学习天数
- 最近七天学习时长图表
- 学习主题时长分布
- 浏览器本地保存（localStorage）
- 每日完整学习内容：按日期创建、编辑和回看
- 阅读字号调节（14–28px）
- 选中文字高亮标记、添加个人批注
- 每日内容历史归档

### 当前限制
当前版本的任务、学习记录、每日内容和重点批注均保存在当前浏览器和设备中。清理浏览器数据或更换设备后，不会自动同步。请先不要清理浏览器数据；跨设备云端同步将在后续接入。

**跨设备云端同步、账号登录、AI 学习总结、周/月报导出**将在后续阶段接入。云端同步计划使用 Supabase；AI 服务密钥只会放在服务端环境变量中，不会写入前端代码。

## 技术栈
- React + Vite
- Lucide React
- CSS 响应式布局
- 当前数据存储：浏览器 localStorage
- 计划接入：Supabase Auth / PostgreSQL、Vercel

## 本地运行
需要安装 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

打开终端显示的本地地址即可预览。发布前可运行：

```bash
npm run build
```

## 部署到 Vercel
1. 登录 Vercel 并选择 Add New → Project。
2. 导入 GitHub 仓库 `caoyhp-ship-it/studyflow`。
3. Framework Preset 选择 Vite（通常会自动识别）。
4. Build Command：`npm run build`。
5. Output Directory：`dist`。
6. 点击 Deploy。

## 后续路线
1. PWA 安装体验与离线能力
2. Supabase 登录与多设备云端同步
3. 周报、月报与可视化趋势
4. AI 学习复盘与知识摘要
5. 自定义学习主题、目标和提醒

## License
MIT
