// 외국어 메뉴 이름과 한 줄 설명.
// 줄 형식: slug|영어 한 줄|중국어 이름|일본어 이름|태국어 이름|베트남어 이름|러시아어 이름  (영어 이름은 menu.mjs 의 en)
const T = `
almond-tuile|Paper-thin French almond wafers baked until lacy and crisp.|杏仁瓦片酥|アーモンドチュイール|ทุยล์อัลมอนด์|Bánh ngói hạnh nhân|Миндальные тюиль
fudge-brownie|A dense, chocolate-heavy brownie that sticks to your teeth.|浓郁布朗尼|ファッジブラウニー|ฟัดจ์บราวนี่|Bánh brownie fudge|Фадж-брауни
castella|A sponge cake raised only by whipped eggs, soft and springy.|长崎蛋糕|カステラ|คาสเทลล่า|Bánh castella|Кастелла
injeolmi|Korean pounded glutinous rice cake coated in roasted soybean powder.|黄豆粉年糕（Injeolmi）|インジョルミ（きな粉餅）|อินจอลมี ต๊อกโรยผงถั่วคั่ว|Injeolmi – bánh gạo nếp phủ bột đậu rang|Инджольми — рисовый тток в соевой муке
strawberry-millefeuille|Layers of puff pastry, cream and fresh strawberries.|草莓千层酥|いちごのミルフィーユ|มิลเฟยสตรอว์เบอร์รี|Mille-feuille dâu tây|Клубничный мильфей
strawberry-shortcake|Sponge, whipped cream and strawberries – the classic winter cake in Korea and Japan.|草莓奶油蛋糕|いちごのショートケーキ|สตรอว์เบอร์รีชอร์ตเค้ก|Bánh kem dâu tây|Клубничный бисквитный торт
strawberry-daifuku|A whole strawberry and red bean paste wrapped in soft mochi.|草莓大福|いちご大福|ไดฟุกุสตรอว์เบอร์รี|Daifuku dâu tây|Клубничный дайфуку
yuja-curd-tart|A tart filled with curd made from Korean yuja (yuzu), in season in early winter.|柚子凝乳挞|ゆずカードタルト|ทาร์ตยูจาเคิร์ด|Tart kem yuja (thanh yên Hàn)|Тарт с курдом из юдзу
dubai-chocolate|A chocolate bar filled with pistachio cream and crisp kadayif pastry.|迪拜巧克力|ドバイチョコレート|ช็อกโกแลตดูไบ|Sô-cô-la Dubai|Дубайский шоколад
kunefe|Shredded kadayif pastry baked around stretchy cheese and soaked in syrup.|库纳法|キュネフェ|คูเนเฟ|Künefe|Кюнефе
mizu-shingen-mochi|A clear “raindrop” jelly served with roasted soybean flour and dark syrup.|水信玄饼|水信玄餅|มิซุชินเก็นโมจิ|Mizu shingen mochi (bánh giọt nước)|Мидзу сингэн моти
cassata|Sicilian sponge and ricotta cake wrapped in marzipan and candied fruit.|西西里卡萨塔蛋糕|カッサータ|คัสซาตา|Bánh cassata|Кассата
pastel-de-nata|Portuguese custard tart with a blistered top and flaky shell.|葡式蛋挞|パステル・デ・ナタ|ปาสเตลเดอนาตา|Bánh trứng Bồ Đào Nha|Паштел-де-ната
paris-brest|A ring of choux pastry filled with praline cream.|巴黎布雷斯特泡芙|パリブレスト|ปารีส-แบร็สต์|Bánh Paris-Brest|Пари-Брест
egg-waffle|Hong Kong street waffle made of crisp, airy bubbles.|香港鸡蛋仔|香港エッグワッフル|ไข่ฮ่องกง (เอ้กวาฟเฟิล)|Bánh trứng gà non Hồng Kông|Гонконгские вафли
gaeseong-juak|Fried glutinous rice cakes glazed in grain syrup – a Korean doughnut of sorts.|开城注乐（韩式糯米甜圈）|開城チュアク|แคซองจูอัก โดนัทข้าวเหนียวเกาหลี|Gaeseong juak – bánh nếp chiên ngào mật|Кэсон чуак — жареные рисовые пончики
pavlova|A crisp meringue shell with a marshmallow centre, cream and fruit.|帕芙洛娃蛋糕|パブロバ|พาฟโลวา|Bánh pavlova|Павлова
look-choop|Thai mung bean sweets shaped and painted like tiny fruits.|泰式绿豆水果糖|ルークチュップ|ลูกชุบ|Luk chup|Лук чуп
baked-alaska|Ice cream and cake sealed in torched meringue.|火焰雪山|ベイクドアラスカ|เบคด์อะแลสกา|Baked Alaska|Запечённая Аляска
ice-kachang|Shaved ice with coloured syrups over red beans, corn and jelly.|红豆冰（Ais kacang）|アイスカチャン|ไอซ์กาจัง|Đá bào ais kacang|Айс качанг
honeycomb-soft-serve|Milk soft serve topped with a chunk of real honeycomb – a 2013 craze in Korea.|蜂巢软冰淇淋|ハニカムソフトクリーム|ซอฟต์ครีมรวงผึ้ง|Kem tươi tổ ong|Мягкое мороженое с сотами
schneeballen|German fried pastry balls that Koreans famously smashed with a wooden hammer.|德国雪球饼|シュネーバル|ชนีบัลเลน|Bánh Schneeballen|Шнеебаллен
ttungcaron|Korean “fat macarons” with filling thicker than the shells.|韩式胖马卡龙|トゥンカロン|ตุงการง (มาการองอ้วน)|Ttungcaron – macaron béo Hàn Quốc|Ттункарон — толстый макарон
brown-sugar-boba|Milk streaked with dark brown sugar syrup and tapioca pearls.|黑糖珍珠鲜奶|黒糖タピオカミルク|ชานมไข่มุกบราวน์ชูการ์|Sữa tươi trân châu đường đen|Молоко с боба и коричневым сахаром
dalgona-coffee|Whipped instant coffee foam over cold milk – the 2020 stay-home hit.|焦糖咖啡（Dalgona）|タルゴナコーヒー|กาแฟดัลโกนา|Cà phê dalgona|Дальгона-кофе
croffle|Croissant dough pressed in a waffle iron until caramelised.|可颂华夫|クロッフル|ครอฟเฟิล|Bánh croffle|Круффл
salt-bread|A buttery roll with a crisp bottom and coarse salt on top.|盐面包|塩パン|ขนมปังเกลือ|Bánh mì muối|Солёная булочка
cream-bread|Convenience-store buns stuffed with cream, made for the “cut in half” photo.|便利店爆浆奶油面包|コンビニ生クリームパン|ขนมปังครีมสดร้านสะดวกซื้อ|Bánh mì kem tươi cửa hàng tiện lợi|Булочка со сливками из минимаркета
yakgwa-cookie|A thick cookie crowned with yakgwa, the traditional honey pastry.|药果曲奇|ヤックァクッキー|คุกกี้ยักกวา|Bánh quy yakgwa|Печенье с якква
tanghulu|Skewered fruit in a thin, glassy sugar shell.|糖葫芦|タンフル|ถังหูลู่|Kẹo hồ lô (tanghulu)|Танхулу
topping-yogurt-ice-cream|Tart frozen yogurt you customise with honeycomb, fruit and chocolate.|自选配料酸奶冰淇淋|トッピングヨーグルトアイス|ไอศกรีมโยเกิร์ตใส่ท็อปปิ้ง|Kem sữa chua thêm topping|Йогуртовое мороженое с топпингами
dubai-chewy-cookie|A chewy cocoa-marshmallow shell around pistachio cream and crisp kadayif – “dujjonku”.|迪拜Q弹曲奇（Dujjonku）|ドバイもちもちクッキー（ドゥチョンク）|คุกกี้หนึบดูไบ (ดูจนคู)|Bánh quy dẻo Dubai (dujjonku)|Дубайское тягучее печенье (дуччонку)
sfogliatella|A shell-shaped Neapolitan pastry with dozens of crisp layers and ricotta.|那不勒斯千层贝壳酥|スフォリアテッラ|สโฟลยาเตลลา|Bánh sfogliatella|Сфольятелла
galette-des-rois|French puff pastry pie with almond cream, eaten in January.|国王饼|ガレット・デ・ロワ|กาแล็ตเดรัว|Bánh vua (galette des rois)|Галет де руа
baumkuchen|German “tree cake” baked layer by layer on a rotating spit.|年轮蛋糕|バウムクーヘン|บามคูเฮน|Bánh Baumkuchen|Баумкухен
pan-de-muerto|Soft orange-blossom bread baked in Mexico for the Day of the Dead.|亡灵面包|パン・デ・ムエルト|ปันเดมูเอร์โต|Bánh mì người chết (pan de muerto)|Пан де муэрто
picarones|Peruvian squash-and-sweet-potato rings in spiced dark syrup.|秘鲁南瓜甜甜圈|ピカロネス|ปีกาโรเนส|Bánh rán picarones|Пикаронес
brigadeiro|Brazilian condensed-milk chocolate balls rolled in sprinkles.|巴西布里加德罗|ブリガデイロ|บริกาเดโร|Brigadeiro|Бригадейро
halo-halo|Filipino shaved ice layered with beans, jellies, milk and ube.|菲律宾哈啰哈啰冰|ハロハロ|ฮาโลฮาโล|Halo-halo|Хало-хало
jalebi|Spirals of fried batter soaked in saffron syrup.|印度糖耳朵（Jalebi）|ジャレビ|จาเลบี|Jalebi|Джалеби
banh-da-lon|Vietnamese steamed layer cake of pandan and mung bean.|越南千层糕|バインザーロン|ขนมชั้นเวียดนาม|Bánh da lợn|Бань за лон
klepon|Indonesian pandan rice balls that burst with palm sugar.|印尼椰丝糯米球|クレポン|เกลอปน|Bánh klepon|Клепон
taiyaki|Japanese fish-shaped cake filled with red bean paste.|鲷鱼烧|たい焼き|ไทยากิ|Bánh cá taiyaki|Тайяки
koeksister|South African plaited doughnuts dunked in cold syrup.|南非麻花甜甜圈|クックシスター|คุกซิสเตอร์|Koeksister|Куксистер
greek-momo|A pitted peach stuffed with Greek yogurt, made famous by a Korean TV show.|希腊酸奶水蜜桃|グリークモモ|กรีกโมโม่ พีชยัดกรีกโยเกิร์ต|Greek momo – đào nhồi sữa chua Hy Lạp|Грик-момо — персик с греческим йогуртом
crookie|A croissant stuffed with cookie dough and baked again.|可颂曲奇|クルッキー|ครุกกี้|Crookie|Круки
fruit-sando|Japanese fruit-and-cream sandwich cut to show the cross-section.|水果三明治|フルーツサンド|ฟรุตซานโด|Sando trái cây|Фруктовый сандо
chestnut-tiramisu-cup|A chestnut tiramisu cup that jumped from a Netflix cooking show to convenience stores.|栗子提拉米苏杯|栗ティラミスカップ|ทีรามิสุเกาลัดแบบถ้วย|Tiramisu hạt dẻ dạng cốc|Каштановый тирамису в стаканчике
mango-ice-bar|A sorbet bar moulded to look like a real mango, skin and all.|芒果造型冰棒|マンゴー型アイスバー|ไอศกรีมแท่งรูปมะม่วง|Kem que hình trái xoài|Мороженое в форме манго
dalgona-candy|Korean honeycomb toffee stamped with a shape you try to pick out.|椪糖（Dalgona）|タルゴナ（カルメ焼き）|ขนมดัลโกนา|Kẹo đường dalgona|Дальгона — сахарные соты
kaymak|Turkish clotted cream eaten with honey and bread.|蜂蜜凯马克奶油|はちみつカイマク|คายมักราดน้ำผึ้ง|Kaymak mật ong|Каймак с мёдом
bam-yanggaeng|Sweet red bean jelly studded with chestnuts – back in fashion after a 2024 hit song.|栗子羊羹|栗ようかん（パムヤンゲン）|ยังแกงเกาลัด|Yanggaeng hạt dẻ|Янгэн с каштаном
cronut|Croissant dough fried like a doughnut and filled with cream.|可颂甜甜圈|クロナッツ|โครนัท|Cronut|Кронат
supreme-croissant|A spiral-shaped croissant disc piped full of cream.|纽约圆形可颂|スプリームクロワッサン|ซูพรีมครัวซองต์|Croissant tròn Supreme|Круассан «Суприм»
cube-croissant|A croissant baked in a cube mould.|方块可颂|キューブクロワッサン|ครัวซองต์ลูกเต๋า|Croissant khối vuông|Кубический круассан
trompe-loeil-lemon|A mousse dessert sculpted to look exactly like a lemon.|仿真柠檬甜点|レモンのトロンプルイユ|ของหวานลวงตารูปเลมอน|Bánh hình quả chanh (trompe-l’œil)|Десерт-обманка «Лимон»
souffle-pancake|Tall, jiggly Japanese pancakes made with meringue.|舒芙蕾松饼|スフレパンケーキ|ซูเฟล่แพนเค้ก|Pancake soufflé|Суфле-панкейки
basque-cheesecake|Crustless cheesecake baked hot until the top is nearly burnt.|巴斯克芝士蛋糕|バスクチーズケーキ|บาสก์ชีสเค้ก|Bánh phô mai Basque|Баскский чизкейк
giant-castella|Taiwanese jiggly castella baked in a huge tray.|台湾古早味蛋糕|台湾カステラ|เค้กไข่ไต้หวัน|Bánh bông lan Đài Loan|Тайваньская кастелла
rolled-ice-cream|Ice cream spread on a frozen plate and scraped into rolls.|泰式炒冰淇淋卷|ロールアイス|ไอศกรีมผัด|Kem cuộn Thái|Жареное мороженое в рулетах
smash-heart|A chocolate heart you break open with a tiny mallet.|可敲碎巧克力爱心|スマッシュハート|ช็อกโกแลตหัวใจทุบได้|Tim sô-cô-la đập vỡ|Шоколадное сердце-сюрприз
hot-cocoa-bomb|A chocolate sphere that melts in hot milk and releases marshmallows.|热可可炸弹|ホットチョコボム|ฮอตโกโก้บอมบ์|Bom ca cao nóng|Шоколадная бомбочка
kohakutou|Japanese crystal candy – crisp sugar crust, soft jelly inside.|琥珀糖|琥珀糖|โคฮาคุโตะ|Kẹo hổ phách kohakutou|Кохакуто
peelable-mango-gummy|A mango-shaped gummy whose skin you peel off.|可剥皮芒果软糖|むけるマンゴーグミ|กัมมี่มะม่วงปอกเปลือกได้|Kẹo dẻo xoài lột vỏ|Мармелад «манго» со съёмной кожурой
pancake-cereal|A bowl of coin-sized pancakes eaten like cereal.|迷你松饼麦片|パンケーキシリアル|แพนเค้กซีเรียล|Pancake cereal|Панкейк-хлопья
chocolate-strawberry-cup|A cup of fresh strawberries drowned in melted chocolate.|巧克力草莓杯|チョコがけいちごカップ|สตรอว์เบอร์รีราดช็อกโกแลต|Cốc dâu phủ sô-cô-la|Клубника в шоколаде в стакане
cloud-bread|Pastel bread made from whipped egg whites.|云朵面包|クラウドブレッド|คลาวด์เบรด|Bánh mây|Облачный хлеб
olympic-chocolate-muffin|The gooey chocolate muffin of the Paris 2024 Olympic Village.|奥运村巧克力玛芬|選手村チョコマフィン|มัฟฟินช็อกโกแลตหมู่บ้านนักกีฬา|Muffin sô-cô-la làng Olympic|Шоколадный маффин Олимпийской деревни
shortcake-can|Strawberry shortcake layered in a clear can.|罐装草莓蛋糕|ショートケーキ缶|ชอร์ตเค้กกระป๋อง|Bánh kem dâu đóng lon|Торт в банке
strawberry-watermelon-cake|Sydney’s cake with a slab of fresh watermelon between rose cream.|草莓西瓜蛋糕|ストロベリーウォーターメロンケーキ|เค้กสตรอว์เบอร์รีแตงโม|Bánh dâu dưa hấu|Клубнично-арбузный торт
cat-pudding|A wobbly cat-shaped milk pudding from a café in Cheongju.|猫咪牛奶布丁|ねこミルクプリン|พุดดิ้งนมรูปแมว|Pudding sữa hình mèo|Молочный пудинг-котик
unicorn-frappe|A pink-and-blue limited frappé built for Instagram.|独角兽星冰乐|ユニコーンフラペ|ยูนิคอร์นแฟรปเป้|Frappé kỳ lân|Фраппе «Единорог»
frozen-peach-ice|A frozen peach grated into fluffy shaved ice.|冷冻水蜜桃刨冰|冷凍桃のかき氷|น้ำแข็งไสพีชแช่แข็ง|Đá bào đào đông lạnh|Тёртый замороженный персик
fruit-roll-up-ice-cream|Ice cream wrapped in a fruit leather sheet that turns crisp.|果丹皮卷冰淇淋|フルーツロールアップアイス|ไอศกรีมห่อแผ่นผลไม้|Kem cuộn bánh trái cây dẻo|Мороженое в фруктовой пастиле
black-sesame-cream-coffee|Cold coffee under a thick, nutty black sesame cream – a Gangneung speciality.|江陵黑芝麻奶油咖啡|江陵 黒ごまクリームコーヒー|กาแฟครีมงาดำคังนึง|Cà phê kem mè đen Gangneung|Кофе с кремом из чёрного кунжута
ssuk-latte|A latte made with Korean mugwort, earthy and gently sweet.|艾草拿铁|よもぎラテ|ลาเต้ซุก (โกฐจุฬาลัมพา)|Latte ngải cứu|Латте с полынью (ссук)
watermelon-hwachae-smoothie|Watermelon slush topped with bite-size fruit, inspired by Korean hwachae punch.|西瓜花菜冰沙|スイカファチェスムージー|สมูทตี้แตงโมฮวาแช|Sinh tố dưa hấu hwachae|Арбузный смузи «хвачхэ»
peach-asachu|Peach iced tea with a shot of espresso – “asachu” for short.|蜜桃冰茶加浓缩（Asachu）|ピーチアイスティー＋エスプレッソ（アサッチュ）|ชาพีชเย็นใส่ช็อตเอสเปรสโซ (อาชัดชู)|Trà đào thêm shot espresso (asachu)|Персиковый чай со льдом и эспрессо
udo-peanut-latte|A latte topped with cream made from the small peanuts of Jeju’s Udo island.|牛岛花生拿铁|牛島ピーナッツラテ|ลาเต้ถั่วลิสงเกาะอูโด|Latte đậu phộng đảo Udo|Латте с арахисом с острова Удо
strawberry-matcha-latte|Strawberry purée, milk and matcha poured in three layers.|草莓抹茶拿铁|いちご抹茶ラテ|สตรอว์เบอร์รีมัทฉะลาเต้|Latte matcha dâu|Клубничный матча-латте
cheese-foam-oolong|Clear oolong tea under a lightly salted cream cheese foam.|芝士奶盖乌龙茶|チーズフォームウーロン茶|ชาอูหลงชีสโฟม|Trà ô long kem phô mai|Улун с сырной пенкой
butterfly-pea-lime-tea|Blue butterfly pea tea that turns purple when lime is added.|蝶豆花青柠茶|バタフライピーライムティー|น้ำอัญชันมะนาว|Trà hoa đậu biếc chanh|Чай анчан с лаймом
dirty-soda|Soda mixed with cream, syrup and lime, Utah-style.|脏脏苏打|ダーティソーダ|เดอร์ตี้โซดา|Dirty soda|Дёрти-сода
egg-coffee|Strong Vietnamese coffee under a whipped egg yolk cream.|河内蛋咖啡|ハノイのエッグコーヒー|กาแฟไข่ฮานอย|Cà phê trứng Hà Nội|Яичный кофе
coconut-coffee|Coffee poured over a coconut milk slush.|越南椰子咖啡|ココナッツコーヒー|กาแฟมะพร้าวเวียดนาม|Cà phê cốt dừa|Кокосовый кофе
melon-cream-soda|Green melon soda with a scoop of vanilla ice cream and a cherry.|蜜瓜冰淇淋苏打|メロンクリームソーダ|เมลอนครีมโซดา|Soda kem dưa lưới|Дынная крем-сода
rose-falooda|Rose milk with vermicelli, basil seeds and ice cream.|玫瑰法鲁达|ローズファルーダ|ฟาลูดากุหลาบ|Falooda hoa hồng|Розовая фалуда
mango-pomelo-sago|Chilled mango, pomelo and sago pearls in coconut milk.|杨枝甘露|マンゴーポメロサゴ（楊枝甘露）|มะม่วงส้มโอสาคู|Chè xoài bưởi sago|Манго-помело-саго
chicha-morada|A deep purple Peruvian drink brewed from purple corn.|秘鲁紫玉米饮|チチャモラーダ|ชิชาโมราดา|Chicha morada|Чича морада
cha-yen|Thai iced tea, orange and sweet with condensed milk.|泰式奶茶|タイティー（チャーイェン）|ชาเย็น|Trà sữa Thái|Тайский чай со льдом
papaya-milk|Ripe papaya blended with milk, a Taiwanese night-market classic.|木瓜牛奶|パパイヤミルク|นมมะละกอ|Sữa đu đủ|Молоко с папайей
frozen-hot-chocolate|Hot chocolate blended with ice into a cold slush.|冰冻热巧克力|フローズンホットチョコレート|โฟรเซนฮอตช็อกโกแลต|Sô-cô-la nóng đá xay|Замороженный горячий шоколад
sipwon-bread|A coin-shaped cake from Gyeongju filled with stretchy mozzarella.|庆州十元硬币芝士面包|慶州 10ウォンパン|ขนมปังเหรียญ 10 วอนคยองจู|Bánh đồng xu 10 won Gyeongju|Булочка «10 вон» с сыром
croongji|A croissant pressed flat and caramelised until it snaps like a cracker.|可颂锅巴（Croongji）|クルンジ|ครุงจี ครัวซองต์แผ่นกรอบ|Croongji – croissant ép dẹt|Крунджи — плоский хрустящий круассан
chuncheon-potato-bread|A chewy rice bun from Chuncheon that looks like a potato and is filled with one.|春川土豆面包|春川じゃがいもパン|ขนมปังมันฝรั่งชุนชอน|Bánh mì khoai tây Chuncheon|Картофельная булочка из Чхунчхона
mango-siru|Sungsimdang’s cake from Daejeon, stacked with more mango than sponge.|大田芒果蒸笼蛋糕（圣心堂）|大田 マンゴーシル（聖心堂）|มะม่วงชีรู เค้กมะม่วงแทจอน|Mango siru – bánh xoài Daejeon|Манго-сиру — манговый торт из Тэджона
maritozzo|A Roman brioche bun split and packed with whipped cream.|罗马奶油包|マリトッツォ|มาริตอซโซ|Bánh maritozzo|Маритоццо
milk-cookie-shot|A cookie shaped like a shot glass, lined with chocolate and filled with milk.|牛奶曲奇杯|クッキーショット|คุกกี้ช็อต|Cookie shot sữa|Печенье-стаканчик с молоком
stroopwafel|Two thin Dutch waffles glued together with caramel syrup.|荷兰焦糖华夫|ストロープワッフル|สโตรปวาเฟิล|Bánh stroopwafel|Стропвафли
chimney-cake|Hungarian spit-baked pastry with a caramelised sugar crust.|匈牙利烟囱卷|チムニーケーキ|ขนมปังปล่องไฟ|Bánh ống khói|Кюртёшкалач
bastani-sandwich|Persian saffron ice cream pressed between two wafers.|伊朗藏红花冰淇淋三明治|バスタニアイスサンド|แซนด์วิชไอศกรีมบาสตานี|Bánh kẹp kem bastani|Сэндвич с шафрановым мороженым
mango-sticky-rice|Coconut sticky rice served with ripe mango.|芒果糯米饭|マンゴースティッキーライス|ข้าวเหนียวมะม่วง|Xôi xoài Thái|Манго стики райс
nanaimo-bar|Canadian no-bake bar of coconut crumb, custard and chocolate.|纳奈莫条|ナナイモバー|นาไนโมบาร์|Bánh thanh Nanaimo|Нанаймо-бар
alfajor|Soft biscuits sandwiched with thick dulce de leche.|阿根廷夹心饼（Alfajor）|アルファホール|อัลฟาฆอร์|Bánh alfajor|Альфахор
smores-hot-chocolate|Hot chocolate in a cup rimmed with torched marshmallow.|烤棉花糖热巧克力|スモアホットチョコレート|ฮอตช็อกโกแลตสมอร์|Sô-cô-la nóng s’mores|Горячий шоколад «сморс»
kkosup-latte|A Korean latte made with concentrated milk for an extra nutty, rich taste.|香浓牛奶拿铁（Kkosup）|コスプラテ|โกซุปลาเต้ ลาเต้นมเข้มข้น|Kkosup latte – latte sữa cô đặc béo bùi|Ккосуп-латте — латте на концентрированном молоке
pumpkin-cookie-butter-latte|A cookie butter latte served inside a hollowed-out pumpkin.|南瓜盅曲奇酱拿铁|まるごとかぼちゃのクッキーバターラテ|ลาเต้คุกกี้บัตเตอร์ในฟักทอง|Latte bơ bánh quy trong quả bí|Латте с печеньем в тыкве
ube-latte|A purple latte made with ube, the Filipino purple yam.|紫薯（Ube）拿铁|ウベラテ|อูเบะลาเต้|Latte khoai mỡ tím (ube)|Убе-латте
tiramisu-velvet-latte|A latte topped with mascarpone cream and cocoa.|提拉米苏丝绒拿铁|ティラミスベルベットラテ|ทีรามิสุเวลเวตลาเต้|Latte tiramisu velvet|Тирамису-латте
berry-meringue-roll|A roll cake made from a crackly baked meringue sheet, cream and berries.|莓果蛋白霜卷|ベリーメレンゲロール|เบอร์รีเมอแรงก์โรล|Bánh cuộn meringue dâu|Меренговый рулет с ягодами
pizza-seolgi|Steamed white rice cake with melted cheese and pizza toppings inside.|披萨蒸糕（雪糕米糕）|ピザソルギ|พิซซ่าซอลกี ต๊อกนึ่งไส้ชีส|Pizza seolgi – bánh gạo hấp nhân phô mai|Пицца-сольги — паровой рисовый пирог с сыром
praline-chocolate-mochi|Soft mochi with chocolate ganache and praline at the centre.|果仁巧克力麻薯|プラリネチョコもち|โมจิช็อกโกแลตพราลีน|Mochi sô-cô-la praline|Моти с шоколадом и пралине
green-grape-yogurt-ice-mochi|Green grape and frozen yogurt wrapped in mochi.|青提酸奶冰麻薯|マスカットヨーグルトアイスもち|โมจิไอศกรีมโยเกิร์ตองุ่นเขียว|Mochi kem sữa chua nho xanh|Моти с йогуртовым мороженым и виноградом
purple-sweet-potato-mochi-ball|A fried purple sweet potato mochi ball with a golden filling.|紫薯麻薯球|紫いもモチボール|โมจิบอลมันม่วง|Bánh mochi khoai lang tím|Моти-шарик из фиолетового батата
dot-cake|A cupcake completely covered in tiny sugar pearls.|纽约糖珠蛋糕|ドットケーキ|ดอตเค้ก|Bánh dot cake|Дот-кейк
cranberry-snowball|Fresh cranberries in a crisp sugar coating.|糖霜蔓越莓|クランベリースノーボール|แครนเบอร์รีเคลือบน้ำตาล|Nam việt quất bọc đường|Клюква в сахаре
earl-grey-greek-yogurt|Thick Greek yogurt infused with Earl Grey tea.|伯爵茶希腊酸奶|アールグレイグリークヨーグルト|กรีกโยเกิร์ตเอิร์ลเกรย์|Sữa chua Hy Lạp Earl Grey|Греческий йогурт с эрл греем
`;
export const NAMES = {};
export const EN_LINE = {};
for (const row of T.trim().split('\n')) {
  const [slug, en, zh, ja, th, vi, ru] = row.split('|');
  EN_LINE[slug] = en;
  NAMES[slug] = { zh, ja, th, vi, ru };
}
