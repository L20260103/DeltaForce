# 三角洲改枪码库

三角洲行动（Delta Force）改枪码数据库。界面为简体中文，收录烽火地带模式（全枪械方案、猛攻高手高操控方案）、黑潮爆破模式、全面战场模式，共 380 条改枪码。

线上地址：https://l20260103.github.io/DeltaForce/

若首次部署失败，请在仓库 Settings → Pages 中将 Source 设为 GitHub Actions，然后重新运行 Deploy GitHub Pages 工作流。

## 本地运行

```bash
npm install
npm run dev
```

生产构建（GitHub Pages）：

```bash
NEXT_PUBLIC_BASE_PATH=/DeltaForce npm run build
```

数据在浏览器中从 Supabase 读取；如果线上库暂时不可用，会回退到内置备份数据。
