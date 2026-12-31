import {isIP} from "node:net";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import maxmind from "maxmind";

function database(name) {
  try {
    const path = new URL("../../node_modules/@ip-location-db/"+name+"-mmdb/"+name+".mmdb",import.meta.url);
    return new maxmind.Reader(readFileSync(path));
  } catch {
    console.warn("Audit lookup unavailable:", name);
  }
}
const countries = database("geo-whois-asn-country");
const networks = database("asn");
const regions = new Intl.DisplayNames(["en"],{type:"region"});

export function networkInfo(address="") {
  const ip = address.replace(/^::ffff:(?=\d+\.)/i,"");
  if (!isIP(ip)) return {};
  try {
    const code = countries?.get(ip)?.country_code;
    const asn = networks?.get(ip);
    return {
      ip, country:/^[A-Z]{2}$/.test(code) ? regions.of(code) : undefined,
      network: [asn?.autonomous_system_organization,
        asn?.autonomous_system_number && "AS"+asn.autonomous_system_number].filter(Boolean).join(" "),
    };
  } catch { return {ip}; }
}

export function deviceInfo(ua="") {
  const text = ua.slice(0,1024);
  const os = text.match(/(Android|Windows NT|Mac OS X|(?:CPU )?iPhone OS|CPU OS|Linux|CrOS)[ /]?([\d._]*)/i);
  const browser = text.match(/(Edg(?:A|iOS)?|OPR|Firefox|FxiOS|CriOS|SamsungBrowser)\/([\d.]+)/i)
    || text.match(/(Chrome|Version)\/([\d.]+)/i);
  const aliases = {Edg:"Edge", EdgA:"Edge", EdgiOS:"Edge", OPR:"Opera", CriOS:"Chrome",
    FxiOS:"Firefox", Version:"Safari", "CPU OS":"iPadOS", "iPhone OS":"iOS"};
  const label = match=>match && [aliases[match[1]] || match[1],match[2].replaceAll("_",".")].join(" ").trim();
  const type = /iPad|Tablet|Android(?!.*Mobile)/i.test(text) ? "Tablet"
    : /Mobile|iPhone/i.test(text) ? "Phone" : os ? "Computer" : "Unknown device";
  return [type,label(os),label(browser)].filter(Boolean).join(" · ");
}

// The UI only receives a one-way reference, never the JWT or database session key.
export function sessionRef(id) {
  return id ? createHash("sha256").update(String(id)).digest("hex").slice(0,16) : undefined;
}
