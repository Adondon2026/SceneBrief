# SceneBrief 视觉风格模块 / V1

风格是可选的表现层，不是影片剧情、场景模型、相机、声音、字幕或渲染器本身。共享 DESIGN D01–D08 与审批、冻结、公开边界不变。原有独立 HTML 不追溯迁移。

| 风格 ID | 用途 | 当前状态 |
| --- | --- | --- |
| tactical-wireframe | 情报简报、结构关系、轨迹、系统解析；深底、克制线框 | V1 注册和适配接口；历史案例原画面保持冻结，未迁移 |
| illustrated-diorama | 手绘描边、低饱和色、柔光、微缩实体 | V1 注册和适配接口；城墙性能试验独立交付，未完成用户视觉及硬件性能验收 |

## 选用与挂载

在全片导演脚本记录 style ID、version、后端及质量档；必要时逐镜头声明覆盖并审查连续性。未知 ID 或不支持的后端明确报错，不默默换风格。导出固定 ID、参数和分辨率；交互降级不可改变物理状态或绝对时间轴。

```html
<script src="styles/registry.js"></script>
<script>
const visual = SceneBriefStyles.mount(rendererAdapter, "illustrated-diorama");
// rendererAdapter 由当前项目提供；持有 GPU/Canvas 资源与实现
visual.draw(frame); // 同一 frame：对象 ID、世界状态、相机、时间
visual.set("tactical-wireframe"); // 仅改变渲染表现
visual.dispose(); // 释放适配器专用资源
</script>
```

adapter.applyStyle(profile) 应配置材质、调色板及质量参数；drawWireframe(frame, profile) / drawIllustrated(frame, profile) 执行对应绘制；disposeStyle() 可选。样例代码只描述适配协议，不能单独渲染。注册新风格通过 register({id,name,version,backendMethod,palette,quality,draw})；新风格应有独立视觉试验，不修改已发布 ID 的含义。冻结版本保留原模块快照。独立 HTML 交付可内联 registry.js，禁止依赖 CDN。

## 手绘性能实施约定

- 先以相同场景、相机、分辨率、设备、后端比较；报告 FPS、帧耗时 P50/P95、三角面、绘制调用与阴影刷新次数；区分 WebGL 硬件、软件 WebGL 和 Canvas CPU。
- 静态场景几何合批；重复对象可实例化；圆角适量细分，保留主体轮廓。默认限制渲染 DPR 1.25、内部 1600×1000；更高画质需独立档位并复测。
- 静态阴影图缓存（1024、4 次采样起步），仅静态遮挡物或光源变更时刷新；动态小物体用近似接触阴影，必须披露近似，不适合要求精确动态投影的镜头。
- 纸面噪声预生成纹理并复用，不在每像素重复计算多层噪声；描边单独控制。不让完整网格线代替成熟情报画面的语义线条。
- 动画播放按时间驱动；暂停、静态与隐藏页面停止连续重绘；交互更新按需重绘。CPU 降级默认静止、标明后端，不能声称 GPU 性能已验收。
- 不把参数预算当作实测结果；最终以实际画面与同条件性能记录为准。此模块当前是表现层注册/挂载接口，不是统一渲染引擎；旧 Canvas 实现和新 WebGL 实现按案例逐步适配。

测试：`node styles/registry.test.cjs`。接口断言不代替实际视觉与性能验收。
