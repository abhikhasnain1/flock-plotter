// orbit / zoom edit either the base camera or, with keys on, the nearest key
function editTarget(){if(S.p.useKeys&&S.keys.length){let best=S.keys[0];for(const k of S.keys)if(Math.abs(k.t-S.step)<Math.abs(best.t-S.step))best=k;return best}return null}
function camOrbit(dx,dy){const k=editTarget();if(k){k.yaw-=dx*.006;k.pitch=clamp(k.pitch+dy*.006,-1.5,1.5);renderKeys()}else{S.cam.yaw-=dx*.006;S.cam.pitch=clamp(S.cam.pitch+dy*.006,-1.5,1.5)}}
function camZoom(m){const k=editTarget(),auto=S.cam.mode==='fit'||S.cam.mode==='chase';
  if(k){if(auto)k.framing=clamp(k.framing*m,.004,6);else k.dist=clamp(k.dist*m,.15,5000);renderKeys()}
  else if(auto){S.p.framing=clamp(S.p.framing*m,.004,6);syncCtl('framing')}else S.cam.dist=clamp(S.cam.dist*m,.15,5000)}

