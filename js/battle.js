      // ===================== 大副本（章节）体系 =====================
      // 挑战模式采用「大副本（章节）→ 关卡」两级结构。
      // 每个大副本对应一个题材主题（三国 / 西游 / ……），内含若干关卡，逐关解锁。
      // 剧情对话：每关可在 intro（开场）、boss（Boss 登场）、enrage（狂暴）、clear（胜利）、defeat（失败）挂台词。
      const CHAPTERS = [
        {
          id: "sanguo", name: "三国演义", tag: "NO. 01 · 乱世英雄",
          desc: "温酒斩华雄，长坂坡单骑，虎牢关三英。乱世之中，谁是英雄？",
          theme: "coral",
          scenarios: [
            {
              id: "wusheng", name: "武圣之威", flag: "1-1 · 汜水关",
              desc: "关羽单骑出战，先破五十敌军，再战华雄。刀起刀落，温酒未凉。",
              hero: "关羽", boss: "华雄",
              meta: ["小怪 ×50", "BOSS 华雄", "英雄 4000 HP"],
              unlockBy: null,   // 无前置，默认解锁
              heroHp: 4000, bossHp: 10000, bossName: "华雄",
              heroAttack: 12, heroCritRate: 0.10, heroCritDamage: 50,
              mobMinHp: 10, mobMaxHp: 18,
              bossDamage: 20, bossCooldown: 1.2, bossSpeed: 70,
              enrageType: "fury",
              clearTitle: "武圣显威！", clearDetail: "击败华雄，温酒未凉。",
              defeatTitle: "败走麦城…",
              dialogue: {
                intro: { who: "关羽", line: "某家关羽，愿往汜水关，斩华雄首级！" },
                boss: { who: "华雄", line: "无名小卒，也敢拦我？纳命来！" },
                enrage: { who: "华雄", line: "找死！看我刀快还是你命硬！" },
                clear: { who: "关羽", line: "酒尚温，华雄已伏诛。" },
                defeat: { who: "华雄", line: "不过如此！" }
              }
            },
            {
              id: "changban", name: "单骑救主", flag: "1-2 · 长坂坡",
              desc: "赵云单枪匹马，于曹军百万军中七进七出，救幼主阿斗。",
              hero: "赵云", boss: "张郃",
              meta: ["小怪 ×50", "BOSS 张郃", "英雄 4000 HP"],
              unlockBy: "wusheng",
              heroHp: 4000, bossHp: 14000, bossName: "张郃",
              heroAttack: 16, heroCritRate: 0.14, heroCritDamage: 70,
              mobMinHp: 18, mobMaxHp: 28,
              bossDamage: 26, bossCooldown: 1.0, bossSpeed: 88,
              enrageType: "cavalry",
              clearTitle: "七进七出！", clearDetail: "救得幼主，单骑突围。",
              defeatTitle: "陷于重围…",
              dialogue: {
                intro: { who: "赵云", line: "少主勿惊，云拼死也要护你周全！" },
                boss: { who: "张郃", line: "常山赵子龙？今日便要你命丧长坂坡！" },
                enrage: { who: "张郃", line: "曹军铁骑，随我冲锋！" },
                clear: { who: "赵云", line: "百万军中取少主，如探囊取物！" },
                defeat: { who: "张郃", line: "子龙，你走不掉的。" }
              }
            },
            {
              id: "hulaoguan", name: "三英战吕布", flag: "1-3 · 虎牢关",
              desc: "刘备、关羽、张飞三英齐出，于虎牢关前共战天下无双的吕布。",
              hero: "刘备", boss: "吕布",
              meta: ["小怪 ×50", "BOSS 吕布", "英雄 4500 HP"],
              unlockBy: "changban",
              heroHp: 4500, bossHp: 24000, bossName: "吕布",
              heroAttack: 22, heroCritRate: 0.18, heroCritDamage: 90,
              mobMinHp: 24, mobMaxHp: 36,
              bossDamage: 40, bossCooldown: 0.85, bossSpeed: 100,
              enrageType: "lvbu",
              clearTitle: "三英扬威！", clearDetail: "吕布败走虎牢关！",
              defeatTitle: "不敌飞将…",
              dialogue: {
                intro: { who: "刘备", line: "大哥、二弟、三弟，今日共诛国贼吕布！" },
                boss: { who: "吕布", line: "三姓家奴？哼，你们三英一起上，也不是我的对手！" },
                enrage: { who: "吕布", line: "人中吕布，马中赤兔！无双开启！" },
                clear: { who: "刘备", line: "人中吕布，终究不敌人心齐！" },
                defeat: { who: "吕布", line: "飞将之名，岂是你们能撼动的！" }
              }
            },
            {
              id: "chibi", name: "赤壁鏖战", flag: "1-4 · 赤壁",
              desc: "周瑜火攻曹军，连环战船焚于江上。东风起，火光冲天！",
              hero: "周瑜", boss: "曹操",
              meta: ["小怪 ×50", "BOSS 曹操", "英雄 5000 HP"],
              unlockBy: "hulaoguan",
              heroHp: 5000, bossHp: 28000, bossName: "曹操",
              heroAttack: 26, heroCritRate: 0.20, heroCritDamage: 100,
              mobMinHp: 28, mobMaxHp: 40,
              bossDamage: 44, bossCooldown: 0.8, bossSpeed: 96,
              enrageType: "caochuan",
              clearTitle: "赤壁大捷！", clearDetail: "东风助火，曹军八十三万灰飞烟灭！",
              defeatTitle: "功亏一篑…",
              dialogue: {
                intro: { who: "周瑜", line: "万事俱备，只欠东风！" },
                boss: { who: "曹操", line: "周公瑾，区区火攻，焉能破我百万雄师！" },
                enrage: { who: "曹操", line: "铁索连环，火箭齐发！" },
                clear: { who: "周瑜", line: "东风起，火光冲天，曹军已灭！" },
                defeat: { who: "曹操", line: "挟天子以令诸侯，尔等安敢造次！" }
              }
            }
          ]
        },
        {
          id: "xiyou", name: "西游降魔", tag: "NO. 02 · 西天取经",
          desc: "大闹天宫，三打白骨，火焰山，狮驼岭。一路降妖，一路向西。",
          theme: "purple",
          scenarios: [
            {
              id: "danao", name: "大闹天宫", flag: "2-1 · 天庭",
              desc: "齐天大圣孙悟空，一路打上凌霄宝殿，先战哪吒三太子。",
              hero: "孙悟空", boss: "哪吒",
              meta: ["小怪 ×50", "BOSS 哪吒", "英雄 5500 HP"],
              unlockBy: null,
              heroHp: 5500, bossHp: 26000, bossName: "哪吒",
              heroAttack: 28, heroCritRate: 0.20, heroCritDamage: 105,
              mobMinHp: 30, mobMaxHp: 42,
              bossDamage: 42, bossCooldown: 0.8, bossSpeed: 100,
              enrageType: "nezha",
              clearTitle: "大闹天宫！", clearDetail: "哪吒败退，凌霄殿前无人能挡！",
              defeatTitle: "难敌天兵…",
              dialogue: {
                intro: { who: "孙悟空", line: "俺老孙来也！玉帝老儿，交出宝座！" },
                boss: { who: "哪吒", line: "泼猴休狂！看我风火轮、乾坤圈！" },
                enrage: { who: "哪吒", line: "三头六臂！今日叫你灰飞烟灭！" },
                clear: { who: "孙悟空", line: "天兵天将，不过如此！" },
                defeat: { who: "哪吒", line: "妖猴，伏诛吧！" }
              }
            },
            {
              id: "baigujing", name: "三打白骨精", flag: "2-2 · 白虎岭",
              desc: "白骨精三变人形，迷惑唐僧。悟空火眼金睛，三打白骨！",
              hero: "孙悟空", boss: "白骨精",
              meta: ["小怪 ×50", "BOSS 白骨精", "英雄 5500 HP"],
              unlockBy: "danao",
              heroHp: 5500, bossHp: 25000, bossName: "白骨精",
              heroAttack: 28, heroCritRate: 0.20, heroCritDamage: 100,
              mobMinHp: 26, mobMaxHp: 38,
              bossDamage: 40, bossCooldown: 0.85, bossSpeed: 92,
              enrageType: "baigujing",
              clearTitle: "三打白骨！", clearDetail: "白骨精原形毕露，灰飞烟灭。",
              defeatTitle: "被妖所惑…",
              dialogue: {
                intro: { who: "唐僧", line: "悟空，这荒山野岭，为师的肚子有些饿了……" },
                intro2: { who: "孙悟空", line: "师父莫急！俺老孙火眼金睛，早瞧出这山里有妖气！" },
                boss: { who: "白骨精", line: "长老~小女子有难，还望搭救~" },
                enrage: { who: "白骨精", line: "哼！三变真身，我看你识不破！" },
                clear: { who: "孙悟空", line: "妖怪！看你还有何伎俩，吃俺老孙一棒！" },
                defeat: { who: "白骨精", line: "齐天大圣？也不过如此！" }
              }
            },
            {
              id: "huoyanshan", name: "火焰山", flag: "2-3 · 火焰山",
              desc: "烈焰炙烤，须借芭蕉扇方可过山。牛魔王把守，岂肯相让？",
              hero: "孙悟空", boss: "牛魔王",
              meta: ["小怪 ×50", "BOSS 牛魔王", "英雄 6000 HP"],
              unlockBy: "baigujing",
              heroHp: 6000, bossHp: 34000, bossName: "牛魔王",
              heroAttack: 30, heroCritRate: 0.22, heroCritDamage: 110,
              mobMinHp: 30, mobMaxHp: 44,
              bossDamage: 46, bossCooldown: 0.78, bossSpeed: 98,
              enrageType: "niuwang",
              clearTitle: "熄灭烈焰！", clearDetail: "芭蕉扇在手，火焰山一举扇灭！",
              defeatTitle: "葬身火海…",
              dialogue: {
                intro: { who: "孙悟空", line: "牛魔王！借你媳妇的芭蕉扇一用！" },
                boss: { who: "牛魔王", line: "泼猴，害我妻子，今日定不饶你！" },
                enrage: { who: "牛魔王", line: "三昧真火，烧你个灰飞烟灭！" },
                clear: { who: "孙悟空", line: "火灭啦！老牛，认输吧！" },
                defeat: { who: "牛魔王", line: "俺老牛的角，可不是好惹的！" }
              }
            },
            {
              id: "shituoling", name: "狮驼岭", flag: "2-4 · 狮驼岭",
              desc: "金翅大鹏雕镇守狮驼岭，扶摇直上九万里，最难缠的对手。",
              hero: "孙悟空", boss: "大鹏金翅雕",
              meta: ["小怪 ×50", "BOSS 大鹏", "英雄 6500 HP"],
              unlockBy: "huoyanshan",
              heroHp: 6500, bossHp: 40000, bossName: "大鹏金翅雕",
              heroAttack: 34, heroCritRate: 0.24, heroCritDamage: 120,
              mobMinHp: 34, mobMaxHp: 48,
              bossDamage: 52, bossCooldown: 0.72, bossSpeed: 110,
              enrageType: "dapeng",
              clearTitle: "降服大鹏！", clearDetail: "金翅大鹏亦被降伏，西行之路再通！",
              defeatTitle: "不敌大鹏…",
              dialogue: {
                intro: { who: "孙悟空", line: "好大的鸟儿！看俺老孙的金箍棒！" },
                boss: { who: "大鹏金翅雕", line: "区区猴子，也敢闯我狮驼岭！" },
                enrage: { who: "大鹏金翅雕", line: "金翅扇风，扶摇直上九万里！" },
                clear: { who: "孙悟空", line: "大鹏折翼，取经路上再添一功！" },
                defeat: { who: "大鹏金翅雕", line: "如来佛祖都怕我三分，何况是你！" }
              }
            }
          ]
        },
        {
          id: "shuihu", name: "水浒传", tag: "NO. 03 · 逼上梁山",
          desc: "景阳冈打虎，山神庙雪夜复仇，三打祝家庄，燕青智扑擎天柱。好汉一怒，逼上梁山！",
          theme: "jade",
          scenarios: [
            {
              id: "jingyanggang", name: "武松打虎", flag: "3-1 · 景阳冈",
              desc: "武松连饮十八碗，醉上景阳冈。先斗剪径山贼，再遇吊睛白额大虫。",
              hero: "武松", boss: "吊睛白额大虫",
              meta: ["小怪 ×50", "BOSS 吊睛白额大虫", "英雄 6800 HP"],
              unlockBy: null,
              heroHp: 6800, bossHp: 32000, bossName: "吊睛白额大虫",
              heroAttack: 36, heroCritRate: 0.24, heroCritDamage: 118,
              mobMinHp: 36, mobMaxHp: 50,
              bossDamage: 50, bossCooldown: 0.78, bossSpeed: 100,
              enrageType: "menghu",
              clearTitle: "景阳冈打虎！", clearDetail: "徒手伏虎，威震景阳冈。",
              defeatTitle: "命丧虎口…",
              dialogue: {
                intro: { who: "武松", line: "店家休要啰唣！我武松生来力能伏虎，十八碗酒下肚，正好上景阳冈！" },
                boss: { who: "旁白", line: "那山冈上一阵狂风过处，乱树背后扑地一声，跳出一只吊睛白额大虫来！" },
                enrage: { who: "旁白", line: "那大虫发起性来，翻身一扑、再一掀、又一剪，三般提不着时，气性先自没了一半！" },
                clear: { who: "武松", line: "景阳冈上打死这大虫，也为地方除了一害，痛快！" },
                defeat: { who: "旁白", line: "虎啸未绝，好汉力竭，倒在了乱石冈上……" }
              }
            },
            {
              id: "shanshenmiao", name: "风雪山神庙", flag: "3-2 · 山神庙",
              desc: "雪夜草料场无故起火，林冲识破陆谦毒计，于山神庙前手刃仇人。",
              hero: "林冲", boss: "陆谦",
              meta: ["小怪 ×50", "BOSS 陆谦", "英雄 7200 HP"],
              unlockBy: "jingyanggang",
              heroHp: 7200, bossHp: 36000, bossName: "陆谦",
              heroAttack: 38, heroCritRate: 0.25, heroCritDamage: 124,
              mobMinHp: 40, mobMaxHp: 54,
              bossDamage: 54, bossCooldown: 0.74, bossSpeed: 105,
              enrageType: "xuesha",
              clearTitle: "雪夜复仇！", clearDetail: "手刃陆谦，风雪夜上梁山。",
              defeatTitle: "冤仇未雪…",
              dialogue: {
                intro: { who: "林冲", line: "那雪下得正紧，草料场为何无端起火？定是陆谦这厮的奸计！" },
                boss: { who: "陆谦", line: "林冲，你私入白虎堂、流放沧州，还不知悔改！今奉太尉钧旨，取你性命！" },
                enrage: { who: "陆谦", line: "放火烧了草料场！富安、差拨，与我并力向前！" },
                clear: { who: "林冲", line: "陆谦狗贼，你的心肝，我今日剜将出来，祭我林冲受的冤屈！" },
                defeat: { who: "陆谦", line: "林冲，任你武艺高强，也逃不出高太尉的天罗地网！" }
              }
            },
            {
              id: "zhujiazhuang", name: "三打祝家庄", flag: "3-3 · 祝家庄",
              desc: "梁山好汉三打祝家庄，破盘陀路迷阵，擒拿教师栾廷玉。",
              hero: "宋江", boss: "栾廷玉",
              meta: ["小怪 ×50", "BOSS 栾廷玉", "英雄 7600 HP"],
              unlockBy: "shanshenmiao",
              heroHp: 7600, bossHp: 42000, bossName: "栾廷玉",
              heroAttack: 40, heroCritRate: 0.26, heroCritDamage: 130,
              mobMinHp: 44, mobMaxHp: 58,
              bossDamage: 58, bossCooldown: 0.70, bossSpeed: 110,
              enrageType: "pantuolu",
              clearTitle: "三打祝家庄！", clearDetail: "破盘陀路，梁山再添雄兵。",
              defeatTitle: "折戟盘陀路…",
              dialogue: {
                intro: { who: "宋江", line: "众位兄弟，随我三打祝家庄！盘陀路虽险，也挡不住梁山好汉的义气！" },
                boss: { who: "栾廷玉", line: "梁山草寇，也敢来犯我祝家庄！叫尔等有来无回！" },
                enrage: { who: "栾廷玉", line: "布下盘陀路！庄客们，与我四面围上！" },
                clear: { who: "宋江", line: "祝家庄已破！回山与兄弟们大碗吃酒，论功行赏！" },
                defeat: { who: "栾廷玉", line: "草寇终究是草寇，成不得什么大事！" }
              }
            },
            {
              id: "leitai", name: "燕青打擂", flag: "3-4 · 泰安州擂",
              desc: "浪子燕青上擂台，智扑“擎天柱”任原，替梁山扬名。",
              hero: "燕青", boss: "擎天柱任原",
              meta: ["小怪 ×50", "BOSS 擎天柱任原", "英雄 8000 HP"],
              unlockBy: "zhujiazhuang",
              heroHp: 8000, bossHp: 50000, bossName: "擎天柱任原",
              heroAttack: 43, heroCritRate: 0.27, heroCritDamage: 136,
              mobMinHp: 48, mobMaxHp: 64,
              bossDamage: 62, bossCooldown: 0.66, bossSpeed: 115,
              enrageType: "leitai",
              clearTitle: "智扑擎天柱！", clearDetail: "鹁鸽旋定胜负，梁山好汉扬名。",
              defeatTitle: "败下擂台…",
              dialogue: {
                intro: { who: "燕青", line: "擎天柱任原？浪子燕青今日上擂台，正要领教你的手段！" },
                boss: { who: "任原", line: "哪里来的瘦小汉子，也敢与本大爷同擂！看我不把你摔下台去！" },
                enrage: { who: "任原", line: "擎天柱在此！吃我一记泰山压顶！" },
                clear: { who: "燕青", line: "一记鹁鸽旋，任原你已躺下！这擂台上的好汉名号，归我梁山了！" },
                defeat: { who: "任原", line: "哈哈哈，就凭你这身板，也配与我擎天柱争擂？" }
              }
            }
          ]
        }
      ];
      // 扁平关卡数组：战斗引擎、通关跳转等仍按关卡 id 处理（跨章节全局顺序）
      const SCENARIOS = CHAPTERS.flatMap(ch => ch.scenarios);
      // 当前展示的章节（null = 章节列表页）
      let currentChapter = null;
      function renderScenarioList() {
        // 恢复章节列表页（首页进入时重置）
        currentChapter = null;
        renderChapterList();
      }
      // 章节列表：展示所有大副本，点击进入该章节的关卡列表
      function renderChapterList() {
        currentChapter = null;
        const list = document.getElementById("scenario-list");
        const intro = document.getElementById("scenario-intro");
        const back = document.getElementById("chapter-back");
        list.replaceChildren();
        if (back) back.hidden = true;
        if (intro) intro.textContent = "选择大副本主题，进入章节挑战。各大副本彼此独立，可任选其一；章节内关卡逐关解锁。";
        for (const ch of CHAPTERS) {
          // 章节是否解锁：所有大副本默认开放、互不影响（副本内关卡仍逐关解锁）
          const chLocked = false;
          const clearedCount = ch.scenarios.filter(s => save.battles[s.id]?.clears > 0).length;
          const card = document.createElement("article");
          card.className = "scenario-card chapter-card";
          card.setAttribute("data-theme", ch.theme);
          const flag = document.createElement("div");
          flag.className = "sc-flag";
          flag.textContent = ch.tag;
          const title = document.createElement("h3");
          title.textContent = ch.name;
          const desc = document.createElement("p");
          desc.textContent = ch.desc;
          const meta = document.createElement("div");
          meta.className = "sc-meta";
          const count = document.createElement("span");
          count.textContent = `${clearedCount} / ${ch.scenarios.length} 关已通关`;
          meta.append(count);
          const go = document.createElement("div");
          go.className = "sc-go";
          go.textContent = "▶ 进入章节";
          card.append(flag, title, desc, meta, go);
          card.addEventListener("click", () => renderChapterScenarios(ch.id));
          list.append(card);
        }
      }
      // 章节内关卡列表
      function renderChapterScenarios(chapterId) {
        const ch = CHAPTERS.find(c => c.id === chapterId);
        if (!ch) return;
        currentChapter = chapterId;
        const list = document.getElementById("scenario-list");
        const intro = document.getElementById("scenario-intro");
        const back = document.getElementById("chapter-back");
        list.replaceChildren();
        if (intro) intro.textContent = `${ch.name} · ${ch.desc}`;
        if (back) back.hidden = false;
        for (const sc of ch.scenarios) {
          const rec = save.battles[sc.id];
          const cleared = rec && rec.clears > 0;
          const locked = sc.unlockBy && !(save.battles[sc.unlockBy]?.clears > 0);
          const card = document.createElement("article");
          card.className = "scenario-card" + (locked ? " locked" : "");
          const flag = document.createElement("div");
          flag.className = "sc-flag";
          flag.textContent = sc.flag + (cleared ? "  · 已通关" : locked ? "  · 未解锁" : "");
          const title = document.createElement("h3");
          title.textContent = sc.name;
          const desc = document.createElement("p");
          desc.textContent = sc.desc;
          const meta = document.createElement("div");
          meta.className = "sc-meta";
          sc.meta.forEach(m => { const s = document.createElement("span"); s.textContent = m; meta.append(s); });
          if (cleared) {
            const r = document.createElement("div");
            r.className = "sc-record";
            r.textContent = `通关 ${rec.clears} 次  ·  最快 ${rec.bestTime.toFixed(1)}s`;
            meta.append(r);
          }
          const go = document.createElement("div");
          go.className = "sc-go";
          go.textContent = locked ? "🔒 需先通关上一关" : "▶ 进入副本";
          card.append(flag, title, desc, meta, go);
          if (!locked) card.addEventListener("click", () => startScenario(sc.id));
          list.append(card);
        }
      }

      // —— 战斗状态 ——
      const BATTLE_GROUND = 350;              // 战斗地面 y 坐标
      const MOB_COUNT = 50;
      const MOVE_SPEED = 340;                 // 移动速度 px/s（主角，加快手感）

      // —— 碰撞盒（hitbox）半宽：从中心 x 到身体边缘的距离，用于「攻击落到模型上才生效」——
      const PLAYER_BODY_HALF = 17;            // 关羽身体半宽（绘制 x-17 ~ x+17）
      const MOB_BODY_HALF = 12;               // 小怪身体半宽（绘制 x-12 ~ x+12）
      const BOSS_BODY_HALF = 38;              // Boss 身体半宽（绘制 x-38 ~ x+38）
      const PLAYER_ATTACK_REACH = 60;         // 玩家挥刀命中范围：刀从身体边缘向外延伸（长刀横扫）
      const MOB_ATTACK_REACH = 18;            // 小怪近身攻击：身体边缘 + 手臂长度
      const BOSS_ATTACK_REACH = 30;           // Boss 攻击：大刀挥砍范围
      const MOB_ATTACK_WINDUP = 0.4;          // 小怪攻击前摇（抬手到出伤的时间，给玩家反应）
      const BOSS_ATTACK_WINDUP = 0.55;        // Boss 攻击前摇
      const MOB_ATTACK_COOLDOWN = 1.4;        // 小怪攻击冷却（出伤后到下次起手）
      const BOSS_ATTACK_COOLDOWN = 1.2;       // Boss 攻击冷却
      const BOSS_ENRAGE_THRESHOLD = 0.5;      // Boss 血量低于 50% 进入狂暴
      const BOSS_ENRAGE_COOLDOWN = 0.7;       // 狂暴后攻击冷却
      const BOSS_ENRAGE_DAMAGE = 30;          // 狂暴后攻击伤害
      const BOSS_ENRAGE_SPEED = 130;          // 狂暴后追击速度
      const FIRST_CLEAR_COINS = 200;           // 首通奖励金币
      const REPEAT_CLEAR_COINS = 80;           // 重复通关奖励金币
      const PLAYER_JUMP_VELOCITY = 520;       // 跳跃初速度 px/s（向上）
      const GRAVITY = 1600;                   // 重力加速度 px/s²
      const JUMP_BONUS_DAMAGE = 5;            // 跳劈（空中攻击）额外伤害
      const CAVALRY_SPEED = 240;              // 骑兵冲锋速度 px/s（横穿战场）
      const CAVALRY_DAMAGE = 22;              // 骑兵撞击伤害
      const CAVALRY_HALF = 22;                // 骑兵半宽（含马身）
      const CAVALRY_COUNT = 6;                // 一次冲锋的骑兵数量
      const CAVALRY_KNOCKBACK_VX = 420;       // 骑兵撞击玩家的水平击退速度
      const CAVALRY_KNOCKBACK_TIME = 0.42;    // 击飞失控时长（秒）
      const CAVALRY_KNOCKBACK_VY = -520;      // 骑兵撞击玩家的向上抛起速度
      const CAVALRY_WAVE_INTERVAL = 3.5;      // 张郃狂暴：每波骑兵召唤间隔（秒）
      const CAVALRY_MAX_WAVES = 4;            // 张郃狂暴：骑兵最多召唤波数

      // —— 主角技能系统（Q/E 两键，独立冷却，贴合原著）——
      // 每个技能定义：id、名称、说明、冷却、以及 effect(battle) 执行函数
      const HERO_SKILLS = {
        // 关羽（武圣之威）
        guanyu: [
          { key: "Q", id: "qinglong", name: "青龙斩", desc: "青龙偃月刀横扫，范围高伤", cd: 6.0, effect: (b) => skillQinglong(b) },
          { key: "E", id: "wusheng", name: "武圣护体", desc: "义薄云天，恢复 30% 生命", cd: 12.0, effect: (b) => skillWusheng(b) },
        ],
        // 赵云（单骑救主）
        zhaoyun: [
          { key: "Q", id: "qijin", name: "七进七出", desc: "银枪突刺，贯穿前方敌群", cd: 5.0, effect: (b) => skillQijin(b) },
          { key: "E", id: "longdan", name: "龙胆", desc: "胆气如虹，3 秒内免疫伤害", cd: 14.0, effect: (b) => skillLongdan(b) },
        ],
        // 刘备（三英战吕布）
        liubei: [
          { key: "Q", id: "rende", name: "仁德", desc: "恢复生命并短暂提升攻击", cd: 10.0, effect: (b) => skillRende(b) },
          { key: "E", id: "shuanggujian", name: "双股剑舞", desc: "双剑连斩，对身边敌人多段伤害", cd: 7.0, effect: (b) => skillShuanggujian(b) },
        ],
        // 周瑜（赤壁鏖战）
        zhouyu: [
          { key: "Q", id: "dongfeng", name: "东风火攻", desc: "赤壁火势，灼烧大范围敌人", cd: 8.0, effect: (b) => skillDongfeng(b) },
          { key: "E", id: "yushan", name: "羽扇纶巾", desc: "羽扇一拂，减缓敌人行动", cd: 9.0, effect: (b) => skillYushan(b) },
        ],
        // 孙悟空（大闹天宫/三打白骨精/火焰山/狮驼岭）
        sunwukong: [
          { key: "Q", id: "fenshen", name: "身外身", desc: "拔毫毛化身，召唤分身助战", cd: 9.0, effect: (b) => skillFenshen(b) },
          { key: "E", id: "ruyi", name: "如意金箍", desc: "金箍棒变长，重击前方", cd: 7.0, effect: (b) => skillRuyi(b) },
        ],
        // 武松（景阳冈打虎）
        wusong: [
          { key: "Q", id: "dahuchuan", name: "打虎拳", desc: "神力重拳，对最近敌人高额爆发并眩晕", cd: 6.0, effect: (b) => skillDahuchuan(b) },
          { key: "E", id: "zuida", name: "醉打", desc: "豪饮一碗，恢复 30% 生命并提升攻击 5 秒", cd: 12.0, effect: (b) => skillZuida(b) },
        ],
        // 林冲（风雪山神庙）
        linchong: [
          { key: "Q", id: "shemocitu", name: "蛇矛突刺", desc: "丈八蛇矛贯穿前方敌群并向前突进", cd: 5.0, effect: (b) => skillShemo(b) },
          { key: "E", id: "baozitou", name: "豹子头·风雪", desc: "雪夜疾行，3 秒内免疫伤害", cd: 14.0, effect: (b) => skillBaozitou(b) },
        ],
        // 宋江（三打祝家庄）
        songjiang: [
          { key: "Q", id: "huqun", name: "呼群结义", desc: "召唤梁山兄弟分身助战", cd: 9.0, effect: (b) => skillHuqun(b) },
          { key: "E", id: "jishiyu", name: "及时雨", desc: "恢复 40% 生命", cd: 10.0, effect: (b) => skillJishiyu(b) },
        ],
        // 燕青（燕青打擂）
        yanqing: [
          { key: "Q", id: "bogexuan", name: "鹁鸽旋", desc: "擒拿投摔，对最近敌人高额伤害并长时间眩晕", cd: 6.0, effect: (b) => skillBogexuan(b) },
          { key: "E", id: "langzishenfa", name: "浪子身法", desc: "向前疾闪 200px 并 1.5 秒无敌", cd: 11.0, effect: (b) => skillLangzi(b) },
        ],
      };
      // 按剧本 id 映射到技能组
      const HERO_SKILL_MAP = {
        "wusheng": "guanyu", "changban": "zhaoyun", "hulaoguan": "liubei", "chibi": "zhouyu",
        "danao": "sunwukong", "baigujing": "sunwukong", "huoyanshan": "sunwukong", "shituoling": "sunwukong",
        "jingyanggang": "wusong", "shanshenmiao": "linchong",
        "zhujiazhuang": "songjiang", "leitai": "yanqing"
      };

      // —— 吕布狂暴阶段六能力 ——
      const LVBU_ABILITY_INTERVAL = 3.2;       // 狂暴后每多少秒释放一次能力
      const SHOCKWAVE_SPEED = 380;             // 震地波扩散速度 px/s
      const SHOCKWAVE_DAMAGE = 28;             // 震地波伤害
      const CHITU_SPEED = 300;                 // 赤兔马冲锋速度
      const CHITU_DAMAGE = 30;                 // 赤兔撞击伤害
      const LVBU_LUNGE_COUNT = 3;              // 三段突刺次数
      const LVBU_LUNGE_SPEED = 520;            // 突刺速度
      const LVBU_LUNGE_DAMAGE = 26;             // 突刺伤害
      const LVBU_SWEEP_DAMAGE = 34;            // 横扫千军伤害
      const LVBU_SWEEP_RANGE = 170;            // 横扫范围（身体中心向外）
      const LVBU_LIFESTEAL = 0.35;             // 嗜血回血比例（命中伤害的 35%）
      const LVBU_SUMMON_COUNT = 4;             // 召唤西凉铁骑数量

      // —— 新 Boss 专属狂暴机制常量 ——
      // 哪吒（大闹天宫）：风火轮冲刺 + 乾坤圈投掷
      const NEZHA_WHEEL_SPEED = 460;           // 风火轮冲刺速度
      const NEZHA_WHEEL_DAMAGE = 26;           // 风火轮撞击伤害
      const NEZHA_WHEEL_COUNT = 2;             // 每次冲刺的风火轮数量
      const NEZHA_RING_SPEED = 420;            // 乾坤圈飞行速度（放缓，给玩家反应时间）
      const NEZHA_RING_DAMAGE = 30;            // 乾坤圈伤害
      const NEZHA_RING_LIFETIME = 2.6;         // 乾坤圈最长存活时间（到点自动消散，避免无限追人）
      const NEZHA_RING_TURN = 1.6;             // 乾坤圈制导强度（>1 会追人，<1 欠转向可甩开）
      const NEZHA_RING_BODY = 12;              // 乾坤圈碰撞半宽（缩小，可精准跳过）
      const NEZHA_ABILITY_INTERVAL = 3.2;      // 能力轮转间隔
      // 曹操（赤壁鏖战）：火攻连环船——召唤火箭远程轰炸 + 铁索小怪集群
      const CAO_ROCKET_INTERVAL = 2.8;         // 火箭齐射间隔
      const CAO_ROCKET_COUNT = 5;              // 每次齐射火箭数量
      const CAO_ROCKET_DAMAGE = 24;            // 火箭伤害
      const CAO_CHAIN_INTERVAL = 4.0;          // 铁索连环小怪召唤间隔
      const CAO_CHAIN_COUNT = 3;               // 每次召唤铁索小怪数量（原 5，减为 3）
      // 白骨精（三打白骨精）：三段变身——每次血量阈值变身回血+换形态
      const BAI_TRANSFORM_HEAL = 0.20;         // 每次变身回血比例（最大血量）
      const BAI_TRANSFORMS = 3;                // 变身次数
      // 牛魔王（火焰山）：原著靠蛮力肉搏 + 铁扇扇飞；三昧真火是场景环境（红孩儿）
      const NIU_CHARGE_INTERVAL = 3.0;         // 蛮力冲撞间隔
      const NIU_CHARGE_DAMAGE = 30;            // 冲撞伤害
      const NIU_CHARGE_SPEED = 520;            // 冲撞速度
      const NIU_FAN_DAMAGE = 22;               // 铁扇扇退伤害
      const NIU_FAN_INTERVAL = 4.2;            // 铁扇扇退间隔
      const NIU_FAN_KNOCKBACK = 520;           // 铁扇扇退水平击退速度
      // 大鹏金翅雕（狮驼岭）：腾空俯冲抓取 + 金翅扇风（持续逆风，扶摇直上九万里）
      const DAPENG_DIVE_INTERVAL = 3.4;        // 俯冲间隔
      const DAPENG_DIVE_DAMAGE = 34;           // 俯冲抓取伤害
      const DAPENG_WIND_DAMAGE = 6;            // 持续逆风每秒伤害（低，主要靠推退）
      const DAPENG_WIND_PUSH = 90;             // 逆风每秒把玩家往后推的像素速度
      const DAPENG_WIND_DURATION = 4.0;        // 逆风持续时间

      // —— 水浒新 Boss 狂暴机制常量 ——
      // 武松打虎·猛虎三扑（一扑·一掀·一剪）
      const MENGHU_ABILITY_INTERVAL = 2.8;   // 能力轮转间隔（秒）
      const MENGHU_CHARGE_SPEED = 560;       // 饿虎扑食冲锋速度 px/s
      const MENGHU_CHARGE_DAMAGE = 36;       // 扑食伤害
      const MENGHU_CHARGE_TIME = 0.9;        // 扑食冲锋持续秒数
      const MENGHU_SWEEP_RANGE = 190;        // 前爪掀击横扫范围（身体中心向外 px）
      const MENGHU_SWEEP_DAMAGE = 30;        // 掀击伤害
      const MENGHU_SWEEP_WINDUP = 0.4;       // 掀击蓄力预警（秒）
      const MENGHU_TAIL_RANGE = 220;         // 铁尾剪横扫范围
      const MENGHU_TAIL_DAMAGE = 26;         // 铁尾剪伤害
      // 风雪山神庙·雪夜火并
      const XUESHA_FIRE_INTERVAL = 3.0;      // 火焰带生成间隔
      const XUESHA_FIRE_SPEED = 140;         // 火焰带横向蔓延速度 px/s
      const XUESHA_FIRE_DPS = 12;            // 火焰带每秒持续伤害
      const XUESHA_FIRE_HALF = 40;           // 火焰带半宽（碰撞）
      const XUESHA_FIRE_LIFETIME = 4.0;      // 火焰带存活秒数
      const XUESHA_SUMMON_INTERVAL = 4.5;    // 爪牙偷袭召唤间隔
      const XUESHA_SUMMON_COUNT = 2;         // 每次召唤爪牙数量（富安、差拨）
      const XUESHA_SUMMON_HP = 90;           // 爪牙增援血量（高血小怪）
      const XUESHA_BACKSTAB_INTERVAL = 3.5;  // 背刺突袭间隔
      const XUESHA_BACKSTAB_DAMAGE = 34;     // 背刺伤害
      const XUESHA_BACKSTAB_SPEED = 520;     // 背刺突进速度
      // 三打祝家庄·盘陀路迷阵 + 三波围攻
      const PANTUOLU_WAVE_INTERVAL = 3.0;    // 庄客援军波次间隔
      const PANTUOLU_MAX_WAVES = 3;          // 最大波数（呼应“三打”）
      const PANTUOLU_SUMMON_COUNT = 3;       // 每波庄客数量
      const PANTUOLU_SUMMON_HP = 70;         // 庄客增援血量
      const PANTUOLU_FOG_INTERVAL = 6.0;     // 迷阵触发间隔
      const PANTUOLU_FOG_DURATION = 3.0;     // 迷阵持续秒数
      const PANTUOLU_SLOW_FACTOR = 0.6;      // 迷阵期间玩家移速系数（60%）
      const PANTUOLU_LUNGE_INTERVAL = 3.2;   // 长枪突刺间隔
      const PANTUOLU_LUNGE_SPEED = 520;      // 长枪突刺速度
      const PANTUOLU_LUNGE_DAMAGE = 32;      // 长枪突刺伤害
      // 燕青打擂·擂台相扑
      const LEITAI_THROW_INTERVAL = 3.6;     // 抓取投摔间隔
      const LEITAI_THROW_DAMAGE = 40;        // 投摔伤害（高伤）
      const LEITAI_THROW_WINDUP = 0.4;       // 投摔蓄力预警
      const LEITAI_SLAM_INTERVAL = 5.0;      // 泰山压顶间隔
      const LEITAI_SLAM_DAMAGE = 36;         // 泰山压顶伤害
      const LEITAI_SLAM_RANGE = 240;         // 泰山压顶范围
      const LEITAI_SLAM_WINDUP = 0.6;        // 泰山压顶蓄力预警
      const LEITAI_CHEER_INTERVAL = 7.0;     // 观众助威间隔
      const LEITAI_CHEER_DURATION = 2.0;     // 助威减速持续秒数
      const LEITAI_CHEER_SLOW_FACTOR = 0.7;  // 助威期间玩家移速系数（70%）

      // 判断两个「中心 x + 半宽」的碰撞盒是否重叠
      function boxesOverlap(cx1, half1, cx2, half2) {
        return Math.abs(cx1 - cx2) <= half1 + half2;
      }
      // 攻击区间命中：攻击者从身体中心向外延伸到武器尖端的一整段 [attackerX, attackerX + dir*(bodyHalf+reach)]
      // 目标身体盒 [targetX-half, targetX+half] 与该区间重叠即命中（身体重合/贴脸/背后都能命中）
      function attackRangeHits(attackerX, dir, bodyHalf, reach, targetX, targetHalf) {
        const a = attackerX;
        const b = attackerX + dir * (bodyHalf + reach);
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        return !(targetX + targetHalf < lo || targetX - targetHalf > hi);
      }

      // —— 剧情对话气泡 ——
      let dialogueTimer = 0;
      function showDialogue(dlg) {
        if (!dlg) return;
        const box = document.getElementById("battle-dialogue");
        const who = document.getElementById("dialogue-who");
        const line = document.getElementById("dialogue-line");
        if (!box || !who || !line) return;
        who.textContent = dlg.who;
        line.textContent = dlg.line;
        box.hidden = false;
        box.classList.add("show");
        clearTimeout(dialogueTimer);
        dialogueTimer = setTimeout(() => {
          box.classList.remove("show");
          setTimeout(() => { box.hidden = true; }, 350);
        }, 3200);
      }
      // 连续播放多段对话（如 intro → intro2），段与段之间自动衔接
      function showDialogueSequence(...dlgs) {
        const seq = dlgs.filter(Boolean);
        if (!seq.length) return;
        let i = 0;
        const play = () => {
          if (i >= seq.length) return;
          showDialogue(seq[i]);
          i++;
          // 每段 3.2s 后自动接下一段
          clearTimeout(dialogueTimer);
          dialogueTimer = setTimeout(play, 3300);
        };
        play();
      }
      function hideDialogue() {
        const box = document.getElementById("battle-dialogue");
        if (box) { box.classList.remove("show"); box.hidden = true; }
        clearTimeout(dialogueTimer);
      }

      function startScenario(id) {
        const sc = SCENARIOS.find(s => s.id === id);
        if (!sc) return;
        battle = {
          scenarioId: id,
          config: sc,                          // 剧本专属配置（数值/文案）
          stage: "mobs",                       // mobs → boss → (victory/defeat)
          player: {
            x: 160, y: BATTLE_GROUND, hp: sc.heroHp, maxHp: sc.heroHp,
            level: 1, attack: sc.heroAttack, critRate: sc.heroCritRate, critDamage: sc.heroCritDamage,
            facing: 1, moveDir: 0, attackCooldown: 0, attacking: 0,
            vy: 0, jumping: false,
            knockbackVx: 0, knockback: 0,         // 击飞状态（骑兵撞击）
            // 技能状态：cd[0]/cd[1] 为两技能剩余冷却；invincible 无敌计时；atkBuff 攻击加成计时；clones 分身
            skillCd: [0, 0], invincible: 0, atkBuff: 0, clones: [],
            slowTimer: 0, slowFactor: 1,          // 迷阵/助威对玩家的减速
          },
          boss: { x: 800, y: BATTLE_GROUND, hp: sc.bossHp, maxHp: sc.bossHp, attackTimer: 0, attackCooldown: sc.bossCooldown, baseCooldown: sc.bossCooldown, baseDamage: sc.bossDamage, baseSpeed: sc.bossSpeed, hitCooldown: 0, attacking: 0, windup: 0, stun: 0, enraged: false,
            // 吕布狂暴能力状态
            abilityIdx: 0, abilityTimer: 0,     // 能力轮转
            shockwaves: [],                      // 震地波
            chitu: [],                           // 赤兔马冲锋
            lunges: 0, lungeTimer: 0, lungeDir: 1,  // 三段突刺
            sweepTimer: 0, sweeping: false,      // 横扫千军
            lifeSteal: false,                     // 嗜血回血
            cavalryTimer: 0, cavalryWaves: 0,      // 张郃狂暴：骑兵冲锋多波召唤
            // 新 Boss 专属机制状态
            nezhaAbilityTimer: 0,                  // 哪吒能力轮转
            wheels: [],                            // 风火轮实体
            rings: [],                             // 乾坤圈实体
            caoRocketTimer: 0, caoTargetX: 0,      // 曹操火箭
            rockets: [],                           // 火箭实体
            caoChainTimer: 0,                      // 曹操铁索小怪
            baiTransforms: 0, baiFake: null,       // 白骨精已变身次数 + 假身
            niuChargeTimer: 0, niuCharging: 0, niuChargeDir: 1,  // 牛魔王蛮力冲撞
            niuFanTimer: 0,                        // 牛魔王铁扇
            dapengDiveTimer: 0, dapengDiving: 0, dapengTargetX: 0,  // 大鹏俯冲
            dapengWindTimer: 0, dapengWindActive: 0,  // 大鹏持续逆风
            slowTimer: 0, slowFactor: 0.5,            // 羽扇纶巾减速（作用于 Boss 自身）
            // 水浒新 Boss 机制状态
            menghuAbilityIdx: 0, menghuAbilityTimer: 0,
            menghuCharging: 0, menghuChargeDir: 1,
            menghuSweeping: false, menghuSweepTimer: 0,
            xueshaFireTimer: 0, fireBelts: [],
            xueshaSummonTimer: 0, xueshaBackstabTimer: 0, xueshaBackstabbing: 0, xueshaBackstabDir: 1,
            pantuoluWaveTimer: 0, pantuoluWaves: 0,
            pantuoluFogTimer: 0, pantuoluFogActive: 0,
            pantuoluLungeTimer: 0, pantuoluLunging: 0, pantuoluLungeDir: 1,
            leitaiThrowTimer: 0, leitaiThrowWindup: 0, leitaiThrowTargetX: 0,
            leitaiSlamTimer: 0, leitaiSlamming: false, leitaiSlamWindup: 0,
            leitaiCheerTimer: 0, leitaiCheerActive: 0 },
          cavalry: [],                         // 张郃狂暴召唤的骑兵（横穿战场）
          allies: [],                          // 虎牢关三英：关羽、张飞 AI 队友
          mobs: [],
          mobsSpawned: 0, mobsKilled: 0,
          particles: [], floaters: [],
          elapsed: 0
        };
        // 预生成 50 只小怪（按需刷出，场上最多同时存在若干只）
        for (let i = 0; i < MOB_COUNT; i++) battle.mobs.push(makeMob());
        battle.mobs.forEach((m, i) => { m.active = false; m.spawnAt = i * 1.1 + 1; }); // 陆续出场
        // 虎牢关三英：刘备（玩家）+ 关羽、张飞（AI 队友）
        if (id === "hulaoguan") {
          battle.allies = [
            { name: "关羽", x: 110, y: BATTLE_GROUND, hp: 3200, maxHp: 3200, attack: 40, critRate: 0.14, critDamage: 95, attackCooldown: 0, attacking: 0, facing: 1, vy: 0, jumping: false, knockbackVx: 0, knockback: 0, stun: 0 },
            { name: "张飞", x: 210, y: BATTLE_GROUND, hp: 3600, maxHp: 3600, attack: 42, critRate: 0.12, critDamage: 115, attackCooldown: 0, attacking: 0, facing: 1, vy: 0, jumping: false, knockbackVx: 0, knockback: 0, stun: 0 }
          ];
        }
        document.getElementById("battle-scenario").textContent = sc.name;
        document.getElementById("battle-stage").textContent = "第一阶段 · 清剿小怪（0 / 50）";
        document.getElementById("battle-hero-name").textContent = sc.hero;
        document.getElementById("battle-boss-name").textContent = sc.boss;
        document.getElementById("battle-overlay").classList.remove("show");
        showView("battle-view");
        updateBattleHud();
        // 开场剧情对话（支持多段连续，如唐僧→悟空）
        if (sc.dialogue?.intro) {
          if (sc.dialogue.intro2) showDialogueSequence(sc.dialogue.intro, sc.dialogue.intro2);
          else showDialogue(sc.dialogue.intro);
        }
        cancelAnimationFrame(battleAnimation);
        battleLastFrame = performance.now();
        battleAnimation = requestAnimationFrame(battleFrame);
      }

      function makeMob() {
        const sc = battle.config;
        const hp = sc.mobMinHp + Math.floor(Math.random() * (sc.mobMaxHp - sc.mobMinHp + 1));
        return {
          x: 800 + Math.random() * 140, y: BATTLE_GROUND, hp, maxHp: hp,
          speed: 55 + Math.random() * 50, active: false, spawnAt: 0,
          attackTimer: 0, attackCooldown: MOB_ATTACK_COOLDOWN + Math.random() * 0.4,
          hitCooldown: 0, attacking: 0, windup: 0, stun: 0
        };
      }

      // —— 三英 AI 队友：关羽、张飞（跟随刘备玩家 + 自动攻击）——
      const ALLY_SPEED = 300;                  // 队友移动速度
      const ALLY_ATTACK_RANGE = 55;            // 队友攻击范围（身体中心到敌人的距离）
      const ALLY_ATTACK_COOLDOWN = 0.9;        // 队友攻击冷却

      function updateAllies(dt) {
        if (!battle.allies || !battle.allies.length) return;
        const p = battle.player;
        for (const a of battle.allies) {
          if (a.hp <= 0) continue;             // 队友已阵亡
          // 僵直倒计时
          if (a.stun > 0) a.stun -= dt;
          if (a.attackCooldown > 0) a.attackCooldown -= dt;
          if (a.attacking > 0) a.attacking -= dt;

          // 击飞状态（被骑兵/横扫撞飞）：落地判定独立于水平击退时长
          if (a.knockback > 0) {
            a.knockback -= dt;
            a.x += a.knockbackVx * dt;
            a.x = Math.max(40, Math.min(canvas.width - 40, a.x));
            a.vy += GRAVITY * dt;
            a.y += a.vy * dt;
            if (a.y >= BATTLE_GROUND) { a.y = BATTLE_GROUND; a.vy = 0; a.knockback = 0; a.knockbackVx = 0; }
            else if (a.knockback <= 0) a.knockbackVx = 0;
            continue;
          }
          // 兜底：历史击飞残留导致悬空时，继续受重力下落直到落地
          if (a.y < BATTLE_GROUND) {
            a.vy += GRAVITY * dt;
            a.y += a.vy * dt;
            if (a.y >= BATTLE_GROUND) { a.y = BATTLE_GROUND; a.vy = 0; a.jumping = false; }
          }

          // 跳跃物理
          if (a.jumping) {
            a.vy += GRAVITY * dt;
            a.y += a.vy * dt;
            if (a.y >= BATTLE_GROUND) { a.y = BATTLE_GROUND; a.vy = 0; a.jumping = false; }
          }

          // 目标选择：Boss 优先，否则最近的活跃小怪
          let target = null;
          if (battle.stage === "boss" && battle.boss.hp > 0) target = battle.boss;
          else {
            let best = null, bestD = Infinity;
            for (const m of battle.mobs) {
              if (!m.active || m.hp <= 0) continue;
              const d = Math.abs(m.x - a.x);
              if (d < bestD) { bestD = d; best = m; }
            }
            target = best;
          }

          if (!target) {
            // 无目标：向玩家靠拢站位
            const dir = p.x > a.x ? 1 : -1;
            a.facing = dir;
            if (Math.abs(p.x - a.x) > 60) a.x += dir * ALLY_SPEED * dt;
            continue;
          }

          // 面向目标
          a.facing = target.x > a.x ? 1 : -1;
          const stun = a.stun > 0;
          // 靠近目标到攻击范围
          const reach = target.hp && target.maxHp > 1000 ? BOSS_BODY_HALF : MOB_BODY_HALF;
          const engage = ALLY_ATTACK_RANGE + reach;
          if (!stun && Math.abs(target.x - a.x) > engage - 10) {
            a.x += a.facing * ALLY_SPEED * dt;
          }
          // 自动攻击
          if (!stun && a.attackCooldown <= 0 && Math.abs(target.x - a.x) <= engage) {
            a.attackCooldown = ALLY_ATTACK_COOLDOWN;
            a.attacking = 0.2;
            const isCrit = Math.random() < a.critRate;
            const dmg = isCrit ? a.critDamage : a.attack;
            target.hp -= dmg;
            if (isCrit) target.stun = 0.25;
            SFX.hit();
            spawnFloater(target.x, (target.y || BATTLE_GROUND) - 60, `${isCrit ? "暴击 " : ""}-${dmg}`, isCrit);
            // 击杀小怪或 Boss
            if (target === battle.boss && battle.boss.hp <= 0) { endBattle(true); return; }
            if (target.maxHp <= 1000 && target.hp <= 0) { killMob(target); }
          }
        }
      }

      // 孙悟空分身：主动冲向最近的敌人攻击，持续时间后消失
      function updateClones(dt) {
        const p = battle.player;
        if (!p.clones || !p.clones.length) return;
        for (const c of p.clones) {
          if (!c.active) continue;
          c.life -= dt;
          c.attackTimer -= dt;
          if (c.attacking > 0) c.attacking -= dt;
          if (c.life <= 0) { c.active = false; continue; }
          // 找最近的敌人（Boss 优先）
          let target = null, bestD = Infinity;
          if (battle.stage === "boss" && battle.boss.hp > 0) {
            target = battle.boss; bestD = Math.abs(battle.boss.x - c.x);
          }
          for (const m of battle.mobs) {
            if (!m.active || m.hp <= 0) continue;
            const d = Math.abs(m.x - c.x);
            if (d < bestD) { bestD = d; target = m; }
          }
          if (!target) continue;
          // 面向并冲向目标（不再跟随本体）
          c.facing = target.x > c.x ? 1 : -1;
          const reach = (target.maxHp && target.maxHp > 1000) ? 55 : 40;
          if (Math.abs(target.x - c.x) > reach) {
            c.x += c.facing * MOVE_SPEED * 1.1 * dt;
          } else if (c.attackTimer <= 0) {
            c.attackTimer = 0.8;
            c.attacking = 0.25;   // 触发挥棒动画
            const dmg = Math.round(p.attack * 0.7);
            target.hp -= dmg;
            SFX.hit();
            spawnFloater(target.x, (target.y || BATTLE_GROUND) - 60, `-${dmg}`, false);
            if (target === battle.boss && battle.boss.hp <= 0) { endBattle(true); return; }
            if (target.maxHp <= 1000 && target.hp <= 0) killMob(target);
          }
        }
        p.clones = p.clones.filter(c => c.active);
      }

      // 张郃狂暴：召唤曹军骑兵冲锋（从右向左横穿战场，撞击玩家将玩家击飞）
      function spawnCavalry() {
        for (let i = 0; i < CAVALRY_COUNT; i++) {
          battle.cavalry.push({
            x: battleCanvas.width + 40 + i * 70,        // 从屏幕右侧依次入场
            y: BATTLE_GROUND,
            hitPlayer: false                              // 避免同一骑兵重复撞击
          });
        }
      }

      // —— 吕布狂暴六能力释放系统 ——
      // 能力顺序（轮转）：震地波 → 赤兔冲锋 → 三段突刺 → 横扫千军 → 召唤铁骑 → （循环）
      // 嗜血回血为常驻被动。
      const LVBU_ABILITIES = ["shockwave", "chitu", "lunge", "sweep", "summon"];

      function updateLvbuAbilities(dt) {
        const b = battle.boss;
        if (!b || !b.enraged || battle.config.enrageType !== "lvbu" || b.hp <= 0) return;
        const p = battle.player;

        // —— 三段突刺：正在执行突刺 ——
        if (b.lunges > 0) {
          b.lungeTimer -= dt;
          b.x += b.lungeDir * LVBU_LUNGE_SPEED * dt;
          b.x = Math.max(40, Math.min(canvas.width - 40, b.x));
          // 突刺途中命中玩家
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= LVBU_LUNGE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${LVBU_LUNGE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            lifesteal(b, LVBU_LUNGE_DAMAGE);
            b.lunges = 0;                          // 命中即结束突刺
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          } else if (b.lungeTimer <= 0) {
            b.lunges--;                            // 这次突刺结束，进入下一次
            if (b.lunges > 0) {
              b.lungeTimer = 0.35;
              b.lungeDir = p.x > b.x ? 1 : -1;     // 重新锁定玩家方向
            }
          }
          return;                                  // 突刺期间不执行其他能力
        }

        // —— 横扫千军：蓄力后大范围横扫 ——
        if (b.sweeping) {
          b.sweepTimer -= dt;
          if (b.sweepTimer <= 0) {
            b.sweeping = false;
            // 结算横扫伤害（大范围）
            const dir = p.x > b.x ? 1 : -1;
            const hitP = attackRangeHits(b.x, dir, BOSS_BODY_HALF, LVBU_SWEEP_RANGE, p.x, PLAYER_BODY_HALF);
            const targets = [];
            if (hitP) targets.push(p);
            for (const a of battle.allies) {
              if (a.hp > 0 && attackRangeHits(b.x, dir, BOSS_BODY_HALF, LVBU_SWEEP_RANGE, a.x, PLAYER_BODY_HALF)) targets.push(a);
            }
            for (const t of targets) {
              t.hp -= LVBU_SWEEP_DAMAGE;
              SFX.hurt();
              spawnFloater(t.x, (t.y || BATTLE_GROUND) - 60, `-${LVBU_SWEEP_DAMAGE}`, false);
              spawnHitSpark(t.x, (t.y || BATTLE_GROUND) - 40);
              // 击退
              const kd = t.x >= b.x ? 1 : -1;
              t.knockbackVx = kd * 380;
              t.knockback = 0.3;
              t.vy = -420;
              t.jumping = false;
              if (t === p && p.hp <= 0) { p.hp = 0; endBattle(false); return; }
            }
            lifesteal(b, LVBU_SWEEP_DAMAGE * targets.length);
          }
          return;
        }

        // —— 能力轮转计时 ——
        b.abilityTimer -= dt;
        if (b.abilityTimer > 0) return;
        // 释放下一个能力
        const ability = LVBU_ABILITIES[b.abilityIdx % LVBU_ABILITIES.length];
        b.abilityIdx++;
        b.abilityTimer = LVBU_ABILITY_INTERVAL;

        switch (ability) {
          case "shockwave": {
            // 震地波：从 Boss 脚下向两侧扩散的冲击波，需跳跃躲避
            b.shockwaves.push({ dir: -1, x: b.x, r: 0 });
            b.shockwaves.push({ dir: 1, x: b.x, r: 0 });
            showToast("吕布震地！跳起躲避冲击波！");
            spawnFloater(b.x, b.y - 150, "震地波！", false, true);
            break;
          }
          case "chitu": {
            // 赤兔马冲锋：召唤赤兔马横穿战场，撞飞三英
            for (let i = 0; i < 2; i++) {
              b.chitu.push({ x: battleCanvas.width + 60 + i * 90, y: BATTLE_GROUND, hit: [] });
            }
            showToast("赤兔马冲锋！小心被撞飞！");
            spawnFloater(b.x, b.y - 150, "赤兔冲锋！", false, true);
            break;
          }
          case "lunge": {
            // 三段突刺：锁定玩家方向连续三次突进
            b.lunges = LVBU_LUNGE_COUNT;
            b.lungeTimer = 0.4;
            b.lungeDir = p.x > b.x ? 1 : -1;
            showToast("吕布三段突刺！注意拉开距离！");
            spawnFloater(b.x, b.y - 150, "三段突刺！", false, true);
            break;
          }
          case "sweep": {
            // 横扫千军：蓄力后大范围横扫
            b.sweeping = true;
            b.sweepTimer = 0.5;   // 蓄力 0.5s（预警）
            showToast("吕布横扫千军！快离开正面！");
            spawnFloater(b.x, b.y - 150, "横扫千军！", false, true);
            break;
          }
          case "summon": {
            // 召唤西凉铁骑援军
            for (let i = 0; i < LVBU_SUMMON_COUNT; i++) {
              const m = makeMob();
              m.x = 820 + Math.random() * 100;
              m.active = true;
              m.hp = 18 + Math.floor(Math.random() * 8);
              m.maxHp = m.hp;
              battle.mobs.push(m);
            }
            showToast("吕布召唤西凉铁骑援军！");
            spawnFloater(b.x, b.y - 150, "铁骑援军！", false, true);
            break;
          }
        }
        SFX.bossIn();
      }

      // 嗜血回血：吕布狂暴期间命中回血
      function lifesteal(boss, dmg) {
        if (!boss.lifeSteal) return;
        const heal = dmg * LVBU_LIFESTEAL;
        boss.hp = Math.min(boss.maxHp, boss.hp + heal);
      }

      // —— 白骨精三段变身：每次触发回血 + 换形态（少女/老妇/老翁）——
      function doBaiguTransform() {
        const b = battle.boss;
        const forms = ["少女", "老妇", "老翁"];
        const form = forms[Math.min(b.baiTransforms - 1, forms.length - 1)];
        const heal = b.maxHp * BAI_TRANSFORM_HEAL;
        b.hp = Math.min(b.maxHp, b.hp + heal);
        document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（" + form + "）";
        spawnFloater(b.x, b.y - 150, `${form}形态！`, false, true);
        SFX.bossIn();
      }

      function battleJump() {
        if (!battle || battle.stage === "victory" || battle.stage === "defeat") return;
        const p = battle.player;
        if (p.jumping) return;               // 已在空中，不能二段跳
        p.jumping = true;
        p.vy = -PLAYER_JUMP_VELOCITY;        // 向上（canvas y 向上为负）
        SFX.jump();
      }

      function battleAttack() {
        if (!battle || battle.stage === "victory" || battle.stage === "defeat") return;
        const p = battle.player;
        if (p.attackCooldown > 0) return;
        p.attackCooldown = 0.35;                 // 挥刀间隔
        p.attacking = 0.18;                      // 挥刀动画时长
        const isCrit = Math.random() < p.critRate;
        // 跳劈（空中攻击）额外 +5 伤害
        const jumpBonus = p.jumping ? JUMP_BONUS_DAMAGE : 0;
        const dmg = (isCrit ? p.critDamage : effectiveAttack(p)) + jumpBonus;
        // 命中判定：刀横扫范围 = 从主角身体中心向外到刀尖的一整段（含身体自身），
        // 这样即使敌人与主角模型重合（重叠），也能命中，不会出现"大的打不到小的"。
        // 攻击范围盒 = [p.x, p.x + facing*(BODY_HALF + REACH)]，敌人身体盒与之重叠即命中
        const swingStart = p.x;
        const swingEnd = p.x + p.facing * (PLAYER_BODY_HALF + PLAYER_ATTACK_REACH);
        const lo = Math.min(swingStart, swingEnd);
        const hi = Math.max(swingStart, swingEnd);
        const hitBySwing = (objX, half) => !(objX + half < lo || objX - half > hi);
        const reachable = [];
        if (battle.stage === "boss" && battle.boss.hp > 0) {
          if (hitBySwing(battle.boss.x, BOSS_BODY_HALF)) reachable.push({ kind: "boss", obj: battle.boss });
        }
        for (const m of battle.mobs) {
          if (m.active && m.hp > 0 && hitBySwing(m.x, MOB_BODY_HALF)) reachable.push({ kind: "mob", obj: m });
        }
        if (!reachable.length) { SFX.slash(); return; }  // 空挥（刀没碰到任何敌人身体）
        const hit = reachable.sort((a, b) => Math.abs(a.obj.x - p.x) - Math.abs(b.obj.x - p.x))[0];
        hit.obj.hp -= dmg;
        hit.obj.hitCooldown = 0.25;
        // 暴击时给敌人施加僵直（0.3s 硬直，期间不能移动/攻击）
        if (isCrit) { hit.obj.stun = 0.3; SFX.crit(); } else { SFX.hit(); }
        const label = `${isCrit ? "暴击 " : ""}${jumpBonus > 0 ? "跳劈 " : ""}-${dmg}`;
        spawnFloater(hit.obj.x, hit.obj.y - 60, label, isCrit);
        spawnSlash(p.x, hit.obj.x, isCrit);
        if (hit.kind === "mob" && hit.obj.hp <= 0) killMob(hit.obj);
        if (hit.kind === "boss") {
          // Boss 血量低于阈值且未狂暴 → 触发狂暴（按剧本差异化）
          if (!battle.boss.enraged && battle.boss.hp / battle.boss.maxHp <= BOSS_ENRAGE_THRESHOLD) {
            battle.boss.enraged = true;
            if (battle.config.enrageType === "cavalry") {
              // 张郃：召唤骑兵冲锋（骑兵撞击击飞），狂暴后周期性持续召唤多波
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（怒召骑兵）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast(battle.config.bossName + "怒召曹军骑兵冲锋！小心骑兵击飞！");
              spawnFloater(battle.boss.x, battle.boss.y - 140, "骑兵冲锋！", false, true);
              battle.boss.cavalryTimer = CAVALRY_WAVE_INTERVAL;   // 下一波骑兵倒计时
              battle.boss.cavalryWaves = 1;                       // 已召唤波数
              spawnCavalry();
            } else if (battle.config.enrageType === "lvbu") {
              // 吕布：进入无双狂暴，六能力轮转释放
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.6);
              battle.boss.lifeSteal = true;          // 嗜血回血常驻
              battle.boss.abilityTimer = 1.2;         // 稍后开始释放第一个能力
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（无双）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("人中吕布开启无双！六式连发，三英当心！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "无双狂暴！", false, true);
            } else if (battle.config.enrageType === "nezha") {
              // 哪吒：风火轮冲刺 + 乾坤圈投掷
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.7);
              battle.boss.nezhaAbilityTimer = 1.0;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（三头六臂）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("哪吒现出三头六臂！风火轮与乾坤圈齐出！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "三头六臂！", false, true);
            } else if (battle.config.enrageType === "caochuan") {
              // 曹操：火攻连环船——召唤火箭远程轰炸 + 铁索小怪集群
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.75);
              battle.boss.caoRocketTimer = CAO_ROCKET_INTERVAL;
              battle.boss.caoChainTimer = CAO_CHAIN_INTERVAL;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（火攻）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("曹操下令火攻！火箭齐射，铁索连环船压境！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "火攻连环！", false, true);
            } else if (battle.config.enrageType === "baigujing") {
              // 白骨精：三段变身（第一次狂暴触发即第一次变身）
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.8);
              battle.boss.baiTransforms = 1;
              doBaiguTransform();
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("白骨精现出原形！三变真身，小心识破！");
            } else if (battle.config.enrageType === "niuwang") {
              // 牛魔王：蛮力冲撞 + 铁扇扇退（原著肉搏为主，火焰山是三昧真火的场景）
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.75);
              battle.boss.niuChargeTimer = NIU_CHARGE_INTERVAL;
              battle.boss.niuFanTimer = NIU_FAN_INTERVAL;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（蛮力）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("牛魔王发狂！蛮力冲撞与铁扇扇退接踵而至！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "蛮力冲撞！", false, true);
            } else if (battle.config.enrageType === "dapeng") {
              // 大鹏金翅雕：腾空俯冲抓取 + 金翅扇风（持续逆风，扶摇直上九万里）
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.7);
              battle.boss.dapengDiveTimer = DAPENG_DIVE_INTERVAL;
              battle.boss.dapengWindTimer = 3.0;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（扶摇）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("大鹏金翅雕扶摇直上！俯冲与金翅扇风即将袭来！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "扶摇直上！", false, true);
            } else if (battle.config.enrageType === "menghu") {
              // 猛虎：三招轮转（扑→掀→剪）
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.72);
              battle.boss.menghuAbilityTimer = 1.0;   // 稍后释放第一招
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（发威）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("大虫发起性来！一扑、一掀、一剪，小心应对！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "猛虎发威！", false, true);
            } else if (battle.config.enrageType === "xuesha") {
              // 陆谦：火烧草料场 + 爪牙偷袭 + 背刺突袭
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.74);
              battle.boss.xueshaFireTimer = XUESHA_FIRE_INTERVAL;
              battle.boss.xueshaSummonTimer = XUESHA_SUMMON_INTERVAL;
              battle.boss.xueshaBackstabTimer = XUESHA_BACKSTAB_INTERVAL;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（火并）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("陆谦火烧草料场！火焰带、爪牙与背刺接踵而至！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "雪夜火并！", false, true);
            } else if (battle.config.enrageType === "pantuolu") {
              // 栾廷玉：盘陀路迷阵 + 三波围攻 + 长枪突刺
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.72);
              battle.boss.pantuoluWaveTimer = 0.5;       // 第一波援军较快
              battle.boss.pantuoluFogTimer = 2.0;
              battle.boss.pantuoluLungeTimer = PANTUOLU_LUNGE_INTERVAL;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（迷阵）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("栾廷玉布下盘陀路迷阵，庄客四面围攻！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "盘陀路迷阵！", false, true);
            } else if (battle.config.enrageType === "leitai") {
              // 擎天柱任原：抓取投摔 + 泰山压顶 + 观众助威
              battle.boss.attackCooldown = Math.min(battle.boss.attackCooldown, 0.7);
              battle.boss.leitaiThrowTimer = LEITAI_THROW_INTERVAL;
              battle.boss.leitaiSlamTimer = LEITAI_SLAM_INTERVAL;
              battle.boss.leitaiCheerTimer = LEITAI_CHEER_INTERVAL;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（相扑）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast("擎天柱任原使出相扑绝技！投摔、泰山压顶、观众助威！");
              spawnFloater(battle.boss.x, battle.boss.y - 150, "擂台相扑！", false, true);
            } else {
              // 华雄：攻速↑伤害↑
              battle.boss.attackCooldown = BOSS_ENRAGE_COOLDOWN;
              document.getElementById("battle-boss-name").textContent = battle.config.bossName + "（狂暴）";
              if (battle.config.dialogue?.enrage) showDialogue(battle.config.dialogue.enrage);
              showToast(battle.config.bossName + "陷入狂暴！攻速与威力大增！");
              spawnFloater(battle.boss.x, battle.boss.y - 140, "狂暴！", false, true);
            }
            SFX.bossIn();
          }
          if (battle.boss.hp <= 0) endBattle(true);
        }
        updateBattleHud();
      }

      // ===== 主角技能系统 =====
      // 有效攻击力（含仁德加攻 buff：+50%）
      function effectiveAttack(p) {
        return p.atkBuff > 0 ? Math.round(p.attack * 1.5) : p.attack;
      }
      // 获取当前剧本对应的技能组
      function getHeroSkills() {
        const group = HERO_SKILL_MAP[battle.scenarioId] || "guanyu";
        return HERO_SKILLS[group];
      }
      // 释放技能（index: 0=Q, 1=E）
      function castSkill(index) {
        if (!battle || battle.stage === "victory" || battle.stage === "defeat") return;
        const p = battle.player;
        const skills = getHeroSkills();
        const sk = skills[index];
        if (!sk) return;
        if (p.skillCd[index] > 0) { showToast(`${sk.name}冷却中（${p.skillCd[index].toFixed(1)}s）`); return; }
        p.skillCd[index] = sk.cd;
        sk.effect(battle);
        SFX.crit();
        showToast(`${sk.name}：${sk.desc}`);
        updateBattleHud();
      }

      // 对玩家面前一定半径内的敌人（小怪+Boss）施加效果；返回命中的对象列表
      function enemiesInRange(p, range, includeBoss) {
        const list = [];
        if (includeBoss && battle.stage === "boss" && battle.boss.hp > 0 && Math.abs(battle.boss.x - p.x) <= range) list.push({ kind: "boss", obj: battle.boss });
        for (const m of battle.mobs) {
          if (m.active && m.hp > 0 && Math.abs(m.x - p.x) <= range) list.push({ kind: "mob", obj: m });
        }
        return list;
      }
      function damageEnemy(obj, dmg, isCrit) {
        obj.hp -= dmg;
        obj.hitCooldown = 0.25;
        if (isCrit) obj.stun = 0.3;
        spawnFloater(obj.x, obj.y - 60, `${isCrit ? "暴击 " : ""}-${dmg}`, isCrit);
        spawnSlash(battle.player.x, obj.x, isCrit);
      }

      // 关羽·青龙斩：前方大范围横扫高伤（青龙虚影冲波）
      function skillQinglong(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 180, true);
        for (const t of targets) {
          const isCrit = Math.random() < p.critRate;
          damageEnemy(t.obj, (isCrit ? p.critDamage : effectiveAttack(p)) * 2, isCrit);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.attacking = 0.3;
        // 青龙冲波：一道绿光横斩 + 冲击环 + 飞溅火花
        battle.particles.push({ x: p.x, y: p.y - 50, targetX: p.x + p.facing * 220, life: 0.22, crit: true, kind: "slash", color: "#3ddc84" });
        battle.particles.push({ x: p.x + p.facing * 60, y: p.y - 50, r: 10, vr: 420, life: 0.45, color: "#3ddc84", kind: "ring" });
        for (let i = 0; i < 14; i++) battle.particles.push({ x: p.x + p.facing * (40 + Math.random() * 180), y: p.y - 30 - Math.random() * 50, vx: p.facing * (60 + Math.random() * 120), vy: -Math.random() * 120, life: .45, color: "#3ddc84", kind: "spark" });
        if (targets.length && battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 关羽·武圣护体：回血 30%（金色治疗光环）
      function skillWusheng(b) {
        const p = b.player;
        const heal = Math.floor(p.maxHp * 0.3);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        spawnFloater(p.x, p.y - 80, `+${heal}`, false, true);
        battle.particles.push({ x: p.x, y: p.y - 50, r: 10, vr: 300, life: 0.6, color: "#ffd76a", kind: "ring" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 20, vr: 200, life: 0.8, color: "#ffd76a", kind: "glow" });
        for (let i = 0; i < 12; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 80, y: p.y - 40 - Math.random() * 60, vy: -80 - Math.random() * 60, life: .7, color: "#ffe89a", kind: "glow" });
      }
      // 赵云·七进七出：向前突刺冲锋，贯穿路径上所有敌人（银光残影冲锋）
      function skillQijin(b) {
        const p = b.player;
        const dir = p.facing;
        const startX = p.x;
        const targets = enemiesInRange(p, 200, true);
        for (const t of targets) {
          const inFront = dir === 1 ? t.obj.x >= p.x : t.obj.x <= p.x;
          if (!inFront) continue;
          const isCrit = Math.random() < p.critRate;
          damageEnemy(t.obj, (isCrit ? p.critDamage : effectiveAttack(p)) * 1.6, isCrit);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        // 突进位移
        p.x = Math.max(40, Math.min(battleCanvas.width - 40, p.x + dir * 150));
        p.attacking = 0.35;
        // 银光残影：冲锋路径上拖出多条残影斜线 + 冲击环
        for (let i = 0; i < 6; i++) battle.particles.push({ x: startX + dir * i * 25, y: p.y - 55, targetX: startX + dir * (i * 25 + 30), life: 0.25 - i * 0.02, crit: false, kind: "slash", color: "#cfe8ff" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 12, vr: 380, life: 0.4, color: "#cfe8ff", kind: "ring" });
        for (let i = 0; i < 10; i++) battle.particles.push({ x: p.x - dir * (Math.random() * 120), y: p.y - 30 - Math.random() * 40, vx: dir * (100 + Math.random() * 120), vy: -Math.random() * 100, life: .4, color: "#eaf4ff", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 赵云·龙胆：3 秒无敌（金光护体光环）
      function skillLongdan(b) {
        b.player.invincible = 3.0;
        spawnFloater(b.player.x, b.player.y - 80, "龙胆！", false, true);
        const p = b.player;
        battle.particles.push({ x: p.x, y: p.y - 50, r: 18, vr: 260, life: 0.7, color: "#ffd76a", kind: "ring" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 10, vr: 360, life: 0.5, color: "#fff0b0", kind: "ring" });
        for (let i = 0; i < 16; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 100, y: p.y - 30 - Math.random() * 70, vy: -60 - Math.random() * 80, life: .6, color: "#ffe89a", kind: "glow" });
      }
      // 刘备·仁德：回血 + 短暂加攻（青翠治愈光环）
      function skillRende(b) {
        const p = b.player;
        const heal = Math.floor(p.maxHp * 0.2);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        p.atkBuff = 5.0;
        spawnFloater(p.x, p.y - 80, `+${heal} 仁德`, false, true);
        battle.particles.push({ x: p.x, y: p.y - 50, r: 12, vr: 320, life: 0.6, color: "#5fe0a0", kind: "ring" });
        for (let i = 0; i < 14; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 90, y: p.y - 40 - Math.random() * 70, vy: -70 - Math.random() * 70, life: .7, color: "#a0f0c0", kind: "glow" });
      }
      // 刘备·双股剑舞：对身边敌人多段伤害（双剑交叉残影）
      function skillShuanggujian(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 120, true);
        const hits = 3;
        for (const t of targets) {
          let total = 0;
          for (let i = 0; i < hits; i++) {
            const isCrit = Math.random() < p.critRate;
            total += (isCrit ? p.critDamage : effectiveAttack(p));
            if (isCrit) t.obj.stun = 0.3;
          }
          t.obj.hp -= total;
          t.obj.hitCooldown = 0.25;
          spawnFloater(t.obj.x, t.obj.y - 60, `-${total}`, false);
          spawnSlash(p.x, t.obj.x, false);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.attacking = 0.4;
        // 双剑交叉残影：两道交叉的剑光 + 火花
        battle.particles.push({ x: p.x, y: p.y - 55, targetX: p.x + p.facing * 90, life: 0.2, crit: false, kind: "slash", color: "#fff0aa" });
        battle.particles.push({ x: p.x, y: p.y - 35, targetX: p.x + p.facing * 90, life: 0.2, crit: false, kind: "slash", color: "#ffd76a" });
        for (let i = 0; i < 12; i++) battle.particles.push({ x: p.x + p.facing * (20 + Math.random() * 80), y: p.y - 25 - Math.random() * 45, vx: p.facing * (40 + Math.random() * 100), vy: -Math.random() * 120, life: .4, color: "#ffe89a", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 周瑜·东风火攻：灼烧大范围敌人；对铁索兵（chain 标记）额外伤害（火攻破铁索）
      function skillDongfeng(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 220, true);
        for (const t of targets) {
          const isCrit = Math.random() < p.critRate;
          const base = isCrit ? p.critDamage : effectiveAttack(p);
          // 铁索兵被火攻克制：额外 +100% 伤害
          const mult = (t.kind === "mob" && t.obj.chain) ? 3.2 : 1.8;
          damageEnemy(t.obj, base * mult, isCrit);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        // 赤壁烈焰：铺天盖地的火焰粒子 + 火舌光柱 + 冲击环
        for (let i = 0; i < 30; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 260, y: BATTLE_GROUND - Math.random() * 90, vx: (Math.random() - .5) * 70, vy: -Math.random() * 200, life: .6 + Math.random() * .3, color: Math.random() < .5 ? "#ff8a3c" : "#ffb020", kind: "flame" });
        battle.particles.push({ x: p.x + p.facing * 60, y: BATTLE_GROUND, w: 90, h: 60, vh: 500, life: 0.35, color: "rgba(255,138,60,0.85)", kind: "beam" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 14, vr: 400, life: 0.45, color: "#ff8a3c", kind: "ring" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 周瑜·羽扇纶巾：减速敌人（小怪+ boss 移速减半 4 秒）（青色波纹）
      function skillYushan(b) {
        for (const m of battle.mobs) if (m.active && m.hp > 0) m.slowTimer = 4.0;
        if (battle.stage === "boss") { battle.boss.slowTimer = 4.0; battle.boss.slowFactor = 0.5; }
        spawnFloater(battle.player.x, battle.player.y - 80, "羽扇纶巾！", false, true);
        const p = battle.player;
        battle.particles.push({ x: p.x, y: p.y - 50, r: 14, vr: 300, life: 0.7, color: "#5fd8e0", kind: "ring" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 30, vr: 180, life: 0.9, color: "#8fe8f0", kind: "ring" });
        for (let i = 0; i < 10; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 120, y: p.y - 30 - Math.random() * 60, vy: -40 - Math.random() * 60, life: .6, color: "#a0f0f8", kind: "glow" });
      }
      // 孙悟空·身外身：召唤一个分身助战（分身自动攻击）（金光爆开）
      function skillFenshen(b) {
        const p = b.player;
        if (p.clones.length >= 3) { p.clones = p.clones.slice(1); }
        p.clones.push({ x: p.x + p.facing * 40, y: BATTLE_GROUND, life: 8.0, attackTimer: 0, facing: p.facing, active: true, attacking: 0, moveDir: 0 });
        spawnFloater(p.x, p.y - 80, "身外身！", false, true);
        battle.particles.push({ x: p.x + p.facing * 40, y: p.y - 50, r: 10, vr: 340, life: 0.5, color: "#ffd76a", kind: "ring" });
        for (let i = 0; i < 14; i++) battle.particles.push({ x: p.x + p.facing * 40 + (Math.random() - .5) * 60, y: p.y - 40 - Math.random() * 50, vy: -60 - Math.random() * 90, life: .5, color: "#ffe89a", kind: "glow" });
      }
      // 孙悟空·如意金箍：金箍棒变长，重击前方大范围（金色光柱重击）
      function skillRuyi(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 240, true);
        for (const t of targets) {
          const isCrit = Math.random() < p.critRate;
          damageEnemy(t.obj, (isCrit ? p.critDamage : effectiveAttack(p)) * 2.2, isCrit);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.attacking = 0.35;
        // 金箍棒重击：金色光柱砸下 + 冲击环 + 金色火花
        battle.particles.push({ x: p.x + p.facing * 120, y: BATTLE_GROUND - 160, w: 46, h: 50, vh: 700, life: 0.35, color: "rgba(255,215,106,0.9)", kind: "beam" });
        battle.particles.push({ x: p.x + p.facing * 120, y: BATTLE_GROUND, r: 16, vr: 460, life: 0.45, color: "#ffd76a", kind: "ring" });
        for (let i = 0; i < 16; i++) battle.particles.push({ x: p.x + p.facing * (80 + Math.random() * 100), y: BATTLE_GROUND - Math.random() * 50, vx: p.facing * (40 + Math.random() * 120), vy: -Math.random() * 160, life: .45, color: "#ffe89a", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 武松·打虎拳：对最近单体（含 Boss）高额爆发并眩晕
      function skillDahuchuan(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 150, true);
        const t = targets.sort((a, c) => Math.abs(a.obj.x - p.x) - Math.abs(c.obj.x - p.x))[0];
        if (t) {
          const isCrit = Math.random() < p.critRate;
          const dmg = (isCrit ? p.critDamage : effectiveAttack(p)) * 2.5;
          damageEnemy(t.obj, dmg, isCrit);
          t.obj.stun = 0.4;
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.attacking = 0.3;
        // 拳风：重拳冲击环 + 飞溅火花
        battle.particles.push({ x: p.x + p.facing * 60, y: p.y - 50, r: 12, vr: 380, life: 0.4, color: "#ffb060", kind: "ring" });
        for (let i = 0; i < 12; i++) battle.particles.push({ x: p.x + p.facing * (30 + Math.random() * 90), y: p.y - 30 - Math.random() * 50, vx: p.facing * (80 + Math.random() * 120), vy: -Math.random() * 120, life: .4, color: "#ffd8a0", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 武松·醉打：回 30% 生命 + 5 秒攻击提升
      function skillZuida(b) {
        const p = b.player;
        const heal = Math.floor(p.maxHp * 0.3);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        p.atkBuff = 5.0;
        spawnFloater(p.x, p.y - 80, `+${heal} 醉打`, false, true);
        battle.particles.push({ x: p.x, y: p.y - 50, r: 10, vr: 320, life: 0.6, color: "#ffd76a", kind: "ring" });
        for (let i = 0; i < 12; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 80, y: p.y - 40 - Math.random() * 60, vy: -80 - Math.random() * 60, life: .7, color: "#ffe89a", kind: "glow" });
      }
      // 林冲·蛇矛突刺：贯穿前方敌群并突进 160px
      function skillShemo(b) {
        const p = b.player;
        const dir = p.facing;
        const startX = p.x;
        const targets = enemiesInRange(p, 200, true);
        for (const t of targets) {
          const inFront = dir === 1 ? t.obj.x >= p.x : t.obj.x <= p.x;
          if (!inFront) continue;
          const isCrit = Math.random() < p.critRate;
          damageEnemy(t.obj, (isCrit ? p.critDamage : effectiveAttack(p)) * 1.8, isCrit);
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.x = Math.max(40, Math.min(battleCanvas.width - 40, p.x + dir * 160));
        p.attacking = 0.35;
        // 冰风残影：突刺路径残影 + 冲击环
        for (let i = 0; i < 6; i++) battle.particles.push({ x: startX + dir * i * 26, y: p.y - 55, targetX: startX + dir * (i * 26 + 30), life: 0.25 - i * 0.02, crit: false, kind: "slash", color: "#cfe8ff" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 12, vr: 380, life: 0.4, color: "#cfe8ff", kind: "ring" });
        for (let i = 0; i < 10; i++) battle.particles.push({ x: p.x - dir * (Math.random() * 120), y: p.y - 30 - Math.random() * 40, vx: dir * (100 + Math.random() * 120), vy: -Math.random() * 100, life: .4, color: "#eaf4ff", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 林冲·豹子头·风雪：3 秒无敌
      function skillBaozitou(b) {
        b.player.invincible = 3.0;
        spawnFloater(b.player.x, b.player.y - 80, "豹子头·风雪！", false, true);
        const p = b.player;
        battle.particles.push({ x: p.x, y: p.y - 50, r: 18, vr: 260, life: 0.7, color: "#bfe8ff", kind: "ring" });
        battle.particles.push({ x: p.x, y: p.y - 50, r: 10, vr: 360, life: 0.5, color: "#e0f4ff", kind: "ring" });
        for (let i = 0; i < 16; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 100, y: p.y - 30 - Math.random() * 70, vy: -60 - Math.random() * 80, life: .6, color: "#dff2ff", kind: "glow" });
      }
      // 宋江·呼群结义：召唤梁山兄弟分身助战
      function skillHuqun(b) {
        const p = b.player;
        if (p.clones.length >= 3) { p.clones = p.clones.slice(1); }
        p.clones.push({ x: p.x + p.facing * 40, y: BATTLE_GROUND, life: 8.0, attackTimer: 0, facing: p.facing, active: true, attacking: 0, moveDir: 0 });
        spawnFloater(p.x, p.y - 80, "呼群结义！", false, true);
        battle.particles.push({ x: p.x + p.facing * 40, y: p.y - 50, r: 10, vr: 340, life: 0.5, color: "#8fd0ff", kind: "ring" });
        for (let i = 0; i < 14; i++) battle.particles.push({ x: p.x + p.facing * 40 + (Math.random() - .5) * 60, y: p.y - 40 - Math.random() * 50, vy: -60 - Math.random() * 90, life: .5, color: "#bfe4ff", kind: "glow" });
      }
      // 宋江·及时雨：恢复 40% 生命
      function skillJishiyu(b) {
        const p = b.player;
        const heal = Math.floor(p.maxHp * 0.4);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        spawnFloater(p.x, p.y - 80, `+${heal} 及时雨`, false, true);
        battle.particles.push({ x: p.x, y: p.y - 50, r: 12, vr: 320, life: 0.6, color: "#7fd8ff", kind: "ring" });
        for (let i = 0; i < 14; i++) battle.particles.push({ x: p.x + (Math.random() - .5) * 90, y: p.y - 40 - Math.random() * 70, vy: -70 - Math.random() * 70, life: .7, color: "#a8e8ff", kind: "glow" });
      }
      // 燕青·鹁鸽旋：对最近单体（含 Boss）高额伤害并长时间眩晕
      function skillBogexuan(b) {
        const p = b.player;
        const targets = enemiesInRange(p, 150, true);
        const t = targets.sort((a, c) => Math.abs(a.obj.x - p.x) - Math.abs(c.obj.x - p.x))[0];
        if (t) {
          const isCrit = Math.random() < p.critRate;
          const dmg = (isCrit ? p.critDamage : effectiveAttack(p)) * 2.0;
          damageEnemy(t.obj, dmg, isCrit);
          t.obj.stun = 0.8;
          if (t.kind === "mob" && t.obj.hp <= 0) killMob(t.obj);
        }
        p.attacking = 0.3;
        battle.particles.push({ x: p.x + p.facing * 60, y: p.y - 50, r: 14, vr: 400, life: 0.45, color: "#a8f0d0", kind: "ring" });
        for (let i = 0; i < 12; i++) battle.particles.push({ x: p.x + p.facing * (30 + Math.random() * 90), y: p.y - 30 - Math.random() * 50, vx: p.facing * (80 + Math.random() * 120), vy: -Math.random() * 120, life: .4, color: "#d0f8e8", kind: "spark" });
        if (battle.stage === "boss" && battle.boss.hp <= 0) endBattle(true);
      }
      // 燕青·浪子身法：向前疾闪 200px + 1.5 秒无敌
      function skillLangzi(b) {
        const p = b.player;
        p.x = Math.max(40, Math.min(battleCanvas.width - 40, p.x + p.facing * 200));
        p.invincible = 1.5;
        spawnFloater(p.x, p.y - 80, "浪子身法！", false, true);
        battle.particles.push({ x: p.x, y: p.y - 50, r: 12, vr: 380, life: 0.4, color: "#d0f0ff", kind: "ring" });
        for (let i = 0; i < 10; i++) battle.particles.push({ x: p.x - p.facing * (Math.random() * 140), y: p.y - 30 - Math.random() * 40, vx: p.facing * (100 + Math.random() * 120), vy: -Math.random() * 100, life: .4, color: "#eaf8ff", kind: "spark" });
      }

      function killMob(mob) {
        mob.active = false;
        battle.mobsKilled++;
        const p = battle.player;
        p.level++;
        p.attack += 1;
        p.critRate = Math.min(1, p.critRate + 0.001);
        p.critDamage += 1;
        SFX.levelup();
        spawnFloater(mob.x, mob.y - 70, "升级！", false, true);
        if (battle.mobsKilled >= MOB_COUNT) {
          battle.stage = "boss";
          battle.boss.attackTimer = 1.2;        // Boss 出场给玩家反应时间
          document.getElementById("battle-stage").textContent = "最终阶段 · 决战" + battle.config.bossName;
          SFX.bossIn();
          if (battle.config.dialogue?.boss) showDialogue(battle.config.dialogue.boss);
          showToast("小怪已清剿完毕，" + battle.config.bossName + "登场！");
        }
      }

      function battleBossAttack() {
        if (battle.stage !== "boss" || battle.boss.hp <= 0) return;
        const b = battle.boss;
        b.attackTimer -= 0.02;                   // 由 frame 驱动，此处仅标记
      }

      // ===================== 新 Boss 专属狂暴机制 =====================
      // 每个 Boss 的机制贴合原著，玩法上差异化，不雷同：
      //  哪吒=三头六臂(可击破的手臂)+乾坤圈追踪；白骨精=三变假身迷惑；牛魔王=蛮力冲撞+铁扇；
      //  大鹏=俯冲抓取+持续逆风；曹操=火箭齐射+铁索连环小怪集群。
      function updateNewBossMechanics(dt) {
        if (battle.stage !== "boss" || !battle.boss.enraged || battle.boss.hp <= 0) return;
        const b = battle.boss;
        const p = battle.player;
        const type = battle.config.enrageType;

        if (type === "nezha") updateNezha(dt, b, p);
        else if (type === "caochuan") updateCaoChuan(dt, b, p);
        else if (type === "baigujing") updateBaigujing(dt, b, p);
        else if (type === "niuwang") updateNiuwang(dt, b, p);
        else if (type === "dapeng") updateDapeng(dt, b, p);
        else if (type === "menghu") updateMenghu(dt, b, p);
        else if (type === "xuesha") updateXuesha(dt, b, p);
        else if (type === "pantuolu") updatePantuolu(dt, b, p);
        else if (type === "leitai") updateLeitai(dt, b, p);
      }

      // —— 哪吒：风火轮冲刺 + 乾坤圈追踪锁定 ——
      function updateNezha(dt, b, p) {
        b.nezhaAbilityTimer -= dt;
        // 风火轮实体推进（贴地滚行，玩家跳起可躲）
        for (const w of b.wheels) {
          w.x -= NEZHA_WHEEL_SPEED * dt;
          const airborne = p.y < BATTLE_GROUND - 46;
          if (!w.hit && !airborne && boxesOverlap(w.x, 20, p.x, PLAYER_BODY_HALF) && Math.abs(w.y - p.y) < 46) {
            w.hit = true;
            p.hp -= NEZHA_WHEEL_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${NEZHA_WHEEL_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            const kd = p.x >= w.x ? 1 : -1;
            p.knockbackVx = kd * 400; p.knockback = 0.4; p.vy = -460; p.jumping = false;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        }
        b.wheels = b.wheels.filter(w => w.x > -80);
        // 乾坤圈：有限制导（可甩开），超时自动消散
        for (const r of b.rings) {
          r.life -= dt;
          if (r.life <= 0) { r.hit = true; continue; }   // 到点消散（hit 标记便于过滤）
          const dir = p.x > r.x ? 1 : -1;
          // 制导力度有限：以固定基准速度飞行，只叠加一定比例的追向修正，玩家快速变向可甩开
          r.vx = r.vx + (dir * NEZHA_RING_SPEED - r.vx) * Math.min(1, NEZHA_RING_TURN * dt);
          r.x += r.vx * dt;
          // 命中：仅当乾坤圈在地面附近且玩家未跳离时判定（玩家起跳高度超过阈值即可躲过）
          const playerAirborne = p.y < BATTLE_GROUND - 46;
          if (!r.hit && !playerAirborne && boxesOverlap(r.x, NEZHA_RING_BODY, p.x, PLAYER_BODY_HALF) && Math.abs(r.y - p.y) < 46) {
            r.hit = true;
            p.hp -= NEZHA_RING_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${NEZHA_RING_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockback = 0.3; p.knockbackVx = (p.x >= r.x ? 1 : -1) * 300; p.vy = -380; p.jumping = false;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        }
        b.rings = b.rings.filter(r => r.x > -80 && r.x < battleCanvas.width + 80 && !r.hit);
        if (b.nezhaAbilityTimer <= 0) {
          b.nezhaAbilityTimer = NEZHA_ABILITY_INTERVAL;
          // 交替释放风火轮 / 乾坤圈
          const useRing = Math.random() < 0.5;
          if (useRing) {
            for (let i = 0; i < 2; i++) b.rings.push({ x: battleCanvas.width + 60 + i * 80, y: BATTLE_GROUND, vx: -NEZHA_RING_SPEED, life: NEZHA_RING_LIFETIME, hit: false });
            showToast("哪吒掷出乾坤圈！跳跃或变向甩开它！");
            spawnFloater(b.x, b.y - 150, "乾坤圈！", false, true);
          } else {
            for (let i = 0; i < NEZHA_WHEEL_COUNT; i++) b.wheels.push({ x: battleCanvas.width + 40 + i * 70, y: BATTLE_GROUND, hit: false });
            showToast("哪吒风火轮冲锋！跳起躲避！");
            spawnFloater(b.x, b.y - 150, "风火轮！", false, true);
          }
          SFX.bossIn();
        }
      }

      // —— 曹操：火箭齐射（远程）+ 铁索连环小怪集群 ——
      function updateCaoChuan(dt, b, p) {
        b.caoRocketTimer -= dt;
        b.caoChainTimer -= dt;
        // 火箭推进（从上方斜落）
        for (const r of b.rockets) {
          r.x -= 320 * dt;
          r.y += 260 * dt;
          if (!r.hit && r.y >= BATTLE_GROUND - 10 && boxesOverlap(r.x, 12, p.x, PLAYER_BODY_HALF)) {
            r.hit = true;
            p.hp -= CAO_ROCKET_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${CAO_ROCKET_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        }
        b.rockets = b.rockets.filter(r => r.y < battleCanvas.height + 20 && !r.hit);
        if (b.caoRocketTimer <= 0) {
          b.caoRocketTimer = CAO_ROCKET_INTERVAL;
          for (let i = 0; i < CAO_ROCKET_COUNT; i++) {
            b.rockets.push({ x: 600 + Math.random() * 320, y: -20 - i * 30, hit: false });
          }
          showToast("曹军火箭齐射！注意落点！");
          spawnFloater(b.x, b.y - 150, "火箭齐射！", false, true);
          SFX.bossIn();
        }
        // 铁索连环小怪集群：连成一排涌来（铁索兵，可被周瑜东风火攻克制）
        if (b.caoChainTimer <= 0) {
          b.caoChainTimer = CAO_CHAIN_INTERVAL;
          for (let i = 0; i < CAO_CHAIN_COUNT; i++) {
            const m = makeMob();
            m.x = 820 + i * 34;
            m.active = true;
            m.hp = 20 + Math.floor(Math.random() * 10);
            m.maxHp = m.hp;
            m.chain = true;   // 铁索兵标记：东风火攻对其额外伤害
            battle.mobs.push(m);
          }
          showToast("铁索连环船压境！连成一排的敌军涌来！");
          spawnFloater(b.x, b.y - 150, "铁索连环！", false, true);
          SFX.bossIn();
        }
      }

      // —— 白骨精：三段变身 + 假身迷惑（需识破）——
      function updateBaigujing(dt, b, p) {
        // 变身判定：血量再次降到阈值触发下一次变身
        if (b.baiTransforms < BAI_TRANSFORMS && b.hp / b.maxHp <= 0.5 && !b.baiFake) {
          b.baiTransforms++;
          doBaiguTransform();
          // 幻化假身：场上出现一个假 Boss（不吃伤害，迷惑玩家）
          b.baiFake = { x: b.x + (Math.random() < 0.5 ? -180 : 180), hp: 1, maxHp: 1 };
          showToast("白骨精幻化假身！火眼金睛识破真身！");
          spawnFloater(b.x, b.y - 170, "真假难辨！", false, true);
        }
      }

      // —— 牛魔王：蛮力冲撞 + 铁扇扇退 ——
      function updateNiuwang(dt, b, p) {
        b.niuChargeTimer -= dt;
        b.niuFanTimer -= dt;
        // 蛮力冲撞（横冲直撞，撞飞玩家）
        if (b.niuCharging > 0) {
          b.niuCharging -= dt;
          b.x += b.niuChargeDir * NIU_CHARGE_SPEED * dt;
          b.x = Math.max(40, Math.min(battleCanvas.width - 40, b.x));
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= NIU_CHARGE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${NIU_CHARGE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = b.niuChargeDir * 560; p.knockback = 0.5; p.vy = -560; p.jumping = false;
            b.niuCharging = 0;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        } else if (b.niuChargeTimer <= 0) {
          b.niuChargeTimer = NIU_CHARGE_INTERVAL;
          b.niuChargeDir = p.x > b.x ? 1 : -1;
          b.niuCharging = 1.1;
          showToast("牛魔王蛮力冲撞！快躲开！");
          spawnFloater(b.x, b.y - 150, "蛮力冲撞！", false, true);
          SFX.bossIn();
        }
        // 铁扇扇退（大范围把玩家往后扇）
        if (b.niuFanTimer <= 0) {
          b.niuFanTimer = NIU_FAN_INTERVAL;
          if (attackRangeHits(b.x, p.x > b.x ? 1 : -1, BOSS_BODY_HALF, 300, p.x, PLAYER_BODY_HALF)) {
            p.hp -= NIU_FAN_DAMAGE;
            p.knockbackVx = (p.x >= b.x ? 1 : -1) * NIU_FAN_KNOCKBACK;
            p.knockback = 0.45; p.vy = -420; p.jumping = false;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${NIU_FAN_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
          showToast("牛魔王挥动芭蕉扇！玩家被扇飞！");
          spawnFloater(b.x, b.y - 150, "芭蕉扇！", false, true);
        }
      }

      // —— 大鹏金翅雕：俯冲抓取 + 持续逆风 ——
      function updateDapeng(dt, b, p) {
        b.dapengDiveTimer -= dt;
        b.dapengWindTimer -= dt;
        // 俯冲抓取：从上方锁定玩家俯冲
        if (b.dapengDiving > 0) {
          b.dapengDiving -= dt;
          b.x += (b.dapengTargetX - b.x) * 8 * dt;
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= DAPENG_DIVE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${DAPENG_DIVE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = (p.x >= b.x ? 1 : -1) * 620; p.knockback = 0.55; p.vy = -640; p.jumping = false;
            b.dapengDiving = 0;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        } else if (b.dapengDiveTimer <= 0) {
          b.dapengDiveTimer = DAPENG_DIVE_INTERVAL;
          b.dapengTargetX = p.x;
          b.dapengDiving = 1.0;
          showToast("大鹏金翅雕俯冲抓取！快横向闪避！");
          spawnFloater(b.x, b.y - 170, "俯冲抓取！", false, true);
          SFX.bossIn();
        }
        // 持续逆风：把玩家持续往后推，前进受阻
        if (b.dapengWindActive > 0) {
          b.dapengWindActive -= dt;
          p.x -= DAPENG_WIND_PUSH * dt;
          p.x = Math.max(40, Math.min(battleCanvas.width - 40, p.x));
          p.hp -= DAPENG_WIND_DAMAGE * dt;
          if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
        } else if (b.dapengWindTimer <= 0) {
          b.dapengWindTimer = 4.0;
          b.dapengWindActive = DAPENG_WIND_DURATION;
          showToast("金翅扇风！逆风来袭，寸步难行！");
          spawnFloater(b.x, b.y - 170, "金翅扇风！", false, true);
          SFX.bossIn();
        }
      }

      // —— 武松打虎：猛虎三扑（顺序固定 扑→掀→剪→循环）——
      function updateMenghu(dt, b, p) {
        // 饿虎扑食（扑）：锁定玩家方向冲锋，命中即停
        if (b.menghuCharging > 0) {
          b.menghuCharging -= dt;
          b.x += b.menghuChargeDir * MENGHU_CHARGE_SPEED * dt;
          b.x = Math.max(40, Math.min(battleCanvas.width - 40, b.x));
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= MENGHU_CHARGE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${MENGHU_CHARGE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = b.menghuChargeDir * 520;
            p.knockback = 0.45;
            p.vy = -540;
            p.jumping = false;
            b.menghuCharging = 0;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
          return;
        }
        // 前爪掀击（掀）：蓄力预警后结算
        if (b.menghuSweeping) {
          b.menghuSweepTimer -= dt;
          if (b.menghuSweepTimer <= 0) {
            b.menghuSweeping = false;
            const dir = p.x > b.x ? 1 : -1;
            if (attackRangeHits(b.x, dir, BOSS_BODY_HALF, MENGHU_SWEEP_RANGE, p.x, PLAYER_BODY_HALF)) {
              p.hp -= MENGHU_SWEEP_DAMAGE;
              SFX.hurt();
              spawnFloater(p.x, p.y - 60, `-${MENGHU_SWEEP_DAMAGE}`, false);
              spawnHitSpark(p.x, p.y - 40);
              p.knockbackVx = (p.x >= b.x ? 1 : -1) * 380;
              p.knockback = 0.3;
              p.vy = -420;
              p.jumping = false;
              if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
            }
          }
          return;
        }
        // 能力轮转计时
        b.menghuAbilityTimer -= dt;
        if (b.menghuAbilityTimer > 0) return;
        b.menghuAbilityTimer = MENGHU_ABILITY_INTERVAL;
        const ability = b.menghuAbilityIdx % 3;   // 0 扑 / 1 掀 / 2 剪
        b.menghuAbilityIdx++;
        if (ability === 0) {
          // 扑
          b.menghuChargeDir = p.x > b.x ? 1 : -1;
          b.menghuCharging = MENGHU_CHARGE_TIME;
          showToast("饿虎扑食！横向闪避！");
          spawnFloater(b.x, b.y - 150, "饿虎扑食！", false, true);
        } else if (ability === 1) {
          // 掀
          b.menghuSweeping = true;
          b.menghuSweepTimer = MENGHU_SWEEP_WINDUP;
          showToast("前爪掀击！离开正面！");
          spawnFloater(b.x, b.y - 150, "前爪掀击！", false, true);
        } else {
          // 剪（铁尾剪）：即时结算
          const dir = p.x > b.x ? 1 : -1;
          if (attackRangeHits(b.x, dir, BOSS_BODY_HALF, MENGHU_TAIL_RANGE, p.x, PLAYER_BODY_HALF)) {
            p.hp -= MENGHU_TAIL_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${MENGHU_TAIL_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = (p.x >= b.x ? 1 : -1) * 460;
            p.knockback = 0.4;
            p.vy = -400;
            p.jumping = false;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
          showToast("铁尾剪！拉开距离！");
          spawnFloater(b.x, b.y - 150, "铁尾剪！", false, true);
        }
        SFX.bossIn();
      }

      // —— 林冲：雪夜火并（火焰带 + 爪牙偷袭 + 背刺突袭，三机制并行）——
      function updateXuesha(dt, b, p) {
        b.xueshaFireTimer -= dt;
        b.xueshaSummonTimer -= dt;
        b.xueshaBackstabTimer -= dt;
        // 火烧草料场：贴地火焰带，仅地面玩家结算（起跳可躲）
        for (const f of b.fireBelts) {
          f.x += f.dir * XUESHA_FIRE_SPEED * dt;
          f.life -= dt;
          const onGround = !p.jumping && Math.abs(p.y - BATTLE_GROUND) < 8;
          if (onGround && boxesOverlap(f.x, XUESHA_FIRE_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= XUESHA_FIRE_DPS * dt;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        }
        b.fireBelts = b.fireBelts.filter(f => f.life > 0 && f.x > -60 && f.x < battleCanvas.width + 60);
        if (b.xueshaFireTimer <= 0) {
          b.xueshaFireTimer = XUESHA_FIRE_INTERVAL;
          b.fireBelts.push({ x: 0, dir: 1, life: XUESHA_FIRE_LIFETIME });
          b.fireBelts.push({ x: battleCanvas.width, dir: -1, life: XUESHA_FIRE_LIFETIME });
          showToast("陆谦火烧草料场！火焰贴地蔓延，跳起躲避！");
          spawnFloater(b.x, b.y - 150, "火烧草料场！", false, true);
          SFX.bossIn();
        }
        // 爪牙偷袭：召唤富安、差拨两名爪牙
        if (b.xueshaSummonTimer <= 0) {
          b.xueshaSummonTimer = XUESHA_SUMMON_INTERVAL;
          for (let i = 0; i < XUESHA_SUMMON_COUNT; i++) {
            const m = makeMob();
            m.x = 820 + Math.random() * 60;
            m.active = true;
            m.hp = XUESHA_SUMMON_HP;
            m.maxHp = XUESHA_SUMMON_HP;
            battle.mobs.push(m);
          }
          showToast("富安、差拨领爪牙偷袭！");
          spawnFloater(b.x, b.y - 150, "爪牙偷袭！", false, true);
          SFX.bossIn();
        }
        // 背刺突袭：瞬移到玩家身后突刺
        if (b.xueshaBackstabbing > 0) {
          b.xueshaBackstabbing -= dt;
          b.x += b.xueshaBackstabDir * XUESHA_BACKSTAB_SPEED * dt;
          b.x = Math.max(40, Math.min(battleCanvas.width - 40, b.x));
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= XUESHA_BACKSTAB_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${XUESHA_BACKSTAB_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = (p.x >= b.x ? 1 : -1) * 560;
            p.knockback = 0.45;
            p.vy = -500;
            p.jumping = false;
            b.xueshaBackstabbing = 0;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        } else if (b.xueshaBackstabTimer <= 0) {
          b.xueshaBackstabTimer = XUESHA_BACKSTAB_INTERVAL;
          b.x = Math.max(40, Math.min(battleCanvas.width - 40, p.x - p.facing * 180));
          b.xueshaBackstabDir = p.x > b.x ? 1 : -1;
          b.xueshaBackstabbing = 0.5;
          showToast("陆谦背刺突袭！快转身应对！");
          spawnFloater(b.x, b.y - 150, "背刺突袭！", false, true);
          SFX.bossIn();
        }
      }

      // —— 宋江：盘陀路迷阵 + 三波围攻 + 长枪突刺 ——
      function updatePantuolu(dt, b, p) {
        b.pantuoluWaveTimer -= dt;
        b.pantuoluFogTimer -= dt;
        b.pantuoluLungeTimer -= dt;
        // 三波庄客援军
        if (b.pantuoluWaveTimer <= 0 && b.pantuoluWaves < PANTUOLU_MAX_WAVES) {
          b.pantuoluWaves++;
          b.pantuoluWaveTimer = PANTUOLU_WAVE_INTERVAL;
          for (let i = 0; i < PANTUOLU_SUMMON_COUNT; i++) {
            const m = makeMob();
            m.x = 820 + Math.random() * 100;
            m.active = true;
            m.hp = PANTUOLU_SUMMON_HP;
            m.maxHp = PANTUOLU_SUMMON_HP;
            battle.mobs.push(m);
          }
          showToast(`庄客第 ${b.pantuoluWaves} 波围攻！`);
          spawnFloater(b.x, b.y - 150, "庄客围攻！", false, true);
          SFX.bossIn();
        }
        // 盘陀路迷阵：迷雾 + 减速
        if (b.pantuoluFogActive > 0) {
          b.pantuoluFogActive -= dt;
        } else if (b.pantuoluFogTimer <= 0) {
          b.pantuoluFogTimer = PANTUOLU_FOG_INTERVAL;
          b.pantuoluFogActive = PANTUOLU_FOG_DURATION;
          p.slowTimer = PANTUOLU_FOG_DURATION;
          p.slowFactor = PANTUOLU_SLOW_FACTOR;
          showToast("栾廷玉布下盘陀路迷阵！迷雾中行动迟缓！");
          spawnFloater(b.x, b.y - 150, "盘陀路迷阵！", false, true);
          SFX.bossIn();
        }
        // 长枪突刺
        if (b.pantuoluLunging > 0) {
          b.pantuoluLunging -= dt;
          b.x += b.pantuoluLungeDir * PANTUOLU_LUNGE_SPEED * dt;
          b.x = Math.max(40, Math.min(battleCanvas.width - 40, b.x));
          if (boxesOverlap(b.x, BOSS_BODY_HALF, p.x, PLAYER_BODY_HALF)) {
            p.hp -= PANTUOLU_LUNGE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${PANTUOLU_LUNGE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            p.knockbackVx = (p.x >= b.x ? 1 : -1) * 480;
            p.knockback = 0.4;
            p.vy = -480;
            p.jumping = false;
            b.pantuoluLunging = 0;
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        } else if (b.pantuoluLungeTimer <= 0) {
          b.pantuoluLungeTimer = PANTUOLU_LUNGE_INTERVAL;
          b.pantuoluLungeDir = p.x > b.x ? 1 : -1;
          b.pantuoluLunging = 0.5;
          showToast("栾廷玉长枪突刺！注意拉开距离！");
          spawnFloater(b.x, b.y - 150, "长枪突刺！", false, true);
          SFX.bossIn();
        }
      }

      // —— 燕青打擂：擂台相扑（抓取投摔 + 泰山压顶 + 观众助威）——
      function updateLeitai(dt, b, p) {
        b.leitaiThrowTimer -= dt;
        b.leitaiSlamTimer -= dt;
        b.leitaiCheerTimer -= dt;
        // 抓取投摔：蓄力后若玩家仍在范围内则结算（跑出即空抓）
        if (b.leitaiThrowWindup > 0) {
          b.leitaiThrowWindup -= dt;
          if (b.leitaiThrowWindup <= 0) {
            b.leitaiThrowWindup = 0;
            if (Math.abs(p.x - b.leitaiThrowTargetX) <= 160) {
              p.hp -= LEITAI_THROW_DAMAGE;
              SFX.hurt();
              spawnFloater(p.x, p.y - 60, `-${LEITAI_THROW_DAMAGE}`, false);
              spawnHitSpark(p.x, p.y - 40);
              p.knockbackVx = (p.x >= b.x ? 1 : -1) * 600;
              p.knockback = 0.55;
              p.vy = -640;
              p.jumping = false;
              if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
            }
          }
        } else if (b.leitaiThrowTimer <= 0) {
          b.leitaiThrowTimer = LEITAI_THROW_INTERVAL;
          b.leitaiThrowWindup = LEITAI_THROW_WINDUP;
          b.leitaiThrowTargetX = p.x;
          showToast("擎天柱任原抓取投摔！快拉开距离！");
          spawnFloater(b.x, b.y - 150, "抓取投摔！", false, true);
          SFX.bossIn();
        }
        // 泰山压顶：蓄力预警后大范围结算
        if (b.leitaiSlamming) {
          b.leitaiSlamWindup -= dt;
          if (b.leitaiSlamWindup <= 0) {
            b.leitaiSlamming = false;
            const dir = p.x > b.x ? 1 : -1;
            if (attackRangeHits(b.x, dir, BOSS_BODY_HALF, LEITAI_SLAM_RANGE, p.x, PLAYER_BODY_HALF)) {
              p.hp -= LEITAI_SLAM_DAMAGE;
              SFX.hurt();
              spawnFloater(p.x, p.y - 60, `-${LEITAI_SLAM_DAMAGE}`, false);
              spawnHitSpark(p.x, p.y - 40);
              p.knockbackVx = (p.x >= b.x ? 1 : -1) * 480;
              p.knockback = 0.4;
              p.vy = -560;
              p.jumping = false;
              if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
            }
          }
        } else if (b.leitaiSlamTimer <= 0) {
          b.leitaiSlamTimer = LEITAI_SLAM_INTERVAL;
          b.leitaiSlamming = true;
          b.leitaiSlamWindup = LEITAI_SLAM_WINDUP;
          showToast("擎天柱任原泰山压顶！快逃出范围！");
          spawnFloater(b.x, b.y - 150, "泰山压顶！", false, true);
          SFX.bossIn();
        }
        // 观众助威：间歇减速
        if (b.leitaiCheerActive > 0) {
          b.leitaiCheerActive -= dt;
        } else if (b.leitaiCheerTimer <= 0) {
          b.leitaiCheerTimer = LEITAI_CHEER_INTERVAL;
          b.leitaiCheerActive = LEITAI_CHEER_DURATION;
          p.slowTimer = LEITAI_CHEER_DURATION;
          p.slowFactor = LEITAI_CHEER_SLOW_FACTOR;
          showToast("观众齐声助威！气势压制，行动迟缓！");
          spawnFloater(b.x, b.y - 150, "观众助威！", false, true);
          SFX.bossIn();
        }
      }

      function endBattle(win) {
        battle.stage = win ? "victory" : "defeat";
        cancelAnimationFrame(battleAnimation);
        if (win) SFX.victory(); else SFX.defeat();
        const tag = document.getElementById("battle-result-tag");
        const title = document.getElementById("battle-result-title");
        const detail = document.getElementById("battle-result-detail");
        const stats = document.getElementById("battle-result-stats");
        if (win) {
          tag.textContent = "VICTORY";
          title.textContent = battle.config.clearTitle;
          detail.textContent = battle.config.clearDetail;
          if (battle.config.dialogue?.clear) showDialogue(battle.config.dialogue.clear);
          // —— 发放奖励 + 记录战绩 ——
          const record = grantBattleReward();
          stats.textContent = `击杀小怪 ${battle.mobsKilled} / ${MOB_COUNT}  ·  等级 Lv.${battle.player.level}  ·  用时 ${battle.elapsed.toFixed(1)}s`;
          detail.textContent = record.firstClear
            ? `首通！奖励 ${FIRST_CLEAR_COINS} 金币 · 最快用时 ${record.bestTime.toFixed(1)}s`
            : `通关！奖励 ${REPEAT_CLEAR_COINS} 金币 · 最快用时 ${record.bestTime.toFixed(1)}s`;
          // —— 下一副本入口 ——
          const nextBtn = document.getElementById("battle-next");
          const idx = SCENARIOS.findIndex(s => s.id === battle.scenarioId);
          const next = idx >= 0 && idx + 1 < SCENARIOS.length ? SCENARIOS[idx + 1] : null;
          if (next) {
            nextBtn.textContent = `➤ 进入下一副本 · ${next.name}`;
            nextBtn.hidden = false;
            // 动态绑定：点击直接进入下一副本
            nextBtn.onclick = () => { battle = null; startScenario(next.id); };
          } else {
            nextBtn.hidden = true;
          }
        } else {
          tag.textContent = "DEFEAT";
          title.textContent = battle.config.defeatTitle;
          detail.textContent = "重整旗鼓，再战一回。";
          if (battle.config.dialogue?.defeat) showDialogue(battle.config.dialogue.defeat);
          stats.textContent = `击杀小怪 ${battle.mobsKilled} / ${MOB_COUNT}  ·  等级 Lv.${battle.player.level}`;
          document.getElementById("battle-next").hidden = true;
        }
        document.getElementById("battle-overlay").classList.add("show");
      }

      // 通关奖励 + 战绩记录（写入本地存档，并尝试同步云端）
      function grantBattleReward() {
        const scenarioId = battle.scenarioId;
        const rec = save.battles[scenarioId] || { clears: 0, bestTime: Infinity };
        const firstClear = rec.clears === 0;
        const elapsed = battle.elapsed;
        rec.clears += 1;
        rec.bestTime = Math.min(rec.bestTime, elapsed);
        save.battles[scenarioId] = rec;
        // 发金币（副本金币独立，与跑酷金币互不影响）
        const reward = firstClear ? FIRST_CLEAR_COINS : REPEAT_CLEAR_COINS;
        battleCoins += reward;
        persist();
        submitBattleRecord(scenarioId, rec.clears, rec.bestTime);
        return { firstClear, bestTime: rec.bestTime, reward };
      }

      // 提交副本战绩到云端（失败静默，不影响本地）
      async function submitBattleRecord(scenarioId, clears, bestTime) {
        if (!cloud) return;
        try {
          // 复用 leaderboard 的 RPC 思路：这里用 battle_record 表，若表不存在则静默失败
          await cloud.database.rpc("submit_battle_record", {
            p_name: (playerName || "跑者").trim() || "跑者",
            p_scenario: scenarioId,
            p_clears: clears,
            p_best_time: Math.round(bestTime * 10) / 10
          });
        } catch (err) {
          // 云端表未创建或网络失败时静默
        }
      }

      function updateBattleHud() {
        if (!battle) return;
        const p = battle.player;
        const pct = (v, m) => Math.max(0, Math.min(100, (v / m) * 100));
        const playerBar = document.getElementById("battle-player-hp");
        playerBar.style.width = pct(p.hp, p.maxHp) + "%";
        document.getElementById("battle-player-hp-text").textContent = `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`;
        const bossBar = document.getElementById("battle-boss-hp");
        bossBar.style.width = pct(battle.boss.hp, battle.boss.maxHp) + "%";
        // 狂暴时血条变亮红
        bossBar.style.background = battle.boss.enraged ? "#ff3c28" : "";
        document.getElementById("battle-boss-hp-text").textContent = `${Math.max(0, Math.ceil(battle.boss.hp))} / ${battle.boss.maxHp}`;
        document.getElementById("battle-level").textContent = `Lv.${p.level}`;
        document.getElementById("battle-kills").textContent = `${battle.mobsKilled} / ${MOB_COUNT}`;
        document.getElementById("battle-atk").textContent = p.attack;
        document.getElementById("battle-crit").textContent = `${(p.critRate * 100).toFixed(1)}%`;
        document.getElementById("battle-critdmg").textContent = p.critDamage;
        updateSkillBar();
      }

      // 技能栏：两个技能按钮，显示名称 + 冷却剩余
      let skillBarHero = null;
      function updateSkillBar() {
        const bar = document.getElementById("skill-bar");
        if (!bar) return;
        const skills = getHeroSkills();
        const p = battle.player;
        if (skillBarHero !== battle.scenarioId) {
          skillBarHero = battle.scenarioId;
          bar.replaceChildren();
          skills.forEach((sk, i) => {
            const btn = document.createElement("button");
            btn.className = "skill-btn";
            btn.setAttribute("data-skill-index", i);
            const keyEl = document.createElement("span"); keyEl.className = "skill-key"; keyEl.textContent = sk.key;
            const nameEl = document.createElement("span"); nameEl.className = "skill-name"; nameEl.textContent = sk.name;
            const cdEl = document.createElement("span"); cdEl.className = "skill-cd";
            btn.appendChild(keyEl); btn.appendChild(nameEl); btn.appendChild(cdEl);
            btn.title = sk.desc;
            btn._skillCdEl = cdEl;
            btn.addEventListener("click", () => castSkill(i));
            bar.appendChild(btn);
          });
        }
        const btns = bar.children;
        skills.forEach((sk, i) => {
          const btn = btns[i];
          if (!btn) return;
          const cd = p.skillCd[i];
          const cdEl = btn._skillCdEl;
          if (cd > 0) {
            btn.classList.add("cooling");
            cdEl.textContent = cd.toFixed(1) + "s";
          } else {
            btn.classList.remove("cooling");
            cdEl.textContent = "";
          }
        });
      }

      function spawnFloater(x, y, text, crit, levelUp) {
        battle.floaters.push({ x, y, text, crit, levelUp, life: 0.9 });
      }
      function spawnSlash(fromX, toX, crit) {
        battle.particles.push({ x: fromX, y: battle.player.y - 50, targetX: toX, life: 0.16, crit, kind: "slash" });
      }
      function spawnHitSpark(x, y) {
        for (let i = 0; i < 8; i++) battle.particles.push({ x, y, vx: (Math.random() - .5) * 180, vy: -Math.random() * 140, life: .4, color: "#fff0aa", kind: "spark" });
      }

      function battleFrame(now) {
        if (!battle) return;
        if (battle.stage === "victory" || battle.stage === "defeat") return;
        const dt = Math.min((now - battleLastFrame) / 1000, .05);
        battleLastFrame = now;
        battle.elapsed += dt;
        updateBattle(dt);
        drawBattle();
        updateBattleHud();
        battleAnimation = requestAnimationFrame(battleFrame);
      }

      function updateBattle(dt) {
        const p = battle.player;
        // 无敌帧回滚：若本帧处于龙胆无敌状态，帧末抵消所有受到的伤害
        const hpBefore = p.hp;
        // 击飞状态：被骑兵撞飞，短暂失控（水平被强制后退 + 垂直浮空）
        // 落地判定独立于水平击退时长：只要仍悬空，就持续受重力下落，直到回到地面才算落地
        if (p.knockback > 0) {
          p.knockback -= dt;
          p.x += p.knockbackVx * dt;                    // 水平击退
          p.x = Math.max(40, Math.min(canvas.width - 40, p.x));
          // 垂直浮空（击飞抛向空中）
          p.vy += GRAVITY * dt;
          p.y += p.vy * dt;
          if (p.y >= BATTLE_GROUND) { p.y = BATTLE_GROUND; p.vy = 0; p.knockback = 0; p.knockbackVx = 0; }
          else if (p.knockback <= 0) { p.knockbackVx = 0; }
        } else if (p.y < BATTLE_GROUND) {
          // 兜底：若因历史击飞残留导致仍悬空（y 未回到地面），继续受重力下落直到落地
          p.vy += GRAVITY * dt;
          p.y += p.vy * dt;
          if (p.y >= BATTLE_GROUND) { p.y = BATTLE_GROUND; p.vy = 0; p.jumping = false; }
        } else {
          // 玩家移动：挥刀时仍可移动
          if (p.slowTimer > 0) p.slowTimer -= dt;
          const playerSlowFactor = p.slowTimer > 0 ? (p.slowFactor || 1) : 1;
          p.x += p.moveDir * MOVE_SPEED * playerSlowFactor * dt;
          p.x = Math.max(40, Math.min(canvas.width - 40, p.x));
          // 跳跃物理：空中受重力，落地回地面
          if (p.jumping) {
            p.vy += GRAVITY * dt;           // 重力
            p.y += p.vy * dt;               // 垂直位移（注意 canvas y 向下为正，向上为负）
            if (p.y >= BATTLE_GROUND) {     // 落地
              p.y = BATTLE_GROUND;
              p.vy = 0;
              p.jumping = false;
            }
          }
        }
        if (p.attackCooldown > 0) p.attackCooldown -= dt;
        if (p.attacking > 0) p.attacking -= dt;
        // 技能冷却 / 无敌 / 加攻 buff 计时
        if (p.skillCd[0] > 0) p.skillCd[0] -= dt;
        if (p.skillCd[1] > 0) p.skillCd[1] -= dt;
        if (p.invincible > 0) p.invincible -= dt;
        if (p.atkBuff > 0) p.atkBuff -= dt;
        updateClones(dt);

        // 三英 AI 队友（关羽、张飞）：跟随玩家 + 自动攻击敌人
        updateAllies(dt);

        // 小怪：陆续激活 + 移动 + 攻击（主角可自由穿过敌人，无硬碰撞阻挡）
        for (const m of battle.mobs) {
          if (!m.active) {
            if (battle.elapsed >= m.spawnAt) { m.active = true; m.x = 820 + Math.random() * 100; }
            else continue;
          }
          if (m.hp <= 0) continue;
          const dir = p.x > m.x ? 1 : -1;
          // 僵直倒计时
          if (m.stun > 0) m.stun -= dt;
          const stunned = m.stun > 0;
          // 减速倒计时（羽扇纶巾）
          if (m.slowTimer > 0) m.slowTimer -= dt;
          const slowFactor = m.slowTimer > 0 ? 0.5 : 1;
          // 小怪朝玩家靠近（僵直期间不能移动）
          if (!stunned) m.x += dir * m.speed * slowFactor * dt;
          if (m.attacking > 0) m.attacking -= dt;
          m.attackTimer -= dt;
          if (m.hitCooldown > 0) m.hitCooldown -= dt;
          // 僵直期间不能攻击（打断前摇与出招）
          if (stunned) continue;
          // 小怪近身攻击：先起手前摇（windup），前摇结束才扣血
          // 攻击区间 = 从身体中心向外延伸到手臂尖端，身体重合/贴脸也能命中
          const mobInRange = attackRangeHits(m.x, dir, MOB_BODY_HALF, MOB_ATTACK_REACH, p.x, PLAYER_BODY_HALF);
          if (m.windup > 0) {
            // 前摇进行中，倒计时
            m.windup -= dt;
            if (m.windup <= 0) {
              // 前摇结束：结算伤害（仍须在范围内）
              m.windup = 0;
              if (attackRangeHits(m.x, dir, MOB_BODY_HALF, MOB_ATTACK_REACH, p.x, PLAYER_BODY_HALF)) {
                m.attackTimer = m.attackCooldown;
                p.hp -= 15;
                SFX.hurt();
                spawnFloater(p.x, p.y - 60, "-15", false);
                spawnHitSpark(p.x, p.y - 40);
                if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
              }
            }
          } else if (mobInRange && m.attackTimer <= 0) {
            // 进入范围且冷却结束 → 起手前摇，暂不扣血
            m.windup = MOB_ATTACK_WINDUP;
            m.attacking = MOB_ATTACK_WINDUP;    // 前摇动画
          }
        }

        // Boss 攻击
        if (battle.stage === "boss" && battle.boss.hp > 0) {
          const b = battle.boss;
          // 僵直倒计时
          if (b.stun > 0) b.stun -= dt;
          const bStunned = b.stun > 0;
          b.attackTimer -= dt;
          if (b.hitCooldown > 0) b.hitCooldown -= dt;
          if (b.attacking > 0) b.attacking -= dt;
          // Boss 缓慢靠近玩家（僵直期间不能移动）；持续追击直到贴近，避免"卡在远处打不到"
          // 狂暴后移速提升
          const dir = p.x > b.x ? 1 : -1;
          if (b.slowTimer > 0) b.slowTimer -= dt;
          const bossSlowFactor = b.slowTimer > 0 ? (b.slowFactor || 0.5) : 1;
          const bossSpeed = (b.enraged ? Math.max(b.baseSpeed, BOSS_ENRAGE_SPEED) : b.baseSpeed) * bossSlowFactor;
          if (!bStunned && Math.abs(b.x - p.x) > BOSS_BODY_HALF + PLAYER_BODY_HALF + 20) b.x += dir * bossSpeed * dt;
          // 僵直期间不能攻击（打断前摇与出招）；否则正常起手/出招
          if (!bStunned) {
            // Boss 攻击：先起手前摇（windup），前摇结束才扣血
            // 攻击区间 = 从身体中心向外延伸到大刀尖端，身体重合/贴脸也能命中
            const bossDamage = b.enraged ? b.baseDamage + BOSS_ENRAGE_DAMAGE : b.baseDamage;
            if (b.windup > 0) {
              b.windup -= dt;
              if (b.windup <= 0) {
                b.windup = 0;
                if (attackRangeHits(b.x, dir, BOSS_BODY_HALF, BOSS_ATTACK_REACH, p.x, PLAYER_BODY_HALF)) {
                  b.attackTimer = b.attackCooldown;
                  p.hp -= bossDamage;
                  SFX.hurt();
                  spawnFloater(p.x, p.y - 60, `-${bossDamage}`, false);
                  spawnHitSpark(p.x, p.y - 40);
                  if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
                }
              }
            } else if (attackRangeHits(b.x, dir, BOSS_BODY_HALF, BOSS_ATTACK_REACH, p.x, PLAYER_BODY_HALF) && b.attackTimer <= 0) {
              b.windup = BOSS_ATTACK_WINDUP;
              b.attacking = BOSS_ATTACK_WINDUP;   // Boss 攻击前摇动画
            }
          }
        }

        // 吕布狂暴阶段六能力释放 + 实体更新
        updateLvbuAbilities(dt);

        // 张郃狂暴：周期性召唤骑兵（多波冲锋，持续压制玩家）
        if (battle.stage === "boss" && battle.config.enrageType === "cavalry" && battle.boss.enraged && battle.boss.hp > 0) {
          if (battle.boss.cavalryTimer > 0) {
            battle.boss.cavalryTimer -= dt;
            if (battle.boss.cavalryTimer <= 0 && battle.boss.cavalryWaves < CAVALRY_MAX_WAVES) {
              battle.boss.cavalryWaves++;
              battle.boss.cavalryTimer = CAVALRY_WAVE_INTERVAL;
              spawnCavalry();
              spawnFloater(battle.boss.x, battle.boss.y - 140, "骑兵冲锋！", false, true);
            }
          }
        }

        // 骑兵冲锋（张郃狂暴召唤）：从右向左横穿，撞击玩家将其击飞（击退+浮空）
        for (const c of battle.cavalry) {
          c.x -= CAVALRY_SPEED * dt;
          // 与玩家碰撞（骑兵身体盒与玩家身体盒重叠且未撞击过）
          if (!c.hitPlayer && boxesOverlap(c.x, CAVALRY_HALF, p.x, PLAYER_BODY_HALF) && Math.abs(c.y - p.y) < 50) {
            c.hitPlayer = true;
            p.hp -= CAVALRY_DAMAGE;
            // 击飞：向后击退 + 抛向空中（短暂失控）
            const knockDir = (p.x >= c.x) ? 1 : -1;      // 玩家在骑兵右侧则向右击退，否则向左
            p.knockbackVx = knockDir * CAVALRY_KNOCKBACK_VX;
            p.knockback = CAVALRY_KNOCKBACK_TIME;
            p.vy = CAVALRY_KNOCKBACK_VY;
            p.jumping = false;                           // 击飞接管跳跃状态
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${CAVALRY_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
        }
        // 移除已出屏幕左侧的骑兵
        battle.cavalry = battle.cavalry.filter(c => c.x > -80);

        // —— 新 Boss 专属狂暴机制更新 ——
        updateNewBossMechanics(dt);

        // 震地波更新（吕布）：从 Boss 向两侧扩散，触地玩家/队友受伤（跳跃可躲避）
        for (const sw of battle.boss.shockwaves) {
          sw.x += sw.dir * SHOCKWAVE_SPEED * dt;
          sw.r += SHOCKWAVE_SPEED * dt;
          const onGround = (obj) => !obj.jumping && Math.abs((obj.y || BATTLE_GROUND) - BATTLE_GROUND) < 8;
          // 命中玩家
          if (onGround(p) && boxesOverlap(sw.x, 14, p.x, PLAYER_BODY_HALF)) {
            p.hp -= SHOCKWAVE_DAMAGE;
            SFX.hurt();
            spawnFloater(p.x, p.y - 60, `-${SHOCKWAVE_DAMAGE}`, false);
            spawnHitSpark(p.x, p.y - 40);
            lifesteal(battle.boss, SHOCKWAVE_DAMAGE);
            if (p.hp <= 0) { p.hp = 0; endBattle(false); return; }
          }
          // 命中队友
          for (const a of battle.allies) {
            if (a.hp <= 0) continue;
            if (onGround(a) && boxesOverlap(sw.x, 14, a.x, PLAYER_BODY_HALF)) {
              a.hp -= SHOCKWAVE_DAMAGE;
              spawnFloater(a.x, BATTLE_GROUND - 60, `-${SHOCKWAVE_DAMAGE}`, false);
              if (a.hp <= 0) { a.hp = 0; spawnFloater(a.x, BATTLE_GROUND - 90, `${a.name} 阵亡`, false, true); }
            }
          }
        }
        battle.boss.shockwaves = battle.boss.shockwaves.filter(sw => sw.x > -100 && sw.x < canvas.width + 100);

        // 赤兔马冲锋更新（吕布）：从右向左横穿，撞飞三英
        for (const c of battle.boss.chitu) {
          c.x -= CHITU_SPEED * dt;
          const targets = [p, ...battle.allies.filter(a => a.hp > 0)];
          for (const t of targets) {
            if (c.hit.includes(t)) continue;
            if (boxesOverlap(c.x, 26, t.x, PLAYER_BODY_HALF) && Math.abs((t.y || BATTLE_GROUND) - BATTLE_GROUND) < 50) {
              c.hit.push(t);
              t.hp -= CHITU_DAMAGE;
              SFX.hurt();
              const kd = t.x >= c.x ? 1 : -1;
              t.knockbackVx = kd * 460;
              t.knockback = 0.45;
              t.vy = -560;
              t.jumping = false;
              spawnFloater(t.x, (t.y || BATTLE_GROUND) - 60, `-${CHITU_DAMAGE}`, false);
              spawnHitSpark(t.x, (t.y || BATTLE_GROUND) - 40);
              lifesteal(battle.boss, CHITU_DAMAGE);
              if (t === p && p.hp <= 0) { p.hp = 0; endBattle(false); return; }
            }
          }
        }
        battle.boss.chitu = battle.boss.chitu.filter(c => c.x > -120);

        // 粒子与飘字更新
        for (const pt of battle.particles) {
          if (pt.kind === "spark") { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt; }
          else if (pt.kind === "flame") { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy -= 60 * dt; }
          else if (pt.kind === "ring") { pt.r += pt.vr * dt; }
          else if (pt.kind === "beam") { pt.h += pt.vh * dt; }
          else if (pt.kind === "glow") { pt.y += pt.vy * dt; }
          pt.life -= dt;
        }
        battle.particles = battle.particles.filter(pt => pt.life > 0);
        for (const f of battle.floaters) { f.y -= 26 * dt; f.life -= dt; }
        battle.floaters = battle.floaters.filter(f => f.life > 0);

        // 无敌回滚：龙胆状态期间受伤，本帧伤害全部抵消
        if (p.invincible > 0 && p.hp < hpBefore) p.hp = hpBefore;
      }
