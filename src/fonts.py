from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
import base64
f=TTFont('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')
f=instancer.instantiateVariableFont(f,{'wdth':112,'wght':(600,800)})
o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga'];s=subset.Subsetter(o);s.populate(unicodes=range(32,127));s.subset(f);f.flavor='woff2';f.save('A.woff2')
open('A.css','w').write("@font-face{font-family:'A';font-weight:600 800;font-display:swap;src:url(data:font/woff2;base64,"+base64.b64encode(open('A.woff2','rb').read()).decode()+") format('woff2')}")
