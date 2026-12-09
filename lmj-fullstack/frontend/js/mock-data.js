/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：离线演示用内置 mock 数据，API 连不上时自动回退
*/
'use strict';

var LMJ_MOCK = (function () {

  // 函数功能：内置 8 条分类数据
  var lmj_categories = [
    { id: 1, name: '版本策略', slug: 'version-strategy', sort: 1 },
    { id: 2, name: '打野路径', slug: 'jungle-paths', sort: 2 },
    { id: 3, name: '辅助艺术', slug: 'support-craft', sort: 3 },
    { id: 4, name: '中路对局', slug: 'mid-lane', sort: 4 },
    { id: 5, name: '下路协同', slug: 'bot-synergy', sort: 5 },
    { id: 6, name: '上路博弈', slug: 'top-lane', sort: 6 },
    { id: 7, name: '团队配合', slug: 'team-play', sort: 7 },
    { id: 8, name: '装备研究', slug: 'item-lab', sort: 8 }
  ];

  // 函数功能：按分类 id 反查分类名称
  function lmj_catName(lmj_id) {
    var lmj = lmj_categories.find(function (c) { return c.id === Number(lmj_id); });
    return lmj ? lmj.name : '峡谷资讯';
  }

  // 函数功能：内置 16 篇已发布文章，包含摘要与正文
  var lmj_articles = [
    { id: 1, title: '版本更新后的第一天：用三层清单建立上分计划', categoryId: 1, categoryName: '版本策略', summary: '把装备、英雄与地图改动拆成三层清单，避免只凭胜率榜匆忙更换英雄池。', content: '版本更新后先别急着复制排行榜。第一层记录直接改动：主力英雄的基础数值、核心装备价格和关键冷却变化；第二层观察间接影响：线权、回城时机与资源团强度是否因此改变；第三层才轮到环境判断：哪些英雄会因为常见对手增多而变得难打。\n\n实操时给每个主力英雄安排三场记录局。第一场保留原打法，建立对照；第二场只调整一个变量，例如第一件装备；第三场验证新的回城和参团节点。记录二十分钟补刀、第一次有效游走和首轮资源团到位时间，比单看胜负更能说明问题。\n\n最后保留一个熟练英雄作为稳定选择。版本理解的目标不是每周推翻英雄池，而是知道哪项改动真正改变了自己的决策。', cover: 'images/ahri.jpg', author: '梁铭巨', views: 3280, likes: 268, isTop: true, status: 'published', createdAt: '2026-12-08 09:30:00' },
    { id: 2, title: '装备改动怎么读：把面板数字转化为实战收益', categoryId: 8, categoryName: '装备研究', summary: '用金币效率、出装曲线和技能循环三个维度判断装备是否值得优先购买。', content: '阅读装备改动时，先区分基础属性、被动效果与主动效果。攻击力或法强的变化容易量化，冷却缩减和移动速度则必须放进具体技能循环。不要只比较神装数值，还要观察散件阶段是否更顺滑。\n\n训练模式可以用同一等级、同一符文和同一目标做两组三十秒测试：一组沿用旧出装，一组替换改动装备。记录首轮爆发、持续输出和完成装备所需回城次数。若新装备只提高理想状态下的伤害，却推迟关键成装时间，它在均势局未必更优。', cover: 'images/ezreal.jpg', author: 'player05', views: 1740, likes: 149, isTop: false, status: 'published', createdAt: '2026-12-06 14:20:00' },
    { id: 3, title: '打野前三级路线：从兵线状态决定开野顺序', categoryId: 2, categoryName: '打野路径', summary: '不要背固定刷野图，先读三路压线能力，再决定 Buff 开局与第一次 gank 方向。', content: '载入界面先判断三条线的推线能力和自保能力。己方中路能稳定先推、边路又有可靠控制时，开野路线可以更积极地指向河道；若边路会被持续压线，反向开局能避免在等级不足时强行救援。\n\n第一组野怪的选择要服务于第一次决策。准备三级抓边，就减少无意义折返并保留关键位移；准备速四，就提前告知边路放线，避免队友在打野尚未到位时交换过多血量。', cover: 'images/leesin.jpg', author: 'player06', views: 2950, likes: 231, isTop: true, status: 'published', createdAt: '2026-12-05 10:10:00' },
    { id: 4, title: '第二次回城怎么选：打野节奏与资源交换', categoryId: 2, categoryName: '打野路径', summary: '围绕下一组野怪、先锋和小龙刷新时间安排回城，减少无效横穿地图。', content: '第二次回城往往决定打野能否把第一轮优势延续下去。回城前先看下一组野怪刷新、线上召唤师技能和大型资源倒计时。若下一路线没有可配合的兵线，就不要因为一次残血诱惑跨越整张地图。\n\n经济不足时也应有明确方案：购买能立即提高刷野或作战能力的散件，优先清理靠近队友的半区，并保留惩戒应对可能发生的资源碰撞。', cover: 'images/kaisa.jpg', author: '梁铭巨', views: 1520, likes: 126, isTop: false, status: 'published', createdAt: '2026-12-03 16:00:00' },
    { id: 5, title: '河道视野的时间差：辅助出门与回城规划', categoryId: 3, categoryName: '辅助艺术', summary: '把饰品、回城和资源倒计时放在一起，形成可重复的河道视野节奏。', content: '视野并不是插得越多越好，而是要在队伍需要做决策前提供信息。准备争夺下一条小龙时，辅助应提前处理兵线并回城补足控制守卫，避免资源已经刷新才独自走入黑暗河道。\n\n第一轮出门可以保护己方野区入口，随后根据中路推线情况选择深入或防守。排眼后不必立即原路返回，可以观察敌方打野是否被迫绕路，再利用这段安全窗口与打野一起移动。', cover: 'images/thresh.jpg', author: 'player07', views: 2460, likes: 215, isTop: true, status: 'published', createdAt: '2026-12-02 11:40:00' },
    { id: 6, title: '硬辅开团不是越远越好：三个站位检查', categoryId: 3, categoryName: '辅助艺术', summary: '用队友距离、敌方反手技能和撤退路线判断一次开团是否真正可跟。', content: '看到多名敌人站位集中并不等于可以开团。第一项检查是队友距离：核心输出是否需要穿过危险区域才能跟上；第二项是敌方反手：关键控制与保护技能是否已经使用；第三项是撤退路线：开团失败后打野和射手能否安全脱离。\n\n在均势团战中，硬辅可以先站在核心输出侧前方，用走位压力逼迫对手交位移。真正的机会常出现在敌方尝试消耗之后，此时技能真空比单纯的位置更值得关注。', cover: 'images/sett.jpg', author: 'player01', views: 1330, likes: 112, isTop: false, status: 'published', createdAt: '2026-11-30 15:30:00' },
    { id: 7, title: '阿狸中路攻略：用大招层数换边线主动权', categoryId: 4, categoryName: '中路对局', summary: '从兵线、魅惑命中与灵魄突袭层数出发，拆解阿狸的换血和游走选择。', content: '阿狸对线期的重点不是频繁把技能交给英雄，而是用范围伤害兼顾兵线。对手站在小兵附近时，技能同时完成推线与消耗，才能为下一次回城或游走创造时间。\n\n魅惑不应只在冷却结束后立即尝试。先观察敌方走位习惯，在其补远程兵或准备释放关键技能时出手，命中率会更稳定。没有命中的回合要及时后撤，避免在缺少控制时被敌方打野留人。', cover: 'images/ahri.jpg', author: '梁铭巨', views: 3860, likes: 338, isTop: true, status: 'published', createdAt: '2026-11-28 09:00:00' },
    { id: 8, title: '亚索进阶：把风墙留给真正决定团战的技能', categoryId: 4, categoryName: '中路对局', summary: '从突进目标、风墙价值和落地站位三个环节减少亚索的无效进场。', content: '亚索的强势来自持续输出与灵活位移，而不是看到击飞就立即接大。对线换血前先规划小兵路径，至少保留一个能回到安全区域的单位。连续突进会暴露位置，也让对手更容易预判落点。\n\n风墙的价值取决于挡下了什么。面对依赖单一关键技能的阵容，可以用普通走位承受小技能，把风墙留给控制或高伤害弹道。团战中尽量让风墙同时保护自己和后排，而不是只覆盖突进方向。', cover: 'images/yasuo.jpg', author: 'player02', views: 4210, likes: 365, isTop: true, status: 'published', createdAt: '2026-11-26 18:20:00' },
    { id: 9, title: '金克丝对线与团战：火箭和机枪的切换节奏', categoryId: 5, categoryName: '下路协同', summary: '用射程、蓝量和目标距离决定武器形态，并用被动触发后的空间完成收割。', content: '机枪适合持续攻击单个近战目标，火箭则用于安全消耗和同时命中多个单位。对线时不必为了范围伤害一直保持火箭，蓝量不足会让自己失去技能反制能力。\n\n辅助先手后，先判断夹子能否形成连续控制。若敌方仍有位移，夹子也可以封住退路，而非机械地放在脚下。', cover: 'images/jinx.jpg', author: 'player03', views: 3560, likes: 306, isTop: false, status: 'published', createdAt: '2026-11-24 13:10:00' },
    { id: 10, title: '伊泽瑞尔发育指南：用安全距离换取稳定输出', categoryId: 5, categoryName: '下路协同', summary: '围绕女神之泪叠层、技能命中和位移保留，建立伊泽瑞尔的稳健发育路线。', content: '伊泽瑞尔前期的目标是稳定补刀与叠层，而不是每次技能命中都向前压进。利用秘术射击同时处理残血小兵和消耗英雄时，要注意兵线后方是否还有敌方技能威胁。\n\n奥术跃迁是重要保命手段。敌方打野位置不明时，应减少向前位移补伤害；需要叠层时，可以用普攻和安全角度技能维持节奏。', cover: 'images/ezreal.jpg', author: 'player05', views: 2180, likes: 184, isTop: false, status: 'published', createdAt: '2026-11-22 12:00:00' },
    { id: 11, title: '李青打野攻略：前期强势如何转成地图资源', categoryId: 2, categoryName: '打野路径', summary: '把李青的位移与前期作战优势落实为反野、推塔和龙区控制，而非单纯击杀数。', content: '李青前期可以主动寻找对抗，但进攻前应确认线上队友能先到。第一段技能命中不代表必须第二段跟上，尤其在敌方塔下或视野不足的位置，保留技能观察往往更有效。\n\n成功 gank 后立即评估可获得的地图收益：配合推线、摧毁镀层、控制小龙或进入敌方野区。只拿击杀而不处理兵线，会让对手以较小代价返回线上。', cover: 'images/leesin.jpg', author: 'player06', views: 4020, likes: 351, isTop: true, status: 'published', createdAt: '2026-11-20 08:40:00' },
    { id: 12, title: '锤石辅助攻略：灯笼、钩子与反手保护', categoryId: 3, categoryName: '辅助艺术', summary: '区分先手与反手场景，让锤石的每个技能都服务于队友可执行的下一步。', content: '锤石出钩前应先判断队友位置。射手正在处理一大波兵线时，即使命中也未必适合深入。可以先利用走位和摆荡施压，等对方补刀或交位移后再提高出钩威胁。\n\n灯笼既是位移也是视野与保护工具。配合打野进场时，要放在安全且容易点击的位置；保护后排时，不要用自身站位堵住队友撤退路线。', cover: 'images/thresh.jpg', author: 'player07', views: 2870, likes: 249, isTop: false, status: 'published', createdAt: '2026-11-18 17:50:00' },
    { id: 13, title: '卡莎出装思路：围绕进化节点安排回城', categoryId: 5, categoryName: '下路协同', summary: '先确认阵容需求，再用散件和回城节奏规划技能进化，避免只背一套出装。', content: '卡莎的出装讨论应建立在阵容和当前版本具体数值上。开局先判断队伍缺少持续物理伤害、魔法伤害还是处理前排能力，再选择适合的思路，而不是无视局势复制推荐方案。\n\n每次回城前计算现有金币与下一波资源时间。能够用散件接近关键进化节点时，可以围绕该目标安排购买；若资源团马上开始，直接提升即时战斗力可能比等待完整装备更合理。', cover: 'images/kaisa.jpg', author: 'player04', views: 3190, likes: 275, isTop: false, status: 'published', createdAt: '2026-11-16 14:30:00' },
    { id: 14, title: '瑟提上路攻略：护盾换血与团战进场角度', categoryId: 6, categoryName: '上路博弈', summary: '利用豪意管理和蓄意轰拳的真实伤害区域换血，同时避免无视野正面硬冲。', content: '瑟提换血时要理解豪意积累与护盾释放的关系。过早使用蓄意轰拳可能只获得很薄的护盾，过晚又会被控制或直接击杀。观察敌方爆发技能，尽量让护盾覆盖最集中的伤害。\n\n对线并非每次都要把对手拉回。兵线靠近己方塔下时，强手裂颅的控制更容易形成追击；兵线过深则要注意打野。', cover: 'images/sett.jpg', author: 'player01', views: 2640, likes: 226, isTop: false, status: 'published', createdAt: '2026-11-14 10:50:00' },
    { id: 15, title: '拉克丝中路与辅助：技能命中之外的兵线理解', categoryId: 4, categoryName: '中路对局', summary: '从推线风险、控制保留与大招距离三个角度理解拉克丝不同位置的选择。', content: '拉克丝用透光奇点推线很快，但技能同时打到小兵和英雄并不总是最优。需要回城或游走时快速推线有价值，敌方打野位置不明时，过度推线反而会让自己难以撤退。\n\n光之束缚命中前可以先用普攻和减速制造走位压力。没有控制保护时，站位应更靠近有视野的一侧。辅助拉克丝还要避免无意义消耗射手需要补刀的小兵。', cover: 'images/lux.jpg', author: 'player04', views: 1910, likes: 158, isTop: false, status: 'published', createdAt: '2026-11-12 09:20:00' },
    { id: 16, title: '团战沟通清单：五个短句减少无效拉扯', categoryId: 7, categoryName: '团队配合', summary: '用技能冷却、集火目标、站位和撤退条件建立简洁可执行的团队沟通。', content: '复杂团战里最有效的信息往往很短。第一句说明资源目标，例如先打小龙还是只阻止对方；第二句说明关键技能，例如己方闪现还差十秒或敌方保护技能已经使用。\n\n第三句明确集火目标，尽量使用英雄名而不是模糊的打后排；第四句提示站位，例如等待射手到位或先占上方入口；第五句约定撤退条件，例如打野阵亡后不再追击。', cover: 'images/akali.jpg', author: '梁铭巨', views: 1430, likes: 137, isTop: false, status: 'published', createdAt: '2026-11-10 20:00:00' }
  ];

  // 函数功能：内置 8 条技术观察新闻
  var lmj_news = [
    { id: 1, title: '从空间放大到时域重建：游戏超分辨率技术的取舍', summary: '超分辨率不仅关乎画面清晰度，也涉及历史帧信息、运动向量与界面稳定性的协同。', content: '现代游戏超分辨率常见的一条路线是利用多帧信息重建高分辨率画面。相比只对当前帧做空间放大，时域方法能恢复更多细节，但也更依赖准确的运动向量。', source: 'LMJ 图形技术观察', publishTime: '2026-12-08 08:30:00', coverImg: 'images/kaisa.jpg' },
    { id: 2, title: '生成式 AI 进入角色系统后，行为约束比话术更重要', summary: '让 NPC 能自然对话只是第一步，状态一致性、内容边界和成本控制决定功能能否长期运行。', content: '把大语言模型接入游戏角色时，自由生成文本很容易与任务状态冲突。角色可能谈论并不存在的物品，或在玩家已经完成事件后仍重复旧目标。', source: 'LMJ AI 应用观察', publishTime: '2026-12-06 09:10:00', coverImg: 'images/ahri.jpg' },
    { id: 3, title: '回滚网络代码为何重视预测与确认，而不只是降低延迟', summary: '通过本地预测、状态回滚和输入确认，格斗游戏可以在网络抖动下保持操作一致性。', content: '传统延迟等待会等远端输入到达后再推进画面，网络稍有波动就可能卡顿。回滚网络代码则先根据历史输入预测远端操作并继续渲染。', source: 'LMJ 网络技术观察', publishTime: '2026-12-04 15:40:00', coverImg: 'images/yasuo.jpg' },
    { id: 4, title: 'WebGPU 进入浏览器图形管线后，开发者需要重新理解什么', summary: '显式资源绑定、计算着色器与异步编译带来更多控制能力，也带来更细的生命周期管理。', content: 'WebGPU 提供了更接近现代图形接口的抽象。开发者可以明确组织渲染管线、绑定组与缓冲区，并使用计算着色器处理粒子、剔除等通用计算任务。', source: 'LMJ 浏览器技术观察', publishTime: '2026-12-02 11:00:00', coverImg: 'images/ezreal.jpg' },
    { id: 5, title: '现代游戏的输入系统：为什么越来越重视轮询间隔校准', summary: '高刷新显示器与低延迟显示硬件普及后，固定轮询频率正在成为新的瓶颈。', content: '传统固定频率轮询在高刷新率下会带来额外开销，低刷新率时又可能丢失输入事件。自适应轮询让系统根据当前显示帧率动态调整采样间隔。', source: 'LMJ 游戏技术观察', publishTime: '2026-11-29 09:20:00', coverImg: 'images/akali.jpg' },
    { id: 6, title: '游戏中的音频空间化：双耳技术如何让位置判断更直觉', summary: '相比普通立体声，双耳渲染能同时保留左右分离与头部转动后的声音变化。', content: '双耳渲染技术能让玩家通过耳机准确判断声源位置，尤其在 FPS 和 MOBA 类游戏中对安全走位提供关键信息。', source: 'LMJ 音频技术观察', publishTime: '2026-11-26 14:30:00', coverImg: 'images/leesin.jpg' },
    { id: 7, title: '跨平台游戏的着色器抽象：Unity URP 和 Unreal Node Based 的异同', summary: '不同引擎的着色器抽象层越来越强调可视化编辑与实时预览，而不是手写 HLSL。', content: 'Unity URP 的 Shader Graph 和 Unreal 的 Node Based Material 都允许开发者用可视化节点构建复杂材质逻辑。', source: 'LMJ 引擎技术观察', publishTime: '2026-11-21 10:10:00', coverImg: 'images/lux.jpg' },
    { id: 8, title: '移动游戏的功耗管理：动态分辨率之外的另一条优化路线', summary: '让 GPU 调度更聪明地利用移动芯片的大小核，能在同等画面下显著降低功耗。', content: '动态分辨率只是功耗优化的一部分，更智能的 GPU 调度策略能让游戏在中小负载时只跑大核低频率，避免盲目拉满频率导致的能耗浪费。', source: 'LMJ 移动技术观察', publishTime: '2026-11-18 09:00:00', coverImg: 'images/jinx.jpg' }
  ];

  // 函数功能：内置 8 组英雄图鉴
  var lmj_gallery = [
    { id: 1, title: '阿狸 · 九狐之姿', description: '九尾妖狐在月光下释放魅惑，灵魄突袭的尾迹划过长空。', imgUrl: 'images/ahri.jpg', category: '中路法师', createTime: '2026-11-28 10:00:00' },
    { id: 2, title: '亚索 · 风刃之下', description: '疾风剑豪迎着吹向自己的风刃，是最考验手感的一刻。', imgUrl: 'images/yasuo.jpg', category: '中路刺客', createTime: '2026-11-26 18:30:00' },
    { id: 3, title: '金克丝 · 炸弹与火箭', description: '火箭和机枪的切换节奏决定了炮手的输出上限。', imgUrl: 'images/jinx.jpg', category: 'ADC 射手', createTime: '2026-11-24 13:20:00' },
    { id: 4, title: '伊泽瑞尔 · 秘术光弹', description: '安全距离换稳定输出，秘术射击是 ADC 里最灵活的技能之一。', imgUrl: 'images/ezreal.jpg', category: 'ADC 射手', createTime: '2026-11-22 12:10:00' },
    { id: 5, title: '李青 · 神龙摆尾', description: '前期强势如何转成地图资源，回旋踢是李青的招牌操作。', imgUrl: 'images/leesin.jpg', category: '打野刺客', createTime: '2026-11-20 09:00:00' },
    { id: 6, title: '锤石 · 灯笼与钩子', description: '不是每个钩子都要命中，时机比精准更重要。', imgUrl: 'images/thresh.jpg', category: '辅助坦克', createTime: '2026-11-18 17:55:00' },
    { id: 7, title: '卡莎 · 猎手本能', description: '进化节点决定技能形态，每一级出装都要匹配阵容。', imgUrl: 'images/kaisa.jpg', category: 'ADC 射手', createTime: '2026-11-16 14:35:00' },
    { id: 8, title: '瑟提 · 豪意之拳', description: '豪意满溢时的蓄意轰拳真实伤害，是瑟提换血的核心。', imgUrl: 'images/sett.jpg', category: '上路战士', createTime: '2026-11-14 10:55:00' }
  ];

  // 函数功能：内置用户资料（不含密码）
  var lmj_user = { id: 1, username: '梁铭巨', email: 'admin@lmj.local', avatar: 'images/ahri.jpg', role: 'admin' };

  // 函数功能：构造 /api/site/overview 的返回
  function lmj_overview() {
    return {
      code: 0, msg: '操作成功', data: {
        articles: lmj_articles.length,
        views: lmj_articles.reduce(function (s, a) { return s + a.views; }, 0),
        users: 8,
        news: lmj_news.length,
        gallery: lmj_gallery.length
      }
    };
  }

  // 函数功能：根据 URL 参数模拟分页、筛选与排序的文章列表
  function lmj_articlesList(lmj_query) {
    var lmj_params = new URLSearchParams(lmj_query || '');
    var lmj_page = Number(lmj_params.get('page')) || 1;
    var lmj_size = Number(lmj_params.get('size')) || 6;
    var lmj_categoryId = Number(lmj_params.get('categoryId')) || 0;
    var lmj_sort = lmj_params.get('sort') || 'new';
    var lmj_source = lmj_articles.filter(function (a) { return a.status === 'published'; });
    if (lmj_categoryId) lmj_source = lmj_source.filter(function (a) { return a.categoryId === lmj_categoryId; });
    lmj_source.sort(function (a, b) {
      if (lmj_sort === 'hot') return b.views - a.views;
      if (lmj_sort === 'like') return b.likes - a.likes;
      // new 或默认：置顶优先，然后按创建时间倒序
      if (b.isTop !== a.isTop) return b.isTop - a.isTop;
      return b.createdAt.localeCompare(a.createdAt);
    });
    var lmj_total = lmj_source.length;
    var lmj_start = (lmj_page - 1) * lmj_size;
    return {
      code: 0, msg: '操作成功', data: {
        total: lmj_total, page: lmj_page, size: lmj_size,
        list: lmj_source.slice(lmj_start, lmj_start + lmj_size)
      }
    };
  }

  // 函数功能：按关键词搜索文章
  function lmj_articlesSearch(lmj_query) {
    var lmj_params = new URLSearchParams(lmj_query || '');
    var lmj_kw = (lmj_params.get('kw') || '').trim();
    var lmj_page = Number(lmj_params.get('page')) || 1;
    var lmj_size = Number(lmj_params.get('size')) || 6;
    var lmj_source = lmj_articles.filter(function (a) {
      if (a.status !== 'published') return false;
      if (!lmj_kw) return true;
      lmj_kw = lmj_kw.toLowerCase();
      return (a.title + a.summary + a.content + a.author).toLowerCase().indexOf(lmj_kw) !== -1;
    });
    lmj_source.sort(function (a, b) {
      if (b.isTop !== a.isTop) return b.isTop - a.isTop;
      return b.createdAt.localeCompare(a.createdAt);
    });
    var lmj_start = (lmj_page - 1) * lmj_size;
    return {
      code: 0, msg: '操作成功', data: {
        total: lmj_source.length, page: lmj_page, size: lmj_size,
        list: lmj_source.slice(lmj_start, lmj_start + lmj_size)
      }
    };
  }

  // 函数功能：按 id 返回文章详情（带正文）
  function lmj_articlesDetail(lmj_query) {
    var lmj_params = new URLSearchParams(lmj_query || '');
    var lmj_id = Number(lmj_params.get('id'));
    var lmj_a = lmj_articles.find(function (a) { return a.id === lmj_id && a.status === 'published'; });
    if (!lmj_a) return { code: 404, msg: '文章不存在或尚未发布', data: null };
    return { code: 0, msg: '操作成功', data: JSON.parse(JSON.stringify(lmj_a)) };
  }

  // 函数功能：返回推荐文章（置顶或最新）
  function lmj_articlesRecommend() {
    var lmj_source = lmj_articles.filter(function (a) { return a.status === 'published'; });
    lmj_source.sort(function (a, b) {
      if (b.isTop !== a.isTop) return b.isTop - a.isTop;
      return b.createdAt.localeCompare(a.createdAt);
    });
    return { code: 0, msg: '操作成功', data: lmj_source.slice(0, 6) };
  }

  // 函数功能：返回分类列表
  function lmj_categoriesList() {
    return { code: 0, msg: '操作成功', data: lmj_categories.slice() };
  }

  // 函数功能：返回全部新闻
  function lmj_newsList() {
    return { code: 0, msg: '操作成功', data: lmj_news.slice() };
  }

  // 函数功能：返回全部图鉴
  function lmj_galleryList() {
    return { code: 0, msg: '操作成功', data: lmj_gallery.slice() };
  }

  // 函数功能：模拟 AI 本地关键词检索兜底
  function lmj_aiReply(lmj_body) {
    var lmj_text = String(lmj_body && lmj_body.text || '').trim();
    if (!lmj_text) return { code: 400, msg: '提问内容不能为空', data: null };
    var lmj_match = lmj_articles.find(function (a) { return a.title.indexOf(lmj_text) !== -1; });
    var lmj_reply = lmj_match
      ? '我在《' + lmj_match.title + '》里聊过这个话题——' + lmj_match.summary
      : '关于"' + lmj_text + '"我暂时没有专门的技术情报，你可以试试搜"版本"、"打野"、"辅助"等关键词。';
    return {
      code: 0, msg: '操作成功', data: {
        reply: lmj_reply, mode: 'mock-local', suggestions: ['版本策略', '打野路径', '辅助艺术']
      }
    };
  }

  // 函数功能：模拟数据库连接测试（离线状态下返回 mock 成功）
  function lmj_dbTest(lmj_body) {
    var lmj_pwd = lmj_body && lmj_body.password;
    if (lmj_pwd === 'wrong') return { code: 1, msg: '数据库连接失败：用户名或密码错误', data: null };
    return {
      code: 0, msg: '数据库连接成功', data: {
        username: lmj_body && lmj_body.username || 'root',
        database: 'lmj_fullstack',
        databaseVersion: '8.0.30',
        tables: [
          { name: 'lmj_categories', rows: lmj_categories.length },
          { name: 'lmj_users', rows: 8 },
          { name: 'lmj_articles', rows: lmj_articles.length },
          { name: 'lmj_news', rows: lmj_news.length },
          { name: 'lmj_gallery', rows: lmj_gallery.length },
          { name: 'lmj_favorites', rows: 4 }
        ]
      }
    };
  }

  // 函数功能：统一的路由分发，把 URL 路径映射到对应的 mock 构造器
  function lmj_route(lmj_path, lmj_method, lmj_body) {
    lmj_path = lmj_path.replace(/^\./, '');
    var lmj_parts = lmj_path.split('?');
    var lmj_route = lmj_parts[0];
    var lmj_query = lmj_parts[1] || '';
    if (lmj_route === '/api/site/overview') return lmj_overview();
    if (lmj_route === '/api/articles/list') return lmj_articlesList(lmj_query);
    if (lmj_route === '/api/articles/search') return lmj_articlesSearch(lmj_query);
    if (lmj_route === '/api/articles/detail') return lmj_articlesDetail(lmj_query);
    if (lmj_route === '/api/articles/recommend') return lmj_articlesRecommend();
    if (lmj_route === '/api/articles/like') return { code: 0, msg: '点赞成功', data: { likes: 999 } };
    if (lmj_route === '/api/categories/list') return lmj_categoriesList();
    if (lmj_route === '/api/news') return lmj_newsList();
    if (lmj_route === '/api/gallery') return lmj_galleryList();
    if (lmj_route === '/api/db-test') return lmj_dbTest(lmj_body);
    if (lmj_route === '/api/ai/chat') return lmj_aiReply(lmj_body);
    if (lmj_route === '/api/user/captcha') {
      var lmj_captcha = 'LMJ-MOCK';
      return { code: 0, msg: '操作成功', data: { id: 'mock-captcha-id', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="44"><rect width="132" height="44" rx="8" fill="#111827"/><text x="30" y="32" fill="#c9aa6b" font-family="monospace" font-size="22" font-weight="700">' + lmj_captcha + '</text></svg>' } };
    }
    if (lmj_route === '/api/register' || lmj_route === '/api/login') {
      if (lmj_method === 'POST' && lmj_body && lmj_body.username && lmj_body.password) {
        if (lmj_body.username === 'admin' && lmj_body.password === 'admin123') {
          return { code: 0, msg: '登录成功（离线 mock）', data: { token: 'mock-token-' + Date.now(), user: lmj_user } };
        }
        if (lmj_body.username === 'player01' && lmj_body.password === '123456') {
          return { code: 0, msg: '登录成功（离线 mock）', data: { token: 'mock-token-' + Date.now(), user: { id: 2, username: 'player01', email: 'player01@lmj.local', avatar: 'images/akali.jpg', role: 'user' } } };
        }
        return { code: 401, msg: '用户名或密码错误', data: null };
      }
      return { code: 400, msg: '请输入用户名和密码', data: null };
    }
    if (lmj_route === '/api/logout') return { code: 0, msg: '退出登录成功', data: null };
    if (lmj_route === '/api/user/profile') return { code: 0, msg: '操作成功', data: lmj_user };
    if (lmj_route === '/api/favorites') return { code: 0, msg: '操作成功', data: [] };
    if (lmj_route === '/api/favorites/toggle') return { code: 0, msg: '操作成功', data: { favorited: true } };
    // 未知 mock 路由，兜底返回 code=0 空数据
    return { code: 0, msg: '离线 mock 空数据', data: null };
  }

  return {
    // 对外：判断后端是否在线（给 UI 提示用）
    isMockActive: function () {
      return !!(window.location && (
        window.location.protocol === 'file:' ||
        /github\.io/.test(window.location.hostname) ||
        /pages\.dev/.test(window.location.hostname) ||
        /traesite\.cn/.test(window.location.hostname)
      ));
    },
    // 对外：mock 路由入口
    route: lmj_route
  };

})();
