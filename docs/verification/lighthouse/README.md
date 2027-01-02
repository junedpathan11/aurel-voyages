# Sanitized Lighthouse reports — M4 correction

These four JSON reports are from the final M4 correction build on **2027-01-01 (UTC)**, using Lighthouse **13.9.1** and Chromium **158.0.8127.0** against the isolated loopback production server and dedicated `aurel_e2e_test` database.

- `concierge-mobile.json` and `home-mobile.json` use Lighthouse's default mobile profile with simulated throttling.
- `concierge-desktop.json` and `home-desktop.json` use the desktop preset.
- The reports contain the original category scores, audit details, timings and fetch timestamps. They are **local laboratory measurements, not field Core Web Vitals**.
- Sanitization replaced loopback URLs and host identifiers with `https://public-site.invalid` / `public-site.invalid`, removed the local host user-agent, and excluded database credentials, connection strings and local paths. No application audit result was changed. The placeholder origin is non-routable and is not a deployment origin.
- The unsanitized sandbox-local reports remain outside Git in the temporary measurement directory; they are not required to inspect these sanitized copies.

The measured concierge CLS values were approximately **0.02093 (mobile)** and **0.02516 (desktop)**. They remain below the laboratory target of 0.1 but are recorded explicitly rather than represented as zero.
