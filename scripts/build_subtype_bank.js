const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "data/animal_catalog_v2.json"), "utf8"));
const catalogById = Object.fromEntries(catalog.animals.map((animal) => [animal.id, animal]));

const axisOrder = ["attach", "expression", "pace", "goal", "social", "play"];
const scaleOptions = [
  { value: -2, label: "更像 A" },
  { value: -1, label: "有点像 A" },
  { value: 0, label: "都差不多" },
  { value: 1, label: "有点像 B" },
  { value: 2, label: "更像 B" },
];

const defaultAxes = {
  attach: "黏人/边界",
  expression: "直白/含蓄",
  pace: "安稳/探索",
  goal: "感受/推进",
  social: "小圈/多人",
  play: "认真/玩乐",
};

function subtypeImage(familyId, subtypeId) {
  return `./assets/subtype_heroes/transparent/${familyId}_${subtypeId}_hero_transparent.png`;
}

function q(familyId, index, a, b, impacts) {
  return {
    id: `${familyId}_SQ${String(index).padStart(2, "0")}`,
    sceneId: `${familyId}_SQ${String(index).padStart(2, "0")}`,
    a,
    b,
    impacts: impacts.map((impact) => ({ weight: 1, ...impact })),
  };
}

function subtype(familyId, id, name, keywords, summary, vector) {
  return {
    id: `${familyId}_${id}`,
    name,
    keywords,
    summary,
    image: subtypeImage(familyId, id),
    vector,
  };
}

