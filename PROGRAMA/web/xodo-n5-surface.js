(function(G){'use strict';
const node=typeof module==='object'&&module.exports,T=node?require('./player-texturas-core.js'):G.PlayerTexture,Q=node?require('./studio-games-quality.js'):G.SGQuality;
const channels=['albedo','normal','roughness','metallic','ao'];
const recipe=T.normalize({kind:'metal',level:5,color:'#ffffff',seed:530,rough:.5,metal:1,wear:0,moss:0,wet:0});
const cache=new Map();
function pack(size=512){if(!cache.has(size)){const maps={};for(const k of channels)maps[k]=T.render(recipe,size,k);cache.set(size,{level:5,size,target:Q.recipe(5).texture,channels:maps})}return cache.get(size)}
const api={pack,channels,recipe};if(node)module.exports=api;else G.XodoN5Surface=api;
})(globalThis);
