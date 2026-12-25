import re
def hover(css):
    """A finger leaves :hover behind on what it touched last, so those rules only go to a device with a real pointer."""
    def rule(m):
        sel,body=m.groups();lead=re.match(r'(?:\s|/\*.*?\*/)*',sel,re.S).group();S=re.split(r',(?![^(]*\))',sel[len(lead):]);h=[x for x in S if ':hover' in x]
        if not h:return m.group()
        r=[x for x in S if x not in h];return lead+(','.join(r)+'{'+body+'}' if r else '')+'@media(hover:hover){'+','.join(h)+'{'+body+'}}'
    return re.sub(r'([^{}]+)\{([^{}]*)\}',rule,css)
assert hover('a{b:c}/* x */d:hover,e:focus{f:g}')=='a{b:c}/* x */e:focus{f:g}@media(hover:hover){d:hover{f:g}}'
