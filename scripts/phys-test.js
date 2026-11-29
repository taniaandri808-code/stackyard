import assert from 'node:assert/strict';
import * as THREE from '../game/vendor/three.min.js';
import {Body, World} from '../game/src/physics.js';

const report=(name,fn)=>{try{fn();console.log(`PASS ${name}`)}catch(error){console.log(`FAIL ${name}: ${error.message}`);process.exitCode=1}};

report('five-box stack settles and sleeps',()=>{
  const world=new World();
  for(let i=0;i<5;i++)world.add(new Body({size:[1,1,1],position:new THREE.Vector3(0,.5+i,0),mass:1}));
  for(let i=0;i<300;i++)world.step(1/60);
  const still=world.bodies.every(body=>body.sleeping||body.velocity.length()<.12);
  assert.ok(still,`not still: ${world.bodies.map(b=>`${b.position.y.toFixed(2)}:${b.velocity.length().toFixed(2)}:${b.sleeping}`).join(', ')}`);
  assert.ok(world.bodies.every(body=>body.position.y>=body.half.y-.03),'a box sank through the floor');
});

report('sphere rolls down rotated ramp',()=>{
  const world=new World();
  const ramp=new Body({shape:'ramp',size:[8,.4,4],position:new THREE.Vector3(0,1.5,0),mass:0});
  ramp.quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),.2);
  world.add(ramp);
  const ball=new Body({shape:'sphere',size:[.8,.8,.8],position:new THREE.Vector3(2,2.5,0),mass:1});
  world.add(ball);
  for(let i=0;i<300;i++)world.step(1/60);
  assert.ok(ball.position.x<1,`ball did not roll meaningfully downhill (x=${ball.position.x.toFixed(2)})`);
  assert.ok(Number.isFinite(ball.position.y),'ball position became non-finite');
});
