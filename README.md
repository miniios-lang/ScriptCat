# ScriptCat

Omni Extractor 的发布通道（Tampermonkey / ScriptCat 用户脚本托管）。

## 安装

https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor.js

## 说明

- 仓库只放一个文件：`Omni Extractor.js`（CRLF 行尾，由 `.gitattributes` 的 `* -text` 保证不被转换）。
- 当前这个文件里**没有** `@updateURL` / `@downloadURL`，需要自动更新时在脚本头部补上：
  ```
  // @updateURL    https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor.js
  // @downloadURL  https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor.js
  ```
- 每次发版请递增 `@version`（格式 `YYYY.M.D`），否则脚本管理器不会提示更新。
