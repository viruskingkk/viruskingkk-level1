"""ICU-based Mandarin pronunciation helper for offline builds."""
import ctypes as c, ctypes.util, re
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
