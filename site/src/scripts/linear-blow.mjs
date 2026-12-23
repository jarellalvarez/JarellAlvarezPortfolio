// Measure a sustained rise above room tone. A cough or a dropped frame can't fill the meter.
export function blowDetector(){
  let elapsed = 0, held = 0, floor = .0004;
  const room = [];
  return (rms, seconds) => {
    const dt = Math.min(.05, Math.max(0,seconds));
    elapsed += dt;
    if(elapsed < .28){
      room.push(rms);
      return { calibrating:true, progress:0 };
    }
    if(room.length){
      room.sort((a,b)=>a-b);
      floor=Math.max(.0003,room[Math.floor(room.length*.25)]);
      room.length=0;
    }
    // Keep a ceiling so blowing as soon as permission is granted also works.
    const threshold=Math.min(.018,Math.max(.0016, floor*1.85+.0005));
    if(rms>threshold) held+=dt;
    else{
      held=Math.max(0,held-dt*1.45);
      floor += (rms-floor)*Math.min(1,dt*(rms<floor?6:1));
    }
    return {calibrating:false, progress:Math.min(1,held/.65)};
  };
}
