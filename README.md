# 练级 · AI 健身伙伴

能量团陪你完成一周六关的训练地图。页面支持手机与桌面，包含训练模拟、肌群报告、每周挑战、排行榜和头像装扮。

![训练地图](docs/desktop.png)

[查看手机布局](docs/mobile.png)

## 本地启动

使用 Node.js 和 npm。打包时使用了 Node.js 24.14.0。无需 API 密钥、外部账号或数据库。

```sh
npm ci
npm run dev
```

打开 [训练地图](http://127.0.0.1:3000/learn)。运行脚本默认仅监听本机。

## 体验流程

1. 初始已完成两关。点一下黄、红、绿三个能量团，试试眨眼、空翻和唤醒互动。
2. 选择「开始训练」。模拟器每 1.2 秒记录一组，可暂停或直接点「模拟完成训练」。
3. 通关后查看报告，或回到地图解锁下一关。挑战奖励可兑换头像框。
4. 点击个人头像，在设置中切换表情、修改昵称或重置模拟进度。

训练记录、动作识别、排行和奖励均为模拟数据，未连接摄像头或真实 AI 服务。训练进度只保存在当前浏览器的 localStorage 中，不会跨设备同步。开启系统的减少动态效果选项后会关闭主要动效。

## 构建

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | TypeScript 检查 |
| `npm run build` | 编译 Next.js 前端 |
| `npm start` | 在本机启动已编译版本 |
| `npm run offline` | 将界面、交互和角色素材打包到 `dist/练级-轻动版.html`，可以直接用浏览器打开 |

## 项目结构

- `app/` 包含路由、布局和样式，动效集中在 `motion.css`，样式的加载顺序由 `styles.css` 决定。
- `components/fitness/model.ts` 定义训练样例、等级和奖励规则。
- `components/fitness/` 包含地图、训练、报告、商店和角色互动。
- `public/energy.webp` 是页面使用的角色图，由原图 `public/energy.png` 压缩而来；`energy.tsx` 负责显示不同姿势。
- `scripts/offline.cjs` 在离线打包时用本地路由替代 Next.js 路由。

## 来源

基于 [TheNeovimmer/Lingo](https://github.com/TheNeovimmer/Lingo/tree/705c6241404af64fe81d22a99a4f271a810ae8fc) 的前端改造。原项目的 MIT 许可及版权声明保留在 [LICENSE](LICENSE)。
