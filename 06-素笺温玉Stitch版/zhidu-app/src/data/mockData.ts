export type FontSizeStep = 18 | 20 | 22 | 24 | 26;
export type SpeechRateOption = 0 | 1 | 2;
export type OrbSideOption = 'right' | 'left';
export type GuideMode = 'read' | 'point' | 'simplify';

export interface PreferencesState {
  readonly size: FontSizeStep;
  readonly contrast: boolean;
  readonly autoRead: boolean;
  readonly haptic: boolean;
  readonly quiet: boolean;
  readonly rate: SpeechRateOption;
  readonly side: OrbSideOption;
  readonly listServices: boolean;
}

export const DEFAULT_PREFERENCES: PreferencesState = {
  size: 20,
  contrast: false,
  autoRead: true,
  haptic: true,
  quiet: false,
  rate: 1,
  side: 'right',
  listServices: false,
};

export const FONT_SIZE_STEPS: readonly FontSizeStep[] = [18, 20, 22, 24, 26];

export const FONT_SIZE_LABELS: Record<FontSizeStep, string> = {
  18: '18 号 · 标准',
  20: '20 号 · 偏大',
  22: '22 号 · 大字',
  24: '24 号 · 特大',
  26: '26 号 · 超大',
};

export const RATE_OPTIONS: readonly { readonly value: SpeechRateOption; readonly label: string }[] = [
  { value: 0, label: '慢一点' },
  { value: 1, label: '正常' },
  { value: 2, label: '快一点' },
];

export const ORB_SIDE_OPTIONS: readonly { readonly value: OrbSideOption; readonly label: string }[] = [
  { value: 'right', label: '右边' },
  { value: 'left', label: '左边' },
];

export type IconName =
  | 'leaf'
  | 'mic'
  | 'type'
  | 'speaker'
  | 'font'
  | 'back'
  | 'home'
  | 'chat'
  | 'grid'
  | 'person'
  | 'hospital'
  | 'taxi'
  | 'pension'
  | 'shield'
  | 'phone'
  | 'appliance'
  | 'guide'
  | 'book'
  | 'search'
  | 'chevron'
  | 'pause'
  | 'play'
  | 'hangup'
  | 'wifi'
  | 'volumeMute'
  | 'accessibility'
  | 'refresh'
  | 'camera'
  | 'family'
  | 'eye'
  | 'hand'
  | 'power'
  | 'water'
  | 'settings';

export const APP_COPY = {
  brandName: '智渡',
  homeReadText: '下午好，我是渡伯。想办什么事，直接点下方“点一下说话”就行。',
  dateLabel: '12月18日 星期五',
  greetingTitle: '下午好，我是渡伯',
  greetingSubtitle: '想办什么事，直接说就行',
  duboAlt: '渡伯全身形象',
  duboOrbAlt: '渡伯悬浮球头像',
  primaryTalkLabel: '点一下说话',
  primaryTalkCaption: '不用按住，说完可以接着聊',
  voiceUnavailableToast: '设备没有可用的中文朗读声音，请看文字',
  backLabel: '返回',
  backHomeLabel: '回到首页',
  readAloudLabel: '读给我听',
  confirmOkLabel: '确定',
  confirmCancelLabel: '点错了',
} as const;

export interface NavItemData {
  readonly to: string;
  readonly label: string;
  readonly icon: IconName;
}

export const BOTTOM_NAV_ITEMS: readonly NavItemData[] = [
  { to: '/', label: '对话', icon: 'chat' },
  { to: '/services', label: '办事', icon: 'grid' },
  { to: '/me', label: '我的', icon: 'person' },
];

export interface ShortcutItem {
  readonly label: string;
  readonly to: string;
  readonly icon: IconName;
}

export const HOME_SHORTCUTS: readonly ShortcutItem[] = [
  { label: '医院挂号', to: '/call', icon: 'hospital' },
  { label: '手机急救', to: '/phone-aid', icon: 'phone' },
];

export interface ServiceItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly badge?: string;
  readonly icon: IconName;
  readonly to: string;
  readonly keywords: string;
}

