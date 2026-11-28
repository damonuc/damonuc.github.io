# Jianbin Chen 个人网站

主页：https://damonuc.github.io/

网站沿用 Academic Pages 模板。此仓库是线上网站的源文件。

## 保存
cd /Users/jianbinchen/NonSync/GitHub/Research/damonuc.github.io
cp ../PricingTailRisk_MDN/overleaf/paper.pdf files/Jianbin_Chen_JMP.pdf
cp "/Users/jianbinchen/My Drive/Job Market/Job for AI/CV_academia.pdf" files/Jianbin_Chen_CV.pdf
cp ../PricingTailRisk_MDN/overleaf/paper.pdf "/Users/jianbinchen/My Drive/Job Market/Job for AI/Job Market Paper.pdf"
git add . 
git commit -m "Update job market paper"
git push origin main

## 日常修改入口

| 内容 | 文件 |
| --- | --- |
| 首页介绍和联系方式 | `_pages/about.md` |
| 研究标题、介绍、链接 | `_pages/research.md` |
| TA 经历和教学培训 | `_pages/teaching.md` |
| CV 页面预览和下载链接 | `_pages/cv.md` |
| 下载的简历 PDF | `files/Jianbin_Chen_CV.pdf` |
| 侧栏姓名、邮箱、简介 | `_config.yml` 中的 `author:` |
| 顶部导航 | `_data/navigation.yml` |
| 新照片 | 放入 `images/`，然后在 `author:` 下设置 `avatar: "照片文件名.jpg"` |

首页正文邮箱与侧栏邮箱是两个位置；修改邮箱时一起检查。CV 页面直接预览下载链接所指向的同一份 PDF，不再单独维护文字版履历。

## 更新新简历

把新 PDF 命名为 `Jianbin_Chen_CV.pdf`，放入 `files/` 替换旧版，不需要改预览或下载链接。推送并部署完成后，网页预览和下载都会更新。

如果使用不同文件名，请修改 `_pages/cv.md` 中 `assign cv_url` 那一行的路径；预览与两个链接共用这一个设置。手机无法显示内嵌 PDF 时，可点击新窗口打开链接。

## 修改文字

打开 `.md` 文件，通常只修改第二条 `---` 后的正文。`##` 表示小标题，`**文字**` 表示加粗，`[文字](网址)` 表示链接。开头的 `layout` 和 `permalink` 通常不要更改。

## 上传并查看结果

保存修改后，在此仓库目录运行：

```bash
git add .
git commit -m "Update website"
git push origin main
```

在 https://github.com/damonuc/damonuc.github.io/actions 查看最新 Pages 任务。绿色勾表示发布成功，然后打开主页；仍显示旧内容时强制刷新。

## 不必日常修改的文件

- `_layouts/`、`_includes/`：原模板页面结构与组件。
- `_sass/`、`assets/`：原模板样式、图标与交互脚本。
- `_data/ui-text.yml`：模板按钮等界面文字。
- `Gemfile`：网站构建依赖；`package.json`：模板脚本的维护工具。
- `images/` 内 favicon 等文件：浏览器网站图标。
- `LICENSE`：原模板许可，须保留。

这些底层文件保留模板的通用能力，不代表每项功能当前都已启用。请不要仅凭名称删除。

## 本次已清理

多作者示例数据、JSON CV 数据及其独立模板和转换脚本、示例博客/论文/教学/报告/作品集、示例 PDF 和图片、地图演示和自动化、容器配置、上游反馈模板与教程页已删除。当前内容页面为首页、Research、Teaching、CV 和 404。

中文维护说明不会作为网站页面发布。模板来源：https://github.com/academicpages/academicpages.github.io

## 添加个人照片

1. 选择本人照片，建议 JPG 或 PNG，裁成方形或接近方形。
2. 将照片命名为 `profile.jpg`，放进 `images/`（如果是 PNG，用 `profile.png`，不要只改后缀）。
3. 打开 `_config.yml`，在 `author:` 下找到 `# avatar: "profile.jpg"`，去掉开头的 `#` 和其后的一个空格，保留与 `name:` 相同的两空格缩进。如果是 PNG，填写 `profile.png`。
4. 保存、提交、推送；部署后照片会出现在 About 和其他显示个人侧栏的页面左侧。

未放入照片前保持该行注释，页面不会显示破损图片。Teaching 的具体课程、学校、学期与职责尚待补充；不要把 TA 自动表述为课程主讲教师。

## 更新 Job Market Paper

论文固定链接：https://damonuc.github.io/files/Jianbin_Chen_JMP.pdf

将最新版 `PricingTailRisk_MDN/overleaf/paper.pdf` 复制到本仓库 `files/Jianbin_Chen_JMP.pdf`，替换同名文件，然后自行提交、推送。仅修改论文源目录不会自动更新网站。若标题或摘要变化，也需更新 `_pages/research.md`。不要在固定文件名中加入日期，以便旧版论文中的链接继续指向最新版。

