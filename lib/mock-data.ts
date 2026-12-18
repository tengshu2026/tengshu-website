export type Product = {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  tagline: string;
  description: string;
  image: string;
  applications: string;
  featured?: boolean;
  isPublished: boolean;
  specs: { label: string; value: string }[];
};

export const products: Product[] = [
  {
    id: "aether-x8", name: "AETHER X8", category: "enterprise", categoryLabel: "行业级无人机",
    tagline: "为复杂任务而生",
    description: "模块化工业飞行平台，为巡检、测绘与应急任务提供稳定可靠的空中作业能力。",
    image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1400&q=85", applications: "电力巡检 · 测绘勘探 · 应急响应", isPublished: true, featured: true,
    specs: [{ label: "最大续航", value: "55 min" }, { label: "最大载荷", value: "3.2 kg" }, { label: "抗风等级", value: "12 m/s" }],
  },
  {
    id: "terra-m4", name: "TERRA M4", category: "agriculture", categoryLabel: "农业植保",
    tagline: "让每一寸土地更高效",
    description: "面向规模化农业的智能作业平台，以精准感知与高效作业赋能现代农业。",
    image: "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1400&q=85", applications: "农田巡查 · 精准植保 · 农业测绘", isPublished: true, featured: true,
    specs: [{ label: "作业效率", value: "24 ha/h" }, { label: "药箱容量", value: "30 L" }, { label: "喷幅", value: "8–12 m" }],
  },
  {
    id: "sentry-v2", name: "SENTRY V2", category: "inspection", categoryLabel: "智能巡检",
    tagline: "看见更远，判断更准",
    description: "融合多传感器载荷与智能航线规划，为基础设施巡检带来清晰、高效的空中视角。",
    image: "https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=1400&q=85", applications: "能源巡检 · 设施巡查 · 空中安防", isPublished: true, featured: true,
    specs: [{ label: "热成像", value: "640 × 512" }, { label: "变焦能力", value: "30× Hybrid" }, { label: "图传距离", value: "15 km" }],
  },
  {
    id: "swift-cargo", name: "SWIFT CARGO", category: "logistics", categoryLabel: "低空物流",
    tagline: "连接地面与天空",
    description: "专为点对点低空运输打造，探索安全、灵活、高效的城市与区域物流网络。",
    image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1400&q=85", applications: "医疗物资 · 紧急备件 · 点对点运输", isPublished: false,
    specs: [{ label: "最大航程", value: "35 km" }, { label: "有效载荷", value: "8 kg" }, { label: "巡航速度", value: "16 m/s" }],
  },
];

export type Solution = {
  id: string; number: string; name: string; english: string; image: string;
  intro: string; pain: string; answer: string; value: string;
};

export const solutions: Solution[] = [
  { id: "cinema", number: "01", name: "航拍影视", english: "AERIAL CINEMATOGRAPHY", image: "https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=1800&q=85", intro: "从高空视角，打开影像表达的新维度。", pain: "传统高空拍摄受场地、设备与机位限制，复杂镜头的执行成本高。", answer: "以灵活飞行平台搭载专业影像载荷，覆盖动态跟拍、远距离取景与复杂地形拍摄。", value: "提升拍摄机动性与创作自由度，让高质量空中影像更易抵达。" },
  { id: "agriculture", number: "02", name: "农业植保", english: "PRECISION AGRICULTURE", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=85", intro: "让精准作业覆盖每一片田野。", pain: "大面积农田作业耗时耗力，地形差异与人工调度影响作业效率。", answer: "结合航线规划、精准喷洒与作业数据，支持规模化田块的高效巡查和植保。", value: "减少人工负担与资源浪费，提升作业覆盖效率和管理可视性。" },
  { id: "energy", number: "03", name: "电力巡检", english: "ENERGY INSPECTION", image: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1800&q=85", intro: "以安全、连续的空中视角守护能源网络。", pain: "线路跨度大、环境复杂，人工巡检存在效率和安全性挑战。", answer: "通过无人机航线巡查与可见光、热成像载荷，辅助发现设备异常与隐患。", value: "降低高危区域人工巡检压力，提升巡检覆盖率和隐患发现效率。" },
  { id: "rescue", number: "04", name: "应急救援", english: "EMERGENCY RESPONSE", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85", intro: "让关键视野先一步抵达现场。", pain: "灾害现场信息不完整、道路受阻，救援力量难以及时掌握全局。", answer: "快速部署空中侦察与实时影像回传，辅助现场态势感知和救援路径判断。", value: "加快现场信息获取与协同决策，为救援争取更多响应时间。" },
  { id: "logistics", number: "05", name: "物流运输", english: "LOW-ALTITUDE LOGISTICS", image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=85", intro: "探索更灵活的低空运输连接。", pain: "偏远区域、复杂地形和末端配送带来时间与交通成本压力。", answer: "以无人机运输平台连接起降点，探索医疗物资、紧急备件等场景的点对点运输。", value: "拓展配送路径选择，提升特定场景下的响应速度与可达性。" },
  { id: "mapping", number: "06", name: "测绘勘探", english: "MAPPING & SURVEY", image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1800&q=85", intro: "把复杂地表转化为清晰、可用的数据。", pain: "传统测绘作业周期长，复杂或大范围地形的数据采集难度高。", answer: "通过航测影像采集与专业数据处理流程，为测绘、勘察和规划提供空中数据基础。", value: "提升大范围采集效率，帮助项目更快获得直观、完整的地表信息。" },
];

export const siteInfo = {
  companyName: "腾树科技", brandName: "Altree", homeSlogan: "让低空，\n连接更多可能。",
  homeIntro: "以无人机为起点，以低空经济为方向。腾树科技持续探索智能飞行技术与产业场景的深度融合。",
  companyIntro: "腾树科技（Altree）专注无人机与低空经济领域，致力于以可靠的飞行平台、智能化产品与行业解决方案，推动空中能力融入真实产业。我们相信，天空不仅是新的空间，更是连接效率、数据与未来生活的全新维度。",
  vision: "让天空成为值得信赖的基础设施。", email: "hello@altree.tech", phone: "+86 400-800-2026", address: "中国 · 深圳",
};