const familySpecs = [
  {
    familyId: "cat",
    axes: { ...defaultAxes, attach: "贴贴/独立", pace: "宅家/巡游", play: "矜持/调皮" },
    subtypes: [
      subtype("cat", "ragdoll", "布偶", ["软乎乎", "会贴贴", "安全感"], "温柔黏人、情绪稳定，适合慢慢熟起来后互相安放的关系。", { attach: 1.8, expression: 0.7, pace: -1.0, goal: -1.0, social: -0.5, play: 0.7 }),
      subtype("cat", "siamese", "暹罗", ["话很多", "高回应", "黏人"], "表达直接、存在感强，喜欢把喜欢和不满都清楚说出来。", { attach: 1.2, expression: 1.8, pace: 0.8, goal: 0.1, social: 0.8, play: 1.2 }),
      subtype("cat", "maine_coon", "缅因", ["大只可靠", "成熟", "陪伴感"], "外表稳、内心暖，关系里既有保护感，也愿意一起开阔探索。", { attach: 0.8, expression: 0.6, pace: 0.5, goal: 0.9, social: 0.5, play: 0.6 }),
      subtype("cat", "british_shorthair", "英短", ["淡定", "慢热", "舒服"], "不急着表达，但会用稳定出现和日常细节证明在意。", { attach: 0.1, expression: -0.6, pace: -1.2, goal: -0.4, social: -0.7, play: -0.2 }),
      subtype("cat", "li_hua", "狸花", ["机灵", "会观察", "行动派"], "聪明灵活，有自己的判断，喜欢有一点野趣和自由度的相处。", { attach: -0.4, expression: 0.3, pace: 1.4, goal: 0.8, social: -0.2, play: 1.4 }),
      subtype("cat", "black_cat", "黑猫", ["神秘", "审美", "边界感"], "气质安静、有分寸，熟了之后才露出柔软和幽默。", { attach: -0.8, expression: -1.1, pace: 0.2, goal: 0.5, social: -1.0, play: 0.4 }),
      subtype("cat", "orange_tabby", "橘猫", ["热乎", "好相处", "快乐"], "亲切、松弛、好接近，擅长把关系过成有饭有笑的日常。", { attach: 1.5, expression: 1.2, pace: 0.4, goal: -1.0, social: 1.1, play: 1.6 }),
      subtype("cat", "russian_blue", "俄罗斯蓝猫", ["冷静", "慢热", "高级感"], "谨慎克制、很吃信任，适合安静但稳定的深度陪伴。", { attach: -1.1, expression: -1.3, pace: -0.7, goal: 0.6, social: -1.4, play: -0.4 }),
    ],
    questions: [
      q("cat", 1, "刚认识时我会先保持一点猫猫距离，观察对方稳不稳定。", "只要氛围舒服，我会很快开始贴近、分享和撒娇。", [{ axis: "attach", a: -1, b: 1, weight: 1.1 }]),
      q("cat", 2, "我更常用陪在旁边、记住细节来表达喜欢。", "我会直接把想你、喜欢你、需要你说出来。", [{ axis: "expression", a: -1, b: 1 }]),
      q("cat", 3, "理想约会更像窝在熟悉空间里，灯光舒服、有吃有喝。", "理想约会更像去新店、夜路、展览或城市角落巡游。", [{ axis: "pace", a: -1, b: 1 }]),
      q("cat", 4, "关系里我更看重舒服和被理解，目标可以慢慢来。", "关系里我会在意一起变好，最好有一点共同推进。", [{ axis: "goal", a: -1, b: 1 }]),
      q("cat", 5, "我更适合一对一熟人局，被太多人围着会想躲。", "我可以自然进入热闹局，也会享受被大家回应。", [{ axis: "social", a: -1, b: 1 }]),
      q("cat", 6, "我在喜欢的人面前也会保留一点矜持和体面。", "熟了以后我会明显变得搞怪、黏人、很会找乐子。", [{ axis: "play", a: -1, b: 1 }]),
      q("cat", 7, "被突然推进关系时，我会先想确认边界和安全感。", "如果对方给足回应，我会顺势进入更亲密的节奏。", [{ axis: "attach", a: -0.9, b: 0.9 }, { axis: "expression", a: -0.3, b: 0.5, weight: 0.4 }]),
      q("cat", 8, "我喜欢对方懂我的安静，不需要一直找话题。", "我喜欢对方能接住我的话头，互动越有来回越开心。", [{ axis: "expression", a: -0.8, b: 0.9 }, { axis: "play", a: -0.2, b: 0.5, weight: 0.5 }]),
      q("cat", 9, "我会被有审美、有分寸、不过度打扰的人吸引。", "我会被热乎、好笑、主动把我带进生活的人吸引。", [{ axis: "social", a: -0.7, b: 0.8 }, { axis: "play", a: -0.3, b: 0.8 }]),
      q("cat", 10, "我的猫系核心更像安静、慢热、只给少数人看见。", "我的猫系核心更像亲近、好奇、会把生活过得有声有色。", [{ axis: "attach", a: -0.6, b: 0.8 }, { axis: "pace", a: -0.4, b: 0.7 }, { axis: "play", a: -0.3, b: 0.7 }]),
    ],
  },
  {
    familyId: "dog",
    axes: { ...defaultAxes, attach: "陪伴/自主", pace: "安稳/运动", goal: "陪伴/任务" },
    subtypes: [
      subtype("dog", "golden_retriever", "金毛", ["温暖", "可靠", "大太阳"], "稳定温暖、回应慷慨，擅长把人照顾得很安心。", { attach: 1.7, expression: 1.3, pace: 0.3, goal: -0.5, social: 1.4, play: 1.1 }),
      subtype("dog", "labrador", "拉布拉多", ["开朗", "适应强", "陪玩"], "好相处、会配合，既能陪伴也能一起行动。", { attach: 1.5, expression: 1.4, pace: 1.0, goal: 0.2, social: 1.6, play: 1.3 }),
      subtype("dog", "border_collie", "边牧", ["聪明", "高能", "会规划"], "脑子转得快，喜欢一起解决问题、训练默契和升级关系。", { attach: 0.5, expression: 0.8, pace: 1.6, goal: 1.8, social: 0.7, play: 1.1 }),
      subtype("dog", "shiba_inu", "柴犬", ["独立", "有主见", "傲娇"], "可爱但不盲从，关系里需要尊重自主和个人节奏。", { attach: -0.8, expression: -0.5, pace: 0.7, goal: 0.5, social: -0.7, play: 0.2 }),
      subtype("dog", "samoyed", "萨摩耶", ["治愈", "笑脸", "热闹"], "明亮、亲近、感染力强，喜欢让关系保持轻松快乐。", { attach: 1.6, expression: 1.5, pace: -0.1, goal: -0.5, social: 1.7, play: 1.5 }),
      subtype("dog", "german_shepherd", "德牧", ["守护", "责任", "执行力"], "认真可靠，适合有责任、有承诺、有共同目标的关系。", { attach: 0.7, expression: 0.4, pace: 1.0, goal: 1.7, social: 0.2, play: 0.0 }),
      subtype("dog", "corgi", "柯基", ["机灵", "短腿快乐", "带气氛"], "小体型大存在感，擅长把日常变成轻松又有梗的互动。", { attach: 0.8, expression: 1.0, pace: 0.4, goal: 0.1, social: 1.0, play: 1.8 }),
      subtype("dog", "beagle", "比格", ["好奇", "爱玩", "气氛组"], "探索欲强，关系里需要新鲜感、笑声和一起乱逛的机会。", { attach: 1.1, expression: 1.3, pace: 1.5, goal: -0.2, social: 1.3, play: 1.6 }),
    ],
    questions: [
      q("dog", 1, "我表达在意时更像稳定守在旁边，少说但一直在。", "我表达在意时会很明显，夸奖、分享、主动靠近都不少。", [{ axis: "expression", a: -1, b: 1 }]),
      q("dog", 2, "我希望关系有各自空间，不需要每天都黏在一起。", "我希望重要的人能高频出现，日常陪伴越稳定越好。", [{ axis: "attach", a: -1, b: 1, weight: 1.1 }]),
      q("dog", 3, "我更喜欢散步、做饭、固定路线这类低压陪伴。", "我更喜欢运动、出门、临时计划，一起消耗能量。", [{ axis: "pace", a: -1, b: 1 }]),
      q("dog", 4, "我更在意今天开不开心，不太想把关系任务化。", "我会自然想安排计划、解决问题、让关系更往前走。", [{ axis: "goal", a: -1, b: 1 }]),
      q("dog", 5, "我更适合固定两三个人的小队，不爱复杂社交。", "我很容易融入大家，一群人一起玩会更有精神。", [{ axis: "social", a: -1, b: 1 }]),
      q("dog", 6, "我喜欢稳重可靠，不需要一直搞笑热场。", "我喜欢有玩闹感，能接梗、逗笑、把气氛撑起来。", [{ axis: "play", a: -1, b: 1 }]),
      q("dog", 7, "遇到压力时我会先稳住局面，承担该承担的事。", "遇到压力时我会先照顾情绪，让大家别太紧绷。", [{ axis: "goal", a: 1, b: -0.7 }, { axis: "attach", a: 0.2, b: 0.7, weight: 0.5 }]),
      q("dog", 8, "我喜欢明确规则和默契，知道彼此该怎么配合。", "我喜欢自由探索，边走边发现更好玩的安排。", [{ axis: "goal", a: 0.9, b: -0.2 }, { axis: "pace", a: -0.4, b: 0.9 }]),
      q("dog", 9, "我被靠谱、守约、关键时刻顶得住的人吸引。", "我被开朗、会回应、能把普通日子变快乐的人吸引。", [{ axis: "goal", a: 0.9, b: -0.5 }, { axis: "expression", a: -0.2, b: 0.8 }, { axis: "play", a: -0.3, b: 0.7 }]),
      q("dog", 10, "我的犬系核心更像忠诚、责任、稳定执行。", "我的犬系核心更像热情、陪伴、一起玩到很开心。", [{ axis: "goal", a: 0.9, b: -0.5 }, { axis: "attach", a: 0.2, b: 0.7 }, { axis: "play", a: -0.4, b: 0.8 }]),
    ],
  },
  {
    familyId: "rabbit",
    axes: { ...defaultAxes, attach: "安心贴近/谨慎留白", pace: "窝着/蹦出去", play: "温软/灵动" },
    subtypes: [
      subtype("rabbit", "holland_lop", "荷兰垂耳", ["温柔", "依赖感", "软软"], "很吃安全感，适合细水长流、温柔靠近的关系。", { attach: 1.5, expression: 0.2, pace: -1.4, goal: -1.0, social: -1.0, play: 0.3 }),
      subtype("rabbit", "dwarf_rabbit", "侏儒兔", ["小机灵", "谨慎", "跳跃感"], "敏感但灵活，喜欢在可控范围里探索新鲜感。", { attach: -0.5, expression: -0.6, pace: 0.8, goal: 0.4, social: -1.2, play: 1.1 }),
      subtype("rabbit", "lionhead", "狮子兔", ["可爱气场", "有存在感", "蓬松"], "外柔内有小气场，需要被看见，也需要舒服的互动感。", { attach: 0.4, expression: 0.8, pace: 0.2, goal: 0.1, social: 0.4, play: 1.5 }),
      subtype("rabbit", "angora", "安哥拉", ["蓬蓬", "慢节奏", "被照顾"], "偏慢热和柔软，关系里喜欢被耐心照顾、慢慢熟。", { attach: 0.8, expression: -0.2, pace: -1.1, goal: -0.7, social: -0.4, play: -0.2 }),
      subtype("rabbit", "rex", "雷克斯", ["干净利落", "触感派", "克制"], "舒适但不黏腻，偏好稳定、清爽、有分寸的相处。", { attach: 0.1, expression: 0.1, pace: -0.5, goal: 0.8, social: -0.3, play: -0.7 }),
    ],
    questions: [
      q("rabbit", 1, "我需要对方动作轻一点、节奏慢一点，才会放心靠近。", "如果对方温柔又主动，我会很快愿意待在对方身边。", [{ axis: "attach", a: -0.5, b: 1 }, { axis: "pace", a: -0.4, b: 0.2 }]),
      q("rabbit", 2, "我不太会立刻说需求，更习惯用反应和小动作表达。", "我会把想要被陪、想要被哄讲得比较清楚。", [{ axis: "expression", a: -1, b: 1 }]),
      q("rabbit", 3, "我喜欢窝在安全角落，熟悉的地方最能放松。", "我喜欢短短出门蹦一圈，有一点新鲜感会开心。", [{ axis: "pace", a: -1, b: 1 }]),
      q("rabbit", 4, "我希望关系先柔软舒服，不要太多要求。", "我希望关系有一点秩序和安排，这样更安心。", [{ axis: "goal", a: -0.8, b: 0.8 }]),
      q("rabbit", 5, "我更适合小范围亲近，不喜欢被很多人同时注意。", "我也可以在温和的多人局里慢慢活跃起来。", [{ axis: "social", a: -1, b: 0.8 }]),
      q("rabbit", 6, "我更喜欢安静陪伴，不需要太多闹腾。", "我喜欢可爱的小互动、小玩笑、小仪式感。", [{ axis: "play", a: -0.8, b: 1 }]),
      q("rabbit", 7, "关系不稳定时，我会先缩回自己的安全区。", "关系不稳定时，我会希望对方明确哄我、靠近我。", [{ axis: "attach", a: -0.6, b: 1 }, { axis: "expression", a: -0.3, b: 0.6 }]),
      q("rabbit", 8, "我会被耐心、干净、不会压迫我的人吸引。", "我会被有趣、会逗我、能带我轻松尝试的人吸引。", [{ axis: "pace", a: -0.6, b: 0.8 }, { axis: "play", a: -0.3, b: 0.9 }]),
      q("rabbit", 9, "我的可爱更偏软软被照顾。", "我的可爱更偏机灵有主意。", [{ axis: "attach", a: 0.6, b: -0.4 }, { axis: "goal", a: -0.5, b: 0.7 }, { axis: "play", a: 0.1, b: 0.8 }]),
      q("rabbit", 10, "我的兔系核心更像慢热、安全、温柔地待在一起。", "我的兔系核心更像轻巧、敏感、时不时蹦出新想法。", [{ axis: "pace", a: -0.9, b: 0.8 }, { axis: "play", a: -0.2, b: 0.8 }, { axis: "expression", a: -0.4, b: 0.5 }]),
    ],
  },
  {
    familyId: "horse",
    axes: { ...defaultAxes, attach: "并肩/独行", pace: "慢走/奔跑", goal: "感受/方向" },
    subtypes: [
      subtype("horse", "arabian", "阿拉伯马", ["灵气", "热情", "远行"], "敏锐、漂亮、有行动力，喜欢有风景也有情绪连接的关系。", { attach: 0.5, expression: 1.1, pace: 1.5, goal: 1.2, social: 0.6, play: 1.0 }),
      subtype("horse", "quarter_horse", "夸特马", ["稳定", "实干", "可靠"], "反应快但不浮躁，适合一起做事、把日子推进的人。", { attach: 0.8, expression: 0.5, pace: 0.8, goal: 1.4, social: 0.8, play: 0.5 }),
      subtype("horse", "thoroughbred", "纯血马", ["冲刺", "胜负欲", "速度"], "目标感和速度感强，被挑战、成长和高能路线吸引。", { attach: -0.2, expression: 0.3, pace: 1.8, goal: 1.7, social: -0.2, play: 0.4 }),
      subtype("horse", "friesian", "弗里斯兰", ["沉稳", "气场", "仪式感"], "稳重、有气质、重承诺，适合深而慢的长期同行。", { attach: 0.3, expression: -0.4, pace: -0.5, goal: 1.2, social: -0.6, play: -0.4 }),
      subtype("horse", "shetland_pony", "设特兰小马", ["亲切", "小太阳", "陪玩"], "亲近、可爱、好玩，擅长把同行变成轻松愉快的小冒险。", { attach: 1.2, expression: 0.8, pace: 0.2, goal: -0.4, social: 1.1, play: 1.4 }),
    ],
    questions: [
      q("horse", 1, "我更喜欢各自有缰绳，靠并肩默契维持关系。", "我喜欢关系里有明确陪伴感，可以一起往前跑。", [{ axis: "attach", a: -0.6, b: 1 }]),
      q("horse", 2, "我表达支持更偏实际行动，不一定说很多漂亮话。", "我会直接鼓励、夸奖、把情绪能量给出来。", [{ axis: "expression", a: -0.8, b: 1 }]),
      q("horse", 3, "我喜欢慢慢散步式的相处，路线稳定也很好。", "我喜欢开阔、有速度、有目的地的相处。", [{ axis: "pace", a: -1, b: 1 }]),
      q("horse", 4, "我更希望一起感受风景，不必总想着结果。", "我会自然想定方向、定计划、跑出一点成绩。", [{ axis: "goal", a: -1, b: 1 }]),
      q("horse", 5, "我更适合固定搭子或小队，一起配合就够了。", "我喜欢进入更大的队伍，被共同气氛带起来。", [{ axis: "social", a: -0.8, b: 0.9 }]),
      q("horse", 6, "我偏稳重，不太需要一路玩闹。", "我喜欢同行路上有笑点、有即兴、有小比赛。", [{ axis: "play", a: -0.8, b: 1 }]),
      q("horse", 7, "面对新路线，我会先看是否靠谱再出发。", "面对新路线，我会因为未知感而兴奋。", [{ axis: "pace", a: -0.7, b: 1 }, { axis: "goal", a: 0.3, b: 0.7 }]),
      q("horse", 8, "我更欣赏沉稳、有承诺、有仪式感的人。", "我更欣赏灵动、有冲劲、能带我看更远的人。", [{ axis: "pace", a: -0.6, b: 0.9 }, { axis: "expression", a: -0.3, b: 0.6 }]),
      q("horse", 9, "关系里我想成为可靠的同行者。", "关系里我想成为点燃路线的人。", [{ axis: "goal", a: 0.8, b: 0.5 }, { axis: "pace", a: -0.2, b: 0.8 }, { axis: "play", a: -0.2, b: 0.7 }]),
      q("horse", 10, "我的马系核心更像长线、沉稳、一起走远。", "我的马系核心更像速度、开阔、把生活跑起来。", [{ axis: "pace", a: -0.8, b: 1 }, { axis: "goal", a: 0.4, b: 0.9 }, { axis: "expression", a: -0.3, b: 0.5 }]),
    ],
  },
  {
    familyId: "sheep",
    axes: { ...defaultAxes, attach: "被接住/留空间", pace: "慢热/活络", social: "小窝/群体" },
    subtypes: [
      subtype("sheep", "merino", "美利奴", ["柔软", "稳定", "细腻"], "柔软细腻、慢慢升温，适合低压稳定的关系。", { attach: 0.7, expression: -0.2, pace: -1.2, goal: -0.8, social: 0.3, play: -0.4 }),
      subtype("sheep", "valais_blacknose", "瓦莱黑鼻羊", ["甜感", "可爱", "合群"], "亲和、可爱、愿意靠近，适合被大家喜欢的温暖关系。", { attach: 1.4, expression: 0.6, pace: -0.7, goal: -0.9, social: 1.0, play: 1.1 }),
      subtype("sheep", "suffolk", "萨福克", ["实在", "可靠", "会照顾"], "温和但有执行力，关系里能踏实照顾现实生活。", { attach: 0.3, expression: 0.1, pace: 0.2, goal: 1.0, social: 0.7, play: 0.2 }),
      subtype("sheep", "jacob", "雅各布羊", ["特别", "有棱角", "独立"], "柔软里带一点特别和主见，不想被简单归类。", { attach: -0.5, expression: -0.4, pace: 0.4, goal: 0.9, social: -0.6, play: 0.1 }),
    ],
    questions: [
      q("sheep", 1, "我喜欢关系慢慢熟，太快靠近会有压力。", "我喜欢被温柔接住，熟了以后会自然贴近。", [{ axis: "attach", a: -0.3, b: 1 }]),
      q("sheep", 2, "我表达在意比较含蓄，会用照顾和陪伴代替直说。", "我会明确表达喜欢，也愿意给对方很多正反馈。", [{ axis: "expression", a: -1, b: 1 }]),
      q("sheep", 3, "我更喜欢重复、稳定、可预期的相处。", "我可以接受一点变化，只要氛围是柔和的。", [{ axis: "pace", a: -1, b: 0.7 }]),
      q("sheep", 4, "我希望关系像软垫一样，先让人放松。", "我也会在意现实安排，关系要能照顾生活。", [{ axis: "goal", a: -0.9, b: 0.9 }]),
      q("sheep", 5, "我更适合一个小窝，熟人之间互相照应。", "我在温暖的群体里会更有归属感。", [{ axis: "social", a: -0.6, b: 1 }]),
      q("sheep", 6, "我偏安静治愈，不一定负责热场。", "我其实有可爱和俏皮的一面，熟了会冒出来。", [{ axis: "play", a: -0.7, b: 1 }]),
      q("sheep", 7, "如果对方强势推进，我会变得更谨慎。", "如果对方稳定照顾，我会慢慢交出信任。", [{ axis: "attach", a: -0.5, b: 1 }, { axis: "pace", a: -0.4, b: -0.2 }]),
      q("sheep", 8, "我更像一团舒服的毛线，重在陪伴感。", "我更像有角的小羊，温和但有自己的判断。", [{ axis: "goal", a: -0.7, b: 0.9 }, { axis: "attach", a: 0.6, b: -0.4 }]),
      q("sheep", 9, "我会被稳定、柔和、不催促的人吸引。", "我会被实在、可靠、能一起把生活安排好的人吸引。", [{ axis: "pace", a: -0.8, b: 0.2 }, { axis: "goal", a: -0.4, b: 1 }]),
      q("sheep", 10, "我的羊系核心更像柔软、合群、被温柔围住。", "我的羊系核心更像温和但有主见，稳稳处理现实。", [{ axis: "social", a: 0.9, b: -0.2 }, { axis: "goal", a: -0.6, b: 1 }, { axis: "expression", a: 0.2, b: -0.4 }]),
    ],
  },
  {
    familyId: "cow",
    axes: { ...defaultAxes, attach: "踏实陪伴/清楚边界", goal: "舒服/承担", play: "朴素/轻松" },
    subtypes: [
      subtype("cow", "highland", "海兰牛", ["毛茸茸", "慢稳", "安全感"], "慢热但厚实，给人很稳的安全底座。", { attach: 0.8, expression: -0.3, pace: -1.2, goal: -0.6, social: -0.3, play: -0.1 }),
      subtype("cow", "jersey", "泽西牛", ["亲和", "甜暖", "日常感"], "亲切温暖，很适合把关系过成舒服的生活日常。", { attach: 1.2, expression: 0.7, pace: -0.6, goal: -0.5, social: 0.8, play: 0.6 }),
      subtype("cow", "holstein", "荷斯坦", ["规律", "产出", "好搭档"], "有秩序、能配合，喜欢稳定推进和清晰分工。", { attach: 0.2, expression: 0.2, pace: -0.2, goal: 1.0, social: 0.5, play: -0.2 }),
      subtype("cow", "angus", "安格斯", ["实干", "低调", "抗压"], "低调可靠、抗压能力强，关键时刻能顶住。", { attach: -0.4, expression: -0.6, pace: 0.3, goal: 1.5, social: -0.5, play: -0.6 }),
    ],
    questions: [
      q("cow", 1, "我喜欢慢慢建立信任，稳定出现比热烈承诺重要。", "我会用明确陪伴和照顾，让对方知道我在。", [{ axis: "attach", a: -0.3, b: 1 }]),
      q("cow", 2, "我不太擅长花哨表达，更像默默把事做好。", "我会把关心说出来，也会制造一点甜甜的日常。", [{ axis: "expression", a: -1, b: 1 }]),
      q("cow", 3, "我喜欢固定节奏，生活规律会让我更安心。", "我可以接受计划外变化，只要别太乱。", [{ axis: "pace", a: -1, b: 0.7 }]),
      q("cow", 4, "我更看重舒服安稳，不想关系里全是任务。", "我会自然承担责任，关系里要有人把现实托住。", [{ axis: "goal", a: -1, b: 1.1 }]),
      q("cow", 5, "我更适合简单熟悉的人际，不爱复杂热闹。", "我愿意在可靠群体里合作，大家各司其职。", [{ axis: "social", a: -0.8, b: 0.8 }]),
      q("cow", 6, "我比较朴素直接，不一定会刻意逗趣。", "我喜欢生活里有轻松的小甜点和小玩笑。", [{ axis: "play", a: -0.8, b: 1 }]),
      q("cow", 7, "面对冲突，我会先降速，让局面稳下来。", "面对冲突，我会直接处理问题，不拖泥带水。", [{ axis: "pace", a: -0.7, b: 0.5 }, { axis: "goal", a: -0.2, b: 1 }]),
      q("cow", 8, "我会被毛茸茸、温厚、不催人的陪伴打动。", "我会被低调能干、关键时刻靠谱的人打动。", [{ axis: "attach", a: 0.7, b: -0.2 }, { axis: "goal", a: -0.5, b: 1 }]),
      q("cow", 9, "我的可靠更像给对方一个慢慢休息的地方。", "我的可靠更像把计划、资源和责任安排明白。", [{ axis: "goal", a: -0.7, b: 1 }, { axis: "expression", a: -0.2, b: 0.4 }]),
      q("cow", 10, "我的牛系核心更像厚实、温暖、生活感。", "我的牛系核心更像实干、抗压、把事情落地。", [{ axis: "goal", a: -0.8, b: 1.1 }, { axis: "play", a: 0.2, b: -0.5 }, { axis: "social", a: 0.2, b: -0.3 }]),
    ],
  },
  {
    familyId: "bear",
    axes: { ...defaultAxes, attach: "抱抱/独处", pace: "冬眠/探索", goal: "舒服/守护" },
    subtypes: [
      subtype("bear", "brown_bear", "棕熊", ["厚实", "保护", "生活力"], "温暖、有生活力，能给关系很扎实的承托。", { attach: 1.0, expression: 0.4, pace: -0.4, goal: 0.3, social: -0.2, play: 0.4 }),
      subtype("bear", "panda", "熊猫", ["慢悠悠", "可爱", "被喜欢"], "松弛可爱，适合低压、治愈、有日常感的关系。", { attach: 1.2, expression: 0.2, pace: -1.4, goal: -1.0, social: 1.0, play: 0.7 }),
      subtype("bear", "polar_bear", "北极熊", ["独立", "冷静", "强大"], "独立、冷静、抗压，喜欢尊重边界的强者陪伴。", { attach: -0.5, expression: -0.8, pace: 0.3, goal: 1.3, social: -1.0, play: -0.5 }),
      subtype("bear", "sun_bear", "马来熊", ["机灵", "好奇", "活泼"], "灵活好奇、很会找乐子，关系里需要新鲜和轻快互动。", { attach: 0.4, expression: 1.1, pace: 1.4, goal: 0.2, social: 0.5, play: 1.5 }),
    ],
    questions: [
      q("bear", 1, "我需要自己的洞穴感，独处充电很重要。", "我喜欢抱抱感和陪伴感，重要的人要靠得住。", [{ axis: "attach", a: -0.7, b: 1 }]),
      q("bear", 2, "我表达关心比较沉稳，不会一直挂在嘴边。", "我会比较明显地表达关心、安慰和保护欲。", [{ axis: "expression", a: -0.8, b: 1 }]),
      q("bear", 3, "我喜欢慢节奏，像冬眠一样把自己养回来。", "我喜欢出去找新鲜东西，保持一点野外探索感。", [{ axis: "pace", a: -1, b: 1 }]),
      q("bear", 4, "我更想把关系过得舒服，不想太强调责任。", "我会自然进入守护角色，关键时刻要能撑住。", [{ axis: "goal", a: -0.9, b: 1 }]),
      q("bear", 5, "我更偏安静熟人圈，不太需要被大家围观。", "我可以成为团体里很受欢迎的治愈存在。", [{ axis: "social", a: -1, b: 0.9 }]),
      q("bear", 6, "我更像厚实稳定的陪伴，不一定爱闹。", "我有活泼贪玩的一面，会主动制造快乐。", [{ axis: "play", a: -0.7, b: 1 }]),
      q("bear", 7, "我被冷静强大、有边界的人吸引。", "我被温暖厚实、愿意抱住情绪的人吸引。", [{ axis: "attach", a: -0.6, b: 1 }, { axis: "expression", a: -0.4, b: 0.6 }]),
      q("bear", 8, "我处理问题时会先保护自己和核心圈。", "我处理问题时会先让所有人放松下来。", [{ axis: "social", a: -0.5, b: 0.8 }, { axis: "goal", a: 0.7, b: -0.5 }]),
      q("bear", 9, "我的安全感来自实力、边界和可控感。", "我的安全感来自亲近、松弛和被喜欢。", [{ axis: "attach", a: -0.7, b: 0.9 }, { axis: "goal", a: 0.8, b: -0.7 }]),
      q("bear", 10, "我的熊系核心更像强大、稳、能守住边界。", "我的熊系核心更像温暖、可爱、把人治愈。", [{ axis: "goal", a: 1, b: -0.7 }, { axis: "attach", a: -0.4, b: 0.9 }, { axis: "play", a: -0.4, b: 0.8 }]),
    ],
  },
  {
    familyId: "penguin",
    axes: { ...defaultAxes, attach: "固定伴侣/群体", pace: "守节奏/小冒险", goal: "仪式/日常" },
    subtypes: [
      subtype("penguin", "emperor", "帝企鹅", ["仪式感", "长期", "责任"], "重承诺、重长期，适合稳定且有仪式感的陪伴。", { attach: 0.8, expression: -0.2, pace: -1.2, goal: 1.4, social: 0.2, play: -0.3 }),
      subtype("penguin", "little_blue", "小蓝企鹅", ["小只", "亲切", "轻快"], "轻快可爱、适应力强，喜欢结伴但不沉重。", { attach: 0.6, expression: 0.8, pace: 0.5, goal: -0.6, social: 1.3, play: 1.4 }),
      subtype("penguin", "rockhopper", "跳岩企鹅", ["叛逆", "活力", "好玩"], "个性明显、活力强，喜欢有点不按常理的互动。", { attach: 0.1, expression: 1.2, pace: 1.5, goal: 0.5, social: 0.6, play: 1.8 }),
      subtype("penguin", "adelie", "阿德利企鹅", ["利落", "小队", "行动"], "行动利落、很适合小队协作，有热闹但不散漫。", { attach: 0.4, expression: 0.4, pace: 0.3, goal: 0.8, social: 0.8, play: 0.5 }),
    ],
    questions: [
      q("penguin", 1, "我喜欢固定搭子，关系稳定比新鲜人数重要。", "我喜欢小队氛围，大家一起热热闹闹也很舒服。", [{ axis: "social", a: -0.6, b: 1 }, { axis: "attach", a: 0.7, b: 0.2 }]),
      q("penguin", 2, "我表达喜欢比较克制，但会长期稳定出现。", "我会直接互动、招呼、把气氛带起来。", [{ axis: "expression", a: -1, b: 1 }]),
      q("penguin", 3, "我喜欢按固定节奏走，不太爱临时变动。", "我喜欢偶尔跳出路线，做点新鲜的小冒险。", [{ axis: "pace", a: -1, b: 1 }]),
      q("penguin", 4, "我很看重关系里的承诺、纪念日和长期约定。", "我更看重日常开心，不想被仪式和规则绑太紧。", [{ axis: "goal", a: 1, b: -0.7 }]),
      q("penguin", 5, "我更像安静排队的企鹅，讲秩序和默契。", "我更像会突然跳起来的企鹅，个性和玩心更明显。", [{ axis: "play", a: -0.8, b: 1 }, { axis: "pace", a: -0.5, b: 0.8 }]),
      q("penguin", 6, "我在关系里会慢慢靠近，不急着变热烈。", "我喜欢有明确回应，越互动越有安全感。", [{ axis: "attach", a: -0.3, b: 0.9 }, { axis: "expression", a: -0.4, b: 0.7 }]),
      q("penguin", 7, "面对问题，我会先守住节奏和责任。", "面对问题，我会先把大家带回轻松状态。", [{ axis: "goal", a: 1, b: -0.6 }, { axis: "play", a: -0.3, b: 0.7 }]),
      q("penguin", 8, "我被稳重、长期主义、有仪式感的人吸引。", "我被可爱、机灵、能一起玩的人吸引。", [{ axis: "goal", a: 1, b: -0.5 }, { axis: "play", a: -0.4, b: 0.9 }]),
      q("penguin", 9, "我更愿意成为可靠伴侣，而不是热闹中心。", "我更愿意成为小队里的活力按钮。", [{ axis: "social", a: -0.4, b: 0.9 }, { axis: "play", a: -0.5, b: 1 }]),
      q("penguin", 10, "我的企鹅核心更像长期、承诺、并肩过冬。", "我的企鹅核心更像结伴、轻快、一起跳进生活。", [{ axis: "goal", a: 1, b: -0.4 }, { axis: "pace", a: -0.8, b: 0.8 }, { axis: "social", a: -0.2, b: 0.9 }]),
    ],
  },
  {
    familyId: "bird",
    axes: { ...defaultAxes, attach: "自在/黏人", expression: "安静/会叫", pace: "慢游/扑腾", goal: "感受/秩序", social: "独处/成群", play: "优雅/可爱" },
    subtypes: [
      subtype("bird", "parrot", "鹦鹉", ["会说", "亮眼", "高互动"], "表达欲强、反应快，喜欢有声音、有颜色、有来有回的关系。", { attach: 0.8, expression: 1.7, pace: 1.1, goal: -0.2, social: 1.2, play: 1.3 }),
      subtype("bird", "chick", "小鸡", ["软萌", "日常", "被照顾"], "亲切、暖乎、生活感强，适合轻松陪伴和稳定的小开心。", { attach: 1.3, expression: 0.7, pace: -0.2, goal: -0.7, social: 0.8, play: 1.7 }),
      subtype("bird", "white_duck", "小白鸭", ["松弛", "结伴", "水感"], "松弛自然、爱结伴，关系里需要舒服节奏和一点呆萌快乐。", { attach: 0.6, expression: 0.2, pace: -0.8, goal: -0.4, social: 1.0, play: 0.9 }),
      subtype("bird", "white_swan", "白天鹅", ["优雅", "稳定", "仪式感"], "温柔但有姿态，重视关系里的体面、稳定和漂亮秩序。", { attach: -0.2, expression: -0.7, pace: -1.0, goal: 1.1, social: -0.1, play: -0.6 }),
      subtype("bird", "black_swan", "黑天鹅", ["独特", "克制", "高辨识"], "气质独特、边界清楚，喜欢有审美、有深度、不过度吵闹的连接。", { attach: -0.7, expression: -0.4, pace: -0.5, goal: 1.4, social: -0.7, play: -0.2 }),
    ],
    questions: [
      q("bird", 1, "我喜欢安静、有姿态的相处，不需要一直热闹。", "我喜欢明显互动，能聊天、回应、把气氛叫醒。", [{ axis: "expression", a: -1, b: 1 }, { axis: "play", a: -0.5, b: 0.7 }]),
      q("bird", 2, "我更像需要一点独立水面和留白的鸟。", "我更像会贴近熟人、等着被偏爱的小鸟。", [{ axis: "attach", a: -1, b: 1 }]),
      q("bird", 3, "我更适合少数人懂我的安静，不一定要成群。", "我喜欢结伴、群体回应，大家在一起会更开心。", [{ axis: "social", a: -1, b: 1 }]),
      q("bird", 4, "我的节奏更像慢慢游、稳稳走，不急着扑腾。", "我的节奏更像突然飞起来，话题和行动都很轻快。", [{ axis: "pace", a: -1, b: 1 }, { axis: "expression", a: -0.2, b: 0.5 }]),
      q("bird", 5, "关系里我看重体面、仪式感和漂亮秩序。", "关系里我看重轻松、可爱和日常小快乐。", [{ axis: "goal", a: 1, b: -0.8 }, { axis: "play", a: -0.7, b: 1 }]),
      q("bird", 6, "我会被独特、有审美、有边界的人吸引。", "我会被亲切、软萌、很好靠近的人吸引。", [{ axis: "goal", a: 1, b: -0.5 }, { axis: "attach", a: -0.5, b: 0.9 }, { axis: "play", a: -0.4, b: 0.8 }]),
      q("bird", 7, "我表达喜欢会比较克制，更多靠姿态和稳定出现。", "我表达喜欢会很明显，撒娇、分享、招呼都自然。", [{ axis: "expression", a: -1, b: 1 }, { axis: "attach", a: -0.2, b: 0.7 }]),
      q("bird", 8, "遇到新关系，我会先观察对方是不是值得靠近。", "遇到新关系，我会先释放友好信号，把距离拉近。", [{ axis: "attach", a: -0.8, b: 0.9 }, { axis: "social", a: -0.4, b: 0.7 }]),
      q("bird", 9, "我的魅力更像安静高级、和别人不太一样。", "我的魅力更像活泼明亮，一出现就让人想互动。", [{ axis: "goal", a: 1, b: -0.2 }, { axis: "expression", a: -0.4, b: 1 }, { axis: "play", a: -0.4, b: 0.9 }]),
      q("bird", 10, "我的鸟鸟核心更像优雅、有边界、慢慢建立信任。", "我的鸟鸟核心更像可爱、结伴、把生活过得有声有色。", [{ axis: "attach", a: -0.7, b: 0.9 }, { axis: "pace", a: -0.7, b: 0.8 }, { axis: "social", a: -0.4, b: 0.9 }, { axis: "play", a: -0.4, b: 0.9 }]),
    ],
  },
  {
    familyId: "fox",
    axes: { ...defaultAxes, attach: "分寸/靠近", expression: "暗示/明牌", pace: "观察/出招", goal: "感受/策略" },
    subtypes: [
      subtype("fox", "red_fox", "赤狐", ["机敏", "会互动", "城市感"], "聪明、灵活、会读空气，喜欢有来有回的关系。", { attach: 0.1, expression: 0.6, pace: 0.8, goal: 0.8, social: -0.2, play: 0.7 }),
      subtype("fox", "fennec", "耳廓狐", ["灵巧", "可爱", "敏感"], "敏锐又可爱，能听见很多细节，也需要轻快回应。", { attach: 0.8, expression: 1.1, pace: 0.9, goal: -0.3, social: 0.4, play: 1.5 }),
      subtype("fox", "arctic_fox", "北极狐", ["冷静", "适应强", "留白"], "冷静、适应力强，喜欢清爽、有边界的聪明关系。", { attach: -0.6, expression: -0.6, pace: -1.0, goal: 0.7, social: -0.8, play: -0.2 }),
      subtype("fox", "silver_fox", "银狐", ["漂亮", "克制", "高级感"], "克制有审美，关系里讲究分寸、策略和互相欣赏。", { attach: -0.4, expression: -0.1, pace: 0.3, goal: 1.2, social: -0.6, play: 0.2 }),
    ],
    questions: [
      q("fox", 1, "我喜欢先观察，不急着把底牌交出去。", "我如果感兴趣，会主动靠近并留下明显信号。", [{ axis: "attach", a: -0.8, b: 1 }, { axis: "expression", a: -0.4, b: 0.7 }]),
      q("fox", 2, "我更会用暗示、眼神、细节表达在意。", "我更愿意明牌，把想法说清楚。", [{ axis: "expression", a: -1, b: 1 }]),
      q("fox", 3, "我喜欢在熟悉领域里保持漂亮姿态。", "我喜欢突然出招，试试新路线和新玩法。", [{ axis: "pace", a: -0.6, b: 1 }]),
      q("fox", 4, "我更在意氛围和感受，不想太算计。", "我会自然分析局面，关系里也需要聪明配合。", [{ axis: "goal", a: -0.8, b: 1 }]),
      q("fox", 5, "我更适合少数聪明人之间的默契。", "我可以在热闹场合穿梭，享受轻巧互动。", [{ axis: "social", a: -1, b: 0.8 }]),
      q("fox", 6, "我偏克制漂亮，不会一直卖萌。", "我有很灵巧可爱的一面，会故意逗对方。", [{ axis: "play", a: -0.7, b: 1 }]),
      q("fox", 7, "我会被边界清楚、审美在线的人吸引。", "我会被反应快、会接招、能一起玩的人吸引。", [{ axis: "goal", a: 0.8, b: 0.2 }, { axis: "expression", a: -0.3, b: 0.8 }, { axis: "play", a: -0.3, b: 0.9 }]),
      q("fox", 8, "不确定对方心意时，我会先后退一步看反应。", "不确定对方心意时，我会丢一个明显线索试探。", [{ axis: "attach", a: -0.8, b: 0.7 }, { axis: "expression", a: -0.5, b: 0.9 }]),
      q("fox", 9, "我的聪明更像冷静适应、保留余地。", "我的聪明更像灵活出招、快速打开局面。", [{ axis: "pace", a: -0.8, b: 1 }, { axis: "goal", a: 0.6, b: 0.8 }, { axis: "play", a: -0.4, b: 0.8 }]),
      q("fox", 10, "我的狐系核心更像漂亮克制、边界和策略。", "我的狐系核心更像机灵可爱、主动互动和新鲜感。", [{ axis: "attach", a: -0.7, b: 0.7 }, { axis: "expression", a: -0.4, b: 0.9 }, { axis: "pace", a: -0.4, b: 0.8 }, { axis: "play", a: -0.3, b: 0.9 }]),
    ],
  },
];

const families = familySpecs.map((spec) => {
  const animal = catalogById[spec.familyId];
  if (!animal) throw new Error(`unknown family ${spec.familyId}`);
  return {
    familyId: spec.familyId,
    familyName: animal.name,
    tier: animal.tier,
    image: `./assets/animals/transparent/${spec.familyId}/${spec.familyId}_hero_transparent.png`,
    axes: spec.axes,
    subtypes: spec.subtypes,
    questions: spec.questions,
  };
});

const bank = {
  name: "WorthMatch ABTI v2 focused subtype bank",
  scope: "post-login focused subtype simulation",
  note: "Only high-value main classes open subtype tests in this MVP. Lower-frequency animals keep the main-class result and are not forced into weak subtypes.",
  scaleOptions,
  axisOrder,
  enabledFamilyIds: families.map((family) => family.familyId),
  families,
};

fs.writeFileSync(path.join(root, "data/subtype_bank_v2.json"), `${JSON.stringify(bank, null, 2)}\n`);
console.log(`wrote ${families.length} focused families, ${families.reduce((sum, family) => sum + family.questions.length, 0)} questions`);
