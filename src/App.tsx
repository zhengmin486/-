import { useState } from "react";
import { StoryPreview } from "./components/StoryPreview";

const capabilityOptions = [
  { id: "dialogue", name: "互动对话", description: "通过选项推进一段互动故事。" },
  { id: "collect", name: "点击收集", description: "点击场景中的物品，收集并展示结果。" },
];

function App() {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("雨后的街角");
  const [description, setDescription] = useState("一段发生在雨后街角的轻松互动故事。");
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>(["dialogue", "collect"]);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);
  const [sandboxState, setSandboxState] = useState("待机");
  const [events, setEvents] = useState<string[]>(["SDK 初始化完成"]);

  const logEvent = (name: string, detail: string) => {
    setEvents((current) => [`${new Date().toLocaleTimeString()}  ${name}  ${detail}`, ...current].slice(0, 30));
  };

  const toggleCapability = (id: string) => {
    setSelectedCapabilities((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
    setError("");
  };

  const nextStep = () => {
    if (step === 0 && (!title.trim() || !description.trim())) {
      setError("请填写作品名称和内容简介后再继续。");
      return;
    }
    if (step === 1 && selectedCapabilities.length === 0) {
      setError("请至少选择一项作品能力。");
      return;
    }
    setError("");
    setStep((current) => Math.min(2, current + 1));
  };

  const publish = () => {
    if (!title.trim() || !description.trim() || selectedCapabilities.length === 0) {
      setError("请先完成必填信息和能力配置。");
      setStep(!title.trim() || !description.trim() ? 0 : 1);
      return;
    }
    setError("");
    setPublished(true);
    logEvent("project.published", title);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">小</div>
        <div>
          <div className="brand-name">小小世界</div>
          <div className="brand-caption">创作者发布台</div>
        </div>
        <div className="topbar-right"><div className="proto-switch">{["待机", "编辑", "运行", "暂停"].map((state) => <button key={state} type="button" className={`switch-chip ${sandboxState === state ? "is-active" : ""}`} onClick={() => { setSandboxState(state); logEvent("sandbox.state_changed", state); }}>{state}</button>)}</div><span className="draft-tag">{published ? "已发布" : "未发布项目"}</span></div>
      </header>

      <section className="workspace">
        <div className="workspace-intro">
          <p className="eyebrow">CREATOR STUDIO</p>
          <h1>把你的想法，<span>变成一个小世界。</span></h1>
          <p className="welcome-copy">完成简单配置，在手机沙盒中预览并体验你的作品。</p>
        </div>

        <div className="workspace-grid">
          <section className="proto-panel creator-panel">
            <div className="proto-panel-head">
              <div>
                <h2>创建作品</h2>
                <p className="proto-panel-note">跟随三个步骤完成作品配置。</p>
              </div>
              <span className="step-count">STEP {step + 1} / 3</span>
            </div>

            <nav className="proto-nav" aria-label="创建步骤">
              {["基础信息", "能力配置", "确认发布"].map((label, index) => (
                <button
                  className={`nav-tab ${step === index ? "is-active" : ""} ${step > index ? "is-done" : ""}`}
                  key={label}
                  type="button"
                  onClick={() => { setError(""); setStep(index); }}
                >
                  <span className="step-number">{index + 1}</span>{label}
                </button>
              ))}
            </nav>

            {step === 0 && (
              <div className="form-section">
                <div className="form-heading">
                  <h3>先介绍你的作品</h3>
                  <p>为这个小世界取一个名字，再写一段简短介绍。</p>
                </div>
                <label className="field-label" htmlFor="work-title">作品名称 <span>必填</span></label>
                <input id="work-title" className="creator-input" value={title} maxLength={24}
                  onChange={(event) => { setTitle(event.target.value); setError(""); }}
                  placeholder="例如：雨后的街角" />
                <div className="field-meta">{title.length}/24</div>
                <label className="field-label" htmlFor="work-description">内容简介 <span>必填</span></label>
                <textarea id="work-description" className="creator-textarea" value={description} maxLength={120}
                  onChange={(event) => { setDescription(event.target.value); setError(""); }}
                  placeholder="用一两句话描述你的作品..." />
                <div className="field-meta">{description.length}/120</div>
              </div>
            )}

            {step === 1 && (
              <div className="form-section">
                <div className="form-heading">
                  <h3>选择作品能力</h3>
                  <p>为作品添加互动方式。可以同时选择两项。</p>
                </div>
                <div className="capability-list">
                  {capabilityOptions.map((item) => {
                    const checked = selectedCapabilities.includes(item.id);
                    return (
                      <button className={`capability-card ${checked ? "is-selected" : ""}`}
                        type="button" key={item.id} onClick={() => toggleCapability(item.id)}>
                        <span className="capability-check">{checked ? "✓" : ""}</span>
                        <span className="capability-copy">
                          <strong>{item.name}</strong>
                          <small>{item.description}</small>
                        </span>
                        <span className="capability-state">{checked ? "已添加" : "添加"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="form-section">
                <div className="form-heading">
                  <h3>确认作品信息</h3>
                  <p>检查配置，确认后即可发布到预览沙盒。</p>
                </div>
                <div className="review-card">
                  <span className="review-label">作品名称</span>
                  <strong>{title || "尚未填写"}</strong>
                  <span className="review-label">内容简介</span>
                  <p>{description || "尚未填写"}</p>
                  <span className="review-label">已选能力</span>
                  <div className="review-tags">
                    {capabilityOptions.filter((item) => selectedCapabilities.includes(item.id)).map((item) =>
                      <span key={item.id}>{item.name}</span>
                    )}
                    {selectedCapabilities.length === 0 && <small>尚未选择能力</small>}
                  </div>
                </div>
                {published && <div className="publish-success">作品已发布，可以在右侧手机沙盒中体验。</div>}
              </div>
            )}

            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="form-actions">
              <button className="secondary-button" type="button" disabled={step === 0}
                onClick={() => { setError(""); setStep((current) => Math.max(0, current - 1)); }}>上一步</button>
              {step < 2 ? (
                <button className="primary-button" type="button" onClick={nextStep}>下一步</button>
              ) : (
                <button className="primary-button" type="button" onClick={publish}>{published ? "重新发布" : "确认发布"}</button>
              )}
            </div>
          </section>

          <div className="preview-column">
            <section className="proto-panel preview-panel">
              <div className="proto-panel-head">
                <div>
                  <h2>手机沙盒</h2>
                  <p className="proto-panel-note">实时预览作品内容与互动效果。</p>
                </div>
                <span className="preview-size">375 × 812</span>
              </div>
              <div className="phone-frame">
                <div className="phone-status"><span>9:41</span><span>● ● ●</span></div>
                <div className="phone-appbar"><span>小小世界</span><span>•••</span></div>
                <div className="phone-content">
                  <div className="phone-work-title">{title || "未命名作品"}</div>
                  <p className="phone-work-description">{description || "作品简介将在这里显示。"}</p>
                  {selectedCapabilities.includes("dialogue") ? (
                    <StoryPreview
                      title="故事片段"
                      paragraphs={["雨刚刚停下，街道上还留着浅浅的水洼。便利店的灯光映在地面，远处传来电车驶过的声音。", "你注意到店门口有一只湿漉漉的小猫，正抬头看着你。"]}
                      choices={[
                        { label: "走近看看小猫", detail: "你蹲下身，小猫试探着向你靠近。" },
                        { label: "去便利店买点东西", detail: "店员递给你一条干净的小毛巾。" }
                      ]}
                      onChoice={(choice) => logEvent("dialogue.choice_selected", choice.label)}
                    />
                  ) : <div className="capability-placeholder">互动对话能力尚未添加</div>}
                  {selectedCapabilities.includes("collect") && (
                    <button className="collect-demo" type="button" onClick={() => logEvent("collect.item_collected", "雨滴徽章")}>点击收集：雨滴徽章</button>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
        <section className="proto-panel sdk-panel"><div className="proto-panel-head"><div><h2>SDK 事件日志</h2><p className="proto-panel-note">沙盒交互与状态变化会记录在这里。</p></div><button className="clear-log" type="button" onClick={() => setEvents([])}>清空</button></div><div className="event-log">{events.length ? events.map((event, index) => <div className="event-line" key={`${event}-${index}`}>{event}</div>) : <div className="empty-log">暂无事件</div>}</div></section>
      </section>
    </main>
  );
}

export default App;
