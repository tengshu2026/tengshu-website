# 腾树科技（Altree）官网

基于 Next.js App Router、Tailwind CSS、Motion for React 与 CSS 3D Transform。前台数据使用腾讯云 CloudBase PostgreSQL（PG）读取，访客留言写入 CloudBase。

## 本地启动

需要 Node.js 20.9 或更高版本及 npm。

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。生产构建：`npm run build`，然后 `npm start`。

## CloudBase 初始化

1. `.env.local` 已配置环境变量模板；部署时设置 `NEXT_PUBLIC_CLOUDBASE_ENV`、`NEXT_PUBLIC_CLOUDBASE_REGION` 和 `NEXT_PUBLIC_CLOUDBASE_PUBLISHABLE_KEY`。不要提交 `.env.local` 或在代码里写入密钥。
2. 使用有建表权限的 CloudBase PostgreSQL SQL 会话，按顺序执行 `sql/001_schema.sql`、`sql/002_seed.sql`。前者建五张表和 anon RLS/权限；后者导入 4 个产品页机型、21 个商城商品、6 个方案和一条站点信息。不会创建默认管理员账号。
3. 前台浏览器以 Publishable Key 的匿名身份读取 `products`、`solutions`、`site_info`；留言仅获得指定字段的插入权限。`messages` 和 `admins` 不允许匿名读取，后台管理尚未实现。
4. 执行 CloudBase SQL 后，在浏览器刷新页面确认数据可读、留言可提交。若 RLS/API 提示权限错误，请在 CloudBase PG 管理台确认 `anon` 角色、策略及权限已应用。

## 页面

- `/` 首页
- `/products` 产品与机型，类别筛选、未上架隐藏、空状态与 3D 翻面
- `/shop` 展示型商城，读取 21 款商品
- `/solutions` 六类低空应用场景
- `/about` 公司介绍、愿景、云端联系方式与访客留言

## 数据维护

更新 mock 初始内容后可运行 `node scripts/generate-seed.cjs` 重新生成 `sql/002_seed.sql`，再在 CloudBase PostgreSQL SQL 会话中执行该 seed 文件。


## 后台图片与作者信息

产品、解决方案和公司信息中的图片可使用「选择图片」上传。支持 JPG、PNG、WebP，单张最多 3 MB；服务端校验并转换为 WebP，图片持久保存在 CloudBase PG 云存储，上传成功自动填入公开地址。仍需点击表单保存，才会更新前台引用。上传时暂时禁用保存与切换栏目，失败保留原地址。

公司信息可填写项目作者照片、作者姓名、作者介绍；保存后在关于我们显示，全部留空则隐藏作者区域。删除或替换表单图片不会删除云端原文件，避免影响其他引用。

已有数据库请先在 CloudBase PostgreSQL 的 SQL 编辑器执行 `sql/003_author_profile.sql`，新增三个可选字段，不覆盖现有资料。配置 `.env.local` 后运行 `node scripts/setup-media.cjs`，创建独立公开图片桶（若不存在），并检查作者字段。可用服务端环境变量 `CLOUDBASE_STORAGE_BUCKET` 指定桶名，默认 `altree-images`。图片只允许管理员上传，浏览器不接触 service_role 密钥。Netlify 部署不依赖本地上传目录。
