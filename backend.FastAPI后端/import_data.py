import asyncio
from app.database import engine, Base, async_session
from app.models import News, Policy, Tag, NewsTag, PolicyTag
from datetime import datetime
from sqlalchemy import select

async def import_data():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as db:
        tags_map = {}
        tag_names = ["人工智能", "量子计算", "芯片半导体", "新能源", "脑机接口", "航天航空", "生物技术", "6G通信", "机器人", "核聚变", "材料科学", "深海探测", "卫星互联网", "新能源汽车", "基础科学"]
        for t in tag_names:
            result = await db.execute(select(Tag).where(Tag.name == t))
            existing = result.scalar_one_or_none()
            if existing:
                tags_map[t] = existing.id
            else:
                tag = Tag(name=t)
                db.add(tag)
                await db.flush()
                tags_map[t] = tag.id
        await db.commit()

        news_list = [
            {"title": "DeepSeek-R1大模型震撼发布：低成本高性能颠覆全球AI格局", "summary": "2025年1月，深度求索（DeepSeek）公司推出新一代推理大模型R1，在性能比肩OpenAI o1的同时实现超低训练成本并全面开源，被誉为'神秘的东方魔法'。该模型打破'堆算力、拼资金和数据'的传统路径，通过算法优化与工程创新在有限算力条件下达到顶尖性能。", "source": "新华社", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=6fee9bfe4ff81c62ee86c7dbeef4b317", "published_at": "2025-01-20", "tags": ["人工智能"]},
            {"title": "中国\"人造太阳\"EAST创造亿度千秒世界纪录", "summary": "2025年1月20日，全超导托卡马克核聚变实验装置（EAST）在安徽合肥首次完成1亿摄氏度1066秒高质量等离子体运行，创核聚变稳态运行世界纪录，标志着我国聚变能源研究从基础科学迈向工程实践的重大跨越。十余年来EAST历经15万多次实验终获突破。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-01-20", "tags": ["核聚变"]},
            {"title": "\"祖冲之三号\"超导量子计算原型机刷新世界纪录", "summary": "中国科学技术大学潘建伟团队成功构建105比特超导量子计算原型机\"祖冲之三号\"，处理量子随机线路采样问题的速度比目前国际最快超级计算机快千万亿倍。9月更首次在超导体系中实现量子纠错\"盈亏平衡点\"，扫除通向实用化量子计算机的根本性疑虑。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-03-03", "tags": ["量子计算"]},
            {"title": "嫦娥六号月球背面样品研究成果发布：首次揭开月背演化历史", "summary": "2025年7月9日，中国科学院发布嫦娥六号月球样品系列研究成果，4项成果分别揭示月背岩浆活动、月球古磁场、月幔水含量及月幔演化特征，取得多个首创性关键进展，首次为人类揭开月球背面的演化历史。此前科学界对月背认识主要基于遥感研究。", "source": "新华网", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=6fee9bfe4ff81c62ee86c7dbeef4b317", "published_at": "2025-07-09", "tags": ["航天航空"]},
            {"title": "\"北脑一号\"无线植入式脑机接口完成首批人体临床试验", "summary": "2025年3月20日，我国发布全球首例无线植入式中文语言脑机接口\"北脑一号\"，由北京脑科学与类脑研究所研制，成功帮助渐冻症失语患者重建交流能力。设备有效通道数达98%以上，患者可隔空操控计算机和机械臂，高位截瘫患者实现意念操控外部设备。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-03-20", "tags": ["脑机接口", "生物技术"]},
            {"title": "钍基熔盐实验堆建成：中国核能科技全新突破", "summary": "2025年11月1日，中国科学院上海应用物理研究所牵头建成的2MWt液态燃料钍基熔盐实验堆首次实现钍铀核燃料转换，成为目前国际上唯一运行并实现钍燃料入堆的熔盐堆。钍资源储量约为铀的3-4倍，产生的长寿命核废料大幅减少，巩固了我国在国际熔盐堆领域的引领地位。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-11-01", "tags": ["新能源", "核聚变"]},
            {"title": "中国肝癌AI预测系统登《自然》杂志封面，准确率达82.2%", "summary": "中国科学技术大学孙成研究组开发的高精度AI诊断工具，首创空间免疫评分技术，仅需常规HE染色病理切片即可在12分钟内完成肝细胞癌复发风险预测，准确率达82.2%。该成果发表于《自然》并被选为封面文章，这是《自然》创刊156年来首篇以\"计算肿瘤免疫学\"为主题的封面论文。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-03-13", "tags": ["人工智能", "生物技术"]},
            {"title": "复旦团队发现帕金森病原始创新靶点FAM171A2", "summary": "复旦大学郁金泰团队联合中科院生物化学交叉中心刘聪团队，在国际上首次揭示功能未知基因FAM171A2是促进帕金森病发生发展的关键分子，并筛选出具有潜在治疗价值的小分子化合物，相关研究2025年2月21日发表于《科学》杂志，为数百万患者带来新希望。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-02-21", "tags": ["生物技术"]},
            {"title": "全球首个人形机器人半程马拉松北京开跑", "summary": "2025年4月19日，全球首个人形机器人半程马拉松赛事在北京鸣枪，来自全国各地的20支人形机器人参赛队伍同场竞技。\"天工Ultra\"人形智能机器人最终以2小时40分42秒的成绩夺冠，成为全球首个完成半程马拉松的人形机器人，微博阅读量近3000万。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-04-19", "tags": ["机器人", "人工智能"]},
            {"title": "福建舰入列：中国海军开启三航母时代", "summary": "2025年11月5日，我国第一艘电磁弹射型航空母舰福建舰入列授旗仪式在海南三亚某军港举行。福建舰的入列标志着中国海军正式开启\"电磁弹射\"时代和\"三航母时代\"，是我国海军建设的重大里程碑事件。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-11-05", "tags": ["航天航空"]},
            {"title": "江门中微子实验正式运行：测出中微子振荡关键参数", "summary": "2025年8月，位于广东的江门中微子实验（JUNO）正式运行并于11月发布首个物理成果，测出中微子振荡的2个关键参数，测量精度较此前国际最高水平提升1.5至1.8倍，是目前最高精度。中微子被称为\"幽灵粒子\"，其质量起源与重大宇宙学问题密切相关。", "source": "新华网", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=6fee9bfe4ff81c62ee86c7dbeef4b317", "published_at": "2025-08-15", "tags": ["基础科学"]},
            {"title": "中国科学家首次实现大面积二维金属材料制备", "summary": "中国科学院物理研究所科研团队在国际上首次实现大面积二维金属材料制备，创造出单原子层超薄金属，厚度仅为头发丝直径的二十万分之一，有望开创二维金属研究新领域。相关研究成果3月在线发表于《自然》杂志，12月入选《物理世界》年度十大科学突破榜单。", "source": "新华网", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=6fee9bfe4ff81c62ee86c7dbeef4b317", "published_at": "2025-03-10", "tags": ["材料科学"]},
            {"title": "国产大飞机C919安全载客量突破300万人次", "summary": "截至2025年，国产大型客机C919的安全载客量已突破300万人次，打破了西方在该领域的长期垄断。C919的成功商业化运营标志着中国在民用航空制造领域迈入世界第一梯队，是中国高端制造业自主创新的标志性成就。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-06-15", "tags": ["航天航空"]},
            {"title": "\"奋斗者\"号完成北极密集冰区载人深潜科考", "summary": "\"奋斗者\"号载人潜水器在海冰覆盖率大于80%的北冰洋完成了我国首次北极密集冰区载人深潜科考任务。科研人员在海平面9000米以下的千岛-堪察加海沟发现了地球最深的动物生态系统，这是人类对北极深海环境的重大探索突破。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-07-20", "tags": ["深海探测"]},
            {"title": "雅鲁藏布江下游水电工程开工建设，规模相当于3个三峡", "summary": "2025年7月19日，雅鲁藏布江下游水电工程正式开工。作为全球瞩目的超级能源工程之一，其规模相当于3座三峡水电站。工程建成后每年可提供近3000亿千瓦时清洁可再生零碳电力，足以满足逾3亿人年度用电需求。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-07-19", "tags": ["新能源"]},
            {"title": "神经拟态类脑计算机\"悟空\"问世：神经元数量接近猕猴大脑", "summary": "2025年8月2日，新一代神经拟态类脑计算机Darwin Monkey（简称\"悟空\"）发布，支持的脉冲神经元规模超过20亿，神经突触超过千亿，神经元数量已接近猕猴大脑规模。这是国际上首台神经元规模超过20亿的基于专用神经拟态芯片的类脑计算机。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-08-02", "tags": ["人工智能", "脑机接口"]},
            {"title": "中国量子密码实现\"双重加密\"技术突破", "summary": "2025年5月，全球首个融合量子密钥分发（QKD）和后量子加密算法（PQC）的分布式密码体系在中国发布。同时，全球首例基于融合QKD和PQC的分布式密码系统的跨域量子密信电话横跨超1000公里成功接通，有望重塑国际通信安全边界。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-05-15", "tags": ["量子计算", "6G通信"]},
            {"title": "我国6G核心技术突破300余项，标准专利全球占比42%", "summary": "面向6G通信\"太赫兹频段全域覆盖、多频段智能协同、通感算一体融合\"的需求，我国科学家成功研制出超宽带光电融合集成系统，首次实现0.1至10 THz频段覆盖。截至目前，我国300余项6G核心技术实现突破，标准专利全球占比42%，继续领跑世界。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-09-10", "tags": ["6G通信"]},
            {"title": "北大团队开发新型零碳制氢技术取得重大突破", "summary": "北京大学教授马丁团队及合作者在零碳制氢领域取得重大突破，开发出新型高效制氢催化剂及工艺路线，显著降低了绿氢生产成本。该技术有望推动氢能产业规模化发展，为实现碳达峰碳中和目标提供重要技术支撑，入选两院院士评选2025年中国十大科技进展。", "source": "央视网", "source_url": "https://news.cctv.cn/2026/01/27/ARTI74Su9lSimnm9NQLtIETg260126.shtml", "published_at": "2025-05-20", "tags": ["新能源"]},
            {"title": "中国卫星互联网建设步入快车道，低轨星座加速部署", "summary": "2025年以来，我国卫星互联网建设步入快车道，低轨卫星星座加快部署，部分星座已发射超百颗通信卫星。随着手机直连卫星、低轨卫星组网等技术成熟，卫星互联网应用场景正从传统行业应用向大众消费拓展，天通卫星已为大众智能手机提供语音短信服务。", "source": "新华网", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=21fca1e529d0e2ef138199a1d144f92d", "published_at": "2025-10-15", "tags": ["卫星互联网", "6G通信"]},
            {"title": "中国新能源汽车年产量突破1300万辆，连续十年全球第一", "summary": "2025年中国新能源汽车年产量突破1300万辆，继续保持全球领先地位。赛力斯超级工厂内1600台智能设备和3000台机器人配合完成新能源汽车组装制造，展现了中国新能源汽车产业的高度智能化水平。电池、电机、电控等核心零部件国产化率持续提升。", "source": "中国政府网", "source_url": "https://www.gov.cn/gongbao/2025/issue_11946/202503/content_7015861.html", "published_at": "2025-12-10", "tags": ["新能源汽车"]},
            {"title": "\"深地塔科1井\"钻至地下10910米，亚洲第一垂深井诞生", "summary": "塔里木油田\"深地塔科1井\"钻至地下10910米，成为亚洲第一、世界第二垂深井。这一突破标志着我国深地探测技术达到国际领先水平，对于探索地球深部结构、寻找深层油气资源具有重大战略意义，彰显了中国在极端工程领域的综合实力。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-04-25", "tags": ["基础科学"]},
            {"title": "\"天问二号\"探测器启程：中国首次小行星探测与采样返回", "summary": "\"天问二号\"探测器奔向苍穹，开启我国首次小行星探测与采样返回之旅。这标志着中国深空探测能力迈上新台阶，继月球探测和火星探测之后，中国航天将触角延伸至小行星领域，为未来小行星资源利用和行星防御奠定技术基础。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-05-15", "tags": ["航天航空"]},
            {"title": "2025全球工业互联网大会：人形机器人成最大亮点", "summary": "在2025全球工业互联网大会上，各类人形机器人集中亮相，展示了中国在人形机器人研发和产业化方面的最新进展。从工厂装配到服务场景，人形机器人正在加速融入各行各业，成为推动智能制造和服务升级的重要力量。", "source": "新华社", "source_url": "https://app.xinhuanet.com/news/article.html?articleId=6fee9bfe4ff81c62ee86c7dbeef4b317", "published_at": "2025-09-05", "tags": ["机器人", "人工智能"]},
            {"title": "首个全国科普月成功举办：50余万场活动掀起科普热潮", "summary": "2025年9月，首个全国科普月成功举办，主题为\"科技改变生活 创新赢得未来\"。全国各地共组织各类重点科普活动50余万场，数百位院士领衔，300余万名科技工作者踊跃参与，在全国范围内掀起广覆盖、高质量的科普热潮，全民科学素养持续提升。", "source": "经济日报", "source_url": "http://www.ce.cn/xwzx/gnsz/gdxw/202601/t20260130_2740513.shtml", "published_at": "2025-09-30", "tags": []},
            {"title": "中国AI产业增速24%，向1.2万亿元规模迈进", "summary": "最新数据显示，2025年中国人工智能产业正以24%的增速向1.2万亿元规模迈进。以人工智能为代表的新兴技术已成为产业变革的核心引擎，技术突破正加速转化为生产力。从智能手机AI助手到智能工厂，人工智能正在深度融入社会生活的方方面面。", "source": "科普中国网", "source_url": "http://www.kepu.gov.cn/newspaper/2025-12/26/content_453411.html", "published_at": "2025-11-20", "tags": ["人工智能"]},
        ]

        for n in news_list:
            news = News(
                title=n["title"],
                summary=n["summary"],
                source=n["source"],
                source_url=n["source_url"],
                published_at=datetime.strptime(n["published_at"], "%Y-%m-%d"),
            )
            db.add(news)
            await db.flush()
            for tag_name in n.get("tags", []):
                if tag_name in tags_map:
                    nt = NewsTag(news_id=news.id, tag_id=tags_map[tag_name])
                    db.add(nt)
        await db.commit()
        print(f"Imported {len(news_list)} news")

        policy_list = [
            {
                "title": "国务院关于深入实施\"人工智能+\"行动的意见",
                "document_number": "国发〔2025〕11号",
                "issuing_authority": "国务院",
                "category": "人工智能政策",
                "source_url": "https://www.gov.cn/gongbao/2025/issue_12266/202509/content_7039598.html",
                "published_at": "2025-08-26",
                "summary": "国务院于2025年8月26日印发，提出加快实施6大重点行动（人工智能+科学技术、产业发展、消费提质、民生福祉、治理能力、全球合作），强化8项基础支撑能力。目标到2027年AI与6大重点领域深度融合，到2030年全面赋能高质量发展，到2035年全面步入智能经济社会发展新阶段。",
                "tags": ["人工智能"]
            },
            {
                "title": "中共中央关于制定国民经济和社会发展第十五个五年规划的建议",
                "document_number": "",
                "issuing_authority": "中共中央",
                "category": "国家发展规划",
                "source_url": "https://www.gov.cn/zhengce/202511/content_7046896.htm",
                "published_at": "2025-11-03",
                "summary": "明确提出\"加快高水平科技自立自强\"，并将\"科技自立自强水平大幅提高\"列入十五五时期主要目标。《建议》中46次提到\"科技\"，61次提及\"创新\"，6次提到\"新质生产力\"。部署加强原始创新和关键核心技术攻关，全链条推动集成电路、工业母机、高端仪器等领域取得决定性突破。",
                "tags": ["人工智能", "芯片半导体", "量子计算"]
            },
            {
                "title": "加快构建科技金融体制 有力支撑高水平科技自立自强的若干政策举措",
                "document_number": "",
                "issuing_authority": "科技部等七部门",
                "category": "科技金融政策",
                "source_url": "https://most.gov.cn/kjbgz/202505/t20250514_193574.html",
                "published_at": "2025-05-14",
                "summary": "科技部、央行、金融监管总局、证监会、发改委、财政部、国资委联合发布，聚焦创业投资、货币信贷、资本市场、科技保险支持科技创新等七个方面，凝练了15项科技金融政策举措。旨在构建与科技型企业全生命周期融资需求相适应的多元化、接力式金融服务体系。",
                "tags": []
            },
            {
                "title": "中华人民共和国科学技术普及法（2024年修订）",
                "document_number": "主席令",
                "issuing_authority": "全国人民代表大会常务委员会",
                "category": "科技法律",
                "source_url": "https://www.most.gov.cn/satp/",
                "published_at": "2024-12-26",
                "summary": "2024年修订版科学技术普及法，进一步强化了全社会科普责任，明确政府、学校、媒体、企业等各方在科普工作中的职责，完善科普资源供给和保障机制，推动形成社会化科普工作格局，提升全民科学素质。",
                "tags": []
            },
            {
                "title": "国家科学技术奖励条例（第四次修订）",
                "document_number": "国务院令第782号",
                "issuing_authority": "国务院",
                "category": "科技奖励制度",
                "source_url": "https://www.most.gov.cn/satp/",
                "published_at": "2024-05-31",
                "summary": "2024年第五次修订的国家科学技术奖励条例，进一步完善科技奖励制度，优化评审机制，加大对青年科技人才和创新团队的激励力度，强化奖励的学术性和荣誉性导向，激发科技工作者创新活力。",
                "tags": []
            },
            {
                "title": "关于加快推动科技保险高质量发展 有力支撑高水平科技自立自强的若干意见",
                "document_number": "",
                "issuing_authority": "科技部、金融监管总局、工信部、国家知识产权局",
                "category": "科技金融政策",
                "source_url": "https://most.gov.cn/satp/",
                "published_at": "2026-03-02",
                "summary": "四部门联合发布，制定科技保险高质量发展的意见，探索以共保体方式开展重点领域科技保险风险保障，开展重大技术攻关风险分散机制试点，鼓励保险资金参与国家重大科技任务，发挥科技保险支持创新的减震器和稳定器作用。",
                "tags": []
            },
        ]

        for p in policy_list:
            policy = Policy(
                title=p["title"],
                document_number=p["document_number"],
                issuing_authority=p["issuing_authority"],
                category=p["category"],
                source_url=p["source_url"],
                published_at=datetime.strptime(p["published_at"], "%Y-%m-%d"),
                content=p["summary"],
            )
            db.add(policy)
            await db.flush()
            for tag_name in p.get("tags", []):
                if tag_name in tags_map:
                    pt = PolicyTag(policy_id=policy.id, tag_id=tags_map[tag_name])
                    db.add(pt)
        await db.commit()
        print(f"Imported {len(policy_list)} policies")
        print("All done!")

asyncio.run(import_data())
