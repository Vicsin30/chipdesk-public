# ChipDesk · 开源芯片学习工作台

[在线打开](https://vicsin30.github.io/chipdesk-public/) · [下载离线版](https://github.com/Vicsin30/chipdesk-public/archive/refs/heads/main.zip)

九个可以直接操作的中文数字电路实验。打开首页选一个主题，或按 **/** 搜索知识点。完整解压后双击 `index.html` 也能使用，无需构建或登录。

## 从哪里开始

| 想弄懂什么 | 建议顺序 |
| --- | --- |
| 多个比特怎样变成一次点积 | [基础逻辑门](lessons/gates.html) → [全加器与八路 MAC](lessons/mac.html) → [量化与 ReLU](lessons/quant.html) |
| 权重怎样参与推理 | [SRAM 列电路](lessons/column.html) → [两层加速器](lessons/sram.html) → [十六拍读写](lessons/wave.html) |
| 存储器怎样组织 | [6T 单元分层图](lessons/cell.html) → [阵列与布局](lessons/layout.html) |
| 怎样解释交叉开关 | [Crossbar 双语练习与自测](lessons/crossbar.html) |

试着在量化页输入 8，右移量设为 0。先关闭 ReLU，再打开它，观察低四位的补码值和最终输出为什么不同。

所有波形、尺寸和数值都用于解释原理。示意电路不提供工艺签核或芯片性能结论。

## 个性化与贡献

- 收藏、最近访问和显示偏好由浏览器在本机保存。点右上角的设置按钮可导入和导出记录。各实验的学习状态单独管理。网页没有账户后端。
- 在「管理资源」中修改目录，应用后下载清单，再替换根目录的 `catalog.js`。要添加课程，将自包含的 HTML 放入 `lessons/`，用小写英文、数字、短横线或下划线为文件命名。
- `index.html` 和 `style.css` 定义首页，`desk.js` 管理交互，`art.js` 绘制电路插图。所有站内链接采用相对路径。
- 本仓库的 GitHub Pages 从 main 分支根目录发布。只提交有权公开的代码与示例，请勿提交凭据、个人记录、受限讲义或内部数据。

## 许可

项目使用 [MIT 许可证](LICENSE)。部分页面使用 Tailwind CSS 生成的内嵌样式，第三方许可见 [NOTICE.txt](NOTICE.txt)。
