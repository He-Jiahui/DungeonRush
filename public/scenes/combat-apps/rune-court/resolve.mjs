const assetPaths={"contact/p.jpg":"../data/cb1c8a15e7c309f4adf4.jpg","hdri/spruit_sunrise.hdr":"../data/be35af1e825dc7506df4.hdr","models/cast1.fbx":"../data/d842a82b31708a5154da.fbx","models/cast2.fbx":"../data/c67b70ee9da204f4fe29.fbx","models/cast3.fbx":"../data/10c70ac13f7bcde18a29.fbx","models/diffuse.png":"../data/245252e5d06cc630b96d.png","models/drone.glb":"../data/0a76415a6ea716f5b452.glb","models/dummy.fbx":"../data/bd3eba58303b363118f0.fbx","models/Idle.fbx":"../data/045744f253bb9feca0d5.fbx","models/monowheelArmyBot.glb":"../data/5f36fc08b97de1e22ddd.glb","models/phoenix_bird.glb":"../data/cb68b7f4827d6f7bee47.glb","textures/cathedral/ao.jpg":"../data/fc4ff28e363998c90cc0.jpg","textures/cathedral/color.jpg":"../data/d72848c7dd7a3059f33a.jpg","textures/cathedral/normal.jpg":"../data/e3fc117f64c6b1917ddf.jpg","textures/cathedral/roughness.jpg":"../data/98462c102c9558faa0d1.jpg"};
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
