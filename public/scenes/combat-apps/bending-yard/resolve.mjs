const assetPaths={"angtexture.png":"../data/9ef0220e4d65fb42d6b0.png","hdri/spruit_sunrise.hdr":"../data/be35af1e825dc7506df4.hdr","models/Standing Idle.fbx":"../data/b073abd9334d9094caf4.fbx"};
function localSourceAsset(value) {
  if(typeof value!=='string'||/^(data:|blob:)/.test(value))return value;
  let path;try{path=decodeURIComponent(new URL(value,document.baseURI).pathname);}catch{return value;}
  const directory=path.match(/(?:^|\/)(models|animations|textures|hdri|contact)\/(.*)$/);
  const name=directory?directory[1]+'/'+directory[2]:path.split('/').at(-1);
  return assetPaths[name]?new URL(assetPaths[name],import.meta.url).href:value;
}
window.localSourceAsset=localSourceAsset;
const realFetch=window.fetch.bind(window);
window.fetch=(resource,init)=>{
  const old=resource instanceof Request?resource.url:String(resource),next=localSourceAsset(old);
  return realFetch(old===next?resource:resource instanceof Request?new Request(next,resource):next,init);
};

await import("./entry.mjs");
