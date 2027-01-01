# VoltGuard Ops

**Battery Smart — HackSmart 2.0 (Track 3: *Station Back in Service*)**

A **Zero-Guesswork, Safety-First Autonomous Recovery** web application for Battery Smart swap stations. Takes a station fault from first report to verified recovery using:

- **XGBoost-style Fault Classifier (`XGB-FaultNet v2.4`)**: Deterministic probabilities (`78% Charger Relay Failure`, `15% Grid Power Fluctuation`, `7% BMS Lockout`) with feature-importance bars.
- **Hard-Coded Safety Gate (`SG-HARD-001` / `SG-RULE-102`)**: Immediately locks out partner DIY steps on smoke, burning smell, or IR temp ≥ 70°C and auto-escalates to an L3 HV technician.
- **Vernacular Partner Mobile View (`/partner`)**: English / Hindi toggle, Web Speech API voice-guided steps (with visual fallback), single-step visual checks, simulated LED photo upload, and quick High-Risk Safety Gate demo trigger.
- **Driver Shield Auto-Rerouting**: Draws animated dashed cyan/amber arcs on the dotted-matrix map and redirects incoming drivers to nearby healthy hubs.
- **Parts-in-Bag Dispatch**: Assigns certified field technicians with a pre-packed spare-parts checklist (`40A Relay Module`, `Multimeter`, `Thermal Pad`).
- **Proof-of-Charge Closure Lock**: Refuses to close any ticket until live charging telemetry confirms a steady `54V / 18A` cycle across 3 consecutive ticks.
- **Offline / Local Demo Mode**: Zero external API keys or network dependencies required.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore:
- `/` — Light-mode landing page with floating live dashboard preview
- `/console` — Dark-mode Ops Command Console with interactive dotted-matrix map & slide-up detail drawer
- `/partner` — Standalone Station Partner Mobile View (also accessible as a split drawer inside `/console`)
- `/architecture` — 5-stage deterministic autonomous recovery architecture

## 60-Second End-to-End Demo Flow

1. Launch `/console` and select **`BS-THN-042`** (or click **`+ Report Fault`**).
2. Inspect the **XGBoost diagnosis** (*Charger Relay Failure, 78%*) and **Safety Gate** (*Low-Voltage Visual Checks Approved*).
3. Open **Partner View** (or click **Fail Partner Check → Auto-Reroute**), capture an LED photo, and tap **Still Broken** — watch **Driver Shield** draw animated rerouting arcs sending 6 drivers to **`BS-THN-019`** and trigger **Parts-in-Bag Dispatch**.
4. Open the **Dispatch** tab to verify the pre-packed spare-parts checklist (`40A Relay Module`, `Multimeter`, `Thermal Pad`).
5. Notice **`Close Ticket`** is strictly locked (**Proof-of-Charge**). Click **`Simulate Repair & Telemetry Recovery`** — watch voltage/current stabilize at `54.1V / 18.1A`, the closure lock release, and the station transition to **`RESOLVED & VERIFIED`**.
6. On **Partner View**, click the red **`High-Risk Fault (Smoke / Burning Smell)`** button to see the hard-coded Safety Gate instantly lock out all DIY steps.
