---
title: "SSH Tunneling"
order: 2.5
excerpt: "Connect to remote databases through SSH tunnels with password or key-based authentication."
category: "Security & Networking"
---

Tabularis includes a full SSH tunneling implementation written in Rust. It supports both password and key-based authentication, multi-hop proxy chains, and automatic dynamic port assignment. No external tools are required — everything runs inside the application process.

For databases running inside Kubernetes clusters, see [Kubernetes Tunneling](/wiki/kubernetes-tunneling) — the same managed-tunnel pattern over `kubectl port-forward`. A Kubernetes connection can use an SSH profile to run kubectl remotely or reach the cluster API through a proxy.

![Configure SSH Inline showing the bastion host, user, key path and Test SSH button under General.](/img/tabularis-connect-via-ssh.png)

## How It Works

When a database connection has SSH enabled, Tabularis:

1. Opens an SSH session to the bastion host.
2. Requests the OS for a free ephemeral port on `127.0.0.1`.
3. Forwards traffic from `127.0.0.1:<local_port>` through the SSH tunnel to `<remote_db_host>:<remote_db_port>`.
4. Points the database driver at `127.0.0.1:<local_port>` instead of the remote host.

You never need to choose a local port — Tabularis handles it automatically.

SSH is one of three tunnel methods. [Kubernetes Tunneling](/wiki/kubernetes-tunneling) runs a managed `kubectl port-forward`, and since v0.25.0 [AWS SSM Tunneling](/wiki/aws-ssm-tunneling) opens a Session Manager port-forwarding session through the AWS CLI. Choose the main route under **General → Connect via**. The Kubernetes route can also use an SSH host.

## Two Backends

Tabularis selects the SSH backend automatically based on your authentication method.

### Russh (Native Rust SSH)

Used when a **password** is provided. The tunnel runs entirely within the Rust process — no external `ssh` binary is needed.

- Host key verification via `~/.ssh/known_hosts`.
- Trust-on-first-use for unknown hosts (the key is saved automatically).
- Hard failure if the host key has changed (possible MITM attack).
- 30-second authentication timeout.

### System SSH

Used when **no password** is provided (key-only authentication). Tabularis spawns your system's `ssh` binary, which means:

- Full `~/.ssh/config` support — `ProxyJump`, `IdentityFile`, `Host` aliases, and every other directive.
- Agent forwarding works if configured in your SSH config.
- `BatchMode=yes` is set so the process never hangs waiting for interactive input (`BatchMode=no` when **Allow SSH password/PIN prompt** is enabled, see below).
- `StrictHostKeyChecking=accept-new` — new hosts are accepted, changed keys are rejected.
- Since v0.28.0 the key file selected on the profile is passed with `-i` and `IdentitiesOnly=yes`, so SSH uses that key rather than trying others first.

## Interactive Authentication (Passphrases & Security Keys)

