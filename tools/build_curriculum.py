"""Build the grade 1–6 question bank and Mandarin ruby readings."""
from pathlib import Path
from fractions import Fraction
from decimal import Decimal
import json, random, re
from zhuyin import reading, han
from curriculum_topics import TOPICS
ROOT = Path(__file__).resolve().parents[1]
rng = random.Random(61219)
questions = []
counts = {}
subjects = {
 1: ['國語','數學','生活','健康與體育','英語','本土語文','新住民語文','臺灣手語','資訊素養'],
 2: ['國語','數學','生活','健康與體育','英語','本土語文','新住民語文','臺灣手語','資訊素養'],
 **{g:['國語','數學','英語','社會','自然科學','藝術','綜合活動','健康與體育','本土語文','新住民語文','臺灣手語','資訊素養'] for g in range(3,7)}
}
def add(g, subject, kind, prompt, answer, others, hint=None):
    opts = [str(answer), *map(str,others)]
    assert len(opts)==4 and len(set(opts))==4, (g,subject,prompt,opts)
    rng.shuffle(opts)
    key = (g,subject)
    counts[key] = counts.get(key,0)+1
    questions.append(dict(id=f'C{g}-{subjects[g].index(subject):02}-{counts[key]:04}',
      grade=g,subject=subject,kind=kind,prompt=prompt,options=opts,answer=opts.index(str(answer)),
      hint=hint or '再讀一次題目，想想哪個選項最合適。'))
for (g,subject),rows in TOPICS.items():
    assert subject in subjects[g]
    for prompt,answer,*others in rows:
        add(g,subject,'knowledge',prompt,answer,others)

# English vocabulary is original practice using common words. Grades 1–2 are optional enrichment.
vocab = {
1:'cat 貓|dog 狗|bird 鳥|fish 魚|book 書|pen 筆|bag 袋子|chair 椅子|red 紅色|blue 藍色|green 綠色|yellow 黃色|one 一|two 二|three 三|four 四',
2:'apple 蘋果|banana 香蕉|orange 柳橙|milk 牛奶|water 水|rice 米飯|head 頭|hand 手|foot 腳|eye 眼睛|sun 太陽|moon 月亮|rain 雨|wind 風|happy 快樂|sad 難過',
3:'Monday 星期一|Tuesday 星期二|Wednesday 星期三|Thursday 星期四|Friday 星期五|morning 早晨|afternoon 下午|evening 傍晚|school 學校|library 圖書館|hospital 醫院|park 公園|tall 高的|short 矮的|fast 快的|slow 慢的',
4:'spring 春天|summer 夏天|autumn 秋天|winter 冬天|cloud 雲|storm 暴風雨|mountain 山|river 河流|teacher 老師|student 學生|doctor 醫師|farmer 農夫|behind 在後面|beside 在旁邊|under 在下面|above 在上面',
5:'careful 小心的|brave 勇敢的|quiet 安靜的|noisy 吵鬧的|healthy 健康的|strong 強壯的|travel 旅行|borrow 借入|return 歸還|invite 邀請|choose 選擇|explain 解釋|breakfast 早餐|dinner 晚餐|island 島嶼|forest 森林',
6:'because 因為|although 雖然|before 在之前|after 在之後|usually 通常|sometimes 有時|never 從不|already 已經|protect 保護|recycle 回收|discover 發現|compare 比較|environment 環境|community 社區|language 語言|information 資訊'
}
sentences = {
1:[('I ___ a cat.','am',['is','are','two'],'am'),('This is a ___.','book',['books','am','are'],'book'),('The sky is ___.','blue',['two','book','dog'],'blue')],
2:[('I have two ___.','apples',['apple','am','is'],'apples'),('I ___ happy.','am',['is','are','has'],'am'),('It is raining. Take an ___.','umbrella',['apple','chair','bird'],'umbrella')],
3:[('She ___ to school every day.','goes',['go','going','gone'],'goes'),('Where is the book? It is ___ the table.','on',['Monday','happy','tall'],'on'),('What time is it? It is seven ___.','o’clock',['morning','days','years'],'o’clock')],
4:[('They ___ playing basketball now.','are',['is','am','be'],'are'),('Yesterday I ___ a movie.','watched',['watch','watches','watching'],'watched'),('There ___ three birds in the tree.','are',['is','am','was'],'are')],
5:[('This bag is ___ than that one.','heavier',['heavy','heaviest','heavily'],'heavier'),('We ___ our homework already.','finished',['finishs','finishing','finishes'],'finished'),('You ___ wear a helmet when riding a bike.','should',['are','does','has'],'should')],
6:[('If it rains tomorrow, we ___ at home.','will stay',['stayed','staying','stays'],'will stay'),('The book ___ I borrowed is interesting.','that',['where','when','who'],'that'),('She has lived here ___ 2020.','since',['for','at','during'],'since')]
}
for g, entries in vocab.items():
    pairs=[x.split(' ',1) for x in entries.split('|')]
    for i,(en,zh) in enumerate(pairs):
        others=[pairs[(i+j)%len(pairs)] for j in (1,4,8)]
        add(g,'英語','vocabulary',f'「{en}」的中文意思是什麼？',zh,[p[1] for p in others])
        add(g,'英語','vocabulary',f'「{zh}」的英文是哪一個？',en,[p[0] for p in others])
    for prompt,answer,others,_ in sentences[g]:
        add(g,'英語','sentence',prompt,answer,others)

