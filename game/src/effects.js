import * as THREE from 'three';

export class Effects {
  constructor(scene){this.scene=scene;this.particles=[];this.trails=[];this.shake=0}
  burst(position,color=0xffc866,count=8){for(let i=0;i<count;i++){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.045,6,4),new THREE.MeshBasicMaterial({color}));mesh.position.copy(position);this.scene.add(mesh);this.particles.push({mesh,life:.35+Math.random()*.25,velocity:new THREE.Vector3((Math.random()-.5)*3,Math.random()*3,(Math.random()-.5)*3)})}}
  dust(position){this.burst(position,0xd7c5a0,12);this.shake=Math.min(.22,this.shake+.08)}
  explosion(position){this.burst(position,0xff714f,30);this.burst(position,0xffd46a,18);this.shake=.35}
  trail(body){const material=new THREE.MeshBasicMaterial({color:0xffc866,transparent:true,opacity:.55});const trail={body,life:1.6,dots:[]};for(let i=0;i<5;i++){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.12-i*.014,8,6),material.clone());this.scene.add(mesh);trail.dots.push(mesh)}this.trails.push(trail)}
  update(dt){
    for(const p of this.particles){p.life-=dt;p.velocity.y-=8*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.scale.setScalar(Math.max(.01,p.life*2))}
    for(const p of this.particles.filter(p=>p.life<=0)){this.scene.remove(p.mesh);this.particles.splice(this.particles.indexOf(p),1)}
    for(const trail of this.trails){trail.life-=dt;if(trail.body?.position){const velocity=trail.body.velocity?.clone()||new THREE.Vector3();const direction=velocity.normalize();trail.dots.forEach((mesh,index)=>{mesh.position.copy(trail.body.position).addScaledVector(direction,-index*.28);mesh.material.opacity=Math.max(0,(trail.life*.4)*(1-index/trail.dots.length));mesh.scale.setScalar(Math.max(.05,trail.life*(1-index*.12)))});}}
    for(const trail of this.trails.filter(item=>item.life<=0)){for(const mesh of trail.dots)this.scene.remove(mesh);this.trails.splice(this.trails.indexOf(trail),1)}
    this.shake=Math.max(0,this.shake-dt*.7)
  }
}
