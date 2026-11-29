import * as THREE from 'three';
import {COLORS} from './config.js';
import {Body} from './physics.js';

function gradientTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=2;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#6fa8c2');
  gradient.addColorStop(.48,'#f2c58a');
  gradient.addColorStop(1,'#f7dfb0');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,2,256);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}

function groundTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#b9a66f';ctx.fillRect(0,0,256,256);
  for(let i=0;i<180;i++){
    const x=Math.random()*256,y=Math.random()*256;
    ctx.fillStyle=i%3?'rgba(87,119,67,.12)':'rgba(233,198,119,.16)';
    ctx.fillRect(x,y,2+Math.random()*5,2+Math.random()*5);
  }
  ctx.strokeStyle='rgba(72,91,55,.2)';ctx.lineWidth=1;
  for(let i=0;i<=256;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke()}
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(5,4);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}

function addMesh(scene,geometry,material,position,cast=true){
  const mesh=new THREE.Mesh(geometry,material);mesh.position.copy(position);mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh;
}

export function buildWorld(scene,world){
  scene.background=gradientTexture();
  scene.fog=new THREE.Fog(0xf1c995,30,82);
  const hemi=new THREE.HemisphereLight(0xfff1d0,0x60734d,2.8);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffd18b,4.5);sun.position.set(-12,20,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;scene.add(sun);
  const ground=new THREE.Mesh(new THREE.BoxGeometry(45,.4,35),new THREE.MeshStandardMaterial({map:groundTexture(),color:0xffffff,roughness:1}));
  ground.position.y=-.2;ground.receiveShadow=true;scene.add(ground);
  world.add(new Body({size:[45,.4,35],position:new THREE.Vector3(0,-.2,0),mass:0,kind:'ground'}));
  for(let x=-17;x<18;x+=2){const post=addMesh(scene,new THREE.BoxGeometry(.16,2,.16),new THREE.MeshStandardMaterial({color:0x556d55,roughness:.9}),new THREE.Vector3(x,1,-10));post.castShadow=true}
  const rail=addMesh(scene,new THREE.BoxGeometry(36,.15,.15),new THREE.MeshStandardMaterial({color:0xe0a35c,roughness:.8}),new THREE.Vector3(0,2,-10));rail.castShadow=true;
  const ramp=addMesh(scene,new THREE.BoxGeometry(5,.45,4),new THREE.MeshStandardMaterial({color:0x849d79,roughness:.9}),new THREE.Vector3(-8,.25,2));ramp.rotation.z=-.18;
  const rampBody=new Body({shape:'ramp',size:[5,.45,4],position:ramp.position,mass:0});rampBody.quaternion.setFromEuler(ramp.rotation);world.add(rampBody);
  const wood=new THREE.MeshStandardMaterial({color:0xb87542,roughness:.9});
  for(let i=0;i<3;i++){
    const pallet=addMesh(scene,new THREE.BoxGeometry(2.7,.16,1.5),wood,new THREE.Vector3(7,.5+i*.22,-3));
    for(const x of [-.9,0,.9])addMesh(scene,new THREE.BoxGeometry(.16,.25,1.35),wood,new THREE.Vector3(7+x,.68+i*.22,-3));
  }
  for(let i=0;i<4;i++){
    const x=2+i*1.1;const cone=addMesh(scene,new THREE.ConeGeometry(.28,.8,12),new THREE.MeshStandardMaterial({color:i%2?0xf4c34e:0xef7650,roughness:.7}),new THREE.Vector3(x,.4,4));
    addMesh(scene,new THREE.CylinderGeometry(.38,.38,.08,12),new THREE.MeshStandardMaterial({color:0xf1dfb3,roughness:.8}),new THREE.Vector3(x,.04,4),false);
    cone.castShadow=true;
  }
  const crates=[];for(let i=0;i<5;i++)crates.push(addMesh(scene,new THREE.BoxGeometry(1.3,1.3,1.3),new THREE.MeshStandardMaterial({color:i%2?0xa9673c:0xc17d45,roughness:1}),new THREE.Vector3(7+(i%2)*1.5,.65,-3+Math.floor(i/2)*1.5)));
  const signMaterial=new THREE.MeshStandardMaterial({color:0xd08a4a,roughness:.9});
  addMesh(scene,new THREE.BoxGeometry(4.5,1.8,.16),signMaterial,new THREE.Vector3(-10,3.6,-9.75));
  for(const x of [-11.5,-8.5])addMesh(scene,new THREE.BoxGeometry(.18,2.5,.18),wood,new THREE.Vector3(x,2.1,-9.75));
  return {ground};
}

export {gradientTexture,groundTexture};