export const SERVICES_COPY = {
  pageTitle: '办事',
  readText: '办事大厅。日常高频有医院挂号、出门叫车、查养老金。安全与急救有防骗练习和手机急救。还可以学用家电和看屏幕引路。',
  groupDaily: '日常高频',
  groupSafety: '安全与急救',
  groupLearn: '动手学一学',
  searchButton: '打字找一找',
} as const;

export const FEATURED_SERVICE: ServiceItem = {
  id: 'hospital',
  title: '医院挂号',
  subtitle: '渡伯陪您一步步挂，最后由您确认',
  icon: 'hospital',
  to: '/call',
  keywords: '医院 挂号 看病 门诊 预约',
};

export const DAILY_SERVICES: readonly ServiceItem[] = [
  {
    id: 'taxi',
    title: '出门叫车',
    subtitle: '渡伯陪您一步步叫，最后您确认',
    icon: 'taxi',
    to: '/call',
    keywords: '出门 叫车 打车 出租车 地图',
  },
  {
    id: 'pension',
    title: '查养老金',
    subtitle: '带您找到社保与发放记录',
    icon: 'pension',
    to: '/guide',
    keywords: '查养老金 养老金 社保 退休金',
  },
];

export const SAFETY_SERVICES: readonly ServiceItem[] = [
  {
    id: 'fraud',
    title: '防骗练习',
    badge: '练一练',
    icon: 'shield',
    to: '/fraud',
    keywords: '防骗 练习 诈骗 收款 付款 风险',
  },
  {
    id: 'phone-aid',
    title: '手机急救',
    subtitle: '查网络、声音和读屏',
    icon: 'phone',
    to: '/phone-aid',
    keywords: '手机急救 网络 声音 音量 读屏 无线',
  },
];

export const LEARN_SERVICES: readonly ServiceItem[] = [
  {
    id: 'appliance',
    title: '用家电 · 按键练习',
    icon: 'appliance',
    to: '/appliance',
    keywords: '用家电 洗衣机 热水器 微波炉 血压计 空调',
  },
  {
    id: 'guide',
    title: '教我操作 · 识屏引路',
    icon: 'guide',
    to: '/guide',
    keywords: '教我操作 识屏 引路 悬浮球 声音设置',
  },
  {
    id: 'learned',
    title: '学过的 · 家人教程',
    icon: 'book',
    to: '/me',
    keywords: '学过的 家人 教程 蓝莓 记录',
  },
];

export interface ChatMessage {
  readonly id: string;
  readonly sender: 'user' | 'dubo';
  readonly text: string;
}

export const CALL_COPY = {
  title: '和渡伯说话',
  toBackground: '切到后台',
  listeningText: '我在听，您慢慢说',
  pausedText: '已暂停收音，点“继续”可接着说',
  typingFallbackLabel: '语音服务暂时不可用时，可直接打字和渡伯说',
  typingPlaceholder: '输入想办的事，比如：挂号、调声音',
  typingSend: '发送',
  helperNote: '演示中，点消息可以听朗读；语音不可用时可改用打字',
  pauseLabel: '暂停',
  resumeLabel: '继续',
  endLabel: '结束对话',
  readMessageLabel: '朗读',
  readPageText: '现在正在和渡伯对话。您可以直接说想办的事，点任意一条消息都能听渡伯再念一遍。',
} as const;

export const INITIAL_CHAT_MESSAGES: readonly ChatMessage[] = [
  { id: 'm1', sender: 'user', text: '我想去医院挂号。' },
  { id: 'm2', sender: 'dubo', text: '您想挂哪家医院的号？' },
  { id: 'm3', sender: 'user', text: '中心医院。' },
  { id: 'm4', sender: 'dubo', text: '好，我陪您一步步挂，最后一步您自己点确认。' },
];

export const QUICK_REPLIES: readonly { readonly id: string; readonly label: string }[] = [
  { id: 'repeat', label: '再说一遍' },
  { id: 'guide', label: '帮我指路' },
  { id: 'type', label: '改用打字' },
];

