# ScriptCat

用户脚本发布通道（Tampermonkey / ScriptCat 托管）。每个脚本单独放在一个文件夹里。

## 目录结构

| 文件夹 | 脚本 | 安装 |
|---|---|---|
| `Omni Extractor/` | `Omni Extractor.js` | [点击安装](https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor/Omni%20Extractor.js) |

## 安装

Omni Extractor：

https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor/Omni%20Extractor.js

## 说明

- 每个脚本一个文件夹，脚本文件保持 CRLF 行尾，由 `.gitattributes` 的 `* -text` 保证不被转换。
- 脚本头部**没有** `@updateURL` / `@downloadURL`，需要自动更新时在脚本头部补上（路径为该脚本所在文件夹）：
  ```
  // @updateURL    https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor/Omni%20Extractor.js
  // @downloadURL  https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/Omni%20Extractor/Omni%20Extractor.js
  ```
- 每次发版请递增 `@version`（格式 `YYYY.M.D`），否则脚本管理器不会提示更新。
- 新增脚本：在仓库根目录新建同名文件夹，把 `.js` 放进去，并在上面的「目录结构」表里加一行。
