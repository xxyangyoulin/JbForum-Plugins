# 提交网站规则

1. 在 JbForum 工作台依次采集首页、板块列表、帖子详情，检查样本中没有私人信息。
2. 配置 AI 接口，生成规则；或导入已有规则并用失败结果让 AI 修复。
3. 测试板块、列表、详情、分页；有 search 能力时测试搜索。确认结果是实际内容，不是登录页或拦截页。
4. 导出 `.forum.json`，Fork 本仓库，将文件放入 `plugins/<id>.forum.json`。
5. 修改 `index.json` 添加下列条目，版本必须与包内 manifest 一致。下载链接建议固定至具体 commit，以免上游分支变化使摘要失效。
6. 运行校验，提交 Pull Request，并填写测试说明。

```json
{
  "id": "example.forum",
  "name": "示例论坛",
  "version": 1,
  "description": "适配范围和已知限制",
  "downloadUrl": "https://raw.githubusercontent.com/xxyangyoulin/JbForum-Plugins/<commit>/plugins/example.forum.forum.json",
  "sha256": "文件原始 UTF-8 字节的 SHA-256，64 位十六进制"
}
```

计算摘要：`sha256sum plugins/<id>.forum.json`。目录摘要基于文件原始字节，改缩进或换行后也要重新计算。

规则接口见 [API v2](api-v2.md)。

规则要求：

- id 保持稳定，修订时递增整数 version；接口发生不兼容变化时遵循宿主的 apiVersion。
- 正文使用按顺序排列的 `blocks`，保留段落、链接、代码和图文顺序；HTML 页面优先使用 `ctx.extract` 批量提取字段。
- allowedHosts 只列实际需要的精确域名，说明 CDN/图片域名的用途。不使用远程脚本、动态下载代码或数据上报。
- 只提交代码和声明，不提交任何实际凭据。AI 接口密钥永远不属于插件配置。
- 明确列出访问条件和不支持的页面；需要登录或浏览器验证的网站应报告限制。
- 若提供测试样本，使用合成数据或经授权并充分脱敏的最小片段。
- CI 只做结构和语法校验；请提供 Android 测试结果，不能以 CI 绿灯代替真实适配验证。

当前 v2 没有登录和发帖原生界面。HTTP POST 为搜索等请求流程提供支持，不意味着宿主能够判断任意网站请求是否有副作用。
