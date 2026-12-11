DungeonRush LAN co-op — player guide

Host a party
1. Install Node.js 24 or newer from https://nodejs.org/ on the host computer.
   Unzip the whole archive first. Players only need a desktop browser.
2. Windows: double-click start-server.bat. macOS: double-click start-server.command.
   If Finder blocks it, right-click and choose Open, or open Terminal in the
   extracted folder and run: node server.mjs
   Linux: open a terminal in the extracted folder and run ./start-server.sh.
3. Leave the server window open. On this computer, open its localhost link.
   Give friends the printed .local or LAN IP link and the six-character code.
   Use the same address every time: your browser keeps progress per origin.
4. Choose a name and a seat: Tank, Healer, DPS 1, DPS 2 or DPS 3. Repeated DPS
   classes are welcome. Up to eight people can connect, including people waiting
   and seats reserved for reconnects. Use a separate browser profile per player.
5. The leader chooses the dungeon, depth and AI classes. AI picks start from the
   first seated leader's saved Party and edits also update that leader's profile.
   The depth cannot exceed the lowest seated player's Seal. Seated players click
   Ready. After two minutes without Ready the host can move a player to waiting.
   The host can confirm Start with open seats even when others are still waiting.

Companion gear
Protocol 6 sends each seated player’s specialization, four equipped skills,
progression summary and bag together. Protocol 4 and 5 clients cannot join.
The host pools the bags of seated players when the run starts. Each human
keeps their equipped items. AI seats borrow compatible pieces in seat order,
with standard gear as a floor. The lobby lists each selected piece and lender.
Waiting players do not lend items. Takeovers keep the gear already in the run.
Use a matching client and server. This private room trusts each player's bag
as it trusts their equipped gear. Loans never transfer items between profiles.

During play
Escape opens the menu while everyone and the clock keep moving. A waiting player
whose Seal meets the depth can take an open AI seat. They inherit its class,
specialization, skills, gear, health, cooldowns, position and any remaining respawn time.
After a disconnect your seat stands still for three seconds, then AI covers it.
Reconnect in the same tab within 90 seconds to reclaim it. Leave run gives up
that seat immediately; you cannot return to that run. AI plays on if no humans
remain. Only the current leader may abandon the run for everyone.

Rewards
If you hold a seat at the finish, you receive ordinary rewards for the class
you played, even after a late takeover. If you lose your connection at the
finish, reconnect with your original tab before its 90-second reservation ends
to collect. Reloading does not award a result twice. Waiting, leaving the run,
an expired reservation, abandonment or stopping the server gives no reward.
Practice, debug and custom tuning can also suppress rewards. Settings → Profile
transfer can export your profile and import it at another host. Import backs up
your previous good save. Use one active LAN tab per browser profile.

Networking
Use a trusted private home network. There is no encryption. Do not forward
ports on the router. Allow Node through the host firewall on private networks
only. On Windows, choose Private networks in Defender Firewall. On macOS allow
incoming connections for Node. On Linux scope any inbound TCP rule to your
local subnet. The server listens on 0.0.0.0 (all IPv4 interfaces) on TCP 47615 by default. If busy it tries the next nine
ports. Use the port it prints. An explicit --port does not fall back.
If .local fails, use the printed IP address. Check both devices are on the same
network; guest/AP isolation, VPN routes and some hotspots prevent peer access.
Reload from the host for a version mismatch. Use Ethernet or a stronger Wi-Fi
signal for lag. Keep the host awake. Gamepad hardware has not been verified.

Stop with Ctrl+C. Closing the server ends the run; closing the host player's
browser only disconnects their seat. There is no host migration or run resume.
For command-line options: node server.mjs --help
Optional --record DIRECTORY saves inputs, names and starting role summaries (level,
talents, gear and Seal) for completed runs. No IPs, full profiles or tokens; use node server.mjs --replay FILE to replay.
No files are written by default. --allow-public and --no-code relax protections;
neither is needed for ordinary private hosting. Do not use on public networks.

Tier A contains JavaScript and requires Node. The release smoke was run on
macOS arm64. Other platforms, including Windows and Linux, remain untested.

Weak connections
The host streams 30 authoritative snapshots per second. Current clients send binary tagged controls, movements and skill requests; acknowledgements are cumulative. Under latency the host batches consecutive snapshots, retaining up to two seconds of unsent simulation history. The browser plays buffered frames in order and reconnects with the seat token and a fresh full snapshot after the window expires. Local movement and attack wind-up are predicted visually and reconciled with acknowledged inputs. Damage, costs, cooldowns and rewards settle on the host.
