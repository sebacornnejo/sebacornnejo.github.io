import urllib.request, urllib.parse, os, sys, concurrent.futures as cf
OUT=sys.argv[1]
MR="https://geo.vliz.be/geoserver/MarineRegions/wfs?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&typeNames=MarineRegions:"
iho={4325:'',4366:'',4276:'',4365:'',4261:'',4364:'',4361:'',4347:'',4338:'',4360:'',4349:'',3324:'',4291:'',4253:'',2357:'',4265:'',4267:'',4266:'',3351:'',3386:'',3314:'',4280:'',3315:'',4359:'',4358:'',4300:'',2402:'',2407:'',4248:'',2359:'',2389:'',4274:'',3320:'',4269:'',3322:'',4263:'',4290:'',4344:'',4289:'',4275:'',3363:'',4306:''}
eez=[8444,8379,8446,8440,8439,8380,8382,21787,8381,8450,8386,8309,8308,8385,8388,8312,8310,8338,8384,8311,8361,8362,8364,8401,8435,8363,8443,8315,8325,8318,8403,8453,33181,8437,62589,8383,8402,8387,8389]
jobs={f'iho_{k}.json':MR+'iho&cql_filter='+urllib.parse.quote(f'mrgid={k}') for k in iho}
jobs|={f'eez_{k}.json':MR+'eez&cql_filter='+urllib.parse.quote(f'mrgid={k}') for k in eez}
jobs['longhurst.json']=MR+'longhurst'
jobs['ccamlr.json']='https://gis.ccamlr.org/geoserver/gis/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=gis:mpas&outputFormat=application/json&srsName=EPSG:4326'
jobs['chile.json']='https://geoportal.subpesca.cl/server/rest/services/IDE_PUBLICO/SRMPUB_AMARINAS_PROT/MapServer/0/query?where=1%3D1&outFields=*&f=geojson&outSR=4326&maxAllowableOffset=0.005'
jobs['nz.json']='https://services1.arcgis.com/3JjYDyG3oajxU6HO/arcgis/rest/services/DOC_Marine_Reserves/FeatureServer/0/query?where=1%3D1&outFields=Name&f=geojson&outSR=4326&maxAllowableOffset=0.005'
jobs['noaa_names.json']='https://services2.arcgis.com/C8EMgrsFcRFL6LrL/arcgis/rest/services/NOAA_MPA_Inventory_2023/FeatureServer/0/query?where=AreaKm%3E3000&outFields=Site_Name,Site_ID&returnGeometry=false&f=json'
jobs['capad_names.json']='https://gis.environment.gov.au/gispubmap/rest/services/ogc_services/CAPAD/FeatureServer/1/query?where=1%3D1&outFields=NAME&returnDistinctValues=true&returnGeometry=false&f=json'
def go(kv):
    f,u=kv; p=os.path.join(OUT,f)
    if os.path.exists(p) and os.path.getsize(p)>500: return f,'cached'
    for a in range(2):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'research-script'}),timeout=50).read()
            open(p,'wb').write(b); return f,len(b)
        except Exception as e: err=repr(e)[:90]
    return f,err
with cf.ThreadPoolExecutor(8) as ex:
    r=list(ex.map(go,jobs.items()))
bad=[x for x in r if not isinstance(x[1],int) and x[1]!='cached' or (isinstance(x[1],int) and x[1]<500)]
print(len(r),'ok total MB',sum(x[1] for x in r if isinstance(x[1],int))/1e6,'bad',bad)
