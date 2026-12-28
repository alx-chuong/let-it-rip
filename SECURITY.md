# Security policy

Please report problems privately: open the **Security** tab of this repository and choose **Report a vulnerability**. Do not open a public issue for anything that could be exploited.

These are security bugs:

- Text in a funeral or cemetery runs as code in the scene.
- The scene makes a network request or the server initiates an external transfer outside the documented host and platform operations.
- The server reads, changes or deletes a file on the computer.
- A photo that someone adds leaves the window, except when they request a PNG export.

Only the latest release is supported.

## Trust boundaries

- Local stdio needs no token. The chat host launches Node with the user’s permissions. Install only trusted builds. The tools render supplied data and need no access to user files or external APIs.
- Hosted MCP receives tool inputs, including any private text the agent supplies. Only use a trusted operator. The worker retains no scene state. Cloudflare handles transport and rate counters. Disabled Worker observability does not guarantee absence of platform logs.
- Use one private bearer token per deployment. Missing configuration or an unavailable limiter returns 503. Invalid credentials return 401. The Worker checks 60 requests per minute per connecting IP per Cloudflare location (approximate, shared behind NAT), then caps each authenticated body at 256 KiB. Retry 429 after a minute and reduce input on 413. This is not a global billing cap. Monitor usage and configure budget alerts before exposure.
- The chat app may store flower placement and receive the flower count and photo-presence flag. Save hands the composed PNG to the host before download success is known. Opening a local preview directly uses the browser download instead.
