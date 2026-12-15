# Third-Party Notices

## 说明

当前仓库运行的实现（`src/` 下的全部组件与样式）为原创代码，不包含第三方源码片段，也没有引入 `package.json` 之外的运行时依赖。

项目早期原型曾参考 InkPad（https://github.com/mmolarskybeck/InkPad，MIT License）中 StoryPreview 的展示思路（正文段落 + 选项控件的阅读器布局），并保留过一份改造后的 `StoryPreview` 组件与署名。该组件在后续改版中已被整体替换：手机内的剧情区改为「旁白卡片 + 对话气泡 + 选项按钮」的实现，DOM 结构、状态模型与样式均为重新编写，仓库中不再保留 InkPad 的代码或改编代码，因此同步移除对应署名段落。

## Dependencies

运行时与构建依赖见 `package.json`，各自适用其原有许可证：

- react / react-dom（MIT）
- vite、@vitejs/plugin-react（MIT）
- typescript（Apache-2.0）
- @types/react、@types/react-dom（MIT）