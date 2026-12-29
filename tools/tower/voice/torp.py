# Торгрим в прологе: та же обработка, что tor.py, другая запись и отрезки
s=open('tor.py').read()
def r(a,b):
    global s
    assert a in s,a;s=s.replace(a,b)
r("OUT='/home/claude/bashnya/voice/'","OUT='pr/'");r("'r11.wav'","'pr/torg.wav'");r("(t>25.8)&(t<27.6)","(t>2.72)&(t<3.12)");r("int(26*sr):int(27.4*sr)","int(2.75*sr):int(3.1*sr)")
i=s.index("C=[('tg1'");s=s[:i]+"C=[('pt35',[(.24,1.12),(1.42,2.68)])]\n"+s[s.index("res=[]",i):]
r("np.zeros(int(.06*sr))","np.zeros(int(.2*sr))");r("'tall.wav'","'pr/torg_out.wav'")
exec(s)
