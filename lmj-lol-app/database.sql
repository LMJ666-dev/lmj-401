-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: lmj_lol_app
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `lmj_lol_app`
--

/*!40000 DROP DATABASE IF EXISTS `lmj_lol_app`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `lmj_lol_app` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `lmj_lol_app`;

--
-- Table structure for table `lmj_articles`
--

DROP TABLE IF EXISTS `lmj_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_articles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_category_id` int unsigned NOT NULL,
  `lmj_summary` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_content` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_cover` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'images/ahri.jpg',
  `lmj_author` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_views` int unsigned NOT NULL DEFAULT '0',
  `lmj_likes` int unsigned NOT NULL DEFAULT '0',
  `lmj_is_top` tinyint(1) NOT NULL DEFAULT '0',
  `lmj_status` enum('published','draft') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'published',
  `lmj_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `lmj_idx_articles_category` (`lmj_category_id`),
  KEY `lmj_idx_articles_status_created` (`lmj_status`,`lmj_created_at`),
  KEY `lmj_idx_articles_views` (`lmj_views`),
  KEY `lmj_idx_articles_likes` (`lmj_likes`),
  CONSTRAINT `lmj_fk_articles_category` FOREIGN KEY (`lmj_category_id`) REFERENCES `lmj_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_articles`
--

LOCK TABLES `lmj_articles` WRITE;
/*!40000 ALTER TABLE `lmj_articles` DISABLE KEYS */;
INSERT INTO `lmj_articles` VALUES (1,'版本更新后的第一天：用三层清单建立上分计划',1,'把装备、英雄与地图改动拆成三层清单，避免只凭胜率榜匆忙更换英雄池。','版本更新后先别急着复制排行榜。第一层记录直接改动：主力英雄的基础数值、核心装备价格和关键冷却变化；第二层观察间接影响：线权、回城时机与资源团强度是否因此改变；第三层才轮到环境判断：哪些英雄会因为常见对手增多而变得难打。\n实操时给每个主力英雄安排三场记录局。第一场保留原打法，建立对照；第二场只调整一个变量，例如第一件装备；第三场验证新的回城和参团节点。记录二十分钟补刀、第一次有效游走和首轮资源团到位时间，比单看胜负更能说明问题。\n最后保留一个熟练英雄作为稳定选择。版本理解的目标不是每周推翻英雄池，而是知道哪项改动真正改变了自己的决策。','images/lmj_card_patch.jpg','梁铭巨',3280,268,1,'published','2026-12-08 09:30:00'),(2,'装备改动怎么读：把面板数字转化为实战收益',8,'用金币效率、出装曲线和技能循环三个维度判断装备是否值得优先购买。','阅读装备改动时，先区分基础属性、被动效果与主动效果。攻击力或法强的变化容易量化，冷却缩减和移动速度则必须放进具体技能循环。不要只比较神装数值，还要观察散件阶段是否更顺滑。\n训练模式可以用同一等级、同一符文和同一目标做两组三十秒测试：一组沿用旧出装，一组替换改动装备。记录首轮爆发、持续输出和完成装备所需回城次数。若新装备只提高理想状态下的伤害，却推迟关键成装时间，它在均势局未必更优。\n最终结论应写成一句可执行的话，例如在需要先手游走时保留旧装备，在持续团战较多的阵容中尝试新装备。这样的版本笔记比笼统的强或弱更有价值。','images/lmj_card_lab.jpg','player05',1740,149,0,'published','2026-12-06 14:20:00'),(3,'打野前三级路线：从兵线状态决定开野顺序',2,'不要背固定刷野图，先读三路压线能力，再决定 Buff 开局与第一次gank方向。','载入界面先判断三条线的推线能力和自保能力。己方中路能稳定先推、边路又有可靠控制时，开野路线可以更积极地指向河道；若边路会被持续压线，反向开局能避免在等级不足时强行救援。\n第一组野怪的选择要服务于第一次决策。准备三级抓边，就减少无意义折返并保留关键位移；准备速四，就提前告知边路放线，避免队友在打野尚未到位时交换过多血量。\n小地图信息比固定公式更重要。敌方前期强势打野消失时，不盲目进入没有视野的河道；发现对方反向开局后，可以用信号提示队友，并选择交换野区或保护被压的一路。','images/lmj_card_mythic.jpg','player06',2950,231,1,'published','2026-12-05 10:10:00'),(4,'第二次回城怎么选：打野节奏与资源交换',2,'围绕下一组野怪、先锋和小龙刷新时间安排回城，减少无效横穿地图。','第二次回城往往决定打野能否把第一轮优势延续下去。回城前先看下一组野怪刷新、线上召唤师技能和大型资源倒计时。若下一路线没有可配合的兵线，就不要因为一次残血诱惑跨越整张地图。\n经济不足时也应有明确方案：购买能立即提高刷野或作战能力的散件，优先清理靠近队友的半区，并保留惩戒应对可能发生的资源碰撞。不要为了追求一次完美回城而在泉水等待过久。\n当敌方打野在上半区露面，下半区资源与反野就形成了交换窗口。先用信号表达选择，再执行越塔、拿龙或反野其中一项，比三项都想做更容易获得稳定收益。','images/kaisa.jpg','梁铭巨',1520,126,0,'published','2026-12-03 16:00:00'),(5,'河道视野的时间差：辅助出门与回城规划',3,'把饰品、回城和资源倒计时放在一起，形成可重复的河道视野节奏。','视野并不是插得越多越好，而是要在队伍需要做决策前提供信息。准备争夺下一条小龙时，辅助应提前处理兵线并回城补足控制守卫，避免资源已经刷新才独自走入黑暗河道。\n第一轮出门可以保护己方野区入口，随后根据中路推线情况选择深入或防守。排眼后不必立即原路返回，可以观察敌方打野是否被迫绕路，再利用这段安全窗口与打野一起移动。\n回城前向队友标记现有守卫位置。下一轮进攻应围绕仍然有效的视野展开，而不是把每个守卫都插到最深处。保留一个守卫应对敌方反扑，往往比一次性用完更可靠。','images/thresh.jpg','player07',2460,215,1,'published','2026-12-02 11:40:00'),(6,'硬辅开团不是越远越好：三个站位检查',3,'用队友距离、敌方反手技能和撤退路线判断一次开团是否真正可跟。','看到多名敌人站位集中并不等于可以开团。第一项检查是队友距离：核心输出是否需要穿过危险区域才能跟上；第二项是敌方反手：关键控制与保护技能是否已经使用；第三项是撤退路线：开团失败后打野和射手能否安全脱离。\n在均势团战中，硬辅可以先站在核心输出侧前方，用走位压力逼迫对手交位移。真正的机会常出现在敌方尝试消耗之后，此时技能真空比单纯的位置更值得关注。\n如果己方后排已经被刺客盯住，及时转为保护并不是错失开团。用控制阻止第二轮突进，再配合队友反打，通常比冲向远端后排更容易建立人数优势。','images/sett.jpg','player01',1330,112,0,'published','2026-11-30 15:30:00'),(7,'阿狸中路攻略：用大招层数换边线主动权',4,'从兵线、魅惑命中与灵魄突袭层数出发，拆解阿狸的换血和游走选择。','阿狸对线期的重点不是频繁把技能交给英雄，而是用范围伤害兼顾兵线。对手站在小兵附近时，技能同时完成推线与消耗，才能为下一次回城或游走创造时间。\n魅惑不应只在冷却结束后立即尝试。先观察敌方走位习惯，在其补远程兵或准备释放关键技能时出手，命中率会更稳定。没有命中的回合要及时后撤，避免在缺少控制时被敌方打野留人。\n拥有大招后，可以根据层数安排激进程度。第一层用于接近或调整技能角度，后续层数承担追击与撤退。去边线前先确认河道视野，并给队友明确信号；若机会消失，就保留下次线权，而不是在塔下消耗全部层数。','images/ahri.jpg','梁铭巨',3860,338,1,'published','2026-11-28 09:00:00'),(8,'亚索进阶：把风墙留给真正决定团战的技能',4,'从突进目标、风墙价值和落地站位三个环节减少亚索的无效进场。','亚索的强势来自持续输出与灵活位移，而不是看到击飞就立即接大。对线换血前先规划小兵路径，至少保留一个能回到安全区域的单位。连续突进会暴露位置，也让对手更容易预判落点。\n风墙的价值取决于挡下了什么。面对依赖单一关键技能的阵容，可以用普通走位承受小技能，把风墙留给控制或高伤害弹道。团战中尽量让风墙同时保护自己和后排，而不是只覆盖突进方向。\n接大招前快速确认落点周围敌人、己方后续控制和敌方保命技能。若落地会进入没有兵线的区域，宁可等待更好的击飞。克制一次冲动，往往就是下波团战的进场资本。','images/yasuo.jpg','player02',4210,365,1,'published','2026-11-26 18:20:00'),(9,'金克丝对线与团战：火箭和机枪的切换节奏',5,'用射程、蓝量和目标距离决定武器形态，并用被动触发后的空间完成收割。','机枪适合持续攻击单个近战目标，火箭则用于安全消耗和同时命中多个单位。对线时不必为了范围伤害一直保持火箭，蓝量不足会让自己失去技能反制能力。\n辅助先手后，先判断夹子能否形成连续控制。若敌方仍有位移，夹子也可以封住退路，而非机械地放在脚下。火箭消耗塔下目标时要注意溅射范围，避免无意义吸引防御塔仇恨。\n团战开局优先攻击能安全命中的目标。触发被动后不要直接冲进人群，应利用移速重新选择角度。火箭保持距离，机枪处理贴脸威胁，清晰的目标切换比追求极限攻速更重要。','images/jinx.jpg','player03',3560,306,0,'published','2026-11-24 13:10:00'),(10,'伊泽瑞尔发育指南：用安全距离换取稳定输出',5,'围绕女神之泪叠层、技能命中和位移保留，建立伊泽瑞尔的稳健发育路线。','伊泽瑞尔前期的目标是稳定补刀与叠层，而不是每次技能命中都向前压进。利用秘术射击同时处理残血小兵和消耗英雄时，要注意兵线后方是否还有敌方技能威胁。\n奥术跃迁是重要保命手段。敌方打野位置不明时，应减少向前位移补伤害；需要叠层时，可以用普攻和安全角度技能维持节奏。回城前尽量把兵线推到合适位置，减少经济损失。\n两件套后的强势期要主动参与中路和资源团，但仍需保持可撤退的位置。大招可以用于清线、支援或战前消耗，不必强行留作收割。稳定命中多次技能，通常比一次冒险贴脸更有价值。','images/ezreal.jpg','player05',2180,184,0,'published','2026-11-22 12:00:00'),(11,'李青打野攻略：前期强势如何转成地图资源',2,'把李青的位移与前期作战优势落实为反野、推塔和龙区控制，而非单纯击杀数。','李青前期可以主动寻找对抗，但进攻前应确认线上队友能先到。第一段技能命中不代表必须第二段跟上，尤其在敌方塔下或视野不足的位置，保留技能观察往往更有效。\n成功gank后立即评估可获得的地图收益：配合推线、摧毁镀层、控制小龙或进入敌方野区。只拿击杀而不处理兵线，会让对手以较小代价返回线上。\n团战不一定需要华丽回旋踢。己方核心输出发育良好时，可以用大招踢走突进英雄，再利用位移回到队伍。若寻找开团机会，则提前准备眼位和撤退路径，明确踢回目标后队友是否能够跟上。','images/leesin.jpg','player06',4020,351,1,'published','2026-11-20 08:40:00'),(12,'锤石辅助攻略：灯笼、钩子与反手保护',3,'区分先手与反手场景，让锤石的每个技能都服务于队友可执行的下一步。','锤石出钩前应先判断队友位置。射手正在处理一大波兵线时，即使命中也未必适合深入。可以先利用走位和摆荡施压，等对方补刀或交位移后再提高出钩威胁。\n灯笼既是位移也是视野与保护工具。配合打野进场时，要放在安全且容易点击的位置；保护后排时，不要用自身站位堵住队友撤退路线。队友无法及时点灯时，立即改变决策而不是继续深入。\n面对强突进阵容，钩子可以留给第二波进场，摆荡用于打断关键位移。先保护核心输出存活，再寻找反打机会，比每次都用全部技能追求先手更符合团队需要。','images/thresh.jpg','player07',2870,249,0,'published','2026-11-18 17:50:00'),(13,'卡莎出装思路：围绕进化节点安排回城',5,'先确认阵容需求，再用散件和回城节奏规划技能进化，避免只背一套出装。','卡莎的出装讨论应建立在阵容和当前版本具体数值上。开局先判断队伍缺少持续物理伤害、魔法伤害还是处理前排能力，再选择适合的思路，而不是无视局势复制推荐方案。\n每次回城前计算现有金币与下一波资源时间。能够用散件接近关键进化节点时，可以围绕该目标安排购买；若资源团马上开始，直接提升即时战斗力可能比等待完整装备更合理。\n团战中猎手本能既是追击也是自保。先手交出大招后若无法回到队友身边，再高的面板输出也难以兑现。用艾卡西亚暴雨前注意小兵和周围目标，尽量让伤害集中到需要击杀的单位。','images/kaisa.jpg','player04',3190,275,0,'published','2026-11-16 14:30:00'),(14,'瑟提上路攻略：护盾换血与团战进场角度',6,'利用豪意管理和蓄意轰拳的真实伤害区域换血，同时避免无视野正面硬冲。','瑟提换血时要理解豪意积累与护盾释放的关系。过早使用蓄意轰拳可能只获得很薄的护盾，过晚又会被控制或直接击杀。观察敌方爆发技能，尽量让护盾覆盖最集中的伤害。\n对线并非每次都要把对手拉回。兵线靠近己方塔下时，强手裂颅的控制更容易形成追击；兵线过深则要注意打野。中心真实伤害可以用于威慑，对手横向走位时再配合队友控制提高命中率。\n团战选择侧面角度能让大招更具威胁，但绕后必须建立在不丢失己方后排的前提下。若敌方刺客强势，瑟提也可以用大招带走进场目标，为队友创造反打空间。','images/sett.jpg','player01',2640,226,0,'published','2026-11-14 10:50:00'),(15,'拉克丝中路与辅助：技能命中之外的兵线理解',4,'从推线风险、控制保留与大招距离三个角度理解拉克丝不同位置的选择。','拉克丝用透光奇点推线很快，但技能同时打到小兵和英雄并不总是最优。需要回城或游走时快速推线有价值，敌方打野位置不明时，过度推线反而会让自己难以撤退。\n光之束缚命中前可以先用普攻和减速制造走位压力。没有控制保护时，站位应更靠近有视野的一侧。辅助拉克丝还要避免无意义消耗射手需要补刀的小兵。\n终极闪光能够远程支援，但不必只在残血时释放。资源团前压低关键目标状态、清理即将进塔的兵线，都是明确收益。每次释放后及时评估下波团战的冷却时间。','images/lux.jpg','player04',1910,158,0,'published','2026-11-12 09:20:00'),(16,'团战沟通清单：五个短句减少无效拉扯',7,'用技能冷却、集火目标、站位和撤退条件建立简洁可执行的团队沟通。','复杂团战里最有效的信息往往很短。第一句说明资源目标，例如先打小龙还是只阻止对方；第二句说明关键技能，例如己方闪现还差十秒或敌方保护技能已经使用。\n第三句明确集火目标，尽量使用英雄名而不是模糊的打后排；第四句提示站位，例如等待射手到位或先占上方入口；第五句约定撤退条件，例如打野阵亡后不再追击。\n沟通应发生在接触之前，而不是团战结束后复盘。即使单排无法获得即时回应，稳定给出少量明确信号也能减少队友猜测。把每次失败归因于一个可改进行动，比连续抱怨更有助于下一局。','images/akali.jpg','梁铭巨',1430,137,0,'published','2026-11-10 20:00:00');
/*!40000 ALTER TABLE `lmj_articles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_banners`
--

DROP TABLE IF EXISTS `lmj_banners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_banners` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_title` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_subtitle` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_button_text` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '立即参与',
  `lmj_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_link` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_banners_sort` (`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_banners`
--

LOCK TABLES `lmj_banners` WRITE;
/*!40000 ALTER TABLE `lmj_banners` DISABLE KEYS */;
INSERT INTO `lmj_banners` VALUES (1,'璀璨臻彩召唤','12元即有机会解锁自选臻彩皮肤','立即参与','images/lmj_banner_purple.jpg','detail.html?id=1',1),(2,'K/DA 水晶典藏','至臻系列皮肤限时返场','立即参与','images/banner-2.jpg','shop.html',2),(3,'神话商店轮换','神话精萃兑换稀有皮肤','了解更多','images/lmj_card_mythic.jpg','detail.html?id=2',3),(4,'冬日狂欢庆典','冰雪节限定皮肤抢先看','立即查看','images/lmj_shop_frost.jpg','shop.html',4),(5,'26.24 版本更新','新英雄梅尔正式上线','查看更新','images/lmj_card_patch.jpg','detail.html?id=1',5),(6,'海克斯大乱斗','全新符文系统全面刷新','查看详情','images/lmj_card_lab.jpg','detail.html?id=3',6),(7,'德玛西亚杯决赛','半决赛精彩回顾放送','观看回放','images/lmj_esports_1.jpg','esports.html',7),(8,'通行证 S8 赛季','赛季经验双倍活动开启','立即参与','images/lmj_esports_2.jpg','esports.html',8);
/*!40000 ALTER TABLE `lmj_banners` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_categories`
--

DROP TABLE IF EXISTS `lmj_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_slug` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_sort` int NOT NULL DEFAULT '0',
  `lmj_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lmj_uq_categories_name` (`lmj_name`),
  UNIQUE KEY `lmj_uq_categories_slug` (`lmj_slug`),
  KEY `lmj_idx_categories_sort` (`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_categories`
--

LOCK TABLES `lmj_categories` WRITE;
/*!40000 ALTER TABLE `lmj_categories` DISABLE KEYS */;
INSERT INTO `lmj_categories` VALUES (1,'版本策略','version-strategy',1,'2026-11-01 09:00:00'),(2,'打野路径','jungle-paths',2,'2026-11-01 09:05:00'),(3,'辅助艺术','support-craft',3,'2026-11-01 09:10:00'),(4,'中路对局','mid-lane',4,'2026-11-01 09:15:00'),(5,'下路协同','bot-synergy',5,'2026-11-01 09:20:00'),(6,'上路博弈','top-lane',6,'2026-11-01 09:25:00'),(7,'团队配合','team-play',7,'2026-11-01 09:30:00'),(8,'装备研究','item-lab',8,'2026-11-01 09:35:00');
/*!40000 ALTER TABLE `lmj_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_dynamics`
--

DROP TABLE IF EXISTS `lmj_dynamics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_dynamics` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_game` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_time_text` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_detail` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'game',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_dynamics_type_sort` (`lmj_type`,`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_dynamics`
--

LOCK TABLES `lmj_dynamics` WRITE;
/*!40000 ALTER TABLE `lmj_dynamics` DISABLE KEYS */;
INSERT INTO `lmj_dynamics` VALUES (1,'英雄联盟','4分钟前','没骰子了','HANBOGEBOKI#74716 · 今日海斗1场7次，胜率28.6%','images/champ-1.jpg','game',1),(2,'英雄联盟','12月9日','收割机器·获得3杀','KDA 15-11-10 · 海克斯大乱斗','images/jinx.jpg','game',2),(3,'英雄联盟','12月7日','收割机器·获得3杀','KDA 33-26-22 · 匹配模式','images/ezreal.jpg','game',3),(4,'英雄联盟','12月5日','晋级赛·晋升华贵铂金','KDA 9-4-18 · 排位赛','images/ahri.jpg','game',4),(5,'英雄联盟','12月3日','收割机器·获得MVP','KDA 21-6-15 · 单双排','images/kaisa.jpg','game',5),(6,'社区动态','12月1日','发表：新赛季上分心得分享','原创攻略 · 23赞 · 8评论','images/article-1.jpg','community',6),(7,'社区动态','11月28日','收藏：16.24符文入门指南','收藏 · 来自 峡谷观察员','images/lmj_card_lab.jpg','community',7),(8,'英雄联盟','11月25日','冷酷压场·获得2杀','KDA 12-8-24 · 极地大乱斗','images/thresh.jpg','game',8),(9,'英雄联盟','11月22日','暗影之拳·首胜达成','KDA 7-3-9 · 匹配模式','images/akali.jpg','game',9);
/*!40000 ALTER TABLE `lmj_dynamics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_esports_items`
--

DROP TABLE IF EXISTS `lmj_esports_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_esports_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_author` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_likes` int unsigned NOT NULL DEFAULT '0',
  `lmj_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_date_text` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_esports_type_sort` (`lmj_type`,`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_esports_items`
--

LOCK TABLES `lmj_esports_items` WRITE;
/*!40000 ALTER TABLE `lmj_esports_items` DISABLE KEYS */;
INSERT INTO `lmj_esports_items` VALUES (1,'quiz_banner','联盟小测','谁是你心中的无冕之王？今天的联盟小测是谁是你心中的无冕之王，有这样几位选手虽然未获得过S赛冠军，却始终被玩家铭记。','电竞百科',0,'images/lmj_esports_1.jpg','12-09',1),(2,'quiz','鲜花络绎浪漫，冠军终有遗憾','一、选择题\n1、鲜花络绎浪漫，冠军终有遗憾！谁是你心中的\"无冕之王\"？（ ）\nA. Uzi  B. Peanut  C. Clearlove  D. Chovy  E. Caps  F. Xiaohu  G. Semb  H. Madlife','有输仔在',1,'','12-09',2),(3,'discuss','幻境编织','25年我就说了，hope在哪队我黑哪队，今年我熬到早上看完了整场BO5，只能说遗憾是青春的一部分。','原文：喜语！AI破稳圈。',13,'images/avatar-1.jpg','12-07',3),(4,'discuss','巨石强森','S15的新闻放到S16发，我真是没想到，AL的调整来得比想象中更快，期待他们在德杯的表现。','原文：AL很可惜，止步四强。',135,'images/commenter-1.jpg','12-07',4),(5,'discuss','峡谷观察员','德玛西亚杯决赛LPL赛区还有什么牌面？青训和主队阵容的磨合会是关键，评论区聊聊。','原文：LOL官方赛事速递。',56,'images/commenter-2.jpg','12-06',5),(6,'video','iG教练组或许仍会补强！两支战队接触Jojo遭拒','','赛事速递',231,'images/lmj_esports_1.jpg','12-09',6),(7,'video','iG老板回应TheShy会继续打，并透露Jiaji嘉队原因','','赛事速递',198,'images/lmj_esports_2.jpg','12-08',7),(8,'video','德玛西亚杯半决赛集锦：鏖战五局的巅峰对决','','赛事回放',156,'images/lmj_esports_1.jpg','12-06',8),(9,'video','Rookie 直播教学：阿狸游走时机的完美把控','','选手直播',87,'images/lmj_esports_2.jpg','12-05',9);
/*!40000 ALTER TABLE `lmj_esports_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_favorites`
--

DROP TABLE IF EXISTS `lmj_favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_favorites` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_user_id` int unsigned NOT NULL,
  `lmj_article_id` int unsigned NOT NULL,
  `lmj_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lmj_uq_favorites_user_article` (`lmj_user_id`,`lmj_article_id`),
  KEY `lmj_idx_favorites_article` (`lmj_article_id`),
  CONSTRAINT `lmj_fk_favorites_article` FOREIGN KEY (`lmj_article_id`) REFERENCES `lmj_articles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `lmj_fk_favorites_user` FOREIGN KEY (`lmj_user_id`) REFERENCES `lmj_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_favorites`
--

LOCK TABLES `lmj_favorites` WRITE;
/*!40000 ALTER TABLE `lmj_favorites` DISABLE KEYS */;
INSERT INTO `lmj_favorites` VALUES (1,2,7,'2026-12-08 10:00:00'),(2,2,11,'2026-12-08 10:05:00'),(3,3,8,'2026-12-07 10:00:00'),(4,4,9,'2026-12-06 10:00:00'),(5,5,13,'2026-12-05 10:00:00'),(6,6,10,'2026-12-04 10:00:00'),(7,7,3,'2026-12-03 10:00:00'),(8,8,5,'2026-12-02 10:00:00');
/*!40000 ALTER TABLE `lmj_favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_friends`
--

DROP TABLE IF EXISTS `lmj_friends`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_friends` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_avatar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_level` int NOT NULL DEFAULT '1',
  `lmj_tier` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '未定级',
  `lmj_status_text` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '游戏离线',
  `lmj_status_color` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'offline',
  `lmj_sub_text` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_team_tag` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_friends_sort` (`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_friends`
--

LOCK TABLES `lmj_friends` WRITE;
/*!40000 ALTER TABLE `lmj_friends` DISABLE KEYS */;
INSERT INTO `lmj_friends` VALUES (1,'英雄美梦#72445','images/logo.png',361,'黄铜III','游戏在线','online','获得连胜','',1),(2,'453213#36699','images/user-1.jpg',224,'未定级','游戏离线','offline','2天前沉迷轮换模式','',2),(3,'IU人间理想#30083','images/avatar-1.jpg',6,'坚韧黑铁','游戏离线','offline','2025年结交好友','',3),(4,'冷小莫``#64141','images/commenter-1.jpg',167,'荣耀黄金II','游戏离线','offline','2025年结交好友','',4),(5,'特乌安子#44207','images/user-2.jpg',4,'未定级','游戏离线','offline','17天前玩过新手教程','',5),(6,'喜欢少女#90936','images/avatar-2.jpg',10,'勇敢黄铜','游戏离线','offline','最近组队胜率60.0%','藏歌战队',6),(7,'峡谷之巅追梦人#51888','images/commenter-2.jpg',88,'璀璨钻石IV','游戏在线','online','排位赛中','',7),(8,'小丑竟是我自己#12345','images/user-3.jpg',45,'不屈白银III','游戏离线','offline','1天前玩过大乱斗','',8),(9,'月落乌啼霜满天#67890','images/avatar-3.jpg',23,'英勇黄铜I','游戏离线','offline','最近组队胜率55.0%','',9);
/*!40000 ALTER TABLE `lmj_friends` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_gallery`
--

DROP TABLE IF EXISTS `lmj_gallery`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_gallery` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_description` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_img_url` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_category` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_create_time` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lmj_idx_gallery_create_time` (`lmj_create_time`),
  KEY `lmj_idx_gallery_category` (`lmj_category`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_gallery`
--

LOCK TABLES `lmj_gallery` WRITE;
/*!40000 ALTER TABLE `lmj_gallery` DISABLE KEYS */;
INSERT INTO `lmj_gallery` VALUES (1,'阿狸：灵动与妖异之间','原画以流动尾巴和蓝紫色能量建立轮廓，人物朝向与技能光效形成清晰的视觉焦点。','images/ahri.jpg','法师原画','2026-12-07 12:00:00'),(2,'阿卡丽：烟雾中的刺客节奏','暗色烟雾切开人物与背景，武器和姿态强调瞬间启动的爆发力，适合观察冷暖对比。','images/akali.jpg','刺客原画','2026-12-05 12:00:00'),(3,'亚索：剑锋与风向','衣摆、发丝和尘土共同说明风的方向，长剑构成斜向引导线，让静止画面保留速度感。','images/yasuo.jpg','战士原画','2026-12-03 12:00:00'),(4,'金克丝：失控的街头色彩','高饱和蓝粉对比与夸张武器塑造角色个性，碎片和弹道让画面呈现不规则的节奏。','images/jinx.jpg','射手原画','2026-12-01 12:00:00'),(5,'拉克丝：光的层次与秩序','明亮服饰、金色边缘和放射状光源形成统一秩序，明暗分区使人物面部保持突出。','images/lux.jpg','法师原画','2026-11-28 12:00:00'),(6,'伊泽瑞尔：冒险者的轻快节奏','护目镜、手套和轻装配件交代探险身份，开放姿态与明快配色体现自信和机动性。','images/ezreal.jpg','射手原画','2026-11-25 12:00:00'),(7,'李青：力量集中于一次出拳','紧绷的肌肉线条与收束构图突出近身力量，暖色能量沿动作方向扩散而不喧宾夺主。','images/leesin.jpg','武者原画','2026-11-22 12:00:00'),(8,'锤石：幽冥提灯的叙事','灯笼以冷光吸引视线，锁链和深色服饰延伸人物轮廓，整体氛围强调压迫与危险。','images/thresh.jpg','辅助原画','2026-11-19 12:00:00');
/*!40000 ALTER TABLE `lmj_gallery` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_matches`
--

DROP TABLE IF EXISTS `lmj_matches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_matches` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_event` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_team_a` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_logo_a` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_score_a` int NOT NULL DEFAULT '0',
  `lmj_team_b` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_logo_b` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_score_b` int NOT NULL DEFAULT '0',
  `lmj_status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '未开始',
  `lmj_time_text` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_matches_sort` (`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_matches`
--

LOCK TABLES `lmj_matches` WRITE;
/*!40000 ALTER TABLE `lmj_matches` DISABLE KEYS */;
INSERT INTO `lmj_matches` VALUES (1,'26解说主持杯','OIG','images/yasuo.jpg',0,'WEG','images/leesin.jpg',2,'已结束','昨天 17:00',1),(2,'26解说主持杯','PIG','images/kaisa.jpg',1,'GBS','images/thresh.jpg',2,'已结束','昨天 19:00',2),(3,'26解说主持杯','DAG','images/lux.jpg',0,'MAX','images/sett.jpg',0,'未开始','今天 17:00',3),(4,'26解说主持杯','GBS','images/jinx.jpg',0,'WEG','images/ahri.jpg',0,'未开始','今天 19:00',4),(5,'德玛西亚杯','RGE','images/ezreal.jpg',2,'FPX','images/akali.jpg',1,'已结束','12-09 17:00',5),(6,'德玛西亚杯','LNG','images/yasuo.jpg',2,'WBG','images/thresh.jpg',0,'已结束','12-09 19:00',6),(7,'德玛西亚杯','TES','images/kaisa.jpg',0,'BLG','images/leesin.jpg',0,'未开始','明天 17:00',7),(8,'德玛西亚杯','JDG','images/sett.jpg',0,'IG','images/ahri.jpg',0,'未开始','明天 19:00',8);
/*!40000 ALTER TABLE `lmj_matches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_mate_requests`
--

DROP TABLE IF EXISTS `lmj_mate_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_mate_requests` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_username` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_option` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_agreed` tinyint(1) NOT NULL DEFAULT '0',
  `lmj_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `lmj_idx_mate_created` (`lmj_created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_mate_requests`
--

LOCK TABLES `lmj_mate_requests` WRITE;
/*!40000 ALTER TABLE `lmj_mate_requests` DISABLE KEYS */;
INSERT INTO `lmj_mate_requests` VALUES (1,'player01','大神，带我上分！',1,'2026-12-08 20:10:00'),(2,'player02','实力匹配，共同进退！',1,'2026-12-08 21:05:00'),(3,'player03','声音好听，高颜值！',1,'2026-12-09 10:22:00'),(4,'player04','实力匹配，共同进退！',1,'2026-12-09 11:40:00'),(5,'player05','大神，带我上分！',1,'2026-12-09 14:15:00'),(6,'player06','声音好听，高颜值！',0,'2026-12-09 16:30:00'),(7,'player07','大神，带我上分！',1,'2026-12-10 09:12:00'),(8,'player01','实力匹配，共同进退！',1,'2026-12-10 10:48:00');
/*!40000 ALTER TABLE `lmj_mate_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_messages`
--

DROP TABLE IF EXISTS `lmj_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_messages` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_avatar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_preview` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_time_text` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_badge` int NOT NULL DEFAULT '0',
  `lmj_is_ai` tinyint(1) NOT NULL DEFAULT '0',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_messages_sort` (`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_messages`
--

LOCK TABLES `lmj_messages` WRITE;
/*!40000 ALTER TABLE `lmj_messages` DISABLE KEYS */;
INSERT INTO `lmj_messages` VALUES (1,'系统消息','images/logo.png','恭喜你获得本局MVP！C翻全场，点击前往时刻秀出你的高光瞬间~','26/12/02',87,0,1),(2,'活动助手','images/icon-news.png','你想要的霸天零式 赛恩打折啦~眼光毒辣，OMG买它！','26/11/19',12,0,2),(3,'英雄时刻助手','images/overview.jpg','您的电脑在 zhangrufei 上的英雄时刻存储空间已不足，建议清理缓存避免影响录制。','26/03/31',1,0,3),(4,'掌小盟AI','images/lmj_avatar_me.jpg','检测到 德玛西亚 角色 HANBOGEBOKI#74716，发送\"签到\"开启每日签到提醒。','晚上 21:41',0,1,4),(5,'好友申请','images/avatar-2.jpg','玩家「峡谷之巅追梦人」请求添加你为好友，是否同意？','26/12/08',2,0,5),(6,'赛事提醒','images/lmj_esports_1.jpg','德玛西亚杯 LNG vs WBG 将于今晚 17:00 开赛，前往赛事房间竞猜赢积分。','26/12/10',0,0,6),(7,'商城上新','images/lmj_shop_frost.jpg','冰雪节限定皮肤现已上架，登录即可领取冬日见面礼包。','26/12/09',0,0,7),(8,'官方公告','images/icon-rank.png','16.24 版本更新预告：新英雄梅尔即将登场，符文系统平衡性调整。','26/12/07',0,0,8);
/*!40000 ALTER TABLE `lmj_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_news`
--

DROP TABLE IF EXISTS `lmj_news`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_news` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_title` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_summary` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_source` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_publish_time` datetime NOT NULL,
  `lmj_cover_img` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lmj_idx_news_publish_time` (`lmj_publish_time`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_news`
--

LOCK TABLES `lmj_news` WRITE;
/*!40000 ALTER TABLE `lmj_news` DISABLE KEYS */;
INSERT INTO `lmj_news` VALUES (1,'从空间放大到时域重建：游戏超分辨率技术的取舍','超分辨率不仅关乎画面清晰度，也涉及历史帧信息、运动向量与界面稳定性的协同。','现代游戏超分辨率常见的一条路线是利用多帧信息重建高分辨率画面。相比只对当前帧做空间放大，时域方法能恢复更多细节，但也更依赖准确的运动向量。粒子、透明材质和快速移动的细小物体，最容易暴露历史信息不足的问题。\n实际评估时不应只截取静止画面。镜头急转、角色被遮挡后重新出现，以及准星附近的界面元素，都能检验拖影和闪烁。帧生成进一步提高显示流畅度，却不等同于缩短游戏逻辑响应，因此仍需结合原生帧率和输入延迟判断体验。\n对开发者而言，较稳妥的做法是为不同渲染特性提供明确标记，并允许玩家分别调节锐化、动态分辨率和帧生成。技术价值不在单一跑分，而在稳定画面与可接受响应之间找到平衡。','LMJ 图形技术观察','2026-12-08 08:30:00','images/kaisa.jpg'),(2,'生成式 AI 进入角色系统后，行为约束比话术更重要','让 NPC 能自然对话只是第一步，状态一致性、内容边界和成本控制决定功能能否长期运行。','把大语言模型接入游戏角色时，自由生成文本很容易与任务状态冲突。角色可能谈论并不存在的物品，或在玩家已经完成事件后仍重复旧目标。因此，对话系统需要读取受控的世界状态，并把可讨论内容限制在明确的上下文里。\n常见工程方案是把长期记忆、短期事件和角色设定分层保存。模型负责语言表达，任务推进和物品交易仍由确定性的游戏逻辑执行。遇到服务超时或内容审核不通过时，预设台词可以承担降级，避免核心流程被网络请求阻断。\n成本同样需要可见。缓存重复问题、限制上下文长度、让非关键角色使用本地模板，都能减少无效调用。好的 AI 角色并非每句话都不同，而是在表达自然的同时始终遵守游戏规则。','LMJ AI 应用观察','2026-12-06 09:10:00','images/ahri.jpg'),(3,'回滚网络代码为何重视预测与确认，而不只是降低延迟','通过本地预测、状态回滚和输入确认，格斗游戏可以在网络抖动下保持操作一致性。','传统延迟等待会等远端输入到达后再推进画面，网络稍有波动就可能卡顿。回滚网络代码则先根据历史输入预测远端操作并继续渲染，收到真实输入后若发现预测错误，就恢复到较早状态并重新模拟。\n这套机制要求游戏逻辑具有可保存、可恢复和可重复计算的状态。视觉特效与声音可以做额外处理，避免回滚时重复播放；随机数也必须能按帧复现，否则重新模拟会产生不同结果。\n玩家看到的体验仍受帧延迟、抖动和丢包影响，因此界面展示连接质量很有必要。回滚不是消除物理延迟，而是用计算和状态管理减少等待，让输入反馈尽可能稳定。','LMJ 网络技术观察','2026-12-04 15:40:00','images/yasuo.jpg'),(4,'WebGPU 进入浏览器图形管线后，开发者需要重新理解什么','显式资源绑定、计算着色器与异步编译带来更多控制能力，也带来更细的生命周期管理。','WebGPU 提供了更接近现代图形接口的抽象。开发者可以明确组织渲染管线、绑定组与缓冲区，并使用计算着色器处理粒子、剔除等通用计算任务。这种显式性减少了一部分驱动猜测，但资源状态和数据同步需要更严谨的设计。\n浏览器场景还必须考虑设备丢失、后台标签页和不同硬件能力。启动时检查适配器与功能支持，运行中处理设备异常，比在单一桌面环境里假设资源永远有效更可靠。着色器与管线可以提前准备，降低首次进入复杂场景时的卡顿。\nWebGPU 不会自动让所有页面更快。小规模场景仍应衡量实现复杂度，把性能预算放在真正的瓶颈上，例如过度绘制、资源上传或主线程脚本，而不是只更换接口名称。','LMJ Web 图形观察','2026-12-02 11:00:00','images/lux.jpg'),(5,'着色器编译卡顿的治理，要从内容生产阶段开始','首次遭遇新材质时的停顿，常与管线组合过多、缓存粒度不足和加载策略有关。','当画面第一次出现某种材质、光照组合或后处理效果时，引擎可能需要准备新的着色器管线。若这一步发生在战斗过程中，即使平均帧率很高，也会出现明显停顿。因此，分析卡顿要记录发生时刻和首次出现的内容，而不是只看整局平均数据。\n减少无意义的材质变体是基础工作。美术与程序可以共享特性清单，避免大量只差微小参数的资产生成独立组合。加载界面中的预热和离线缓存能降低首次编译压力，但缓存需要随驱动、引擎与资源版本更新。\n玩家侧清理缓存或更新驱动后，可能重新出现短时编译，这并不必然代表游戏逻辑退化。透明展示加载状态、避免阻塞主线程，比把全部工作塞进一次超长启动更合理。','LMJ 渲染工程观察','2026-11-29 16:20:00','images/jinx.jpg'),(6,'服务器 tick、插值与命中反馈：高帧率之外的网络体验','理解服务器更新频率、客户端插值和延迟补偿，才能正确解读射击游戏中的命中手感。','客户端可以在高帧率下流畅渲染，但服务器仍按自身周期更新权威状态。两个周期之间的移动通常通过插值呈现，使画面连续；代价是玩家看到的目标位置与最新服务器状态存在时间差。\n命中判定可能结合延迟补偿，将部分对象回放到射手开火时对应的历史状态。这样可以改善高延迟下的体验，却也会让被命中的玩家感觉自己已经躲到掩体后。系统需要在双方公平与可理解性之间设上限。\n排查网络问题时，应同时观察往返延迟、抖动、丢包和服务器性能。只提高本地帧率无法修复所有命中差异，清晰的网络指标和一致反馈比模糊的高 tick 宣传更有帮助。','LMJ 网络同步观察','2026-11-26 10:30:00','images/ezreal.jpg'),(7,'实时光线追踪中的降噪：为什么少样本仍能形成稳定画面','空间滤波、时域累积与几何信息共同抑制噪点，但快速运动区域仍需警惕细节丢失。','受性能预算限制，实时光线追踪通常无法为每个像素投射大量样本。少量样本会带来噪点，降噪器便利用相邻像素、历史帧以及深度和法线等几何信息推测更稳定的结果。\n空间滤波擅长利用当前帧的局部相似性，时域累积则能把多帧样本结合起来。镜头移动和遮挡变化会让历史样本失效，所以系统必须判断哪些信息可以复用。反射中的高速物体和细碎阴影尤其考验这一过程。\n评价降噪效果时，应同时观察静止清晰度与运动稳定性。过度锐化可能放大闪烁，过强滤波又可能抹掉纹理。对实时渲染来说，样本分配与降噪质量是同一个性能问题。','LMJ 实时光追观察','2026-11-22 14:00:00','images/thresh.jpg'),(8,'端侧小模型与云端大模型协同，适合怎样的游戏工具','把即时、隐私敏感的任务留在本地，把复杂生成放到云端，可以兼顾响应速度与能力边界。','游戏攻略助手、语音转写和简单意图分类不一定每次都需要云端大模型。端侧小模型可以在本地完成关键词识别、内容召回和基础分类，降低网络等待，也减少不必要的数据上传。\n当问题需要长文本归纳或复杂表达时，再把经过筛选的上下文发送到云端。检索层应先确认文章、版本和权限，避免把无关资料全部放入提示词。无论模型给出何种建议，涉及账号和支付的操作仍须由确定性流程确认。\n混合架构的关键是清楚标注能力来源，并为离线场景准备可用回答。用户需要知道回答来自本地资料还是远程模型，开发团队则需要记录延迟、失败率和回退效果，而非只展示一次理想演示。','LMJ 端云协同观察','2026-11-18 09:50:00','images/leesin.jpg');
/*!40000 ALTER TABLE `lmj_news` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_profile_data`
--

DROP TABLE IF EXISTS `lmj_profile_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_profile_data` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_key` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_data` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `lmj_uq_profile_data_key` (`lmj_key`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_profile_data`
--

LOCK TABLES `lmj_profile_data` WRITE;
/*!40000 ALTER TABLE `lmj_profile_data` DISABLE KEYS */;
INSERT INTO `lmj_profile_data` VALUES (1,'assets','{\"rp\":330,\"essence\":118428,\"heroesOwned\":173,\"heroesTotal\":173,\"skinsOwned\":131,\"skinsAll\":1973,\"chromasOwned\":25,\"chromasAll\":7179,\"prismaOwned\":6,\"prismaAll\":519,\"ultimateOwned\":0,\"saintOwned\":0,\"mythicOwned\":3,\"limitOwned\":17,\"heroIcons\":[\"images/yasuo.jpg\",\"images/ahri.jpg\",\"images/jinx.jpg\",\"images/ezreal.jpg\",\"images/leesin.jpg\",\"images/thresh.jpg\",\"images/sett.jpg\",\"images/lux.jpg\"]}',1),(2,'ability_top','{\"radar\":{\"kill\":85,\"survive\":62,\"assist\":48,\"physical\":88,\"magic\":30,\"defense\":72,\"gold\":78},\"server\":{\"kill\":60,\"survive\":58,\"assist\":50,\"physical\":62,\"magic\":52,\"defense\":58,\"gold\":60},\"heroes\":[{\"name\":\"纳尔\",\"win\":60,\"games\":10,\"image\":\"images/yasuo.jpg\"},{\"name\":\"剑魔\",\"win\":67,\"games\":9,\"image\":\"images/sett.jpg\"},{\"name\":\"瑟提\",\"win\":78,\"games\":9,\"image\":\"images/thresh.jpg\"},{\"name\":\"锐雯\",\"win\":13,\"games\":8,\"image\":\"images/akali.jpg\"},{\"name\":\"凯南\",\"win\":29,\"games\":7,\"image\":\"images/lux.jpg\"}]}',2),(3,'ability_jungle','{\"radar\":{\"kill\":78,\"survive\":70,\"assist\":56,\"physical\":80,\"magic\":42,\"defense\":58,\"gold\":72},\"server\":{\"kill\":58,\"survive\":60,\"assist\":52,\"physical\":60,\"magic\":50,\"defense\":56,\"gold\":58},\"heroes\":[{\"name\":\"李青\",\"win\":64,\"games\":12,\"image\":\"images/leesin.jpg\"},{\"name\":\"螳螂\",\"win\":58,\"games\":9,\"image\":\"images/champ-1.jpg\"},{\"name\":\"男枪\",\"win\":61,\"games\":8,\"image\":\"images/ezreal.jpg\"},{\"name\":\"蜘蛛\",\"win\":45,\"games\":6,\"image\":\"images/kaisa.jpg\"},{\"name\":\"人马\",\"win\":70,\"games\":5,\"image\":\"images/sett.jpg\"}]}',3),(4,'ability_mid','{\"radar\":{\"kill\":82,\"survive\":55,\"assist\":60,\"physical\":45,\"magic\":90,\"defense\":48,\"gold\":80},\"server\":{\"kill\":62,\"survive\":58,\"assist\":50,\"physical\":52,\"magic\":64,\"defense\":55,\"gold\":60},\"heroes\":[{\"name\":\"阿狸\",\"win\":72,\"games\":14,\"image\":\"images/ahri.jpg\"},{\"name\":\"拉克丝\",\"win\":66,\"games\":11,\"image\":\"images/lux.jpg\"},{\"name\":\"发条\",\"win\":58,\"games\":9,\"image\":\"images/champ-2.jpg\"},{\"name\":\"亚索\",\"win\":48,\"games\":8,\"image\":\"images/yasuo.jpg\"},{\"name\":\"卡特\",\"win\":75,\"games\":6,\"image\":\"images/akali.jpg\"}]}',4),(5,'ability_adc','{\"radar\":{\"kill\":88,\"survive\":48,\"assist\":52,\"physical\":92,\"magic\":22,\"defense\":40,\"gold\":85},\"server\":{\"kill\":64,\"survive\":56,\"assist\":48,\"physical\":66,\"magic\":40,\"defense\":52,\"gold\":62},\"heroes\":[{\"name\":\"金克丝\",\"win\":63,\"games\":13,\"image\":\"images/jinx.jpg\"},{\"name\":\"卡莎\",\"win\":59,\"games\":10,\"image\":\"images/kaisa.jpg\"},{\"name\":\"EZ\",\"win\":68,\"games\":9,\"image\":\"images/ezreal.jpg\"},{\"name\":\"女警\",\"win\":52,\"games\":7,\"image\":\"images/champ-3.jpg\"},{\"name\":\"霞\",\"win\":71,\"games\":6,\"image\":\"images/champ-1.jpg\"}]}',5),(6,'ability_support','{\"radar\":{\"kill\":40,\"survive\":66,\"assist\":92,\"physical\":30,\"magic\":58,\"defense\":85,\"gold\":45},\"server\":{\"kill\":45,\"survive\":58,\"assist\":62,\"physical\":42,\"magic\":55,\"defense\":60,\"gold\":50},\"heroes\":[{\"name\":\"锤石\",\"win\":70,\"games\":12,\"image\":\"images/thresh.jpg\"},{\"name\":\"拉克丝\",\"win\":61,\"games\":9,\"image\":\"images/lux.jpg\"},{\"name\":\"娜美\",\"win\":55,\"games\":8,\"image\":\"images/champ-2.jpg\"},{\"name\":\"洛\",\"win\":66,\"games\":7,\"image\":\"images/champ-3.jpg\"},{\"name\":\"璐璐\",\"win\":64,\"games\":6,\"image\":\"images/lux.jpg\"}]}',6),(7,'moments','{\"items\":[]}',7),(8,'stats_recent','{\"summary\":\"最近30天对局 47 场，胜 28 场，胜率 59.6%\",\"kda\":\"6.2\",\"matches\":[{\"mode\":\"海克斯大乱斗\",\"result\":\"负\",\"kda\":\"7/9/8\",\"time\":\"12-10 21:35\"},{\"mode\":\"海克斯大乱斗\",\"result\":\"胜\",\"kda\":\"15/4/11\",\"time\":\"12-10 20:50\"},{\"mode\":\"排位赛\",\"result\":\"胜\",\"kda\":\"9/2/18\",\"time\":\"12-09 19:02\"},{\"mode\":\"匹配模式\",\"result\":\"胜\",\"kda\":\"10/6/14\",\"time\":\"12-08 22:10\"},{\"mode\":\"排位赛\",\"result\":\"负\",\"kda\":\"4/8/9\",\"time\":\"12-07 18:44\"},{\"mode\":\"极地大乱斗\",\"result\":\"胜\",\"kda\":\"12/7/16\",\"time\":\"12-06 20:18\"},{\"mode\":\"排位赛\",\"result\":\"胜\",\"kda\":\"8/3/21\",\"time\":\"12-05 21:30\"},{\"mode\":\"云顶之弈\",\"result\":\"第2名\",\"kda\":\"-\",\"time\":\"12-04 22:05\"}]}',8);
/*!40000 ALTER TABLE `lmj_profile_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_runes`
--

DROP TABLE IF EXISTS `lmj_runes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_runes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_tier` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '综合',
  `lmj_rank_no` int NOT NULL,
  `lmj_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_score` decimal(3,1) NOT NULL DEFAULT '0.0',
  `lmj_win_rate` decimal(5,2) NOT NULL DEFAULT '0.00',
  `lmj_icon` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_heroes` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_update_text` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '12-09',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_runes_tier_rank` (`lmj_tier`,`lmj_rank_no`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_runes`
--

LOCK TABLES `lmj_runes` WRITE;
/*!40000 ALTER TABLE `lmj_runes` DISABLE KEYS */;
INSERT INTO `lmj_runes` VALUES (1,'综合',1,'命运之武器',7.2,64.26,'images/champ-1.jpg','[\"images/champ-1.jpg\",\"images/champ-2.jpg\",\"images/champ-3.jpg\",\"images/yasuo.jpg\"]','12-09'),(2,'综合',2,'小蜜蜂!!!',5.6,63.33,'images/champ-2.jpg','[\"images/jinx.jpg\",\"images/champ-1.jpg\",\"images/ezreal.jpg\",\"images/champ-3.jpg\"]','12-09'),(3,'综合',3,'质变：棱彩阶',8.4,62.32,'images/champ-3.jpg','[\"images/champ-3.jpg\",\"images/ahri.jpg\",\"images/champ-1.jpg\",\"images/lux.jpg\"]','12-09'),(4,'综合',4,'鼓声暴起 低区',5.8,62.17,'images/champ-1.jpg','[\"images/sett.jpg\",\"images/leesin.jpg\",\"images/champ-2.jpg\",\"images/champ-1.jpg\"]','12-09'),(5,'综合',5,'亮出你的剑',7.9,60.75,'images/champ-2.jpg','[\"images/yasuo.jpg\",\"images/champ-3.jpg\",\"images/akali.jpg\",\"images/champ-2.jpg\"]','12-09'),(6,'综合',6,'无限循环往复',8.0,60.16,'images/champ-3.jpg','[\"images/ezreal.jpg\",\"images/kaisa.jpg\",\"images/champ-1.jpg\",\"images/champ-2.jpg\"]','12-09'),(7,'白银',7,'永恒之森',7.5,59.88,'images/champ-1.jpg','[\"images/thresh.jpg\",\"images/champ-2.jpg\",\"images/lux.jpg\",\"images/champ-3.jpg\"]','12-08'),(8,'白银',8,'暗夜收割者',6.9,59.32,'images/champ-2.jpg','[\"images/akali.jpg\",\"images/champ-3.jpg\",\"images/kaisa.jpg\",\"images/champ-1.jpg\"]','12-08'),(9,'黄金',9,'星界洞悉',7.1,58.74,'images/champ-3.jpg','[\"images/lux.jpg\",\"images/champ-1.jpg\",\"images/thresh.jpg\",\"images/champ-2.jpg\"]','12-08'),(10,'黄金',10,'雷霆领主的号令',8.2,58.20,'images/champ-1.jpg','[\"images/leesin.jpg\",\"images/champ-2.jpg\",\"images/ahri.jpg\",\"images/champ-3.jpg\"]','12-08'),(11,'棱彩',11,'掠食者',5.9,57.66,'images/champ-2.jpg','[\"images/sett.jpg\",\"images/champ-3.jpg\",\"images/ezreal.jpg\",\"images/champ-1.jpg\"]','12-07'),(12,'棱彩',12,'强攻',7.7,57.10,'images/champ-3.jpg','[\"images/jinx.jpg\",\"images/champ-1.jpg\",\"images/kaisa.jpg\",\"images/champ-2.jpg\"]','12-07');
/*!40000 ALTER TABLE `lmj_runes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_shop_items`
--

DROP TABLE IF EXISTS `lmj_shop_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_shop_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_category` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_champion` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_price` int NOT NULL DEFAULT '0',
  `lmj_price_unit` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Q币',
  `lmj_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_tag` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `lmj_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lmj_idx_shop_category_sort` (`lmj_category`,`lmj_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_shop_items`
--

LOCK TABLES `lmj_shop_items` WRITE;
/*!40000 ALTER TABLE `lmj_shop_items` DISABLE KEYS */;
INSERT INTO `lmj_shop_items` VALUES (1,'冰雪节','凛冬之怒 瑟庄妮','瑟庄妮',99,'Q币','images/lmj_shop_frost.jpg','新上市',1),(2,'冰雪节','冰之女巫 丽桑卓','丽桑卓',79,'Q币','images/lmj_shop_frost.jpg','',2),(3,'冰雪节','极地雪山收藏礼盒','礼盒',129,'Q币','images/lmj_card_lab.jpg','限时',3),(4,'咖啡甜心','咖啡甜心 金克丝','金克丝',89,'Q币','images/lmj_card_mythic.jpg','',4),(5,'咖啡甜心','咖啡甜心 萨勒芬妮','萨勒芬妮',79,'Q币','images/banner-2.jpg','新上市',5),(6,'KDA','K/DA 阿狸 至臻','阿狸',129,'Q币','images/banner-2.jpg','至臻',6),(7,'KDA','K/DA ALL OUT 伊芙琳','伊芙琳',99,'Q币','images/ahri.jpg','',7),(8,'真实伤害','真实伤害 赛娜','赛娜',99,'Q币','images/ahri.jpg','',8),(9,'真实伤害','真实伤害 奇亚娜','奇亚娜',79,'Q币','images/akali.jpg','',9),(10,'心之钢','心之钢 厄斐琉斯','厄斐琉斯',99,'Q币','images/jinx.jpg','',10),(11,'心之钢','心之钢 奎桑提','奎桑提',79,'Q币','images/sett.jpg','',11),(12,'冰雪节','雪地祝福宝箱','宝箱',49,'Q币','images/lmj_card_mythic.jpg','限时',12);
/*!40000 ALTER TABLE `lmj_shop_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lmj_users`
--

DROP TABLE IF EXISTS `lmj_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lmj_users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lmj_username` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_password` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_salt` char(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lmj_avatar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'images/ahri.jpg',
  `lmj_role` enum('admin','user') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `lmj_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lmj_uq_users_username` (`lmj_username`),
  UNIQUE KEY `lmj_uq_users_email` (`lmj_email`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lmj_users`
--

LOCK TABLES `lmj_users` WRITE;
/*!40000 ALTER TABLE `lmj_users` DISABLE KEYS */;
INSERT INTO `lmj_users` VALUES (1,'admin','77e8af2d6803d905acf5ba1f10c6050e808720712f8790cc94da620b061ef169','645cb5d81ca80758cfa9b3417bbbcc4b','admin@lmj.local','images/ahri.jpg','admin','2026-11-01 10:00:00'),(2,'player01','13b61b38778169a6c40a0d81764f2832bd2d7643cfb38ac2f70e59e4caa97957','3d7b6ec50fd318f701c5acdf3571eedc','player01@lmj.local','images/akali.jpg','user','2026-11-02 10:00:00'),(3,'player02','e0587155e10238d4d169e23de5b4159e9fc1c51507a479d97a0e10d75fa8d549','7a84144e493adb646da37d4feb0a011c','player02@lmj.local','images/yasuo.jpg','user','2026-11-03 10:00:00'),(4,'player03','2fab565c52d0f4cb1d26b829e7fbb98737cef2f89ad6c52704841fa57ba4a525','0a7986ea03c59dbf14fcb61fa23ea701','player03@lmj.local','images/jinx.jpg','user','2026-11-04 10:00:00'),(5,'player04','00c28e0cbf5e3a54709fe995edb58c4df6ec4b55a3d134c31203723834c2962b','b3eb174efa7c1d3efc56c65fa58cccd7','player04@lmj.local','images/lux.jpg','user','2026-11-05 10:00:00'),(6,'player05','4811a891ab853b51556f56ef4f56f90dbb14e47c3589c800977075d446bc08b4','860ad905fc694aea608c1dfd37a36095','player05@lmj.local','images/ezreal.jpg','user','2026-11-06 10:00:00'),(7,'player06','ee73abe8028ff504d96c338c8c2b3f8fdc04ae77ad7f3fc2810c28e1a6734073','4c43ae9afd5c73b9c58091cffbda7756','player06@lmj.local','images/leesin.jpg','user','2026-11-07 10:00:00'),(8,'player07','88365d2d29ce9a157ffaf4cbd5e17cf6f27345f0c346e971facaca1071f07791','f095dc426fe815a9fb9d021e6bd64b32','player07@lmj.local','images/thresh.jpg','user','2026-11-08 10:00:00');
/*!40000 ALTER TABLE `lmj_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'lmj_lol_app'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-11 11:24:18
