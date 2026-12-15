import { StoryPreview } from "./components/StoryPreview";

function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">小</div>
        <div>
          <div className="brand-name">小小世界</div>
          <div className="brand-caption">创作者发布台</div>
        </div>
        <span className="draft-tag">未发布项目</span>
      </header>

      <section className="workspace">
        <div className="workspace-intro">
          <p className="eyebrow">CREATOR STUDIO</p>
          <h1>把你的想法，<span>变成一个小世界。</span></h1>
          <p className="welcome-copy">创建互动内容，并在手机沙盒中即时体验。</p>
        </div>
        <div className="workspace-grid">
          <section className="proto-panel">
            <div className="proto-panel-head">
              <div>
                <h2>创作预览</h2>
                <p className="proto-panel-note">参考 InkPad 的故事预览呈现方式，当前使用本地示例内容。</p>
              </div>
              <span className="draft-tag">草稿</span>
            </div>
            <div className="preview-demo">
              <StoryPreview
                title="雨后的街角"
                paragraphs={[
                  "雨刚刚停下，街道上还留着浅浅的水洼。便利店的灯光映在地面，远处传来电车驶过的声音。",
                  "你注意到店门口有一只湿漉漉的小猫，正抬头看着你。"
                ]}
                choices={[
                  { label: "走近看看小猫", detail: "你蹲下身，小猫试探着向你靠近。" },
                  { label: "去便利店买点东西", detail: "店员递给你一条干净的小毛巾。" }
                ]}
              />
            </div>
          </section>
          <section className="proto-panel">
            <div className="proto-panel-head">
              <div>
                <h2>组件来源</h2>
                <p className="proto-panel-note">先验证可移植的预览呈现层，再继续搭建三步创建台与完整手机沙盒。</p>
              </div>
            </div>
            <div className="source-note">
              <strong>InkPad · Story Preview</strong>
              <p>本次抽取并改写故事正文段落、选项列表和预览内容区的布局模式。没有引入 InkPad 的运行时、编译器或 UI 依赖。</p>
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

export default App
