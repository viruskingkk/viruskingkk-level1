"""Build additional original exam practice. Called after the legacy bank is built."""
from fractions import Fraction
from decimal import Decimal
import random
from exam_topics import FACTS, WORDS, PASSAGES, ENGLISH, GRAMMAR, SCENARIOS

SUBJECTS=['國語','數學','生活','英語','社會','自然科學','健康']
def extend_bank(existing):
    rng=random.Random(20261219)
    seen={(q['grade'],q['subject'],q['prompt']) for q in existing}
    counts={}
    extra=[]
    def emit(g,s,kind,prompt,answer,others,hint='先讀清楚題意，再比較各選項。'):
        opts=list(map(str,[answer,*others]))
        assert len(opts)==4 and len(set(opts))==4,(g,s,prompt,opts)
        key=(g,s,prompt)
        if key in seen:return
        seen.add(key)
        rng.shuffle(opts)
        k=(g,s);counts[k]=counts.get(k,0)+1
        extra.append(dict(id=f'E{g}-{SUBJECTS.index(s)}-{counts[k]:04}',grade=g,subject=s,kind=kind,
            prompt=prompt,options=opts,answer=opts.index(str(answer)),hint=hint))
    for (g,s),rows in FACTS.items():
        for term,definition in rows:
            others=[r for r in rows if r[0]!=term]
            distract=rng.sample(others,3)
            emit(g,s,'concept',f'「{definition}」指的是什麼？',term,[r[0] for r in distract])
            emit(g,s,'concept',f'「{term}」的說明何者正確？',definition,[r[1] for r in distract])
    for (g,s),rows in SCENARIOS.items():
        for prompt,answer,*others in rows:emit(g,s,'knowledge',prompt,answer,others)
    close=[{'清晨','早晨'},{'快樂','高興'},{'欣喜','喜出望外'},{'愉快','興奮'},{'敏捷','迅速'},{'推敲','斟酌'},{'推敲','審慎'},{'斟酌','審慎'},{'疑惑','疑問'},{'寧靜','安靜'},{'迅速','敏捷'},
           {'權衡','斟酌損益'},{'包容','豁達'},{'潛移默化','耳濡目染'},
           {'循規蹈矩','循序漸進'},{'博採眾長','相輔相成'}]
    for g,rows in WORDS.items():
        for word,meaning in rows:
            pool=[r for r in rows if r[0]!=word and not any(word in a and r[0] in a for a in close)]
            distract=rng.sample(pool,3)
            emit(g,'國語','vocabulary',f'「{word}」的意思最接近什麼？',meaning,[r[1] for r in distract])
            emit(g,'國語','vocabulary',f'哪個詞語表示「{meaning}」？',word,[r[0] for r in distract])
    for g,passages in PASSAGES.items():
        for passage,rows in passages:
            for prompt,answer,*others in rows:
                emit(g,'國語','reading',f'閱讀短文「{passage}」\n{prompt}',answer,others)
    for g,text in ENGLISH.items():
        rows=[x.split('|') for x in text.strip().splitlines()]
        for en,zh in rows:
            other=rng.sample([r for r in rows if r[0]!=en and r[1]!=zh],3)
            emit(g,'英語','vocabulary',f'英文「{en}」的中文意思是什麼？',zh,[r[1] for r in other])
            emit(g,'英語','vocabulary',f'「{zh}」的英文是哪一個？',en,[r[0] for r in other])
    for g,text in GRAMMAR.items():
        for line in text.strip().splitlines():
            prompt,answer,*others=line.split('|')
            emit(g,'英語','sentence',prompt,answer,others)
    # Present-tense subject/verb agreement, using fixed verified inflections.
    verbs=[('go','goes','to school by bus'),('read','reads','a book after dinner'),
           ('play','plays','basketball after school'),('watch','watches','TV at night'),
           ('study','studies','English every day'),('wash','washes','hands before lunch'),
           ('carry','carries','a school bag'),('like','likes','music'),
           ('draw','draws','pictures after school'),('walk','walks','to the park')]
    for g in (4,5,6):
        for base,third,tail in verbs:
            for pronoun in ('He','She'):
                emit(g,'英語','sentence',f'{pronoun} ___ {tail} every day.',third,
                    [base,base+'ing' if not base.endswith('e') else base[:-1]+'ing', 'am'])
            for pronoun in ('They','We'):
                emit(g,'英語','sentence',f'{pronoun} ___ {tail} every day.',base,
                    [third,base+'ing' if not base.endswith('e') else base[:-1]+'ing','is'])
    def number(x,decimal=False):
        x=Fraction(x)
        if x.denominator==1:return str(x.numerator)
        if decimal and x.denominator in (2,4,5,10,20,25,50,100):
            return format(Decimal(x.numerator)/Decimal(x.denominator),'f').rstrip('0').rstrip('.')
        return f'{x.numerator}/{x.denominator}'
    def math(g,prompt,val,decimal=False):
        val=Fraction(val)
        wrong=[]
        for v in (val+1,val-1,val+2,val+3,val+10):
            if v>=0 and v!=val and v not in wrong:wrong.append(v)
            if len(wrong)==3:break
        emit(g,'數學','calculation',prompt,number(val,decimal),[number(x,decimal) for x in wrong],
             '先列算式，再檢查計算與單位。')
    for a in range(12,31):
        for b in (12,15,18):
            math(2,f'一盒彩色筆有 {a} 枝，再買一盒有 {b} 枝，共有幾枝？',a+b)
            math(2,f'有 {a*b} 元，買東西花了 {b} 元，還剩多少元？',a*b-b)
    for a in range(12,31):
        for b in (2,3,4):
            math(3,f'每排有 {a} 棵樹，共種 {b} 排，一共有幾棵？',a*b)
            math(3,f'{a*b+1} 顆珠子每 {b} 顆裝一袋，可以裝滿幾袋？',a)
    for a in range(3,18):
        for b in (2,4,6):
            math(4,f'{a}.{b} 公尺的繩子剪去 1.2 公尺，還剩幾公尺？',Fraction(a*10+b-12,10),True)
            math(4,f'長方形長 {a} 公分、寬 {b} 公分，周長是多少公分？',2*(a+b))
    for a in range(2,17):
        for b in (3,4,5):
            math(5,f'一瓶果汁有 {a} 公升，平均倒入 {b} 個杯子，每杯幾公升？',Fraction(a,b))
            math(5,f'長方體長 {a} 公分、寬 {b} 公分、高 4 公分，體積是多少立方公分？',a*b*4)
    for a in range(2,17):
        for b in (2,4,5):
            math(6,f'一件商品原價 {a*100} 元，打 {b} 折後是多少元？',a*100*b//10)
            math(6,f'車子每小時行駛 {a*10} 公里，行駛 {b} 小時共幾公里？',a*10*b)
    return extra