export const FRAUD_COPY = {
  titlePrefix: '防骗练习',
  stepLabel: '3 / 6',
  totalSegments: 6,
  filledSegments: 3,
  exitButton: '退出练习',
  demoNotice: '示例 · 这是练习，不会扣款',
  headline: '先停一下，核对收款方',
  receiptItemLabel: '项目名称',
  receiptItemName: '社区活动服务费',
  receiptAmountLabel: '应付金额',
  receiptAmount: '68 元',
  receiptDemoTag: '示例',
  receiptPayeeLabel: '收款方：个人账户',
  receiptPayeeAction: '请核实',
  guardMessage: '已为您暂停协助：消息说是社区收费，收款方却是个人',
  primaryAction: '返回上一页',
  familyHelpAction: '请家人帮忙核对',
  mistakeAction: '点错了',
  readPageText: '防骗练习第三步。先停一下，核对收款方。这张示例账单写着社区活动服务费 68 元，但收款方是个人账户，已为您暂停协助。',
  exitModalTitle: '要退出这次防骗练习吗？',
  exitModalDesc: '退出后可以随时从“办事”里重新练，不会扣款也不会记错。',
  familyToast: '已准备好求助语示例：您可以转发给家人一起看，确认后再点。',
  safeReturnToast: '已安全退回上一页，没有发生任何付款。',
} as const;

export interface PhoneAidCheck {
  readonly id: 'wifi' | 'volume' | 'screenReader';
  readonly icon: IconName;
  readonly statusTitle: string;
  readonly detail: string;
  readonly actionLabel: string;
  readonly targetHint: string;
  readonly isAttention?: boolean;
}

export const PHONE_AID_COPY = {
  title: '手机急救',
  recheckLabel: '重新检查',
  reassurance: '渡伯只帮您看状态，设置由您自己调',
  safeDesktopLabel: '安全退回桌面',
  readPageText: '手机急救。渡伯只帮您看状态，设置由您自己调。当前 Wi‑Fi 已开启，媒体音量为 0 格已静音，手机读屏未开启。',
} as const;

export const INITIAL_PHONE_CHECKS: readonly PhoneAidCheck[] = [
  {
    id: 'wifi',
    icon: 'wifi',
    statusTitle: 'Wi‑Fi 已开启 · 可以上网',
    detail: '当前网络正常，可正常使用语音和挂号',
    actionLabel: '去看 Wi‑Fi 设置',
    targetHint: '将为您打开系统 Wi‑Fi 设置页面，开关由您自己确认。',
  },
  {
    id: 'volume',
    icon: 'volumeMute',
    statusTitle: '媒体已静音 · 0 格，最高 15 格',
    detail: '来电和闹钟音量另外调',
    actionLabel: '去调媒体音量',
    targetHint: '将为您引导到系统声音设置，滑块由您自己拖动。',
    isAttention: true,
  },
  {
    id: 'screenReader',
    icon: 'accessibility',
    statusTitle: '手机读屏 · 触摸探索未开启',
    detail: '如需整屏朗读，可前往系统无障碍查看',
    actionLabel: '去系统查看读屏',
    targetHint: '将为您打开系统无障碍说明，暂不改动设备。',
  },
];

export interface MockSettingRow {
  readonly id: string;
  readonly label: string;
  readonly valueText: string;
  readonly icon: IconName;
  readonly isTarget?: boolean;
  readonly progressPercent?: number;
  readonly isSwitch?: boolean;
}

export const GUIDE_COPY = {
  backAppLabel: '返回智渡',
  watchingBar: '正在看：系统设置 · 声音和振动',
  mockPageTitle: '声音和振动',
  highlightBadge: '点这里调声音',
  orbLabel: '指导',
  sheetTitleByMode: {
    read: '帮您把这一页念出来',
    point: '这一行就是媒体音量',
    simplify: '已为您框出关键位置',
  } as Record<GuideMode, string>,
  sheetBodyByMode: {
    read: '当前页面有媒体音量、来电音量、闹钟音量和振动开关。需要调说话声音，请看第一行媒体音量。',
    point: '滑块需要您自己拖动，渡伯不会替您改',
    simplify: '只看上方绿色亮框里的“媒体音量”这一行，其他项目暂时不用管。',
  } as Record<GuideMode, string>,
  modes: [
    { id: 'read' as GuideMode, label: '读给我听', icon: 'speaker' as IconName },
    { id: 'point' as GuideMode, label: '指给我看', icon: 'hand' as IconName },
    { id: 'simplify' as GuideMode, label: '精简画面', icon: 'eye' as IconName },
  ],
  pauseLabel: '暂停',
  resumeLabel: '继续',
  endLabel: '结束',
  pausedNotice: '悬浮引路已暂停，原本的手机页面可以自由点按',
  readPageText: '正在看系统设置的声音和振动。上方绿框里的第一行就是媒体音量，滑块需要您自己拖动，渡伯不会替您改。',
} as const;

