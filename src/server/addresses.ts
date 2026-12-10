import { BlockList, isIP } from 'node:net';
import { networkInterfaces, hostname } from 'node:os';
const privateNets = new BlockList();
for (const [ip, bits] of [
  ['127.0.0.0', 8],
  ['10.0.0.0', 8],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['169.254.0.0', 16],
] as const)
  privateNets.addSubnet(ip, bits, 'ipv4');
privateNets.addAddress('::1', 'ipv6');
privateNets.addSubnet('fc00::', 7, 'ipv6');
privateNets.addSubnet('fe80::', 10, 'ipv6');
export function privateAddress(address: string) {
  const ip = address.split('%')[0];
  const family = isIP(ip);
  return !!family && privateNets.check(ip, family === 6 ? 'ipv6' : 'ipv4');
}
export function interfaces() {
  const ips = new Set(['127.0.0.1']);
  for (const [name, list] of Object.entries(networkInterfaces()))
    for (const a of list ?? []) {
      if (privateAddress(a.address))
        ips.add(a.family === 'IPv6' && a.scopeid && !a.address.includes('%') ? a.address + '%' + name : a.address);
    }
  return [...ips];
}
export const localName = () => hostname().split('.')[0].toLowerCase() + '.local';
export function joinHosts(bindHosts: readonly string[]) {
  const names = new Set(['localhost', localName()]);
  for (const host of bindHosts) {
    if (host === '0.0.0.0' || host === '::') {
      const family = isIP(host);
      for (const ip of interfaces()) if (isIP(ip) === family) names.add(ip);
    } else {
      names.add(host);
    }
  }
  return [...names];
}
export const authority = (ip: string, port: number) => (ip.includes(':') ? '[' + ip + ']' : ip) + ':' + port;
