import urllib.request, urllib.parse, os, sys, json, concurrent.futures as cf
O=sys.argv[1]; J={}
N='https://services2.arcgis.com/C8EMgrsFcRFL6LrL/arcgis/rest/services/NOAA_MPA_Inventory_2023/FeatureServer/0/query?'
C='https://gis.environment.gov.au/gispubmap/rest/services/ogc_services/CAPAD/FeatureServer/1/query?'
def u(b,w,f): return b+urllib.parse.urlencode(dict(where=w,outFields=f,f='geojson',outSR=4326,maxAllowableOffset=0.01))
for k in 'MNM1 MNM6 MNM7 MNM8 MNM10 NMS11 NMS13 NMS4'.split(): J['noaa_'+k]=u(N,f"Site_ID='{k}'",'Site_Name,Site_ID')
for k in ['Great Barrier Reef','Coral Sea','Lord Howe','South-west Corner','Ningaloo','Kimberley','Murray','Tasman Fracture']:
    J['capad_'+k]=u(C,f"NAME='{k}'",'NAME,PA_ID')
def go(kv):
    try:
        b=urllib.request.urlopen(urllib.request.Request(kv[1],headers={'User-Agent':'research-script'}),timeout=55).read()
        n=len(json.loads(b).get('features',[])); ex=json.loads(b).get('exceededTransferLimit') or json.loads(b).get('properties')
        open(os.path.join(O,kv[0]+'.json'),'wb').write(b); return kv[0],n,len(b),ex
    except Exception as e: return kv[0],repr(e)[:100]
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(go,J.items()): print(r)
