/**
 * Structured Academic Literature Seminar Dataset — Vaswani et al., NeurIPS 2017
 * "Attention Is All You Need" (arXiv:1706.03762)
 *
 * Designed as a reusable "管中窥豹" Paper Reading Seminar Template (12 Slides):
 *   Act I   (02–03): Research Background & Core Bottleneck (文献研究背景)
 *   Act II  (04–07): Core Mechanism Walkthrough (核心方法精解)
 *   Act III (08)   : Experimental Pareto Evidence (关键实验证据)
 *   Act IV  (09)   : Research Taste Exploration (好 Taste 的探索)
 *   Act V   (10)   : Transferable Methodological Takeaways (学到的方法总结)
 *   Act VI  (11–12): Critical Ideas & Future Vision (对这个方向的思考与管中窥豹)
 */

export const SLIDES_META = [
  {
    id: 'cover',
    section: 'Title',
    shortTitle: '封面 · 文献精读汇报',
    title: 'Attention Is All You Need',
    summary: '以“管中窥豹”视角精读经典序列建模论文：背景、方法、品味与延伸思考',
    duration: '1.0 min',
    notes: '开场明确本次组会文献汇报主线：不只复述架构细节，而是从研究背景、核心机制、实验与研究品味（Taste）、可迁移方法论及我对方向的延伸思考五个维度系统拆解。',
  },
  {
    id: 'background',
    section: '01 / Background',
    shortTitle: '研究背景与技术困局',
    title: '研究背景：2017 年前的序列建模三难困局',
    summary: '从 Seq2Seq RNN、外挂注意力到 ConvS2S：历史演进脉络与核心研究缺口',
    duration: '1.5 min',
    notes: '回顾 2014–2017 年序列建模的真实格局：RNN 串行不可并行、CNN 感受野受限需深层堆叠，而注意力一直仅作为 RNN 的“外挂补丁”。可点击四个年代节点对比并行度、长程直连与硬件亲和度。',
  },
  {
    id: 'bottleneck',
    section: '02 / Core Problem',
    shortTitle: '痛点实证：串行 vs 直连',
    title: '痛点实证：O(n) 串行衰减 vs. O(1) 全局直连',
    summary: '直观对比 RNN 隐状态顺序衰减瓶颈与纯自注意力一步全局连接',
    duration: '1.5 min',
    notes: '将研究背景中的痛点具体化为物理动态：左侧 RNN 必须按 t=1..6 串行推进且首词信息指数衰减；右侧自注意力在 t=1 一步完成全局词对连接，彻底释放 GPU 并行吞吐。',
  },
  {
    id: 'architecture',
    section: '03 / Methodology I',
    shortTitle: '整体架构信号流',
    title: '核心方法：极简同构编解码器信号流',
    summary: '交互式编解码器张量流蓝图 + Base / Big 规格对照与 KaTeX 公式',
    duration: '1.5 min',
    notes: '点击架构图任意模块聚焦其张量路径与数学公式：注意全架构完全由多头注意力、逐位 FFN 与残差归一化同构堆叠而成，没有任何循环或卷积算子。',
  },
  {
    id: 'sdpa',
    section: '04 / Methodology II',
    shortTitle: '缩放点积与梯度物理',
    title: '核心原语：缩放点积注意力的梯度物理',
    summary: '交互验证 ÷√d_k 如何阻止高维点积方差膨胀与 Softmax 梯度消失',
    duration: '1.5 min',
    notes: '现场切换「开启 / 关闭 ÷√d_k」并拖动 d_k：直观演示未缩放时高斯分布冲入饱和区、Softmax 切线打平、梯度指针归零与注意力矩阵坍缩。',
  },
  {
    id: 'multihead',
    section: '05 / Methodology III',
    shortTitle: '多头子空间棱镜',
    title: '表征分工：8 × 64 维多头子空间棱镜',
    summary: '斜轴测三平面棱镜展示指代、句法与因果多头并行路由',
    duration: '1.5 min',
    notes: '单个注意力头容易对多种语义关系做平均而变糊；将 512 维切分为 8×64 维独立投影子空间后，总算力不变，但各头自发分工捕获指代、句法与因果关系。',
  },
  {
    id: 'positional',
    section: '06 / Methodology IV',
    shortTitle: '位置即相位时钟',
    title: '序列秩序：旋转不变的正余弦相位时钟',
    summary: '多频波谱热力图 + 6 通道单位圆刚性旋转扇区证明 PE_{pos+Δk} = R(Δk)·PE_{pos}',
    duration: '1.5 min',
    notes: '扔掉递归后必须重新注入词序：正余弦多频编码让任意固定偏移 Δk 都对应恒定的线性旋转矩阵 R(Δk)，图中蓝色刚性扇区在扫描 pos 时大小始终不变。',
  },
  {
    id: 'benchmarks',
    section: '07 / Evidence',
    shortTitle: '实验证据与帕累托突破',
    title: '实验验证：精度、算力与跨任务帕累托突破',
    summary: 'WMT14 英德 28.4 / 英法 41.8 BLEU 对数算力前沿 + WSJ 句法分析 92.7 F1',
    duration: '1.5 min',
    notes: '可一键切换 EN→DE / EN→FR 查看散点形变：Base 仅用 ConvS2S 约 1/23 的训练算力即打破所有单模型与集成纪录；同时在 WSJ 句法分析上零魔改达 92.7 F1。',
  },
  {
    id: 'taste',
    section: '08 / Research Taste',
    shortTitle: '好 Taste 的探索',
    title: '好 Taste 的探索：论文背后的 4 个研究品味',
    summary: '减法美学与实证探针 · Table 1 问题重构 · Table 3 诚实消融 · 工程稳态直觉',
    duration: '2.5 min',
    notes: '本页是文献精读的核心亮点！切换顶部 4 个品味维度，结合实时动画证据拆解作者的顶流 Taste：敢做减法、先做复杂度第一性原理诊断、诚实报告正余弦与学习型位置编码持平、以及 Noam 预热与 Label Smoothing 的细节洞察。',
  },
  {
    id: 'takeaways',
    section: '09 / Takeaways',
    shortTitle: '学到的方法论总结',
    title: '方法论沉淀：从这篇论文学到的 4 条可迁移范式',
    summary: '算力共设计 · 让位于规模的弱偏置 · 解耦与稳态护栏 · 理论-消融-探针验证闭环',
    duration: '2.0 min',
    notes: '跳出 Transformer 本身，提炼 4 条可直接迁移到我们自己课题的通用科研方法论；点击任一节点或卡片，查看它在完整科研闭环中的作用与实践准则。',
  },
  {
    id: 'ideas',
    section: '10 / Reflections',
    shortTitle: '局限审视与方向思考',
    title: '方向思考：局限审视与我的 3 个延伸设想',
    summary: '直击原论文暴露的 O(n²) 长度墙、静态全算与纯文本边界，提出可验证延伸方向',
    duration: '2.0 min',
    notes: '以批判性研究视角审视这篇“普通论文”留下的真实缺口：O(n²) 复杂度与 KV 显存墙、绝对位置外推与均匀算力浪费、以及跨模态泛化潜力；点击三条轨迹查看对应假说与切入实验。',
  },
  {
    id: 'closing',
    section: '11 / Outlook',
    shortTitle: '管中窥豹与 Q&A',
    title: '管中窥豹：从一篇翻译论文看范式跃迁',
    summary: '架构演进脉络总览与组会讨论启示 · Questions & Discussion',
    duration: '1.0 min',
    notes: '以 2017–Present 的架构演进流收束全场：一篇最初瞄准 WMT 机器翻译的论文，因坚持第一性原理与极简同构品味，最终演化为整个基础模型时代的通用底座。欢迎提问交流！',
  },
];

