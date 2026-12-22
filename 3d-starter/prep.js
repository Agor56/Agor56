// STL -> welded, centred binary (positions + indices)
const fs=require('fs');const b=fs.readFileSync(process.argv[2]);const n=b.readUInt32LE(80);if(84+n*50!==b.length)throw 'not binary stl '+n+' '+b.length;
const map=new Map(),pos=[],idx=new Uint32Array(n*3);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
for(let i=0;i<n;i++)for(let v=0;v<3;v++){const o=84+i*50+12+v*12,k=b.toString('latin1',o,o+12);let j=map.get(k);if(j===undefined){j=pos.length/3;map.set(k,j);for(let a=0;a<3;a++){const x=b.readFloatLE(o+a*4);pos.push(x);mn[a]=Math.min(mn[a],x);mx[a]=Math.max(mx[a],x)}}idx[i*3+v]=j}
console.log('tris',n,'verts',pos.length/3,'size',mx.map((x,i)=>+(x-mn[i]).toFixed(3)));
fs.writeFileSync('a/pos.bin',Buffer.from(new Float32Array(pos).buffer));fs.writeFileSync('a/idx.bin',Buffer.from(idx.buffer));fs.writeFileSync('a/box.json',JSON.stringify({mn,mx}));