def fmt(x):
    x=Fraction(x)
    return str(x.numerator) if x.denominator==1 else f'{x.numerator}/{x.denominator}'
def mathq(g,prompt,value):
    value=Fraction(value)
    choices=[]
    for v in [value+1,value-1,value+2,value+3,value+5,value+10]:
        if v>=0 and v!=value and v not in choices: choices.append(v)
        if len(choices)==3:break
    def display(x):
        if g in (4,6) and x.denominator != 1 and '幾分之幾' not in prompt:
            return format(Decimal(x.numerator)/Decimal(x.denominator), 'f').rstrip('0').rstrip('.')
        return fmt(x)
    add(g,'數學','calculation',prompt,display(value),[display(x) for x in choices],'先列出算式，再檢查單位與計算。')
for a in range(12,82,2):
    for b in (3,7,9):
        mathq(2,f'{a} ＋ {b} ＝？',a+b)
        mathq(2,f'{a+b} － {b} ＝？',a)
for a in range(2,10):
    for b in range(2,10):
        mathq(2,f'{a} × {b} ＝？',a*b)
for a in range(12,48):
    for b in (2,3,4):
        mathq(3,f'{a*b} ÷ {b} ＝？',a)
        mathq(3,f'每盒有 {b} 枝筆，{a} 盒共有幾枝筆？',a*b)
for a in range(2,24):
    for b in (3,5,7):
        mathq(3,f'一條繩子分成 {b} 等份，每份是全長的幾分之幾？',Fraction(1,b)) if a==2 else None
        mathq(4,f'{a}.{b} ＋ 0.{b} ＝？',Fraction(a*10+2*b,10))
        mathq(4,f'長方形長 {a} 公分、寬 {b} 公分，面積是多少平方公分？',a*b)
for d in (3,4,5,6,8,10):
    for a in range(1,d):
        for b in (1,2):
            mathq(5,f'{a}/{d} ＋ {b}/{d} ＝？',Fraction(a+b,d))
        mathq(5,f'{a}/{d} × 3 ＝？',Fraction(a*3,d))
for a in range(2,18):
    for b in (5,10,20):
        mathq(6,f'{a*b} 的 {b}% 是多少？',Fraction(a*b*b,100))
        mathq(6,f'長方體長 {a} 公分、寬 {b} 公分、高 2 公分，體積是多少立方公分？',a*b*2)
# Additional topics use exact rational arithmetic.
for a in range(3,16):
    for b in (2,3,4):
        mathq(3,f'正方形邊長 {a} 公分，周長是多少公分？',4*a)
        mathq(3,f'{a*b} 顆糖平均分給 {b} 人，每人幾顆？',a)
        mathq(4,f'一瓶水有 {a}.{b} 公升，兩瓶共有幾公升？',Fraction(2*(a*10+b),10))
        mathq(4,f'一條緞帶長 {a} 公尺，平均剪成 {b} 段，每段長幾分之幾公尺？',Fraction(a,b)) if b==3 else None
for a in range(1,10):
    for b in (3,4,5,6):
        mathq(5,f'{a}/{b} ＋ 1/2 ＝？',Fraction(a,b)+Fraction(1,2))
        mathq(5,f'底 {a+2} 公分、高 {b+2} 公分的三角形，面積是多少平方公分？',Fraction((a+2)*(b+2),2))
for a in range(2,14):
    for b in (2,3,4):
        mathq(6,f'紅珠和藍珠的數量比是 1：{b}，紅珠有 {a} 顆，藍珠有幾顆？',a*b)
        mathq(6,f'一件商品原價 {a*100} 元，打八折後多少元？',a*80)
        mathq(6,f'長方體體積 {a*b*6} 立方公分，底面積 {a*b} 平方公分，高多少公分？',6)
# Remove repeated prompts produced by different parameter combinations.
seen=set()
unique=[]
for q in questions:
    k=(q['grade'],q['subject'],q['prompt'])
    if k not in seen: unique.append(q);seen.add(k)
questions=unique
# Keep the original question identifiers for existing saves. Limit the playable
# bank to common written assessment subjects. Health is school-dependent.
subjects={1:['國語','數學','生活'],2:['國語','數學','生活'],
          **{g:['國語','數學','英語','社會','自然科學'] for g in range(3,7)}}
optional={g:(['健康'] if g>=3 else []) for g in range(1,7)}
questions=[q for q in questions if q['subject'] in subjects[q['grade']]
           and not (q['grade']==6 and q['subject']=='英語' and q['kind']=='sentence')]
from build_exam_extra import extend_bank
questions.extend(extend_bank(questions))
runs=set()
def collect(v):
    if isinstance(v,str):runs.update(re.findall(r'[\u3400-\u9fff]+',v))
    elif isinstance(v,dict):
        for x in v.values():collect(x)
    elif isinstance(v,(list,tuple)):
        for x in v:collect(x)
collect(questions);collect(subjects);collect(optional)
for p in [ROOT/'index.html',ROOT/'game/game.js']:
    collect(p.read_text())
runs.update(ch for run in list(runs) for ch in run)
readings={s:reading(s) for s in sorted(runs)}
assert all(len(v)==len(han.findall(k)) and all(v) for k,v in readings.items())
data=dict(subjects=subjects,optionalSubjects=optional,questions=questions,readings=readings)
out=ROOT/'game/curriculum.js'
out.write_text('window.CURRICULUM_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print('New questions',len(questions),'by grade', {g:sum(q['grade']==g for q in questions) for g in subjects},'bytes',out.stat().st_size)
