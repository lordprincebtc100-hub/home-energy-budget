import { calculate } from "./engine.js";

function units(value, precision, max, label) {
  const text = String(value).trim(), [whole,fraction=""] = text.split(".");
  if (text.length > 30 || !/^\d+(?:\.\d+)?$/.test(text) ||
      fraction.length > precision || Number(text) > max)
    throw Error(label + " must be from 0 to " + max + " with up to " + precision + " decimals.");
  return BigInt(whole + fraction.padEnd(precision,"0"));
}
const displayMoney = n => (Number(n)/100).toLocaleString("en-US", {
  minimumFractionDigits:2, maximumFractionDigits:2,
});
const displayEnergy = n => (Number(n)/100000).toLocaleString("en-US", {
  minimumFractionDigits:2, maximumFractionDigits:2,
});
const centRound = n => (n+5000000n)/10000000n;

export function tariff(options, rows, offRate, standing, offHours) {
  calculate(options, rows); // Retain the original validated plan domain.
  if(!Array.isArray(offHours) || offHours.length !== rows.length)
    throw Error("Enter off-peak hours for each appliance.");
  const peak = units(options[0],4,10000,"Peak price");
  const days = BigInt(String(options[1]).trim());
  const off = units(offRate,4,10000,"Off-peak price");
  const fixed = units(standing,4,10000,"Daily standing charge") * days * 100000n;
  let peakEnergy=0n, offEnergy=0n;
  rows.forEach(([watts,hours],i) => {
    const total = units(hours,2,24,"Hours per day");
    const reduced = units(offHours[i],2,24,"Row " + (i+1) + " off-peak hours");
    if (reduced > total) throw Error("Row " + (i+1) + ": off-peak hours exceed total daily hours.");
    const power=BigInt(String(watts).trim());
    peakEnergy += power * (total-reduced) * days;
    offEnergy += power * reduced * days;
  });
  const peakCharge = peakEnergy * peak;
  const offCharge = offEnergy * off;
  const total = centRound(peakCharge+offCharge+fixed);
  const flat = centRound((peakEnergy+offEnergy)*peak+fixed);
  const difference = flat-total;
  return {
    total:displayMoney(total), flat:displayMoney(flat),
    difference:displayMoney(difference < 0n ? -difference : difference),
    moreExpensive:difference<0n,
    peakEnergy:displayEnergy(peakEnergy),offEnergy:displayEnergy(offEnergy),
    peakCharge:displayMoney(centRound(peakCharge)),offCharge:displayMoney(centRound(offCharge)),
    standing:displayMoney(centRound(fixed)),
  };
}
