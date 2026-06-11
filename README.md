# AI 面试模拟器 Agent 作品集版

这是一个可以部署到 Vercel 的网页端 AI Agent 作品集项目。

它支持两种模式：

- 演示模式：不调用大模型，适合公开展示页面效果。
- AI 生成模式：通过服务端接口调用 DeepSeek API，动态生成面试方案。

## 文件说明

```text
index.html              作品集首页
api/interview.js        Vercel Serverless API，负责调用 DeepSeek
package.json            项目配置
.env.example            环境变量示例
.gitignore              防止上传 .env 和依赖目录
```

## 本地运行

先安装依赖：

```powershell
npm install
```

复制环境变量文件：

```powershell
Copy-Item .env.example .env
```

打开 `.env`，填写你的 DeepSeek API Key：

```env
DEEPSEEK_API_KEY=sk-你的key
ACCESS_CODE=可选访问密码
```

启动本地开发服务：

```powershell
npm start
```

然后打开：

```text
http://localhost:3000
```

如果本地提示需要登录 Vercel，可以先使用演示模式查看页面，或安装并登录 Vercel CLI。

## 部署到 Vercel

1. 注册并登录 Vercel。
2. 新建项目并上传当前文件夹。
3. 在 Vercel 项目设置里找到 Environment Variables。
4. 添加环境变量：

```text
DEEPSEEK_API_KEY = 你的 DeepSeek API Key
ACCESS_CODE = 可选访问密码
```

5. 点击 Deploy。
6. 部署成功后，你会得到一个公网链接，例如：

```text
https://your-interview-agent.vercel.app
```

这个链接可以发给别人作为作品集展示。

## 重要提醒

不要把真实 DeepSeek API Key 写进 `index.html`。

不要把 `.env` 上传到公开仓库。

如果担心别人消耗你的 API 额度，建议设置 `ACCESS_CODE`，并只把访问密码给需要体验的人。