export const MOCK_SYSTEM_SETTINGS_ROWS: readonly MockSettingRow[] = [
  { id: 'media', label: '媒体音量', valueText: '65%', icon: 'speaker', isTarget: true, progressPercent: 65 },
  { id: 'ring', label: '来电音量', valueText: '80%', icon: 'phone', progressPercent: 80 },
  { id: 'alarm', label: '闹钟音量', valueText: '70%', icon: 'refresh', progressPercent: 70 },
  { id: 'vibrate', label: '振动', valueText: '开', icon: 'hand', isSwitch: true },
];

export interface ApplianceKeyItem {
  readonly id: string;
  readonly label: string;
  readonly icon: IconName;
  readonly headline: string;
  readonly explanation: string;
}

export interface AppliancePreset {
  readonly id: string;
  readonly name: string;
  readonly screenDisplay: string;
  readonly defaultKeyId: string;
  readonly keys: readonly ApplianceKeyItem[];
}

export const APPLIANCE_COPY = {
  title: '用家电',
  scanPill: '拍面板',
  resetButton: '复位整机',
  disclaimer: '这是模拟练习，不会控制真实家电',
  scanToast: '示例提示：正式版可拍家里家电面板，这里先用预设练习面板。',
} as const;

export const APPLIANCE_PRESETS: readonly AppliancePreset[] = [
  {
    id: 'washer',
    name: '滚筒洗衣机',
    screenDisplay: '0:45 · 标准洗 · 中水位',
    defaultKeyId: 'standard',
    keys: [
      {
        id: 'power',
        label: '电源',
        icon: 'power',
        headline: '电源：先按一下打开洗衣机',
        explanation: '通电后按一下电源键，屏幕亮起就能选洗衣程序；洗完再按一次关机。',
      },
      {
        id: 'standard',
        label: '标准洗',
        icon: 'appliance',
        headline: '标准洗：日常衣物都用这个',
        explanation: '平时换下来的外衣、内衣，选这个最省心，水温、转数和时间都帮您配好了。',
      },
      {
        id: 'water',
        label: '水位',
        icon: 'water',
        headline: '水位：衣服多就调高一格',
        explanation: '默认自动匹配水量；只洗两三件小衣服时，可以点一下调低水位更省水。',
      },
      {
        id: 'start',
        label: '启动/暂停',
        icon: 'play',
        headline: '启动/暂停：选好后再点这里开始',
        explanation: '门关好后点一下就开始洗；中途想添一件衣服，点一下暂停再开门。',
      },
    ],
  },
  {
    id: 'heater',
    name: '电热水器',
    screenDisplay: '55℃ · 保温中',
    defaultKeyId: 'temp',
    keys: [
      {
        id: 'power',
        label: '电源',
        icon: 'power',
        headline: '电源：长按两秒开关机',
        explanation: '夏天不用随时关，如果出门几天不回家，按一下断电更省电。',
      },
      {
        id: 'temp',
        label: '温度加减',
        icon: 'water',
        headline: '温度：平时设为 50 到 55 度',
        explanation: '洗澡最舒服的温度大约在 50 至 55 度，太高容易烫，冬天可调高到 60 度。',
      },
      {
        id: 'eco',
        label: '速热',
        icon: 'refresh',
        headline: '速热：急着用水点这里',
        explanation: '如果家里人多连续洗澡，按一下速热能加快烧水，不用等太久。',
      },
      {
        id: 'timer',
        label: '预约',
        icon: 'play',
        headline: '预约：到点自动烧好热水',
        explanation: '晚上设好早上洗漱时间，不用一直开着加热，起床就能用热水。',
      },
    ],
  },
  {
    id: 'microwave',
    name: '微波炉',
    screenDisplay: '02:00 · 中高火',
    defaultKeyId: 'reheat',
    keys: [
      {
        id: 'reheat',
        label: '热菜热饭',
        icon: 'appliance',
        headline: '热菜热饭：一碗饭菜按一次',
        explanation: '盖好保鲜盖留缝隙，点一下直接加热两分钟；金属碗和锡纸千万不要放进去。',
      },
      {
        id: 'defrost',
        label: '解冻',
        icon: 'water',
        headline: '解冻：化冻肉类用小火',
        explanation: '从冷冻室拿出的肉按解冻键，中间翻个面，不会外面熟了里面还是冰。',
      },
      {
        id: 'cancel',
        label: '停止/取消',
        icon: 'pause',
        headline: '停止/取消：热太烫随时点它',
        explanation: '想提前拿出来，先按一下停止键，再拉开门，别直接硬拉门。',
      },
      {
        id: 'start',
        label: '开始 +30秒',
        icon: 'play',
        headline: '开始 +30秒：觉得不够热再按一下',
        explanation: '每按一次多加半分钟，用来热牛奶或温水最方便。',
      },
    ],
  },
  {
    id: 'bp',
    name: '电子血压计',
    screenDisplay: '124 / 78 · 心率 72',
    defaultKeyId: 'measure',
    keys: [
      {
        id: 'measure',
        label: '开始测量',
        icon: 'play',
        headline: '开始测量：袖带绑好后坐稳再按',
        explanation: '袖带绑在上臂离肘弯两指宽处，手心朝上放平，测量时不要说话或晃动。',
      },
      {
        id: 'memory',
        label: '查记录',
        icon: 'book',
        headline: '查记录：翻看前几次测的数',
        explanation: '按一下就能看到上次和前几次的高压、低压与脉搏，去医院复诊给医生看。',
      },
      {
        id: 'user',
        label: '切换家人',
        icon: 'person',
        headline: '切换家人：分清爷爷奶奶的记录',
        explanation: '1 号和 2 号可以分别存两位老人的数据，量之前先看一眼是不是自己的号码。',
      },
      {
        id: 'stop',
        label: '放气停止',
        icon: 'pause',
        headline: '放气停止：勒得难受立刻按',
        explanation: '如果觉得袖带充气太紧不舒服，按一下马上放气停止测量。',
      },
    ],
  },
  {
    id: 'ac',
    name: '空调遥控器',
    screenDisplay: '26℃ · 制冷 · 自动风',
    defaultKeyId: 'cool',
    keys: [
      {
        id: 'power',
        label: '开关',
        icon: 'power',
        headline: '开关：对着空调按一下',
        explanation: '听到空调“滴”一声就说明收到指令了，屏幕亮起显示当前温度。',
      },
      {
        id: 'cool',
        label: '制冷/制热',
        icon: 'refresh',
        headline: '模式：夏天制冷，冬天制热',
        explanation: '夏天选雪花制冷设为 26 度最舒服，不要开除湿太久以免屋里太干。',
      },
      {
        id: 'temp',
        label: '温度 26℃',
        icon: 'water',
        headline: '温度：调高一点不着凉',
        explanation: '夜间睡觉建议调到 26 或 27 度，护膝盖也不容易感冒。',
      },
      {
        id: 'swing',
        label: '扫风防直吹',
        icon: 'hand',
        headline: '防直吹：风口朝上吹不吹头',
        explanation: '按一下让导风板向上抬起，冷风不直接吹到肩膀和腿脚。',
      },
    ],
  },
];

