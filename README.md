# Donut Manager 3.3 — VPS edition

A single HTTPS dashboard for Java and Bedrock Minecraft accounts on servers that explicitly authorize automated clients and VPN connections. Five isolated VPN workers, five saved profiles per slot (25 total assigned profiles). Accounts and VPN Configuration are separate dashboard views. Domain names and public IPv4 endpoints are supported. No bot starts without its selected VPN and a matching tunnel route. The tested-on-user-VPS namespace permission correction is bundled in fresh installations.

## One-line VPS installation

On a fresh Ubuntu/Debian VPS with systemd, a public IPv4 and a sudo-enabled non-root SSH account, run the following line. Git is installed if missing. On AWS, the installer tries IMDSv2 for the public address; on other hosts it asks for the public IPv4. If metadata fails or returns the wrong address, set `PUBLIC_IP` explicitly. The installer requires a dedicated VPS because it enables IPv4 forwarding, and does not open cloud firewall ports automatically. Review the source before executing.

```bash
sudo apt-get update && sudo apt-get install -y git && git clone https://github.com/NotIND/donut-manager-v33.git "$HOME/donut-manager" && bash "$HOME/donut-manager/scripts/install-vps.sh"
```

The repository URL assumes you upload this ZIP to `NotIND/donut-manager-v33`. If you use another owner or repository name, replace the URL in the command and in this README. Do not install over an existing instance; see the purge instructions below. To set an explicit address, run `PUBLIC_IP=YOUR_VPS_IPV4 bash ~/donut-manager/scripts/install-vps.sh` after cloning. Optionally set `PORT=3001` (default 3000). Allow inbound TCP on the selected port **only from your trusted administrator IP** in the cloud firewall. Never publish `.ovpn`, auth credentials, `data/`, or runtime files in GitHub.

The script installs dependencies, a local Node 24 runtime, OpenVPN management, and enables `donut-manager.service` and `donut-vpn-admin.socket`. It checks the local HTTPS listener and prints the dashboard address. No Minecraft server address or VPN credentials are required during installation. The dashboard restarts automatically on failure and starts after reboot while the VPS is running; this does not guarantee uninterrupted availability. Enabled VPN workers also start after reboot, but bots are not automatically logged back in after a process restart.

## Open the dashboard

Use the printed `https://VPS_PUBLIC_IP:3000` URL. The initial username is `admin`. Retrieve the generated password through SSH:

```bash
cat ~/donut-manager/data/dashboard-password
openssl x509 -in ~/donut-manager/data/tls-cert.pem -noout -fingerprint -sha256
```

Verify the self-signed TLS certificate fingerprint via SSH before supplying credentials. Do not send passwords or keys to anyone. Restrict dashboard access at the firewall.

## Configuration

- **Accounts**: Open Server settings, enter a public domain or IPv4, explicit Java and Bedrock versions and ports, and confirm that both endpoints authorize automated clients and VPN use. Save. DNS A records are pinned at save; disconnect every slot, resave and reconnect if the addresses change. SRV and IPv6 are not supported.
- **VPN configuration**: Select Manage for a slot, upload a trusted `.ovpn` profile with numeric IPv4 VPN remotes and inline CA, enter its authorized OpenVPN credentials, save, connect and refresh status. The root management service validates profiles; credentials are stored root-only. No SCP or manual terminal configuration is needed.
- **Accounts**: Add profiles in the selected Java or Bedrock tab. Select and save the route-ready VPN slot before starting. A full slot cannot accept more profiles. Verify the exit addresses and the server's observed login addresses before adding more clients. Use only within the actual server staff permission.

```bash
cd ~/donut-manager
sudo bash scripts/verify-vpn-egress.sh
sudo systemctl is-active donut-manager donut-vpn-admin.socket
sudo systemctl is-active dmvpn-worker@1
sudo journalctl -u dmvpn-worker@1 -n 40 --no-pager
```

Capacity is per slot, not per measured public IP. Distinct public IP verification is manual; multiple VPN profiles can share an exit IP. Check again after reconnects. Bedrock uses native RakNet on Ubuntu/Debian VPS installs, matching the transport fix the user reported working. The installer installs build-essential, cmake and python3, rebuilds native RakNet if required, checks the native module and encodes test packets for each supported version before enabling the dashboard. The JavaScript transport remains an explicit option for non-VPS development; no silent backend fallback is used. The chat serialization fix is retained.

## Upgrade a working 3.2 VPS (recommended)

Run as your usual SSH user after uploading this source archive to GitHub:

```bash
cd ~ && git clone https://github.com/NotIND/donut-manager-v33.git donut-manager-v33 && bash ~/donut-manager-v33/scripts/upgrade-vps.sh
```

This requires a working 3.2 deployment. It verifies native RakNet, backs up source and stops/restarts the dashboard and previously active workers. It does not replace saved account data, authentication caches, root VPN profiles, server approval or firewall settings. Bots need to be started manually after the upgrade. The source backup path is printed. For a fresh deployment use the one-line installer above. The upgrade script is syntax-checked but has not been executed against a real systemd host in the build environment.

## Auto recovery command

Configure a slash command (for example `/home afk`) in each account's Auto recovery & reconnect settings. The command is scheduled once at a randomly selected whole-second delay of **23–30 seconds** after successful spawn, including after reconnect. Existing saved fixed delays are ignored. Blank commands remain disabled. Pending commands are cancelled when the bot stops or disconnects. The ordinary reconnect delay and retry policy are unchanged. The dashboard reports local submission, not server confirmation. Timer execution can be delayed by host load.

## VPN connectivity troubleshooting

An active OpenVPN service does not prove usable internet connectivity. Check public exit IPs with `sudo bash scripts/verify-vpn-egress.sh`. An unauthenticated HTTPS request to `https://api.minecraftservices.com/minecraft/profile` should return HTTP 401 when reachable. If a tunnel cannot resolve names or complete TLS, disconnect it and replace the failing provider configuration with an authorized working profile. Do not remove the firewall or disable certificate checks. The temporary DNS and MTU changes tried on the original VPS were not confirmed fixes and are intentionally not baked into this release. Provider profiles and credentials are not bundled.

Use the VPN provider's authorized concurrent sessions and the server's actual permission; no assumption is made that a connected tunnel supplies a unique exit IP.

## Purge an old installation (destructive)

The following command clones the cleanup script into a temporary directory outside the old project. Review the list it prints, then type `DELETE DONUT` only if you want to permanently erase local Donut Manager accounts, sign-in caches, dashboard password, VPN profiles and named backups. The separate host `proton-always` VPN service, shared packages, SSH keys, live IPv4 forwarding, system logs and unrelated firewall settings are not removed. Custom paths and unrelated old services require manual inspection. Remote GitHub repos and phone downloads are not affected.

```bash
cd ~ && TMP=$(mktemp -d) && git clone https://github.com/NotIND/donut-manager-v33.git "$TMP/source" && bash "$TMP/source/scripts/uninstall-vps.sh" --purge && rm -rf -- "$TMP"
```

After purge, use the fresh installation one-liner above. Re-upload VPN configurations and sign in to Minecraft again.

## Testing / limitations

See `TESTING.md`. The installer and full root-level network setup have not been executed on a live VPS in this build environment. Check a single authorized account first. The user reported successful Java and Bedrock operation on the existing VPS after the namespace and native RakNet fixes and replacement of failing VPN profiles. This release includes the applicable code fixes, but is not a live-tested clean deployment.
