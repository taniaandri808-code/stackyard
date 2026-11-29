import * as THREE from 'three';
const TYPES=['block','plank','sphere','cylinder','wedge','barrel','ball','gust'];
export function setupShot(name,spawner){
  const shot=new URLSearchParams(location.search).get('shot')||name||'toolbar';
  const layouts={
    toolbar:[['block',-2,0,0],['block',-1,0,0],['block',2,1,-1],['plank',3,0,1]],
    collapse:Array.from({length:8},(_,i)=>['block',0,i,0]),
    launch:[['block',-5,0,0],['plank',-3,0,0],['barrel',4,0,-2]],
    house:[['block',-2,0,0],['block',0,0,0],['block',2,0,0],['block',-2,1,0],['block',2,1,0],['block',-2,2,0],['block',2,2,0],['plank',0,1,0],['plank',0,2,0],['plank',0,3,0],['block',-1,3,0],['block',1,3,0]]
  };
  for(const [type,x,y,z] of layouts[shot]||layouts.toolbar){spawner.select(TYPES.indexOf(type));spawner.place(new THREE.Vector3(x,y,z))}
  spawner.select(0);
  if(shot==='collapse'){
    const tower=spawner.spawned.filter(body=>body.userData.type==='block');
    for(const [i,body] of tower.entries()){
      body.position.y+=.35;
      body.quaternion.setFromEuler(new THREE.Euler(0,0,(i%2?-.2:.16)*(i+1)));
      body.velocity.set(i===0?5.8:i<4?2.4:-.8,i===0?2.2:i<4?1.2:.35,i===0?1.4:i%2?.7:-.5);
      body.sleeping=false;body.sleepFrames=0;
    }
  }
  if(shot==='launch'){
    const projectile=spawner.launchProjectile(new THREE.Vector3(-1,2,3));
    projectile.velocity.set(4,5,-8);
    spawner.startWreckingBall(new THREE.Vector3(1,0,-3));
    spawner.update(.8);
  }
  if(shot==='house')spawner.events.onShot?.('house');
  return shot;
}