Some keys can't be unlocked non-interactively. A passphrase-protected private key that isn't loaded into an agent, or a key that lives on a **hardware security token** (a YubiKey or any FIDO/PKCS#11 device that asks for a PIN or a touch), needs to *prompt* you at connect time. Tabularis serves those prompts through a native in-app dialog instead of failing the tunnel.

<video src="/videos/posts/tabularis-ssh-askpass.mp4" poster="/videos/posts/tabularis-ssh-askpass.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

When **Allow SSH password/PIN prompt** is enabled on a connection and the tunnel needs a secret mid-connect — a key passphrase, a security-key PIN, or an SSH password — a modal asks for exactly that value and hands it straight to SSH. The secret is never written to disk.

- Enable it with the **Allow SSH password/PIN prompt** toggle in the connection modal.
- Leave it off for fully non-interactive setups (agent or stored credentials) so a connection can never block waiting for input.
- Prompt text is localized across all fifteen supported languages.

Since v0.28.0 stored secrets (the key passphrase and the account password) also go through Tabularis's own askpass helper, so SSH no longer falls back to a system `ssh-askpass` program, which on macOS failed looking for the missing `/usr/X11R6/bin/ssh-askpass`. The helper requires a per-launch token on every platform, returns the stored passphrase only for OpenSSH's prompt for the selected key, and the stored password only for password prompts. If the helper cannot start, the tunnel fails with an error instead of falling through.

This is what makes a YubiKey-backed jump host usable: when the token needs its PIN, Tabularis surfaces the request rather than giving up.

## SSH Profiles

To reach an internal host through a bastion, save the bastion profile first. On the internal host’s profile, choose it under **Jump Host (Bastion)**. Select the internal host’s profile on the database connection. Remove references to the bastion before deleting its profile.

SSH connections are stored as reusable profiles in `ssh_connections.json`, separate from database connections. A single SSH profile (e.g., your production bastion) can be reused across multiple database connections.

Manage profiles from **Settings → SSH Connections** or the SSH Connections modal.

### Profile Fields

SSH key paths can include environment variables such as `$HOME/.ssh/id_rsa` or `%USERPROFILE%\keys\id_ed25519`. Tabularis expands them at connection time.

| Field | Description |
| :--- | :--- |
| **Name** | Display label |
| **Host** | Bastion hostname or IP |
| **Port** | Default `22` |
| **Username** | Your user on the bastion |
| **Auth type** | `password` or `ssh_key` |
| **Password** | SSH password (triggers Russh backend) |
| **Key file** | Path to private key (triggers System SSH backend when no password) |
| **Key passphrase** | Stored in OS keychain if **Save passwords in Keychain** is checked |

### Testing a Profile

Click **Test Connection** before saving. Tabularis performs a real SSH handshake and reports success or the exact error message. The test uses the same backend that the connection will use.

## Linking SSH to a Database Connection

1. Open the connection editor (new or existing connection).
2. Select **SSH** under **General → Connect via**.
3. Choose **Use Existing SSH Connection** and select an SSH profile from the dropdown, or **Configure SSH Inline** to enter the SSH settings for this connection only.
4. Save the connection.

When you connect, the tunnel is established first, then the database driver connects through it. If the tunnel fails, the exact SSH error is surfaced — no generic "connection refused" messages.

### Docker on the SSH host

Under **General → Connect via → SSH**, expand **Docker container**. A container name or a Compose service identifies the target. For a database listening on port `3306` in the container, set the database port to `3306` even when the SSH host has no published MySQL port. See the [Docker over SSH example](/wiki/connections#docker-over-ssh) for network selection and testing.

### Per-Connection SSH User

Since v0.34.0, when **Use Existing SSH Connection** is selected, the SSH section has an **SSH User Override (optional)** field. A value there replaces the saved profile's user for this connection only, so several connections can share one bastion profile and log in as different users. The placeholder shows the profile's user; leaving the field blank, or entering only spaces, uses it. The value is trimmed, and **Test SSH** tests the effective user.

### Test SSH from the connection modal

Use **Test SSH** with either inline settings or a saved profile to check that you can log in to the SSH host. For a database in Docker, use **Detect containers** to check that the SSH account can list containers, then **Test Connection** to check the route and database credentials.

- The success state invalidates the moment you edit any SSH field, so a green result never describes stale settings.
- A **Stop** button abandons a test that hangs.
- Tabularis validates the host, user and port when you test or save the connection.
- For a saved connection whose inline SSH secrets live in the keychain under the database connection's id, the test resolves them automatically — unless you have edited the password field, in which case it tests exactly what you typed.

A full connection test (the **Test Connection** button) reports its steps as it runs — SSH tunnel, Kubernetes port-forward, database connect — and opens a diagnostics modal on failure with a classified error and a timestamped step log. With a tunnel active, a "connection refused" is attributed to the tunnel rather than to the database host. See [Testing before saving](/wiki/connections#testing-before-saving).

## Remote Unix Sockets

To target a Unix socket on the SSH server, select **Connect via → SSH**, switch the endpoint from **Host / Port** to **Socket Path** and enter the socket's absolute path on the SSH server. The local port is then forwarded to that socket (OpenSSH stream-local forwarding with System SSH, the equivalent channel with Russh), including through a proxied bastion. Because the forward ends at a local port, this works for any driver that connects by host and port (drivers that declare the `connection_uri` capability do not get the option). Database TLS is turned off for a socket, and the SSH tunnel encrypts the path. This form also works on Windows, which has no local Unix sockets. Kubernetes and AWS SSM tunnels stay TCP-only. See [Connection Management → Unix Sockets](/wiki/connections#unix-sockets).

## SOCKS5 Proxy for Multi-Host Drivers

A single port forward cannot serve a driver that discovers and connects to several hosts, such as a MongoDB replica set or a `mongodb+srv://` URI. Since v0.33.0 a plugin driver can declare the `socks5_proxy` capability; for those drivers SSH opens a SOCKS5 proxy on `127.0.0.1` over the session (like `ssh -D`) instead of a fixed forward, and the host, port and connection URI are left as you entered them. The driver reaches each node through the proxy by name, so the bastion resolves the hostnames. Drivers without the capability keep the fixed forward.

- With **Russh** (password auth) the proxy requires per-tunnel random credentials passed to the plugin. With **System SSH** (`ssh -D`) the listener has no authentication: while the tunnel is open, any local process can use it to reach what the bastion can reach.
- Lookups the driver makes before connecting, such as the SRV and TXT records of `mongodb+srv://`, still use the local resolver. If those records exist only in the private network, use a seedlist URI.
- One SOCKS5 tunnel is shared by every connection through the same SSH user, host and port.

The [MongoDB plugin 0.2.2](https://github.com/TabularisDB/tabularis-mongodb-plugin/releases/tag/v0.2.2) supports this mode for replica sets and SRV connections. When using MCP, tunnels opened by its server close when the process exits.

## HTTP / SOCKS5 Proxies

Since v0.24.0, the global **Settings → Network → SSH tunnels** scope can route the outbound bastion connection through an HTTP CONNECT or SOCKS5 proxy. A database connection's **Advanced** proxy override can inherit that choice, provide a custom endpoint or disable proxying. Reusable SSH profiles do not have a separate proxy picker. The local tunnel-to-database leg is not proxied again.

Saving global proxy settings stops existing SSH tunnels and cached forwards, so reconnect afterward. See [Network settings](/wiki/configuration#network--proxies) for scopes and keychain storage.

## Multi-Hop / ProxyJump

For databases behind multiple bastion layers, define the chain in `~/.ssh/config` and use the System SSH backend (key-only auth, no password):

```
Host bastion
    HostName bastion.example.com
    User ec2-user
    IdentityFile ~/.ssh/prod.pem

Host db-host
    HostName 10.0.1.50
    User ubuntu
    ProxyJump bastion
```

Set the SSH profile host to `db-host`, auth type to `ssh_key`, and leave the password empty. Tabularis delegates to `ssh`, which resolves the chain automatically.

## Tunnel Lifecycle

- Tunnels are created the first time a connection needs them and stay open until Tabularis quits (or the proxy settings change). **Disconnect** closes the database pool but leaves the tunnel running.
- Tunnels are shared: connections that use the same SSH user (after any [per-connection override](#per-connection-ssh-user)), host, and port and the same database host and port (and the same proxy) reuse one tunnel. A [SOCKS5 tunnel](#socks5-proxy-for-multi-host-drivers) is keyed by the SSH user, host and port only.
- Since v0.33.0 both backends send SSH keepalives every 15 seconds and treat the session as dropped after 3 unanswered ones (`ServerAliveInterval=15`, `ServerAliveCountMax=3` for System SSH). A cached tunnel whose session has ended is reopened on the next connect instead of being reused. Before v0.33.0 a dropped tunnel stayed cached until Tabularis was restarted.

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| "Host key verification failed" | Server key changed | `ssh-keygen -R <host>` then reconnect |
| "Permission denied (publickey)" | Wrong key or permissions | Check key path, `chmod 600` the key file |
| Tunnel up but queries time out | DB unreachable from bastion | SSH into bastion, test `nc -zv <db_host> <db_port>` |
| "Connection refused" on local port | Tunnel failed silently | Check SSH logs, verify bastion is reachable |

For more details, see [Troubleshooting & FAQ](/wiki/troubleshooting).
