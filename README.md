# 轻算 · 日常计算器

一个零依赖、可离线运行的网页计算器，也是「用 Codex 管理 GitHub 项目」的第一个练习项目。

## 功能

- 支持加、减、乘、除、百分比、正负号和小数
- 支持鼠标与键盘操作
- 保存最近 8 条计算记录
- 自动适配电脑和手机屏幕
- 所有文件都在本地，不需要安装依赖，也不会上传计算内容

## 运行

直接用浏览器打开 `index.html` 即可。

## 键盘快捷键

| 按键 | 功能 |
| --- | --- |
| `0`–`9` | 输入数字 |
| `.` | 输入小数点 |
| `+` `-` `*` `/` | 加、减、乘、除 |
| `Enter` 或 `=` | 计算结果 |
| `Backspace` | 删除最后一位 |
| `Esc` | 全部清除 |
| `%` | 百分比 |

## 项目结构

```text
desktop-tutorial/
├── index.html                 页面结构
├── styles.css                 页面样式
├── calculator-engine.js       不依赖界面的计算逻辑
├── app.js                     按钮、键盘和历史记录交互
├── tests/
│   └── calculator-engine.test.js
└── README.md                  项目说明
```

## 测试

如果电脑已安装 Node.js，可以在项目目录运行：

```powershell
node tests/calculator-engine.test.js
```

## 第一次上传代码

1. 打开 GitHub Desktop，选择 `desktop-tutorial` 仓库。
2. 在左侧确认出现本次修改的文件。
3. 在左下角 `Summary` 填写：`feat: 完成首个网页计算器`。
4. 点击 `Commit to main`，把修改保存在本地版本历史中。
5. 点击 `Push origin`，把这次提交上传到 GitHub。

以后每次让 Codex 增加功能，都可以重复这套流程。