export const ME_COPY = {
  title: '我的',
  resetDefault: '恢复默认',
  berriesTitle: '我的蓝莓',
  berriesCount: '12 颗（示例）',
  berriesAction: '看看记录',
  berriesDetailToast: '最近完成：防骗练习获 2 颗，洗衣机面板练习获 2 颗（示例记录）。',
  fontSizeLabel: '文字大小',
  shrinkLabel: '缩小',
  enlargeLabel: '放大',
  fontPreviewSentence: '您好，我是渡伯，这些字看得清吗？',
  rateLabel: '朗读速度',
  sampleButton: '试听',
  sampleSpeechText: '您好，我是渡伯，这是现在的说话速度，听得清楚吗？',
  orbSideLabel: '悬浮球靠哪边',
  switchLabels: {
    contrast: { title: '加深文字', desc: '白底黑字高对比，看字更省力' },
    autoRead: { title: '自动朗读回复', desc: '渡伯说完自动念出来' },
    haptic: { title: '按键震动提示', desc: '点按钮时轻震一下' },
    quiet: { title: '减少动画', desc: '关闭过渡动效与声波起伏' },
  },
  subNavRows: [
    { label: '防误触设置', to: '/fraud', icon: 'shield' as IconName },
    { label: '手机急救', to: '/phone-aid', icon: 'phone' as IconName },
    { label: '练习看屏幕', to: '/guide', icon: 'guide' as IconName },
    { label: '权限说明', to: '/permissions', icon: 'accessibility' as IconName },
  ],
  resetModalTitle: '要恢复默认设置吗？',
  resetModalDesc: '字号会恢复成 20 号，朗读速度恢复正常，开关回到初始状态。',
  resetDoneToast: '已恢复到默认适老设置。',
  readPageText: '我的页面。可以调整文字大小、朗读速度、悬浮球靠哪边，以及开启加深文字和自动朗读。',
} as const;

