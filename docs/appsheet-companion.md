# AppSheet garden companion

The [Garden Plant Tracker AppSheet app](https://www.appsheet.com/start/de6fc182-d01e-427b-b46e-a031d7bc4588)
is the signed-in, phone-friendly companion to the canonical Google Sheets
workbook. It supports daily browsing, individual observations, collection-wide
care/weight rounds, save receipts, dashboards, and per-plant charts without
creating a second gardening database.

Production **AppSheet 1.100144** was saved and read back on November 13 after the
cardinal-rotation workbook migration and logger **5.46.0 / immutable version
138** promotion. The **39-container** workbook has the migrated rotation columns,
and final native-client checks passed without saving production observations. The
[logger runbook](../scripts/google-sheets/README.md)
records the verified deployment and preservation checks.
Earlier dated records retain their verified historical state.

The owner-only
[AppSheet editor](https://www.appsheet.com/template/AppDef?appName=GardenPlantTracker-903231205-26-08-25&appId=de6fc182-d01e-427b-b46e-a031d7bc4588&quickStart=False)
contains the live view, expression, action, formatting, and security
configuration. AppSheet saves editor changes to the production app; treat an
editor save as a live application change.

## Cardinal rotation — 5.46.0

Logger **5.46.0 / immutable version 138**, the migrated workbook, and saved
AppSheet **1.100144** support cardinal-facing Rotation entries. The definition
passed native expression, isolated native-client fixture, and saved-definition
checks. The
[rollout runbook](../scripts/google-sheets/README.md#cardinal-rotation-and-recorded-action-context--5460)
records source promotion, the verified native backup, and exact workbook
preservation checks.

Use the **pot label / front** as the same reference side every time:
**N = window, E = wall, S = room, W = Mylar**. In **Log**,
Rotation shows dated recorded-facing context, **Rotation from facing**,
**Rotation to facing**, and a turn preview. Check the pot before accepting the
suggested start. The destination is required for new cardinal entries; an
unknown start remains blank. N → W displays **90° counterclockwise** while
the existing History degree field stores the equivalent **270°**. An unknown
start records a new absolute-facing baseline with blank degrees. An unchanged
facing records **0°** as a confirmation, not a physical turn.

The suggestion considers active, nonsuperseded Rotation records for
that plant's current setup, no later than **Started at** or the present time.
A later degree-only record prevents an older cardinal facing from being reused.
No matching history, an unknown latest facing, or multiple eligible records at
the latest timestamp leaves the suggestion blank. The context reports the date
and asks the operator to confirm the marked side of the pot. AppSheet's local
synchronized history may be stale offline; it is recorded evidence, not proof of
the pot's present position. A pending single-plant Rotation or Repot, or an
overlapping pending bulk Rotation, suppresses the automatic starting facing and
shows a warning. Isolated native-form checks verified that automatic origins
respond to plant/time changes and selecting or clearing Repot, while an explicit
origin survives later plant/time edits. The checks did not save observations.

**Bulk Log** uses one target facing for selected pots and explains
that each pot keeps its own starting direction. Before writing History, the
Apps Script bridge freezes those per-pot origins at the round's observation time
in a hidden **Rotation facing snapshot**. Unknown origins produce blank amounts.
The snapshot is bridge-owned, read-only, and has no App formula or user-entered
default. Retries retain it; changing the round's identity, time, target, or
selected plants requires a separately reviewed new round. Repeated bulk
rotations sharing a pot are deferred until the predecessor is **Saved**, so the
next round can use its committed facing.

| Workbook table | Appended fields                                        | Physical width after migration |
| -------------- | ------------------------------------------------------ | ------------------------------ |
| History        | BP `Rotation from facing`; BQ `Rotation to facing`     | 69                             |
| App entries    | BH `Rotation from facing`; BI `Rotation to facing`     | 61                             |
| App bulk       | BZ `Rotation to facing`; CA `Rotation facing snapshot` | 79                             |

The saved AppSheet schema totals are **72 / 65 / 81** respectively, including
system and virtual fields; those counts are not physical worksheet widths.
History remains read-only and uses Observation ID as its key. App entries and
App bulk remain writable staging with their existing Entry ID and Round ID
keys. Active History and the correction-review slice gain the relevant fields;
the saved definition preserves unrelated actions, security, offline settings,
and bindings.

Existing degree-only staging retains its prior defaults and validation. The
legacy degree control is shown only for an existing Rotation row with no cardinal
target; new Log and Bulk Log forms use cardinal fields. The bridge
ignores its stale default when directional fields supply the turn. Older queued
rows remain compatible and are not assigned invented facings. No physical
degree field is replaced by a per-row App formula.

Before a production AppSheet save, verify the migrated workbook and bridge,
compile the prepared expressions natively, exercise all 16 direction pairs and
unknown starts on disposable data, and compare the saved definition with the
reviewed plan. Check same-time ambiguity, corrections, removed/future/other-setup
records, offline sync, and unsaved form behavior. Do not create synthetic
production observations. The phone logger's broader **Last recorded** hints for
measurements and other actions are separate from this rotation-specific AppSheet
configuration.

The November 13 preparation passed **25 native expression compilations**, all
**16 direction-pair** previews, and the unknown-start/unset-target cases without
writing synthetic observations to production. Native context checks covered
same-time ambiguity, later degree-only records, corrections, Removed/future/
other-setup records, backdating, and pending or newly selected Repot/Rotation
actions. An unsaved new-key form required a destination while a legacy row did
not. These checks do not substitute for saved-definition readback, synced client
inspection, or observed scheduled execution after deployment.

Saved-definition review of **1.100143** found only three native canonicalizations:
the `Rotation latest at` field's `Searchable` flag became false, and the bridge
snapshot's raw `IsHidden`/`IsReadOnly` flags became false. Its effective
`Show_If = FALSE` and `Editable_If = FALSE` remained compiled constant conditions,
with Show_If enforced throughout the app. The snapshot remained physical
LongText without an App formula, default, reset expression, or behavior reference.
Independent review found no remaining normalized differences from the prepared
definition; the snapshot remains hidden and unavailable for user editing.

The final **1.100144** save changed only the two legacy-degree visibility
conditions after native form inspection found the old 90° default still visible
in a new form with no cardinal destination. Native expression checks passed all
**16 visibility cases** across new/existing rows, Rotation selection, and empty/
populated targets. After the documented normalization, the complete saved
definition matched the prepared definition exactly on readback at
**04:49:30 UTC on November 14**.

Native-client fixtures verified seven origin-selection lifecycle cases and all
16 direction previews in **1.100143**. The exact final definition retained those
expressions. Final **1.100144** form checks confirmed that new single and bulk
Rotation forms hide degrees before a destination is chosen, expose all four
cardinal choices, and keep the bridge snapshot hidden. An existing cardinal row
retained its stored S → E endpoints after plant/time edits; a legacy row retained
its editable **45.5°** value with no target. These tests used an isolated browser
context with intercepted fixture data and blocked application writes: no Save
clicks, no submit attempts, and no production observation writes. Existing
browser observation storage was neither copied nor changed. Bridge saves, queue
processing, and retries were verified separately on the disposable workbook.

## November 1 remaining cactus portrait update

AppSheet **1.100141** uses portrait revision **1010123212eade00** for the remaining
18 older front-grid portraits and P19's shared cactus planter. The front grid
now uses consistent faceted pots with photo-informed plant shapes and colors.
P19 retains its broad dark patterned shared pot; its three component portraits
use the same container framing without creating extra inventory records.

The saved Plant tracker → Plant portrait expression matches maintained source
after editor reload. The synced client loaded all **39** images from the new
revision at **150 px** natural width. Exact file names, byte counts, Drive MD5
checksums, parent membership, and owner-only permissions passed verification.
Earlier folders remain available to cached clients.

Only the portrait expression was edited in AppSheet. All 39 ID, name, and slug
mappings remain unchanged; table write modes, schemas, validators, and observation
records were not edited. The
[logger rollout receipt](../scripts/google-sheets/README.md#november-1-remaining-cactus-portrait-update)
records the folder, native backup, versioned deployment, successful runtime
executions, and preservation of all observations, charts, and protections.

## October 31 cactus and succulent portrait update

AppSheet **1.100140** uses portrait revision **23e95f9e4dfdf1fa** for the revised
P01, P06, P14, P20, P22, P23, P25, P28, and P35 container artwork. The photographs
guide plant silhouettes, visible colors, top dressing, and containers; these
schematics do not establish new botanical identities or care observations.

The saved Plant tracker → Plant portrait expression matches maintained source
after editor reload. The synced client loaded all **39** portraits from the new
revision at **150 px** natural width. The private folder's exact names, byte
counts, Drive MD5 checksums, parent membership, and owner-only permissions passed
verification. Earlier folders remain available to cached clients.

Only the portrait expression was edited in AppSheet. ID mappings, table write
modes, schemas, validators, and observation data were not edited. The
[logger rollout receipt](../scripts/google-sheets/README.md#october-31-cactus-and-succulent-portrait-update)
records the folder, native backup, immutable deployment, successful runtime
executions, and preserved observations, charts, and protections.

## October 31 seven-portrait photo update

AppSheet **1.100139** uses portrait revision **8cfb92a2dd0cdb06** for the
photo-derived P21 Money Tree, P31 Peperomia Bicolor, P32 Tricolor oyster plant,
P38 terrarium, P39 Nightly Fittonia, P40 Spice is Nice Peperomia, and P41 Alpine
Spires artwork. A fresh editor reload confirmed the saved expression; a client
reload and sync displayed all seven revised portraits.

The private revisioned folder contains all **39** portraits, verified by exact
name, size, Drive MD5 checksum, parent membership, and owner-only permissions.
The update changed only the portrait expression; all 39 ID mappings, table write
modes, schemas, validators, and observation records were retained. The
[logger rollout receipt](../scripts/google-sheets/README.md#october-31-seven-portrait-photo-update)
records the folder, native backup, deployment, runtime checks, and workbook
preservation. Earlier portrait folders remain available to cached clients.

## October 31 photographed-pot portrait update

AppSheet **1.100138** uses portrait revision **150fb634e7d4e805**. The saved
Plant tracker → Plant portrait expression was read back after reload, then the
synced Plants view showed P29 in its tall tan ribbed pot, P35 in its pink raised-dot
pot, and P36 in its rounded turquoise/rust-orange pot. P28 Royal Flush is unchanged.

The private
[GardenPlantPortraits-150fb634e7d4e805 folder](https://drive.google.com/drive/folders/1jOGkR2Jx-dMPRxO2NDaWKT74Zq9qelSL)
contains all **39** matching SVGs. Exact names, sizes, Drive MD5 checksums, parent
membership, and owner-only access passed verification; earlier folders remain for
cached clients. This update changed only the portrait expression. Table write modes,
schemas, validators, and observation data were not edited. The
[logger rollout receipt](../scripts/google-sheets/README.md#october-30-refresh-timeout-and-pot-artwork-patch-published-october-31)
records source promotion, successful native executions, and workbook preservation.

## October 29 Alpine Spires production rollout

The maintained enrollment adds **P41 / #15 — Alpine Spires Chinese evergreen**,
inventory **Houseplant-08**, for **39 container allocations**. The nursery label
reads _Aglaonema commutatum_, Igneous™ Alpine Spires™. The owner purchased it at
Home Depot on **October 28, 2026**, for **$19.99**. Its label photograph is evidence
of the printed name; specimen photographs and the planned repot are pending.
Pot size, medium, placement, initial weights, and watering remain unrecorded.

App bulk now has **77 physical columns (A:BY)** and **78 AppSheet attributes**,
including `_RowNumber`, after appending **BY — P41 weight (g)**. A:BX and existing
staging records were preserved. The new field is an optional positive Decimal
with two decimal places, visible
for **Weigh** and **Water + weigh** and hidden for **Water**. Bulk Log places it
after P40 and before Notes. The maintained round validator includes all
**39 active weights**; natural label order places **#15** after **#14**.
Fresh saved-definition readback confirmed all eight canonical/helper tables
remain read-only, while App entries and App bulk allow adds and updates without
deletes. The Apps Script bridge remains the only History writer.

The editor saved **1.100137** and reloaded with **No issues** and Save disabled.
Comparison of all **77 existing App bulk attribute rows** found no changes to
their types, formulas, key/label/show/edit/required flags, initial values,
display names, descriptions, or search/scan/NFC/PII settings. Regeneration reset
the round picker order and optional Mist amount validator; both were restored
from the captured saved definition before the final save. Bulk Log's prior
65-field order is preserved, with P41 inserted after P40 and before Notes.

P41 uses manual moisture and drainage checks, without a dry-weight watering
forecast. Enrollment creates no observation or completed repot event. The
[plant profile](./plants/houseplants/aglaonema-commutatum-alpine-spires.md) keeps
the label identity, acquisition details, and care evidence together. The
[logger runbook](../scripts/google-sheets/README.md) records the disposable
rehearsal, native backup, exact-source promotion, and production preservation
checks.

The saved portrait expression uses revision **04ba0f600720e5a8**, with **39 SVGs** in the
owner-only [GardenPlantPortraits-04ba0f600720e5a8 folder](https://drive.google.com/drive/folders/1HrjbSfwqJReCeFgTh0VkaX6AQ12knaVK).
Native Drive readback verified every file's byte count and MD5 against the
maintained standalone artwork, exact folder membership, and owner-only
permissions. P41's portrait is a schematic based on the printed label artwork,
not a photograph of the collection plant. Earlier portrait folders remain
available to cached clients. The reference-image expression is unchanged; P41
has no specimen photograph yet.

During migration, the existing five-minute queue trigger was reversibly paused
by changing only its handler to `doGet`. After the native contract, immutable
deployment, and saved AppSheet readback passed, the same trigger was restored to
`processQueuedAppSheetEntries` at **04:34:42 UTC**. Readback showed exactly one
trigger with Head, Minutes timer, Every 5 minutes, the same owner, and daily
failure notifications. No trigger was deleted or added.
The first restored scheduled execution began at **00:39:34 EDT**, completed in
**32.755 seconds**, and logged **5.40.0**, **Ready** analytics, and zero queued,
saved, correction, retry, or deferred single/bulk requests.

Fresh signed-in clients confirmed the unchanged phone URL reports **Connected ·
Logger 5.40.0**, with native calculations ready and 2,060 History rows. Its
single-plant picker and 39-plant bulk selector include **P41 / #15**. P41 shows
no watering or actual weight, an unrecorded pot, Setup 1, and manual houseplant
care. The synced AppSheet card shows **Alpine Spires Chinese evergreen / #15**,
**No log**, blank weight and dimensions, and the new schematic portrait.
Bulk Log shows 39 blank plant-weight inputs for Weigh and Water + weigh, places
P41 after P40 and before Notes, and hides all plant-weight inputs for Water.
The inspection draft was cancelled and discarded without saving observations.
Saved formula readback confirmed the reference-image expression is unchanged,
the portrait expression uses all 39 IDs and revision `04ba0f600720e5a8`, and
natural label order includes #15 after #14.

## October 22 houseplant production rollout

Production enrollment adds **P39 / #13 — Nightly nerve plant** and **P40 / #14 —
Spice is Nice peperomia**, for **38 containers**. App bulk now has **76 physical
columns**, with optional positive Decimal weights in BW/BX, two decimal places,
and visibility for Weigh/Water + weigh. Bulk Log places the fields after P38 and
before Notes, and round validation includes both. The portrait revision includes
all 38 pots, natural order includes #13/#14, and P39/P40 reference images use
their published collection JPGs.

The first independent saved-definition comparison caught two unintended schema
regeneration changes: Round action enum order and optional Mist validation.
Both original settings were restored through the editor before the final save.
A fresh **04:27 UTC** read confirmed **AppSheet 1.100135** and accounted for
all **460 original definition entries**. Only the reviewed three Plant tracker
formulas, Round validation, two weight columns, and Bulk Log ordering changed;
the Mist validator retained its meaning with only a leading `=` normalization.
Canonical/analytics tables remain `READ_ONLY`, staging stays
`ADDS_AND_UPDATES`, and the Apps Script bridge remains the only History writer.

Logger **5.38.0 / immutable 114** was created at **04:18:55.359 UTC on October
22**, deployed in place at **04:19:06.248 UTC**, and verified at **04:23:21 UTC**,
with its URL, scopes, and access preserved. Native comparison confirmed all
**1,996 original observations and unique IDs**, their values/notes/validations,
the blank captured History tail, and RO data preserved, with **190 charts**
reviewed. Synthetic fixtures remained confined to the disposable copy. The
[production receipt](../scripts/google-sheets/README.md#october-22-houseplant-production-rollout)
links the retained preflight backup, the separate
[paused-queue backup immediately before migration](https://docs.google.com/spreadsheets/d/1_QtILeCWqRG6FARdMe5AETqfgfqOJrNTEUN4SZ1NqCo/edit),
and successful PR #27/Pages checks.

The live phone displayed **Connected · Logger 5.38.0**, all **38 labels**,
correct P39/P40 manual-care guidance, and both pots in bulk choices without
creating records. Immutable version 114 `doGet` and bootstrap completed at
**04:27:07** and **04:27:10 UTC**, respectively. The Head queue completed at
**04:15:42**, **04:20:42**, and **04:25:42 UTC**; exactly **one five-minute
`processQueuedAppSheetEntries` trigger** was restored and verified.

Fresh AppSheet sync at **04:30–04:31 UTC** confirmed **1.100135** and the correct
**Fittonia Nightly / #13** and **Peperomia Spice is Nice / #14** cards, with blank
weight/dimensions and **No log**. The expected revisioned P39/P40 portraits loaded
with **150 px** natural width. Bulk Log placed their blank optional inputs
immediately after P38 and before Notes, visible for **Weigh** and **Water +
weigh** and hidden for **Water**. No values were entered and no observations
submitted; **Cancel → Discard** returned to Plants. A fresh trigger inspection
confirmed one **Minutes timer / Every 5 minutes** trigger, then canceled the
dialog without changes.

## October 21 houseplant enrollment and rehearsal

The **2026-10-21** maintained **5.38.0** contract adds **P39 / #13 — Nightly nerve
plant** (_Fittonia albivenis_) and **P40 / #14 — Spice is Nice peperomia**
(_Peperomia obtusifolia_). The source roster becomes **38 containers**, IDs
`P01`–`P32` and `P35`–`P40`; the nursery names and uncertain cultivar details
remain qualified in the plant profiles.

App bulk appends **BW `P39 weight (g)`** and **BX `P40 weight (g)`**, extending
its physical schema from **74 columns, A:BV**, to **76 columns, A:BX**. Preserve
all old columns, queued rows, keys, and receipts. History/History view remain
**67 physical columns, A:BO**, and App entries remains **59, A:BG**. The bridge
retains legacy 74-column parsing and retry compatibility during the upgrade.
The maintained bulk validation covers all 38 active weights; the saved app
must be checked after its new columns, form order, picker entries, and natural
label order through **#14** are updated.

P39/P40 keep weights, watering records, and history charts, with manual-care
guidance instead of dry-weight references, dry-down rates, calibration or plateau
prompts, forecasts, and model-fit results. Fittonia should stay lightly moist with
drainage; Peperomia allows partial drying with drainage checks. No watering,
measurement, or pot-setup event is invented merely to enroll either plant.
Canonical and helper tables stay read-only, staging tables stay writable, and the
Apps Script bridge remains the only observation writer.

The [logger enrollment runbook](../scripts/google-sheets/README.md#october-21-houseplant-enrollment-and-rehearsal)
records the native backup, disposable copy, preserved **1,996 existing
observations**, and guarded comparison-helper relocation. The new private
[portrait folder](https://drive.google.com/drive/folders/1ALGTMfieYLTx63RJ6eFLIyOfFSNcepq6)
contains all 38 verified SVGs. It is owner-only; the subsequent production
expression update is recorded in the October 22 receipt above.

The **October 21 disposable rehearsal** passed the 5.38.0 **38-container** roster,
76-column bulk processing, legacy 74-column compatibility, single/bulk saves,
retries, and conflicting-retry rejection. Four Weigh fixtures plus six
Water/Measure fixtures produced **10 synthetic observations**, including both
dimensions and a three-day watering interval. Readback found **2,006 unique
Observation IDs** with consistent request/save grouping and **39,713 unchanged
original entered History/header cells**, covering all **1,996 original
observations**. The captured rows 2008:2500 tail was unchanged. Staging matched
the prior runtime snapshot; its only differences from the original baseline
were expected enrollment headers/rules and 12 App bulk row-2 runtime values.
Captured App entries and the complete **RO A1:T1000** range were unchanged.
Original History notes/validation baselines were absent, so historical metadata
equality is not claimed.

This validates the disposable bridge path, not a saved production AppSheet
configuration. Full 38-page, four-page, and two-page presentation refreshes each
hit the **360-second** limit. The maintained fallback now has individual
P37/P38/P39/P40 page commands; a single P40 invocation succeeded in **178.891
seconds**. Bootstrap passed in **13.714 seconds**, returning **75,384 bytes**
and all **38 pots**. The latest analytics refresh reached **Ready at 00:53:20
UTC on October 22**. This does not establish full-collection refresh headroom.
The final guard passed the fresh 38-pot snapshot and matching setups.
Independent chart readback matched **all 18 requested full specifications**,
preserved **190 chart IDs/positions**, and found **172 untargeted charts exactly
unchanged**. The original **24 disposable-script files** were restored and
verified exactly. The runbook records these completed rehearsal checks and
scoped validation, including **2,246 unit tests**. These are rehearsal results;
the October 22 receipt above records the separately authorized production work.

## Maintained 5.36.0 Leaf VPD contract

The source contract replaces **Support** with **Leaf VPD** for new single-entry
choices. There are still 21 single-entry events; bulk removes Support without
adding Leaf VPD, leaving 14 AppSheet round actions. Stored Support records and
fields remain readable, correctable, and retryable. The [October 17 receipt](#october-17-leaf-vpd-rollout)
confirms the saved production configuration.

Preserve History A:BH and App entries A:AZ, then append these seven fields.
History/History view become **67 physical columns (A:BO)**, App entries becomes
**59 (A:BG)**, and App bulk remains **74 (A:BV)** with no new fields.

| History | App entries | History header                    | Staging header                    |
| ------- | ----------- | --------------------------------- | --------------------------------- |
| BI      | BA          | Leaf temperature (°C)             | Leaf temperature                  |
| BJ      | BB          | Leaf temperature entry unit       | Leaf temperature entry unit       |
| BK      | BC          | Paired air temperature (°C)       | Paired air temperature            |
| BL      | BD          | Paired air temperature entry unit | Paired air temperature entry unit |
| BM      | BE          | Paired relative humidity (%)      | Paired relative humidity (%)      |
| BN      | BF          | Leaf VPD (kPa)                    | Leaf VPD (kPa)                    |
| BO      | BG          | Leaf VPD source                   | Leaf VPD source                   |

Staging temperature inputs retain the entered units for the bridge to normalize;
History temperatures are canonical Celsius. Configure **Device** and **Calculated**
source choices and conditional required fields without treating blank as zero.
Device requires finite, nonnegative displayed leaf VPD; its temperature/humidity
context is optional. Calculated requires leaf temperature and either both paired
air temperature/RH or neither. Leaf-temperature-only saves leave VPD blank with
source **Not calculated**. Signed calculated values are valid. The −50 to 100°C
calculator domain is a technical constraint, not a care target or device limit.
See the [action guide](./logger-actions.md#leaf-vpd-and-leaf-temperature) for
recording examples and the sourced equation.

Keep Leaf VPD absent from bulk choices and staging. Hide Support from new event
choices while preserving its columns, historical enum compatibility, saved
requests, and correction/retry routes. Do not regenerate or change unrelated
tables. Continue the existing bridge-only History writer and read-only helper
modes; the separate sensor-history import planner does not create an AppSheet
observation table.

## Maintained 5.35.0 care-event contract

This is the original care-event schema; the 5.36.0 extension above adds leaf
fields and retires Support from new choices without deleting its stored fields.

The single-entry event list adds **Mist**, **Move**, **Temperature**,
**Environment**, **Propagate**, and **Support**. The order is Water, Weigh, Mist;
Humidity, Temperature, Light; Check, Inspect, Measure; Rotation, Move,
Environment; Clean, Prune, Support; Repot, Propagate, Flower; Photo, Pest, Other.
The [action guide](./logger-actions.md) describes their everyday use.

The native workbook now has this schema, verified in the
[October 16 logger rollout](../scripts/google-sheets/README.md#october-16-care-event-rollout).
The [AppSheet rollout receipt](#october-16-care-event-rollout) confirms its saved
configuration against this contract. Preserve every existing column and staging row.

| Table                    | Maintained physical range | Appended fields                                                 |
| ------------------------ | ------------------------- | --------------------------------------------------------------- |
| History and History view | 60 columns, A:BH          | AT:BH, the 15 canonical care fields below                       |
| App entries              | 52 columns, A:AZ          | AL:AZ, the same 15 fields; Temperature accepts the entered unit |
| App bulk                 | 74 columns, A:BV          | BK:BV, the 12 non-temperature care fields                       |

| History column | App entries column | App bulk column | Field                                        |
| -------------- | ------------------ | --------------- | -------------------------------------------- |
| AT             | AL                 | BK              | Mist targets                                 |
| AU             | AM                 | BL              | Mist amount (mL)                             |
| AV             | AN                 | BM              | Mist details                                 |
| AW             | AO                 | BN              | Previous location                            |
| AX             | AP                 | BO              | New location                                 |
| AY             | AQ                 | —               | Temperature (°C); staging header Temperature |
| AZ             | AR                 | —               | Temperature target                           |
| BA             | AS                 | —               | Temperature entry unit                       |
| BB             | AT                 | BP              | Environment aspect                           |
| BC             | AU                 | BQ              | Previous setting                             |
| BD             | AV                 | BR              | New setting                                  |
| BE             | AW                 | BS              | Propagation method                           |
| BF             | AX                 | BT              | Propagation details                          |
| BG             | AY                 | BU              | Support action                               |
| BH             | AZ                 | BV              | Support details                              |

Keep new fields visible only for their selected event and require their details
only when that event is selected. The bridge ignores stale hidden fields for
unselected events. Configure the same rules for supported shared-care rounds:

- **Mist:** EnumList targets Leaves, Exposed roots, Soil surface, Stem / plant
  body, Moss / support, Other; at least one is required. Other requires Mist
  details. The optional amount is a positive Decimal measured in mL.
- **Move:** New location is required text; Previous location is optional text.
- **Temperature:** required Decimal, target Air or Soil, and entry unit C or F.
  Do not use a positive-only validator: zero and negative readings are valid.
  The bridge converts to canonical Celsius and rejects values below absolute
  zero. History records the entry unit separately. Temperature remains absent
  from Bulk Log, as do Light and Humidity.
- **Environment:** required aspect Light, Airflow, Enclosure, Heating, or Other;
  required New setting and optional Previous setting.
- **Propagate:** required method Stem cutting, Leaf cutting, Offset, Division,
  Seed, or Other, plus required Propagation details.
- **Support:** required action Add, Adjust, or Remove, plus required Support
  details.

The new events neither create a Water/Weigh event nor reset Pot setup. If a
support or propagation operation changes the whole weighed configuration,
record Repot explicitly. Mist amounts are not water-event totals. Current
location and environmental readings use active, correction-aware history.
Air and soil temperatures remain separate series in the read-only environmental
views; no new helper table is an AppSheet input.

Update History event choices/badges and temperature measurement provenance,
App entries Events, supported App bulk Round action choices/validation, form
field order, and visibility/required rules together. Regeneration must preserve
keys, receipts, retired weight guards, creation-only inventory markers, and
read-only canonical/helper tables. Verify an independent fresh saved-definition
comparison and empty forms without submitting synthetic production observations.

## October 17 Leaf VPD rollout

**AppSheet 1.100132** is saved and runnable alongside logger **5.36.0 / immutable
version 111**. The saved schema contains **70 History attributes, 60 App entries
attributes, and 75 App bulk attributes**, including existing virtual/system
fields over **67/59/74 physical columns**. The update preserves all 11 table
modes and unrelated configuration; canonical and helper tables remain read-only.

The app exposes **21 current single-entry events** and **14 bulk actions**.
Leaf VPD replaces Support for new single entries and is absent from bulk.
Historical Support fields, saved records, and supported correction/retry paths
remain intact. Leaf temperature and paired-air staging headers remain unitless
with separate entry units; canonical History stores normalized Celsius. Device,
Calculated, and leaf-only evidence follow the maintained contract above.

The new form previews were inspected and canceled, leaving **zero unsynced
changes** and no submitted observations. The native migration preserved all
**1,880 production observations**, old staging data, and RO records/formulas.
Version 111 `doGet` and `getWebAppBootstrap` completed at **08:18:13 UTC** and
**08:18:21 UTC** on October 17; the Head queue execution completed at **08:18:57
UTC**. Exactly **one five-minute `processQueuedAppSheetEntries` trigger** remains.
The [full rollout receipt](../scripts/google-sheets/README.md#october-17-leaf-vpd-and-logger-reliability-rollout)
records native rehearsal, preservation comparisons, and validation results.
A final post-AppSheet readback again confirmed exact preservation of all 1,880
observations, old staging/RO formulas and values, 64 tabs, 182 charts, and
125 protections.

## October 16 care-event rollout

**AppSheet 1.100129** is saved and runnable following the native workbook
migration and production logger **5.35.0 / immutable version 109** deployment.
An ordinary editor Save followed the strict guarded configuration update. A
fresh independent reload of the complete normalized saved definition matched
the reviewed plan with **zero differences**.

The saved app exposes **21 single-entry events** and **15 bulk-round actions**.
History has **63 attributes**, App entries **53**, and App bulk **75**, comprising
their **60/52/74 physical columns** plus existing virtual/system fields. The
new fields use event-conditional visibility and requirements, a Mist-target
EnumList, explicit C/F entry units, and Air/Soil temperature targets. Temperature
remains excluded from bulk rounds; zero and negative temperatures remain valid
within the stated lower bound. Other mist targets require details, and the
remaining new actions enforce their required destination, setting, or description.

The comparison preserved all **11 table bindings**, existing keys, security,
table write modes, and unrelated configuration. Canonical History and helper
tables remain read-only; the existing writable staging configuration remains
intact. The Apps Script bridge is still the only care writer to History. The
post-deployment trigger check confirmed exactly **one Head
`processQueuedAppSheetEntries` trigger**, configured as **Minutes timer / Every
5 minutes**; its inspection dialog was canceled without saving changes. Head
queue executions completed at **22:33:57 UTC** and **22:38:57 UTC**, and immutable
version 109 `doGet` / `getWebAppBootstrap` executions completed at **22:32:49 UTC**
and **22:32:52 UTC** respectively.

The [native rollout receipt](../scripts/google-sheets/README.md#october-16-care-event-rollout)
records the unchanged **1,880 production observations**, schema preservation,
temperature-chart rehearsal, and deployment verification. Synthetic observations
were confined to the disposable workbook/script copy.

## October 10 observation and terrarium refresh

**AppSheet 1.100125** was saved at **22:21 UTC on October 10, 2026**, after
production logger **5.34.0 / immutable version 107** was deployed and verified.
An immediate read of the complete **1.100124** definition matched the reviewed
baseline before the save. A fresh independent reload confirms exactly the
following six expression changes and **zero unexpected differences**.

New **Inspect** entries describe the plant above the soil: leaves, stems,
posture, damage, and other visible condition. New **Soil check** entries retain
the canonical event name **Check** and record soil moisture only. Selecting
both creates separate observations. Historical Check rows, including their
recorded plant condition, remain unchanged and visible in read-only history.

| Staging field                  | Property      | Saved expression                                         |
| ------------------------------ | ------------- | -------------------------------------------------------- |
| `App entries[Plant condition]` | `Show_If`     | `IN("Inspect", [Events])`                                |
| `App entries[Soil moisture]`   | `Required_If` | `IN("Check", [Events])`                                  |
| `App entries[Soil moisture]`   | `Valid_If`    | `OR(NOT(IN("Check", [Events])), LEN(TRIM([_THIS])) > 0)` |
| `App bulk[Plant condition]`    | `Show_If`     | `[Round action] = "Inspect"`                             |
| `App bulk[Soil moisture]`      | `Required_If` | `[Round action] = "Check"`                               |
| `App bulk[Soil moisture]`      | `Valid_If`    | `OR([Round action] <> "Check", LEN(TRIM([_THIS])) > 0)`  |

Existing Inspect condition requirements and soil-field visibility already
matched this separation. The full comparison preserved event choices,
creation-only keys, retry behavior, component IDs, all 11 schemas and datasets,
views, security and offline settings, and all other field settings. Events
remains required in individual entries. The deployed intake bridge prevents
retained hidden condition/moisture values from creating an unselected event
when the operator changes the selected action.

Signed-in blank-form checks passed at **22:24 UTC** for both individual and
bulk staging: Inspect shows a blank required condition and no soil field;
Check shows blank required soil moisture and no condition field. Both drafts
were canceled and discarded without submitting observations. The reloaded
editor reports **No issues found**, disabled Save, and **zero unsynced changes**.
Private receipts are `appsheet-config-verification.json`,
`appsheet-ui-verification.json`, and `appsheet-1.100125-saved.png` under
`.cache/logger-ui-refresh-20261010/`.

The maintained [Terrarium profile](./plants/houseplants/terrarium.md) now records
**Houseplant-05 / P38 / #12** as an active mixed-houseplant aggregate. Probable
_Fittonia albivenis_ and _Hypoestes phyllostachya_, tentative _Pilea_ cf.
_depressa_, unidentified fern-like foliage, and moss remain qualified
identifications. The aggregate adds no separate botanical member rows, pots,
or AppSheet observations. Seller-listed jar dimensions do not establish an
owner measurement, and the existing P38 care history remains attached to the
same container.

The new workbook **Light & humidity** view and **Environment data** helper
are not AppSheet tables. Do not add or regenerate AppSheet datasets for these
workbook-only views. Canonical/helper tables remain read-only; only App entries
and App bulk accept care staging. Portrait revision **f8ac927063b98a47** remains
unchanged.

## October 10 terrarium artwork rollout

**AppSheet 1.100124** is saved and freshly reloaded with **No issues found** and
disabled Save. Its **Plant tracker → Plant portrait** expression now uses portrait
revision **f8ac927063b98a47**, matching the website and phone logger's new
**P38 / #12** cork-topped terrarium illustration. The artwork follows the owner's
arrival photographs while keeping plant identities provisional. See the
[logger rollout record](../scripts/google-sheets/README.md#october-10-terrarium-artwork-rollout).

All **36 SVG portraits** in
[GardenPlantPortraits-f8ac927063b98a47](https://drive.google.com/drive/folders/1vnWdcurWTwpLcdpO3JM0UueVVTOKOy3g)
were downloaded and byte-verified against the generated local exports before
the expression changed. The folder and every file retain owner-only access;
older portrait folders remain available for cached clients.

The complete saved-definition comparison against **1.100123** found exactly
the intended portrait-expression change and **zero unexpected differences**
after normalizing save metadata. Existing component IDs, schemas, views,
security and offline settings, and table write modes were preserved. Canonical
and helper tables remain read-only; App entries and App bulk retain adds/updates
access. No tables were regenerated, and no observations were submitted.

## October 9 Inspect and Light rollout

Production logger **5.33.0 / immutable version 105** adds **Inspect** and canonical
**Light**, displayed as **Light reading** in the phone logger. AppSheet
**1.100123** is saved, runnable, and verified against the captured **1.100120**
baseline. A fresh editor reload reports **No issues found** and disabled Save.
The complete saved-definition comparison found **zero unexpected differences**
across **299 existing attributes**, four new fields, 11 schemas and datasets,
41 controls, and five slices. The dated sections below retain their original
facts. See the [logger rollout record](../scripts/google-sheets/README.md#october-9-inspect-and-light-rollout).

| Table                    | 5.33.0 physical schema | Appended fields                                                  |
| ------------------------ | ---------------------- | ---------------------------------------------------------------- |
| History and History view | 45 columns, A:AS       | AR: `PPFD (µmol/m²/s)`; AS: `Illuminance (lux)`                  |
| App entries              | 37 columns, A:AK       | AJ: `PPFD (µmol/m²/s)` → `ppfd`; AK: `Illuminance (lux)` → `lux` |
| App bulk                 | 62 columns, A:BJ       | No appended fields                                               |

The saved app has **48 History attributes**, **38 App entries attributes**, and
**63 App bulk attributes**. History includes 45 physical columns, `_RowNumber`,
and the existing Plant image and Event badge virtual fields. Only History and
App entries were regenerated after the native headers were verified. History
remains bound to canonical **History** (gid 1465181080), and canonical/helper
tables remain read-only. Both staging tables remain writable; creation-only
keys, retry IDs, defaults, and the retired P33/P34 guards are preserved.

Detailed Log's Events EnumList retains all existing choices and appends
**Inspect** and **Light**. Inspect requires descriptive **Plant condition** and
stores **Observed / Observed** provenance. Soil moisture remains a separate
Check observation; condition-only legacy Check remains valid without rewriting
History. Selecting both Inspect and Check must preserve their separate rows.

The two new App entries fields are nonnegative Decimal values shown
for Light. A Light submission must contain either value or both, including a
valid zero. Blank is missing, not zero. With PPFD present, the Light row carries
**Estimated / Light app** provenance; lux-only carries **Measured / Lux meter**.
Preserve units and both supplied values without automatic conversion. Keep app
preset, sensor position and lighting context in Notes when useful; the
[action guide](./logger-actions.md#light-readings) distinguishes the UT383BT
illuminance reading from the app estimate.

Bulk Log adds **Inspect** alongside Check, with selected plants and a required
shared Plant condition. Use individual entries when conditions differ. Bulk
Light and Humidity remain unsupported; preserve the 62-column bulk schema,
existing weight fields, staging permissions, creation-only keys and receipts.
When Inspect and Check are both selected in an individual entry, condition is
required for Inspect and soil moisture is required for Check. The saved
History event badge distinguishes **Inspect**, **Light reading**, and
**Soil check**. History's Measurement method choices append **Light app** and
**Lux meter**; App entries' dimension-only method choices remain unchanged.

Log places PPFD and illuminance after relative humidity. Active History and
Needs attention include both new fields. Regeneration replaced 17 customized
entry descriptions: 16 were restored exactly, while Events deliberately adds
concise Inspect/Light help. New light descriptions are quoted constant
expressions. The comparison permits regenerated internal IDs only for History
and App entries, alongside compiler caches and save metadata; it still checks
all other fields, views, slices, actions, settings, and security.

Portrait revision **5a953c965a38ff05** is active. All **36 SVG portraits** in
[GardenPlantPortraits-5a953c965a38ff05](https://drive.google.com/drive/folders/1Fi58P9XkeSCmqlqHeE5XybL6Xncka-tD)
were downloaded and byte-verified against the canonical SVG files before the
saved portrait expression changed. The folder retains owner-only access.
Prior portrait folders remain available for cached clients.

The native-copy integration rehearsal passed before production migration. The
production readback preserved **1,782 observations / unique observation IDs**,
**1,467 request groups**, and **295 multi-event groups**, with the canonical
record digest unchanged. The logger remains at its existing deployment URL,
with exactly one five-minute Head queue trigger and successful post-deployment
executions. Integration observations were confined to the disposable copy.

Signed-in AppSheet preview checks show a blank required condition for Inspect,
and blank PPFD/lux inputs with minimum zero and no maximum for Light. Bulk
Inspect shows a blank required shared condition and offers neither Light nor
Humidity. Forms were canceled without entering or submitting observations.
Arctic Ice (P37) and the tiny mixed succulent planter (P30) render their updated
portraits from the new revision. The preview has zero unsynced changes.
The private saved-definition and UI receipts are
`appsheet-config-verification.json` and `appsheet-ui-verification.json` under
`.cache/inspect-light-20261009/`.

## October 9 terrarium and humidity

This dated enrollment record is historical. The October 10 terrarium profile
and refresh above supersede its pending-photo and profile-allocation status.

Production logger **5.32.1 / immutable version 104** and the verified workbook support
**36 containers: P01–P32, P35–P38**. **P38 / #12 — Terrarium** has pending
plant identities, photographs, and enclosure/setup details. Its member list is
explicitly empty; the collection retains **43 botanical catalog members**.
P33/P34 remain retired compatibility fields. Do not assign a humidity target,
cactus dry reference, or weight-based watering trigger to the pending terrarium.

**Production AppSheet 1.100120 is saved and verified**, advancing the captured
**1.100114** baseline. The fresh saved-definition comparison found **zero
unexpected differences** across **296 existing attributes**, three new fields,
11 schemas and datasets, 41 controls, and five slices. Native-copy rehearsal,
production workbook migration, and logger deployment are also verified. The
October 7 section below preserves the earlier saved app record. See the
[logger rollout record](../scripts/google-sheets/README.md#october-9-terrarium-and-humidity-rollout)
for the backup, copy, ledger preservation, and deployment evidence.

| Table                       | Verified physical schema | App attributes | New field                                               |
| --------------------------- | ------------------------ | -------------- | ------------------------------------------------------- |
| History (read-only dataset) | 43 columns, A:AQ         | 46             | AQ: `Relative humidity (%)`                             |
| App entries                 | 35 columns, A:AI         | 36             | AI: `Relative humidity (%)` → logger `relativeHumidity` |
| App bulk                    | 62 columns, A:BJ         | 63             | BJ: `P38 weight (g)`                                    |

The saved app retains its read-only History dataset binding to the canonical **History** worksheet (gid 1465181080), not History view. Its 46 attributes include 43 physical columns, `_RowNumber`, and the existing Plant image and Event badge virtual fields. History view remains a separate workbook projection.

After the workbook headers were verified, only History, App entries, and App
bulk were regenerated. The saved definition preserves canonical/helper
read-only modes, both writable staging tables, creation-only keys, retry IDs,
previous field positions, defaults, and the retired P33/P34 blank guards. All
17 existing custom descriptions were restored after regeneration. The new
humidity descriptions are quoted constant expressions, so AppSheet treats them
as text rather than trying to parse their words as an expression. The comparison
allows regenerated internal IDs only on those three schemas and their fields,
alongside compiler caches and save metadata; it does not omit user settings,
actions, views, slices, security, or existing descriptions.

Detailed Log adds **Humidity** to Events and shows its Decimal input only when
selected, requiring a value from **0 through 100**, inclusive. Store percentage
points: **65.5 means 65.5% RH**, not 0.655. Zero is valid; blank means no reading.
Use Decimal rather than AppSheet's fractional Percent type. The bridge writes a
separate Humidity event, which neither implies Water nor creates a weight
reference. Humidity is not a collection-wide Bulk Log action. History's
Measurement method choices append **Hygrometer** after Scale, Ruler, Estimated
from photo, Estimated visually, Observed, Other, and Unspecified. Preserve the
existing enum behavior; App entries' dimension-only Measurement method choices
remain unchanged.

P38's optional bulk weight follows the existing positive Decimal validation and
Weigh / Water + weigh visibility rules. The maintained round validation covers
36 active weights; place P38 after P37 and before Notes. Natural label order
adds **#12 = 912**. Portrait revision **4987bcaf5dbb7c8c** includes
the generic terrarium schematic; it is not an owner photograph or evidence of
actual enclosure shape. All **36 SVGs** in
[GardenPlantPortraits-4987bcaf5dbb7c8c](https://drive.google.com/drive/folders/1X5czv8o64pc1sJQgGuwjCGHTcIt-UQhn)
match their maintained source bytes. The saved app's Plant portrait expression
uses this revision. Keep prior portrait folders for cached clients.

The native copy passed humidity zero/100, mixed-save, retry, correction/removal,
and mapped App entries tests, plus complete styling checks for all four
populated P38 charts. The final production readback preserved all **1,781
observations / unique observation IDs**, **1,466 request groups**, and **295
multi-event groups**, with P38 still empty and Integrity zero. Exactly one Head
queue trigger is restored to **Every 5 minutes** and has a successful
time-driven execution. The phone logger shows **Connected · logger 5.32.1** and
a blank P38 Humidity form; it was inspected without submitting an observation.
The 5.32.1 follow-up simplifies care-policy branches with identical outputs;
it preserves the 5.32.0 workbook schema and saved AppSheet configuration.

A fresh editor reload reports **No issues found** and disabled Save. The
saved-definition verifier also passed two positive fixtures and rejected 30
unintended mutations, including malformed humidity descriptions, changed old
descriptions, permission/key drift, missing Hygrometer, and an incorrectly
broadened dimension-method enum.

The separate signed-in UI check confirmed that **1.100120 is runnable**. The
**P38 / #12 — Terrarium** card shows its schematic portrait and **No log**.
Selecting Humidity reveals a blank input with **minimum 0 / maximum 100**; the
selection was discarded without entering a reading. Bulk Log displays **36
blank weight inputs**, ending with P38 before Notes, and was canceled. The app
has zero unsynced changes; the editor still reports no issues and disabled Save.
No synthetic observations were submitted to production. The private saved-app
and rendered-UI receipts are `appsheet-config-verification.json` and
`appsheet-ui-verification.json` under `.cache/terrarium-enrollment-20261009/`.

## October 7 Arctic Ice enrollment

**Production AppSheet 1.100114 is saved and verified after workbook enrollment.** The owner assigned **P37 / #11** to Echeveria 'Arctic Ice', bringing the maintained roster to **35 active containers: P01–P32, P35–P37**. P33/P34 remain retired. The cultivar is nursery-labelled evidence, and this allocation does not imply a repot, watering, weight, measurement, or photograph has been recorded. The [logger runbook](../scripts/google-sheets/README.md) records the separate versioned phone deployment and workbook preservation checks.

Logger **5.31.0** and the maintained AppSheet expressions use **61 physical App bulk columns, A:BI / 62 including \_RowNumber**. The new `P37 weight (g)` field appends at **BI**; preserve all 60 earlier physical columns and existing staging rows. Regenerate only App bulk after its new workbook header is verified, then configure P37 as an optional positive Decimal with two decimal digits, `[_THIS] > 0`, and the existing Weigh / Water + weigh visibility rule. Bulk Log places P37 immediately after P36 and before Notes. Round validation covers all 35 active weights while retaining both retired-field blank guards; natural label order adds **#11 = 911**.

The new portrait revision **5f4fc05caf24f2fd** has **35 verified SVGs** in [GardenPlantPortraits-5f4fc05caf24f2fd](https://drive.google.com/drive/folders/1fShiB-3BZ0G1vREcPG3wUlC9kASdf-Pv), including the schematic Arctic Ice portrait. Each downloaded file matched the maintained source hash, and the folder's membership exactly matched the manifest. The saved app points to this revision; prior folders remain available to cached clients. The live Arctic Ice card displays its schematic, #11, “No log,” and blank weight/dimension metrics. Its reference-photo field remains blank rather than substituting a comparison taxon or claiming an owner photograph.

The fresh saved-definition comparison checked **295 existing column definitions** across all tables. Their settings remain unchanged except the three intended expressions: Round action validation, Plant portrait, and Natural label order. App bulk regeneration renewed its 61 internal component IDs; it preserved every prior field's behavior. The new optional P37 Decimal and full 35-weight form order match the plan, as do all dataset write modes and both creation-only key expressions. A fresh editor reload showed **No issues found** and disabled Save. The live Bulk Log form displayed **35 blank weight inputs**, with P37 after P36 and before Notes, and was canceled without saving. Stale fixed-count app descriptions and design notes now use count-free wording.

Fresh preflight captured AppSheet **1.100112**, its full definition, and its 61-column bulk schema. Canonical and helper datasets remain read-only, while App entries and App bulk remain writable staging tables. Preserve the creation-only id528 keys, their reset-on-edit settings, and the existing retry protections. The production trigger inspection confirmed exactly one Head `processQueuedAppSheetEntries` trigger using **Minutes timer / Every 5 minutes**, with a zero-percent error rate; its inspection dialog was canceled without saving.

## September 21 Lithops and split-rock enrollment

This dated rollout record is historical. The verified October 7 section above supersedes its roster, schema, portrait revision, and AppSheet version.

**Production workbook, logger, and AppSheet rollout completed September 21; AppSheet 1.100112 saved and verified.** A fresh editor reload showed no issues and Save disabled. The active roster has **34 active allocations: P01–P32, P35, P36**. P35 / #9 is the planned shared pot for two owner-described Lithops pairs; P36 / #10 is the separate split rock, nursery-labelled Pleiospilos nelii with no cultivar supplied and explicitly not Royal Flush. P31 / #7 and P32 / #8 remain the purchased houseplants; P33/P34 remain retired. See the [enrollment runbook](../scripts/google-sheets/README.md#september-21-lithops-and-split-rock-enrollment).

P36's species wording above reflects the owner's September 24 nursery-label clarification; the allocation and AppSheet schema remain unchanged.

Logger **5.29.0 / immutable version 98** and the saved AppSheet schema use **60 physical App bulk columns, A:BH / 61 including \_RowNumber**, appending P35/P36 at BG:BH. Preserve A:BF, including the hidden/noneditable blank-only P33/P34 fields. After a native backup and disposable rehearsal, the schema was regenerated and P35/P36 added as optional positive Decimal inputs with the existing Weigh / Water + weigh visibility rule. Bulk Log orders P31, P32, P35, P36 after P30; label sort keys are #9 = 909 and #10 = 910. The maintained 34-weight Round action validation retains both retired-field guards.

The saved 61-column readback preserved all **59 existing column definitions**, with zero differences from the prewrite capture. Both new fields use two decimal digits and `[_THIS] > 0`, with the expected display names and visibility. Round validation, portrait, and natural label-order expressions match maintained source after whitespace normalization. The live empty Bulk Log form rendered exactly **34 blank weight inputs**, P01–P32, P35, P36, then Notes, and was canceled without saving. Both new plant cards displayed the correct portraits and #9/#10 labels, with “No log” and blank metrics.

Keep id528 creation-only key initial values and the P31/P32 stale-draft protections unchanged. Keep canonical observations and helper tables read-only, and allow writes only through the staging/bridge path. The matching portrait revision **b86b51605d0afb26** has **34 verified files** in [GardenPlantPortraits-b86b51605d0afb26](https://drive.google.com/drive/folders/1GTm2DLCyUchPhkWB1dNqfRGRQZovzXPJ), with previous revisions retained. These allocations do not assert completed repots, current pot sizes, watering, weights, or feed events. P28/P35/P36 remain manual leaf-cycle decisions, with no automatic weight/plateau watering permission.

**Verified production evidence:** the phone logger displayed **Connected · logger 5.29.0** and all 34 labels. The native workbook has **58 tabs / 164 charts**; its readback preserved **534,000 canonical/staging/RO cells**, all **1,094 unique observations**, and **993 request groups** with zero errors. The [enrollment runbook](../scripts/google-sheets/README.md#september-21-lithops-and-split-rock-enrollment) records the backup and detailed comparisons. The owner assigned P35 to D'vine Dev 4.3-inch Blush Mauve and P36 to Thirtypot 4.5-inch speckled-brown; September 22 repots and photographs remain plans.

## September 20 owner-requested houseplant reassignment

This dated saved configuration is historical. The September 21 section above supersedes its roster count, logger/AppSheet versions, portrait revision, and bulk-schema width.

The maintained roster is **32 active containers, P01–P32**. **P31 / #7 is Peperomia Bicolor** and **P32 / #8 is Tricolor oyster plant**, both purchased from Carlson's Greenhouses. The owner explicitly requested these assignments in place of P33/#9 and P34/#10. The unreceived Amazon research remains archived without active pot or label assignments. Botanical profile IDs remain Houseplant-03 and Houseplant-04.

Logger **5.28.0** keeps **58 physical App bulk columns / 59 including `_RowNumber`**. Activate the optional positive Decimal P31/P32 weights at **BC:BD** with the existing Weigh / Water + weigh visibility rule; retire P33/P34 at **BE:BF** as hidden, noneditable, blank-only compatibility fields. The maintained Round action covers 32 active weights plus both retired blank guards. Bulk Log orders P31/P32 after P30, and natural label sorting uses **#7 = 907** and **#8 = 908**. No schema regeneration or column deletion is required.

Both creation-only key initial values use the maintained [initial-value expression](../scripts/google-sheets/appsheet-entry-id-initial-value.txt), `CONCATENATE("id528-", UNIQUEID())`: `App entries[Entry ID]` and `App bulk[Round ID]`. Existing keys and retry actions remain unchanged; do not enable reset-on-edit or rewrite old keys. The queue accepts an entry for a reassigned houseplant only when its original creation key carries the current inventory marker. Old saved forms cannot acquire that marker on retry; they require review and recreation against the current plant identity. The mobile logger applies the same rule to its creation-time inventory revision, preserving recoverable old drafts. This prevents reuse of a canceled Amazon form from recording care against a newly purchased plant.

P31/P32 retain their manual-readiness watering exceptions and their current six-inch nursery-pot records. The eight-inch Amazon Basics drainage pots, floor stools, and greenhouse-mix/Molly's blend remain plans until the owner records completion. The native sheet IDs **202609330** and **202609340** remain stable. The [reassignment runbook](../scripts/google-sheets/README.md#september-20-owner-requested-houseplant-reassignment) records backup, rehearsal, preservation checks, and deployment verification.

**Saved production configuration:** AppSheet **1.100110** and logger **5.28.0 / immutable 97** now use these assignments. The editor was reloaded and its disabled Save state confirmed. The private portrait folder `GardenPlantPortraits-8dcdcf679f29f69a` now also contains correct P31/P32 copies, while existing P33/P34 files and older Amazon revision folders remain available for historical clients. Current portrait and picker mappings include only P01–P32. No form observation was submitted during verification.

## September 20 purchased-houseplant enrollment

This earlier same-day enrollment is historical. The owner-requested reassignment above supersedes its P33/P34 labels, reserved-ID policy, and bulk-field assignments.

The maintained roster is **32 active containers: P01–P30, P33, and P34**. **P33 / #9 Peperomia Bicolor** and **P34 / #10 Tricolor oyster plant** were purchased in nursery pots directly at Carlson's Greenhouses on September 20, as confirmed by the owner; their tags also identify Carlson's as grower. The guide contains **41 profiles: 40 active and one historical**. Archived P31 / #7 and P32 / #8 remain reserved and excluded from active pickers.

Logger **5.27.0** and the maintained AppSheet expressions use **58 physical `App bulk` columns, A:BF / 59 including `_RowNumber`**. P33/P34 weight fields append at **BE:BF**. Preserve **A:BD** and all stored rows; P31/P32 fields at **BC:BD** remain hidden, noneditable, and blank-only. Round validation covers **32 active weights** plus both archived blank guards. The new weights use the existing optional positive Decimal and Weigh / Water + weigh visibility rules. `Selected plants` remains an EnumList of active `Plant tracker` refs; natural label order ends with **#9, #10** after #1–#6, with no active #7/#8. `History` remains A:AP and `App entries` A:AH; canonical and chart-helper tables remain read-only, and the queue bridge remains the only writer to History.

P33 needs partial drying without prolonged drought; P34 needs an upper **1–2-inch** dryness check scaled to its actual root-ball depth once measured. Keep both as manual-readiness exceptions: weight curves and cactus plateaus do not prove their root-zone condition. Enrollment supplies no synthetic observations, watering, repot, measured pot size, medium, or physical setup. The owner confirms two Amazon Basics eight-inch pots with drainage holes and plans to place them on floor stools, off the tables, with a greenhouse-mix/Molly's blend; proportions and completed moves/repots are not yet recorded. Both current nursery pots are 6 inches and described by the owner as quite full; depth, drainage, and existing medium remain unrecorded. The reviewed plant-tab IDs are **202609330** for P33 and **202609340** for P34.

The new portrait revision **8dcdcf679f29f69a** has **32 verified SVG files** for P01–P30/P33/P34 in [GardenPlantPortraits-8dcdcf679f29f69a](https://drive.google.com/drive/folders/1OnqXO0SUxgRBy1cYWjeU5Ua4Lo63g9XO). The maintained [portrait expression](../scripts/google-sheets/appsheet-plant-portrait.txt) and [manifest](../scripts/google-sheets/appsheet-plant-portraits.json) point to that revision. Retain older revision folders for cached clients. A [native backup](https://docs.google.com/spreadsheets/d/10BwubhPU93E8Fe27bh28RHLRCpqh1rXmxYO9rlRq1-8/edit) and [disposable rehearsal](https://docs.google.com/spreadsheets/d/1yrYo-S3hhyK3ylXhmdV4325xZ6hk0Xo5PJF1p-mbSRw/edit) precede the guarded enrollment.

**Native enrollment and logger deployment are verified:** production now has 56 tabs and 156 charts, retaining all 148 earlier chart identities and all 1,075 History records, 38 App entries, empty bulk staging, and RO data. The new pages have four charts and warning protections. Logger **5.27.0 / immutable version 96** uses the existing phone URL; its three deployed source files match the maintained source. Both public plant profiles and their evidence/portrait assets are live. The [logger enrollment runbook](../scripts/google-sheets/README.md#september-20-purchased-houseplant-enrollment) records the complete preservation audit.

**Production AppSheet version 1.100109 is saved and verified after an editor reload.** The 59-column schema retains all 57 previous column settings. P33/P34 are optional positive Decimal weights with the existing Weigh / Water + weigh visibility rule, positioned after P30 and before Notes in Bulk Log. The Round action uses the maintained 32-weight validation and both archived blank guards. Verification uses empty forms and read-only views without creating a test observation.

## September 20 active-roster withdrawal

This earlier same-day production record is historical; the enrollment section above supersedes its current roster and schema targets.

The active roster after that withdrawal was **P01–P30**. The owner requested cancellation of the five-plant Amazon order; retailer confirmation remains pending. P31/#7 and P32/#8 are archived, reserved IDs, not active care targets. Their five botanical profiles remain available as archived records.

Logger **5.26.1 / immutable version 95** rejects new P31/P32 observations, stale selections, and nonblank deprecated bulk weights. All **56 physical App bulk columns**, including BC/BD, remain to preserve existing rows and offline compatibility. **Production AppSheet version 1.100107** is saved: P31/P32 weights are hidden, noneditable, and blank-only. The maintained Round action expression checks 30 active weight fields plus both blank-field guards. Selected plants remains a reference to the active tracker, natural order ends at #6, and the P01–P30 portrait expression retains `GardenPlantPortraits-247fa8a658d6a14b`.

A fresh editor reload verified those settings and the 30-field Bulk Log order. The live form showed exactly 30 blank weight inputs and was canceled without saving. Native spreadsheet verification retained all existing History, staging, and RO refill values, formulas, and notes; the workbook now has 54 tabs and 148 charts. See the [verified withdrawal record](../scripts/google-sheets/README.md#september-20-canceled-order-withdrawal-5261--immutable-version-95) for backup, rehearsal, and preservation evidence.

## September 19 roster and artwork deployment (historical)

The September 19 live contract covered **32 containers, P01–P32**. New `#7` / `P31` combines Cubic Frost, Coppertone, Deminuta, and Ruby Slippers: four botanical pages, one shared observation history. `#8` / `P32` is separate Nanouk, with upper-mix/manual watering guidance rather than cactus full-dry/plateau readiness. The roster is active by owner request; receipt, repotting, and measurements are not fabricated.

The saved `App bulk` contract appends **P31 weight (g)** and **P32 weight (g)** in **BC:BD**, preserving **A:BB**, including **Watering application** and **Water amount (mL)** at **BA:BB**. This is **56 physical columns / 57 including AppSheet's `_RowNumber`**. History remains A:AP and App entries remains A:AH. Logger 5.26.0 also retains compatibility with older 54-column bulk staging.

Production AppSheet **version 1.100106** is saved and verified after an editor reload: P31/P32 are optional Decimal fields with positive-number validation and the existing Weigh / Water + weigh visibility rule. The maintained Round action expression checks 32 weight fields. Bulk Log places P31 and P32 immediately after P30, and natural label order maps #7 to 907 and #8 to 908. All **P01.svg–P32.svg** portraits were uploaded to `GardenPlantPortraits-247fa8a658d6a14b`, and the saved expression points to that revision. The live Plants view displayed the new portraits in that order; Bulk Log showed all 32 weight inputs and was canceled without saving an observation. The [portrait manifest](../scripts/google-sheets/appsheet-plant-portraits.json) remains the source mapping.

The stable Quick Logger URL runs **5.26.0 / immutable version 93**. Authenticated UI checks confirmed the new labels and pot sizes, successful version 93 executions, and exactly one five-minute queue trigger with a zero-percent error rate. Final native reads preserved all **1,048 History observations**, existing staging values, and RO refill records, with no fabricated observations for P31/P32. See the [complete rollout record](../scripts/google-sheets/README.md#september-19-inventory-expansion-5260--immutable-version-93).

The September 5–6 production evidence below remains historical. Read those dated 30-pot counts and old portrait paths in that context; source contracts and a saved production app are separate states.

## Data ownership and save path

`History` remains the canonical observation ledger. AppSheet never adds,
updates, or deletes `History` rows directly.

- `App entries` is the writable staging table for a detailed observation.
- `App bulk` is the writable staging table for a collection-wide Water, Weigh,
  Water + weigh, Rotation, Inspect, Check, Clean, Prune, Pest, or Other round.
- The bound Apps Script queue trigger validates staged rows and sends them
  through the same idempotent batch writer used by the mobile logger.
- `Plant tracker`, `Baselines`, `History`, the chart helpers, and their slices
  are read-only in AppSheet.
- `Saved`, `Needs correction`, and `Retry` receipts are written back to the
  staging row. A retry keeps its original request ID.

The bridge contract and trigger details live in
[`scripts/google-sheets/README.md`](../scripts/google-sheets/README.md#appsheet-companion-intake).

Logger deployment as of 2026-09-06: logger 5.18.5 and immutable Apps Script
version 71 are live at the existing stable deployment URL. AppSheet version
**1.100104** is saved, deployed, and verified in authenticated desktop and
390 px mobile browser layouts. The workbook
has P29 and P30 in `Plant tracker`, `Baselines`, `Quick log`, the individual
plant tabs, and `App bulk`. `History` and `History view` now contain 42 physical
columns, A:AP; `App entries` contains 34, A:AH; and `App bulk` contains 54,
A:BB. The production AppSheet schemas were regenerated to 35 and 55 columns,
respectively, including `_RowNumber`; the regenerated 36-field `Baselines`
table exposes 37 columns including `_RowNumber`. Water forms expose
`Flood / soak-through`,
`Thorough`, `Partial`, and `Spot`, with optional measured milliliters. P29 and
P30 Decimal weight fields use the same positive-number validation and Weigh /
Water + weigh visibility rule as P01-P28, while `Selected plants` remains an
EnumList of `Plant tracker` refs. The live image mapping uses cached Gyazo
thumbnails for P19, P20, and P23-P30, and natural label order now runs through
\#6. The current-cycle refresh restored P06's completed Dry and Wet anchors and
curve forecast without changing its observations. The September 5 rollout preserved all
691 canonical `History` data rows, retained the duplicate P20 watering as an
auditable `Removed` record, and left zero duplicate active request/plant/event
keys, blank request IDs, or formula errors.

The September 6 logger update adds live activity summaries and a derived
`Weight measurements` column at `Dashboard!X6:X36`. Dashboard is not an AppSheet
source table, so this addition required no AppSheet schema regeneration. The
rollout preserved all 700 then-current History records, existing entered values,
formulas, and checked validations; the single five-minute queue trigger and
versioned logger executions were verified after deployment.

The September 5 artwork contained 38 exported SVGs, including separate portraits
for the shared P19 and P20 planters. That AppSheet release used thirty P01-P30 portraits
in Plants, reference pickers, and Care history, while preserving the existing
reference and collection photos in plant details. The September 5
[portrait and usability review](../scripts/google-sheets/APPSHEET-REVIEW-2026-09-05.md)
also repairs the Quick Log target, bulk validation for P23-P30, nutrient fields,
receipt editing, compact watering-age badges, current-cycle filtering, and
stale app information.
The quick logger and native AppSheet client have different caching behavior;
see [portrait storage and caching](#portrait-storage-and-caching).

The 5.17.0 forecast update learns completed cycles within each plant's current
pot setup and blends new readings into that history. At rollout, P20, P21, and
P22 qualified for historical estimates before collecting four new weights.
The existing `Baselines` fields now expose the forecast basis and reweigh
window. That forecast-only change did not require schema regeneration; the
later watering-plan fields did, as described below. The hidden `Dry-down models` helper remains
disconnected from AppSheet.

## View map

| View              | Position | Purpose                                                                                                     |
| ----------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| Plants            | Primary  | Image-first list with watering age, pot label, current weight, height, width, field guide, and care action. |
| History           | Primary  | Four-panel care overview with recent activity, watering age, activity counts, and data-quality flags.       |
| Log               | Primary  | Full event-aware form with plant-name, pot-label, and Plant-ID lookup for every supported care event.       |
| Bulk Log          | Primary  | Fast collection-wide Water, Weigh, combined, Rotation, Inspect, Check, Clean, Prune, Pest, or Other entry.  |
| Insights          | Primary  | Ten collection-wide chart and forecast panels described below.                                              |
| Watering forecast | Menu     | Dry/wet calibration, recheck windows, conditional water dates, and plant-specific readiness guidance.       |
| Bulk rounds       | Menu     | Submitted bulk-round rows and their save receipts.                                                          |
| Care history      | Menu     | Read-only active history with plant thumbnails, event badges, and observation times.                        |
| Needs attention   | Menu     | Staged entries that need correction or an explicit retry, including the exact status message.               |
| Plant charts      | Menu     | Interactive plant picker with measurement history, full weight history, and the current dry-down cycle.     |

All ten user-facing views use distinct navigation icons. On a desktop they
appear in the left rail; on a phone the five primary views stay immediately
available while the five supporting views remain in the navigation menu.

### Production UX layout

The production view configuration was refreshed on 2026-09-04 after creating
the native Drive backup `Garden Plant Tracker — pre-5.16 automatic weight
forecast backup — 2026-09-04`. The view choices are deliberate:

- **Plants** sorts by `Natural label order`, uses `Plant metrics` as its
  secondary line, and keeps `Watering age` visible at the right edge. This puts
  A1-A3 before B1-B3 and leaves numbered labels #1-#6 at the end.
- **History** is a balanced two-by-two desktop dashboard containing Care
  history, Watering recency, Care activity timeline, and Data-quality
  follow-ups. Mobile tabs remain enabled. Interactive mode is disabled so a
  care-history row still opens its detail instead of being intercepted as a
  dashboard filter.
- **Insights** contains exactly ten useful panels: eight established collection
  charts, the actionable Watering forecast table, and the three-series Weight
  range chart. Mobile tabs remain enabled so a narrow screen shows one readable
  panel at a time.
- **Plant charts** contains Plants first, then measurement history, weight
  history, and current-cycle dry-down. Interactive mode is enabled: selecting
  one plant filters all three chart panels without leaving the dashboard.
- **Watering forecast** uses a 21-column manual layout limited to identity,
  pounds before grams, current weight, capacity, calibration, trend,
  next-check, conditional water date and guidance, dry/wet anchors, prediction,
  confidence, and data-quality fields.
  It sorts by the hidden `Forecast sort date` helper so real and overdue
  predictions appear before plants that still need more evidence; the helper
  itself is not displayed.
- **Bulk rounds** sorts newest first and uses a manual round-level layout. The
  active per-container weight-entry columns remain available in Bulk Log but are
  intentionally absent from the submitted-round table.
- **Care history** uses the emoji-backed `Event badge` summary. **Needs
  attention** puts the actionable `Status message` directly on each row.
- **Log** and **Bulk Log** use simple, manually ordered forms with Save and
  Cancel at the top. Bulk Log omits receipt-only Status message, Request count,
  Saved count, and Saved at fields from data entry; those fields remain visible
  in Bulk rounds.

## Plant lookup and compact metrics

The Log form's plant reference uses the `Plant tracker` virtual
`Plant lookup` label. It combines the plant name, current physical pot label,
and stable Plant ID, for example `Variegated moon cactus · A1 · P01`. AppSheet
reference pickers search the referenced row label, so this composite label is
what makes all three identifiers usable in the same picker. Keep the Plant ID
as the key; changing the label is presentation-only and must not change bridge
payloads.

The Image label `Plant portrait` adds the corresponding illustration beside
that text in reference pickers. The per-plant **Quick Log** action targets
`LINKTOFORM("Log", "Plant ID", [Plant ID])`, so it opens the existing Log form
with the selected plant already filled in.

The Plants deck uses the virtual `Plant metrics` secondary line. It shows the
physical pot label plus the latest available weight in grams and measured
height and width in inches, with compact semantic symbols:

```text
A1  •  ⚖ 350 g  •  ↕ 1.3 in  •  ↔ 2 in
```

Blank values display as an em dash rather than a fabricated zero. The existing
`Watering age` badge remains the top-right summary, so urgency and the latest
physical measurements can be scanned together without opening the detail
view.

## Inferred weight states, nutrients, and rotation

AppSheet no longer asks the user to choose Dry, Wet, or Routine. Choose Water
explicitly only when the observation should also create a Water row; event
ordering keeps the same-save Weigh row before its Water row in History. New
weights remain `Routine` in the append-only ledger. Current-cycle analytics use
the latest Water, treat its same-save weight—or otherwise the first positive
weight within five days—as Wet, and use the completed Dry reading immediately
before that Water as the dry anchor. Per-plant history displays the canonical
stored state, so refreshing formulas never relabels old observations. P38's
[mixed terrarium profile](./plants/houseplants/terrarium.md) retains manual care
review: provisional member identities, a humid enclosure, and unresolved
root-zone moisture do not support a cactus dry/plateau/full-dry watering trigger.

The legacy degree-only Rotation control in Log and Bulk Log accepts
positive amounts through 360 degrees and defaults to 90. Its value is archived in `History!AN:AN`,
displayed in read-only care history, and remains available to public plant
history. The [5.46.0 rollout](#cardinal-rotation--5460) preserves that
legacy path while adding explicit from/to facings, blank-baseline amounts, and
zero-degree confirmations; its rollout is documented separately above.
Clean and Prune are lightweight dated actions whose specifics belong in Notes.
Bulk Log uses one `Selected plants` field for every supported shared action;
per-plant weights use the active roster recorded in the latest enrollment above; P33/P34 fields remain hidden compatibility columns. `Selected plants` is
an EnumList of refs with `Valid_If` set to `SORT(Plant tracker[Plant ID])`; if
that expression is removed, the deployed picker can appear empty even while
the source table contains plants.

The Round action validation saved with this rollout checks all 36 active weight fields and requires the retired P33/P34 fields blank. Weigh requires
at least one positive weight; Water + weigh also requires selected plants.
Other shared care actions require selected plants. The maintained expression
is [`appsheet-bulk-validation.txt`](../scripts/google-sheets/appsheet-bulk-validation.txt).
Bulk nutrient amounts use Text so an amount such as `1 mL/L` retains its units.
The form distinguishes nutrient choice, product, and amount explicitly.

Both staging tables allow adds and updates but prohibit deletes. Their Edit
actions appear only for `Needs correction` rows. Saved or processing receipts
stay available for inspection; an explicit Retry save action preserves the
original request ID after a correction.

## Images and visual identity

The app icon and launch artwork are the repository-owned
[`garden-plant-tracker-icon-v2.png`](../assets/appsheet/garden-plant-tracker-icon-v2.png)
and
[`garden-plant-tracker-launch-v2.png`](../assets/appsheet/garden-plant-tracker-launch-v2.png).
The live app loads their public raw GitHub URLs so AppSheet can render them
without a Drive permission prompt.

The `Plant tracker` virtual `Reference image` column maps P01-P30 to public
repository images. Most are licensed species-reference images from
[`assets/plants/`](../assets/plants/); they illustrate the working
identification but are not evidence that a collection plant is that exact
taxon or cultivar. P19, P20, and P23-P30 use corresponding source-quality Gyazo
collection photos through cached 960 px thumbnails. Preserve the direct capture,
Collection, caption, and ownership metadata when changing one of those images.
Nursery-label previews cover P23-P30 from the retained, metadata-stripped
repository evidence; the labels document seller claims rather than proving an
identification.

The Plants view sorts by the hidden virtual Number column
`Natural label order`, not by `Plant ID`. Its explicit mapping keeps labels in
the physical sequence A1-A3 through H1-H3, followed by the numbered plant and
shared-planter labels #1–#12 in the saved October 9 mapping. The `#` group always sorts after every lettered
label.
Production IDs and writable picker values are P01–P32 and P35–P41, with numbered
labels through #15. Do not replace plant IDs with the display-order helper.

Plants uses the Image virtual column `Plant portrait` as its square main
image. Care history derives its round left-side `Plant image` through the
`Plant ID` reference (`[Plant ID].[Plant portrait]`). The square 150 px SVG
canvas keeps the whole silhouette inside the thumbnail, including trailing
stems. Use the direct reference
instead of a broad lookup: the latter can accidentally repeat one plant's
image across unrelated history rows. The virtual `Event badge` column adds a
compact event symbol and name such as `💧 Water`, `⚖ Weigh`, `📏 Measure`, or
`📝 Other` without changing the canonical `Event` value.

If a portrait is missing, verify its current active-roster mapping, the revisioned Drive
folder and filename, and signed-in app access. For a missing reference photo,
verify its external URL and the `Reference image` expression. Do not replace
a missing image with an unrelated taxon merely to fill the thumbnail.

### Portrait storage and caching

The September 5 production set comprised thirty private SVGs, `P01.svg` through `P30.svg`, in `GardenPlantPortraits-2e71bf2a701aa61f`, beside the source workbook in Drive. The September 19 release used `P01.svg` through `P32.svg` in `GardenPlantPortraits-247fa8a658d6a14b`; the earlier folder remains available for rollback. The
[portrait manifest](../scripts/google-sheets/appsheet-plant-portraits.json)
records their canonical source slugs, and the
[image expression](../scripts/google-sheets/appsheet-plant-portrait.txt)
uses relative paths. Keep image URL signing enabled.

Offline startup and Store content for offline use are enabled. On native
mobile AppSheet, complete an online sync and image download before expecting
offline portraits. AppSheet web browsers do not provide the same offline image
cache, and external reference-photo URLs are not covered by native offline
storage. The desktop network check still observed image requests with
provider-controlled `private, max-age=0` responses; it does not demonstrate
zero-download reloads or phone airplane-mode behavior.
[AppSheet offline behavior](https://support.google.com/appsheet/answer/10107724?hl=en)
and [image paths and caching](https://support.google.com/appsheet/answer/10107317?hl=en)
document these constraints.

For a future artwork release, publish the SVGs and logger revision first,
update the checked-in manifest, upload all mapped current Pxx SVGs to a new
revisioned folder beside the workbook, and update the AppSheet expression.
Verify every current roster image after saving and syncing. Keep older folders until
existing clients have synced; do not overwrite old paths with new bytes.
This AppSheet step is separate from the logger's persistent Cache Storage.

## Theme and icon conventions

The app uses AppSheet's native dark theme, the garden-green `#43a047` primary
color, colored header/footer treatment, Roboto at 18 px, the
repository-owned logo and launch artwork, and distinct Font Awesome icons for
every primary and menu view. Plant charts uses an area-chart icon so it does
not duplicate the Insights icon. The twelve reference charts also use distinct
icons: traffic light, calendar, water drop, clipboard check, combined ruler,
ruler, shapes, hanging weight, speedometer, tasks, stopwatch, and a compact
range-series mark.

AppSheet does not expose a supported arbitrary CSS or custom Nerd Font
stylesheet injection surface. Keep future polish inside the native theme,
view, format-rule, and icon controls. Font Awesome icons are appropriate for
navigation and actions; Unicode symbols are used in computed row text and key
Log labels where AppSheet cannot render a custom icon component. The
current semantic set includes `💧` for water, `⚖` for weight, `📏` for
measurement, `↕` for height, `↔` for width, `📷` for photos, `🐛` for pests,
`🪴` for repotting or pot details, `↻` for rotation, `🧽` for cleaning, and
`✂` for pruning.

## Watering-age badges

The Plants deck uses a compact virtual `Watering age` badge so the state stays
visible on both desktop and narrow phone layouts:

- green: 0-7 days since water;
- amber: 8-14 days since water;
- red: 15 or more days since water;
- neutral: no usable watering record.

For example, a plant at 25 days displays `🔴 25d`; a missing record displays
`⚪ No log`. Full dates and elapsed days remain in plant details. The
[maintained expression](../scripts/google-sheets/appsheet-watering-age.txt)
avoids clipped text and the former `1 days since water` wording. These colors are a
scanning aid, not a watering schedule: pot weight, dry-down trend, plant
condition, pot setup, and the species-specific notes still determine whether
watering is appropriate.

## Collection Insights

The Insights dashboard carries ten collection-wide panels in this production
order:

1. **Watering recency** — days since water by plant.
2. **Recent drying rate** — the recent moisture-loss rate from Baselines.
3. **Tracking coverage** — Water, Measure, and active-history coverage by
   plant.
4. **Latest dimensions** — latest measured height and width in inches.
5. **Plant shape map** — latest width versus height in inches.
6. **Care activity timeline** — Measure, Water, and Weigh activity by date.
7. **Calibration status** — the collection's calibration-status distribution.
8. **Data-quality follow-ups** — calibration, remeasurement, and anomaly flags
   by plant.
9. **Watering forecast** — latest pounds and grams, current-setup dry/wet
   anchors, drying rate, predicted dry date, confidence, and next action.
10. **Weight range** — latest, inferred-dry, and inferred-wet gram weights for
    each plant on one comparable chart.

Desktop layout shows the panels in a compact grid. Mobile layout uses tabs so
one chart or table remains readable at a time.

Chart ordering and colors encode meaning rather than relying on AppSheet's
defaults. Watering recency and recent loss are sorted from highest to lowest;
collection-by-plant charts follow `Natural label order`; the activity and
per-plant time series run oldest to newest; and follow-ups sort calibration,
remeasurement, and anomaly flags ahead of Plant ID. Water is blue,
measurements are green/cyan or purple where a third series is required,
weights and drying are orange, and anomalies are red. Calibration keeps the
native multi-slice palette so its categories remain distinguishable.

Dry-date prediction is deterministic rather than an AppSheet predictive model.
Logger 5.17.0 learns from up to five reliable completed cycles of the same plant
and pot setup. A fresh Wet anchor can produce a **Historical estimate**, which
new readings gradually update. Four eligible current readings across three
days and a log-linear R² of at least 0.60 support the current curve; six allow
it to take over. Repots reset learning, and partial/spot watering does not receive
a full-cycle forecast. **Next dry check** shows a planning window, while
**Forecast confidence** names its basis and learned-cycle count. These remain
reweigh prompts, not watering deadlines or statistical confidence intervals.
See the [dry-down learning rules](../scripts/google-sheets/README.md#dry-down-learning)
for exclusions, recency weighting, uncertainty, and alert thresholds.

The hidden `Dry-down models` sheet is a read-only calculation helper, not an
AppSheet table. Its original forecast fields did not expand the then-34-column
Baselines contract. The two obsolete
AppSheet predictive models remain removed; there is one reproducible forecast
source.

The **live 5.18.0 extension** appends `Recommended water date` and
`Watering guidance` to Baselines (AI:AJ), increasing its derived schema to 36
fields. Baselines was regenerated and remains read-only. The new fields use
Date and LongText, are optional and non-editable, and appear immediately after
Next dry check in Watering forecast. The separate chart audit expanded the
read-only Insights data helper from 25 to 30 physical columns; its schema was
also regenerated to resolve the resulting app-load mismatch. No canonical
History or staging table was regenerated, and the hidden model helper remains
disconnected from AppSheet. The saved preview loads real records and shows the
new dates as dates, not serial numbers.

The new date is conditional on inspection and follows the learned dry-down
curve; it does not add a fixed four- or six-day drought delay. Money tree and
split rock intentionally use condition-based guidance instead of weight-only
water dates. See the
[watering-planning rules and deployment procedure](../scripts/google-sheets/README.md#conditional-watering-planning-dates-5180)
and the [September 5 workbook audit](../scripts/google-sheets/WORKBOOK-AUDIT-2026-09-05.md)
for the backup, exact History comparison, formula checks, and chart repairs.

The following hidden workbook sheets are presentation helpers, not canonical
datasets:

| Helper                    | AppSheet use                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `Insights data`           | Existing formula-driven source behind the workbook Insights charts.                    |
| `App insight activity`    | Date-labeled Measure/Water/Weigh timeline rows.                                        |
| `App insight calibration` | Calibration labels and plant counts.                                                   |
| `App insight followups`   | Plant-labeled data-quality flags.                                                      |
| `App plant charts`        | Active History dates, plant references, weights, dimensions, and current-cycle values. |

The four `App ...` sheets contain only formulas pointing to `Insights data` or
`History`. Keep them hidden in Sheets and read-only in AppSheet. The separate
helpers are intentional: AppSheet charts use a table's row label for their
category axis, while the activity, calibration, follow-up, and per-plant
charts require different labels.

## Per-plant charts

Each Plant detail has three chart buttons: **Weight**, **Size**, and
**Dry-down**. Each button opens the corresponding chart already filtered to
that plant through the permanent `Plant ID` reference:

- **Plant measurement history** plots nonzero height and width measurements in
  inches.
- **Plant weight history** plots every positive recorded weight in grams.
- **Current-cycle dry-down** plots positive weights at or after the latest
  active Water or Repot timestamp in the current pot setup. It excludes older
  watering cycles and retains observation times for same-day boundaries.

The hidden DateTime `Plant tracker[Current cycle start]` uses
[`appsheet-current-cycle-start.txt`](../scripts/google-sheets/appsheet-current-cycle-start.txt).
The read-only slice uses
[`appsheet-current-cycle-filter.txt`](../scripts/google-sheets/appsheet-current-cycle-filter.txt).
Keep `App plant charts[Date]` typed DateTime. The spreadsheet helper's
`Days after anchor` refers to each historical row's own anchor; a nonblank
value alone does not establish membership in the current cycle.

Use **Plant charts** as the collection-wide exploratory dashboard. Select a
plant in its left/top Plants pane to filter all three charts together.

The corresponding read-only slices filter blank values before charting so
missing measurements or weights do not appear as zero. The charts are the
AppSheet equivalent of the three weight/dimension charts on each current Pxx workbook page; they
reuse canonical History fields rather than connecting the individual active plant-page
tables.

## Sync and recovery

- Use AppSheet's sync button after a workbook-side correction or when a new
  image, receipt, baseline, or chart point has not appeared yet.
- Detailed and bulk entries may remain queued until the ten-minute bridge
  trigger processes them; scheduling, execution, or offline sync can add delay.
  The receipt, not disappearance from the staging table, confirms the result.
  The separate web logger keeps queued single-plant entries and bulk rounds in
  its own browser until you choose **Send queue**. Its **Save now** action sends
  directly. See [the web logger's queue guide](./logger-actions.md#saving-queues-and-corrections).
- A `Needs correction` row stays editable. Correct it, then use **Retry save**;
  do not recreate the observation with a new ID.
- The app can start offline and retain a staged field note, but derived
  dashboards and remote images require a successful sync to refresh.
- If all charts are blank, first confirm the signed-in account can open the
  workbook, then inspect the helper formulas and the AppSheet table/slice
  read-only configuration.

## Maintenance checklist

Before a material AppSheet or workbook presentation change:

1. Create a native Drive backup of the workbook.
2. Capture the canonical `History`, `Plant tracker`, and `Baselines` values and
   formulas that the change must preserve.
3. Keep staging tables writable and every canonical or chart-helper table
   read-only.
4. Test a repeated structure on one representative plant or one helper before
   applying it broadly.
5. Sync and inspect desktop and phone layouts in light and dark modes.
6. Verify images, chart labels, empty-value behavior, navigation icons, and the
   `Needs correction` recovery path.
7. Recheck canonical row counts, formulas, and request-ID uniqueness after the
   visual change.

When adding a plant to the tracker, update the app's `Reference image` mapping,
the field-guide link, the applicable chart helpers, and the image provenance
record together. Do not expose credentials, precise home-location data, or a
public unrestricted app audience.
