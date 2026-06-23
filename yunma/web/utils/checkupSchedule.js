// ============================================
// 北京标准孕期产检规范（普通单胎健康孕妈基础方案）
// 每个产检项目绑定固定孕周，结合末次月经(LMP)推算真实日期
// ============================================

// 产检规范表：week 为建议就诊孕周（取窗口期内代表周）
const CHECKUP_SCHEDULE = [
  // ---------- 早孕期（建档阶段）----------
  {
    key: 'first-visit',
    stage: 'early',
    week: 7,
    weekLabel: '6–8周',
    name: '初次检查（确认怀孕）',
    required: true,
    items: ['B超确认宫内孕/胎心胎芽', '问诊（病史/家族史/用药史）', '基础体征：身高体重血压心率'],
    optional: ['TORCH 优生五项'],
    notes: '发现停经、自测阳性后尽快就诊，核对实际孕周'
  },
  {
    key: 'archive-nt',
    stage: 'early',
    week: 12,
    weekLabel: '11–13⁺⁶周',
    name: '正式建档 + 早唐 + NT',
    required: true,
    items: [
      '建档全套抽血（血常规/尿常规/凝血）',
      '肝肾功能/血糖血脂/电解质',
      '乙肝梅毒艾滋丙肝传染病筛查',
      '甲状腺功能（TSH/FT3/FT4）',
      '血型 + 不规则抗体',
      '白带常规 + 妇科检查',
      'NT 检查（颈后透明带B超）',
      '心电图'
    ],
    optional: ['耳聋基因筛查'],
    notes: '11–13⁺⁶周唯一窗口期；需办理《北京市母子健康手册》；预约后续大排畸/唐筛时间'
  },
  // ---------- 孕中期 ----------
  {
    key: 'down-screen',
    stage: 'mid',
    week: 16,
    weekLabel: '15–20周',
    name: '唐氏筛查 / 无创DNA（二选一）',
    required: true,
    items: ['唐筛 或 无创DNA(NIPT)', '常规复查：体重血压宫高腹围胎心尿常规'],
    optional: [],
    notes: '高龄、唐筛高风险者优先选择无创DNA'
  },
  {
    key: 'anomaly-scan',
    stage: 'mid',
    week: 23,
    weekLabel: '20–24周',
    name: '系统大排畸B超（四维/三维）',
    required: true,
    items: ['胎儿全身结构筛查（头颅/脊柱/心脏/四肢/内脏/五官）', '胎盘位置/羊水指数/脐带血流/胎位'],
    optional: ['胎儿心脏彩超（如提示异常）'],
    notes: '黄金窗口期 22–24周；北京热门医院需提前1–2个月预约'
  },
  {
    key: 'ogtt',
    stage: 'mid',
    week: 25,
    weekLabel: '24–28周',
    name: '妊娠期糖尿病筛查（OGTT）',
    required: true,
    items: ['空腹抽血 → 喝糖水 → 1h/2h 抽血', '血压体重胎心尿常规'],
    optional: [],
    notes: '必须空腹，建议早起就诊'
  },
  {
    key: 'week28',
    stage: 'mid',
    week: 28,
    weekLabel: '28周',
    name: '常规产检（开始数胎动）',
    required: true,
    items: ['宫高腹围胎心血压体重尿常规'],
    optional: [],
    notes: '学会自数胎动；了解孕晚期注意事项与胎位观察'
  },
  // ---------- 孕晚期 ----------
  {
    key: 'week30',
    stage: 'late',
    week: 30,
    weekLabel: '30周',
    name: '常规产检',
    required: true,
    items: ['基础体征 + 胎心 + 尿常规'],
    optional: ['B超评估胎儿生长/羊水/胎盘'],
    notes: ''
  },
  {
    key: 'week32',
    stage: 'late',
    week: 32,
    weekLabel: '32周',
    name: '重点产检',
    required: true,
    items: ['基础全套：血压体重宫高腹围胎心', '孕晚期B超（双顶径/股骨长/预估体重/胎盘/羊水/胎位）', '血常规尿常规复查'],
    optional: [],
    notes: '排查贫血、尿蛋白'
  },
  {
    key: 'week34',
    stage: 'late',
    week: 34,
    weekLabel: '34周',
    name: '常规产检 + 胎心监护（NST）',
    required: true,
    items: ['基础体征', '首次胎心监护（NST）'],
    optional: [],
    notes: '此后胎心监护为孕晚期常规项目'
  },
  {
    key: 'week36',
    stage: 'late',
    week: 36,
    weekLabel: '36周',
    name: '产检（开始每周1次）',
    required: true,
    items: ['血压体重宫高腹围胎心', '胎心监护（必做）', '尿常规', '胎位骨盆评估'],
    optional: ['B族链球菌(GBS)筛查 35–37周'],
    notes: '36周起每周产检1次直至分娩'
  },
  {
    key: 'week37',
    stage: 'late',
    week: 37,
    weekLabel: '37周',
    name: '足月全面评估',
    required: true,
    items: ['足月B超（体重/胎位/羊水/胎盘/脐带）', '胎心监护'],
    optional: ['内诊评估宫颈/骨盆条件'],
    notes: '了解临产征兆：见红、破水、规律宫缩'
  },
  {
    key: 'week38',
    stage: 'late',
    week: 38,
    weekLabel: '38周',
    name: '每周例行监护',
    required: true,
    items: ['胎心监护', '常规查体（血压体重宫高腹围胎心尿常规）'],
    optional: [],
    notes: ''
  },
  {
    key: 'week39',
    stage: 'late',
    week: 39,
    weekLabel: '39周',
    name: '每周例行监护',
    required: true,
    items: ['胎心监护', '常规查体'],
    optional: [],
    notes: ''
  },
  {
    key: 'week40',
    stage: 'late',
    week: 40,
    weekLabel: '40周',
    name: '足月监护',
    required: true,
    items: ['胎心监护', '常规查体'],
    optional: [],
    notes: '超过40周未发动，医院会安排催产评估与加强监护'
  }
]

// 自选/全程专项（不绑定单次产检，单独展示）
const OPTIONAL_EXTRAS = [
  { name: '耳聋基因筛查', timing: '建档时', note: '北京多地免费/自费，自愿选择' },
  { name: 'TORCH 优生五项', timing: '备孕/早孕', note: '弓形虫、风疹病毒等' },
  { name: '胎儿心脏彩超', timing: '大排畸提示异常时', note: '追加项目' },
  { name: 'B族链球菌(GBS)', timing: '35–37周', note: '预防新生儿感染，多数医院建议必查' }
]

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// 根据末次月经(LMP)生成带真实日期的产检计划
// 孕周 N 的日期 = LMP + N×7 天
function generateCheckupPlan(lmpDate) {
  if (!lmpDate) return []
  const lmp = new Date(lmpDate)

  return CHECKUP_SCHEDULE.map(item => {
    const d = new Date(lmp)
    d.setDate(d.getDate() + item.week * 7)
    return {
      id: 'checkup-' + item.key,
      type: 'checkup',
      date: formatDate(d),
      week: item.week,
      weekLabel: item.weekLabel,
      name: item.name,
      required: item.required,
      items: item.items,
      optional: item.optional,
      notes: item.notes,
      stage: item.stage,
      done: false
    }
  })
}

module.exports = {
  CHECKUP_SCHEDULE,
  OPTIONAL_EXTRAS,
  generateCheckupPlan
}
