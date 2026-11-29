import * as THREE from '../vendor/three.min.js';
import {PHYSICS} from './config.js';

export class Body {
  constructor({shape='box', size=[1,1,1], position=new THREE.Vector3(), mass=1, color=0xffffff, kind='part', userData={}}={}) {
    this.shape=shape; this.size=new THREE.Vector3(...size); this.position=position.clone(); this.velocity=new THREE.Vector3();
    this.quaternion=new THREE.Quaternion(); this.angularVelocity=new THREE.Vector3(); this.mass=mass; this.invMass=mass>0?1/mass:0;
    this.color=color; this.kind=kind; this.userData=userData; this.sleeping=false; this.sleepFrames=0; this.grounded=false; this.mesh=null;
  }
  get radius(){return Math.max(this.size.x,this.size.y,this.size.z)*.5}
  get half(){return this.size.clone().multiplyScalar(.5)}
  get aabb(){const h=this.half;return {min:this.position.clone().sub(h),max:this.position.clone().add(h)}}
}

const overlap=(a,b)=>a.min.x<b.max.x&&a.max.x>b.min.x&&a.min.y<b.max.y&&a.max.y>b.min.y&&a.min.z<b.max.z&&a.max.z>b.min.z;
const normalFor=(a,b,axis)=>{const n=new THREE.Vector3();n[axis]=b.position[axis]>=a.position[axis]?1:-1;return n};