/* Slide 04: Architecture Inspector Nodes (with LaTeX formulas) */
export const ARCH_MODULES = {
  enc_embed: {
    id: 'enc_embed',
    side: 'Encoder · 输入层',
    title: 'Input Embedding + PE',
    tensorIn: '[B, L_src]',
    tensorOut: '[B, L_src, 512]',
    params: '共享 37k BPE 词表',
    tex: 'X_0 = \\mathrm{Embed}(x)\\sqrt{d_{\\mathrm{model}}} + \\mathrm{PE}(\\mathrm{pos})',
  },
  enc_mha: {
    id: 'enc_mha',
    side: 'Encoder · 子层 1 (×6)',
    title: 'Multi-Head Self-Attention',
    tensorIn: 'Q, K, V ∈ ℝ^(L×512)',
    tensorOut: '[B, L_src, 512]',
    params: 'h = 8, d_k = d_v = 64',
    tex: '\\mathrm{MHA}(X,X,X) = \\mathrm{Concat}(\\mathrm{head}_1,\\dots,\\mathrm{head}_8)W^O',
  },
  enc_norm: {
    id: 'enc_norm',
    side: 'Encoder · 残差与归一化',
    title: 'Residual & LayerNorm',
    tensorIn: 'x + Sublayer(x)',
    tensorOut: '[B, L_src, 512]',
    params: 'Post-LN · Dropout 0.1',
    tex: 'y = \\mathrm{LayerNorm}\\bigl(x + \\mathrm{Dropout}(\\mathrm{Sublayer}(x))\\bigr)',
  },
  enc_ffn: {
    id: 'enc_ffn',
    side: 'Encoder · 子层 2 (×6)',
    title: 'Position-wise FFN',
    tensorIn: '[B, L_src, 512]',
    tensorOut: '[B, L_src, 512]',
    params: '512 → 2048 → 512',
    tex: '\\mathrm{FFN}(x) = \\max(0, xW_1 + b_1)W_2 + b_2',
  },
  dec_masked: {
    id: 'dec_masked',
    side: 'Decoder · 子层 1 (×6)',
    title: 'Masked Self-Attention',
    tensorIn: '[B, L_tgt, 512]',
    tensorOut: '[B, L_tgt, 512]',
    params: '上三角掩码 −∞',
    tex: '\\mathrm{softmax}\\!\\left(\\frac{QK^\\top + M_{\\mathrm{causal}}}{\\sqrt{d_k}}\\right)V',
  },
  dec_cross: {
    id: 'dec_cross',
    side: 'Decoder · 子层 2 (×6)',
    title: 'Cross-Attention',
    tensorIn: 'Q: Dec · K,V: Enc',
    tensorOut: '[B, L_tgt, 512]',
    params: '跨语言语义对齐桥梁',
    tex: '\\mathrm{CrossAttn}(Q_{\\mathrm{dec}},\\, K_{\\mathrm{enc}},\\, V_{\\mathrm{enc}})',
  },
  dec_ffn: {
    id: 'dec_ffn',
    side: 'Decoder · 子层 3 (×6)',
    title: 'Decoder FFN',
    tensorIn: '[B, L_tgt, 512]',
    tensorOut: '[B, L_tgt, 512]',
    params: 'd_ff = 2048 (Big 4096)',
    tex: '\\mathrm{FFN}(z) = \\mathrm{ReLU}(zW_1 + b_1)W_2 + b_2',
  },
  output_head: {
    id: 'output_head',
    side: '输出端 · 概率生成',
    title: 'Linear + Softmax',
    tensorIn: '[B, L_tgt, 512]',
    tensorOut: '[B, L_tgt, |V|≈37k]',
    params: '与 Embedding 权重绑定',
    tex: 'P(y_t \\mid y_{<t}, X) = \\mathrm{softmax}(h_t W_{\\mathrm{vocab}}^\\top)',
  },
};

