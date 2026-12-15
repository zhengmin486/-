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

      <section className="welcome">
        <p className="eyebrow">CREATOR STUDIO</p>
        <h1>把你的想法，<span>变成一个小世界。</span></h1>
        <p className="welcome-copy">在这里创建互动内容，并在手机沙盒中即时体验。</p>
        <div className="setup-card">
          <div className="setup-icon">✦</div>
          <div>
            <strong>工作台初始化完成</strong>
            <p>接下来将搭建三步创建流程与手机预览沙盒。</p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default App