export interface PermissionCardItem {
  readonly id: string;
  readonly title: string;
  readonly icon: IconName;
  readonly whyOpen: string;
  readonly whatCanDo: string;
  readonly fallback: string;
  readonly buttonLabel: string;
  readonly feedbackToast: string;
}

export const PERMISSIONS_COPY = {
  title: '权限说明',
  intro: '用到哪项再开哪项，不开也能正常用基础功能',
  confirmPrimary: '好的，我知道了',
  skipSecondary: '暂不开启，先直接用',
  readPageText: '权限说明。用到哪项再开哪项，不开也能正常用基础功能。麦克风用于语音说话，悬浮窗用于显示渡伯小球，无障碍引路只用来框出屏幕位置，渡伯不会代点付款或挂号。',
} as const;

export const PERMISSION_CARDS: readonly PermissionCardItem[] = [
  {
    id: 'mic',
    title: '麦克风',
    icon: 'mic',
    whyOpen: '用来听您说话',
    whatCanDo: '和渡伯语音说话，不用自己打字',
    fallback: '不开可改用打字找一找',
    buttonLabel: '去开启',
    feedbackToast: '已记录：需要说话时再允许麦克风即可。',
  },
  {
    id: 'overlay',
    title: '悬浮窗',
    icon: 'guide',
    whyOpen: '在别的应用里也能看见渡伯',
    whatCanDo: '在别的应用上显示渡伯小球，随时问路',
    fallback: '不开可在智渡内练习用家电和防骗',
    buttonLabel: '去开启',
    feedbackToast: '已记录：您可随时在「手机急救」里查看悬浮窗。',
  },
  {
    id: 'a11y',
    title: '无障碍引路',
    icon: 'accessibility',
    whyOpen: '帮您找到当前页面上的大按钮',
    whatCanDo: '帮您框出屏幕按钮位置；渡伯不会代点付款或挂号',
    fallback: '不开仍可使用全部语音对话与练习功能',
    buttonLabel: '去了解',
    feedbackToast: '渡伯只做绿框引路，付款、挂号永远由您本人点击确认。',
  },
];

export const SEARCH_COPY = {
  title: '打字找一找',
  placeholder: '输入想找的功能，如：挂号、声音、洗衣机',
  emptyHint: '没有找到完全匹配的，点下面常用入口试试，或直接问渡伯。',
  askDuboLabel: '直接问渡伯',
  readPageText: '打字找一找。输入您想办的事，比如挂号、养老金、手机急救或用家电。',
} as const;

export const ALL_SEARCHABLE_SERVICES: readonly ServiceItem[] = [
  FEATURED_SERVICE,
  ...DAILY_SERVICES,
  ...SAFETY_SERVICES,
  ...LEARN_SERVICES,
  {
    id: 'permissions',
    title: '权限说明',
    subtitle: '查看麦克风、悬浮窗与引路说明',
    icon: 'accessibility',
    to: '/permissions',
    keywords: '权限 麦克风 悬浮窗 无障碍 说明',
  },
];