/* Slide 05: SDPA Interactive Example */
export const SDPA_TOKENS = ['The', 'model', 'attends', 'to', 'every', 'token'];
export const SDPA_BASE_Z = [
  [ 1.25,  1.60,  0.15, -0.40, -0.30,  0.10],
  [ 0.85,  1.40,  1.75, -0.25,  0.20,  0.45],
  [-0.20,  1.35,  0.90,  0.65,  1.20,  1.85],
  [-0.35,  0.10,  1.30,  0.80,  1.15,  1.45],
  [-0.25,  0.15,  0.55,  0.40,  1.05,  1.95],
  [ 0.10,  0.75,  1.25,  0.30,  1.65,  1.50],
];

/* Slide 06: Multi-Head Attention Interactive Example */
export const MHA_SENTENCE = [
  'The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired', '.'
];

export const MHA_HEADS = [
  {
    id: 'coref',
    name: 'Head 1 · 指代消解',
    enName: 'Anaphora',
    focusIndex: 7,
    edges: [
      [7, 1, 0.54], [7, 0, 0.18], [7, 10, 0.14], [7, 5, 0.06], [7, 7, 0.08],
      [10, 7, 0.44], [10, 1, 0.28], [10, 9, 0.16], [10, 8, 0.12],
      [1, 0, 0.62], [1, 3, 0.22], [1, 1, 0.16],
      [5, 4, 0.58], [5, 3, 0.27], [5, 5, 0.15],
      [3, 1, 0.46], [3, 5, 0.36], [3, 2, 0.18],
    ],
  },
  {
    id: 'syntax',
    name: 'Head 2 · 句法依存',
    enName: 'Syntax',
    focusIndex: 3,
    edges: [
      [3, 2, 0.34], [3, 5, 0.38], [3, 1, 0.20], [3, 4, 0.08],
      [2, 3, 0.55], [2, 1, 0.31], [2, 2, 0.14],
      [8, 7, 0.48], [8, 10, 0.37], [8, 9, 0.15],
      [6, 3, 0.45], [6, 8, 0.38], [6, 10, 0.17],
      [9, 10, 0.72], [9, 8, 0.18], [9, 9, 0.10],
      [7, 8, 0.42], [7, 6, 0.28], [7, 10, 0.20], [7, 7, 0.10],
    ],
  },
  {
    id: 'causal',
    name: 'Head 3 · 因果语义',
    enName: 'Causality',
    focusIndex: 10,
    edges: [
      [10, 6, 0.31], [10, 2, 0.24], [10, 3, 0.26], [10, 1, 0.19],
      [6, 2, 0.33], [6, 3, 0.30], [6, 10, 0.37],
      [7, 10, 0.41], [7, 6, 0.25], [7, 1, 0.22], [7, 3, 0.12],
      [3, 10, 0.32], [3, 6, 0.29], [3, 2, 0.24], [3, 5, 0.15],
      [11, 3, 0.38], [11, 10, 0.42], [11, 1, 0.20],
    ],
  },
];

