from pathlib import Path
import json,openpyxl
import argparse
from pathlib import Path as SourcePath

parser = argparse.ArgumentParser(description='Read a local occupation research package')
parser.add_argument('package', type=SourcePath, help='Directory with this occupation’s workbook and scenario files')
package = parser.parse_args().package
p=package;root=Path(__file__).resolve().parents[1]
w=openpyxl.load_workbook(p/'US-software-evidence.xlsx',data_only=True)
def rows(name):
 a=list(w[name].values);return [dict(zip(a[0],r)) for r in a[1:] if r[0] is not None]
ranges=json.loads((p/'US-software-parameter-ranges.json').read_text())['parameters']
rename={'Estimation method':'Method','Source IDs':'Supporting IDs','Permissible range':'Valid domain','Evidence and rationale':'Evidence or rationale','Derivation':'Calculation'}
rs=[{rename.get(k,k):v for k,v in r.items()} for r in ranges]
lit=[dict(x,ID=x['Source ID'],**{'Authors / corporate author':x['Authors'],'Year / edition':x['Year / version'],'Locator':x['Exact location']}) for x in rows('Sources')]
evidence=[dict(x,**{'Original definition and units':x['Original units and definition'],'Source locator':x['Exact location'],'Transfer limitation':str(x['Applicability'])+' '+str(x['Limitations'])}) for x in rows('Evidence')]
profiles=[{'Segment':'All work settings','Task definition':x['Task group'],'b central':x['Central share'],'b restricted profile':x['Meeting-heavy share'],'b widespread profile':x['Coding-heavy share'],'u central':x['Central reach'],'s central':x['Central saving']} for x in rows('Task portfolios')]
data={'central':json.loads((p/'US-software-scenario.json').read_text()),'ranges':rs,'workbook':{'Literature':lit,'Evidence':evidence,'Profiles':profiles},'checks':rows('Sensitivity')[:7]}
(root/'dist/software-data.js').write_text('globalThis.SoftwareData='+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';')
