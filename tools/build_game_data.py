"""Build offline game content and pronunciation annotations (ICU required)."""
import ctypes as c, ctypes.util, json, pathlib, re, random
ROOT=pathlib.Path(__file__).resolve().parents[1]
libname=ctypes.util.find_library('icui18n')
lib=c.CDLL(libname)
suffix=re.search(r'\.(\d+)$',libname)
suffix='_'+suffix.group(1) if suffix else ''
U=c.c_uint16; I=c.c_int32
op=getattr(lib,'utrans_openU'+suffix);op.argtypes=[c.POINTER(U),I,I,c.POINTER(U),I,c.c_void_p,c.POINTER(I)];op.restype=c.c_void_p
tr=getattr(lib,'utrans_transUChars'+suffix);tr.argtypes=[c.c_void_p,c.POINTER(U),c.POINTER(I),I,I,c.POINTER(I),c.POINTER(I)]
b='Han-Latin; Latin-Bopomofo'.encode('utf-16-le');a=(U*(len(b)//2)).from_buffer_copy(b);e=I(0);trans=op(a,len(a),0,None,0,None,c.byref(e));assert trans and e.value<=0
han=re.compile(r'[\u3400-\u9fff]')
bopo=re.compile(r'[ㄅ-ㄩ]+[ˊˇˋ˙]?')
overrides={'獺':'ㄊㄚˋ','音樂':'ㄧㄣ ㄩㄝˋ','快樂':'ㄎㄨㄞˋ ㄌㄜˋ','樂器':'ㄩㄝˋ ㄑㄧˋ',
 '長大':'ㄓㄤˇ ㄉㄚˋ','成長':'ㄔㄥˊ ㄓㄤˇ','校長':'ㄒㄧㄠˋ ㄓㄤˇ','長短':'ㄔㄤˊ ㄉㄨㄢˇ',
 '露珠':'ㄌㄨˋ ㄓㄨ','露水':'ㄌㄨˋ ㄕㄨㄟˇ','冠軍':'ㄍㄨㄢˋ ㄐㄩㄣ','森冠':'ㄙㄣ ㄍㄨㄢ','糖冠':'ㄊㄤˊ ㄍㄨㄢ',
 '冰翼':'ㄅㄧㄥ ㄧˋ','旋轉':'ㄒㄩㄢˊ ㄓㄨㄢˇ','泡泡':'ㄆㄠˋ ㄆㄠˋ','苔蘚':'ㄊㄞˊ ㄒㄧㄢˇ'}
def raw(s):
 b=s.encode('utf-16-le');buf=(U*8192)();c.memmove(buf,b,len(b));n=I(len(b)//2);lim=I(n.value);e=I(0)
 tr(trans,buf,c.byref(n),8192,0,c.byref(lim),c.byref(e));assert e.value<=0
 return bytes(buf)[:2*n.value].decode('utf-16-le')
def reading(s):
 chars=han.findall(s); syll=bopo.findall(raw(s))
 if len(chars)!=len(syll):syll=[(bopo.findall(raw(ch)) or [''])[0] for ch in chars]
 for phrase,values in sorted(overrides.items(),key=lambda x:-len(x[0])):
  for m in re.finditer(re.escape(phrase),s):
   start=len(han.findall(s[:m.start()])); vals=values.split()
   if len(vals)==len(han.findall(phrase)):syll[start:start+len(vals)]=vals
 return syll
rng=random.Random(1219)
# Every entry pairs a familiar word with a visual cue.
groups=[
 ('水果','蘋果🍎 香蕉🍌 葡萄🍇 西瓜🍉 草莓🍓 橘子🍊 桃子🍑'),
 ('動物','小貓🐱 小狗🐶 兔子🐰 小鳥🐦 小魚🐟 大象🐘 老虎🐯'),
 ('蔬菜','白菜🥬 紅蘿蔔🥕 玉米🌽 南瓜🎃 馬鈴薯🥔 番茄🍅 青椒🫑'),
 ('文具','鉛筆✏️ 橡皮擦🧽 尺子📏 剪刀✂️ 書本📚 書包🎒 膠水🧴'),
 ('交通工具','汽車🚗 公車🚌 火車🚆 飛機✈️ 腳踏車🚲 船⛵ 救護車🚑'),
 ('衣物','帽子🧢 外套🧥 襯衫👕 裙子👗 襪子🧦 鞋子👟 手套🧤'),
 ('自然景物','太陽☀️ 月亮🌙 星星⭐ 雲朵☁️ 彩虹🌈 雨滴🌧️ 雪花❄️'),
 ('食物','麵包🍞 米飯🍚 雞蛋🥚 水餃🥟 麵條🍜 蛋糕🍰 餅乾🍪'),
 ('身體部位','眼睛👀 耳朵👂 鼻子👃 嘴巴👄 手掌✋ 腳丫🦶 牙齒🦷'),
 ('活動','跑步🏃 游泳🏊 唱歌🎤 畫畫🎨 睡覺😴 跳舞💃 讀書📖')]
vocab=[]
for cat,items in groups:
 for entry in items.split():
  word=''.join(han.findall(entry)); icon=entry[len(word):];vocab.append((word,icon,cat))
extra=[('蝴蝶','🦋'),('蜜蜂','🐝'),('青蛙','🐸'),('熊貓','🐼'),('猴子','🐵'),('兔耳','🐇'),('蝸牛','🐌'),('烏龜','🐢'),('雞','🐔'),('鴨子','🦆'),
 ('鳳梨','🍍'),('芒果','🥭'),('檸檬','🍋'),('櫻桃','🍒'),('梨子','🍐'),('奇異果','🥝'),('椰子','🥥'),('番石榴','🍈'),('柿子','🍅'),('藍莓','🫐'),
 ('書桌','🪑'),('時鐘','🕒'),('地球','🌍'),('花朵','🌸'),('樹木','🌳'),('葉子','🍃'),('小船','🛶'),('風箏','🪁'),('皮球','⚽'),('雨傘','☂️'),
 ('鑰匙','🔑'),('門','🚪'),('窗戶','🪟'),('床','🛏️'),('椅子','🪑'),('杯子','🥛'),('碗','🥣'),('湯匙','🥄'),('盤子','🍽️'),('牙刷','🪥'),
 ('牙膏','🧴'),('肥皂','🧼'),('毛巾','🧻'),('燈','💡'),('電腦','💻'),('電話','☎️'),('相機','📷'),('鼓','🥁'),('吉他','🎸'),('小號','🎺'),
 ('足球','⚽'),('籃球','🏀'),('排球','🏐'),('網球','🎾'),('羽球','🏸'),('棒球','⚾'),('積木','🧱'),('娃娃','🪆'),('氣球','🎈'),('禮物','🎁'),
 ('公園','🏞️'),('學校','🏫'),('醫院','🏥'),('商店','🏪'),('郵局','🏤'),('圖書館','📚'),('農場','🚜'),('海邊','🏖️'),('山上','⛰️'),('森林','🌲')]
vocab+= [(w,i,'其他') for w,i in extra]
assert len(vocab)==140
rng.shuffle(vocab)
questions=[]
def add(subject,kind,prompt,opts,answer,**kw):
 assert len(opts)==len(set(opts)) and answer in opts,(prompt,opts,answer)
 opts=list(opts);rng.shuffle(opts)
 questions.append(dict(id=f'{subject[0]}{sum(q["subject"]==subject for q in questions)+1:03}',subject=subject,kind=kind,prompt=prompt,options=opts,answer=opts.index(answer),**kw))
def distract(answer,pool,n=3):
 choices=list(dict.fromkeys(x for x in pool if x!=answer));return rng.sample(choices,n)
words=[w for w,_,_ in vocab]
for w,icon,cat in vocab[:100]:
 near=[x for x,_,g in vocab if g==cat and x!=w];pool=near+words
 opts=[w]+distract(w,pool)
 add('國語','listen','聽音選詞',opts,w,speech=w,hint='再聽一次，找找相同的詞語。')
picture_vocab=[];seen_icons=set()
for entry in vocab:
 if entry[0] not in {'橡皮擦','膠水','柿子','書桌','兔耳','番石榴','牙膏','毛巾','杯子','農場','圖書館','郵局','時鐘'} and entry[1] not in seen_icons:
  picture_vocab.append(entry);seen_icons.add(entry[1])
for w,icon,cat in picture_vocab[:100]:
 add('國語','picture','看圖選詞',[w]+distract(w,[x for x,i,_ in vocab if i!=icon]),w,icon=icon,hint='看看圖中是什麼。')
cloze="""我用＿寫字。|鉛筆|雨傘|杯子|鞋子
下雨了，我撐起＿。|雨傘|書包|尺子|碗
口渴了，我喝一杯＿。|水|書|鞋|花
早上起床後，我先刷＿。|牙|書|椅|帽
我們用＿看書。|眼睛|耳朵|手掌|鼻子
小鳥在天空中＿。|飛|游|坐|睡
魚兒在水裡＿。|游泳|跑步|唱歌|畫畫
太陽下山了，天色變＿。|黑|甜|高|香
冬天很冷，我穿上＿。|外套|雨傘|書本|鉛筆
媽媽把飯放進＿。|碗|帽子|書包|鞋子
我把紙剪開，要用＿。|剪刀|牙刷|湯匙|毛巾
小明寫錯字，用＿擦掉。|橡皮擦|膠水|尺子|手套
課本放在＿裡帶去學校。|書包|冰箱|鞋子|盤子
小狗用四隻腳在草地上＿。|跑|喝|畫|讀
吃飯前要先＿手。|洗|穿|讀|關
我用耳朵＿聲音。|聽|看|吃|穿
花草需要陽光和＿。|水|糖|紙|布
天空下雨時，地面會變得很＿。|溼|甜|亮|香
月亮常在＿出現。|晚上|早上|中午|下午
過馬路要看紅綠燈，綠燈亮了才可以＿。|走|睡|吃|唱
小鳥住在樹上的＿裡。|鳥巢|書包|鞋子|杯子
我用湯匙把湯送進＿。|嘴巴|耳朵|眼睛|手掌
小貓餓了，想找東西＿。|吃|飛|讀|洗
蠟筆有紅色和藍色等不同的＿。|顏色|聲音|味道|時間
上課時，我們坐在椅子上聽＿。|老師|雨傘|鉛筆|鞋子
妹妹把玩具放回盒子，房間變得很＿。|整齊|香甜|冰冷|勇敢
一星期有七＿。|天|本|隻|張
一雙鞋子有＿隻。|兩|三|四|五
我把門打開，進入＿。|房間|天空|水裡|書本
夏天很熱，我喝一杯冰＿。|水|書本|鞋子|花朵
農夫在田裡種＿。|稻米|汽車|桌子|鞋子
小兔子最愛吃紅＿。|蘿蔔|書包|雨傘|鉛筆
彩虹有很多種＿。|顏色|聲音|水果|時鐘
我用尺量一量線有多＿。|長|甜|香|亮
夜裡抬頭看見許多＿。|星星|鉛筆|鞋子|桌子
公車停在公車＿。|站|花|書|魚
我把信放進信封，寄到＿。|郵局|醫院|學校|公園
生病了，爸爸帶我去＿看醫生。|醫院|郵局|公園|海邊
我在圖書館借＿回家看。|書|鞋|魚|雨
吃完飯要刷牙，保持牙齒＿。|乾淨|香甜|安靜|勇敢
大象有長長的＿。|鼻子|翅膀|嘴巴|耳朵
魚用魚鰭幫助自己在水中＿。|游動|寫字|唱歌|走路
早晨公雞叫我起＿。|床|魚|花|船
我把積木疊得高高的，積木塔差點＿。|倒下|唱歌|下雨|游泳
小明說請，謝謝和對不起，他很有＿。|禮貌|力氣|時間|顏色
朋友難過時，我會輕輕地＿他。|安慰|關上|擦掉|打開
太陽照在身上，覺得很＿。|溫暖|冰冷|酸甜|安靜
小狗搖著＿歡迎我。|尾巴|書本|雨傘|鉛筆
風吹過來，樹葉沙沙＿。|響|甜|香|亮
雨停了，地上的水慢慢＿。|變少|唱歌|寫字|長高
青蛙跳進池塘，水花四處＿。|飛濺|唱歌|寫字|吃飯
我把糖放進水裡攪一攪，糖慢慢＿了。|融化|長高|飛走|睡著
冬天山上很冷，有時會下＿。|雪|書|花|魚
小鳥張開＿，飛到樹上。|翅膀|鞋子|書本|帽子
我用雙手＿球。|接住|喝下|看見|聽到
老師請我們把答案寫在＿上。|紙|水|鞋|雲
小朋友排成一＿，等著上車。|排|朵|條|杯
我拿起電話，聽見媽媽的＿。|聲音|顏色|味道|鞋子
放學後，我和同學一起回＿。|家|月亮|天空|海底
小貓躲在椅子下面，我找了好＿才找到。|久|甜|高|香
把垃圾丟進垃圾桶，大家的環境更＿。|乾淨|酸甜|長短|大小
我打開窗戶，讓新鮮空氣＿來。|進|吃|唱|寫
晚上睡覺前，我把燈＿掉。|關|穿|吃|喝
媽媽買了三顆蘋果，我吃了一顆，還有兩顆＿。|剩下|飛走|唱歌|睡覺
小弟弟跌倒了，我伸手把他＿來。|扶|推|丟|踢
下課鐘響了，大家到操場玩＿。|遊戲|功課|雨傘|鉛筆
老師說故事時，我們安靜地＿。|聽|跑|跳|睡
小兔子的毛摸起來很＿。|柔軟|響亮|明亮|酸甜
太陽很大，我戴帽子遮＿。|陽光|雨水|聲音|書本
妹妹把花插進花＿。|瓶|書|鞋|車
我把鞋子脫下來，整齊地放在門＿。|口|天|魚|雲
哥哥幫我把積木拼成一座小＿。|房子|聲音|顏色|雨滴
彩色筆能畫出很多＿的圖。|漂亮|寒冷|安靜|口渴
吃蘋果前，先把蘋果＿乾淨。|洗|穿|讀|跑
天空飄來一片烏雲，可能快要＿了。|下雨|唱歌|吃飯|睡覺
小狗追著球跑，終於把球＿回來。|叼|喝|讀|畫
我把積木從小排到大，這是依照大小來＿。|排序|游泳|唱歌|睡覺
雨後地面很溼，我走路要小心不要＿倒。|滑|飛|喝|唱
小魚張開嘴巴，一串泡泡浮到水面＿。|上|裡|下|旁
老師把兩張紙疊在一起，變成一＿。|疊|杯|朵|隻
爸爸騎腳踏車時，頭上戴著安全＿。|帽|鞋|襪|裙
我看到蝴蝶在花間飛來飛去，覺得很＿。|漂亮|口渴|寒冷|安靜
大風吹來，樹枝不停地＿。|搖晃|睡覺|唱歌|喝水
同學說了笑話，大家都笑得很＿。|開心|生氣|寒冷|口渴
爺爺坐在椅子上，慢慢地＿茶。|喝|穿|畫|飛
今天的天氣很好，天空又高又＿。|藍|甜|酸|香
小鳥把樹枝放在一起，搭成一個＿。|巢|杯|書|帽
妹妹把積木收好，才開始做下一件＿。|事|魚|花|雲
我把鉛筆削尖，筆尖變得很＿。|尖|圓|長|甜
小華每天走路去學校，今天也不＿。|例外|唱歌|游泳|睡覺
地上有一灘水，我拿抹布把水＿。|擦乾|吃掉|穿上|讀完
爸爸把水果切成小塊，大家一起＿。|分享|睡覺|飛翔|寫字
看到地上有紙屑，我把它撿起來丟進＿。|垃圾桶|書包|鞋子|碗
晚上天黑了，我打開＿照亮房間。|電燈|雨傘|鉛筆|鞋子
兔子聽見聲音，兩隻耳朵立得很＿。|高|甜|香|酸
夏天太陽很大，我們到樹下＿。|休息|寫字|游泳|唱歌
我先把名字寫在考卷的最＿。|上面|水裡|天空|海邊
妹妹把糖果分給朋友，每人都拿到一＿。|份|朵|條|隻
下課後老師走出教室，走廊變得很＿。|熱鬧|酸甜|柔軟|冰冷
冬天戴上手套，手就不會那麼＿。|冷|甜|香|亮
我把空水壺裝滿水，水壺變＿了。|重|甜|香|亮
哥哥把故事念給我聽，我聽得很＿。|入神|寒冷|口渴|柔軟
小明想問問題，先舉起自己的＿。|手|書|鞋|帽
下雨天穿雨衣，可以讓衣服保持＿。|乾燥|香甜|吵鬧|彎曲
我把一張紙對折，紙變成兩＿。|層|杯|朵|隻
風吹來時，風箏飛得很＿。|高|甜|酸|香
火車在鐵軌上＿。|行駛|游泳|跳舞|睡覺
妹妹用積木蓋了一座＿。|城堡|聲音|顏色|時間
爺爺種的花開了，院子裡有淡淡的＿。|花香|雨聲|月光|風聲
我不小心打翻水，趕快告訴＿。|老師|鉛筆|書包|桌子
聽完故事，我把書放回＿。|書架|水裡|鞋裡|天空
小狗把頭伸進碗裡，正在吃＿。|飼料|書本|雨傘|衣服
月亮像一條彎彎的＿。|小船|大象|桌子|鞋子
跑完步，我坐下來喘口＿。|氣|書|花|魚
哥哥拉開抽屜，找到一把＿。|鑰匙|天空|月亮|海水
我把照片放進相框，掛在＿上。|牆壁|水裡|天空|飯碗
妹妹發燒了，媽媽幫她量＿。|體溫|身高|鞋子|顏色
小鳥從蛋殼裡孵出來，是一隻小＿。|鳥|魚|兔|牛
媽媽把蛋打進鍋裡，準備＿蛋。|煎|穿|讀|跑
太陽從東邊升起，新的一天開始了。這是＿。|早晨|半夜|下午|深夜
老師拿出地球儀，讓我們看看地球的＿。|樣子|聲音|味道|溫度
小朋友用眼睛看，用耳朵＿。|聽|吃|穿|寫
我把兩塊積木放在一起，旁邊又放一塊，一共有三＿。|塊|杯|朵|雙
下雨後，地上有一個個小水＿。|窪|書|帽|鞋
爸爸把車停好，打開車門下＿。|車|雨|書|花
我和妹妹一起把桌子擦乾淨，桌面變得很＿。|乾淨|酸甜|寒冷|勇敢
小華把橡皮擦借給同學，同學說＿。|謝謝|再見|早安|晚安
我先穿襪子，再穿＿。|鞋子|帽子|手套|外套
烏龜走得慢，兔子走得很＿。|快|甜|香|冷
爸爸把蛋糕切成四份，大家每人一＿。|份|杯|條|隻
我看見花上有一隻蝴蝶，它張開了美麗的＿。|翅膀|尾巴|牙齒|鼻子
妹妹想知道時間，她抬頭看＿。|時鐘|鉛筆|書包|鞋子
樹上長出新葉，春天快要＿了。|到了|吃了|睡了|游了
我把書翻到下一頁，繼續＿。|閱讀|游泳|跑步|洗澡
小朋友把手洗乾淨，手上沒有泥＿。|巴|花|雲|鳥
大雨過後，天空出現一道彩虹。大家抬頭＿。|欣賞|睡覺|吃飯|寫字
小鳥站在樹枝上，唱著好聽的＿。|歌|書|雨|路
我把午餐帶到學校，放在餐盒＿。|裡|天|山|雲
公車來了，大家排隊上＿。|車|船|樹|山
老師說話時，我們先停下來仔細＿。|聽|跑|跳|睡
小魚躲在石頭後面，找不到它的＿。|影子|書本|鞋子|雨傘
哥哥把門推開，妹妹從門口走＿。|進來|下雨|唱歌|吃飯
天空很暗，閃電過後聽見一聲＿。|雷響|花香|陽光|彩虹
小明把積木排成一條直線，沒有排歪。積木排得很＿。|整齊|甜美|寒冷|口渴
我把借來的書還給圖書館，這叫做＿。|還書|游泳|畫畫|唱歌
小朋友不能用力推人，要慢慢地＿。|走|吃|寫|喝
下雪時，屋頂上積了一層白白的＿。|雪|火|草|水
我用膠水把兩張紙黏在一起，紙就＿住了。|黏|跑|飛|游"""
for line in cloze.splitlines()[:100]:
 parts=line.split('|');add('國語','cloze',parts[0],parts[1:],parts[1],hint='讀一讀整句話，再選一次。')
assert len(cloze.splitlines())>=100
for cat,items in groups:
 ws=[''.join(han.findall(v)) for v in items.split()]
 for w in ws:
  add('國語','category','哪一個屬於'+cat+'？',[w]+distract(w,[x for x,_,g in vocab if g not in ({'食物','水果','蔬菜','其他'} if cat=='食物' else {cat,'其他'})]),w,hint='想想這個詞是哪一類。')
sentences="""我|今天|去|公園
妹妹|在家|看|故事書
小狗|正在|追著|球跑
媽媽|早上|煮|稀飯
弟弟|用鉛筆|寫|名字
小鳥|停在|高高的|樹上
老師|請大家|安靜地|坐好
太陽|從|東邊|升起
小魚|在|清清的|水裡游
爸爸|下班後|搭車|回家
我和同學|一起|在操場|跑步
小兔子|把|紅蘿蔔|吃完了
我們|排好隊|走進|教室
雨停了|天空中|出現了|彩虹
妹妹|把玩具|放回|盒子
哥哥|每天|認真地|讀書
媽媽|帶我|去|圖書館
小貓|躲在|桌子|下面
我|用雙手|接住|皮球
晚上|我和爸爸|一起|看月亮
小明|在紙上|畫了|一朵花
姐姐|把書包|掛在|椅背上
下課後|大家|到操場|玩遊戲
風吹來|樹葉|輕輕地|搖晃
妹妹|今天|穿著|新外套
小熊|拿著|一杯|溫水
小狗|開心地|搖著|尾巴
哥哥|幫我|打開|門
老師|站在|黑板|前面
媽媽|把水果|洗得|很乾淨
我|先穿襪子|再穿|鞋子
小青蛙|跳進|綠綠的|池塘
明天|我們|要去|動物園
爸爸|在廚房|準備|晚餐
小鳥|展開|翅膀|飛走了
雨天|我會|帶著|雨傘
妹妹|把糖果|分給|朋友
我|把名字|寫在|紙上
小熊|坐在|草地上|休息
阿明|借了一本|有趣的|故事書
哥哥|正在|房間裡|整理書本
太陽|照著|金黃色的|稻田
小朋友|一起|撿起|地上的紙
小魚|躲進|石頭|後面
媽媽|幫妹妹|量了|體溫
我|看見|花園裡的|蝴蝶
爸爸|把車子|停在|路邊
小兔子|豎起|兩隻|長耳朵
我和妹妹|把積木|收進|箱子
小狗|聽到聲音|跑到|門口
哥哥|把燈|打開|看書
大家|聽完故事|一起|拍手
我|拿起尺子|量量|鉛筆
奶奶|在院子裡|種了|花
小貓|趴在|窗邊|曬太陽
弟弟|把鞋子|放在|門口
我們|走過|小橋|看小魚
小熊|帶著|水壺|去爬山
我|吃完飯|幫忙|擦桌子
雪花|慢慢地|落在|屋頂上"""
for line in sentences.splitlines():
 chunks=line.split('|');assert len(chunks)==4
 answer=''.join(chunks)+'。'
 wrong={''.join(chunks[i] for i in order)+'。' for order in [(0,2,1,3),(0,1,3,2),(3,2,1,0)]}
 assert len(wrong)==3 and answer not in wrong
 add('國語','order','排出通順的句子。',[answer]+sorted(wrong),answer,hint='先找出誰在做什麼。')
assert len(sentences.splitlines())==60
stories="""小明|拿著皮球|公園
妹妹|看故事書|圖書館
小華|畫一朵花|教室
哥哥|買麵包|麵包店
小美|看魚游泳|池塘邊
阿文|種小樹|院子裡
小安|看醫生|醫院
小雨|吃午餐|家裡
小林|踢足球|操場
阿真|看蝴蝶|花園
小玉|買郵票|郵局
小樂|練習唱歌|音樂教室
小晴|騎腳踏車|公園
小傑|收拾書包|教室
小雲|喝牛奶|家裡
阿德|看小鳥|森林
小文|找貝殼|海邊
小芳|餵小兔子|農場
阿山|看火車|車站
小星|買水果|市場
小萱|借圖畫書|圖書館
小白|撿樹葉|公園
阿美|洗手|洗手臺
小凱|買鉛筆|文具店
小樂|看彩虹|窗邊
小芝|吃蘋果|教室
阿國|幫忙澆花|院子裡
小婷|看展覽|博物館
小威|跳繩|操場
小竹|等公車|車站
小蘭|洗水果|廚房
阿平|看小船|河邊
小恩|穿外套|家裡
小吉|拍照片|花園
小如|看星星|屋頂上"""
storyrows=[l.split('|') for l in stories.splitlines()]
for who,act,place in storyrows:
 story=f'{who}在{place}{act}。'
 others=[row[0] for row in storyrows if row[0]!=who]
 places=[row[2] for row in storyrows if row[2]!=place]
 add('國語','reading',story+'誰在這裡？',[who]+distract(who,others),who,hint='找找句子開頭的人名。')
 add('國語','reading',story+'在哪裡？',[place]+distract(place,places),place,hint='找找做事情的地方。')
assert sum(q['subject']=='國語' for q in questions)==500
def numeric(answer,lo=0,hi=100):
 vals=[v for v in range(lo,hi+1) if v!=answer]
 near=[v for v in vals if abs(v-answer)<=4]
 chosen=rng.sample(near, min(3,len(near)))
 if len(chosen)<3:chosen+=rng.sample([v for v in vals if v not in chosen],3-len(chosen))
 return [str(answer)]+[str(v) for v in chosen]
def cn(n):
 digits='零一二三四五六七八九'
 if n<10:return digits[n]
 if n<20:return '十'+(digits[n%10] if n%10 else '')
 return digits[n//10]+'十'+(digits[n%10] if n%10 else '')
icons=['🍎','⭐','🐟','🌸','●']
for k in range(40):
 n=k%20+1;icon=icons[(k//20+k%4)%len(icons)]
 add('數學','count','圖中一共有多少個？',numeric(n,0,20),str(n),visual={'type':'count','icon':icon,'count':n},hint='一個一個數數看。')
used=set()
while len(used)<40:
 nums=tuple(sorted(rng.sample(range(1,21),4)))
 if nums in used:continue
 used.add(nums);largest=len(used)%2==0;ans=max(nums) if largest else min(nums)
 add('數學','compare','哪一個數最大？' if largest else '哪一個數最小？',[str(x) for x in nums],str(ans),hint='把數字從小到大排一排。')
pairs=[(a,b) for a in range(1,20) for b in range(1,21-a)]
rng.shuffle(pairs)
for a,b in pairs[:100]:
 ans=a+b;add('數學','add',f'{a} ＋ {b} ＝ ？',numeric(ans,0,20),str(ans),hint='試著從第一個數接著數。')
subs=[(a,b) for a in range(2,21) for b in range(1,a+1)];rng.shuffle(subs)
for a,b in subs[:100]:
 ans=a-b;add('數學','subtract',f'{a} － {b} ＝ ？',numeric(ans,0,20),str(ans),hint='從前面的數字往回數。')
names=['小明','小美','小安','小玉','妹妹','哥哥','小華','小文']
things=['蘋果','糖果','鉛筆','積木','花朵','皮球','貼紙','餅乾']
for k in range(80):
 a=3+k%8;b=1+(k//8)%min(a,6);name=names[k%8];thing=things[(k//8+3*(k%8))%7]
 if k%2:
  b=min(b,a);ans=a-b;prompt=f'{name}有{cn(a)}個{thing}，送走{cn(b)}個，還有幾個？'
 else:
  ans=a+b;prompt=f'{name}有{cn(a)}個{thing}，又拿到{cn(b)}個，一共有幾個？'
 add('數學','word',prompt,numeric(ans,0,20),str(ans),hint='想想是變多了還是變少了。')
def timeword(h,m):return cn(h)+('點半' if m==30 else '點')
for h in range(1,13):
 for minute in [0,30]:
  answer=timeword(h,minute);opts=list(dict.fromkeys([answer,timeword(h%12+1,minute),timeword((h+10)%12+1,minute),timeword(h,30-minute)]))
  add('數學','clock','時鐘上是幾點？',opts,answer,visual={'type':'clock','hour':h,'minute':minute},hint='短針看幾點，長針看整點或半點。')
for h in range(1,13):
 ans=h%12+1;opts=[timeword(x,0) for x in [ans,(ans%12)+1,(ans+1)%12+1,(ans+2)%12+1]]
 add('數學','time',f'現在是{timeword(h,0)}，一小時後是幾點？',opts,timeword(ans,0),hint='時針再往前走一格。')
for h in range(1,5):
 ans=h%12+1;opts=[timeword(x,30) for x in [ans,(ans%12)+1,(ans+1)%12+1,(ans+2)%12+1]]
 add('數學','time',f'現在是{timeword(h,30)}，一小時後是幾點半？',opts,timeword(ans,30),hint='一小時後，長針還是指著六。')
for k in range(40):
 coins=([1]*(1+k%5)+[5]*(k//5%3)+[10]*(k//15+1))
 ans=sum(coins)
 add('數學','money','這些錢一共是多少元？',numeric(ans,0,50),str(ans),visual={'type':'coins','coins':coins},hint='先數十元，再數五元和一元。')
for k in range(12):
 shape=['圓形','三角形','正方形','長方形'][k%4]
 # Rotation and color are visual variations of the same basic shape.
 add('數學','shape','這是什麼圖形？',['圓形','三角形','正方形','長方形'],shape,visual={'type':'shape','shape':shape,'rotation':(k//4)*15},hint='看看有幾條邊，或是不是圓圓的。')
shapes=['圓形','三角形','正方形','長方形']
patterns=[]
for a in range(4):
 for b in range(4):
  if a==b:continue
  patterns.extend([(a,b,a,b),(a,a,b,a),(a,b,b,a),(a,b,a,a)])
for k,(a,b,third,fourth) in enumerate(patterns):
 seq=[a,b,third,fourth]
 # Repeat the first two or three elements as indicated.
 unit=seq[:2] if k%4==0 else seq[:3]
 shown=(unit*3)[:5];ans=shapes[unit[5%len(unit)]]
 add('數學','pattern','下一個圖形是什麼？',shapes,ans,visual={'type':'pattern','sequence':[shapes[x] for x in shown]},hint='找找一直重複出現的順序。')
assert sum(q['subject']=='數學' for q in questions)==500
assert len(questions)==1000
# Collect all contiguous Chinese runs for ruby rendering, including UI source files.
creatures=json.loads((ROOT/'data/creatures.json').read_text())
mapnames=['森林村','海岸鎮','礦石山','糖果城','冰雪谷','火焰島','彩虹草原','沙漠遺跡','月光森林','星空聖殿']
maps=[dict(id=i+1,name=n) for i,n in enumerate(mapnames)]
runs=set()
def collect(x):
 if isinstance(x,str):runs.update(han.findall(x));runs.update(re.findall(r'[\u3400-\u9fff]+',x))
 elif isinstance(x,dict):
  for v in x.values():collect(v)
 elif isinstance(x,list):
  for v in x:collect(v)
collect(questions);collect(creatures);collect(maps)
for path in [ROOT/'index.html',*list((ROOT/'game').glob('*.js'))]:
 if path.exists() and path.name!='content.js':
  collect(path.read_text())
readings={s:reading(s) for s in sorted(runs)}
assert all(len(v)==len(han.findall(k)) and all(v) for k,v in readings.items())
compact=[{k:r[k] for k in ['id','name','name_zhuyin','map','element','rarity','rarity_label','stats','evolution','skill','skill_zhuyin','capture_base_probability','fx','animation','art']} for r in creatures]
data={'creatures':compact,'maps':maps,'questions':questions,'readings':readings}
out=ROOT/'game/content.js'
out.write_text('window.GAME_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print('Built',len(questions),'questions and',len(compact),'creatures;',out.stat().st_size,'bytes')
