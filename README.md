# 练级 · AI 健身伙伴

到合作健身房直接练，场内摄像头识别动作，练完自动打卡并生成报告。不在健身房时也可以手动打卡。手机优先，适配桌面。

> 目前检测结果是演示数据，还没有连接真实的检测服务。

![首页](docs/desktop.png)

[查看手机布局](docs/mobile.png)

## 本地启动

使用 Node.js 和 npm。打包时使用了 Node.js 24.14.0。无需 API 密钥、外部账号或数据库。

```sh
npm ci
npm run dev
```

打开 [训练地图](http://127.0.0.1:3000/learn)。运行脚本默认仅监听本机。

## 使用流程

1. 首页点「模拟进馆（演示）」，第一次会请用户同意 AI 记录。
2. 训练中不显示实时数据，因为检测结果练完才有。点「模拟离馆（演示）」，可以选「识别正常」或「只有单点」。
3. 识别正常时自动打卡，报告里有练到的肌肉和训练时间线，把握不大的动作标为「待确认」，点一下就能改。
4. 没有连续训练时不自动打卡，引导用户手动补记。

想看有数据的样子：「我的」→「载入示例记录」。记录只保存在当前浏览器的 localStorage 中。排行榜的对手是模拟数据。

## 接入检测服务

入口在 `components/fitness/detection.ts`：把检测结果整理成 `DetectionResult[]`，交给 `toLog` 转成打卡记录。动作与肌肉部位的对应关系也在这个文件里。`home.tsx` 里的定时器是等待出结果的演示，换成接口查询或推送即可。

## 构建

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | TypeScript 检查 |
| `npm run build` | 编译 Next.js 前端 |
| `npm start` | 在本机启动已编译版本 |
| `npm run offline` | 将界面、交互和角色素材打包到 `dist/练级-轻动版.html`，可以直接用浏览器打开 |

## 项目结构

- `app/` 是路由和布局，主界面样式在 `app.css`。
- `components/fitness/model.ts` 定义训练计划、统计、等级和奖励规则；`store.tsx` 负责读写本地存档。
- `components/fitness/` 其余文件按页面划分：`home`、`calendar`、`workout`、`report`、`profile`，`album`（贴纸册），以及关卡地图 `scene` 和海报 `poster`。
- `components/fitness/energy.tsx` 是能量团，`stickers.tsx` 是 21 张贴纸和解锁规则，都是代码画的 SVG，不依赖图片。换成插画师的正式稿时改这两个文件。`public/energy.png` 是早期彩色原图，仅作参考。
- `public/kuaile.woff2` 是标题手写体「站酷快乐体」（[OFL 许可](public/licenses/ZCOOLKuaiLe-OFL.txt)），只包含界面里用到的字。改文案后如果有个别字变成普通字体，需要重新裁剪字体文件。
- `scripts/offline.cjs` 在离线打包时用本地路由替代 Next.js 路由。

## 来源

基于 [TheNeovimmer/Lingo](https://github.com/TheNeovimmer/Lingo/tree/705c6241404af64fe81d22a99a4f271a810ae8fc) 的前端改造。原项目的 MIT 许可及版权声明保留在 [LICENSE](LICENSE)。
