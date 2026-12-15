# JbForum 适配规则

本仓库存放 JbForum Android 客户端可在运行时安装的网站规则。
规则为 JavaScript 代码与声明组成的 `.forum.json` 文件，不需要重新编译 APK。

当前接口版本为 1，提供板块、帖子列表、正文、分页和可选搜索。
客户端使用 Kotlin / Compose 展示页面，在 Android 独立 JavaScript 沙箱执行规则。
登录、验证码和发帖尚未纳入 v1。

## 使用

在 App 打开“网站与适配规则 → 社区”，加载目录、选择规则，查看声明域名，测试后安装。
也可以在工作台粘贴或导入 `.forum.json`，或提供页面样本让 AI 生成规则。
规则更新同样需要重新测试和安装，不会自动替换本机代码。

默认目录地址：

```
https://raw.githubusercontent.com/xxyangyoulin/JbForum-Plugins/main/index.json
```

这是新仓库的初始骨架。目录当前为空；`examples/` 是适配起点，**没有经过真实站点全流程验收，不列入社区目录**。
Discuz 示例展示 HTML 解析，Discourse 示例展示 JSON 接口。样例没有实现图片提取和登录。

## 投稿

请先阅读 [贡献说明](CONTRIBUTING.md) 和 [插件接口](api-v1.md)。
从 App 导出规则，提交 Pull Request。分享包只包含 manifest 与 code，切勿附带账号、Cookie、AI 密钥或未脱敏页面。

SHA-256 用于校验下载文件是否与目录一致，不代表代码已经通过安全审计。
维护者审核允许域名、实际解析结果和变更后才将规则加入索引。

## 校验

需要 Python 3 和 Node.js，运行：

```sh
python3 tools/validate.py
```

校验器检查包结构、索引与包的 ID/版本/名称、SHA-256 和 JavaScript 语法，**不会执行投稿的 JavaScript**。
实际网站请求与沙箱兼容性仍需在 Android 上测试。
