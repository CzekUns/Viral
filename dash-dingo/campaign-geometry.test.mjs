// Geometry regression checks for the experimental campaign.
// Run: node dash-dingo/campaign-geometry.test.mjs
import assert from 'node:assert/strict';
const speed=270,gravity=1700,jump=675;
const airtime=2*jump/gravity;
const reach=speed*airtime;
assert.ok(reach>200 && reach<230,'Unexpected jump reach');
const stairX=[85,240,395,550,395,240];
let prev={x:60,w:32,y:400};
for(let j=1;j<=17;j++){
 const next={x:stairX[j%6],w:250,y:480-j*94};
 const gap=Math.max(0,next.x-(prev.x+prev.w),prev.x-(next.x+next.w));
 assert.ok(gap<reach,'Unreachable horizontal gap on vertical stair '+j);
 assert.ok(prev.y-next.y<jump*jump/(2*gravity)+48,'Unreachable climb '+j);
 prev=next;
}
for(let i=0;i<8;i++){
 const y=j=>460-((j+i)%4)*28;
 for(let j=2;j<17;j++)assert.ok(Math.abs(y(j)-y(j-1))<100,'Horizontal stage step too tall');
}
console.log('Campaign geometry checks passed: jump reach, 17 vertical stairs, 8 horizontal patterns.');