/* Table 1 Theoretical Complexity */
export const COMPLEXITY_TABLE = [
  {
    layer: 'Self-Attention',
    complexityTex: '\\mathcal{O}(n^2 \\cdot d)',
    seqOpsTex: '\\mathcal{O}(1)',
    maxPathTex: '\\mathcal{O}(1)',
    highlight: true,
  },
  {
    layer: 'Recurrent (RNN)',
    complexityTex: '\\mathcal{O}(n \\cdot d^2)',
    seqOpsTex: '\\mathcal{O}(n)',
    maxPathTex: '\\mathcal{O}(n)',
    highlight: false,
  },
  {
    layer: 'Convolutional',
    complexityTex: '\\mathcal{O}(k \\cdot n \\cdot d^2)',
    seqOpsTex: '\\mathcal{O}(1)',
    maxPathTex: '\\mathcal{O}(\\log_k n)',
    highlight: false,
  },
  {
    layer: 'Restricted Self-Attn',
    complexityTex: '\\mathcal{O}(r \\cdot n \\cdot d)',
    seqOpsTex: '\\mathcal{O}(1)',
    maxPathTex: '\\mathcal{O}(n / r)',
    highlight: false,
  },
];

/* Slide 08: Table 2 WMT 2014 Benchmarks */
export const WMT14_RESULTS = [
  { model: 'ByteNet', family: 'CNN', enDe: 23.75, enFr: null, flopsDe: null, flopsFr: null, ensemble: false },
  { model: 'Deep-Att + PosUnk', family: 'RNN', enDe: null, enFr: 39.20, flopsDe: null, flopsFr: 1.0e20, ensemble: false },
  { model: 'GNMT + RL', family: 'RNN', enDe: 24.60, enFr: 39.92, flopsDe: 2.3e19, flopsFr: 1.4e20, ensemble: false },
  { model: 'ConvS2S', family: 'CNN', enDe: 25.16, enFr: 40.46, flopsDe: 9.6e18, flopsFr: 1.5e20, ensemble: false },
  { model: 'MoE', family: 'RNN', enDe: 26.03, enFr: 40.56, flopsDe: 2.0e19, flopsFr: 1.2e20, ensemble: false },
  { model: 'Deep-Att + PosUnk (Ens.)', family: 'RNN', enDe: null, enFr: 40.40, flopsDe: null, flopsFr: 8.0e20, ensemble: true },
  { model: 'GNMT + RL (Ens.)', family: 'RNN', enDe: 26.30, enFr: 41.16, flopsDe: 1.8e20, flopsFr: 1.1e21, ensemble: true },
  { model: 'ConvS2S (Ens.)', family: 'CNN', enDe: 26.36, enFr: 41.29, flopsDe: 7.7e19, flopsFr: 1.2e21, ensemble: true },
  { model: 'Transformer (base)', family: 'Transformer', enDe: 27.30, enFr: 38.10, flopsDe: 3.3e18, flopsFr: 3.3e18, ensemble: false },
  { model: 'Transformer (big)', family: 'Transformer', enDe: 28.40, enFr: 41.80, flopsDe: 2.3e19, flopsFr: 2.3e19, ensemble: false },
];

