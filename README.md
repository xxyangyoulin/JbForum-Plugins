# JbForum 适配规则

本仓库存放 JbForum Android 客户端可在运行时安装的网站规则。
规则为 JavaScript 代码与声明组成的 `.forum.json` 文件，不需要重新编译 APK。

当前接口版本为 2，提供板块、帖子列表、结构化正文、分页和可选搜索。v1 规则需迁移正文协议并重新测试。
客户端使用 Kotlin / Compose 展示页面，在 Android 独立 JavaScript 沙箱执行规则。
登录、验证码和发帖尚未纳入 v2。

## 使用

需要支持插件 API v2 的新版客户端。在 App 从“我的论坛 → 适配规则”进入工作台，在社区目录中选择规则，查看声明域名，测试后安装。
也可以在工作台粘贴或导入 `.forum.json`，或提供页面样本让 AI 生成规则。
规则更新同样需要重新测试和安装，不会自动替换本机代码。

默认目录地址：

```
https://raw.githubusercontent.com/xxyangyoulin/JbForum-Plugins/main/index.json
```

`plugins/` 存放站点规则，`examples/` 是适配起点，**没有经过真实站点全流程验收，不列入社区目录**。
Discuz 示例展示批量 HTML 字段提取，Discourse 示例展示 JSON 接口；两者均使用原生正文提取，按顺序保留段落、链接、代码和图片。
图片域名必须在声明中列出；样例只声明论坛主域名，其他图片会被忽略并在测试诊断中提示。样例未实现登录。

## 投稿

请先阅读 [贡献说明](CONTRIBUTING.md) 和 [插件接口](api-v2.md)。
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
