import { test } from "node:test";
import assert from "node:assert/strict";
import { tariff } from "../site/tariff.js";
const options=[0.25,30], rows=[[100,10],[2000,.5]];
test("standing charges and one shifted appliance",()=>{
  const t=tariff(options,rows,.1,.5,[0,.5]);
  assert.deepEqual(t,{total:"25.50",flat:"30.00",difference:"4.50",moreExpensive:false,
    peakEnergy:"30.00",offEnergy:"30.00",peakCharge:"7.50",offCharge:"3.00",standing:"15.00"});
});
test("unchanged usage at the same rate incurs standing charge once",()=>{
  const t=tariff(options,rows,.25,.5,[10,.5]);
  assert.equal(t.total,"30.00");
  assert.equal(t.difference,"0.00");
});
test("higher off rate shows extra cost, zero usage keeps standing fee",()=>{
  assert.equal(tariff(options,rows,.5,.5,[10,.5]).moreExpensive,true);
  assert.equal(tariff([.25,1],[[100,0]],.1,.5,[0]).total,"0.50");
});
test("reject impossible hours, malformed prices, shapes and precision",()=>{
  for (const hours of [[11,0],[],[-1,0],[0,.501],["",0]])
    assert.throws(()=>tariff(options,rows,.1,.5,hours));
  assert.throws(()=>tariff(options,rows,-.1,.5,[0,0]));
  assert.throws(()=>tariff(options,rows,.1,.00001,[0,0]));
});
test("round aggregate exact cost only once",()=>{
  // 1 kWh at 0.0049 plus another 1 kWh at 0.0049 rounds aggregate to 0.01.
  const t=tariff([.0049,1],[[1000,1],[1000,1]],.0049,0,[0,1]);
  assert.equal(t.total,"0.01");
});
