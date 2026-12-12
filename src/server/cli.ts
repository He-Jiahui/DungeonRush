import { randomInt } from 'node:crypto';
import { isIP } from 'node:net';
import { privateAddress } from './addresses';
export const DEFAULT_PORT = 47615;
export const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const generateCode = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
export function parseCli(argv: string[], env: NodeJS.ProcessEnv = {}) {
  const hosts: string[] = [];
  let port = DEFAULT_PORT,
    explicit = false,
    allowPublic = false,
    dev = false,
    noCode = false,
    name = 'DungeonRush',
    code = '',
    recordDir = '',
    tuning = '';
  function setPort(s: string) {
    port = Number(s);
    if (!/^\d+$/.test(s) || !Number.isInteger(port) || port > 65535 || (port !== 0 && port < 1024))
      throw Error('Choose port 1024–65535, or 0 for an available port.');
    explicit = true;
  }
  if (env.DUNGEONRUSH_PORT) setPort(env.DUNGEONRUSH_PORT);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      const v = argv[++i];
      if (!v || v.startsWith('--')) throw Error('Missing value for ' + arg);
      return v;
    };
    switch (arg) {
      case '--port':
        setPort(value());
        break;
      case '--host':
        hosts.push(value());
        break;
      case '--name':
        name = value();
        break;
      case '--code':
        code = value().toUpperCase();
        if (!new RegExp('^[' + alphabet + ']{6}$').test(code)) throw Error('Invalid six-character join code');
        break;
      case '--no-code':
        noCode = true;
        break;
      case '--allow-public':
        allowPublic = true;
        break;
      case '--dev':
        dev = true;
        break;
      case '--record':
        recordDir = value();
        break;
      case '--tuning':
        tuning = value();
        break;
      default:
        throw Error('Unknown option: ' + arg);
    }
  }
  if (!hosts.length) hosts.push('0.0.0.0');
  for (const host of hosts)
    if (!isIP(host) || (host !== '0.0.0.0' && !allowPublic && !privateAddress(host)))
      throw Error('Choose a private interface address, or explicitly use --allow-public.');
  if (!code) code = generateCode();
  return {
    port,
    explicit,
    hosts: [...new Set(hosts)],
    allowPublic,
    dev,
    noCode,
    name,
    code: noCode ? '' : code,
    recordDir,
    tuning,
  };
}
export type Config = ReturnType<typeof parseCli>;