/* Table 3 Ablation Study */
export const ABLATION_BASE = { bleu: 25.8, ppl: 4.92 };

export const ABLATION_GROUPS = [
  {
    id: 'A',
    name: 'A · 头数 h',
    rows: [
      { label: 'h = 1 (d_k = 512)', bleu: 24.9, ppl: 5.29 },
      { label: 'h = 4 (d_k = 128)', bleu: 25.5, ppl: 5.00 },
      { label: 'h = 8 (Base · 64)', bleu: 25.8, ppl: 4.92, isBase: true },
      { label: 'h = 16 (d_k = 32)', bleu: 25.8, ppl: 4.91 },
      { label: 'h = 32 (d_k = 16)', bleu: 25.4, ppl: 5.01 },
    ],
  },
  {
    id: 'B',
    name: 'B · 键维 d_k',
    rows: [
      { label: 'd_k = 16 (h = 8)', bleu: 25.1, ppl: 5.16 },
      { label: 'd_k = 32 (h = 8)', bleu: 25.4, ppl: 5.01 },
      { label: 'd_k = 64 (Base)', bleu: 25.8, ppl: 4.92, isBase: true },
    ],
  },
  {
    id: 'C',
    name: 'C · 模型规模',
    rows: [
      { label: 'N = 2 (36M)', bleu: 23.7, ppl: 6.11 },
      { label: 'd = 256 (28M)', bleu: 24.5, ppl: 5.75 },
      { label: 'N = 4 (50M)', bleu: 25.3, ppl: 5.19 },
      { label: 'Base: N=6 (65M)', bleu: 25.8, ppl: 4.92, isBase: true },
      { label: 'd = 1024 (168M)', bleu: 26.0, ppl: 4.66 },
      { label: 'Big: h=16 (213M)', bleu: 26.4, ppl: 4.33 },
    ],
  },
  {
    id: 'D',
    name: 'D · Dropout',
    rows: [
      { label: 'P_drop = 0.0', bleu: 24.6, ppl: 5.77 },
      { label: 'P_drop = 0.1 (Base)', bleu: 25.8, ppl: 4.92, isBase: true },
      { label: 'P_drop = 0.2', bleu: 25.5, ppl: 4.95 },
    ],
  },
  {
    id: 'E',
    name: 'E · 位置编码',
    rows: [
      { label: 'Learned Pos. Emb.', bleu: 25.7, ppl: 4.92 },
      { label: 'Sinusoidal PE (Base)', bleu: 25.8, ppl: 4.92, isBase: true },
    ],
  },
];

/* Table 4 WSJ Constituency Parsing */
export const WSJ_PARSING = [
  { model: 'Vinyals & Kaiser (2014)', f1: 88.3, highlight: false },
  { model: 'Petrov et al. (2006)', f1: 90.4, highlight: false },
  { model: 'Transformer (WSJ only)', f1: 91.3, highlight: true },
  { model: 'Dyer et al. (2016) RNNG', f1: 91.7, highlight: false },
  { model: 'Transformer (Semi-sup.)', f1: 92.7, highlight: true },
];
