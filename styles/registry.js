/* SceneBrief style registry v1 — dependency-free, browser/classic script or CommonJS. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.SceneBriefStyles=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const profiles=new Map();
  function register(p){
    if(!p||typeof p.id!=="string"||!p.id||typeof p.draw!=="function"||typeof p.backendMethod!=="string")throw new TypeError("Invalid style profile");
    if(profiles.has(p.id))throw new Error("Duplicate style: "+p.id);
    const frozen=Object.freeze({...p,quality:Object.freeze({...p.quality}),palette:Object.freeze({...p.palette})});
    profiles.set(p.id,frozen);return frozen;
  }
  function resolve(id){
    if(!profiles.has(id))throw new Error("Unknown style: "+id);
    return profiles.get(id);
  }
  function list(){return Array.from(profiles.values());}
  function mount(adapter,id="tactical-wireframe"){
    if(!adapter||typeof adapter.applyStyle!=="function")throw new TypeError("Style adapter requires applyStyle(profile)");
    let current=null,disposed=false;
    function set(next){
      if(disposed)throw new Error("Style mount disposed");
      const p=resolve(next);
      if(typeof adapter[p.backendMethod]!=="function")throw new Error("Backend does not support "+p.id);
      if(p===current)return p;
      try{adapter.applyStyle(p);}catch(err){if(current)adapter.applyStyle(current);throw err;}
      current=p;return p;
    }
    set(id);
    return Object.freeze({
      get profile(){return current;},set,
      draw(frame){if(disposed)throw new Error("Style mount disposed");return current.draw(adapter,frame,current);},
      dispose(){if(!disposed){disposed=true;adapter.disposeStyle?.();}}
    });
  }
  register({id:"tactical-wireframe",name:"战术线框",version:1,backendMethod:"drawWireframe",
    palette:{background:"#101b1e",foreground:"#61c2bf",accent:"#e2a45d"},
    quality:{outline:false,shadow:"none",shadowSamples:0,paperTexture:false,maxDpr:1.25,maxWidth:1600,maxHeight:1000},
    draw:(adapter,frame,p)=>adapter.drawWireframe(frame,p)});
  register({id:"illustrated-diorama",name:"手绘微缩三维",version:1,backendMethod:"drawIllustrated",
    palette:{background:"#d7dcd0",foreground:"#505443",accent:"#d1ae57"},
    quality:{outline:true,shadow:"cached-static-contact",shadowSamples:4,shadowSize:1024,paperTexture:true,maxDpr:1.25,maxWidth:1600,maxHeight:1000},
    draw:(adapter,frame,p)=>adapter.drawIllustrated(frame,p)});
  return Object.freeze({register,resolve,list,mount});
});
