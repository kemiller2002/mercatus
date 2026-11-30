# Mercatus architecture

## Current architecture

No product code exists yet. The accepted direction (PRD-01, DOMAIN-UI-CONTRACTS):

| Tier | Responsibility | Technology |
|---|---|---|
| 1 Semantic model | types that make illegal states unrepresentable | F# |
| 2 Domain rules | pure `(View, Command, Actor, Grants, Now) -> TransitionResult` | F# |
| 3 Application contracts | queries to views, commands to results, effect coordination | F# |
| 4 Hosts | browser UI (Limen kernel + Forma pages, Folio print documents), GitHub store, Proton, listeners | Limen, Forma, Folio |

## Boundaries that are costly to reverse

- Where personal data is stored (decided, DF-MERCATUS-DOM-2026-0004): commercial state in a separate private GitHub repository written only by the host identity; people referred to by opaque subject ids; personal data only encrypted with a per-subject key held outside Git in a free self-hosted deletable key store; erasure destroys the key and writes a tombstone, never rewriting history (PRD-27.1, PRD-27.2; WI-0055 to WI-0057).
- The single authority for outbound send state (FND-07, WI-0018).
- The command gateway: agents request transitions and never hold store write credentials (WI-0041).
- The UI never computes legality; it renders `Available` and `Blocked` from Tier 3 (C1).

## Architectural constraints

- Canonical records remain independent of any model vendor or chat.
- Secrets and personal data never enter fixtures, logs or prompts. Health and accessibility notes, complaints and badge photos are not stored in v1.
- Outbound sending is gated: permission provenance, jurisdiction (US, Canada), a deterministic pre-approval content check and human approval for every message (INT-11, INT-15.1, INT-22). `requirements/outbound-compliance.json` is the machine-readable form, checked by CHK-COMP-01.
- Projections never replace canonical records (EFF-01, C7).
- Screens use Forma; printed and exported documents use Folio (UIR-01).
- Toolchain and UI package versions move only through `conditor upgrade --current`.

## References

- `requirements/` (canonical), `docs/modernization/` (gate, contracts, traceability)
- `docs/ui/UI-INTEGRATION.md` (first-screen layout)
