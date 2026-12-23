import type { Solution } from "@/lib/mock-data";

export const fallbackSolutions: Solution[] = [
  {
    id: "agriculture", number: "01", name: "农林植保", english: "AGRICULTURAL & FORESTRY PROTECTION",
    image: "/images/scene-agriculture.svg",
    intro: "让精准作业覆盖农田、果园与林地。",
    pain: "连片农田与坡地林果区域作业范围广，人工巡查和植保效率有限。",
    answer: "通过无人机巡田与航线规划，辅助识别作物异常，按地块开展精准喷洒。",
    value: "提高作业覆盖率，减轻人工负担，便于记录作业范围与进度。",
  },
  {
    id: "forest-fire", number: "02", name: "森林防火", english: "WILDFIRE PREVENTION",
    image: "/images/scene-rescue.svg",
    intro: "从空中巡查林区，辅助尽早发现烟点和异常热源。",
    pain: "林区地形复杂、巡护范围大，地面人员难以及时掌握偏远区域情况。",
    answer: "使用无人机进行例行巡护，结合可见光和热成像记录疑似火情位置，供地面人员核查。",
    value: "扩大巡护覆盖范围，缩短异常发现到核查的时间。",
  },
  {
    id: "energy", number: "03", name: "基建巡检", english: "INFRASTRUCTURE INSPECTION",
    image: "/images/scene-energy.svg",
    intro: "用空中视角检查电力线路、桥梁和工程设施。",
    pain: "部分设施位置高、跨度大或地面难以接近，人工巡检耗时且存在安全风险。",
    answer: "沿设施布设巡检航线，采集可见光影像并记录疑似缺陷位置，便于后续复核。",
    value: "减少高风险区域的现场作业频次，为维护计划提供可追溯影像。",
  },
  {
    id: "mapping", number: "04", name: "实景测绘", english: "REAL-SCENE MAPPING",
    image: "/images/scene-mapping.svg",
    intro: "把地形和工程现场转化为可查看、可比对的实景数据。",
    pain: "大范围或复杂地形的地面采集耗时，现场变化难以统一记录。",
    answer: "通过无人机航拍采集影像，根据项目需要生成正射影像或三维实景模型。",
    value: "提高现场采集效率，为规划、勘察和工程进度比对提供依据。",
  },
  {
    id: "logistics", number: "05", name: "应急配送", english: "EMERGENCY DELIVERY",
    image: "/images/scene-logistics.svg",
    intro: "为道路受阻或地面交通不便的区域补充配送路径。",
    pain: "山区、偏远地区和道路中断现场，急需的轻型物资难以及时抵达。",
    answer: "在具备飞行条件的区域，通过无人机连接临时起降点，运输应急药品、通信器材等轻型物资。",
    value: "补充地面运输能力，帮助急需物资更快抵达指定交接点。",
  },
  {
    id: "cinema", number: "06", name: "文旅航拍", english: "TOURISM AERIAL FILMING",
    image: "/images/scene-cinema.svg",
    intro: "用空中镜头呈现景区全貌、在地文化和活动现场。",
    pain: "地面机位难以完整呈现景观尺度、游览路线和大型活动场地。",
    answer: "结合景区特点规划航拍镜头，为宣传片、活动记录与目的地推广采集影像。",
    value: "丰富文旅传播素材，让观众更直观地了解目的地特色。",
  },
];