export class World {
  constructor(){this.bodies=[];this.time=0;this.gravity=new THREE.Vector3(0,PHYSICS.gravity,0);this.events=[]}
  add(body){this.bodies.push(body);return body}
  remove(body){const i=this.bodies.indexOf(body);if(i>=0)this.bodies.splice(i,1)}
  step(dt){
    this.time+=dt;this.events.length=0;
    for(const b of this.bodies){b.grounded=false;if(!b.invMass||b.sleeping)continue;let acceleration=this.gravity;for(const ramp of this.bodies)if(ramp.shape==='ramp'&&b.shape==='sphere'){const normal=new THREE.Vector3(0,1,0).applyQuaternion(ramp.quaternion).normalize();const local=b.position.clone().sub(ramp.position).applyQuaternion(ramp.quaternion.clone().invert());if(Math.abs(local.x)<ramp.half.x+b.radius&&Math.abs(local.z)<ramp.half.z+b.radius&&local.y>=-ramp.half.y&&local.y<ramp.half.y+b.radius+0.2){acceleration=this.gravity.clone().addScaledVector(normal,-this.gravity.dot(normal));b.grounded=false;break}}b.velocity.addScaledVector(acceleration,dt);b.position.addScaledVector(b.velocity,dt)}
    for(let iteration=0;iteration<8;iteration++){
      for(const body of this.bodies)if(body.invMass){const extent=body.shape==='sphere'?body.radius:body.half.y;if(body.position.y-extent<0){body.position.y=extent;if(body.velocity.y<0)body.velocity.y=-body.velocity.y*PHYSICS.restitution;if(Math.abs(body.velocity.y)<.35)body.velocity.y=0;body.velocity.x*=.9;body.velocity.z*=.9;body.grounded=true}}
      for(let i=0;i<this.bodies.length;i++)for(let j=i+1;j<this.bodies.length;j++){
        const a=this.bodies[i],b=this.bodies[j];if(!a.invMass&&!b.invMass)continue;
        if(a.shape==='ramp'&&b.shape==='sphere')this.sphereRamp(b,a);
        else if(b.shape==='ramp'&&a.shape==='sphere')this.sphereRamp(a,b);
        else if(overlap(a.aabb,b.aabb))this.collide(a,b);
      }
    }
    for(const b of this.bodies){if(!b.invMass)continue;b.velocity.multiplyScalar(.995);
      if(b.velocity.lengthSq()<PHYSICS.sleepSpeed**2&&b.grounded){b.velocity.set(0,0,0);if(++b.sleepFrames>=PHYSICS.sleepFrames)b.sleeping=true}
      else{b.sleepFrames=0;b.sleeping=false}
    }
  }
  collide(a,b){
    if(a.shape==='sphere'&&b.shape==='sphere')return this.sphereSphere(a,b);
    if(a.shape==='sphere')return this.sphereBox(a,b);
    if(b.shape==='sphere')return this.sphereBox(b,a);
    return this.boxBoxSAT(a,b);
  }
  sphereSphere(a,b){const delta=b.position.clone().sub(a.position),distance=delta.length();const depth=a.radius+b.radius-distance;if(depth<=0)return;this.resolveContact(a,b,distance>1e-6?delta.multiplyScalar(1/distance):new THREE.Vector3(0,1,0),depth)}
  sphereBox(sphere,box){const h=box.half;const closest=new THREE.Vector3(Math.max(box.position.x-h.x,Math.min(sphere.position.x,box.position.x+h.x)),Math.max(box.position.y-h.y,Math.min(sphere.position.y,box.position.y+h.y)),Math.max(box.position.z-h.z,Math.min(sphere.position.z,box.position.z+h.z)));const delta=sphere.position.clone().sub(closest);const distance=delta.length();const depth=sphere.radius-distance;if(depth<=0)return;const normal=distance>1e-6?delta.multiplyScalar(1/distance):new THREE.Vector3(0,1,0);this.resolveContact(box,sphere,normal,depth)}
  boxBoxSAT(a,b){let best=Infinity,bestAxis=null;for(const axis of ['x','y','z']){const depth=Math.min(a.aabb.max[axis],b.aabb.max[axis])-Math.max(a.aabb.min[axis],b.aabb.min[axis]);if(depth<=0)return;if(depth<best){best=depth;bestAxis=axis}}this.resolveContact(a,b,normalFor(a,b,bestAxis),best)}
  sphereRamp(sphere,ramp){const normal=new THREE.Vector3(0,1,0).applyQuaternion(ramp.quaternion).normalize();const local=sphere.position.clone().sub(ramp.position).applyQuaternion(ramp.quaternion.clone().invert());const half=ramp.half;if(Math.abs(local.x)>half.x+sphere.radius||Math.abs(local.z)>half.z+sphere.radius||local.y< -half.y-sphere.radius||local.y>half.y+sphere.radius)return;const surface=ramp.position.clone().add(new THREE.Vector3(local.x,half.y,local.z).applyQuaternion(ramp.quaternion));const offset=sphere.position.clone().sub(surface);const distance=offset.dot(normal);const depth=sphere.radius-distance;if(depth<=0)return;const correction=Math.max(0,depth-.001)*.82;sphere.position.addScaledVector(normal,correction);const normalSpeed=sphere.velocity.dot(normal);if(normalSpeed<0)sphere.velocity.addScaledVector(normal,-normalSpeed);const tangent=sphere.velocity.clone().addScaledVector(normal,-sphere.velocity.dot(normal));sphere.velocity.addScaledVector(tangent,-Math.min(.12,tangent.length()*.025));sphere.grounded=false}
  projectedHalf(body,axis){const h=body.half;const x=new THREE.Vector3(1,0,0).applyQuaternion(body.quaternion),y=new THREE.Vector3(0,1,0).applyQuaternion(body.quaternion),z=new THREE.Vector3(0,0,1).applyQuaternion(body.quaternion);return Math.abs(axis.dot(x))*h.x+Math.abs(axis.dot(y))*h.y+Math.abs(axis.dot(z))*h.z}
  resolveContact(a,b,normal,depth){const total=a.invMass+b.invMass;if(!total)return;const correction=Math.max(0,depth-0.001)*0.82/total;a.position.addScaledVector(normal,-correction*a.invMass);b.position.addScaledVector(normal,correction*b.invMass);if(normal.y<-.45&&b.invMass)b.grounded=true;if(normal.y>.45&&a.invMass)a.grounded=true;
    const relative=b.velocity.clone().sub(a.velocity),speed=relative.dot(normal);if(speed>=0)return;const impulse=-(1+PHYSICS.restitution)*speed/total;a.velocity.addScaledVector(normal,-impulse*a.invMass);b.velocity.addScaledVector(normal,impulse*b.invMass);const tangent=relative.addScaledVector(normal,-speed);if(tangent.lengthSq()>1e-8){tangent.normalize();const friction=Math.min(impulse*PHYSICS.friction,relative.length()/total);a.velocity.addScaledVector(tangent,friction*a.invMass);b.velocity.addScaledVector(tangent,-friction*b.invMass)}if(-speed>.8)this.events.push({type:'impact',position:a.position.clone().lerp(b.position,.5),strength:-speed,a,b})}
  raycast(origin,direction,maxDistance=100){let hit=null;for(const b of this.bodies){const to=b.position.clone().sub(origin),distance=to.dot(direction);if(distance<0||distance>maxDistance)continue;const closest=origin.clone().addScaledVector(direction,distance);if(closest.distanceToSquared(b.position)<b.radius*b.radius&&(!hit||distance<hit.distance))hit={body:b,distance,point:closest}}return hit}
}