## Umami 访问和互动统计

后台：https://cloud.umami.is/ 。网站 ID：`70d7c9c2-4404-40cf-8e84-040f5c262030`。

统计配置在 `_includes/analytics-providers/custom.html`，互动逻辑在 `assets/js/analytics.js`，由各页面的公共模板统一加载，仅在 `damonuc.github.io` 上发送。官方脚本负责原有的页面浏览、来源、国家/地区/城市、浏览器、系统、设备、屏幕和语言，以及已启用的 Core Web Vitals 加载/交互性能数据（Performance 页面；浏览器支持情况会影响可用指标）。不重复发送页面浏览事件。

在网站的 Events（事件）中查看以下名称，再打开事件查看属性；事件可用所选时间、页面、来源和设备等条件筛选，实际菜单以账号界面为准：

| 事件名 | 含义和属性 |
| --- | --- |
| `file-click` | PDF 等文件链接点击。`document` 区分 CV、Job market paper、Other；`action` 区分 open/download；`target` 为文件地址；`area` 和 `label` 标识点击位置与链接文字。 |
| `contact-click` | 邮箱/电话链接点击，仅记录 method 和 area，不记录邮件地址、主题、正文或电话号码。 |
| `outbound-click` | GitHub、LinkedIn 等站外链接点击，记录不含查询参数的目标地址、链接文字及位置。 |
| `navigation-click` | 站内链接点击，区分 navigation、sidebar、footer、content。 |
| `section-link-click` | 同页章节锚点点击，记录目标章节及点击位置。 |
| `button-click` | 菜单、Follow 等按钮点击。 |
| `scroll-depth` | 页面的可滚动距离达到 25%、50%、75%、100%，每档每次页面加载只记一次。只在滚动时检测；整页无需滚动时不发送。不是“读完了多少内容”。 |
| `section-view` | 正文二/三级标题至少一半进入可见区域，记录标题；每个标题每次页面加载只记一次。只是章节展示，不能证明读过。 |
| `active-time` | 前台且最近 60 秒内有鼠标、键盘或滚动活动的累计停留时长达到 10、30、60、120、300 秒，每档只记一次；不是精确阅读时间，内嵌 PDF 中的活动可能无法识别。 |
| `page-context` | 每次加载一条：约整百像素的窗口大小、导航类型、系统深浅色/减少动态效果偏好，以及浏览器提供的网络速度档位和省流量偏好。缺失属性表示浏览器未提供，不是故障。 |
| `site-error` | 粗粒度脚本错误、Promise 错误或本站资源加载失败。同类错误去重，每次页面最多 3 条。不发送报错文本、堆栈或表单内容；脚本开始执行之前发生的故障可能无法记录。 |
| `page-not-found` | 访客看到 404 页面，可以按事件的页面地址找出失效入口。 |

文件统计表示“点击了链接”，不是下载完成、读完论文或邮件发送成功；直接访问 PDF、内嵌 PDF 阅读、浏览器右键保存等不会完整记录。广告拦截、断网、快速离开等也可能造成漏记。标题与链接文字来自公开页面；不收集输入框内容、按键内容、剪贴板、精确定位，不添加跨站/持久身份标识。URL 只保留 `utm_source`、`utm_medium`、`utm_campaign`、`utm_content`、`utm_term` 五个来源参数，移除其余查询参数和片段；不要在来源标签中填写收件人姓名、邮箱等身份信息。

来源标签示例：在 LinkedIn 中使用 `https://damonuc.github.io/?utm_source=linkedin&utm_medium=social&utm_campaign=job_market_2026`，微信中使用 `https://damonuc.github.io/?utm_source=wechat&utm_medium=social&utm_campaign=job_market_2026`。原有不带标签的链接仍然可用，但程序无法补出未知来源。

排除自己的访问：在网站的浏览器控制台执行 `localStorage.setItem('umami.disabled', '1')`，刷新。该设置也会禁止新增互动事件。不同浏览器/设备须分别设置，清除网站数据后须重设。恢复收集执行 `localStorage.removeItem('umami.disabled')`。

**保留期限和额度：** 2026-11-27 核对的 Hobby 免费版为每月 10 万计费事件、保留 6 个月。页面浏览、自定义事件及保存的属性等会消耗额度，10 万不等于 10 万访客。滚动、停留、章节与错误事件均有限次控制；点击按实际动作统计。不会自动开通付费方案。若要保留多年历史，请在过期前定期从 Cloud 导出到个人存储；当前没有接入自动备份，不能保证超过 6 个月仍可查询。

验证维护：`node --test _tests/analytics.test.cjs`。测试不连接 Umami，不污染正式数据。完整 Jekyll 构建需要本机安装 Gemfile 中的依赖；发布以 GitHub Pages 的构建结果为准。
