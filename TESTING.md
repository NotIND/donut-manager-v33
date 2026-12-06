# Verification — 3.3

- 66/66 automated Node tests passed (Node 22.16.0). Includes simulated Java and Bedrock recovery timing, reconnect and cancellation, legacy delay handling, backend selection, existing mock protocol tests, Unix-socket RPC, namespace proof and dashboard navigation.
- Python VPN broker validation passed. All JavaScript and shell scripts passed syntax checks.
- Bundled fixes: previously working namespace proof, Bedrock chat serialization, native RakNet selection/build/check, redacted Java and Bedrock error diagnostics, random 23–30 second post-spawn recovery delay.
- The user reported Java and Bedrock working on their existing VPS after switching native transport and replacing problematic VPN profiles. This is not an independent live test of the packaged release.
- Not run here: native module compilation (Node 24/dependencies not available), actual network namespace/systemd installation and upgrade, clean installation/uninstall, real Microsoft or Minecraft logins, browser rendering, concurrent 25-client load, continuous exit IP monitoring. Native module and serializer checks are required during fresh VPS installation and update. Distinct public IPs remain a manual check, capacity is enforced per slot.
- No actual VPN credentials or provider profiles included. The unsuccessful temporary DNS/MTU experiments are excluded.
