# Google Sheets observation logger

The [production logger](https://script.google.com/macros/s/AKfycbytpdMto4ZAqOf49igDNoGYr-J6fmSRDNJOKP4-dKDFRmM2YkTCKJp3kmhrD4gOJShF/exec) supports **39 container allocations**, using IDs `P01`–`P32` and `P35`–`P41`, and **50,000 History observation slots**. Its **Connected · Logger** label shows the version your browser is using. The October 28 acquisition and October 29 promotion added P41 / #15 Alpine Spires. The dated entries below retain the setup, intake, capacity, schema, and deployment history. The tracker keeps the physical pot label (`A1`, `F3`, `#2`, and so on) as a
separate value. That prevents a repot or label change from breaking a plant's
history.

Logger **5.48.2 / immutable version 146** retained portrait revision
**1010123212eade00**. The November 21 watering-focus refinements and bulk-status rollout,
November 15 queue-status fix, November 14 full-color icons, compass, interface,
and compact-badge updates and November 13
cardinal-rotation rollout are recorded below;
AppSheet **1.100144** is saved and verified through native client checks. The remaining cactus and
front-grid portraits are described below. P41's appended optional weight field
remains unchanged; the earlier dated receipts retain their verified versions.

The mobile logger and AppSheet are the observation input surfaces. The unused
`Quick log` compatibility tab is hidden. Every saved event becomes a new
append-only row on `History`.
The Dashboard, Insights, Baselines, individual plant tabs, and public website
all read from that shared history.

For everyday use, see the [watering map](https://nick2bad4u.github.io/Gardening/watering/), [watering strategy](../../docs/watering-strategy.md), [weighing strategy](../../docs/weighing-strategy.md), and [complete action guide](../../docs/logger-actions.md). Daily reports are archived. Use recorded history alongside current plant and soil checks; elapsed days and model estimates are not watering instructions. The retired Daily care sheet remains unused.

The [sensor import runbook](SENSOR-IMPORT.md) covers the separate Garden Sensor
History workbook and private original-export archive. Local preparation commands
verify source hashes, deduplicate overlapping readings, and calculate hourly
summaries. An operator verifies the explicit workbook import; sensor data does
not enter plant History.

The [Insights chart guide](INSIGHTS-CHARTS.md) covers the dry-down explorer at
**Insights A226**, its plant selector in **B228**, and the collection comparisons
for retained water, measured loss, forecast windows, and model evidence. The
**Current weight difference** comparison starts at **Insights A586**.
The [RO refill log](RO-REFILLS.md) records water-supply refill dates, amounts
for the four storage containers, and a chart of gallons refilled per visit.
The production **Plant colors** sheet maps its 39 active allocations to
consistent chart colors, with full names, swatches, and links to their charts.
The October 9 chart snapshot keeps P01–P32, P35–P38 order so colors stay attached to the same plant;
the cycle explorer changes color automatically with its selected plant.
Each **P01–P32 and P35–P38** page in that snapshot also has a **Time between waterings** column chart at
**A111**, below the three weight/dimension charts, with an automatic status at
**A109**. The bars show whole days between watering dates, with the later date
under each bar. See the [watering-interval chart guide](INSIGHTS-CHARTS.md#time-between-waterings).

## Rotation filter and elapsed care history — 5.49.0

In phone **Bulk care**, choose a cardinal Rotation target to enable **Hide
already facing target**. It starts off. Matching pots stay selected but drop
out of the picker, preview, and every action in the saved or queued round.
Turn it off to restore them. Search and watering focus still work independently.
An explicit start takes precedence, including Unknown. Automatic matches need
a confirmed, applicable facing. Manual degree mode has no target filter.

The bootstrap keeps the latest eligible Rotation in the current setup and,
when a confirmation or baseline follows a turn, the earlier turn as well.
The logger compares each recorded time with the observation time. Bulk
care can show the selected pots' previous actions. Individual measurements
show changes against their own latest values in the displayed units.
These hints leave the History and AppSheet schemas and retry payloads unchanged.

## November 29 Eve's needle and Black Widow position swap

The owner confirmed that **H3 / P26 Eve's needle** moved from R4C4 to
**R1C3**, the open south edge, and **G1 / P27 Black Widow** moved from R1C3
to **R4C4**. The [current placement map](../../docs/layouts/table-placement-research.md)
uses the view facing the window. The swap is a light-position trial, and light
at the new positions remains unmeasured.

The native Drive workbook backup preceded two ordinary, single-plant Move
saves. History records the changes in rows **2569–2570** at approximately
**9:31 p.m. EST**, using the owner's confirmation time. The new records have
distinct request IDs. Both plants retain setup 1 and their existing rotation
history. The logger receipt and the canonical History readback both
confirmed the saves.

The readback verified **2,569 unique observation IDs** across **2,108 request
groups**. All **177,123 original History input positions** matched the native
backup and the pre-save capture. Staging still held 38 Saved entries and zero
bulk entries. The two location summaries updated, and workbook analytics
returned Ready. The comparison covered captured formulas, formats, and
validations.

Logger **5.48.4** updates the two slots in both Table pickers. The public
watering and placement maps use the same maintained positions. The November
11 illustrations remain dated references. The logger badge reports the
version served at the production URL.

## November 29 usual fertilizer doses

The owner accepted **0.6 mL Foliage-Pro 9-3-6 per US gallon** at each eligible
watering, alongside the existing **0.50 g MSU 13-3-15 per US gallon** trial.
The [nutrient guide](../../docs/equipment/msu-fertilizer-schedule.md) and related
care pages record the practical recipes and retain each plant's exceptions.
This is a care plan, not evidence of a completed feeding.

Production **5.48.2 / immutable version 146** already supports shared usual
doses. Its **Save as usual dose** controls replaced `1 tsp per gallon` with
`0.6 mL per gallon` for `SuperThrive Foliage Pro`, and `0.75 g per gallon`
with `0.50 g per gallon` for `MSU 13-3-15`. Both saves completed successfully
on November 29 at **21:44:24 and 21:44:49 UTC**, respectively. MSU was saved
last to preserve the preferred product. Single and bulk controls confirmed
the updated amounts; **Use saved dose** loads the new preference into an
already-open form without rewriting its existing entry automatically.

The dedicated ScriptProperties record and browser preference cache are the
only settings changed. **Add nutrients** remains an explicit choice, and
existing drafts and pending retries retain their original payloads. AppSheet
continues to use explicitly entered staging amounts; it does not read these
logger preferences. No observation was submitted, no workbook structure or
AppSheet definition changed, and no source upload, immutable version,
deployment promotion, installer, or trigger replacement was needed.

The **21:46 UTC** post-change readback preserved all **2,536 unique observation
IDs**, **2,075 request groups**, recent History rows 2528–2539, the captured
History/staging/Baselines headers, formulas and validations, **38 staging
entries**, and tab metadata. Of **3,465 sampled cells**, only the normal shared
clock and analytics timestamp changed. These bounded, non-atomic comparisons
do not claim a complete historical-cell, chart, protection, or formatting
audit. The existing single Head `processQueuedAppSheetEntries` trigger still
used **Every 10 minutes**; its preceding run and both preference-save
executions completed successfully.

## November 27 E3/B3 position swap — 5.48.2

The owner confirmed exchanging **E3 / P15 Woolly nipple** and **B3 / P06
Indigo Wave** on November 27. Facing the window, P15 is now **R1C4**, the
front row's fourth column; P06 is **R4C2**, the back row's second column.
Permanent IDs, pot labels, setup 2, watering references, and facing history
remain unchanged. The move begins a light-position trial; it does not establish
new light readings or explain P15's yellowing.

A [native workbook backup](https://docs.google.com/spreadsheets/d/1z3LxL_g6u6U0PP9N35YozAr9fYFm5nf8sRZ_rKLPI5g/edit)
preceded two ordinary single-plant Move saves through production **5.48.1 /
immutable 145**. Both entries use November 27 with **00:00 as a date-only
placeholder**; their notes explicitly state that the actual move time was not
reported. No other event was submitted.

Readback at **02:23:38 UTC November 28** found exactly those two new Move rows
at **History 2534–2535**, with distinct request/observation IDs and the expected
previous/new locations in AW:AX. History increased from **2,532 to 2,534
observations**, all IDs unique, across **2,073 request groups**. All previously
captured user-entered History values/formulas, staging, Baselines, Plant tracker,
and RO-refill values/formulas matched their pre-save capture. This comparison
did not claim a full chart, formatting, or protection audit.

Production **5.48.2** exchanges the two positions in both logger
Table pickers. The server change is its version literal only; the manifest,
artwork, workbook schema, analytics logic, AppSheet definition, and trigger
contract are unchanged. The website's current watering maps derive the new
positions from the maintained placement grid. November 11 raster illustrations
remain explicitly dated pre-swap references.

The existing deployment was promoted to **immutable version 146** on
**November 28**, with successful fresh verification at **07:23:10 UTC**
(**02:23 EST**). Production Head and all three immutable files exactly match
[be6165e](https://github.com/Nick2bad4u/Gardening/commit/be6165e5f3b3094b96faec65adc727a67f37339f)
after newline normalization. The same phone URL, owner-only access, and owner
execution identity remain. The immediate post-update API reads briefly returned
version 145; the single promotion request was not repeated. A later read and
the authenticated live logger independently confirmed version 146 / 5.48.2.

Before promotion, a fresh native rehearsal exercised this candidate against
**50,000 observations**, **45,827 request groups**, and **39 pots**. Analytics
completed in **12.199 seconds**, publishing **3,393,733 bytes**; bootstrap took
**92.506 seconds** and returned **153,464 bytes**, with all 50,000 slots used.
The complete captured History inputs, helper formulas, staging, RO entries,
runner data, and runner properties matched before and after. All **36 native
receipts** passed; temporary properties were removed, zero rehearsal triggers
remained, and the original four-file runner was restored with exact source
readback at **03:14:00 UTC**. This proves the observed fixture behavior, not
worst-case performance for every possible populated workbook.

The source commit passed all eight hosted checks and three Codecov statuses,
including **2,333 logger tests**, **404 Chromium cases**, and **60 Storybook
tests**. The website deployment and public watering/placement maps were verified
at **03:04:56 UTC**. Local source, build, type, lint, formatting, and targeted
browser checks also passed. Exact-commit and hosted secret scans passed; the
broader local directory scan separately reported pre-existing ignored private
diagnostic findings outside the tracked and published artifacts.

Authenticated checks at **07:22 UTC** confirmed **Connected · Logger 5.48.2**
and the new positions in both single and bulk Table pickers at **390/1280 px
in both themes**. No horizontal overflow or browser-console warnings/errors
were found; keyboard navigation remained available. The original single-plant
mode, dark theme, and browser viewport were restored, and no observations were
submitted during verification.

The postdeployment workbook comparison at **07:24:54 UTC** preserved **2,534
unique observations**, **2,073 request groups**, **38 Saved staging entries**,
zero bulk rows, **1,318 Baselines formulas**, and **79 current-location formulas**.
Fourteen of fifteen captured packets matched exactly; the analytics packet
changed only its shared clock and calculated timestamp. Headers, complete
50,000-slot identity columns, recent full History rows, staging through row
1,000, captured tracker/RO values, formula/validation anchors, and tab metadata
were preserved. These bounded, non-atomic reads did not reread every historical
value or full chart/protection/formatting property.

The unchanged single **Head** `processQueuedAppSheetEntries` trigger retained
its **ten-minute** interval. Its first postpromotion run started at
**07:29:13 UTC** and completed in **35.6 seconds**. The **5.48.2** log reported
zero queued, processed, saved, retried, deferred, or correction-needed entries
across single and bulk intake; analytics reached **Ready** without skipping and
published **36,640 bytes**. The live page's `doGet` and `getWebAppBootstrap`
executions also completed successfully. No installer or trigger replacement ran.

On **November 28**, the owner approved this deployment and removed the standing
requirement to prove account-wide daily Apps Script trigger-runtime quota
headroom before releases. The native duration/payload checks, 40,000,000-byte
guard, backups, integrity comparisons, and trigger/live-deployment checks remain.
Earlier dated quota assessments below remain historical release evidence.

## Watering focus and refresh refinement — 5.48.1

Production **5.48.1** fades recently watered picker entries even when selected.
Mouse hover and keyboard focus temporarily restore contrast; touch selection
does not leave a faded entry bright. Selection state, checkboxes, and outlines
remain intact. Phone view controls occupy one row, with the two display filters
side by side beneath them. The Focus control uses smaller text and spacing while
preserving 44-pixel touch targets.

Once this open page receives a successful live bootstrap, watering ages,
nutrient streaks, and focus fading remain visible during an in-app refresh.
The refresh indicator stays active, and **Select highlighted** remains disabled
until a confirmed response. Rotation defaults and action context keep their
existing confirmation requirements. Failure, timeout, or offline cancellation
clears retained displays. This eligibility exists only in page memory: a browser
reload or a new page must wait for live confirmation, even with a cached roster.

The server change is its version literal only. This release changes no workbook
schema, calculation, manifest, artwork, AppSheet definition, or trigger contract.

The existing deployment was promoted to **immutable version 145** on
**November 21 at 20:44:14 UTC** (**15:44 EST**), preserving its URL, owner-only
access, and owner execution identity. Production Head and immutable-source
readbacks matched
[08d699e](https://github.com/Nick2bad4u/Gardening/commit/08d699ef22f393cc08b27842a8a770b643c7111f)
at **20:47:09 UTC**. The three uploaded files were `plant-tracker.gs`,
`Index.html`, and `appsscript.json`.

Validation passed **2,333 logger tests**, **416 local logger browser cases**,
**404 hosted Chromium cases**, and **60 Storybook tests**. All eight checks and
all three Codecov statuses passed for that source commit. Server coverage was
**99.56% statements**, **98.16% branches**, **100% functions**, and **99.8%
lines**. Type, lint, formatting, source checks, and secret scans passed.

The owner explicitly approved this exact candidate with **account-wide daily
Apps Script trigger-runtime headroom still unverified**. The earlier same-day
50,000-observation native rehearsal described below was reused after checking
server equivalence apart from the version literal; it was not rerun or
retimestamped. This client refinement adds no scheduled server work. The earlier
5.48.0 Codecov exception was not needed for this release.

Live verification completed at **20:53 UTC** with **Connected · Logger 5.48.1**.
Selected recent entries faded in both single and bulk pickers, keyboard focus
restored contrast, and the phone controls occupied two rows with **44-pixel**
touch targets. Watering ages and nutrient streaks stayed visible during refresh,
while **Select highlighted** remained disabled until confirmation. Inspection
found no horizontal overflow at **390/1280 px in both themes** and no warnings
or errors in the tab log API. Display preferences and the viewport override were
restored. No observations were submitted.

The postdeployment workbook comparison completed at **20:58 UTC**, with zero
changes in the captured data: **2,461 unique observations**, **2,000 request
groups**, **38 Saved staging entries**, zero bulk rows, **757 formula anchors**,
and **46 validation anchors**. Analytics was **Ready**, calculated at
**20:49:22 UTC**. The comparison covered identity/provenance across all 50,000
supported History slots, the last 31 complete History rows, staging, headers,
formula/validation anchors, and captured tab metadata. It did not reread every
older History cell or full chart/protection metadata; the reads were not atomic.

The unchanged single **Head** `processQueuedAppSheetEntries` trigger was
verified at a **ten-minute** interval before promotion. Its first postpromotion
run at **20:49:13 UTC** completed in **14.171 seconds**. The **5.48.1** logs
reported zero queued, processed, saved, retried, deferred, or correction-needed
entries across single and bulk intake. Analytics reached **Ready** without
skipping, publishing **39,346 bytes**. This successful run does not establish
account-wide daily quota headroom.

## Bulk status and watering focus — 5.48.0

Production **5.48.0 / immutable version 144** adds the existing saved-weight-today and generic
queued-observation badges in Labels, Table, and List. A compact **Focus** toggle
and editable day threshold fade recently watered plants without moving them.
The preference is shared by single and bulk views and starts off at seven days.
Selected plants and unknown ages stay clear; hovering or keyboard focus restores
contrast. **Select highlighted** retains manual selections and adds eligible
search matches. The threshold is a display preference, not a watering interval.

Cached, refreshing, failed, and offline history pause focus and its bulk selection
shortcut until a fresh confirmed read. Day-badge visibility, drafts, queued
payloads, retry IDs, and observation writes retain their existing behavior.
The server change is only the version literal; schemas, manifest, artwork, and
AppSheet configuration are unchanged.

The existing deployment was promoted on **November 21 at 15:59:45 UTC**
(**10:59 EST**), preserving its URL, owner-only access, and owner execution
identity. Head and immutable-source readbacks matched
[a06a522](https://github.com/Nick2bad4u/Gardening/commit/a06a522794385ade4b41eae80ecf3c3301582694),
including the final read at **16:05:30 UTC**.

Hosted validation passed **2,333 logger tests**, **401 Chromium cases**, and
**60 Storybook tests**. Server coverage was **99.56% statements**, **98.16%
branches**, **100% functions**, and **99.8% lines**. Type, lint, formatting,
source checks, and secret scans passed. Local fixture browser checks covered unchanged
picker positions, badges in all bulk views, selection retention, synchronized
thresholds after typing/blur and Enter, and both themes at desktop and 390 px.

The owner explicitly approved two limitations for this exact candidate:
the [Codecov patch status](https://app.codecov.io/gh/Nick2bad4u/Gardening/commit/a06a522794385ade4b41eae80ecf3c3301582694)
still reported **95.00% against 98.79%** using an older comparator, and
account-wide daily Apps Script trigger-runtime headroom remained unverified.
All nine exact-head check runs succeeded. The actual-parent comparison showed
identical **98.57%** coverage and zero instrumented patch lines; fresh direct
head/parent reports retained matching coverage for all **4,922 lines**. No
coverage target was weakened. Neither all-green CI nor verified quota headroom
is claimed.

The project window from **November 20 at 08:39:00.794 UTC** through
**November 21 at 08:39:00.794 UTC** contained **144 completed Time-Driven
executions**, zero failures/timeouts, and **5,703.691 seconds** (**95.0615 minutes**)
of displayed runtime, with ten-minute spacing. The capture included an older
boundary row and excluded the later 08:39:13 execution. This filtered project
window is not an account quota counter.

A disposable native rehearsal verified **50,000 unique observations** across
**39 pots**, **45,827 request groups**, and **4,173 paired Water/Weigh groups**.
Analytics reached **Ready** in **14.008 seconds** with a **3,393,733-byte**
publication payload; bootstrap took **58.257 seconds** with a **153,464-byte**
response. All ten fixture and four runner chunks matched before/after. The
fixture retained its existing helper-formula footprint, including blank tail
helpers, so this does not establish worst-case fully populated-formula
performance or daily quota headroom. Temporary properties were cleaned up,
and the original runner source was restored exactly at **09:37:03 UTC**.

Fresh production UI inspection from **16:02–16:04 UTC** reported
**Connected · Logger 5.48.0**. All **39 bulk plant positions** stayed fixed;
seven-day focus dimmed **24 plants**. Table, Labels, and List were inspected,
with no horizontal overflow at **390/1280 px in both themes**. Existing stored
draft, queue, theme, picker preferences, and plant selection remained byte-equal;
the only added preference was focus off at seven days. The current-time form
clock advanced normally from 11:00 to 11:04. No observation controls were used,
and theme/viewport inspection settings were restored. The tab log API returned
no warnings/errors; earliest-navigation and separate child-target diagnostics
were not independently established.

The postdeployment workbook comparison at **16:05 UTC** found no changes in
the captured data: **2,461 observations**, **2,000 request groups**, **38 Saved
staging entries**, zero bulk rows, **757 formula anchors**, and **46 validation
anchors**. Headers, canonical/projection identities, staging values, and captured
tab metadata matched; analytics was **Ready**, calculated at **15:59:18 UTC**.
This comparison covered identity/provenance columns across all 50,000 supported
History slots, the last 31 complete History rows, staging, and existing anchors.
It did not reread every older History cell or full chart/protection metadata.

Native trigger inspection at **16:06 UTC** confirmed the unchanged single
**Head** `processQueuedAppSheetEntries` trigger at a **ten-minute** interval.
The postpromotion scheduled run at **16:09:13 UTC** completed successfully;
the native execution record reported **107.199 seconds**. Its **5.48.0** logs
reported zero queued, processed, saved, retried, or deferred entries and no
entries requiring correction across single and bulk intake. Analytics reached **Ready** without skipping,
with a **39,346-byte** publication payload. This successful run does not establish
account-wide daily trigger-runtime headroom.

## All-observation queue indicators — 5.47.3

Production **5.47.3 / immutable version 143** fixes generic queue indicators that
previously counted only weights. Water-only and other care entries now contribute
to picker counts, plant badges, and accessible labels. Three entries for two pots
show **3 queued observations** and **3 observations for 2 plants**. Weighing
progress and the **Not weighed today** filter still count weights separately.
Stored payloads, retry IDs, saving, and recovery behavior are unchanged; the server
diff is only the version literal. Schemas, AppSheet, artwork, access, and the
ten-minute trigger remain unchanged.

The existing deployment was promoted on **November 16 at 00:27 UTC**
(**November 15 at 19:27 EST**), preserving its URL and owner execution identity.
Head and immutable-source readbacks matched
[4eb4f46](https://github.com/Nick2bad4u/Gardening/commit/4eb4f4670aca9baf991ab562f00499f2ec26870d),
including the final read at **00:33 UTC**. Local validation passed **2,329 logger
tests** and **192 browser cases**, including Water-only queues, repeated entries
for one pot, mixed weights, reload, removal, partial confirmation, and retry
recovery. Lint, type, formatting, coverage thresholds, and secret checks passed.

The owner explicitly approved two release exceptions: the exact
[Codecov upload failure](https://github.com/Nick2bad4u/Gardening/actions/runs/43765954827/job/132970963659)
reporting a deactivated repository, and unverified account-wide daily Apps Script
trigger-runtime headroom. Seven other required hosted checks passed. The captured
24-hour project window contained **144 completed runs**, zero failures/timeouts,
and **6,148.687 seconds** of execution duration; it is not an account quota counter.

A disposable native rehearsal verified **50,000 unique observations** across
**39 pots**. Analytics reached **Ready** in **14.612 seconds** with a
**3,393,730-byte** publication payload; bootstrap took **72.583 seconds** with a
**153,464-byte** response. The fixture retained the existing helper-formula
footprint, including blank tail helpers, so it does not establish a worst-case
fully populated formula workbook. Before/after fixture integrity passed, and the
temporary runner's original source and properties were restored exactly.

Fresh production HTML reported **Connected · Logger 5.47.3** and the new queue
wording at **390/1280 px in both themes** from **00:29–00:32 UTC**. Counts and
accessible labels agreed, with no horizontal overflow. The original tab's visible
draft, selection, and empty queue were preserved; it was not reloaded, and no
resume/discard or observation controls were used. Theme and viewport inspection
settings were restored. Exact browser-storage byte equality was not measured.
The tab log API returned no warnings/errors during inspection; earliest navigation
and separate child-target diagnostic coverage were not independently established.
Nonempty queue behavior was tested with local fixtures, not production entries.

Postdeployment captures at **00:31:10–00:31:41 UTC** preserved **2,407 unique
observations**, **1,951 request groups**, **38 Saved App entries**, no App bulk
rows, exact **69/69/61/79-column** headers, **757 formula anchors**, **46 validation
anchors**, and **4,597 recent/staging entered cells**. Projected IDs matched
History; formula and Integrity errors were zero. The comparison covered
full-capacity identity/request/provenance/state columns and the last 31 complete
History rows plus staging, not every older nonidentity value. Only the shared
clock and successful analytics timestamp changed against the immediate preflight.

The first postdeployment scheduled execution, **00:29:13 UTC**, completed in
**12.656 seconds** (**10.951 seconds** inside the handler), logging **5.47.3** with
zero queued/processed/saved entries or bulk rounds. Analytics refreshed to
**Ready**, with **43,156 bytes** and no skipped refresh; the workbook confirmed
the **00:29:19.651 UTC** calculation. Native inspection reconfirmed exactly one
Head queue trigger, **Every 10 minutes**, with no settings change.

## Full-color logger icons — 5.47.2

Production **5.47.2 / immutable version 142** extends full-color SVG artwork
across logger controls, navigation, drafts, queued entries, summaries, and
feedback. Rotation uses colored window, wall, room, and Mylar illustrations;
recalculation controls use a full-color calculator icon. The five new canonical symbols
are exported in the **109-icon** shared interface collection and embedded in
the self-contained logger. All **162 existing canonical symbols**, including
plant portraits, remain unchanged. Accessible text, submitted values, drafts,
and retry contracts are preserved. Server behavior, workbook schemas,
AppSheet **1.100144**, manifest, plant portrait revision, and the ten-minute
queue schedule remain unchanged.

The existing deployment was promoted on November 14 at
**18:35:20 EST / 23:35:20 UTC**, preserving its URL, owner-only access, and
execution identity. Fresh Head and immutable-source reads matched
[0e8f03e](https://github.com/Nick2bad4u/Gardening/commit/0e8f03e4654ce349b0c12b138a9fd7aa5625fcff);
final source verification passed at **23:35:41 UTC**. All five new public SVG
exports returned HTTP 200 and matched their maintained source bytes.

Authenticated production reported **Connected · Logger 5.47.2** at
**390/1280 px in both themes**, verified from **23:41:47–23:43:19 UTC**. Each case
passed **22 compass-state checks**, **37 targeted icon checks**, and both
single/bulk icon censuses. Screenshots confirmed legible icons and spacing;
no application or console errors or horizontal overflow were observed.
Each case recorded one Google host iframe sandbox warning, retained with its
source metadata and native-frame classification; there were no unexpected
warnings. Pending state and existing browser storage were preserved, and no
production observations were submitted. Verification recorded no blocked
write attempts.

Postdeployment captures from **23:35:56–23:36:30 UTC**, verified at
**23:36:54 UTC**, preserved **2,364 unique observation IDs**, **1,908 request
groups**, **38 Saved** App entries, and no App bulk rows. Exact **69/69/61/79-column**
headers, **757 formulas**, **46 validation rules**, and **4,597 entered cells**
were unchanged. Captured snapshot differences were limited to three
clock/timestamp values. The comparison covered full-capacity identity,
request, and state columns plus the last 31 History rows and populated
staging; older nonidentity values outside that recent range were not compared.
Projected IDs matched History, and formula and Integrity errors were zero.
Analytics remained **Ready** with the **23:29:52 UTC** calculation, which
predated promotion.

The **23:39:13 UTC** scheduled execution reported logger **5.47.2** and completed
in **16.031 seconds** (**14.314 seconds** inside the handler), with zero queued,
processed, or saved entries or bulk rounds. It published fresh **Ready** analytics
(**46,859 bytes**, refresh not skipped). The native trigger table at
**23:40:21 UTC** reconfirmed the singleton Head trigger and its latest run;
the unchanged ten-minute interval had been directly verified at **23:30:16 UTC**.

The exact candidate passed **2,329 logger tests**, **nine checker tests**,
**18 artwork tests**, and coverage gates (**99.56% statements**, **98.16% branches**,
**100% functions**, **99.80% lines**). The
[Pages workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43652128939)
passed **382 Chromium cases**, **60 Storybook tests**, and checks for **224 pages**.
The local **186-case** logger run preceded the final spacing and queue-assertion
edits; four focused cases and four source-verified local UI suites passed on
the final source. The full **1,472-file** shipping scan found no secrets.

The [Sonar workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43652128897)
first encountered a five-second timeout in the unchanged capacity reservation
test. One bounded failed-job retry passed all **2,329 tests**, analysis, and
the quality gate, without changing tests or timeouts. Socket and hosted secret
checks passed. The remaining
[logger workflow failure](https://github.com/Nick2bad4u/Gardening/actions/runs/43652128924)
was the exact candidate's Codecov repository-deactivated upload rejection,
after tests, coverage, and the coverage-artifact upload passed.

Daily trigger-runtime headroom remains unproved. The retained native 24-hour
window ending **21:54:09 UTC** contains **144 runs totaling 5,762.164 seconds**:
143 completed, zero timeouts, and the known **37.51-second** earlier schema-transition
failure. Its original capture and verification times were preserved; this was
not a fresh window or account quota measurement. The focused UI rollout
proceeded under the current change request and standing owner authorization
with the disclosed Codecov and quota limitations. No Sonar timeout exception,
all-green CI, or verified quota headroom is claimed.

## SVG rotation compasses — 5.47.1

Production **5.47.1 / immutable version 141** replaces the malformed compass
indicator with an SVG dial and a clear directional arrow for starting and new
facing. Window, wall, room, and Mylar choices have matching SVG icons; unknown
or cleared facing shows a question mark without an inferred direction. Single
and bulk Rotation retain their cardinal fields, turn calculations, keyboard
controls, drafts, and retry payloads. The patch changes client presentation and
the version marker; server behavior, workbook schemas, AppSheet **1.100144**,
generated plant artwork, and the ten-minute queue schedule remain unchanged.

The existing deployment was promoted on November 14 at
**17:13:35 EST / 22:13:35 UTC**, preserving its URL, owner-only access, and
execution identity. Fresh Head and immutable-source reads matched
[5686ec1](https://github.com/Nick2bad4u/Gardening/commit/5686ec103e902eaba71699279a32d2556860439d).
The update response reported version **141** before an immediate read still
returned **140**; a fresh read verified **141**, without repeating the update.
Final source verification passed at **22:16:08 UTC**.

Authenticated production reported **Connected · Logger 5.47.1** at
**390/1280 px in both themes**. Each case passed **22 checks** covering all four
directions, unknown and cleared facing, single/bulk controls, and keyboard
navigation. Screenshots confirmed the SVG arrows and icons; no application or
console errors were observed. Existing browser storage and pending state were
preserved, and verification submitted no production observations.

Postdeployment captures from **22:14:14–22:14:44 UTC**, verified at
**22:15:07 UTC**, preserved **2,364 unique observation IDs**, **1,908 request
groups**, **38 Saved** App entries, and no App bulk rows. Exact **69/69/61/79-column**
headers, **757 formulas**, **46 validation rules**, and **4,597 entered cells**
were unchanged. The comparison covered full-capacity identity, request, and
state columns plus the last 31 History rows and populated staging; older
nonidentity values outside that recent range were not compared. Projected IDs
matched History, formula and Integrity errors were zero, and analytics were
**Ready**.

The **22:19:13 UTC** scheduled execution reported logger **5.47.1** and completed
in **12.751 seconds** (**10.805 seconds** inside the handler), with zero queued,
processed, or saved entries or bulk rounds. It published fresh **Ready** analytics
(**46,859 bytes**, refresh not skipped). The native trigger table at
**22:20:34 UTC** reconfirmed the singleton Head trigger and its latest run;
the unchanged ten-minute interval had been directly verified at **22:11:31 UTC**.

The exact candidate passed **2,329 logger tests**, **nine checker tests**, and
coverage gates (**99.56% statements**, **98.16% branches**, **100% functions**,
**99.80% lines**). Local validation passed **182 logger browser cases** and
four final SVG-artwork cases. The
[Pages workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43644948175)
passed **378 browser cases** and **60 Storybook tests**, then deployed the site
at **22:10:01 UTC**. Sonar, Socket, and hosted secret checks passed; the full
**1,467-file** shipping scan found no secrets. The sole
[logger workflow failure](https://github.com/Nick2bad4u/Gardening/actions/runs/43644948166)
was the current Codecov upload's repository-deactivated rejection, after tests,
coverage, and the coverage-artifact upload passed.

Daily trigger-runtime headroom remains unproved. A new native 24-hour window
ending at **21:54:09 UTC** contained **144 runs totaling 5,762.164 seconds**:
143 completed, zero timeouts, and the known **37.51-second** earlier schema-transition
failure. That failure was matched by exact start and duration to its preserved
native diagnostic; its log was not expanded again during this capture. These
are project execution durations, not account quota measurements. This focused
UI correction proceeded under the current change request and standing owner
authorization with the same disclosed Codecov and quota limitations; neither
all-green CI nor verified quota headroom is claimed.

## Compact logger interface — 5.47.0

Production **5.47.0 / immutable version 140** adds compact weighing check/queue clock
badges, a separate selection outline, larger picker portraits, a shorter phone
header with **Garden links**, and a **More plant details** disclosure. The picker
summary explicitly describes weighing; queued weights remain unconfirmed and
can belong to an earlier care day.

Single and bulk Rotation use compass controls for N/window, E/wall, S/room,
and W/Mylar with visible facing and turn previews. They retain the existing
cardinal fields, unknown-start baseline, zero-turn confirmation, manual-degree
path, draft and retry contracts. This release changes client presentation and
the version marker; server behavior, workbook schemas, AppSheet **1.100144**,
artwork, and the ten-minute queue schedule remain unchanged.

The existing deployment was promoted on November 14 at
**16:06:08 EST / 21:06:08 UTC**, preserving its URL, owner-only access, and
execution identity. Fresh Head and immutable-source reads matched
[c17e986](https://github.com/Nick2bad4u/Gardening/commit/c17e986ca155658f895b4bea443f32f00a350113).
The update response reported version **140** before an immediate read still
returned **139**; a fresh read verified **140**, and the update was not repeated.

Authenticated production reported **Connected · Logger 5.47.0** at
**390/1280 px in both themes**. Fresh viewport screenshots and functional
checks verified the header disclosures, compact summary, loaded portraits,
selection outline, and single/bulk compasses, including keyboard navigation.
No application errors, console errors, or horizontal overflow were observed.
Existing browser storage was untouched, and verification submitted no
production observations.

Fresh postdeployment captures from **21:09:36–21:10:40 UTC**, verified at
**21:10:58 UTC**, preserved **2,364 unique observation IDs**, **1,908 request
groups**, **38 Saved** App entries, and no App bulk rows. Exact **69/69/61/79-column**
headers, **757 formulas**, **46 validation rules**, and **4,597 entered cells**
were unchanged. The comparison covered full-capacity identity, request, and
state columns plus the last 31 History rows and populated staging; older
nonidentity values outside that recent range were not compared. Projected IDs
matched History, formula and Integrity errors were zero, and analytics were
**Ready**.

The **21:09:13 UTC** scheduled execution reported logger **5.47.0** and completed
in **19.871 seconds** (**14.653 seconds** inside the handler), with zero queued,
processed, or saved entries. It published fresh **Ready** analytics
(**46,860 bytes**, refresh not skipped). At **21:11:44 UTC**, the native trigger
editor reconfirmed exactly one unchanged Head queue trigger every ten minutes.

The exact candidate passed **2,329 logger tests**, **nine checker tests**, and
coverage gates (**99.56% statements**, **98.16% branches**, **100% functions**,
**99.80% lines**). The
[Pages workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43639104374)
passed **374 browser cases** and **60 Storybook tests** and deployed the site.
Local validation also passed all **178 logger browser cases**. Sonar, Socket,
and hosted secret checks passed. The sole
[logger workflow failure](https://github.com/Nick2bad4u/Gardening/actions/runs/43639104341)
was the external Codecov upload's repository-deactivated rejection, after all
validation and coverage-artifact steps passed.

Daily trigger-runtime headroom remains unproved. The native 24-hour window
ending at **20:12:11 UTC** contained **144 runs totaling 5,915.011 seconds**:
143 completed, zero timeouts, and the known **37.51-second** earlier schema-transition
failure described under 5.46.0. These are project execution durations, not an
account quota meter. This UI-only release proceeded under the current publish
request and continuing owner authorization with the same disclosed Codecov and
quota limitations; neither all-green CI nor verified quota headroom is claimed.

## Compact watering feedback — 5.46.1

Production **5.46.1 / immutable version 139** shows a water-drop or
fertilizer-bottle icon alone for a one-watering streak; counts of two or more sit
beside the icon and retain contrast on selected tiles. A small ring replaces
`Wait…` in Label and Table picker tiles while watering ages refresh; List views
retain explanatory text. Accessible streak/refresh labels and hover text remain
available. Reduced-motion preferences stop the animation; success, failure,
offline, and timeout states clear it. The patch changes presentation and the version marker, preserving
watering calculations, observation payloads, workbook schemas, AppSheet
**1.100144**, and the ten-minute queue contract.

The existing deployment was promoted at **01:33:30 EST / 06:33:30 UTC** on
November 14, retaining its URL, owner-only access, execution identity, manifest,
and artwork. Fresh Head and immutable-source reads matched
[11f7291](https://github.com/Nick2bad4u/Gardening/commit/11f7291cadd1800f3e6218bac68fb69517581665).
The live logger reported **Connected · Logger 5.46.1** at **1518 px in dark
theme** and **390 px in both themes**; local browser tests covered **1280/390 px
in both themes**. Single-icon streaks, actual counts **2/3/4**, and refresh
rings appearing then clearing on success passed inspection, with no horizontal
overflow or console warnings/errors. The existing unsent draft was preserved;
no production observations were submitted.

Postdeployment reconciliation preserved **2,364 unique observation IDs**,
**1,908 request groups**, **38 Saved** App entries, and no App bulk rows. Exact
headers, **757 captured formulas**, **46 captured validation rules**, and
**4,597 cells covering the last 31 History rows and populated staging** were
unchanged. Full-capacity identity/status/request columns and projected IDs were
checked; older nonidentity values outside that recent range were not compared.
Formula and Integrity errors were zero, and analytics were **Ready**. The
existing singleton Head queue trigger remained configured every ten minutes.
Its **06:39:13 UTC** scheduled run reported logger **5.46.1** and completed in
**18.565 seconds** (**14.079 seconds** inside the instrumented handler), with
zero queued/processed/saved entries and a fresh **Ready** analytics publication
(**46,859 bytes**, refresh not skipped). The singleton was rechecked at
**06:40:34 UTC**.

The exact source passed **2,326 logger tests**, **nine checker tests**, and
coverage gates (**99.56% statements**, **98.16% branches**, **100% functions**,
**99.80% lines**). The
[Pages workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43564732691)
deployed that commit. Other hosted checks passed except the
[logger workflow's Codecov upload](https://github.com/Nick2bad4u/Gardening/actions/runs/43564732649),
which failed because the repository was deactivated. Daily trigger-runtime
headroom remains unproved. This bounded UI follow-up proceeded under the
continuing owner authorization with those disclosed limitations; it does not
claim all checks green or extend the earlier release receipt to future work.

## Cardinal rotation and recorded-action context — 5.46.0

Production **5.46.0 / immutable version 138** adds persistent cardinal facing for
Rotation and dated read-only action context in the phone logger. The existing
deployment was promoted on November 13 at **23:31:09 EST** (**November 14,
04:31:09 UTC**), retaining its URL, owner-only access, execution identity,
manifest, and artwork. Head and immutable source matched
[3793273](https://github.com/Nick2bad4u/Gardening/commit/379327313da2ba56a82d64d4d14e90558d143262)
and contained exactly the three maintained deployment files. The workbook
migration passed before promotion, and AppSheet **1.100144** was saved at
**04:48:51 UTC** and matched the complete prepared definition on remote readback
at **04:49:30 UTC**. Final native-client checks passed with isolated fixtures and
blocked observation writes; existing browser observation storage was preserved.

Facing always refers to the **pot label / front**: **N = window, E = wall,
S = room, W = Mylar**. Known endpoints determine the clockwise-equivalent value
in existing `History!AN`: N → W stores 270 while the interface displays
90° counterclockwise. An unknown start with a known destination establishes an
absolute baseline with blank degrees; an unchanged facing records zero. The
legacy degree-only path retains its greater-than-zero through 360° validation,
90° default, historical values, and retry compatibility. No historical row is
backfilled with a guessed facing.

| Surface      | Appended physical columns                              | Production width |
| ------------ | ------------------------------------------------------ | ---------------- |
| History      | BP `Rotation from facing`; BQ `Rotation to facing`     | A:BQ / 69        |
| History view | Read-only projection through BQ                        | A:BQ / 69        |
| App entries  | BH `Rotation from facing`; BI `Rotation to facing`     | A:BI / 61        |
| App bulk     | BZ `Rotation to facing`; CA `Rotation facing snapshot` | A:CA / 79        |

The [guarded migration builder](./rotation-facing-migration.mjs) appends these
fields and extends the History view formula, History filter range, and related
Integrity checks. It preserves existing observation and staging columns, refuses
occupied destinations or source drift, and omits filter sort specifications so
the ledger is not reordered. Retain native backup, disposable-copy rehearsal,
fresh preconditions, and postwrite preservation checks. Do not rerun a broad
installer to perform this scoped migration.

The facing read model uses the current setup's latest eligible Rotation,
excluding future, Removed, and superseded records and preserving correction tie
order. A later degree-only Rotation clears the absolute-facing inference. The
phone's starting-facing suggestion additionally requires confirmed online data,
a matching setup, no intervening queued rotation, and a source observation no
later than the entry time. Backdated entries with only a later cached facing
remain unknown until the operator supplies an observed starting direction.

Phone bulk payloads freeze per-pot endpoints before saving or queueing. AppSheet
bulk intake captures each selected pot's eligible starting facing at the round's
observation time under the script lock, then persists a bridge-owned snapshot
before writing History. Retries reuse that snapshot and reject changed round
identity, selection, time, target, or inconsistent details. The snapshot is not a
user-editable field or an AppSheet formula.

The AppSheet rollout adds directional choices and rotation context to
**Log**, a target facing and per-pot explanation to **Bulk Log**, and the new
columns to read-only history. New forms require a cardinal destination and hide
the legacy degree control; existing degree-only Rotation rows retain that control
when no cardinal target is present, along with their validation/defaults. The
bridge ignores stale
legacy degree defaults when the cardinal fields are populated. AppSheet's
context withholds a default when multiple eligible rotations share the
latest timestamp; it does not invent a tie order from the app's synchronized
snapshot. Native formula compilation, isolated client form behavior, saved
definition comparison, and unchanged table permissions were checked. Queued bridge
saves and retries were rehearsed on the disposable workbook; no production
observations were created to test offline replay.
See the [AppSheet rotation notes](../../docs/appsheet-companion.md#cardinal-rotation--5460).

Other phone action hints reuse the existing bootstrap History snapshot. Height
and width keep independent dates and provenance in the current setup; Repot also
uses that setup. Other supported actions retain their dated historical context,
including an older setup when applicable. Environment metrics keep their own
timestamps and units. Hints never fill new measurements or manufacture paired
Leaf VPD data. These are latest-record references at the source read, not a full
as-of reconstruction for a backdated form. Saved, offline, unconfirmed, and
refreshing states remain explicit.

Public history and tracker displays retain legacy degree output and render the
new directions; CSV export appends BP/BQ after the unchanged first 67 headers.
The existing logger URL is preserved. This release does not change artwork or
the singleton ten-minute queue-trigger contract.

The authenticated production logger showed **Connected · Logger 5.46.0** in
Single and Bulk modes at **390/1280 px**, in light and dark themes. Direction
choices, unknown-origin baselines, same-facing confirmations, quarter-turn and
per-pot bulk previews, and dated Measure/Check context passed inspection. No
horizontal overflow, browser errors, or console errors were observed. The
isolated checks submitted no observations and left existing browser storage
untouched.

The retained owner-only
[final native backup](https://docs.google.com/spreadsheets/d/1vOrN308S-eiFssizpCJ8rKbCslzaVxUzGqAjKsyG8cA/edit)
was created on November 14 at **04:08:37 UTC** and verified against fresh
production captures and the earlier backup. The **29-request** migration ran
once at **04:22:41 UTC**. Postwrite verification at **04:25:40 UTC** checked all
**50,000** degree-validation rules and **204,004** appended cells, including
their validation and affected format fields. Existing History, staging, and RO
entered values and row order were unchanged: **2,364 unique observation IDs**,
**1,908 request groups** including **415 multi-event groups**, **38 Saved**
App entries, and no App bulk rows. Full metadata preserved all **70 tabs**,
**194 charts**, **131 protections**, and relative tab order; only the planned
widths/filter and native History/History-view banding extensions changed. Formula,
required-anchor, and projected-ID errors were zero, with analytics **Ready**.

During the schema-to-source transition, the existing **5.45.0** trigger started
at **04:29:13 UTC** and failed closed after **37.51 seconds** with
`Unexpected App bulk columns`. It started before the **04:29:40 UTC** source
upload and therefore still used the old schema contract. The subsequent 5.46.0
scheduled execution at **04:39:13 UTC** completed in **11.544 seconds**
(**9.654 seconds** inside the instrumented handler), processed no queued single
or bulk entries, and published
analytics **Ready** without skipping refresh (**46,859 bytes**). Final read-only
reconciliation at **04:44:27 UTC** rechecked all source/staging/RO cells, IDs,
schemas, **50,000** degree rules, and **204,004** appended cells: all remained
unchanged, with zero formula/anchor/projected-ID errors and fresh Ready analytics.
That final pass reused the already verified full structural metadata; its cell
and health captures were new after the successful 5.46.0 execution.
The production trigger configuration was read back at **04:44:21 UTC**: exactly
one `processQueuedAppSheetEntries` trigger, using Head, every ten minutes; no
trigger change or reinstall was needed.

The final candidate passed native Apps Script rehearsal on a disposable copy:
all 16 cardinal pairs, unknown/legacy/zero turns, corrections and retries,
per-pot mobile and AppSheet bulk snapshots, deferred overlapping rounds, action
context, and **96/97/101-record** History spills. Original copied production
prefixes and all retained earlier rehearsal rows remained intact. The earlier
V1 six-minute timeout and its recovery receipts were retained as historical
evidence; the completed V2 run alone validates this released source.

The V2 benchmark used a representative copied ledger, **not 50,000 observations**.
Analytics refresh took **7.054 seconds** with a **46,857-byte** payload. Bootstrap
took **77.179 seconds** with **196,048 bytes** in that benchmark, versus
**12.748 seconds** in the earlier bridge check. These observations do not establish
a latency guarantee or full-capacity performance. The 144-refresh extrapolation
is **16.93 minutes per day**, excluding queue saves and unrelated scripts.

The exact source commit passed **2,324 logger tests in 54 files**, coverage gates
(**99.56% statements**, **98.16% branches**, **100% functions**, **99.80% lines**),
and **362 Chromium website/Storybook cases**. Sonar, Socket, and secret checks
passed, and the
[website workflow and Pages deployment](https://github.com/Nick2bad4u/Gardening/actions/runs/43552067618)
succeeded. The
[logger workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43552067658)
passed its tests and coverage gates but failed its external Codecov upload because
the repository was deactivated. The release does not claim all checks green.

A fresh production audit observed **144 scheduled runs totaling 139.85 minutes**,
including one timeout, in its displayed 24-hour filter. Account quota and daily
trigger-runtime headroom remain unproved; adding the candidate's refresh estimate
to the entire observed trigger budget is a conservative projection, not proof of
available quota. The owner's current request explicitly accepted the disclosed
Codecov and daily-runtime limitations for this exact 5.46.0 release. That
acceptance is not a waiver for future candidates, and no workflow policy or
freshness, backup, native-validation, or source-identity guard was weakened.

## November 13 watering feedback — 5.45.0

Production **5.45.0** adds explicit refresh progress for watering-day reads,
retains selected nutrient settings for a single-plant round when **Keep selected**
is checked, and adds numbered water-drop / fertilizer-bottle badges for
consecutive waterings without / with nutrients. The run counts eligible Water
records across setups in correction-aware order; an opposite or unknown nutrient
flag stops it. The existing bootstrap History snapshot supplies the count,
without another Sheet read or a workbook schema change. Shared usual doses still
never opt in on their own. Bulk completion and explicit Clear reset nutrient entry.

The existing deployment was promoted to **immutable version 137** on November 13
at **20:57:15 EST** (**November 14, 01:57:15 UTC**). Head and immutable source
matched [e3ecfcf](https://github.com/Nick2bad4u/Gardening/commit/e3ecfcfbc0965fd845b23ca9ef8ccdbe988c2c62),
with the same URL, owner-only access, execution identity, manifest, and artwork.
This release made no workbook, AppSheet, or trigger migration.

The retained owner-only
[native backup](https://docs.google.com/spreadsheets/d/1CSA3mKy8VQ2-6Q7SJ4r_APCM4N4PzOumGyJL87qdw4c/edit)
was freshly compared before deployment. Postdeployment reconciliation preserved
all **2,361 prior observation IDs**, sampled source cells, staging data,
**67/59/77-column headers**, previously captured tab properties, and **194 chart
identities**, with no formula or Integrity failures. Three genuine mobile bulk
Water entries for P20, P39, and P40 were subsequently recorded at **21:03:48 EST**,
bringing the observed count to **2,364**. They were real care entries, not
deployment fixtures. The comparison covers full ID columns and sampled source
cells; earlier metadata omitted tab colors, so complete color preservation is
not claimed.

The authenticated logger showed **Connected · Logger 5.45.0**, working refresh
progress and numbered watering badges, and no horizontal overflow across
Single/Bulk, **390/1280 px**, and light/dark layouts. The existing ten-minute
trigger remained a singleton. Its **20:59:13 EST** scheduled execution completed
in **11.921 seconds** in the native execution list (**10.695 seconds** in the
instrumented handler), with 5.45.0 diagnostics and successful analytics publication.
No synthetic observations were submitted to production.

The release passed **2,175 logger tests**, server coverage gates (**99.58%
statements**, **98.41% branches**, **100% functions**, **99.81% lines**), and
**17 native Apps Script assertions** using synthetic data and mocked workbook
services. The native rehearsal confirms the actual changed functions and one
History read; it is not a full-workbook performance benchmark. **161 Chromium
logger browser cases** passed across the client, nutrient, interface, keyboard,
large-text, queue/draft, and validation suites. Type checks, HTML/style/source
lint, changed-file formatting, secret checks, and **224-page** site validation
also passed. Source lint retained two existing warnings outside this change.

A fresh production execution audit found **144 scheduled runs totaling
143.12 minutes**, with **143 completed and one timeout**, in the displayed
24-hour window from November 12 at 17:39 through November 13 at 17:29 EST.
This does not establish the required daily trigger-runtime headroom. The
scheduled handler and cadence were unchanged by this release. The exact
candidate's [logger workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43522504830)
passed tests and coverage thresholds, then failed only its external Codecov
upload with a repository-deactivated rejection; Codecov commit statuses remained
missing. Sonar, Socket, secret checks, and
[website checks and Pages deployment](https://github.com/Nick2bad4u/Gardening/actions/runs/43522504954)
passed. After both limitations were disclosed, the owner explicitly directed
this 5.45.0 deployment to proceed. The release did not change workflow policies
or claim all checks green. That approval does not waive gates for a later
candidate, and the successful postdeployment execution does not establish daily
quota headroom.

## November 13 loading and calculation status layout

Production **5.44.3 / immutable version 136** centers the loading spinner, heading, and connection message,
keeps recovery controls within narrow or enlarged-text layouts, and gives the
calculation disclosure a full-width row below the toolbar. The last confirmed
calculation time appears separately from the current status. Saved queue entries
wait for bootstrap data before rendering, preventing an early page-restoration
callback from reading a missing plant list. They remain in browser storage and
appear after connection succeeds.

The existing deployment was updated at **10:47:00 EST**, preserving its URL,
owner-only access, and execution identity. Head and immutable source match
[3822da2](https://github.com/Nick2bad4u/Gardening/commit/3822da2644f175a30a34bbd7f238c51f05446a5d).
The server change is only its version literal; workbook schema, observations,
AppSheet, artwork, manifest, and the ten-minute schedule are unchanged.

The verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1zTPPL3z2g9YUgbpLJ50uyytwtAKwGq9cl9dLWcBz4lU/edit)
still matched the fresh predeployment capture. Before/after comparison preserved
**2,310 unique observation IDs**, **1,864 request groups**, **67/59/77-column
headers**, entered staging data, **1,071 sampled source cells**, **70 tab
properties**, and **194 chart IDs/titles**. No sampled formula, required-anchor,
or Integrity failures appeared. This covers full ID columns and entered staging
plus sampled source cells and chart identities; it does not compare every
History value, format, validation, full chart specification, or protection.

Authenticated production showed **Connected · Logger 5.44.3**. All eight
Single/Bulk, **390/1280 px**, and dark/light combinations had no horizontal
overflow; the calculation panel matched the toolbar width and its timestamp
occupied a separate line. Keyboard disclosure retained focus, the inspected
console was clear, and the existing unsent draft remained available. No
synthetic observations were submitted. Bootstrap completed in **15.284 seconds**.
The **10:49:13 EST** queue run completed in **12.186 seconds**; diagnostics
confirmed **5.44.3**, successful analytics publication, and **Ready** status.
Exactly one existing ten-minute queue trigger remains configured.

Hosted validation passed **2,157 logger tests**, **nine checker regressions**,
lint/type checks, and coverage thresholds (**99.6% statements**, **98.44%
branches**, **100% functions**, **99.81% lines**). Sonar, Socket, secret scans,
and [website checks and Pages publication](https://github.com/Nick2bad4u/Gardening/actions/runs/43380270179)
passed. The sole failed step in the
[logger workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/43380270018)
was the external Codecov upload, rejected as repository deactivated; its
GitHub coverage statuses remain missing. The earlier **119.91-minute** total
across 144 scheduled runs also did not establish daily trigger-runtime
headroom. After these limitations were disclosed, the owner directed this
UI-only deployment to proceed. Both concerns remain unresolved; no workflow
policy, coverage threshold, or scheduled server behavior was changed, and the
successful postdeployment sample does not establish daily quota headroom.

## November 11 ten-minute AppSheet cadence

Production **5.44.2 / immutable version 135** was promoted at **01:01:43 EST**,
preserving the existing URL, owner-only access, execution identity, client,
manifest, and artwork. Head and immutable source match
[68b99c0](https://github.com/Nick2bad4u/Gardening/commit/68b99c0535f1885b273474edcd45e6d487017bf0).
The existing `processQueuedAppSheetEntries` trigger now uses a ten-minute
interval; its handler, Head deployment, owner, and daily failure notifications
are unchanged. Reloaded trigger settings confirmed exactly one schedule.

The bridge makes approximately **144 scheduled checks per day**, down from 288.
It attempts analytics after each intake run, including when a manual refresh
ran recently. This prevents skipping a tick that could leave results beyond the
existing **15-minute** consumer freshness limit. Refresh leases, retries,
manual recalculation, and immediate web-logger saves remain intact. Reduced
polling does not establish a 50% runtime saving or daily quota headroom.

A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1f0r3QOU7jaXI6RZ_gj_A_WJSHqZm30HdOu3rhmmUf-k/edit)
preceded deployment. Before/after comparison preserved **2,309 unique
observation IDs**, **1,863 request groups**, **67/59/77-column headers**,
entered staging data, **1,072 sampled source cells**, **70 tab properties**,
and **194 chart IDs/titles**, with no sampled formula, required-anchor, or
Integrity failures. This covers full ID columns and entered staging data plus
sampled source cells and chart identities; it does not compare every History
value, format, validation, full chart specification, or protection. No workbook
schema, helper-note, or observation edits were required. No synthetic observations
were submitted; AppSheet remains **1.100141**.

Local and hosted logger checks passed **2,157 tests** in **52 files**, with
**99.6% statements**, **98.44% branches**, **100% functions**, and **99.81% lines**
covered; hosted validation also passed **nine checker regressions**. Twelve
checks of extracted functions passed in a disposable native Apps Script V8
project using mock services. That rehearsal confirms runtime compatibility and
control flow; it is not a full-workbook I/O benchmark. Source/test lint and type
checks, documentation formatting, **224-page** site checks, and secret gates
passed. The
[implementation workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42967480372)
passed **345 Chromium tests**, **60 Storybook tests**, and Pages publication;
Sonar, Codecov, and Socket passed.

Authenticated production showed **Connected · Logger 5.44.2**, retained its
unsent-draft prompt, and had no inspected console warnings or errors. Bootstrap
completed in **14.011 seconds**. The first verified run after the interval change
started at **01:09:13 EST** and completed in **13.498 seconds**; its diagnostics
confirmed **5.44.2** and successful analytics publication. A fresh native read
at **01:10:33 EST** found calculation status **Ready** with timestamp
**01:09:20 EST**. These observations verify deployment and initial operation;
the daily runtime concern still needs a longer observation window.

## November 10 mobile recovery and validation

Production **5.44.1 / immutable version 134** was promoted at **23:26:22 EST**,
preserving the existing URL, owner-only access, execution identity, manifest,
and artwork. Readback verified that Head, immutable source, and maintained
logger files match
[260198b](https://github.com/Nick2bad4u/Gardening/commit/260198bcc638f8061f942ea8833e668a8aa2b0d4).
The server change is its version literal; no workbook schema, installer,
AppSheet, permission, or trigger migration was needed.

Unanswered single and bulk saves retain their retry identity after missing
receipts, generic failures, and page restoration. Explicit Clear warns before
discarding an unresolved request. Confirmed-save cleanup verifies browser
storage removal and avoids a second bulk cleanup. Drafts preserve incomplete
date/time parts, field errors persist with focus and accessibility associations,
and correction forms check changed numbers against server ranges while retaining
supported signed readings and unchanged legacy values. Queue, Mist, and save
controls wrap with enlarged text.

Fresh preflight found two genuine observations appended since the initial
backup, so an updated owner-only
[native backup](https://docs.google.com/spreadsheets/d/1QQLS4BUzeHAuzs0HTlrH_rUYAbpPCBaiD8sJNkchSKI/edit)
was created and verified. Before/after comparison preserved **2,309 unique
observation IDs**, **1,863 request groups**, **67/59/77-column headers**, all
entered staging data, **1,113 sampled source cells**, **70 tab properties**, and
**194 chart IDs/titles**. No sampled formula, required-anchor, or Integrity
failures appeared. This verifies full ID columns and entered staging data plus
sampled History/helper cells and chart identities; it does not compare every
History value, format, validation, full chart specification, or protection.

The [validated workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42935508321)
passed **345 Chromium tests**, **60 Storybook tests**, **224-page** site checks,
and Pages publication. Hosted logger validation passed **2,158 tests** and
**9 checker regressions**, with **99.6% statements**, **98.45% branches**,
**100% functions**, and **99.81% lines** covered. Sonar, Codecov, Socket, and
secret gates passed. Local checks also covered **153 logger browser cases**,
including 320/390/1280 px and 100/150/200% text layouts.

Authenticated production showed **Connected · Logger 5.44.1**. All eight
Single/Bulk, 390/1280 px, and dark/light combinations had no horizontal overflow;
keyboard mode navigation retained focus and the inspected console was clear.
The existing unsent-draft prompt remained available. No synthetic observations
were submitted. Version 134 bootstrap completed in **12.194 seconds**, and the
**23:29:36 EST** queue run completed in **6.734 seconds**. Exactly one five-minute
queue trigger remains configured; AppSheet remains **1.100141** with no unsaved
editor changes.

This client-only release proceeded under an owner-authorized, one-time exception
to the daily trigger-runtime headroom safeguard. The corrected pre-release
capture contained **287 completed runs and one 360.54-second timeout**, totaling
**191.34 minutes** across the latest 288 runs, from November 9 at 19:44:34 to
November 10 at 19:39:34 EST. The initial extraction missed the capitalized
`Timed Out` status; its earlier 185.53-minute, zero-failure summary is superseded.
This project-only sliding window is not an account quota counter and does not
establish remaining [daily quota](https://developers.google.com/apps-script/guides/services/quotas).
The trigger implementation and schedule are unchanged. The existing runtime
concern remains open for separate investigation; the successful post-deployment
sample does not establish daily headroom or resolve that concern.

## November 10 shared nutrient doses

Production **5.44.0 / immutable version 133** was promoted at **12:34:11 EST**,
preserving the existing URL, owner-only access, execution identity, manifest,
and artwork. API readback verified that Head, immutable source, and maintained
logger files match
[e757df9](https://github.com/Nick2bad4u/Gardening/commit/e757df902b7ab788c039c081cd854eae68b4dd8b).

Usual doses now synchronize through a dedicated ScriptProperties record.
Legacy browser doses fill missing products; locked per-product updates reject
conflicting replacements. Local caches remain usable offline, and incoming
preferences preserve edited entries, drafts, pending saves, and nutrient opt-in.
The release requires no workbook schema, installer, AppSheet, or trigger migration.

A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1CccEab9jcPfhq8a4RRwAKO9C6ArroOB5TpUAr_j0SE0/edit)
preceded deployment. Before/after comparison preserved **2,295 unique observation
IDs**, **1,850 request groups**, **67/59/77-column headers**, all entered staging
rows, **1,024 sampled source cells**, **70 tab properties**, and **194 chart
IDs/titles**. Captured formulas, notes, and validations matched, with no formula,
required-anchor, or Integrity failures. This covers full ID columns and entered
staging data plus sampled History/helper cells, tab properties, and chart
IDs/titles; it does not compare every History value, chart specification, format,
or protection. No synthetic production observations or nutrient doses were saved.

Local validation passed **2,107 logger tests**, server coverage gates, **125
Chromium logger tests**, type/lint/format checks, and **224-page** site checks.
The exact preference functions also passed **17 native Apps Script checks** in
**2.537 seconds** in a disposable project. The
[implementation workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42863049987)
passed **317 Chromium tests**, **60 Storybook tests**, and Pages publication;
hosted logger, SonarCloud, Codecov, and secret gates passed.

Two independent authenticated browser profiles showed **Connected · Logger
5.44.0** and synchronized preference status. Both started with nutrients unchecked.
All eight live combinations of Single/Bulk, **390/1280 px**, and dark/light themes
had no horizontal overflow; the inspected logger console had no warnings or
errors. Temporary entries were cleared and inspection settings restored. Actual
cross-browser preference saves, conflicting edits, and offline behavior were
tested with isolated synthetic services and disposable Apps Script storage.

Version 133 preference reads completed in **1.206–1.674 seconds**; both fresh
bootstrap calls completed in **47.961** and **77.565 seconds**. These are observed
timings, not latency guarantees. The **12:39:34 EST** queue run completed in
**7.013 seconds**. Exactly one five-minute queue trigger remains configured, and
AppSheet remains on **1.100141** with no unsaved editor changes.

## November 10 saved doses and logger interface

Production **5.43.0 / immutable version 132** was promoted on November 10 at
**01:04:55 EST**, preserving the existing logger URL, owner-only access,
execution identity, manifest, and artwork. API readback verified that Head,
immutable source, and the maintained logger files match
[e367ab3](https://github.com/Nick2bad4u/Gardening/commit/e367ab3a3d13a157563645a985749e58ebce48d3).
The server change is its version string; this release requires no workbook
schema, AppSheet, installer, or trigger migration.

Both entry modes now start new waterings with **Add nutrients** unchecked.
Per-product usual doses are saved explicitly in browser storage, independently
of one-off edits. Numeric doses and units have separate controls, while custom
text and older draft/pending payloads retain their recorded form. The interface
also removes duplicate watering guidance, preserves opened help, improves
contrast and unit casing, adds a local History refresh, and repairs keyboard
navigation and Bulk action focus. Positive measurement validation now runs
before queueing or starting a new save.

A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1vHHkGSdtklrSkuqYvpt4Ney2QpDEXJEBIAq2o6sY1K0/edit)
preceded deployment. Fresh before/after comparison preserved **2,295 unique
observation IDs**, **1,850 request groups**, **67/59/77-column headers**, all
entered staging rows, **1,024 sampled source cells**, **70 tab properties**, and
**194 chart IDs/titles**. Captured formulas, notes, and validations matched;
formula, required-anchor, and Integrity checks passed. The comparison covers
full ID columns and entered staging data, but not every History value, table
format/validation, chart specification, or protection. No synthetic production
observations were submitted.

The [implementation workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42763373821)
passed **316 Chromium tests**, **60 Storybook tests**, and **224-page** publication
checks. Hosted logger validation passed **2,059 tests** and its coverage gates;
SonarCloud, Codecov, and hosted secret checks passed. The first Pages deployment
timed out while syncing files and was confirmed canceled. Retrying only its
deployment job succeeded with the validated artifact; public HTTP verification
confirmed the new [action guide](https://nick2bad4u.github.io/Gardening/guides/logger-actions/).

A fresh authenticated session showed **Connected · Logger 5.43.0**, unchecked
nutrient controls, separate dose/unit fields, and successful local History
refresh. All eight live combinations of Single/Bulk, **390/1280 px**, and
dark/light themes had no horizontal overflow. Local accessibility checks also
passed all eight combinations. Browser inspection settings were restored, with
no console errors. Version 132 `doGet`, bootstrap, and History reads completed;
the **01:09:34 EST** queue run completed in **15.064 seconds**. Exactly one
five-minute queue trigger remains configured, and AppSheet remains on
**1.100141** with no unsaved editor changes.

## November 9 daily-report retirement

Daily reports are archived at the owner's request. The watering map remains a
record of elapsed time and the latest recorded watering; current plant and soil
checks guide watering decisions.

A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1RtY4nc9WzR8NtCtsSUbdaUKXo8YwnDzXQhxcb_5k1cY/edit)
preceded an **81-cell** navigation update, verified on November 9 at **02:13 EST**.
Dashboard **A4** now opens the watering map, **D4** points to plant and soil
checks, and **Insights T3** describes watering gaps as history. All **39 plant
pages** use **A36** for the Watering history label and **D36** for the map link.
The **40 hyperlink formulas and their stored link URIs** now point to
`/Gardening/watering/`.

Before/after comparison preserved all captured entered values and formulas in
**History A1:BO50001**, **App entries A1:BG1000**, and **App bulk A1:BY1000**,
including **2,294 unique observations** and **1,849 request groups**. Every
changed cell and its captured neighbors matched the backup before the update;
their formats, notes, and validations were preserved except for the 40 intended
link URI changes. Full native metadata retained all tabs, chart definitions,
protections, merges, and dimensions; protection arrays were compared by stable
ID because Google can reorder them. Full-table captures covered entered values,
not all table formatting or validation metadata. No observations, schemas,
AppSheet settings, triggers, or workbook calculations were changed, and no
installer or broad refresh ran.

Production **5.42.2 / immutable version 131** was promoted on November 9 at
**02:33 EST**, preventing Dashboard refreshes from restoring the old link.
API readback verified that Head, immutable source, and the maintained files
match. The existing deployment URL, owner-only access, execution identity,
client HTML, and manifest were preserved. The server diff contains only its
patch version and the two Dashboard display strings.

The [retirement commit](https://github.com/Nick2bad4u/Gardening/commit/348eaa2dc849eb4a8edd8ffef0c85651f1e57777)
passed the [Pages workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42578439365),
logger coverage, SonarCloud, Codecov, and hosted secret checks. Public HTTP
verification confirmed all **31 dated retirement notices**, removal of report
navigation, search and Storybook entries, and absence of the three report app
manifests. Historical JSON remains in the repository archive and is not copied
into the website artifact.

## Latest-watering fertilizer indicator

The **5.42.0** release introduced the existing fertilizer-bottle icon
beside pots whose latest active, valid, nonfuture Water explicitly records
**Nutrients used: Yes**. The logger shows it in Labels, Table, List, Bulk care,
and the selected-plant summary, independently of **Days since watered**. The
watering map shows a bottle/F badge, with the same meaning in its details,
legend, and SVG/PNG downloads. Both surfaces withhold badges for unconfirmed,
pending, failed, or cached data.

The date and nutrient flag come from one Water observation across the permanent
pot's setups. Newer plain-water or unknown entries clear an older fertilizer
badge. Equal timestamps follow correction-root order, then physical ledger
order. Historical blanks remain unknown; no product text or older feeding is
used to infer Yes.

The compact feed's v2 contract contains **12 columns**: Date, Plant ID, Event,
Record status, New location, Nutrients used, Pot setup, Observation ID, Corrects
observation ID, Feed version, Feed status, and Record count. Ready/End markers
both carry version 2 and the same record count. Full History capacity, ledger
order, Removed/future evidence, and source-error propagation remain unchanged.
The reader temporarily accepts exact v1 responses with nutrient use unknown;
its new cache namespace prevents old cache shapes from masquerading as v2.

For an existing helper, use `buildWateringMapFeedUpgradeRequests()` in
[watering-map-feed.mjs](./watering-map-feed.mjs), after native backup and copy
rehearsal. Capture complete metadata, History A1:BO1, and user-entered values
through Watering map A1:H50003. The planner requires the exact v1 formula,
hidden 50,003 × 8 grid, whole-sheet warning protection, and no other entered
cells. Re-read and assert preconditions immediately before applying its five
requests. They append I:L, replace A1's formula/note, and format only the new
columns. The ordinary installer accepts v2 and must not perform this upgrade.
The canonical **67-column History**, **59-column App entries**, **77-column
App bulk**, and AppSheet configuration need no migration.

Publish the compatible website reader before upgrading the live helper, then
promote the logger through an immutable version at its existing deployment.
The November 6 receipt below records production promotion and verification.

The disposable native rehearsal verified v2 with empty history, retained ledger
order, corrections, explicit Yes/No/unknown nutrient values, future exclusions,
source errors, blocked spills, and all 50,000 History slots. The combined feed
harness reached the six-minute Apps Script limit; bounded native checks then
completed and independently verified each remaining case. The final candidate
returned 39 plants, including 20 with explicit Yes on their latest Water.
Its bootstrap payload was 77,199 bytes. A copied analytics refresh completed in
36.1 seconds; the final bootstrap took 65.5 seconds, including 54.5 seconds
opening the workbook. These are rehearsal measurements, not latency guarantees.

Captured source values, formulas, notes, and validations matched exactly across
History, staging, RO refills, Baselines, and Plant tracker. All 194 chart
definitions, 131 protections, and 70 tabs matched after refreshing the copy's
analytics; the only structural difference was the helper's four appended
columns. Stale model calculations temporarily omitted chart-series metadata
until that refresh. The temporary test sheet was removed, the canonical feed
restored, and the scratch script restored exactly.

## November 6 logger picker alignment

Production **5.42.1 / immutable version 130** was promoted on November 6 at
**21:28:09 EST**, preserving the existing logger URL, access, execution identity,
and manifest. Head and immutable source matched **583e04c**. A fresh authenticated
session confirmed **Connected · Logger 5.42.1**.

Labels and Table tiles now stack their portrait, pot label, and watering age
from the top. Fertilizer, Saved today, and Queued indicators follow below, so
optional badges cannot shift neighboring labels or day counts. Explicit
fertilizer ordering also preserves alignment when watering ages are enabled
after the fertilizer badge has already rendered. Client markup and JavaScript
are unchanged; the only server change is the patch-version string.

A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/154CtdqV6aiDvZdK_IPNOh0MKmkrFAb_bvVhM341QdQ0/edit?usp=drivesdk)
preceded the source update. Before/after reads matched all **2,236 observation
IDs**, **1,819 request groups**, and **5,548 captured source cells**, including
History and staging headers, recent History rows, IDs, notes, validations, and
formula anchors. Formula-error and structural integrity checks passed. This
patch made no workbook, schema, AppSheet, or trigger changes and submitted no
synthetic observations.

Four focused Chromium cases passed **32 rendered-alignment states**: single/bulk,
Labels/Table, watering ages off/on, 390/1280 px, and dark/light themes. They
measure label and day-badge positions within each visual row, cover mixed
fertilizer/saved/queued states, and check horizontal overflow. The focused client
suite passed **425 tests**. The successful
[main workflow](https://github.com/Nick2bad4u/Gardening/actions/runs/42327918660)
passed **302 Chromium cases**, **63 Storybook cases**, and **224-page** publication
checks. Hosted logger validation passed **2,042 tests** with its coverage gates;
type, lint, formatting, SonarCloud, Codecov, and hosted secret checks passed.

A fresh production session also passed all **32 alignment states** across its
39 pots, including the current fertilizer and Saved today states. Label and
watering-age tops aligned within one pixel in each visual row, with no
horizontal document overflow. Phone screenshots in both themes confirmed the
indicators remained below the identifying numbers. Sixteen additional live List
states retained all 39 accessible plant choices, the expected fertilizer
indicators, and no overflow; keyboard operation and console checks passed.
Exactly one existing five-minute queue trigger remained installed. Its
**21:29:34 EST** post-promotion run completed in **8.019 seconds**. Version 130
`doGet` and bootstrap executions also completed successfully; inspection
preferences were restored and the existing user session was left untouched.

## November 6 fertilizer-indicator rollout

Production **5.42.0 / immutable version 129** was promoted on November 6 at
**19:21:10 EST**, preserving the existing logger URL, owner-only access,
execution identity, and manifest. Head and immutable source both matched
**6b3cfff**, the merge of [PR #42](https://github.com/Nick2bad4u/Gardening/pull/42).
The immediate deployment read briefly returned version 128; separate deployment
get/list reads confirmed 129 without repeating the promotion.

The compatible website was published first through
[Pages run 42316190838](https://github.com/Nick2bad4u/Gardening/actions/runs/42316190838).
The public map bundle and shared data module matched the validated build
byte-for-byte. A verified owner-only
[native backup](https://docs.google.com/spreadsheets/d/1yShTAsMgZCNckGEGfFcTsokyvdj4fPwaAxK6EtpcJJY/edit)
preceded the guarded five-request helper upgrade at **19:19:26 EST**.
The helper is now **50,003 rows × 12 columns**, still hidden and warning-protected.
Total workbook allocation is **19,359,623 cells**.
The **67/59/77-column** History/App entries/App bulk contracts and AppSheet
**1.100141** configuration remain unchanged.

The before/after comparison preserved **2,226 observations and unique IDs**,
**1,815 request groups**, and captured source values, formulas, notes, and
validations across History, both staging tables, RO refills, Baselines, and
Plant tracker. Fourteen source captures totaled **31.9 MB**. All **194 chart
definitions and positions**, **131 protections**, and **70 tabs** matched;
the only metadata change was the helper's four appended columns. Existing
formatting and validation samples matched, all of **I1:L50003** had no inherited
validation, and the native formula-error checks were clear with analytics Ready.
No synthetic production observations were submitted.

Native and public v2 reads matched all **232 Water/Move records** and their nine
source fields. The public response was **23,429 bytes**. Both decoded reads
identified **20 latest-Water Yes values**, **18 No values**, and **P38 without a
Water record**, across all 39 pots. These are the verified rollout observations,
not permanent counts or a watering schedule.

A fresh authenticated logger displayed **Connected · Logger 5.42.0**. Single and
bulk Labels, Table, and List pickers retained the expected badges with watering
ages switched off. The logger passed desktop **1280 px** and phone **390 px**
checks in both themes, keyboard selection, and horizontal-overflow checks.
The public watering page and embedded placement map displayed the same 20
fertilizer IDs; details distinguished the 18 plain-water pots and P38's missing
Water record. SVG and PNG exports succeeded, and the downloaded SVG contained
**39 pot markers and 20 fertilizer badges**. Browser checks reported no console
errors.

Exactly one existing five-minute `processQueuedAppSheetEntries` trigger remained
installed. Post-promotion executions at **19:24:34 EST** and **19:29:34 EST**
completed in **7.098 seconds** and **21.751 seconds**. Version 129 `doGet` and
bootstrap executions also completed successfully. The preceding rolling
24-hour audit, November 5 at 18:35 through November 6 at 18:35 EST, contained
**288 completed queue runs**, no failures, and **66.84 minutes** of runtime.
That project subtotal is **74.27%** of the documented
[90-minute consumer trigger allowance](https://developers.google.com/apps-script/guides/services/quotas).
It excludes other projects and trigger types and is not an account-wide quota
meter. This change adds no scheduled work.

The final PR passed **19 checks**, with three expected skips and one superseded
labeling run. The successful main workflow passed **302 Chromium cases**,
**63 Storybook cases** with coverage gates, and the **224-page** publication
checks. Logger validation passed **2,042 tests** with **99.59% statements,
98.42% branches, 100% functions, and 99.8% lines**. Type, lint, format, HTML,
artwork, and source checks passed; repository ESLint retained nine existing
warnings in unchanged files.

Staged and hosted secret checks passed. The full-directory Gitleaks scan
reported **201 findings in 27 older ignored cache/diagnostic files**, with none
tracked or included in publication; no scan rules were weakened. Existing
development dependency findings were reviewed without finding an exposed
release path, and the production-only audit reported zero findings. Dependencies
and the lockfile were unchanged.

## November 4 houseplant location records

The owner confirmed P39 / #13 Nightly, P40 / #14 Spice is Nice, and P41 / #15
Alpine Spires on the **shelf next to the cacti table, room side**, and reported
moving them five days earlier. The existing production logger **5.41.1 /
immutable version 128** recorded one Move per pot for **approximately October
30, 2026**. All three notes explicitly state that the exact time was not supplied
and **00:00 is a date-only placeholder**, not the actual move time. Previous
location remains blank.

A [native backup](https://docs.google.com/spreadsheets/d/1UjydNusUXLfL49L_jWETfIuiWT04M3MBRPauj5wsXQA/edit)
preceded the normal bulk-care save. Verification completed November 4 at
19:23 EST: History increased from **2,187 to 2,190 events**, with **2,190 unique
observation IDs**. Rows **2189–2191** contain exactly the three Move entries and
their per-pot request IDs. Existing History source cells, formulas, validations,
and notes, both staging tables, and the captured Baselines ranges matched the
before snapshot. No Water, Weight, Repot, or setup changes were added.

The recorded-location projection in **Environment data W2:AA4** refreshed to the
same shelf destination, with analytics **Ready**. The logger displayed all three
entries and their date-uncertainty notes; one post-save bootstrap refresh was
delayed, so canonical rows and the location projection were verified separately.
Exactly one existing five-minute queue trigger remained installed. No logger
code, deployment, or AppSheet configuration changed.

The prewrite inspection also confirmed that P41 already had **setup 2** from its
October 29 Repot at History row **2064**. Its recorded glass-jar dimensions,
drainage-hole description, and substrate now replace stale pending-setup text
in the maintained profile. That existing Repot is separate from this location
recording; P39/P40 remain in setup 1.

## November 4 logger control refinements

Production logger **5.41.1 / immutable version 128** adds a water icon to **Days since watered** and
matches the live Plant tracker's continuous watering-age color scale:
**0 days `#57bb8a`**, **14 days `#ffd666`**, and **28 days `#e67c73`**.
The November 4 native rule read confirmed numeric interpolation points on
`Plant tracker!E2:E40`. The logger blends between those points and holds the
endpoint color above 28 days. Missing, invalid, pending, or unconfirmed ages
remain neutral, with an opaque theme background that preserves text contrast
on selected and queued plants. The colors describe recorded history, not watering readiness.

Calculation status now uses an icon, a themed disclosure header, and an inset
details panel while retaining its existing status, last-success time, and
open-state behavior. Observation-time explanations move into the information
popover beside **Observed at**, using the existing hover, focus, tap, and Escape
interactions in both single and bulk care. The current-time action and fixed
queued timestamps retain their behavior. Native select controls gain consistent
chevron clearance; Recent History still starts at 10 and honors a saved limit.

The existing deployment was updated on November 4 at **16:26:14 EST**. Exact
source and immutable-version readback matched reviewed commit **58a0534** from
[PR #36](https://github.com/Nick2bad4u/Gardening/pull/36), merged as **0caf27f**.
The existing logger URL, owner-only access, execution identity, and manifest
were preserved. This presentation update changes no workbook schema, care
calculation, AppSheet configuration, runtime permissions, or queue trigger.

The final candidate passed **20 hosted checks**, with three expected PR and
Dependabot skips. Local validation passed **2,008 logger tests**, the existing
coverage gates, and **84 Chromium/Edge logger browser cases**. These included
exact color interpolation, freshness clearing, both themes at 390 px, timestamp
help interactions, select spacing, and at least **4.5:1** text contrast for
unavailable ages on selected and queued plants. Type, lint, formatting, artwork,
secret, Pages build, and **223-page** site checks passed. Firefox and WebKit were
not run locally.

A disposable native script accepted the candidate and returned all **39 plants**
with confirmed watering ages. The final neutral-background refinement passed a
separate `doGet()` check; the unchanged server bootstrap was not repeated. Both
rehearsals restored the scratch script exactly. A verified, owner-only
[native backup](https://docs.google.com/spreadsheets/d/1gaQyH-jQ86M8nG5NsAS1cj5kSzGHYwizOjIQGQ4pCVc/edit)
preceded production promotion. No synthetic production observations were submitted.

The production comparison preserved **2,187 observations and unique IDs**,
**1,790 request groups**, and all captured entered values and formulas in
History, App entries, App bulk, and RO refills. The **67/59/77-column** contracts
remain unchanged. Those full table captures omitted notes and validation fields;
they do not establish preservation of that metadata across the entire workbook.
The immediate predeployment read captured notes and validations explicitly for
its sampled ranges, and the corresponding post-deployment structured response
matched exactly.

A fresh authenticated reload displayed **Connected · Logger 5.41.1**. Live checks
confirmed the water icon, interpolated and clamped day colors, neutral **No Water**
badges, calculation disclosure, and single/bulk timestamp help. Click, keyboard
focus, and Escape worked. Recent History retained 10 with **44 px** end padding
and a **14 px** chevron inset. Both themes passed at **390 px** and **1280 px**
outer browser widths without horizontal overflow; the phone help popover stayed
inside the content viewport. The browser console contained no warnings or errors.

Native execution records show the version 128 `getWebAppBootstrap` run at
**16:27:42 EST** completing in **13.036 seconds**, and the HEAD
`processQueuedAppSheetEntries` run at **16:29:34 EST** completing in
**15.327 seconds**. These are individual successful executions, not latency or
daily-quota guarantees. Fresh trigger inspection confirmed exactly one
five-minute queue trigger with daily failure notifications.

## November 4 post-release runtime check

A read-only check confirmed production **5.41.0 / immutable version 127**, with
the live HEAD source matching that immutable version. The deployment was updated
on November 3 at **20:57:07 EST**. Through November 4 at **12:15 EST**, all **184**
queue executions completed, with no missing five-minute intervals. Their total
displayed runtime was **42.826 minutes**, median **13.272 seconds**, 95th percentile
**28.175 seconds**, and maximum **86.181 seconds**.

This approximately 15-hour window does not establish a daily runtime total or
quota margin. The first complete post-deployment day ends November 4 at
**20:57:07 EST**; a read after **21:05 EST** allows time for execution reporting.
Compare a complete window with the earlier baseline before choosing further
optimizations. The audit covers this queue, not account-wide trigger use.

The longest sampled run spent **45.558 seconds** opening the workbook and
**16.156 seconds** in single intake. Analytics took **11.200 seconds**, including
only **0.557 seconds** of calculation. The latest run completed in **7.035 seconds**
and reused fresh Ready analytics. Both had zero queue counters. These samples
support measuring service reads before further calculation changes; they do not
prove that every slow run has the same cause. No production data, deployment,
trigger, or five-minute intake setting changed during this check.

## November 3 refresh optimization and watering ages

Production logger **5.41.0** adds the optional **Days since watered** display
beside **Not weighed today**. The preference applies to single and bulk pickers,
including Labels, Table, and List views. It counts workbook-timezone calendar
days from the latest active, non-future Water event across the permanent pot's
setups; it is independent of the 4 a.m. weighing-day boundary. **No Water** means
the confirmed history has no eligible Water event. **No data** means a refresh,
failure, or older cached roster has not supplied confirmed watering dates. These
labels describe recorded events, not a watering recommendation.

Ordinary manual and post-save refreshes reuse the bootstrap's recent History
payload, removing the redundant default History request. Explicit History
filters retain their own requests. Save confirmation, retry IDs, queued entries,
drafts, selections, and the existing freshness safeguards retain their contracts.
Server activity summaries share one correction-order calculation and grouping
pass, and Baselines headers are read once. A local comparison over 5,000 rows
and 39 pots produced identical activity summaries, with five CPU timings falling
from **349–411 ms** to **26–39 ms**. Those are local measurements, not Google
latency guarantees.

The placement map uses a separate, hidden **Watering map** projection at sheet ID
**907202615**, with **50,003 rows × 8 columns**. It contains only the five
Water/Move fields needed by the map, plus a versioned Ready/count envelope and
terminal End/count marker. The formula retains original ledger order and
Removed/future records for browser filtering, covers the full 50,000-slot
History capacity, and propagates source errors. The decoder rejects incomplete
or malformed feeds. A genuine empty feed contains both markers with count zero.
This helper remains outside AppSheet intake and needs no trigger; it does not
replace canonical History, full CSV exports, or the tracker's paired cache.
Published feeds can still lag a new workbook save.

The migration planner in [watering-map-feed.mjs](./watering-map-feed.mjs) adds
only that helper and its warning protection. It rejects occupied destinations,
schema/capacity/timezone drift, and workbook cell-budget overflow. Capture full
native metadata and History's entire A1:BO1 header, build the plan, then repeat
the capture and check its preconditions immediately before the write. Protection
lists compare by stable IDs because Google may reorder their API representation;
every protection field and other array ordering remains significant. Rehearse
the formula and preservation checks on a native copy first.

New bootstrap diagnostics separate spreadsheet opening, History reads, roster
reads, model work, and response assembly without logging record contents. A
pre-change production queue execution spent **84.501 seconds** opening the
spreadsheet within a **106.968-second** run, confirming that Google service waits
can dominate. The optimized candidate's private-copy bootstrap completed in
**14.220 seconds** with a **79,149-byte** response; another copy run spent
**65.720 seconds** reading History. These observations explain why removing
duplicate work improves the path without promising that Google's intermittent
delays disappear.

The rollout preserved the existing logger URL, owner-only access, execution
identity, and single five-minute `processQueuedAppSheetEntries` trigger. Exact
source readback matched immutable **127** and reviewed commit **51dd58b** from
[PR #34](https://github.com/Nick2bad4u/Gardening/pull/34), merged as **602509c**.
The PR passed **19 checks** with three expected PR/Dependabot skips. Local
validation passed **2,558 unit tests**, logger coverage, Storybook coverage,
responsive browser checks, source/type/lint checks, and the **223-page** build.
The pre-existing development audit retains **142 package entries**, including
13 high entries; production dependencies have zero findings. Reviewed release
paths exposed no demonstrated production/artifact exploit path. Staged Gitleaks
and Secretlint passed; no dependency versions or security policy changed.

A [native backup](https://docs.google.com/spreadsheets/d/10l_q-RFIVSqNA6DwgLUkflphvl6Oqqu09g9RYuU0HsM/edit)
preceded the guarded, eight-request helper installation. Production comparison
preserved **2,187 observations and unique IDs**, **1,790 request groups**, and
all **292,646 captured cells across 21 ranges**, including staging/RO records,
formulas, notes, and validations. All **69 existing tabs**, **194 charts**, and
**130 protections** matched, including chart specifications and positions.
Only the new helper and its warning protection were added, leaving **70 tabs**
and **131 protections**. The **67/59/77-column** History/App entries/App bulk
contracts remain unchanged. No synthetic production observations were submitted.

Native-copy checks passed empty input, date/order/Removed/future handling,
date/event error propagation, all **50,000 records**, blocked spill, and spill
recovery. The copy's full analytics refresh completed in **7.397 seconds** with
a **44,263-byte** payload. Its original canonical feed was restored and all
temporary fixture sheets were removed; the reused test script was also restored.

The published compact CSV contained **220 records / 10,241 bytes**, compared
with **2,187 records / 868,839 bytes** for full History: **98.82% fewer decoded
UTF-8 bytes**. Both produced identical map results for all **39 pots**. Four
anonymous command-line compact reads ranged from **0.596 to 45.770 seconds**,
so this payload reduction does not establish faster Google response times.
The live logger displayed **Connected · Logger 5.41.0** and **Calculations ready**.
Its initial and manual bootstraps completed in **13.604** and **15.472 seconds**.
The manual browser refresh used exactly **one bootstrap RPC and no separate
recent-History RPC**, taking **16.236 seconds** including the browser request.
Watering ages returned after the pending state; single/bulk views, phone width,
both themes, keyboard focus, and horizontal overflow passed live checks.

The pre-rollout queue audit covered **288 completed runs** from November 2 at
20:50 through November 3 at 20:50 EST. Their **71.50 minutes** of total runtime
used **79.44%** of the published consumer-account daily trigger allowance. This
rolling window is not an account quota counter and excludes other projects or
trigger types. Google applies its [trigger runtime quotas](https://developers.google.com/apps-script/guides/services/quotas)
per user; the roughly **18.50-minute** arithmetic margin is not reserved capacity.
The helper adds no trigger. Post-deployment queue runs at **20:59:34** and
**21:04:34 EST** completed in **17.808** and **7.240 seconds**; the latter retained
Ready analytics and reported zero queued, saved, correction, retry, or deferred
single/bulk requests. These samples do not establish a new daily runtime average.

## November 1 remaining cactus portrait update

Production **5.40.4** revises **19 tracked containers**: the remaining 18 older
front-grid portraits and P19's shared cactus planter. The latter's three
component illustrations use the same shared-pot framing, making **22 changed
public SVG exports**. The
[artwork source record](../../assets/artwork/ICON-SOURCES.md#november-1-remaining-cactus-and-front-grid-portraits)
records the photo evidence, observed pot colors, and appearance-only scope.

The logger source changes only its version and portrait revision. The AppSheet
manifest retains all 39 IDs, names, and slug mappings. No schema, care behavior,
runtime permissions, or trigger configuration changed.

Commit **af1ef02** passed all five push workflows and eight check runs, including
SonarCloud, Socket, and both hosted secret scans.
[Pages run 41346693447](https://github.com/Nick2bad4u/Gardening/actions/runs/41346693447)
published the site; public readback matched all **22** changed SVG exports exactly.
Local validation passed **495** focused artwork and logger-client tests, source
lint and types, formatting, and the **223-page** site check. Independent review
also passed **117** artwork, UI-icon, and watering-map tests. Every revised
portrait was inspected at 160, 64, and 32 px in both themes; the rebuilt watering
map retained desktop and 390 px layouts without horizontal page overflow and
supported keyboard toggling between fitted and enlarged views.

The staged secret scan passed. The broader local-directory scan reported **201**
findings, matching the prior triaged count from ignored local snapshots; this
run did not produce a new per-finding comparison. No security rule or exclusion
was changed, and the committed revision passed both hosted secret scans.

All **39** AppSheet portraits are in the private
[GardenPlantPortraits-1010123212eade00 folder](https://drive.google.com/drive/folders/1uc49GrFycF5P8-yhPk1VRHjliQ6fbwTa)
beside the workbook. Exact names, sizes, Drive MD5 checksums, parent membership,
and owner-only permissions passed verification. AppSheet **1.100141** saved the
maintained expression, which persisted after editor reload. The synced client
loaded all **39** images from the new revision at **150 px** natural width.
Earlier folders remain available to cached clients.

A [native workbook backup](https://docs.google.com/spreadsheets/d/1itIAl1YgElda2MS2eN0FakV5U-uU09X2qGeIV5jaOYE/edit)
preceded promotion. Source readback matched immutable **126**, preserving the
existing logger URL, owner-only access, and execution identity. The live logger
displayed **Connected · Logger 5.40.4**, **Calculations ready**, and **2,175** used
History slots; all **39** label-picker portraits loaded. Its **15:40:55 EST**
bootstrap completed in **15.153 seconds**.

The single five-minute `processQueuedAppSheetEntries` trigger was retained. Its
**15:39:34 EST** execution completed in **6.348 seconds**, reusing Ready analytics.
The **15:44:34 EST** execution completed in **15.867 seconds** and refreshed
analytics with a **44,853-byte** payload. Both logs reported **5.40.4**, **Ready**
analytics, and zero queued, saved, correction, retry, or deferred single/bulk
requests. These measurements do not establish a latency guarantee. No installer
or trigger recreation ran.

The **21-range** comparison preserved all **2,175** observations and unique IDs,
**1,778** request groups, staging and RO refill records, stored formulas, notes,
and validations. All **69** tabs, **194** charts, and **130** protections were
preserved, including chart specifications and positions. Protection lists were
compared by stable protection ID while retaining every field. The
**67/59/77-column** History/App entries/App bulk contracts remain unchanged.
No synthetic production observations were submitted.

## October 31 cactus and succulent portrait update

Maintained **5.40.3** uses artwork revision **23e95f9e4dfdf1fa** for nine tracked
containers: P01, P06, P14, P20, P22, P23, P25, P28, and P35. P35's two component
portraits share the revised low living-stone bodies and existing pink pot,
making eleven changed public SVG exports. The
[artwork source record](../../assets/artwork/ICON-SOURCES.md#october-31-cactus-and-succulent-photo-revisions)
documents the October album references and appearance-only scope.

The logger changes only its version and portrait revision. The AppSheet manifest
preserves all 39 IDs and slug mappings while targeting the new revisioned folder.
No workbook schema, care behavior, runtime permissions, or trigger configuration
changes. Source photographs remain private.

Commit **7116d3d** passed all five push workflows and eight check runs, including
SonarCloud, Socket, and both hosted secret scans.
[Pages run 41244976062](https://github.com/Nick2bad4u/Gardening/actions/runs/41244976062)
published the site; exact public readback matched all eleven changed SVG exports.
Local validation passed **495** focused artwork and logger-client tests, source
lint and types, formatting, and the **223-page** site check. The revised portraits
were inspected at 160, 64, and 32 px in both themes; the rebuilt Lithops page also
passed desktop and 390 px light/dark checks without overflow or console errors.

All **39** AppSheet portraits are in the private
[GardenPlantPortraits-23e95f9e4dfdf1fa folder](https://drive.google.com/drive/folders/1Qlpa7KPSjk1dCF9Y0bmRYkQKb4PhNkfI)
beside the workbook. Exact names, sizes, Drive MD5 checksums, parent membership,
and owner-only permissions passed verification. AppSheet **1.100140** saved the
maintained expression, which persisted after editor reload. The synced client
loaded all **39** images from that revision at **150 px** natural width, including
the nine revised container portraits. Earlier folders remain available to cached clients.

A [native workbook backup](https://docs.google.com/spreadsheets/d/1N3UBoTOCYbzNks8b48A3NachvxkcP1YYCGfY2HEufUA/edit)
preceded promotion. Source readback matched immutable **125**, preserving the
existing logger URL, owner-only access, and execution identity. The live logger
displayed **Connected · Logger 5.40.3**, **Calculations ready**, and **2,175** used
History slots. Its **17:56:57 EDT** bootstrap completed in **18.629 seconds**.

The single five-minute `processQueuedAppSheetEntries` trigger was retained.
Its **17:59:34 EDT** execution completed in **15.456 seconds**; logs reported
**5.40.3**, **Ready** analytics, a **44,852-byte** payload, and zero queued, saved,
correction, retry, or deferred single/bulk requests. These measured runs do not
establish a latency guarantee. No installer or trigger recreation ran.

The **21-range** comparison preserved all **2,175** observations and unique IDs,
**1,778** request groups, staging and RO refill records, stored formulas, notes,
and validations. All **69** tabs, **194** charts, and **130** protections were
preserved, including chart specifications and positions. Google returned two
protection lists in a different order; comparison by stable protection ID retained
every field. The **67/59/77-column** History/App entries/App bulk contracts remain
unchanged. No synthetic production observations were submitted.

## October 31 seven-portrait photo update

Maintained **5.40.2** updates the portrait cache revision to **8cfb92a2dd0cdb06**.
Eight owner-supplied photographs guide the original vector artwork for P21 Money
Tree, P31 Peperomia Bicolor, P32 Tricolor oyster plant, P38 terrarium, P39 Nightly
Fittonia, P40 Spice is Nice Peperomia, and P41 Alpine Spires. The
[artwork source record](../../assets/artwork/ICON-SOURCES.md#october-31-photo-derived-plant-and-container-revisions)
describes the visible foliage, pot patterns, covers, and ornaments.

Only the logger version and artwork revision change in the three-file deployment;
observation behavior, schema, runtime permissions, and trigger configuration are
unchanged. The AppSheet manifest retains all 39 container IDs and targets a new
revisioned portrait folder. Source photographs are not published by this artwork
update, and the illustrations establish no care event, dimensions, drainage, or
new botanical identification.

Commit **415ac89** passed all five push workflows and eight check runs, including
SonarCloud, Socket, and both hosted secret scans.
[Pages run 41230298251](https://github.com/Nick2bad4u/Gardening/actions/runs/41230298251)
published the site; exact public readback matched all seven changed SVG exports.
Local checks passed **1,958 logger tests**, **87 artwork/placement tests**, and
**250 Chromium/mobile browser checks**, alongside source lint, types, formatting,
and the **223-page** site check.

All **39** portraits are in the private
[GardenPlantPortraits-8cfb92a2dd0cdb06 folder](https://drive.google.com/drive/folders/1v-jIRc4F6842OFd-ABb7Tkny_EaJgMYP)
beside the workbook. Exact names, sizes, Drive MD5 checksums, parent membership,
and owner-only permissions passed verification. AppSheet **1.100139** saved the
maintained expression, and editor reload confirmed it persisted. A client reload
and sync displayed all seven revised portraits. Earlier portrait folders remain
available to cached clients.

A [native workbook backup](https://docs.google.com/spreadsheets/d/1Sl_tsMuBhDkdWoOL9lFdVbHQDHgxsYNns4nR68d6e9A/edit)
preceded promotion. Exact source readback matched immutable **124**, preserving
the existing logger URL, owner-only access, and execution identity. The signed-in
logger displayed **Connected · Logger 5.40.2**, **Calculations ready**, and
**2,175** used History slots. Its **14:49:35 EDT** bootstrap completed in
**77.451 seconds**.

The single five-minute `processQueuedAppSheetEntries` trigger was retained.
Its **14:49:34 EDT** execution completed in **12.756 seconds**, with logs reporting
**5.40.2**, **Ready** analytics, a **44,853-byte** payload, and zero queued, saved,
correction, retry, or deferred single/bulk requests. These are measured executions,
not latency guarantees; no installer or trigger recreation ran.

Comparison of **21 captured ranges** preserved all **2,175** observations and
unique observation IDs, **1,778** request groups, staging and RO refill records,
stored formulas, notes, and validations. Workbook metadata and the
**67/59/77-column** History/App entries/App bulk contracts were unchanged.
No synthetic production observations were submitted.

## October 30 refresh timeout and pot-artwork patch (published October 31)

Maintained source **5.40.1** gives initial plant-list loading, background summary
refresh, and recent History reads **120 seconds** per attempt, replacing the
20-second read limits. Initial loading retains its single automatic retry;
manual refresh retains the saved data and draft if either read fails. Repeated
Refresh taps share the pending operation, while changed History filters can
still supersede an older read. Expired callbacks cannot replace newer data or
advance its source-read time. Save confirmation and queue deadlines are unchanged.

The website's shared published-Sheet reader uses a **60-second total budget**
per CSV, including redirects, body download, and at most one retry after a
one-second pause for a network failure or HTTP 408/500/502/503/504. A deadline
failure does not start another minute of waiting. Saved observations retain
their original read time if the refresh fails. These changes apply to the
placement map, tracker, and pot-history pages; they do not make Google publish
new workbook edits sooner.

The same release updates the original schematic pot artwork from owner-supplied
photographs: P29 tiger jaws uses a tall tan ribbed pot, P35 shared Lithops uses a
pink pot with raised dots, and P36 split rock uses a rounded turquoise/rust-orange
pot. Both Lithops component portraits share P35's pot framing; P28 Royal Flush
is unchanged. The public SVG exports, accessible descriptions, logger revision,
and maintained AppSheet portrait mapping use revision **150fb634e7d4e805**.

All **39** AppSheet portraits are in the private
[GardenPlantPortraits-150fb634e7d4e805 folder](https://drive.google.com/drive/folders/1jOGkR2Jx-dMPRxO2NDaWKT74Zq9qelSL)
beside the workbook. Exact filenames, sizes, Drive MD5 checksums, parent membership,
and owner-only permissions were verified. AppSheet **1.100138** saved the new
portrait expression; reload and sync confirmed the new P29, P35, and P36 pots.
Earlier portrait folders remain available to cached clients.

Commit **0dd875e** passed website/browser checks, logger coverage, SonarCloud,
Socket, and both hosted secret scans.
[Pages run 41212026003](https://github.com/Nick2bad4u/Gardening/actions/runs/41212026003)
published the site, and public readback matched all five changed SVG exports and
the shared CSV reader to the maintained files. The instruction chain was shortened
to **32,125 bytes**, preserving the owner's automatic-publication rule within the
unchanged **32,768-byte** lint limit.

A [native backup](https://docs.google.com/spreadsheets/d/1VpzPMf3gKz5WBeoEofY0sHMNnFX7NBrwjubZ4ldhOds/edit)
preceded promotion. Exact source readback matched immutable **123**, and the
existing phone URL, owner-only access, and execution identity were preserved.
The signed-in logger displayed **Connected · Logger 5.40.1**, **Calculations ready**,
and **2,175** used History slots. Its first bootstrap completed in **80.673 seconds**,
within the new deadline; a subsequent manual refresh completed successfully.
This is one measured response, not a latency guarantee.

The existing single queue trigger remained **Head → Time-driven → Minutes timer →
Every 5 minutes**. Its **11:09:34 EDT** execution completed in **21.907 seconds**;
logs identified **5.40.1**, **Ready** analytics, a **44,853-byte** analytics payload,
and zero queued/saved/correction/retry/deferred single or bulk requests. No installer
or trigger recreation was run.

Before/after comparison of **21 captured ranges** preserved all **2,175** History
observations and unique observation IDs, **1,778** request groups, staging and RO
refill records, stored formulas, notes, and validations. Workbook metadata and the
67/59/77-column History/App entries/App bulk contracts were unchanged. Integrity
checks passed for IDs, calculation anchors, and formula errors; existing calibration
and missing-anchor action indicators remain gardening follow-ups. No synthetic
production observations were submitted.

## October 28 Alpine Spires enrollment

The **5.40.0** enrollment release added **P41 / #15 / Houseplant-08**, nursery-labelled
_Aglaonema commutatum_, leafjoy **Igneous™ Alpine Spires™**. The owner bought it
at Home Depot on **October 28, 2026**, for **$19.99**. The supplied photograph is
the nursery label, not a specimen photograph. Its “I'm New” badge is visible;
the owner-reported “trial” barcode wording is not independently visible in that
image and does not establish rarity or a registered cultivar name. The
[plant profile](../../docs/plants/houseplants/aglaonema-commutatum-alpine-spires.md)
keeps those evidence distinctions.

**October 29 evidence follow-up:** the new barcode photograph directly shows
`PW Leafjoy Trial 12cm`, sticker price **$19.98**, UPC **810160692423**, and
`Grown by TPC- Stuarts Draft, VA`. The original **$19.99** remains the owner's
reported payment, without a supplied receipt or correction. The front photo is
a decoded-pixel duplicate and reuses the existing archive. Both images remain
label evidence; retail 12cm is not a measured pot dimension or repot record.
The profile also records the matching [leafjoy store listing](https://leafjoystore.com/products/igneous-alpine-spires),
found by the owner October 29, with source qualifications. Original one-time
enrollment statements below describe the evidence available at that rollout.

**Live follow-up verified October 29, 21:17 UTC:** after creating a
[native workbook backup](https://docs.google.com/spreadsheets/d/14FpYK-7KKpnQoMYwmratHecgEGMxyWVirCxn_y_ItO8/edit),
one literal-text update corrected only **Container members J47**. Exact readback
matched the approved barcode and store-source note. All **175 other captured
header/P41-row cells** and **703 preserved field comparisons** matched the backup;
J47's format, validation, and note were retained. The three existing **$19.99**
source strings and pending setup/repot facts are unchanged. No History or staging
data, schema, logger source, or deployment changed.

Pot dimensions, drainage, medium, placement, prior care, and starting measurements
remain unrecorded. Repotting and specimen photographs are pending. P41 has manual
partial-drying guidance: inspect the mix below the surface and confirm drainage;
no cactus dry-weight reference, plateau, automatic watering forecast, or synthetic
production observation is assigned. The label image is a separate nursery-label
link; the schematic portrait is not presented as the owner's plant photograph.

The source keeps **History A:BO / 67** and **App entries A:BG / 59** unchanged.
It appends optional **P41 weight (g)** at **App bulk BY / column 77**, preserving
the existing **A:BX / 76** columns and processing older 74- and 76-column queued
rounds until an explicit upgrade. P39 BW and P40 BX weights retain their positions.
The new plant has both single-entry and bulk-care choices, with an individual
workbook page at sheet ID **202610410** and a public pot-history route.

The guarded one-time
[`alpine-spires-enrollment.mjs`](./alpine-spires-enrollment.mjs) planner updates
the roster, catalog, metadata formulas, validations, helper ranges, comparison
blocks, palette, and chart bindings together. It rejects occupied destinations,
replay, source/schema drift, and a workbook allocation that would exceed Google's
cell limit when one plant page reaches the supported full History capacity.
The pre-enrollment workbook had **68 sheets**, **190 charts**, and **129 protections**.

The plan trims only the unused **Light & humidity O:V** columns after checking
their stored cells, validations, notes, formula references, chart bindings,
anchors, and structural metadata. A fresh complete tail read found no stored
cells, validations, or notes there. Integrity's exact derived error-scan range
changes from **K1:V50189** to **K1:N50189** with the trim; other references into
the discarded tail fail the planner. This recovers **401,512** allocated cells
without shrinking the evidence spill in **A:L** or its maintained columns through
**N**. The resulting planned allocation is **18,759,587** cells; allowing a full
50,000-observation P41 page remains below the cell limit at **19,749,609** cells.

A native [pre-enrollment backup](https://docs.google.com/spreadsheets/d/1n2vsQH3fkyKDWwkT02bCbCl7VR93M5zWkTW3k6sRv2s/edit)
and a separate [disposable rehearsal copy](https://docs.google.com/spreadsheets/d/10isi_sSXw0AzTmSOtE3zCHEd2Yyv6xSAcAbiiEQfyIg/edit)
were created before structural writes. The disposable candidate is pinned to the
copy's exact workbook ID, with no production workbook ID in its uploaded source.
Native source readback matched the uploaded candidate. Its read-only trigger
audit completed successfully at **21:17 EDT on October 28** and returned **zero
triggers**, proving parser support and authorization without writing observations.
The disposable rehearsal proved the structural migration, native analytics,
single-entry retry deduplication, and combined AppSheet staging intake. Synthetic
observations were confined to that disposable copy. Its new dimension and
interval roles were installed while empty; the current-cycle and calendar roles
already had copy-only weight records. Further copy-only observations populated
the expected **2 / 1 / 1 / 1** dimension, current-cycle, calendar, and interval
series without rebinding. Private captures and rehearsal evidence remain under
the ignored `.cache/alpine-spires-enrollment/` directory.

### October 29 production promotion

The final merged source commit
`5cefc8b0073538d98db282644884ca98ff89d4f0` passed all five configured push
workflows and all eight check runs, including SonarCloud, before production
writes. The Pages run **40814783679** also completed successfully. The reviewed
source's native rehearsal includes the corrected Dashboard row: P41 links to
tracker and baseline row **40**, while its local formulas use Dashboard row **45**.

The existing five-minute trigger was paused reversibly by changing its handler
to the pure HTML `doGet` function, preserving its owner, Head deployment, timer,
and notification settings. Its next `doGet` execution completed successfully;
no queued observations were processed during the migration. A fresh native
[production backup](https://docs.google.com/spreadsheets/d/1lLDSQ0RXjX1jgW3Cs3N1epCFaQCMrO_3M_sTIc6pCwo/edit)
was created after the verified pause. Its **42,655 stored canonical, staging,
and RO cells and notes** matched the freshly captured production ranges exactly.

The complete native source/metadata/cell precondition digest matched again
immediately before the write. The migration applied **116 preparation requests**
and **6,719 reviewed value cells**, compressed losslessly into **863 requests**.
Only the new App bulk **BY** header was written in intake data; the original
**A:BX** values remained exact. Native `refreshGardenAnalytics` completed at
**00:21:14 EDT**, publishing **Ready**, all **39** model IDs, and P41 setup **1**
after the values were applied. The execution took about **26 seconds** including
native service waits; its internal diagnostic stages totaled **7.695 seconds**.

The post-migration preservation audit passed **567 checks**. Production retained
all **2,060 observations**, **2,060 unique Observation IDs**, **1,686 Request ID
groups**, and **169 History cell notes**, with exact stored values, formulas,
notes, and request grouping. The first **76 App bulk columns**, App entries, and
RO entries remained exact. Existing validation was preserved except the reviewed
App entries plant selector expansion to 39 IDs; new BY cells are empty and retain
the positive-weight validation. The result has **69 sheets**, **194 charts**,
**130 protections**, the original relative sheet order and all **190 original
chart IDs and positions**. All **396** captured new P41 destination cells matched
the reviewed plan; Dashboard, tracker, and Baselines agree on P41 / #15 and its
empty starting weight. No synthetic production observations were added.

The final **34 chart requests** comprised **32 `updateChartSpec` requests**, one
`deleteEmbeddedObject`, and one `addChart`: 29 reviewed existing-chart updates,
three new P41 role updates, and replacement of only the newly duplicated P41
interval role while retaining its new chart ID **1443159195**. All 190
pre-enrollment chart IDs were retained. This deliberate recreation replaces the
clone's P40 helper domain with the complete reviewed P41 **DL domain / DM
series** and alternative text, retaining its position and border. The disposable
rehearsal verified this replacement method; it does not establish that an
`updateChartSpec` request alone would fail. Their request SHA-256 is
`58b64b118bda0b12d9e962446f2870f8459d3f9908873c25adf7bb50a968a0ac`.
Native readback preserved all existing chart styles and bindings, allowing only
Google's matching deprecated `color` alias beside `colorStyle.rgbColor` and RGB
float serialization. Numeric validation readback omits the dropdown-only
`showCustomUi` flag; its condition and strictness remain exact.

P41 has no observations, so Google omits its empty chart series and left-axis
options in the returned metadata. Its domains and positions match the submitted
P41 specs; this is the same native behavior demonstrated by the disposable
empty-to-populated test above. This receipt records that limitation rather than
claiming full production series readback. No fabricated records or styling
trigger were introduced.

Immutable **122** was created from the exact reviewed source and the existing
deployment was updated in place at **00:27:57 EDT on October 29**. A separate
read-only verification confirmed matching maintained, Head, and immutable source
bytes, with aggregate source SHA-256
`471a7f8b5b238b5536fbe714b3d9fe0dbf995867bb1fed844e25fe23805342be`.
The existing phone URL, workbook binding, manifest, OAuth scopes, execution
identity, and access settings were preserved.

AppSheet **1.100137** was saved and confirmed after a fresh editor reload,
with **77 physical App bulk fields / 78 attributes including RowNumber**.
The original 77 attributes remain exact; P41 is an optional positive Decimal
with two decimal places, shown for Weigh and Water + weigh and hidden for Water.
Bulk Log retains the original 65 fields and appends P41 after P40 before Notes,
for 66 fields. The 39-weight round validator, natural label order through #15,
and portrait revision **04ba0f600720e5a8** were saved together. Regeneration's
Round action enum order and optional Mist validation changes were restored to
their captured definitions before the final save.
All ten AppSheet table modes were rechecked: the eight canonical/helper tables
remain `READ_ONLY`, and the two staging tables remain `ADDS_AND_UPDATES`.
At **00:34:42 EDT**, the same existing trigger was restored to
`processQueuedAppSheetEntries`, with **Head / every five minutes / owner Me /
daily failure notifications** unchanged. The saved trigger list contained exactly
one trigger; no duplicate or installer-created replacement was introduced.
Its first restored scheduled `processQueuedAppSheetEntries` execution started
at **00:39:34 EDT** and completed in **32.755 seconds** on Head. A fresh native
read after that execution again matched all **42,655** original canonical,
staging, and RO stored cells and notes, retaining **2,060 observations** and
**1,686 request groups** with no synthetic production records.

The unchanged phone URL displayed **Connected · Logger 5.40.0**, native analytics
**Ready**, and **2,060 History records**. Its single picker selected **P41 / #15**
with the nursery-labelled taxon, setup 1, an unrecorded pot, manual care, and no
invented weight or watering. Bulk care contained **39 actual plant checkboxes**,
including P41. The freshly synced AppSheet client displayed P41 / #15, **No log**,
empty weight/dimension values, and the new rose-colored schematic portrait.
Its inspected Bulk Log form showed **39** blank weight fields for Weigh and
Water + weigh, and **zero** weight fields for Water. P41 appeared after P40
before Notes; the inspection draft was canceled and discarded without saving.

Published-feed checks had a separate transport limitation. Windows `curl`
downloaded the public History CSV with **HTTP 200**, **2,060 records**, and
**zero P41 observations**. Node and browser History reads timed out, and the
public P41 history page showed its honest unavailable/Refresh state. The
published tracker CSV GET timed out after **35 seconds** despite a successful
header request. These checks do not establish browser availability of both
published feeds. The authenticated native workbook, phone logger, and AppSheet
checks above succeeded; no shared fetch behavior or additional retry loop was
introduced to hide the published-feed limitation.

### October 29 published-feed follow-up

A separate read-only browser investigation obtained **HTTP 200 for both published
feeds at 05:28:15 UTC**, without changing repository code or workbook sharing.
The page accepted the CSV pair and correctly showed no P41 observations. On a
fresh reload, the tracker again returned HTTP 200 and parsed to **39 rows and
36 columns**, including P41 / #15, while History exceeded the existing
**20-second** deadline. The page retained the earlier successful pair and its
original read time, explicitly labeling the failed refresh. It did not combine
partial responses or present the saved data as fresh.

Bounded stable, timestamp-busted, and smaller-range requests reproduced a quick
HTTP 307 followed by a stalled published download. Removing the freshness
parameter or narrowing the range was not an established repair. Anonymous
original-workbook export and query alternatives returned HTTP 401; no private
access or sharing setting was changed. The successful browser History body was
not retained for a full recount, so the complete 2,060-record count above remains
the earlier independent download's result, not a new browser-count claim.

These observations establish intermittent availability along the published-CSV
download path, with the exact upstream cause unestablished. They do not establish
a deterministic client defect or permanent recovery. The existing saved-pair
fallback and freshness warning behaved correctly. No runtime change, longer
timeout, automatic retry loop, proxy, or alternate editable ledger was added.

## October 24 owner setup clarifications and searchable placement map

The maintained 5.39.6 source incorporates the owner's October 24 clarification
of the current P31/P32, P37, and P38 media without changing canonical History.
P31/P32's completed repots and kitchen move were reported as about two weeks
earlier; no exact event timestamp or new setup number is invented. Their current
eight-inch pot descriptions and approximate 70% greenhouse houseplant mix /
30% perlite are retained as owner reports. P39/P40 and P32's next repots remain
October 25 plans.

Baselines R uses the P31/P32 and P38 owner reports only as setup-1 fallbacks
when no medium is recorded in that setup. P37's pure Molly's Succulent Mix
clarification applies only in setup 2 when the selected medium is missing or
the original numeric/text `6`. A different recorded medium takes precedence,
and later setups cannot inherit these clarifications. The original ledger
value is preserved. No watering, misting, weight, or exact repot time is
fabricated from the narrative reports.

The guarded 25-cell workbook plan updates twelve Plant tracker metadata cells,
nine Containers setup notes, and four Baselines R formulas. It preserves the
existing P35/P36 product-source hyperlinks. Only `userEnteredValue` is written;
History, staging, setup numbers, formats, notes, validations, protections, chart
specifications, and tab properties remain outside the write set. The maintained
container notes supply the same wording for the website and live catalog.

The website's placement map now renders inline SVG text, with all 38 canonical
container portraits and complete plant names. Browser Find and text selection
can use the visible map text. Downloaded SVG/PNG files embed the same artwork
and local definitions; no external images are required. Artwork is validated
at build time, and imported observation text is escaped. This website work
does not synchronize or rewrite logger artwork.

The local logger suite passed **1,924 tests** across 48 files, retaining **99.58%
statement**, **98.39% branch**, **100% function**, and **99.8% line** coverage.
The first run encountered an existing installation-test timeout while several
heavy checks ran concurrently; the full rerun passed with unchanged timeouts
and gates. The placement and shared-navigation browser suites passed 22
scenarios. Native Google Sheets evaluation passed 16 additional medium cases,
including numeric/text `6`, removed records, substantive recorded media, and
later setups. The disposable copy applied exactly 25 reviewed cells; all other
captured stored cells, notes, and validations matched. Sheets automatically
pruned series and their axes from eleven copied empty/error charts, including
after exact-spec restoration. This copy-only effect is recorded separately;
the production comparison permits no chart-specification changes.

The already-authorized disposable script parsed the reviewed 5.39.6 source and
completed its read-only probe at **19:51:20 EDT on October 24**. The current-pot
reader took **27,078 ms**; bootstrap took **9,450 ms**, returned **5.39.6**, and
included **38 plants**. These are observed timings. The script used the explicit
copied workbook ID; no production observations, installers, or trigger changes
were involved.

Production **5.39.6 / immutable version 121** was promoted at **20:09:58 EDT on
October 24, 2026** (**00:09:58 UTC on October 25**) using reviewed commit
`de029c341b60a74bfe5a7421438761445971af40`. Its logger coverage, Pages build and
Chromium tests, SonarCloud, Socket, Gitleaks, and TruffleHog checks passed before
the logger deployment. [Pages run 40144966830](https://github.com/Nick2bad4u/Gardening/actions/runs/40144966830)
deployed the new map; its live inline SVG, browser Find result, kitchen labels,
and retained quarantine labels were verified publicly.

The existing deployment and phone URL were retained. The update returned
version 121, while the immediate unqualified deployment GET returned stale
version 120. A fresh partial-response read confirmed 121, and both live HEAD
and immutable-version source matched the reviewed files. No deployment write
was repeated.

A [native Drive backup](https://docs.google.com/spreadsheets/d/1BLK539mBKYPWu3TZ_6ehlT63MpAj1xyF5jsyspb1j9s/edit)
was created at **20:00:25 EDT**. Fresh production preconditions passed immediately
before the **20:12:10 EDT** 25-cell batch. The **20:13:34 EDT** readback matched
exactly those 25 values/formulas, with no other captured differences beyond the
existing analytics-cache timestamp. It preserved **2,022 observations**, **2,022
unique observation IDs**, **1,652 request groups**, **38 saved staging rows**,
an empty bulk intake, **68 sheets**, and all **190 chart specifications**.
Captured canonical/staging and RO cells, notes, validations, protections, sheet
properties, and conditional formatting matched.

Native Baselines results showed the two qualified greenhouse-mix estimates,
P37's pure Molly's Succulent Mix clarification, and P38's qualified layer
description. P39/P40 current medium remained `Not recorded`. Integrity reported
zero formula, identity, and retry errors; the existing 18
uncalibrated plants and one setup without an anchor remain evidence gaps.

The live phone logger displayed **Connected · Logger 5.39.6** with calculations
ready and a fresh **20:13 EDT** data timestamp. Version 121 `doGet` completed in
**1.476 s** at **20:12:25 EDT**. The initial bootstrap took **34.879 s** and briefly
left the client on its clearly labeled saved list; a read-only refresh at
**20:13:45 EDT** completed bootstrap in **13.576 s** and recent History in
**9.652 s**. These timings are observations, not latency guarantees. The
**20:10:42 EDT** scheduled queue run completed in **12.783 s** after deployment.
The existing single five-minute `processQueuedAppSheetEntries` trigger was
retained. No production observations, installers, AppSheet configuration edits,
or trigger changes were used.

## October 24 collection-record reconciliation

The 5.39.5 update resolves the current pot description from active Repot records
in the current setup before using static inventory metadata. Initial pot-size
seeds apply only to setup 1. Repot save preparation uses that same lookup for the
previous-pot description; ordinary and bulk care saves retain their existing
single full-history read under the writer lock.

Baselines F follows the same current-setup Repot lookup. Baselines R preserves
the documented approximate 80% Molly's Succulent Mix / 20% perlite owner estimate
for P23–P28 in setup 1 when no current-setup medium is recorded. Later setups
cannot inherit that estimate. P37's recorded medium value `6` remains unresolved.

The guarded `collection-record-reconciliation.mjs` planner applies reviewed
single-cell values and formulas after checking the workbook, headers, IDs,
member-container bindings, original values, and notes. Its 96-cell October 24
plan covers Plant tracker metadata, Containers, Container members, and the
38 Baselines F formulas plus six R fallbacks. Only `userEnteredValue` is written;
canonical History, staging, setup numbers, formatting, validations, and notes
are outside the write set. Fresh native reads and a Drive backup are required
before the production batch. Do not run an installer or whole-workbook refresh
for this reconciliation.

The profile and catalog updates incorporate existing P29/P30/P37 Repot records,
P23–P28 acquisition details, P38's dated desk placement, and P39/P40's confirmed
purchase and owner-reported RO watering. Planned repots remain plans. The latter
watering remains descriptive metadata because no exact event time was supplied;
the reconciliation does not fabricate a canonical observation.

Local validation passed 1,888 logger tests with 99.58% statement coverage,
including metadata-drift/replay guards and ordinary/bulk History-read counts.
Apps Script, build, and test type checks, relevant lint, website build/check,
formatting, and both secret scans passed. Independent review found no remaining
correctness issue.

The native rehearsal completed on October 24 at 16:06 EDT. Exactly 96 reviewed
cells changed; the checked History, staging, RO refill data, formulas, notes,
validations, sheet properties, and conditional formatting otherwise matched.
All 2,022 observation rows and 38 saved staging rows remained intact. Native
formula results matched the known pot sizes and medium estimates, and Integrity
reported zero formula or identity errors. An already-authorized disposable
script project read the new workbook copy using its explicit copied workbook ID;
the current-pot reader took 13,605 ms and bootstrap took 10,785 ms for 38 plants.
These are observed timings, not latency guarantees. No synthetic observations,
installers, or trigger changes were used.

Production **5.39.5 / immutable version 120** was deployed at **20:25 UTC on
October 24, 2026**, updating the existing deployment in place and retaining the
phone URL. Production source and immutable-version files matched reviewed
commit `e4a3268fc01154c67315b821c6ffdd8106f3fc38`. That commit passed Pages,
logger coverage, SonarCloud, Socket, Gitleaks, and TruffleHog checks before
deployment; the updated P30 profile was also verified on the published site.

A [native Drive backup](https://docs.google.com/spreadsheets/d/1_Ng-7fGgLYWrkpjg0k6EAeIdxyHUmRhx8J3TsvUalT8/edit)
was created at **20:09:42 UTC**. Fresh production reads immediately preceded
the 96-cell batch. The **20:27:09 UTC** readback matched all 96 intended values
and formulas with no other captured differences: **2,022 observations**, **2,022
unique observation IDs**, **1,652 request groups**, **38 saved staging rows**,
an empty bulk intake, **68 sheets**, and **190 charts** were preserved. Checked
canonical/staging cells, RO records, formulas, notes, validations, protections,
chart specifications, tab properties, and conditional formatting matched.

Native Baselines results showed P29's recorded `4.25 round, 4.25 deep`, P30's
`7 inch shallow` / setup 3 / `Molly's Mix only`, P37's `4.5 inch round 4.25 inch
high` / setup 2, and the six qualified medium estimates. P37's medium `6` and
other unknowns remain unchanged. Integrity reported zero formula, identity,
retry, projection, and required-anchor errors. Its 18 uncalibrated plants and
one setup without a watering/repot anchor remain evidence gaps, not migration
failures or instructions to water.

A fresh phone-logger load displayed **Connected · Logger 5.39.5**, and selecting
P37 showed its recorded current pot and setup 2. Version 120 `doGet` started
at **16:28:19 EDT** and completed in **0.904 s**; `getWebAppBootstrap` started at **16:28:23 EDT**
and completed in **14.927 s**. Exactly one five-minute
`processQueuedAppSheetEntries` trigger remained installed; its **16:25:42 EDT**
run completed in **51.944 s**. No production observations, installers, AppSheet
configuration edits, or trigger changes were used for this reconciliation.

## October 24 scheduled-run diagnostics

The October 23 **05:50:42 EDT** `processQueuedAppSheetEntries` execution timed out
after **361.049 seconds**. Its Cloud log recorded only the execution-limit error,
so the slow operation could not be identified. On October 24, the latest 50
scheduled runs all completed in **5.176–33.350 seconds**. The live workbook had
2,022 observation rows, no identity/retry/projection/formula errors, all 38
App entries marked Saved, no bulk intake, and Ready analytics. These are dated
diagnostic observations, not a guarantee against future service delays.

The **5.39.4** diagnostic update was deployed on October 24.
It adds correlated progress records before potentially slow stages, stage
completion timings, and total queue runtime including analytics. A hard timeout
may prevent completion and error handlers from running; the last started stage
without a completion record is the investigation starting point, not proof that
Google's service caused the delay. Structured timing records contain stage names,
timings, statuses, and summary counts rather than observation contents.

Inspect **Apps Script → Executions → processQueuedAppSheetEntries → Cloud logs**.
Use the run ID to group records when executions overlap. Compare the final total
duration with Google's execution duration, allowing for platform startup and log
delivery overhead. Keep the existing five-minute trigger and eight-minute
analytics freshness guard; this update adds diagnostics without changing intake,
retry handling, snapshot publication, or care decisions.

Each timing record has `runId`, `stage`, `status`, `elapsedMs` (since the run
started), and `stageElapsedMs`. The final `summary` retains intake counts and adds
analytics status, reuse status, input-row extent, and payload bytes. `historyRows`
is the analytics input range's row extent, which can include formula-bearing or
empty rows; it is not the number of saved observations. A normal cached run may
skip the detailed analytics stages. Stage failures omit raw error text from the
new diagnostic records, and failures to emit stage logs do not change the
underlying operation's result or exception.

Local validation passed **1,876 logger tests** with **99.58% statement coverage**,
including deterministic total-duration, stage-order/correlation, privacy,
logging-failure, and preparation-failure checks. Apps Script, build, and test
type checks, source checks, applicable lint, formatting, and secret scans passed.
An independent review found no remaining issue after the preparation-failure
regression was corrected.

The native disposable-copy rehearsal completed at **10:49:01 EDT on October 24**.
It emitted one correlated run with **17,136 ms total runtime**, including
**4,576 ms reading analytics inputs**, **896 ms publishing**, and **65 ms flushing**.
The final analytics status was Ready. Native before/after reads exactly preserved
History and both staging tables, including formulas, notes, and validations;
only the expected calculation metadata changed in the checked auxiliary ranges.
No synthetic observations, installers, or trigger changes were used.

Source commit **a147408** passed logger coverage, website/browser checks and
Pages deployment, SonarCloud, Socket, and both secret scans. A
[native backup](https://docs.google.com/spreadsheets/d/1Yu-p5v2YJj_x7wuVJQ4fMNkuOEibm1VJfT7ZNaCT38w/edit)
was created at **10:55:42 EDT**. Fresh production/backup reads matched all 2,022
observation rows, 1,652 request groups, 38 saved staging rows, empty bulk intake,
and the checked formulas, notes, validations, and auxiliary ranges.

The existing deployment was updated in place at **11:01:28 EDT**, using immutable
version **119**. The first immediate read returned the prior deployment source;
a fresh read at **11:01:42 EDT** verified HEAD and immutable source exactly against
the reviewed commit. No deployment write was repeated. The unchanged phone URL
connected as **Logger 5.39.4**. Native after-deployment reads preserved every
checked observation and staging cell, with no new observations; only the expected
Workbook calculations refresh timestamp changed. Integrity showed zero identity,
retry, projection, and formula errors. The existing 18 uncalibrated plants and
one setup without an anchor remain observation needs, not deployment errors.

The existing singleton five-minute trigger completed its **11:05:42 EDT** run
in **5.239 seconds** according to Apps Script. Its new records shared run ID
`6005e07e-24e0-47d8-9f84-5b3fd682855f` and measured **3,846 ms total application
runtime**: workbook opening **386 ms**, single intake **1,165 ms**, bulk intake
**1,949 ms**, and analytics freshness **336 ms**. The summary correctly reported
zero intake and Ready analytics with `analyticsSkipped: true`; the previous
snapshot was still fresh. The disposable rehearsal above verified the full
analytics path. Version 119 `doGet` and bootstrap also completed in
**1.188 / 9.675 seconds**, respectively. These are observed runs, not latency
guarantees.

The dependency audit retained development-only findings in the existing npm
tree. No npm runtime packages ship in the three-file Apps Script artifact.
The relevant development paths use maintained fixtures and explicit endpoints;
this diagnostic rollout did not change dependencies or expose a development
server. The audit findings remain dependency-maintenance work, rather than a
claim that the development tree is vulnerability-free.

## October 23 toolbar spacing and button feedback

The maintained **5.39.3** client gives Refresh, Recalculate, and History capacity
consistent spacing and distributes spare room across the controls. Longer labels
wrap the toolbar onto another row on narrow screens. Recalculate has a calculator
icon that stays visible during requests and after success or failure.

Enabled buttons show an immediate pressed treatment and a brief activation flash
after touch or keyboard activation. Refresh and Recalculate also show a busy
treatment while waiting for Google. Reduced-motion preferences retain the color
feedback without movement or icon animation. This is a client presentation change;
the server change is limited to the version marker.

The reviewed source commit
[`834155c`](https://github.com/Nick2bad4u/Gardening/commit/834155c16c255146448c790fe651d69c4bc350b4)
passed logger coverage, SonarCloud/SonarQube, Socket, both secret scans, and
[Pages/browser checks](https://github.com/Nick2bad4u/Gardening/actions/runs/40024660635)
before promotion. Local validation passed **1,872 logger tests** with **99.58%
statement coverage**, **158 logger browser cases** across Chromium/MS Edge and
the mobile project, type checks, source/site checks, builds, and applicable lint,
formatting, and secret checks. The browser cases verify touch and keyboard
feedback, reduced motion, disabled controls, icon preservation through request
outcomes, and warning-label containment at 320 px. Both themes were inspected at
390 px. Browser actions used synthetic local fixtures.

A native Drive backup was created at **21:10:19.615 UTC on October 23, 2026**.
Fresh native snapshots immediately before deployment matched that backup across
all **2,022 observations and unique IDs**, **1,652 request groups**, **38 App entries
rows**, and **0 App bulk rows**. Canonical and staging values, formulas, notes,
validations, sheet properties, and the bounded auxiliary ranges were preserved.
The backup comparison allowed only the expected derived calculation timestamp
change. The after-deployment comparison found no changed cells or appended rows
in those checked ranges. Integrity reported no identity, retry, projection, or
formula errors; the existing 18 uncalibrated plants and one setup without an
anchor remained observation needs.

The existing deployment was updated to immutable **118** at **21:25:33.862 UTC**.
The immediate readback briefly returned version 117; no mutation was repeated.
A fresh read at **21:26:31 UTC** verified maintained, Head, and immutable source
parity, with the same deployment URL and access entry points. A fresh page load
displayed **Connected · Logger 5.39.3**, the calculator icon, and the balanced
toolbar in both phone themes without horizontal overflow. Refresh visibly used
its busy treatment while waiting for Google.

The existing single **five-minute** `processQueuedAppSheetEntries` trigger was
verified without editing it. Its **17:25:42 EDT** post-deployment run completed in
**11.779 seconds**. Version 118 `doGet` at **17:27:43 EDT** and bootstrap at
**17:27:46 EDT** completed in **0.922** and **12.906 seconds**, respectively. A
manual Refresh also completed through version 118. No installers, trigger
reinstallation, schema migration, or synthetic production observations were used.

## October 23 empty-draft recovery fix

The maintained **5.39.2** client distinguishes unfinished entry content from
plant selections and form preferences. Selecting a plant or bulk pots alone no
longer creates a recoverable draft. Reloading ignores older empty selection-only
snapshots while preserving real measurements, notes, and deliberate event choices.
Cleared fields and event choices retained after a successful save do not create a
new draft by themselves. Resuming an action-only draft treats those actions as
intentional unfinished care, preserving them through subsequent form clicks and
reloads. Pending-save recovery and queued observations keep their existing
protections. Ambiguous older action-only records remain recoverable; clearly
empty older records are ignored without deleting their stored snapshots.

The reviewed source commit
[`5d7421e`](https://github.com/Nick2bad4u/Gardening/commit/5d7421e597bb818852ff10a0c5a2c4afd73fe523)
passed logger coverage, SonarCloud/SonarQube, Socket, both secret scans, and
[Pages/browser checks](https://github.com/Nick2bad4u/Gardening/actions/runs/40017129081)
before promotion. **1,872 logger tests** passed with **99.58% statement coverage**.
The local **152-case** logger suite passed in Chromium/MS Edge and the mobile
project, including selection-only navigation, save/clear/reload, real resumed
actions, and cross-tab preservation. CI passed **244 Chromium route/tool cases**
and **59 Storybook browser tests**. Type, source, site, lint, formatting, and secret
checks passed. Browser save/recovery tests used synthetic local fixtures.

A native Drive backup was created at **20:21:15.742 UTC on October 23, 2026**.
Native snapshots at **20:23:08 UTC** and **20:26:34 UTC** preserved all **2,022
observations and unique IDs**, **1,652 request groups**, **38 App entries** rows,
and the empty App bulk table. Captured values, formulas, notes, validations, and
sheet properties matched; no observations or derived-cell changes appeared during
the deployment interval. Integrity reported zero missing/duplicate observation
IDs, missing retry IDs, calculation-anchor errors, and formula errors.

Immutable **version 117** was created at **20:25:08.257 UTC** and the existing
deployment updated at **20:25:09.729 UTC**. The immediate post-promotion read
briefly returned previous source, so the verification guard stopped. Fresh
read-only audits at **20:25:50 UTC** and **20:26:12 UTC** confirmed the reviewed
source matched Head and immutable version 117. No write was repeated. The workbook
binding, deployment URL, access settings, and scopes remained unchanged.

The live client showed **Connected · Logger 5.39.2**. Reloading automatically hid
the existing empty-draft indicator while keeping P40 and the Table picker selected.
Switching to P39 and back to P40, then reloading, left the banner hidden. Both
390 px themes had no horizontal overflow; the original dark theme and browser
size were restored. No Discard action, synthetic observation, or manual
recalculation was used in production. Version 117 `doGet` at **16:27:22 EDT**
completed in **0.893 s**, followed by bootstrap at **16:27:25 EDT** in **13.844 s**.
The existing singleton five-minute queue trigger was verified; its post-deployment
**16:25:42 EDT** execution completed in **6.503 s**.

## October 23 compact status toolbar

The maintained **5.39.1** client places Refresh, Recalculate, and the History SVG
with its capacity percentage in one compact toolbar. Calculation details expand
on tap to show the full status, exact last confirmed calculation time, and History
row counts. Pending requests and failure or unconfirmed outcomes reveal their
messages automatically. Capacity warnings remain visible. The server change is
the logger version only; workbook schema, calculation behavior, and AppSheet are
unchanged. At 320 px, long capacity warnings wrap without overlapping Recalculate.

The reviewed source commit
[`3db7ebd`](https://github.com/Nick2bad4u/Gardening/commit/3db7ebd3fc6591941b31bdba3f7299b8e91b7546)
passed logger coverage, SonarCloud, secret scans, and
[Pages/browser checks](https://github.com/Nick2bad4u/Gardening/actions/runs/40008788204)
before production promotion. Local validation passed **1,862 logger tests** with
**99.58% statement coverage**, full type checks, logger/site checks, and applicable
lint/format checks. The complete **134-case** Chromium/MS Edge and mobile logger
suite passed before the final warning-wrap adjustment; **48 focused cases** passed
after it, including the new 320/390 px warning regressions. The final CI browser
suite passed **241 cases**. Browser scenarios used synthetic fixtures.

A fresh native Drive backup was created at **19:08:09.792 UTC on October 23, 2026**.
Native connector snapshots at **19:20:44 UTC** and **19:22:11 UTC** preserved all
**2,022 observations and unique IDs**, **1,652 request groups**, **38 App entries**
rows, and the empty App bulk table. Captured values, formulas, notes, validations,
and sheet properties matched, with no appended observation or derived-cell change
during the deployment interval. Integrity reported zero missing/duplicate IDs,
zero missing retry IDs, zero calculation-anchor errors, and zero formula errors.
The existing uncalibrated-plant and missing-anchor counts remain observation tasks.

Immutable **version 116** was created at **19:21:41.572 UTC**; the existing
deployment was updated at **19:21:43.067 UTC**. Source readback matched the reviewed
commit, Head, and immutable version, preserving the workbook binding, web-app URL,
scopes, and access settings. The live client showed **Connected · Logger 5.39.1**,
retained its existing unsent P40 draft and Table selection, and displayed all three
controls in one **44 px** row in both phone themes without horizontal overflow.
The region from the mode tabs to Choose plant decreased from **291 px to 131 px**.
Tapping the History SVG opened the exact **2,022 / 50,000** count and calculation
timestamp; collapsing it restored the compact view. No synthetic observation or
manual recalculation was sent to production.

Version 116 `doGet` at **15:22:13 EDT** completed in **1.505 s**, followed by
bootstrap at **15:22:17 EDT** in **13.629 s**. Exactly one five-minute
`processQueuedAppSheetEntries` trigger was verified; its post-deployment
**15:25:42 EDT** execution completed in **7.558 s**. Private before/after snapshots,
native backup metadata, and mutation receipts remain under the ignored
`.cache/logger-status-toolbar/` directory.

## October 23 table picker

The maintained **5.39.0** client adds **Table** beside List and Labels in both
single-plant and Bulk care pickers. Each remembers its own view. The 24 lettered
pots use the maintained front-table positions, with the window/back row at the
top. Numbered pots keep natural label order below the grid. Filters preserve
empty table positions, and switching views retains selections and form entries.

The bulk audit verified all 12 shared actions, including Mist, Move, Environment,
Propagate, and Inspect, in the existing client, server, and staging contract.
Leaf VPD, Temperature, Light, and Humidity remain individual measurements; no
new event or workbook/AppSheet column is needed. The server change is the logger
version only.

The reviewed source commit
[`dc8726d`](https://github.com/Nick2bad4u/Gardening/commit/dc8726d91e3a6c25c76a1a1ab595e868e37bc050)
passed logger coverage, SonarCloud, secret scans, and
[Pages/browser checks](https://github.com/Nick2bad4u/Gardening/actions/runs/39998049456)
before production promotion. Local validation passed **1,861 logger tests** with
**99.58% statement coverage**, the logger checker, full type checks, applicable
lint/format checks, and **130 Chromium/MS Edge and mobile browser cases**. Four
focused phone cases passed again after the final badge adjustment. Tests used
synthetic browser fixtures; no synthetic observation was sent to production.

A native Drive backup was created at **17:49:16.844 UTC on October 23, 2026**.
Fresh connector snapshots before and after deployment preserved **2,022
observations and unique IDs**, **1,652 request groups**, all **38 App entries**
rows, and the empty App bulk table. Pre-existing values, formulas, notes,
validations, and captured sheet properties matched; no canonical row was
appended during the release. Integrity reported zero missing/duplicate IDs,
zero missing retry IDs, zero calculation-anchor errors, and zero formula errors.
Uncalibrated plants and a setup without an anchor remain observation tasks.

Immutable **version 115** was created at **18:04:19.717 UTC** and promoted on the
existing deployment at **18:04:21.333 UTC**. Readback
matched maintained source, Head, and immutable source; the workbook binding,
web-app URL, scopes, and access settings were unchanged. The live client showed
**Connected · Logger 5.39.0**, retained its existing unsent draft, and remembered
both Table preferences after reload. Both pickers showed 24 positioned lettered
pots followed by 14 numbered pots. Phone checks in both themes had no horizontal
overflow. The existing single **five-minute `processQueuedAppSheetEntries`**
trigger remained in place; its **14:05:42 EDT** execution completed in **10.21 s**.
The post-deployment web app and bootstrap executions also completed successfully.

Private native snapshots and mutation receipts remain under the ignored
`.cache/logger-table-layout/` directory. The deployment used the existing Apps
Script access; workbook readback used the connected Drive tools because the
local Apps Script credential did not have Sheets API access.

## October 22 houseplant production rollout

The owner authorized publication after the disposable rehearsal. The earlier
[preflight backup](https://docs.google.com/spreadsheets/d/1P4ofc9W2d172Na0N8Yfh2vnReetUb2vP02A1n23w_-g/edit)
was retained. After pausing the queue, a separate native
[immediate pre-migration backup](https://docs.google.com/spreadsheets/d/1_QtILeCWqRG6FARdMe5AETqfgfqOJrNTEUN4SZ1NqCo/edit)
established the baseline for the guarded P39/P40 enrollment; its receipt is
`production-20261022-paused-backup.json`. Production now has **38 containers**,
**76 App bulk columns**, and **190 reviewed charts**, retaining the existing
50,000-observation capacity. The final comparison preserved **all 1,996 original
observations and unique IDs**, including their values, notes, and validations;
the captured History tail remained blank and RO data matched exactly. No
synthetic observation was submitted to production.

Logger **5.38.0 / immutable version 114** was created at **04:18:55.359 UTC on
October 22, 2026**, and the existing deployment was updated at **04:19:06.248
UTC**. Final deployment verification completed at **04:23:21 UTC**. The existing
web-app URL, OAuth scopes, and access settings were preserved.
[PR #27](https://github.com/Nick2bad4u/Gardening/pull/27) and its
Pages checks passed. The final source had **2,246 passing unit tests** and a
subsequent **50-test Storybook pass**; the earlier rehearsal receipt retains
its separate coverage measurement and known Pester limitation.

The AppSheet update adds two optional positive Decimal weight fields, with two
decimal places and visibility for Weigh/Water + weigh. Bulk Log places P39/P40
after P38 and before Notes; round validation includes both new fields. Portraits
use the new private revision and roster, natural label order adds #13/#14, and
the two reference-image entries use the published collection JPGs. Independent
saved-definition comparison detected regeneration changes to the Round action
enum order and optional Mist validation; both original settings were restored
before the final save. A fresh read at **04:27 UTC** confirmed **AppSheet
1.100135**. The comparison accounted for all **460 original definition entries**;
changes were limited to the three reviewed Plant tracker formulas, Round
validation, two new columns, and Bulk Log ordering. The Mist validator differs
only by a leading `=` normalization. Canonical/analytics tables remain
`READ_ONLY`, and staging remains `ADDS_AND_UPDATES`.

The live phone reported **Connected · Logger 5.38.0**, displayed all **38
labels**, including **#13/P39** and **#14/P40**, and showed the correct manual
care with no invented records. Both new pots appeared in bulk choices. Immutable
version 114 `doGet` completed at **04:27:07 UTC** in **0.868 seconds**, followed
by bootstrap at **04:27:10 UTC** in **13.008 seconds**. The Head queue completed
at **04:15:42**, **04:20:42**, and **04:25:42 UTC**, taking **6.231**, **15.563**,
and **7.408 seconds** respectively. Exactly **one five-minute
`processQueuedAppSheetEntries` trigger** was restored and verified.

Fresh AppSheet sync and visual checks at **04:30–04:31 UTC** confirmed version
**1.100135**, the correct #13/#14 plant cards, blank weight/dimension values,
and **No log**. Both revisioned portraits loaded at **150 px** natural width.
Bulk Log showed blank optional P39/P40 inputs immediately after P38 and before
Notes for **Weigh** and **Water + weigh**, and hid both for **Water**. No values
were entered or observations submitted; **Cancel → Discard** returned to Plants.
A fresh trigger UI inspection confirmed exactly one **Minutes timer / Every
5 minutes** trigger; its dialog was canceled without changes.

## October 21 houseplant enrollment and rehearsal

The **2026-10-21** maintained **5.38.0** change adds two separate houseplant pots:

| Pot | Label | Collection record | Nursery identity                                         |
| --- | ----- | ----------------- | -------------------------------------------------------- |
| P39 | #13   | Houseplant-06     | _Fittonia albivenis_, Network News™ Nightly™             |
| P40 | #14   | Houseplant-07     | _Peperomia obtusifolia_, Savory Delights™ Spice is Nice™ |

The maintained roster contains **38 containers**, `P01`–`P32` and `P35`–`P40`.
Neither plant replaces P31's variegated peperomia or P38's terrarium. Nursery
identifications and unverified cultivar details remain qualified in the
[P39 profile](../../docs/plants/houseplants/fittonia-albivenis-nightly.md) and
[P40 profile](../../docs/plants/houseplants/peperomia-obtusifolia-spice-is-nice.md).

History remains **67 columns, A:BO**, with **50,000 observation slots**, and App
entries remains **59 columns, A:BG**. App bulk appends **BW `P39 weight (g)`** and
**BX `P40 weight (g)`**, becoming **76 columns, A:BX**. All preceding A:BV fields,
staging rows, request IDs, and retries retain their meaning. The bridge continues
to accept the existing **74-column** staging schema during the deliberate upgrade;
the new columns require the native migration and AppSheet schema update.

P39 and P40 accept measured weights, watering observations, dimensions, and
history charts. Their manual-care policy withholds dry-weight references,
dry-down rates, calibration and plateau prompts, forecasts, and model-fit outputs,
including when older cached payloads are displayed. Fittonia guidance is to keep
the mix lightly moist with drainage; Peperomia guidance allows partial drying
with drainage checks. Neither receives a cactus-style dry endpoint or fixed
watering date. Aggregate calibration and forecast indicators exclude these two
ineligible pots while the tracked-container count remains 38.

The native [backup](https://docs.google.com/spreadsheets/d/1uRq028ORH056OdSI8L5R6SouA-PWMzsh_r8Rk7-JNaU/edit)
and separate [disposable rehearsal workbook](https://docs.google.com/spreadsheets/d/1dEixMcxJzLk5F2Q1SzbGMfCECdyoP31SlSW7svVVxU0/edit)
retain the **1,996 existing observations**. Synthetic save/retry/bulk scenarios
belong only in that disposable copy. The guarded
[`houseplant-enrollment.mjs`](./houseplant-enrollment.mjs) planner relocates the
old **Plant color data rows 5002:6023** comparison area to hidden,
warning-protected **Plant comparisons**, sized **1,568 rows × 6 columns**. It
retargets the affected chart sources while preserving existing chart IDs and
the full History capacity; this is not a ledger truncation.

All 38 revised AppSheet portraits have been uploaded and hash-verified in the
private [GardenPlantPortraits-e668e7d001d12f24 folder](https://drive.google.com/drive/folders/1ALGTMfieYLTx63RJ6eFLIyOfFSNcepq6).
The folder remains owner-only. The October 22 production receipt above records
the subsequent AppSheet expression update and its verification status.

**Disposable rehearsal receipt, October 21, 2026 (Eastern):** native integration
of logger **5.38.0** passed the **38-container** roster, **76-column** bulk queue,
legacy **74-column** parsing, single/bulk Weigh saves, idempotent retries, and
conflicting-retry rejection. Those scenarios added four synthetic Weigh rows;
six further Water/Measure fixtures exercised both dimensions and a completed
**three-day watering interval**. The copy then held **2,006 unique Observation
IDs**, comprising **1,996 original observations** and **10 synthetic records**
with consistent request/save grouping. Final comparison confirmed **39,713
original entered History/header cells unchanged**, along with the captured
**rows 2008:2500** tail. Staging matched the prior runtime snapshot; against the
original baseline, differences were limited to the expected enrollment headers
and rules plus **12 App bulk row-2 runtime values**. Captured App entries and
the complete **RO A1:T1000** range remained unchanged. The original History
notes and data-validation baseline was not captured; no historical metadata
equality is claimed for those fields.

The full **38-page** presentation refresh reached the **360-second** execution
limit at **00:27:23 UTC on October 22**, having started at **00:21:23 UTC**.
A four-page P37–P40 attempt also timed out (**00:27:48–00:33:49 UTC**), as did
the subsequent two-page attempt. P39's page body completed in **176.802 seconds**
within that failed pair. These batch sizes are not a usable fallback, and no
full-refresh headroom is established.

The maintained fallback now exposes separate
`refreshGardenWorkbookPage37()`, `refreshGardenWorkbookPage38()`,
`refreshGardenWorkbookPage39()`, and `refreshGardenWorkbookPage40()` commands.
The single P40 invocation succeeded in **178.891 seconds**, including **176.796
seconds** in the page body and **181.109 seconds** remaining before the execution
limit. This measures one page invocation, not an entire collection refresh or
daily trigger quota. Bootstrap passed in **13.714 seconds**, returning **75,384
bytes** and **38 pots**. The focused enrollment path uses the guarded native
planner and analytics; its latest refresh reached **Ready at 00:53:20 UTC**,
with calculated timestamp **00:53:13.465 UTC**.

The final strict guard passed with all **38 roster entries**, Ready analytics,
matching new-pot setups, and a shared-clock/snapshot age of **7.292 seconds**.
Ten old model charts had lost conditional metadata when analytics became more
than 15 minutes stale; their original models were populated. After fresh
analytics and repair, independent readback matched **all 18 requested complete
chart specifications**, preserved **all 190 chart IDs and positions**, and
confirmed **172 untargeted charts exactly unchanged**. The guard now rejects
stale analytics before chart finalization. The temporary authorized rehearsal
runner was removed by restoring the original **24 script files**, followed by
exact readback. Final receipts are `rehearsal-final-chart-guard-receipt.json`,
`rehearsal-final-chart-review-receipt.json`,
`authorized-rehearsal-exact24-restore.json`, and
`rehearsal-final-preservation-receipt.json` in the ignored rehearsal records.

Final source validation passed **2,246 unit tests across 71 files**. The preceding
**1,850-test / 47-file logger coverage run** reported **99.58% statements,
98.56% branches, 100% functions, and 99.8% lines**; that coverage measurement
preceded the final migration-guard additions. **19 Storybook stories** and
**16 desktop/mobile/theme route checks** passed. The site build contains **219
pages, 49 profiles, and 38 pots**. These are scoped results: the photo-publication
Pester suite still has **one pre-existing failure**, so this is not an all-checks
pass or a production-release receipt.

This is the disposable rehearsal receipt. The October 22 production receipt
above records the separately authorized live migration and deployment; synthetic
rehearsal rows are not production observations.

## Maintained 5.37.0 capacity and mobile display update

The **5.37.0 / immutable version 112** rollout added **50,000 observation slots**
in History rows **2:50001**. The guarded workbook migration and matching deployment
are complete at the existing mobile URL. Native readback and both recalculation
controls passed; the dated production receipt below records the preserved ledger,
trigger, and calculation checks. Corresponding source and website publication are
tracked in [PR #25](https://github.com/Nick2bad4u/Gardening/pull/25).

The **October 18 disposable-copy rehearsal** allocated **18,371,651 cells across
64 sheets** after removing its temporary probes. All **1,882 original History
records** and **961 numeric History N results** were preserved. Reference values
calculated locally with the unchanged model algorithms were written only to the
copy: native **Integrity E4:H14** then showed Pass/Info throughout (**F5 = 0**),
with no errors in the four captured output anchors. A native cached-setup mismatch
probe hid the old Baselines guidance and showed **Waiting for refresh** on the
cycle explorer. That rehearsal ended at derived setup **1** and **Workbook
calculations I2 = Awaiting native refresh**. All three chart repair requests were
accepted; the P29/P30 watering series persisted. The later October 20 native
refresh restored selected-cycle chart **907202610** to the exact planned
**38 series**, including its left axis and original position, without another
chart repair. P38 dimension series remain legitimately empty because no
height/width observations exist; this is independent of refresh readiness.

Native custom-function trials hit argument transport and execution limits, so
the maintained implementation computes the four derived snapshots with ordinary
Apps Script. Authorized native refreshes have now completed on the copy with
both the original ledger and a synthetic 50,000-record environment scenario.
The environment scenario published successfully but failed the daily
trigger-runtime gate. The later representative full-scale scenario passed its
runtime and quota checks, and the copy was restored before production migration.
The environment-heavy workload remains outside the verified daily quota envelope;
the dated verification below retains that limitation alongside the completed rollout.

One save may create several observation rows. The writer preflights the whole
batch before appending or changing setup state; already-confirmed request retries
need no new slots. Full History views, evidence tables, calculations, and
descriptive summaries use the complete ledger. Chart helpers display the latest
**4,999 relevant points**, in chronological order. Cycle comparisons select points
by absolute observation time before aligning elapsed days. Watering summaries
retain all completed gaps, including older intervals outside the chart window.

**Dry-down models**, cycle comparison in **Workbook analytics A:D**,
**Environment data A:L**, and recorded locations in **Environment data W:AA**
are calculated together from the complete ledger. The existing five-minute
AppSheet queue trigger refreshes them; **Garden logger → Recalculate workbook**
provides an explicit refresh. A five-minute trigger is a refresh attempt cadence,
not an immediate recalculation guarantee. The model algorithm and all-history
correction context are retained. Ordinary formulas continue to project the
results into Baselines, Dashboard, plant pages, and AppSheet.

**Workbook calculations H2:K2** records the last successful calculation time,
refresh state, calculated cycle plant ID, and pot setup. The four snapshots and
their successful metadata publish in one atomic Sheets update. During computation,
the preceding snapshot keeps its existing status and timestamp; the execution
lease prevents overlapping refreshes. This avoids an intermediate status write
that would trigger another workbook recalculation. Failed refreshes
retain the preceding results and successful timestamp, with **Refresh failed**
status. The cycle explorer hides cached series and role labels until their
calculated plant/setup match the selection, the state is **Ready**, and the
timestamp is no more than 15 minutes behind the shared clock. Its visible status
distinguishes **Waiting for refresh** and **Refresh failed**; the mobile action
shows its own in-progress state while its request is running.
Integrity checks include the snapshot state, freshness, headers, and selected
identity; a saved observation and a refreshed analytics snapshot are distinct.

Direct dry-down model consumers in Baselines, Dashboard, and insights also
require **Ready**, a valid calculation timestamp within 15 minutes, and a cached
model pot setup matching the current **Baselines T** value. After Repot, a failed
refresh, or stale calculations, they withhold cached dry anchors and model-based
guidance until a matching successful refresh is available.

The hidden **History anchors** helper groups raw Water/Repot anchors by plant and
pot setup, then uses binary searches for the latest anchor at or before each
observation. Conservative type/error guards retain the original History N
formula for atypical inputs; zero-anchor and blank-weight behavior are unchanged.
The migration replaces only captured existing **N** formulas, leaving **M/O** and
recorded observations intact, and does not prefill 50,000 N formulas. The helper
uses **50,002 rows × 9 columns**; the migrated **65-sheet** workbook allocates
**18,821,669 cells**, or **19,811,691** including worst-case single-plant page
growth. Integrity checks its exact canonical formulas and ownership labels.

Plant-page history still starts at **A141** under **A140:L140**. Each page keeps a
minimum of **5,139 rows** and grows with its actual observation count, through
**row 50,140** if all 50,000 observations belong to one pot. Keep the full history
spill unobstructed; do not allocate 50,000 rows to every wide chart helper or
every plant page. The three plant weight/dimension chart bindings extend through
row **5,011**, covering their header and 4,999 plotted rows.

[`history-capacity-config.mjs`](history-capacity-config.mjs) defines the Node-side
limits, mirrored by the bound logger. The guarded
[`history-capacity.mjs`](history-capacity.mjs) planner extends maintained formula
inputs, full projections, and chart bindings while preserving recorded data and
chart identities. Before production changes, create a native Drive backup,
capture fresh formulas and full metadata, review total cell allocation, and
rehearse on a disposable workbook/script copy. Recheck captured preconditions
immediately before applying preparation, formulas, then chart specifications.
Verify the full-history summaries and bounded charts before enabling the larger
save limit with the matching snapshot refresh and plant-page allocator. Keep
historical migration planners at their original explicit bounds.

The publisher rejects an encoded snapshot request above **40,000,000 UTF-8
bytes** before publication. Verify representative full-scale native refresh
duration and payload size before release; passing local calculation tests or
staying below the payload guard does not establish native runtime.

The mobile capacity line becomes **History · 4% used**, with exact counts and
last-refresh context retained in its tooltip and screen-reader label.
**<1%** and **>99%** avoid misleading rounding near the boundaries; a full ledger
and unavailable capacity have explicit labels. Both single-plant and bulk Mist
target options gain decorative icons while retaining their labels and values.

### Manual workbook recalculation

**Garden logger → Recalculate workbook**, the Dashboard button, and the mobile
logger's **Recalculate workbook** control call the same calculation action.
The action recomputes the four derived analytics snapshots from History and
refreshes the shared calculation clock. Dependent native formulas and charts
then update through Google Sheets. It does not rebuild workbook presentation or
rewrite observations and pending entries.

The mobile control reports progress, a confirmed calculation time, another
refresh already running, or a failure. It preserves unfinished entries and the
last successful timestamp. A lost response is reported as unconfirmed; it does
not automatically repeat the request. The existing **Refresh** control still
reloads summaries without initiating workbook recalculation.

The server uses a short script-lock-protected lease shared by menu, mobile, and
scheduled calls. The lock is released before reading and calculating History,
so a recalculation does not hold the observation writer's lock. The lease
expires after eight minutes if an execution terminates unexpectedly.

The Dashboard drawing is assigned to `recalculateGardenWorkbook` without
parentheses. Google executes an assigned drawing only in a desktop browser;
use the mobile logger's control on a phone. See
[Google's menu and drawing documentation](https://developers.google.com/apps-script/guides/menus).

### October 20–21 candidate verification

The released logger includes the capacity expansion, compact mobile
capacity display, Mist icons, Dashboard 90-day formula source, and manual
recalculation controls. Initial local verification passed **2,069 unit tests** and
**52 Chromium/Edge logger browser tests** across light/dark themes and six widths.
The final local logger run passed **1,824 tests across 46 files**, with **99.80%
line**, **99.58% statement**, **98.53% branch**, and **100% function coverage**.
Type checks, the Pages build, generated-site checks, and secret checks also
passed. Commit **735f5c8** also passed CI, Codecov, and Sonar checks. Native workbook
execution was verified separately as recorded below.

Two calculation paths now reuse indexed results while retaining the existing
model rules. For a 50,000-record single-plant fixture, complete cycle output was
identical and local calculation time fell from **6,258 ms to 80 ms**. A
50,000-record correction chain resolved in **82 ms**, with full local analytics
in **284 ms**. Independent review compared 3,000 malformed lineage graphs and
3,000 mixed/tied cycle histories with the preceding implementations; all outputs
matched. These are Node measurements, not Apps Script timings.

The candidate's three deployment files were uploaded to the existing disposable
bound script and read back exactly. Its Dashboard drawing is assigned to
`recalculateGardenWorkbook`, and Google authorization for the copy is complete.
The first ordinary native refresh of its **1,882 original observations** reached
**Ready** in **35.731 seconds**. Before/after hashes of History, App entries, and
App bulk matched, and the copy had **zero installed triggers**. The successful
snapshot restored the selected-cycle chart after its gated-empty state; captured
P27 consumers matched the materialized model, and Integrity remained Pass/Info
with **F5 = 0**. A subsequent native profile using the date-formatting improvement
and one atomic publication completed in **10.510 seconds**.

The **October 21 environment scenario** populated the disposable copy with
**50,000 synthetic observations**. The initial native refresh reached **Ready** in
**78.013 seconds**, publishing **26,129,765 UTF-8 bytes**. The subsequent reader
and publisher improvements below reduce this cost while preserving the outputs.

At **01:02 UTC on October 21**, the maintained paired Sheets reader read the
50,000-record environment ledger in **8.724 seconds**, with the complete native
read/calculation comparison taking **11.191 seconds**. All four output hashes
matched the native reference exactly. Separate native in-memory 50,000-record
trials at **01:08 UTC** calculated the concentrated single-plant scenario in
**1.240 seconds** (**1.728 seconds** including generation and serialization), and
the correction chain in **1.723 seconds** (**2.485 seconds** total). Those trials
exclude Sheets reads, publication, queue intake, and dependent formulas.

The compressed `CellData` publisher completed the native environment refresh in
**26.527 seconds**, including **10.995 seconds** for the Sheets publication call.
Its payload was **12,281,158 bytes**, down from approximately **26.13 MB**. Native
readback at **01:25 UTC** matched all four output matrices exactly in values,
types, and hashes across their complete allocated output ranges, including
unused cells remaining blank. The shared clock, dependent formula, timestamp
format, and Ready metadata checks all passed. Compression preserves the
`CellData` publication contract; the rejected RAW-values alternative lost
formatting and left dependent results stale.

The maintained scheduler now requires a Ready snapshot to be at least eight
minutes old before its scheduled refresh, so analytics normally refresh every
ten minutes while queue intake continues every five minutes. Manual recalculation
remains immediate, and the existing 15-minute freshness gate is unchanged.
The complete native environment queue run took **46.304 seconds**; the intervening
run that skipped analytics took **3.011 seconds**. Repeating that pair projects
**118.356 minutes per day**, which **fails the environment scenario's daily
trigger-runtime gate**. A separate maintained refresh profile took **36.853
seconds**, including **9.616 seconds** reading, **0.968 seconds** calculating, and
**19.935 seconds** publishing, confirming variable large-write cost. A successful
publication is not evidence of sufficient daily quota headroom.

At **01:40:41 UTC**, restoration after the environment scenario matched all
**335,000 original values** and **335,000 formats**; **45,001 tail-row formats**
matched and **3,015,067 tail cells** were empty. The **1,882 unique observations**
and **1,536 request groups** had zero mismatches. Native **P31/P38** checks also
verified the repaired **Insights A231** model notes, then restored selector P27.

The representative **50,000-record** mixed scenario exercised real **History M:O**
formulas. After the grouped-anchor change, all **100,000 N/O values** matched the
independent raw-anchor reference exactly in **21.698 seconds**. The complete
maintained scheduled handler reached Ready in **21.232 seconds**, publishing
**6,139,527 bytes**, with
calculation timestamp **02:27:11.381 UTC**. The intervening queue run took
**3.710 seconds** and retained that calculation timestamp. Both runs preserved
the staging tables and the **50,000 History records**. At 144 refresh/skip pairs
per day, this projects **59.8608 minutes** of the **90-minute daily trigger
budget**, leaving **30.1392 minutes (33.488%)** for other trigger work. This passes
the representative runtime gate; the environment-heavy limitation above remains.
All six native clock, formula, timestamp-format, metadata, and Ready-state checks
passed at **02:32 UTC**.

A [fresh production backup](https://docs.google.com/spreadsheets/d/1p2RuXP0boaESO-DmxIBtDpnjkhi-lyutpod8Y02QB6Y/edit)
was created at approximately **02:28 UTC on October 21**. After exact copy
restoration and fresh production preflight, the migration applied **61
preparation**, **5,773 formula**, and **153 chart requests**. A large chart batch
timed out without saving; fresh readback identified the remaining **152** requests,
which were applied in batches of 10 and then 20. Production now has **65 sheets**,
**182 charts**, and **50,001 History rows**. Its hidden anchor index contains
**194 anchors across 54 plant/setup groups**.

Production **5.37.0 / immutable version 112** retains the existing deployment URL.
All three deployed files matched commit **735f5c8**. The ledger retains **1,996
unique observations** and **1,632 request groups**, distinct from the copy's
**1,882 original observations**. All **3,992 native N/O results** matched before
and after, including **1,025 numeric results in each column**. All **3,015,067
stored cells** in History rows **5001:50001** remained empty. Comparison of
**266,014 captured stored cells** passed with zero mismatches. The metadata
comparison accounts for native protection/color serialization; a separate native
witness confirmed that P38's omitted height/width chart series have no measured
values.

Both the Dashboard drawing assigned to `recalculateGardenWorkbook` and the actual
mobile **Recalculate workbook** control succeeded. The mobile logger showed
**Connected · 5.37.0** and a successful calculation at **03:15:52 UTC on October
21** (**11:15:52 p.m. on October 20, America/New_York**). Native calculation metadata
was **Ready**, and Integrity showed **F5 = 0** with passing checks. The drawing
execution completed in **8.227 seconds** and the mobile execution in **12.049
seconds**. The production trigger screen showed exactly one Head
`processQueuedAppSheetEntries` trigger every five minutes; scheduled runs at
**03:13:57** and **03:18:57 UTC** completed in **17.496** and **7.426 seconds**.
The production workbook migration and logger deployment are complete.
Corresponding source and website publication are tracked in
[PR #25](https://github.com/Nick2bad4u/Gardening/pull/25).

The October 20 dependency audit found no production dependencies and no
production audit findings. The full development-tooling audit reported 58
package findings from three underlying advisories. Accepted residuals are
limited to the reviewed tooling inputs:

- [`braces` 3.0.3](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm) has no
  patched release; the reviewed tools do not receive attacker-controlled nested
  brace patterns.
- [`basic-ftp` 5.3.1](https://github.com/advisories/GHSA-c475-qrg2-pj4r) is
  reachable through FTP-hosted proxy configuration, which is absent from this
  repository and the inspected proxy environment. Its parent requires the
  affected major version.
- [KaTeX 0.16.47](https://github.com/advisories/GHSA-238p-pmpm-9mq7) is confined
  to Markdown lint tooling. The site does not render math with KaTeX, and the
  advisory also requires existing prototype pollution.

Reassess these residuals if inputs, proxy configuration, dependencies, or site
rendering change. Do not use a forceful dependency update to bypass review.

### October 21 maintenance verification

Logger **5.37.1 / immutable version 113** was deployed at **04:20:49 UTC on
October 21, 2026**, preserving the existing URL, access settings, and three-file
deployment. Fresh API reads matched both Head and the immutable version to
source commit **5632d5a**. The behavior-preserving cleanup in
[PR #26](https://github.com/Nick2bad4u/Gardening/pull/26) simplified paired-cell
validation, UTF-8 counting, and formula construction. Its PR checks passed;
main-branch Sonar analysis of merge **4bedf51** passed with **16 total findings**,
including **5 critical** and **7 major**, under the unchanged quality gate.
The final local logger suite passed **1,824 tests** with **98.56% branch coverage**.

Fresh before/after comparison preserved all entered values and formulas across
**468,000 cell positions** in **History A1:BO5000**, **App entries A1:BG1000**, and
**App bulk A1:BV1000**, including implied blank cells. All **1,996 unique
observations** and **1,632 request groups** matched, with **zero mismatches**.
No observations were submitted during verification. The capacity migration's
separate tail, formatting, chart, and native formula checks above remain its
structural verification record.

The actual Dashboard button completed in **10.584 seconds** and the mobile
button in **9.169 seconds**. The phone confirmed **Connected · Logger 5.37.1**;
its calculation succeeded at **04:24:53 UTC**, and native metadata read back
**Ready**, **P27**, setup **1**, with **Integrity F5 = 0**. Anchor guards remained
TRUE, with **194 anchors / 54 groups**. Existing Action rows still describe
**24 uncalibrated plants** and **one current setup without an anchor**; these are
observation gaps, not formula errors. Both phone themes fit the 390-pixel test
viewport without horizontal overflow.

The single five-minute queue trigger remains unchanged. Its **04:23:57 UTC**
execution completed in **5.142 seconds**. Google marked the first mobile
bootstrap request Unknown after **60.573 seconds**; one read-only retry succeeded
in **13.517 seconds**. The automatic summary refresh after recalculation completed
in **79.389 seconds**, beyond the client's delayed-response notice. Recalculation
itself was confirmed independently; startup/summary latency remains variable.

## Maintained 5.36.0 logger and import improvements

The maintained source adds **Leaf VPD**, ordinary form-draft recovery, coordinated
queue access across tabs, a History capacity guard, and independent Integrity
checks for missing calculations and identity coverage. The sensor workbook gains
a repeatable read-only import planner. The [October 17 rollout receipt](#october-17-leaf-vpd-and-logger-reliability-rollout)
confirms the deployed logger, schema, and independent Integrity checks.

**Leaf VPD** replaces Support among new single-plant choices, keeping the grid at 21. Mobile bulk has 12 shared-care choices; AppSheet bulk has 14 actions including
its weighing modes. Existing Support history, queued requests, retries, and
corrections retain their original fields and behavior. Leaf VPD is single-plant
only and does not imply watering, a weight, or a pot-setup change. The history
filter has 23 options: All events, 21 current events, and legacy Support.

History and History view append **BI:BO**, reaching **67 columns (A:BO)**. App
entries appends **BA:BG**, reaching **59 (A:BG)**; App bulk stays **74 (A:BV)**.
The seven fields preserve leaf temperature and entry unit, paired air temperature
and entry unit, paired relative humidity, leaf VPD in kPa, and its source. The
[AppSheet contract](../../docs/appsheet-companion.md#maintained-5360-leaf-vpd-contract)
lists their exact headers. The [action guide](../../docs/logger-actions.md#leaf-vpd-and-leaf-temperature)
explains Device, Calculated, and leaf-temperature-only entries, the cited equation,
and the difference between an instrument reading and a calculation. Never fill
paired air/humidity context from an unrelated earlier sensor observation.

Ordinary single-plant and bulk forms retain local drafts with explicit **Resume
draft / Discard draft** controls; pending-save recovery takes priority. Drafts
are neither queued observations nor proof of a saved record. Queue mutations
reload the latest stored queue under an exclusive Web Lock, held through sending
or reconciliation. Another tab gets a retry explanation rather than overwriting
newer state. If locks are unavailable or denied, queue reads and Save now remain
available while queue mutations are disabled. Storage events and tab focus refresh
the displayed queue. No queue editor or Undo action is added.

At the 5.36.0 release, the ledger supported **4,999 observation slots** in rows
**2:5000**. The [5.37.0 capacity update](#maintained-5370-capacity-and-mobile-display-update)
above records the completed expansion to **50,000 slots**.

[`workbook-integrity.mjs`](workbook-integrity.mjs) adds **Integrity E4:H14**:
required formula anchors, canonical/projected observation-ID coverage, active
plant-ID coverage across derived summaries, and History capacity. The Dashboard
links cover **A4:H21** and count all 27 maintained statuses; a missing status shows
**Checks unavailable**. Formula-error counts remain separate: an empty or deleted
formula must not masquerade as zero errors. The guarded planner requires fresh
captured cells, native rehearsal, and verified calculated outputs before a live
write; it is not a blanket workbook refresh.

The [sensor import runbook](SENSOR-IMPORT.md#repeatable-native-workbook-plan)
describes verified original archives, complete hourly reconstruction, native
precondition checks, no-op detection, one-batch requests, and uncertain-write
reconciliation. Its Node commands never call Google write APIs. Sensor samples
remain in Garden Sensor History, outside the plant-care ledger and phone queue.

## Maintained 5.35.0 care-event update

This is the original care-event contract; the 5.36.0 extension above replaces
Support for new choices while retaining its stored fields and historical use.

The maintained source adds **Mist, Move, Temperature, Environment, Propagate,
and Support**, making 21 single-plant choices in seven rows of three. Save and
queue controls sit above Details; compact history includes the plant portrait
beside the event icon, and chooser descriptions are shorter. See the
[action guide](../../docs/logger-actions.md) for field choices and examples.
The [October 16 rollout receipt](#october-16-care-event-rollout) records the
verified production deployment and workbook preservation checks.

History and History view extend from **A:AS to A:BH (60 columns)**. App entries
extends from **A:AK to A:AZ (52)**, and App bulk from **A:BJ to A:BV (74)**.
The [AppSheet contract](../../docs/appsheet-companion.md#maintained-5350-care-event-contract)
lists every appended field. Existing columns, rows, retry IDs, corrections, and
formula positions remain intact. Temperature accepts Air or Soil and C/F;
History stores Celsius plus target and entry unit. Temperature, Humidity, and
Light remain individual observations. The other five new actions support
shared Bulk care when the same details apply to each selected pot.

No new event implies Water, Weigh, or a pot-setup reset. Mist does not alter
watering dates or wet anchors. Move supplies the latest recorded location from
active history. Support or propagation that changes the weighed assembly needs
an explicit Repot event to start a fresh setup. Corrections, activity history,
filters, and CSV exports retain all six events and their own fields.

[`care-events-migration.mjs`](care-events-migration.mjs) guards the native schema
and environmental-view extension. The reviewed 36-container plan has **54
preparation requests, 55 formula requests, and four chart requests**; generate
and inspect the plan against fresh captured state rather than assuming those
counts authorize a write. Rehearse on a native workbook/script copy after a
backup, apply preparation and formulas before charts, and verify calculated
results. Native column appends inherit the previous column's validation; the
planner clears validation only in the newly appended care ranges before applying
all 18 field-validation rules used by the installers, including temperature
minimums and target/unit choices. Existing-column validations stay intact. The [migration procedure](WORKBOOK-ANALYTICS.md#care-events-and-temperature-extension)
covers the footprint and preservation checks.

The retained **Light & humidity** tab adds separate air/soil latest values and
dates, latest recorded location/date, and four temperature charts: two collection
comparisons and two selected-plant plots. Existing chart identities and positions
are preserved. The website uses one temperature chart with separate Air and Soil
series, alongside all six new events in activity/history/export views. These
read-only views do not add another observation input or change watering formulas.

## October 17 Leaf VPD and logger reliability rollout

Logger **5.36.0 / immutable version 111** was published at **08:17:40.506 UTC on
October 17, 2026**, preserving the production URL, access settings, and three-file
bundle. Its normalized bundle SHA-256 is
`ee4ac9c9b90cc147b72b81a1017d5e6406a179b9085e7c33fd616d7563f6ab5c`.
PR **24** merged as **`6d5429417e542b7c47fe2783e1b3dc3c90d46e01`** after all pull-request
checks passed, including Sonar, Codecov patch coverage, website, and security checks.

The native Leaf VPD migration applied **40 requests at 08:15:01.449 UTC**;
the independent Integrity extension applied **13 requests at 08:16:28.310 UTC**.
History/History view now have **67 columns**, App entries **59**, and App bulk
remains **74**. Native banding extends with the new columns. The before/after
comparison preserved all **1,880 observations and 1,880 unique IDs**, including
**1,877 active and three Removed records**, and retained the old canonical,
staging, and RO values/formulas. All **64 tabs, 182 charts, and 125 protections**
remain intact.

All **43 required formula anchors** and the independent ID-coverage checks passed.
Integrity reports **zero failed checks**, **3,119 supported History slots
remaining**, and **two pre-existing follow-up checks**. The disposable native
rehearsal preserved its 1,880 originals and added **13 synthetic rows in 11 request
groups**. Retries and rejected requests added no extra rows; deliberate formula
and identity faults were detected and restored. Testing used IDs generated by the
canonical row writer, exposing and fixing the Leaf VPD correction-ID suffix before
production deployment. No synthetic observation was submitted to production.

The signed-in production logger displays **Connected · Logger 5.36.0**, 21 action
buttons, and 23 history-filter options including legacy Support. Both Leaf VPD
modes and Fahrenheit defaults were verified, and the live calculation preview has
a status role. **AppSheet 1.100132** is saved and runnable with **70 History,
60 App entries, and 75 App bulk attributes**, including existing virtual/system
fields over the physical schema. All 11 table modes and unrelated configuration
were preserved. Its 21 single-entry and 14 bulk choices were verified; preview
forms were canceled with **zero unsynced changes**.

Version 111 `doGet` completed at **08:18:13 UTC (0.937 seconds)** and
`getWebAppBootstrap` at **08:18:21 UTC (13.562 seconds)**. The Head queue execution
completed at **08:18:57 UTC (4.619 seconds)**. Exactly **one five-minute
`processQueuedAppSheetEntries` trigger** remains installed.

Final local validation passed **1,574 logger tests**, **48 Storybook tests**, and
**394 desktop/mobile browser tests**, with 24 roster expectations rechecked.
Logger coverage was **99.55% statements, 98.35% branches, 100% functions, and
99.75% lines**. Main-branch Pages run **39016572448**, from merge **`6d54294`**,
completed both build/test and Deploy GitHub Pages jobs successfully.

Live desktop and 390-pixel phone checks passed in both themes, with no console
warnings or errors. The phone's inner width and scroll width both measured
**375 pixels**, accounting for its 15-pixel scrollbar. Keyboard Tab from paired
RH reached **Add to queue**, and the calculation preview retained its status/live
semantics. The original dark theme and default viewport were restored and the
empty verification draft cleared; no production observation was sent. Final
post-AppSheet readback again confirmed exact preservation of all 1,880 records,
old staging/RO formulas and values, 64 tabs, 182 charts, and 125 protections.

## October 16 cache-refresh patch

Logger **5.35.1 / immutable version 110** was deployed at **23:13:24.654 UTC**
on October 16, 2026, preserving the production URL. Source patch **`13beb85`**
fixes returning clients that first load a cached 15-event bootstrap: the fresh
bootstrap now rebuilds event choices and the history filter while preserving
entered values, selections, focus, and an active save. At **23:14:42 UTC**, an
independent API read verified Head and immutable version 110 against the exact
three-file bundle SHA-256
`5f200a06738e60e963bfcb2841241600e176cc336578597de720e48140ebdc7e`.
The signed-in logger displays **Connected · Logger 5.35.1**, **21 event choices**,
and **22 history-filter options**.

Version 110 `doGet` at **23:13:37 UTC** and `getWebAppBootstrap` at **23:13:40 UTC**
completed successfully; the Head queue execution at **23:13:57 UTC** also completed.
Exactly one five-minute `processQueuedAppSheetEntries` trigger remains. Desktop and
390 px phone checks passed in both themes: Save/Queue precede Details, the P35
subtitle is Shared planter, and compact history includes plant and event SVGs.
There were no app errors or horizontal overflow, and no observations were submitted.

The isolated 390 px Edge regression upgraded 15 cached choices to 21 while
retaining a 430 g entry, drafts, selections, focus, filter, and in-flight payload;
all 21 choices stayed locked until the save callback, with zero errors. All
**1,332 logger tests** passed; coverage was **99.54% statements, 98.33% branches,
100% functions, and 99.74% lines**. Main CI at **`e31b4f6`**, including Pages and
the Sonar quality gate, passed.

This client patch required no workbook migration or AppSheet configuration change;
**AppSheet 1.100129** remains current. The **23:14:10 UTC** production read retained
**1,880 observations, 1,880 unique IDs, and 1,534 request groups**, with zero Integrity
formula errors and no synthetic observations. An independent public-site check at
**23:06 UTC** read all 60 History headers and 1,880 rows: the tracker showed 36
containers, P35 showed 28 records and one Water-filter result, and absent
temperature/location evidence stayed empty. At 390 px there were no console/page
errors or horizontal overflow.

## October 16 care-event rollout

At approximately **22:31 UTC on October 16, 2026**, production logger **5.35.0**
was deployed as immutable Apps Script **version 109**, preserving the existing
phone URL and access settings. The signed-in logger reload displays
**Connected · Logger 5.35.0**. Source commit **`a6ea2c0`** supplies the deployed
three-file bundle; its verified bundle digest is
`c22ddc8f8216eb7ec12d24072a8a94bf2280807412022b62d4c53a8d0c0687a8`.

The native workbook migration followed the guarded **54 preparation / 55 formula /
4 chart** plan after a native backup and disposable-copy rehearsal. Production
History and History view now have **60 columns (A:BH)**, App entries **52 (A:AZ)**,
and App bulk **74 (A:BV)**. The earlier columns and ledger positions are preserved.
The migration installs all 18 care-field validation rules and clears inherited
validation only from newly appended care ranges before applying those rules.

Readback preserved **1,880 observations, 1,880 unique observation IDs, and 1,534
request groups**. All **64 tabs, 178 existing charts, and 125 protections** were
preserved; four temperature charts bring the total to **182**. The preservation
comparison found no unplanned value, validation, or note changes, and **Integrity
B12 reports zero formula errors**. No synthetic observation was sent to production.

All **43 native rehearsal steps** passed against the final server source. The
copy preserved its 1,880 original observations with an unchanged canonical hash
and appended **30 synthetic rows in 15 request groups**, exclusively on that copy.
Checks covered zero Celsius, 32°F conversion, a corrected −5°C reading, recorded
location, and actual queue retries without additional rows. Native evaluation
also exposed inherited last-column numeric validations; the migration now clears
new ranges before applying their own rules so text and negative temperatures
remain valid.

Native empty-to-populated chart rehearsal confirmed that Google may omit an
empty temperature series from API metadata, then restore its exact range binding
when the selected plant has readings, without rewriting the chart specification.
The existing selected Air/Soil charts also recovered their series. Some custom
series styling and left-axis title/font overrides can be lost when a chart is
created empty; inspect the appearance and reapply only the planned specification
after real readings if needed. Chart titles retain the °C unit. Empty
production temperature charts were not populated with test observations.

**AppSheet 1.100129** is saved and runnable. A fresh independent reload of its
complete normalized configuration matched the strict reviewed plan with **zero
differences**. It exposes 21 single-entry event choices and 15 bulk-round actions;
History/App entries/App bulk have **63/53/75 AppSheet attributes**, including
existing virtual/system fields over the **60/52/74 physical columns**. Existing
table modes, bindings, keys, security, and unrelated configuration are preserved.
The [AppSheet receipt](../../docs/appsheet-companion.md#october-16-care-event-rollout)
records its conditional field contract. Post-deployment trigger inspection
confirmed exactly **one Head `processQueuedAppSheetEntries` trigger**, configured
as **Minutes timer / Every 5 minutes**; the inspection dialog was canceled.
Version 109 `doGet` completed at **22:32:49 UTC (0.9 seconds)** and
`getWebAppBootstrap` at **22:32:52 UTC (15.419 seconds)**. Head queue executions
completed at **22:33:57 UTC (8.07 seconds)** and **22:38:57 UTC (4.976 seconds)**.
The native environmental and recorded-location functions also completed.

Local validation passed **1,328 logger tests, 384 browser E2E tests, and 48
Storybook tests**. The merged source passed Sonar, security, and Pages checks;
Codecov patch coverage was **100%**. The website publishes the new event activity,
structured history/CSV fields, recorded location, and separate Air/Soil series
in its temperature chart. Native Sheets retains separate collection and
selected-plant temperature charts in the existing environmental view. Public
tracker and P35 history URLs returned HTTP 200, and their served bundles matched
the tested build byte for byte.

## October 13 Inspect Integrity repair

At **17:19:25 UTC on October 13, 2026**, the two Integrity formulas were repaired
after a native Drive backup and a separate workbook-copy rehearsal. The old
condition rule allowed only `Check`, so it incorrectly flagged both valid P35
`Inspect` observations as medium leaks.

`integrity-condition.mjs` provides the guarded, one-time repair. It changes only
**Integrity B9** and the formula beneath **Critical source-row exceptions**
(**A62** at repair time). Both predicates accept `Inspect` and historical `Check`
conditions and exclude `Removed` records. Other events with a nonempty Plant
condition remain violations. The independent missing-ID, missing-status,
missing-Repot-size, missing-Weigh-mass, and missing-Check-detail checks are retained.
The summary uses `SUMPRODUCT` with the same direct comparisons as the detail
filter: native rehearsal showed that `COUNTIFS` with `"<>"` also counted an
explicit empty-string condition cell.

All ten native scenarios passed, covering valid inspections, historical
condition-only and soil-only Checks, invalid Water/Repot/Flower conditions,
Removed records, empty conditions, and a Check with no detail. The live warning
changed from **2 / Fail** to **0 / Pass**, the detailed list now reports
**No critical source-integrity violations**, and the formula-error count remains
**0**. The repair has 18 focused regression tests; all **1,271 logger tests**
passed with the existing coverage gates.

Readback confirmed that only the two formula cells changed. History retained
**1,873 observations**, **1,873 unique observation IDs**, and **1,529 request
groups** with exactly matching values and formulas. Both AppSheet staging
tables, RO records/formulas, all 64 tabs, 178 charts, and 125 protections were
preserved. No Apps Script deployment was needed; the existing deployment still
points to immutable version **108**. The native backup is named **Garden Plant
Tracker — before Inspect Integrity repair — 2026-10-13** in **Garden Plant Tracker
Backups**.

## Dashboard 90-day weight comparison

The addition went live at **04:31:34 UTC on October 11, 2026** after a native
Drive backup and workbook-copy rehearsal. The production Dashboard has 33
columns; **AF6:AG42** contains the two headers and 36 container rows. These are
native Sheet formulas, so no logger deployment or manual refresh is required.

Dashboard columns **AF:AG** add **Lowest weight in last 90 days (g)** and
**Latest minus 90-day minimum (g)** for all 36 current container allocations.
The minimum uses positive numeric Weigh observations for the current pot setup,
from the shared `Workbook calculations!E2` timestamp minus 90 days through that
timestamp, inclusive. Removed, future, estimated, invalid, and other-setup
readings are excluded. A missing eligible minimum stays blank.

The difference is the existing latest measured weight in column G minus the
minimum in AF. Positive values show grams above the minimum; an exact match
shows `0.0`. Both columns update from History and the shared calculation clock.
This historical minimum is a comparison reference, not proof of dry soil or a
watering trigger. The existing completed-cycle dry reference and difference in
H:I retain their separate meaning.

`dashboard-weight-window.mjs` provides the guarded, additive native migration.
It appends only AF:AG, matches the blue weight-column formatting, extends the
Dashboard filter and its Integrity error-scan tail, and preserves the excluded
Dashboard KPI cells that would create circular references. Rehearse on a native
copy and reread its exact preconditions immediately before applying it. The
maintained Apps Script Dashboard builder includes the same formulas for future
rebuilds. This formula-only workbook addition needs no AppSheet regeneration or
versioned phone-logger deployment. The historical installer retains its original
5,000-row bounds; the maintained formula generator uses the shared capacity
configuration for future rebuilds.

Native rehearsal covered eight formula scenarios using 28 synthetic rows on a
separate test tab in the disposable copy. It verified the inclusive cutoff,
future/Removed/estimated/invalid/other-setup exclusions, correction replacement,
blank results, fractional grams, and numeric zero differences. All 36 production
results matched an independent calculation from the then-current History records.
At verification, P01 showed **349.0 g / +14.5 g** and P02 **321.0 g / +45.0 g**.

The final migration also restored the conditional-format, banding, and collapsed
column-group boundaries that Sheets otherwise expands when appending columns,
and explicitly kept AF:AG visible. All 64 tabs, 178 charts, 125 protections,
existing Dashboard cells, staging tables, and RO entries/formulas were preserved.
History retained exactly **1,798 rows**, **1,798 unique observation IDs**, and
**1,482 request groups**, with no changed values or formulas. Integrity B12
returned **0** formula errors. At that verification the production logger was
**5.34.1 / immutable version 108**, with its single five-minute queue trigger.

## October 10 mobile heading fix

Production **5.34.1 / immutable version 108** went live at **00:35:43 UTC on
October 11, 2026** (October 10 locally), preserving the phone URL and access
settings. All three immutable source files match source commit `98c59fd`.
The signed-in logger reports **Connected · Logger 5.34.1**.

At widths of 520 px and below, the selected plant name spans the full heading
width. The portrait and progress badge use a separate wrapping row beneath the
botanical name and pot label. Long names wrap without overlapping the portrait
or Saved today / Queued badges. The existing desktop arrangement is retained.

The regression failed on the previous CSS at 390 px. After the fix, **96 browser
tests** passed across six widths, both themes, and Chromium, Firefox, WebKit,
and the mobile project. All **333 client unit tests**, focused lint, and type
checks passed. GitHub website, logger, SonarCloud, Codecov, and security checks
passed for `98c59fd`; Pages deployed that commit before the logger update.
Live 390 px checks confirmed P05 in dark mode and the longer P14 name in light
mode with no heading overlap or horizontal overflow.

A [native backup](https://docs.google.com/spreadsheets/d/1WlfjpTOq7cjlp0xpJSEXh8Ioe-gUxvr_xYtjgGoaLS0/edit)
was created before deployment. The **00:36:26 UTC** readback preserved all
**1,798 observations / unique observation IDs** and **1,482 request groups**,
with no added History rows. Canonical values matched exactly, excluding derived
M:O; staging tables and all 428 checked header, formula, and validation cells
were unchanged. The checked ranges contained no formula errors. No workbook
schema or AppSheet configuration migration was needed.

Version 108 `doGet` and `getWebAppBootstrap` executions started at **00:35:58**
and **00:36:03 UTC** and completed successfully. The Head queue processor also
completed after starting at **00:38:57 UTC**. Fresh inspection confirmed exactly
one `processQueuedAppSheetEntries` trigger, retaining **Every 5 minutes**.

## October 10 logger and environment refresh

Production **5.34.0 / immutable version 107** went live at **22:16:18 UTC** on
October 10, 2026, at the existing phone URL with unchanged access settings.
Fresh API verification confirmed all three source files against the immutable
version. The signed-in logger reports **Connected · Logger 5.34.0**.

This release refreshes the responsive logger, portrait previews, compact
History, and separate date/time controls. New Inspect entries record above-ground
condition; new Soil check entries require soil moisture only. Historical Checks,
their supported corrections, and completed retries retain their original meaning.

The workbook migration completed at **22:17:59 UTC**. It moves the Dashboard
chart to **A46**, below populated data, and adds the read-only **Light & humidity**
view with a hidden **Environment data**
helper. It provides independently dated PPFD, lux, and RH summaries, three
collection comparisons, and three selected-plant history charts. Record new light
readings at the top of the canopy with position and light-state context in Notes;
older readings retain their recorded location. No conversion or care threshold
is inferred. See the [environment chart guide](INSIGHTS-CHARTS.md#light-humidity-and-temperature-observations).

P38 remains one terrarium history. Its Houseplants overview records qualified
visual identifications and seller-listed **6.3 × 3.9 in (16 × 10 cm)** jar dimensions
without assuming their orientation or creating a repot. Completed-dry guidance
does not apply to this enclosure.

A [native backup](https://docs.google.com/spreadsheets/d/1FohsJWeiHoQ8Ghq0kKVfhTqFnrxitJl3bkIQZG7EheA/edit)
and [disposable rehearsal copy](https://docs.google.com/spreadsheets/d/1cc0I0KDKjzdwamxPaLx1-CxpgNbrY9gm0XHDvMplits/edit)
were created before the migration. The native rehearsal passed at **21:49:45 UTC**:
all **1,785 original canonical rows** were preserved, excluding only derived M:O;
13 synthetic rows in eight request groups exercised new entries, zero readings,
corrections, and historical retries. Rejected inputs and retries added no rows.
The temporary runner was restored to its exact original source at **21:51:06 UTC**.
A final read-only rehearsal at **22:07:28 UTC** compared the final environment
helper with the previous implementation on 15 focused fixtures and all 1,798
rehearsal rows. Outputs matched, no History rows changed, and the runner was
restored again at **22:07:56 UTC**. Six charts were checked with empty and populated
selections before production migration.

The production **22:18:36 UTC** readback preserved all **1,785 observations /
unique observation IDs** and **1,469 request groups**, with no additional History
rows. Canonical values matched the baseline exactly, excluding only derived M:O.
App entries, App bulk, and RO refill records were unchanged. All **117** planned
condition-formula and P38 metadata cells read back correctly, with their original
validations. Integrity checks reported no duplicate or missing observation IDs,
missing retry IDs, orphan corrections, misplaced medium values, missing required
event details, or formula errors.

The final workbook has **64 tabs and 178 charts**. All **172 original chart
specifications**, existing tab order, and protections were preserved; only the
planned Dashboard chart position changed. Six environment charts were added.
P38's three existing humidity observations populate the RH view; its latest is
**99% at October 10, 15:41** in workbook time. PPFD and lux remain blank until real
readings are recorded. An empty selected-plant chart is expected when that plant
has no matching readings; the chart guide documents native Sheets empty-series
normalization.

Version 107 `doGet` and `getWebAppBootstrap` executions started at **22:20:10** and
**22:20:14 UTC** and completed successfully. The Head queue processor also
completed successfully after starts at **22:18:57** and **22:23:57 UTC**. Fresh inspection confirmed exactly
one `processQueuedAppSheetEntries` trigger, retaining **Every 5 minutes**.
**AppSheet 1.100125** applies the same Inspect/Soil check distinction in individual
and bulk forms; see the [AppSheet companion record](../../docs/appsheet-companion.md).

Local validation included **1,228 logger tests** with **98.25% branch coverage**,
the full unit and Storybook suites, **700 passing browser tests** with four existing
browser-specific skips, and 16 focused cross-browser checks for the final P38
gallery cleanup. Site builds, type checks, lint, and secret checks passed. GitHub
website, logger, SonarCloud, Codecov, and secret-scan checks passed for source
commit `8738c2e`, and Pages deployed it successfully before the live migration.

## October 10 terrarium artwork rollout

Production logger **5.33.1 / immutable version 106** is active at the existing
phone URL. The deployment update completed at **20:07:26 UTC** on October 10, 2026. Fresh API verification confirmed the immutable source, version assignment,
unchanged URL, and unchanged access settings. The phone logger reports
**Connected · logger 5.33.1** and displays the new **P38 / #12** portrait.

The original schematic replaces the question-mark placeholder with the rounded
glass jar, broad cork lid, moss, pink-veined and pale-speckled leaves, trailing
greenery, and fern-like foliage visible in the owner's arrival photographs.
It preserves provisional plant identities and does not establish substrate
composition or plant recovery. See the [artwork source record](../../assets/artwork/ICON-SOURCES.md#terrarium-and-humidity-symbols).
Website and logger portraits use revision **f8ac927063b98a47**. Both public SVG
assets were downloaded and byte-verified against the maintained sources before
the logger deployment.

**AppSheet 1.100124** is saved with the same portrait revision. Its full saved
definition differs only in the intended portrait expression and save metadata;
table permissions and schemas are preserved. See the
[AppSheet artwork rollout](../../docs/appsheet-companion.md#october-10-terrarium-artwork-rollout).

A [native production backup](https://docs.google.com/spreadsheets/d/16qNhJAbNyjAYoOZMHD75IGyozUGFHFrNf5-Yak2jDns/edit)
preceded the update. No workbook migration, installer, or observation submission
was required. The **20:09 UTC** native readback preserved **1,785 observations /
unique observation IDs**, **1,469 request groups** including **296 multi-event
groups**, all 38 App entries rows, and the empty App bulk table. Canonical History
values matched the baseline exactly, excluding only derived M:O fields. Headers,
formulas, validations, and integrity sentinels were unchanged; no History formula
errors were found.

Successful version 106 `doGet` and `getWebAppBootstrap` executions started at
**20:08:04** and **20:08:09 UTC**. The Head queue processor started at
**20:08:57 UTC** and also completed successfully.
A fresh inspection confirmed exactly one `processQueuedAppSheetEntries` trigger
using **Minutes timer / Every 5 minutes**. The trigger was not changed.

All 58 artwork tests and 1,194 logger tests passed locally, alongside the affected
lint, type, contract, and site checks. Desktop and 390 px previews covered both
themes. GitHub website, logger, SonarCloud, Codecov, and secret-scan checks passed
for artwork commit `a696ea6`, and Pages deployed successfully.

## October 9 Inspect and Light rollout

Production logger **5.33.0 / immutable version 105** is active at the existing
phone URL. The October 9 deployment update completed at **23:11:22 UTC**; a
fresh API read verified the deployment, immutable source and unchanged access
settings. The signed-in phone logger reports **Connected · logger 5.33.0** and
shows the new Inspect and Light reading controls. The earlier dated rollout
records below retain their original facts.

The detailed writer adds **Inspect** for visual plant condition, requiring
descriptive condition with **Observed / Observed** provenance. Soil moisture
remains Check. Legacy condition-only Check observations and requests remain
valid; this change does not relabel historical events. Inspect plus Check
produces separate condition and moisture rows. Bulk Inspect uses the entered
shared condition for each selected container and requires that condition.

Canonical **Light** is displayed as **Light reading** in the phone logger. It
accepts optional request fields `ppfd` in **µmol/m²/s** and `lux` in **lux**,
requiring at least one finite nonnegative value. Zero is valid; blank is absent.
Both supplied values remain independent and are never automatically converted
by the logger. A Light row with PPFD uses **Estimated / Light app** provenance;
lux-only uses **Measured / Lux meter**. Light and Humidity are individual-entry
events, excluded from Bulk care and Bulk Log.

| Surface                            | 5.33.0 physical schema | Appended fields                                   |
| ---------------------------------- | ---------------------- | ------------------------------------------------- |
| History and read-only History view | 45 columns, A:AS       | AR: `PPFD (µmol/m²/s)`; AS: `Illuminance (lux)`   |
| App entries                        | 37 columns, A:AK       | AJ/AK: the same headers, mapped to `ppfd` / `lux` |
| App bulk                           | 62 columns, A:BJ       | Unchanged                                         |

A [native production backup](https://docs.google.com/spreadsheets/d/1HUvNS3fkpC0882T6htZFyhzDmBCScyIiPGHKAKcYN-Y/edit)
preceded the [disposable native rehearsal](https://docs.google.com/spreadsheets/d/1D1Cgd70Ze9bHutHiJRPu-lrl1wOMzgxhzRX4ELFHwk0/edit).
All 18 rehearsal phases passed, covering Inspect, mixed events, independent
PPFD/lux and zero readings, invalid values, corrections, retries, mapped
AppSheet entries, and supported bulk Inspect paths. The successful phased run
added 17 test rows in 13 request groups to the disposable copy; rejected inputs
and retries added none. All 1,782 original canonical rows were preserved,
excluding only the workbook's derived M:O fields from that comparison. The
temporary authorized runner was restored to its exact original source.

Fresh source, deployment, trigger, headers, formulas and validation reads
preceded the guarded 24-request production migration. The **23:09 UTC**
readback verified **1,782 observations / 1,782 unique observation IDs**, **1,467
request groups** including **295 multi-event groups**, and an unchanged
canonical-value digest. Existing staging values, formats, notes, validations,
protections and tab order were preserved, along with all **62 tabs and 172
charts**. No synthetic observations were submitted to production.
A second readback at **23:19 UTC** confirmed the same canonical values and
request groups, all 38 existing App entries rows and the empty App bulk table.

Post-deployment executions completed for version 105 `doGet` at **23:12:44 UTC**
and `getWebAppBootstrap` at **23:12:48 UTC**, followed by the Head queue processor
at **23:13:57 UTC**. A fresh trigger inspection confirmed exactly one
`processQueuedAppSheetEntries` trigger using **Minutes timer / Every 5 minutes**.
No trigger was reinstalled or changed. Blank live forms showed separate
Inspect condition and Light inputs, with `min="0"`, arbitrary decimal steps
and no numeric defaults. Bulk care exposed Inspect and its shared condition;
Light and Humidity remained absent.

The website and phone logger use the refreshed **P30 / #6 green bowl** and
**P37 / #11 patterned blue planter** artwork. The generated portrait set retains
36 container SVGs at revision `5a953c965a38ff05`; the private Drive originals
remain owner-only. **AppSheet 1.100123** is saved and runnable; a fresh reload
passed the configuration comparison with zero unexpected differences. Blank
Inspect, Light and Bulk Inspect forms and both updated portraits were verified
without submitting observations. See the [AppSheet rollout record](../../docs/appsheet-companion.md#october-9-inspect-and-light-rollout)
for the saved configuration and form checks.

The owner's UT383BT supplies illuminance; PPFD Meter provides the app estimate.
Use the matched light setting and record preset, light state, sensor location
and daylight context in Notes when useful. Source references checked October 9:

- [UNI-T UT383/UT383BT specifications](https://meters.uni-trend.com/product/ut383-ut383bt/) — lux/foot-candle illuminance display.
- [PPFD Meter developer listing](https://play.google.com/store/apps/details?id=com.homestudio.ppfdmeter) — UT383BT support, lux-to-PPFD conversion and settings profiles; developer claims are not calibration evidence.
- [Operator action guide](../../docs/logger-actions.md#light-readings) and [AppSheet contract](../../docs/appsheet-companion.md#october-9-inspect-and-light-rollout).

## October 9 terrarium and humidity rollout

Production logger **5.32.0** adds **P38 / #12 — Terrarium** at the owner's October 9
request. Its plant identities and photographs are pending. Open or closed
enclosure design, location, dimensions, drainage, and substrate remain unknown.
It has one container record and an explicitly empty member list, with no
invented botanical profile: **36 containers, 43 botanical catalog members,
45 active profile pages, and one historical profile**. P33/P34 remain retired.
Enrollment itself creates no observation, watering, repot, or weight reference.

The verified production append-only schema is:

| Surface                                | Physical columns | Appended field                                                             |
| -------------------------------------- | ---------------- | -------------------------------------------------------------------------- |
| History and its read-only History view | 43, A:AQ         | AQ: `Relative humidity (%)`                                                |
| App entries                            | 35, A:AI         | AI: `Relative humidity (%)`, mapped to request property `relativeHumidity` |
| App bulk                               | 62, A:BJ         | BJ: `P38 weight (g)`                                                       |

All preceding columns retain their positions and stored values. Humidity is a
separate event with a measured **0–100% RH** value; zero is valid and an absent
reading stays blank. It does not imply watering, weight, a dry/wet reference,
or a humidity target. Single observations, saved-entry corrections, History
summaries, and public CSV exports preserve the field. Humidity is not a shared
Bulk care action. P38's pending care mode suppresses weight-based watering dates
and dry/plateau/full-dry triggers while retaining actual observations.

A [native backup](https://docs.google.com/spreadsheets/d/1AFmU_ZgWYSGTOUnyfxH0VfxqJK9FzjLGVwdnvW0rbQc/edit)
and [disposable rehearsal workbook](https://docs.google.com/spreadsheets/d/16MsjAzE_vypxltr2H1295aDWGxFKv4FDGvowHR7W-NE/edit)
were retained before structural production changes. Native enrollment readback
compared **1,204,566 cells**, preserving all **168 existing chart identities**
and adding four P38 charts. The separate **17-request humidity migration**
compared **465,000 cells**; the **five-request catalog append** compared **5,201
cells**. All three phases passed, including native metadata, protected ranges,
captured formats, entered values, and formula-error checks.

The resulting workbook contains **62 tabs and 172 charts**, with **36 containers
and 43 botanical catalog members**. Its **1,781 original History records and
1,781 unique observation IDs**, **1,466 request-ID groups**, and **295 multi-event
groups** retain the same canonical record digest and exact request grouping.
Existing staging data remains preserved. P38 has no observations, measured
dimensions, weight references, or learned cycles; its calibration and readiness
say **Terrarium care pending; inspect enclosure and plant needs**. The expanded
Integrity scan reports zero formula errors.

Native-copy tests passed for mixed event saves, humidity **0 and 100**, rejected
invalid values, duplicate-free retries, correction/removal, mapped App entries,
and bootstrap/recent-history output. History's Measurement method validation
appends **Hygrometer**, preserving its prior choices; App entries' dimension
measurement methods remain unchanged. No synthetic observations were written to
production. The copy's four populated P38 charts matched the complete reviewed
specifications, including series, axes, colors, identity, and position. Empty
production charts can omit native series/axis metadata; retain the populated
copy witness and reapply the reviewed specifications after real observations
first populate a chart if Google drops its styles.

The initial production HEAD and immutable **version 103** exactly matched the
maintained **5.32.0** source. The existing phone deployment was updated in place with the
same URL and access settings. The signed-in phone check displayed **Connected ·
logger 5.32.0**, P38, and a blank Humidity input with **0–100** limits; no entry
was submitted. After the migration, the queue schedule was restored and
verified as exactly one Head `processQueuedAppSheetEntries` trigger using
**Minutes timer / Every 5 minutes**, with daily failure notifications. A
successful time-driven execution was recorded at **02:28:57 EDT** on October 9;
version 103 `doGet` and bootstrap executions followed at **02:29:59** and
**02:30:04 EDT**.

The initial postactivation readback at **06:34:03 UTC** compared **324,159 cells**,
including **94,905 original staging cells**. Its hash-bound receipt confirms the
same 1,781 observations and unique IDs, unchanged request grouping, 36 containers and 43
members; empty P38 evidence with manual care; and Integrity zero.
The published Sheet feed readback at **06:35:31 UTC** also exposed all 43 History
columns through AQ and P38 / #12 in the roster, with no P38 observations.

Portrait revision **4987bcaf5dbb7c8c** contains **36 SVGs** in
[GardenPlantPortraits-4987bcaf5dbb7c8c](https://drive.google.com/drive/folders/1X5czv8o64pc1sJQgGuwjCGHTcIt-UQhn).
Every file matches the maintained source bytes, including the generic terrarium
schematic. Prior portrait folders remain available to cached clients. The phone
logger loads the matching standalone portrait from the Pages export; the private
Drive revision serves AppSheet.

**AppSheet 1.100120 is saved and verified**, advancing the captured **1.100114**
baseline. The fresh saved-definition comparison found **zero unexpected
differences** across 296 existing attributes, three new fields, 11 schemas and
datasets, 41 controls, and five slices. The final schema has **46 / 36 / 63
attributes** for History / App entries / App bulk. All 17 existing custom
descriptions were restored after regeneration; the new humidity descriptions
use valid quoted text expressions. The editor reports **No issues found**, with
Save disabled after reload.

History remains bound read-only to canonical History (gid 1465181080), with
43 physical columns, `_RowNumber`, and two existing virtual fields. Staging
permissions, creation-only keys, retry behavior, retired-field guards, and
existing defaults remain preserved. The saved app uses portrait revision
**4987bcaf5dbb7c8c** and the P38/Humidity form changes. The signed-in P38 / #12
card displays its schematic portrait and **No log**. Detailed Log reveals a
blank Humidity input with 0–100 limits; Bulk Log displays all **36 blank weight
inputs**, ending with P38 before Notes. Both checks were discarded or canceled
without submitting observations, and no unsynced changes remained. The
[AppSheet runbook](../../docs/appsheet-companion.md#october-9-terrarium-and-humidity)
records the configuration scope and signed-in checks. Private phase captures, plans,
native-copy results, and deployment receipts remain under
`.cache/terrarium-enrollment-20261009/`.

A subsequent **5.32.1 / immutable version 104** patch replaces nested care-policy
conditions with explicit branches. Its 22 output cells matched the prior source
across **72 cases**, including the terrarium and existing manual-care plants;
all **1,123 logger tests** passed, with **99.5% statement coverage**. This
addresses the nested-condition findings exposed by the post-merge main Sonar
gate without changing observation behavior, care guidance, or workbook schema.
A [fresh native backup](https://docs.google.com/spreadsheets/d/15FHrTG0x4HqgMh6Rc47_Qch67HMKEuWyoalZgY8BsVM/edit)
was retained before deployment. HEAD and version 104 exactly match the maintained
5.32.1 source, and the existing phone URL and access settings remain unchanged.
The signed-in logger reports **Connected · logger 5.32.1**. The **07:15:39 UTC**
readback preserved canonical History and both staging tables exactly, including
all 1,781 observations, unique observation IDs, and request grouping. Captured
headers, validations, all 36 dry-down outputs, P38 summaries, and Integrity also
matched exactly. The existing five-minute queue trigger and AppSheet 1.100120
configuration were retained. Private patch receipts are under
`.cache/terrarium-care-patch-20261009/`.

Older dated sections below remain historical evidence, not the current schema.

## October 7 Arctic Ice enrollment — production verified

Logger **5.31.0** and the maintained collection now include **P37 / #11 /
Succulent-17, Echeveria ‘Arctic Ice’**. The owner bought it at Home Depot on
October 6, together with a new six-inch blue-and-white ceramic pot. The current
container, drainage, medium, completed repot, placement, and measurements remain
unrecorded. Enrollment creates no care events or wet/dry references.

The production roster has **35 active allocations: P01–P32, P35–P37**. App bulk
appends **P37 weight (g)** at **BI**, giving **61 physical columns / 62 including
AppSheet's `_RowNumber`**. Existing columns keep their positions; retired
P33/P34 fields remain blank-only. The server retains the reviewed 60-, 58-,
56-, and 54-column queue paths during migration. History remains **A:AP** and
App entries remains **A:AH**.

The source also preserves the structured Check validation recovered from the
live **5.30.2 / immutable version 101** deployment. A new Check requires plant
condition, soil moisture, or both; completed historical requests remain
idempotently replayable. The logger's P37 tests cover empty initial evidence,
separate Weigh/Measure/Photo rows, bulk mapping, and retries.

A [native backup](https://docs.google.com/spreadsheets/d/1vK45gT-xaND3dwTHZESeSyGVCZUSCxdLBTMbO8qfc2Y/edit)
and [disposable rehearsal workbook](https://docs.google.com/spreadsheets/d/1fkd42PIDfA0zJ71Svz3ZF0bnLMx522OLaCS7F8wrJ-Q/edit)
were created before structural changes. The fresh production capture contains
**60 tabs, 164 charts, 1,767 History records with 1,767 unique observation IDs,
and 1,459 request-ID groups**. P37 has no observations in that baseline.

The guarded inventory expansion extends the maintained roster, per-pot page,
chart helpers, and selectors; the separate guarded catalog append adds P37
and its botanical membership after reading back the expanded tracker. It
preserves existing observations, staged entries, chart identities, owner tab
order, and protections. Private snapshots, request plans, native-copy results,
and deployment receipts belong under `.cache/arctic-enrollment-20261007/`.
The production enrollment and separate catalog append passed native readback on
October 7. The workbook now contains **61 tabs and 168 charts**, with **35
containers and 43 botanical catalog members**. The existing 1,767 observations,
1,767 unique observation IDs, and 1,459 request groups have the same canonical
digest. Existing chart identities, tab order, protections, staging entries, and
captured formatting remain preserved; the formula-error count is zero. P37
still has no care observations, measurements, or collection photos.

The disposable native logger rehearsal confirmed separate Weigh, Measure, and
Photo records, duplicate-free retries, rejected empty Checks, and a four-day
watering interval from two explicitly synthetic test dates. A ruler measurement
also produced the expected chart values; estimated dimensions remain excluded.
The copy contains seven synthetic fixture rows; none were sent to production.

Google omits series and vertical-axis styling from empty native charts. The
copy's four populated P37 charts matched the complete planned specifications
after their styles were reapplied. Production charts remain empty until real
observations exist; reapply the corresponding reviewed specifications after
real data first populates each chart if Google has dropped its styles. Do not
add test observations or a styling trigger to production.

Production Apps Script HEAD and the existing phone deployment are verified as
**5.31.0 / immutable version 102**, with the same three maintained files,
unchanged phone URL, and unchanged permissions. The public profile, P37 pot
history, and both seed-starting guides returned HTTP 200 after the successful
Pages deployment; the published Arctic Ice portrait matches the reviewed hash.
[AppSheet 1.100114](../../docs/appsheet-companion.md#october-7-arctic-ice-enrollment)
is saved and verified, including the optional P37 bulk weight field and all
35 weight inputs in label order. Exactly one Head queue trigger remains
scheduled every five minutes.

The authenticated phone check showed **Connected · logger 5.31.0**, all 35
label buttons, and **#11 Arctic Ice / P37**. Its blank Weigh, Measure, and
Photo fields opened together with Measured / Ruler selectors and correct
guide/history links; the entry was cleared without submitting. Version 102
`doGet` and `getWebAppBootstrap` executions completed at 03:32 EDT, followed
by a successful Head queue execution at 03:33 EDT on October 7.

The final postactivation readback compared 316,925 cells, preserved all 93,906
original staging body cells, and found the 999 new P37 staging cells empty.
It reconfirmed the original History digest and request grouping, 61 bulk
columns, 35 tracker/catalog containers, 43 catalog members, empty P37 care
summaries, and zero Integrity errors. Private test observations remain confined
to the disposable native copy.

## September 24 compact correction dialog

Logger **5.30.1** makes the saved-entry correction dialog easier to use on a
phone. A short plant/event header replaces the expanded record identity;
**Entry details** retains the setup, historical label, and observation ID.
The form scrolls between a solid header and an always-visible action bar.
Shorter help text, two-row notes, and compact controls retain 44-pixel touch
targets and an accessible device-time description.

Edit, move, delete, draft recovery, and explicit confirmation keep their
existing contracts. The footer's Review button belongs to the correction
form and is disabled during loading, pending requests, and stale drafts.
Validation passed **1,052 logger tests**, including **290 client tests**;
server coverage remains **99.5% statements, 98.2% branches, 100% functions,
and 99.71% lines**. This presentation release changes no workbook schema or
server behavior and needs no installer or trigger replacement. Deployment
uses an immutable version at the existing production URL; private deployment
and live verification receipts are under `.cache/compact-correction-20260924/`.

## September 24 perlite spelling and split-rock species corrections

At the owner's request, **P36 / #10 / Succulent-16** is now recorded as
**Pleiospilos nelii**, the species printed on its Altman Plants nursery label.
No cultivar was supplied, and this remains separate from Royal Flush / P28.
The Lithops species identifications remain probable. The earlier enrollment
and dated report records below retain their historical identification wording.

A [native backup](https://docs.google.com/spreadsheets/d/1XtEwNSmQn1vH0m6jWNESL7mDaqXy7fzdThvH7-t7pQA/edit)
preceded six scoped cell corrections: `History!AH1151` changes the September 23
P36 Repot medium from “80% Molly's Succulent Mix + 20% Perlitr” to
“80% Molly's Succulent Mix + 20% perlite”; `Plant tracker!C35`, `Containers!F35`,
`Container members!B43/J43`, and `P36 Split rock!A2` use the label-supported
species without a probable qualifier. Each changed cell has a provenance note.
The medium correction flows through the existing Baselines, tracker, and
container formulas; no formula or setup boundary was changed.

Native readback confirmed only those six values and their notes changed.
All **1,191 History records**, **1,191 unique observation IDs**, and **1,057
request groups** were retained, along with the captured App entries, App bulk,
and Baselines formulas. The logger remains **5.30.0 / immutable version 99**;
this content correction requires no Apps Script or AppSheet redeployment.
Private preconditions, backup comparison, requests, and readback are under
`.cache/perlite-split-rock-20260924/`.

## September 24 saved-entry moves and deletions

Logger **5.30.0** adds **Move to another plant** and **Delete this entry** to
the saved-entry correction dialog. Both require a reason, a preview, and a
separate confirmation. A move selects the destination's label and pot setup
at the event's original time; ambiguous setup history blocks the move. A
deletion removes the event from active history and calculations while retaining
its audit records. Repot events cannot be moved or deleted through this dialog
because other observations can depend on their setup boundary. See the
[correction instructions](../../docs/logger-actions.md#saving-queues-and-corrections).

The owner-requested **September 24, 12:18 a.m. EDT Water** entry was corrected
from **P19 / #1 Shared rehab cactus planter** to **P21 / #3 Money tree** after a
[native backup](https://docs.google.com/spreadsheets/d/1uCLlHmpiJZCq5u2ub8T3kkM19ZzMCU3afeqbzGV6qP0/edit).
Only `History!B1192` and `History!L1192` changed, with provenance notes added to
those cells. The observed time, watering application, skewer note, request ID,
observation ID, and all other values were preserved. P21's last-watered date
became September 24, and P19's returned to September 4.

The full before/after comparison retained **1,191 History records and unique
observation IDs**, **1,057 request groups**, and the captured App entries and
App bulk ranges. Duplicate/missing IDs, orphan plants, and formula errors all
remained **0**. The [disposable native rehearsal](https://docs.google.com/spreadsheets/d/1JYav0Sfcl-h6FZ3MgotzecJ5u0pcXyKaMfs_oQOuRPc/edit)
then passed in Google V8: move, delete, repeat-save retries, and durable receipt
lookups preserved all original history and Baselines formulas/entered values.
Its three synthetic audit rows are all Removed; none were sent to production.

Validation passed **1,049 logger tests**, including **157 correction tests**
and **287 client tests**, plus full typechecking, lint, and the Pages build.
Logger coverage was **99.5% statements, 98.2% branches, 100% functions, and
99.71% lines**. Mobile light/dark and desktop checks exercised both confirmation
flows without horizontal overflow or JavaScript errors. Private source,
workbook, rehearsal, and deployment receipts belong under
`.cache/entry-corrections-20260924/`.

This release uses a new immutable version at the existing production phone
URL and publishes only `plant-tracker.gs`, `Index.html`, and `appsscript.json`.
History and staging schemas are unchanged; it requires no installer, AppSheet
configuration change, or replacement of the single five-minute queue trigger.

## September 23 container catalog and probable Lithops species

The production workbook now has a [Containers catalog](https://docs.google.com/spreadsheets/d/1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0/edit#gid=2026092301)
with **34 container rows** and a [Container members catalog](https://docs.google.com/spreadsheets/d/1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0/edit#gid=2026092302)
with **42 current botanical profile groups**. These reference tabs have warning
protections, frozen identifiers, filters, and links to profiles, container pages,
and the existing workbook pages. Current label, setup, medium, pot details,
watering, and weight values reference `Plant tracker`; observations still enter
through the logger or AppSheet and remain canonical in `History`.

P19, P20, P30, and P35 are the four shared containers. The P30 and P35 overview
profiles are excluded from botanical member counts. Probable _Lithops lesliei_
and probable _Lithops salicola_ now have separate profiles, **Succulent-15A and
Succulent-15B**, while retaining **P35 / #9** and one shared history. These are
photo-based working identifications, not confirmed species or counts of rooted
individuals. The owner confirmed buying both Lithops groups and P36 split rock
at **Home Depot in Howell, Michigan, on Monday, September 21, 2026**.

The [maintained planner](./container-catalog.mjs) builds both catalogs from
`normalizeContainerCatalog(await getContainers())`, the fresh native sheet
inventory, `Plant tracker!A1:AJ35` values, and the captured `Integrity!B12`
formula. It rejects existing catalog destinations, changed headers, and
inconsistent IDs or membership. Compare its returned preconditions with a fresh
read immediately before applying requests. It appends the catalogs and extends
the existing formula-error check; it does not migrate observation schemas or
write care events. Future catalog refreshes need a reviewed update plan rather
than replaying the initial creation requests.

A [native backup](https://docs.google.com/spreadsheets/d/1rBDFCPv1iC-cDNCCqhquom_1bRTZEZfepzKPs3nSGyY/edit)
preceded a [native-copy rehearsal](https://docs.google.com/spreadsheets/d/16zSo500byLSyyRfu10ZU5cqyp3-Qys1cFqpGu3VV2kQ/edit).
The production update also corrected **11 descriptive `Plant tracker` cells**:
the four shared-content descriptions, P36's qualified identification, and the
P35/P36 size, vessel details, and pot-source links. The September 23 recorded
repots establish **4.2 in round for P35** and **4 in round for P36**; older
selected-product dimensions remain purchase evidence, not replacement measured
values. Acquisition facts belong in the new catalog, while `Pot source` links
to each vessel's documented Amazon listing. No watering date, setup number,
measurement, or historical care record was changed.

**Production readback, September 23 at 21:26 UTC:** all expected catalog values
and formulas matched; the workbook has **60 tabs and 164 charts**. Every
pre-existing sheet property, chart specification/position, and protection was
preserved; the API only reordered some protection arrays. `Integrity!B12`
returned **0**. All **1,158 History records and unique observation IDs**, with
**1,024 request-ID groups**, remain unchanged, as do the captured App entries,
App bulk, and RO refill ranges. Tracker values, formulas, notes, and validation
outside the 11 reviewed cells matched the prewrite snapshot.

Logger **5.29.0 / immutable version 98** and its existing production deployment
were verified without redeployment. The trigger editor still showed exactly
one five-minute `processQueuedAppSheetEntries` trigger. AppSheet configuration
was not changed. Private snapshots, the applied request plan, and the readback
receipt are retained under `.cache/container-catalog-20260923/`. See the
[container guide](../../docs/containers.md) for the distinction between
botanical inventory IDs, P-IDs, physical labels, and pot setups.

## September 23 owner-confirmed Lithops measurement reassignment

The owner confirmed that the September 23 02:38 EDT Measure observation
`43fef289-f924-430c-8b3b-044c8712acf1:1:measure`, with the note “Measured individual
light tube since they are all close in size,” belongs to Lithops P35 / #9.
After a [native backup](https://docs.google.com/spreadsheets/d/1qXcan0librwzp0ksl8eL5e8TtzUMCD-xHtHjoL94WnI/edit),
the scoped write changed only `History!B1158` from P36 to P35 and `L1158` from
`#10` to `#9`, adding cell notes with the original assignments and authorization.
The mobile correction flow at that time kept plant identity fixed, so this was an explicit
owner-authorized identity reassignment, not a duplicate observation or a deployment.

Readback against the backup preserved the 1 in × 1.25 in measurement
(2.54 × 3.175 cm), timestamps, original note, setup value, observation/request IDs,
formulas, formatting, validation, and adjacent rows. P35's derived history shows
the moved observation; P36 retains its separate 02:37 EDT 1 in × 2.25 in entry.
The existing setup-1 values on these measurements were not changed by this
identity correction. Private comparison evidence is retained under
`.cache/lithops-measurement-reassignment-20260923-{before,after}.json`.

## September 21 Lithops and split-rock enrollment

**Production workbook, logger, and AppSheet rollout completed September 21.** Logger **5.29.0 / immutable version 98** is live at the existing phone URL with **34 active allocations: P01–P32, P35, P36**. Production source matches website/source commit **12921cdc**. The phone displayed **Connected · logger 5.29.0** and all 34 labels, including #9 / P35 and #10 / P36. AppSheet **1.100112** is saved and verified after a fresh editor reload, with no issues and Save disabled.

| New allocation | Collection record                    | Known state                                                                                                                                                                          |
| -------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P35 / #9       | Succulent-15, shared Lithops planter | Two owner-described pairs possessed by September 21; species, rooted-body count, nursery arrangement, leaf stages, medium, and last watering unrecorded. Shared planting is planned. |
| P36 / #10      | Succulent-16, split rock             | Probable Pleiospilos nelii, cultivar unconfirmed; the owner explicitly excludes Royal Flush. Separate repot planned; current leaf stage, medium, and last watering unrecorded.       |

P31 / #7 Peperomia Bicolor and P32 / #8 Tricolor oyster plant retain their assignments. P33/P34 remain retired. The collection now has **42 active profiles plus one historical profile**. These administrative allocations create no Water, Weigh, Repot, initial wet/dry reference, or completed pot setup. The owner assigned P35 / #9 to the **D'vine Dev selected 4.3-inch Blush Mauve** pot and P36 / #10 to the **Thirtypot selected 4.5-inch speckled-brown** pot. Repots and follow-up photographs remain planned for September 22; see the [setup record](../../docs/setup.md) for the separate houseplant stool plan and current purchase evidence.

The migrated bulk schema appends **P35 weight (g)** and **P36 weight (g)** at **BG:BH**, making **60 physical columns, A:BH / 61 including AppSheet's \_RowNumber**. Preserve all existing A:BF values and ordering. BE:BF remain hidden, noneditable, blank-only retired fields. History stays A:AP and App entries stays A:AH. Compatibility queue reads continue to support reviewed 54-, 56-, and 58-column schemas; unrecognized columns or selected IDs fail visibly rather than dropping input.

The saved AppSheet readback compared all **59 existing column definitions** with the prewrite capture and found **zero differences**. P35/P36 are optional positive Decimal inputs with two decimal digits, `[_THIS] > 0`, the expected display names, and the existing Weigh / Water + weigh visibility rule. Round validation, portrait, and natural label-order expressions match the maintained source after whitespace normalization, including both retired-field blank guards. The empty Bulk Log form rendered exactly **34 blank weight inputs**, ordered P01–P32, P35, P36, then Notes; it was canceled without saving.

The native execution panel showed exactly one five-minute `processQueuedAppSheetEntries` trigger, with 0% errors. Version 98 `doGet` at **4:21:28 p.m. EDT** and bootstrap at **4:21:31 p.m.** completed in **1.557 s / 7.777 s**. Production HEAD queue executions at **4:18:33 p.m. / 4:23:33 p.m.** completed in **4.891 s / 4.861 s**. These are observed execution timings, not performance guarantees.

The deployed model withholds forecast dates/windows and automatic watering dates for **P28, P35, and P36**. Their readiness is manual leaf-cycle inspection; a dry reference, plateau, or wrinkled old leaves alone does not authorize watering. Inspect each Lithops group before combining it. New empty histories display “No watering recorded.” No generic alternating-feed rule is introduced. See the [collection exceptions](../../docs/watering-strategy.md#collection-exceptions).

Artwork revision **b86b51605d0afb26** is published in the private [GardenPlantPortraits-b86b51605d0afb26 folder](https://drive.google.com/drive/folders/1GTm2DLCyUchPhkWB1dNqfRGRQZovzXPJ), with all **34 portrait files verified**. The maintained AppSheet expression targets this revision. Previous folders remain available for historical clients.

**Production workbook verification, September 21 at 20:19 UTC:** a [native backup](https://docs.google.com/spreadsheets/d/1KpysrgYglfl3OavWTM_cdqHubyOlnFIiR8vT8PIbsdc/edit) preceded the guarded migration. The completed workbook has **58 tabs and 164 charts**. The strict readback compared **1,249,687 cells / 4,998,748 fields**, including **534,000 canonical, staging, and RO cells**, with **zero errors or unexplained changes**. All **156 original chart identities** were preserved and eight new charts added. All **19,996 shared-role helper outputs** and **four unplotted sentinels** passed their checks.

Canonical History remained **1,094 records with 1,094 unique observation IDs and 993 request-ID groups**, with identical before/after entered-record digests. Shared request IDs legitimately group multiple event rows. Both new plant histories remain empty, with manual leaf-cycle guidance and no invented observation or baseline. The retained private production proofs are `.cache/mesemb-production-20260921/production-workbook-receipt.json` and `production-verification.json`.

Website/source commit **12921cdc** passed the required checks, SonarCloud, and Pages publication. The public site retained **93 available collection previews and the same two known unavailable captures**. The existing daily task was updated and verified while retaining its **9:45 a.m. America/New_York** schedule and the new identity/leaf-cycle exceptions. No synthetic observation was submitted to production.

Final source validation passed **993 logger tests** with 99.48% statement, 98.22% branch, 100% function, and 99.71% line coverage, preserving the 90% floors. Full typechecking and the website build/check passed with 43 profiles and 34 pot allocations. The production readback above supplies separate live-state evidence.

**Native-copy rehearsal, September 21:** the [disposable workbook](https://docs.google.com/spreadsheets/d/1veKWNBOeSW40GlJTwDWeD3tq-vbbB2qlt9iYfT9ZBG4/edit) has 58 tabs and 164 charts, with P35/P36 pages at sheet IDs **202609350 / 202609360**. The final strict comparison passed **1,001,413 cells / 4,005,652 fields**, including **324,000 canonical, staging, and RO cells**, with no unexplained differences or formula errors. All **156 original chart identities and positions** remain intact, with only the reviewed inventory/specification changes, plus eight new charts. The native rehearsal workbook remains available, and the fresh production proofs above are retained separately. The earlier local rehearsal cache is no longer present.

The two three-role selector charts required the [36-series design](INSIGHTS-CHARTS.md#september-21-selector-series-capacity) after a populated native probe silently truncated 102 requested series to 99. All **19,996 shared-role values** matched their original raw data, with four numeric sentinels at blank domain coordinates. Selecting both empty P35 and P36 preserved every chart specification and position; the original P27 selection was restored. The migration also corrects twelve captured Dry-down insights formulas whose local lookups still ended at the first 30 pots. New shared helper columns extend Plant color data through EU and Workbook analytics through DJ, with inherited formatting verified across all appended cells.

The copy's bound source and calculated model cells exercised the new roster and manual leaf-cycle output. A separate no-write verification helper was uploaded but **not executed** because the copied project requested a new authorization grant; no new grant was accepted during that rehearsal. The later production rollout is documented above.

Empty native charts retain bindings but discard some series styling and vertical-axis settings. Temporary values in six derived helper anchors on the copy proved all eight new charts' bindings; reapplying their planned specifications while populated verified their colors, line/marker styles, axes, and labels. All six formulas were restored and every temporary numeric spill value was confirmed absent. Recheck and reapply the scoped specifications after the first real measurements or watering intervals; do not manufacture production observations to retain formatting. Two newly duplicated watering charts required recreation with the same new IDs and positions because `updateChartSpec` retained the template's P30 alternative text. Existing production chart identities are never recreated by that workaround.

## September 20 owner-requested houseplant reassignment

This dated rollout is historical; the September 21 enrollment above supplies the current roster, versions, and schema width.

The owner explicitly reassigned **Peperomia Bicolor from P33 / #9 to P31 / #7** and **Tricolor oyster plant from P34 / #10 to P32 / #8**. Their botanical inventory records remain Houseplant-03 and Houseplant-04. The canceled, unreceived Amazon plants retain their archived research but have no active tracker ID or physical label. This specific authorization supersedes the earlier reservation of P31/P32; it is not a general policy of recycling IDs that have observation history.

Logger **5.28.0** and the maintained mappings use **P01–P32**. The native houseplant sheets retain IDs **202609330** and **202609340**, their existing charts, and their history links while their titles and formulas change to P31/P32. Old website links for P33/P34 redirect to the corresponding current pot; Amazon botanical-slug links still lead to the archived plan. Acquisition-photo filenames retain their original `p33`/`p34` fragments so existing evidence URLs remain valid.

`App bulk` remains **58 physical columns, A:BF / 59 including AppSheet's `_RowNumber`**. **BC:BD**, named P31/P32 weight, now belong to the purchased houseplants. **BE:BF**, named P33/P34 weight, remain hidden, noneditable compatibility columns and must be blank. The server rejects retired IDs and nonblank retired weights. `History` stays A:AP and `App entries` stays A:AH; no schema width, observation, pot setup, watering rule, or forecast model changes.

Freshly created mobile payloads include the inventory revision `id528`. The token is captured when the draft is created and is never added to a restored old draft merely to make it pass validation. AppSheet's Entry ID and Round ID use the maintained [creation-only initial value](./appsheet-entry-id-initial-value.txt), `CONCATENATE("id528-", UNIQUEID())`; retry actions preserve the original keys. Do not enable reset-on-edit or rewrite existing keys. This creation marker prevents a stale Amazon form from silently attaching an entry to a different plant after the ID reuse. An affected old draft must be reviewed and recreated using the current inventory; its original values remain recoverable. P01–P30 intake and successful-request idempotence remain unchanged. Bootstrap cache V3 prevents an older roster from initializing the new client.

The guarded [houseplant reassignment planner](./houseplant-renumber.mjs) uses fresh metadata and cell preconditions. A [native backup](https://docs.google.com/spreadsheets/d/1dAIqSnQ4QXpdfl-5DQkNzTy4Gs1DeNHAKFHGWU8v9EM/edit) and [disposable rehearsal](https://docs.google.com/spreadsheets/d/1gFiyiu-5CVbB6L_h4CVcK48dS54XfklqkKrOyAXN0ug/edit) were created before migration. The initial live snapshot contains **1,075 History records**, **38 saved App entries**, empty App bulk staging, and no P31–P34 observations. Full private proof is retained under `.cache/renumber-houseplants-20260920/`.

**Production cutover, September 20, 2026:** fresh guarded cells still matched the backup before the atomic **128-request** native update. It implements 1,126 logical changes, combining 999 identical dropdown-cell validations into one equivalent range request. The native-copy rehearsal compared **514,087 captured cells** without unexplained value, formula, note, validation, or format changes and preserved all **156 chart definitions** against production. The workbook still has 56 tabs; both houseplant tabs were renamed in place.

The complete production readback then passed the same **514,087-cell** comparison with zero unexplained changes and zero formula errors. All **156 chart specifications and positions**, **1,075 History records**, saved staging rows, and RO data were preserved. Both new IDs display the correct partial-drying/manual-readiness guidance with no invented forecast or observation. The native proof is `production-verification.json` and `production-summary.json` in the private audit folder above.

Logger **5.28.0 / immutable version 97** is deployed at the existing phone URL. Production HEAD and version 97 each contain exactly three files matching the maintained source after newline normalization; the disposable rehearsal helper was not deployed. The Google V8 rehearsal verified stale/fresh mobile and AppSheet identity handling without writing observations. **AppSheet version 1.100110** is saved and confirmed after an editor reload. The current portrait folder retains its existing artwork revision, with correct P31/P32 copies added alongside the older P33/P34 files; the active mapping contains only P01–P32. The existing daily task changed only the two houseplant identity strings and retains its **9:45 a.m. America/New_York** schedule and care rules.

## September 20 purchased-houseplant enrollment

This earlier same-day enrollment is a historical deployment record. The owner-requested reassignment above supersedes its P33/P34 labels, reserved-ID policy, and active bulk-field assignments.

Checked-in logger **5.27.0** enrolls **P33 / #9 Peperomia Bicolor** and **P34 / #10 Tricolor oyster plant** alongside P01–P30. The owner confirmed buying both in nursery pots directly at Carlson's Greenhouses on September 20; the tags also identify Carlson's as the grower. The field guide now contains **41 profiles: 40 active and one historical, across 32 tracked containers**. P31 / #7 and P32 / #8 remain archived, reserved allocations for the unreceived Amazon order; this enrollment does not reuse them.

The current `App bulk` contract is **58 physical columns, A:BF / 59 including AppSheet's `_RowNumber`**. Append **P33 weight (g)** and **P34 weight (g)** at **BE:BF**, preserving existing **A:BD**, all stored rows, and the deprecated P31/P32 compatibility fields at **BC:BD**. Those archived fields stay hidden, noneditable, and blank-only; the server rejects nonblank archived weights or archived selected IDs. Round validation covers the **32 active weights** plus both archived-field guards. `History` remains **A:AP**, and `App entries` remains **A:AH**. The reviewed new plant-tab IDs are **P33: 202609330** and **P34: 202609340**; active identity order is P01–P30, P33, P34, not a continuous P01–P32 sequence.

Both new plants require **manual moisture/readiness checks**. P33 should partially dry without prolonged whole-pot drought; P34 uses an upper **1–2-inch** check scaled to its actual root-ball depth once known. Weight trends can support those checks, but a cactus plateau, old dry reference, or model date does not establish readiness. No weight, Water, Repot, arrival-time observation, or physical pot setup is fabricated by administrative enrollment. Both current nursery pots are 6 inches and described by the owner as quite full; depth, drainage, and existing medium remain unrecorded. The owner confirms two Amazon Basics eight-inch pots with drainage holes and plans to place them on floor stools, off the tables, using greenhouse-supplied airy/perlite-containing mix blended with Molly's; proportions, completed repots, and actual positions are not yet recorded. See the [watering exceptions](../../docs/watering-strategy.md#collection-exceptions).

The [native pre-enrollment backup](https://docs.google.com/spreadsheets/d/10BwubhPU93E8Fe27bh28RHLRCpqh1rXmxYO9rlRq1-8/edit) and [disposable rehearsal workbook](https://docs.google.com/spreadsheets/d/1yrYo-S3hhyK3ylXhmdV4325xZ6hk0Xo5PJF1p-mbSRw/edit) are recorded for this change. The guarded [purchased-houseplant planner](./purchased-houseplants.mjs) preserves reserved IDs, existing bulk columns, and captured source-state preconditions. Artwork revision **8dcdcf679f29f69a** has **32 verified active-roster SVG files** in [GardenPlantPortraits-8dcdcf679f29f69a](https://drive.google.com/drive/folders/1OnqXO0SUxgRBy1cYWjeU5Ua4Lo63g9XO); retain older revision folders for existing clients.

**Native enrollment verified September 20, 2026:** the fresh production readback checked **505,287 captured cells** with zero unexplained value/note changes or formula errors. All **1,075 History records**, **38 App entries**, empty App bulk staging, and RO records were preserved. The workbook has **56 tabs and 156 charts**; all **148 existing chart IDs, specifications, styles, and positions** remain intact apart from the intended roster extensions and native color serialization. The audit also preserved **10,099 existing populated-cell formats**. Each new page has four charts and a warning protection. Insights retains its P27 selection with the updated 32-pot validation and note. Both new plants show “No watering recorded” and “Manual houseplant readiness; weigh when useful”.

Logger **5.27.0 / immutable version 96** is deployed at the existing phone URL. A fresh pull of all three production source files matched the maintained files after line-ending normalization. Website commit **f980314** passed Pages, logger coverage, SonarCloud, Socket, and both secret scans; the two profiles, local acquisition photos, and portraits were verified publicly after deployment. The existing daily review task retains its **9:45 a.m.** schedule and now includes both houseplant exceptions. Their separate Gyazo albums remain pending service availability; local evidence photos are already published.

**AppSheet version 1.100109 is saved.** A fresh editor reload confirmed the version and disabled Save state. Its 59-column schema retains all 57 pre-existing column settings, adds optional positive Decimal weights for P33/P34 with the existing weighing visibility rule, and orders the bulk inputs P30, P33, P34, Notes. The Round action uses the maintained 32-weight expression and both archived blank guards. Verification uses empty forms and read-only views; no synthetic observation is submitted.

**Purchase and pot-plan follow-up, September 20:** after a [native backup](https://docs.google.com/spreadsheets/d/16xAM_pBeoaHFG6TbTWgIWqBafT0OGI9AsAPZGrq7Is8/edit), only `Plant tracker!AB32:AC33` and `AE32:AE33` changed. These six values record the owner-confirmed six-inch nursery pots, direct Carlson's purchase, and explicitly planned Amazon Basics eight-inch drainage-pot repots/floor stools. Native before/after comparison preserved all captured formats, formulas, validations, canonical History, and staging rows, including 1,075 unique observation IDs. No Repot, Water, Weigh, or new pot setup was created. Logger 5.27.0 / immutable 96 and the single five-minute queue trigger were verified without redeployment. Private before/after proof is under `.cache/purchased-houseplants-20260920/floor-plan-*`.

## September 20 canceled-order withdrawal

This earlier same-day contract is historical; the purchased-houseplant enrollment above supersedes its active counts and bulk-column width.

Logger **5.26.1** returned the active roster to **30 containers, P01–P30**. The owner requested cancellation of the five-plant Amazon order; retailer cancellation was still pending. The four components formerly assigned to shared `#7` / `P31` and separate Nanouk `#8` / `P32` remained archived in the guide. Those IDs were reserved at this stage, before the owner's explicit reassignment later the same day. No arrival, repot, death, or measurement was inferred from the withdrawal.

Active inventory/model/calculation rows end at **31**, Dashboard data at **36**, and active plant pages at **P30**. The generalized bounded formulas and empty-history safeguards remain. The September 19 expansion record below is historical; the completed withdrawal is recorded in the September 20 deployment entry.

`App bulk` deliberately retains **56 physical columns / 57 including AppSheet's \_RowNumber**. Existing **A:BB** and all stored rows stay intact. **BC:BD**, still named **P31 weight (g)** and **P32 weight (g)**, are deprecated compatibility fields: hide them, make them noneditable, and require both blank in AppSheet. The server rejects any nonblank archived field before processing the entire round, even for a non-weighing action. Archived selected IDs and detailed/mobile drafts also fail clearly instead of silently losing their values. Blank compatibility columns remain acceptable, and the previous 54-column staging reader is retained.

AppSheet's active picker and portrait mapping cover P01–P30. The maintained Round action validation checks those 30 weight fields and separately requires both archived fields blank. Keep all old revisioned portrait assets for cached clients and archived pages. Do not run an installer or recreate archived pages merely to remove them from the active UI. Native changes require a fresh backup, rehearsal, and precondition/readback checks; verified deployment details are recorded separately.

For phone entry, open the
[mobile entry app](https://script.google.com/macros/s/AKfycbytpdMto4ZAqOf49igDNoGYr-J6fmSRDNJOKP4-dKDFRmM2YkTCKJp3kmhrD4gOJShF/exec).
It writes to the same workbook and may ask you to sign in to the Google account
that has access.

Google Sheets formulas cannot preserve a value after an input cell is
overwritten. The bound Apps Script in
[`plant-tracker.gs`](./plant-tracker.gs) supplies that write-time archive step.
[`Index.html`](./Index.html) is the mobile entry UI, and
[`appsscript.json`](./appsscript.json) records the project runtime settings.

## Photo links in logger 5.24.0

The checked-in logger accepts Google Photos share links and exact Gyazo capture
links (`https://gyazo.com/` followed by a 32-character lowercase hexadecimal
capture ID). The same validation applies to new Photo events and corrections.
The form names both providers, and the public history uses a neutral Open photo
label. Direct image URLs, unexpected ports, credentials, spoofed hosts, and
malformed capture IDs are rejected. Existing Google Photos share links remain
supported.

Selecting Check and Photo in one save preserves two event-specific History rows
with the same save group. The photo URL belongs to the Photo row; condition and
notes retain the inspection evidence. This needs no schema migration, installer,
or queue-trigger change.

On **September 16, 2026**, logger **5.24.0** was deployed as immutable Apps Script
**version 91** at the existing mobile-entry URL. All three deployed project files
matched the checked-in source and current script head. Verification confirmed
exactly one five-minute `processQueuedAppSheetEntries` trigger and a zero-percent
trigger error rate. No photo observations had been written at this verification
point; photo publication and the real inspection records are separate steps.

## Deployment records

### September 20 canceled-order withdrawal (5.26.1 / immutable version 95)

The live workbook returned to **30 tracked containers, 54 tabs, and 148 charts** after the owner withdrew the unreceived Amazon purchase plan. Retailer cancellation remains pending. A [native backup](https://docs.google.com/spreadsheets/d/1ozRJtoaphoN21Pde1kZOJrjyAydgCGV6htJnJZAU5vM/edit) and [disposable rehearsal](https://docs.google.com/spreadsheets/d/1WdsW3xGtzUmDypdjO9SMEbYjbJpHgR2LgtyiI41AIkg/edit) preceded production changes. The guarded [withdrawal planner](./inventory-withdrawal.mjs) refuses unexpected inventory, observations for the withdrawn pots, nonblank archived bulk weights, stale captured data, and repeat application.

Rehearsal passed **310 checks**. Fresh production reads then guarded **2,358 value/formula requests, 47 metadata updates, 24 chart updates, and the two sheet deletions**. Production verification passed **460 checks**, with every remaining chart ID, position, and intended specification retained. All **1,075 History observations**, App entries, App bulk, and RO refill values, formulas, and notes matched the immediate prewrite snapshots. A deeper comparison verified **195,304 captured cell values** against the planned result and found no formula errors or active references to the withdrawn pots. Native banding normalization removed two explicit header-format overrides in hidden `Quick log!N4:O4`; those exact original formats were restored and verified. Existing pot setups and care observations were not changed.

**AppSheet version 1.100107** is saved and verified after a fresh editor reload. Its two deprecated bulk fields are hidden, noneditable, and blank-only; the Round action expression checks the 30 active weights and both blank guards. Bulk Log contains exactly 30 blank weight inputs, natural label order ends at #6, and portraits use the existing `GardenPlantPortraits-247fa8a658d6a14b` revision. All 56 physical App bulk columns remain. The live form was inspected and canceled without saving an observation.

Logger **5.26.1** is deployed as immutable Apps Script **version 95** at the existing mobile-entry URL. All three immutable files match the maintained source; the live logger reports 5.26.1 and exposes exactly 30 selections, ending at #6 / P30. Version 95 `doGet` and `getWebAppBootstrap` executions completed at **2:14 a.m. EDT**, and the existing five-minute `processQueuedAppSheetEntries` trigger completed at **2:13 a.m. EDT**. There remains exactly one queue trigger. Neither a workbook installer nor a trigger replacement was used. The existing daily review task still runs at **9:45 a.m. America/New_York** and now excludes abandoned purchase plans from active care decisions.

### September 19 inventory expansion (5.26.0 / immutable version 93)

At the September 19 expansion, the native workbook had **32 tracked containers, 56 tabs, and 156 charts**. `#7` / `P31` is one eight-inch shared planter with four individual botanical profiles; `#8` / `P32` is Nanouk in its separate four-inch drainage pot without a saucer. Both begin with no invented observations, wet/dry references, or watering dates. The website inventory has 41 profiles: 40 active and one historical.

The [native backup](https://docs.google.com/spreadsheets/d/18rGeQDdACX-3ihVSHGxcE_LVzLx_hzOis45NPIHzYSQ/edit) and [disposable rehearsal](https://docs.google.com/spreadsheets/d/1EypaSaC2ers5LB9Ldzdo_biFWqNdYhk80j4H9QhB83U/edit) were created before production changes. Rehearsal verified empty histories, 96/97/98-record history spills, responsive setup/medium formulas, date/date/numeric-day watering helpers, filters, conditional formatting, and retained chart bindings. Synthetic observations were confined to that copy and removed afterward. Google Sheets omits empty chart series from its API readback; the rehearsal confirmed they reappear when real numeric source cells become available. New-chart finalization preserves template series instead of treating that empty representation as the complete chart definition.

Production first applied 84 preparation requests, 2,640 value/formula requests, and 32 chart updates. It preserves all 148 pre-existing chart IDs and positions and adds eight charts for the new pages. A separate metadata pass retained filters, banding, and conditional formatting. Four initially deferred requests then appended/formatted `BC:BD` and wrote the two new bulk-weight headers alongside the authenticated AppSheet schema update. Final readback preserved all **1,048 History observations**, with no blank or duplicate Observation IDs and no P31/P32 observations. App entries, the original App bulk **A:BB**, and RO refill values also matched their immediate pre-migration reads. The new records and relevant formula outputs were error-free on native readback.

**Production AppSheet version 1.100106 is saved.** App bulk was regenerated to **57 columns including `_RowNumber`**. P31/P32 use optional Decimal fields with positive-number validation and the existing Weigh / Water + weigh visibility rule. The Round action expression checks all 32 weight fields, and Bulk Log displays the two new fields immediately after P30. Natural label order includes **#7 / 907** and **#8 / 908**. All 32 portraits were uploaded to `GardenPlantPortraits-247fa8a658d6a14b`, and the saved portrait expression uses that revision. A fresh editor reload verified these settings. The live Plants view rendered both new portraits after #6, and Bulk Log displayed all 32 blank weight inputs; the form was canceled without saving an observation. The original staging fields and canonical observation ownership remain unchanged; neither broad AppSheet installer was run.

Logger **5.26.0** is deployed as immutable Apps Script **version 93** at the existing phone URL from source commit `371e3ebad5d6ed39605f0576b5ef8e24d1ae0da4`. Remote script head and all three immutable files matched the maintained sources. Authenticated UI checks confirmed both new selections, their eight-inch/four-inch pot sizes, empty histories, and the connected version. The project retains exactly one **five-minute** `processQueuedAppSheetEntries` trigger with **0% errors**. Version 93 `doGet` and `getWebAppBootstrap` executions completed at **8:30 p.m. EDT**, followed by successful queue executions at **8:33 and 8:38 p.m. EDT** on September 19.

The source checks passed: 1,189 Node unit tests, logger coverage above the existing floors, 33 Storybook tests and its coverage gates, 210 Chromium/mobile browser tests, type checks, source lint, formatting, publication checks, and secret scans. Full external-link checking encountered existing SANBI/Wiley HTTP 403 responses; the new profile sources passed. The exact release commit passed Pages, logger, SonarCloud, Codecov, Gitleaks, and TruffleHog checks. Public checks returned HTTP 200 for the five new individual profiles, both pot histories, and their artwork. The existing daily report task retains its 9:45 a.m. Eastern schedule and now includes the new container-specific care rules.

### Workbook analytics upgrade (5.25.0, September 17, 2026)

The maintained source and guarded migration add plant history below the charts,
watering/feeding/photo summaries, shared calculation timestamps, two Insights
charts, an eight-week watering calendar, and an RO refill summary. See the
[analytics operator guide](WORKBOOK-ANALYTICS.md) for locations, evidence limits,
migration phases, and the verification record.

The combined release also includes the validated client changes from commit
`80d88ee`: accessible inline **Use current time** controls for single and bulk
entry, a correction pencil at the top of History, badges below plant names at
mobile widths, and readable metadata pills with local times. Exact ISO values
remain in time attributes and titles. These changes preserve time capture,
save, and retry behavior.

**The September 17 production verification used immutable Apps Script version 92** at the existing
phone URL, from release commit `7cc15d6f23752be44ed0e13fc479656c652f1286`.
The verified workbook has **54 tabs and 147 charts**, including **25 Insights
charts**. All 2,973 planned written values/formulas match native readback, and
Integrity reports **0 formula errors**. Canonical History, staging, and RO entry
ranges retain their values, notes, and validations exactly. The single
five-minute queue trigger remains in place. See the
[full production record](WORKBOOK-ANALYTICS.md#production-verification) for
chart/protection comparisons, source verification, and checks.

### September 17 dry top-dressing normalization

The owner added top dressing on September 16, 2026, recorded paired scale readings, and confirmed on September 17 that the stones were bone dry. At the owner's explicit request, 30 earlier P21 weights received **+108 g** (1,638 → 1,746 g) and 29 earlier P22 weights received **+150.5 g** (841.5 → 992 g). All affected records use setup 1. This one-time reviewed correction preserves that setup and learned history; it does not implement automatic mass compensation for later changes.

The native backup **Garden Plant Tracker — before top-dressing weight normalization — 2026-09-17** is in **Archive → Garden Plant Tracker Backups**. The write changed only 59 `History!E` weights with original-value cell notes, the explanatory notes at `History!I1018:I1019`, and `Integrity!A13:B13` / `D13`. The earlier owner-corrected P22 reading of 934.5 g is now 1,085 g on the normalized basis; its original correction provenance is retained, and the integrity formula accounts for the additional 150.5 g.

Readback verified all **1,019 observations**, **1,019 unique Observation IDs**, and **922 distinct Request IDs**, with no changes to timestamps, watering events, setup numbers, status, remaining history cells, staging entries, or baseline formulas. All **660 model output cells** matched the checked-in detector run against the adjusted data. The other 28 pots' models were unchanged; earlier weight differences, wet-to-dry capacities, and eligible learned cycles were preserved. Integrity reports zero formula errors and zero active trend-review flags at this verification.

The post-dressing readings remain **1,746 g for P21** and **992 g for P22**. Derived dry/wet references became **1,637 / 1,746 g** and **991.5 / 1,166.5 g**, respectively. Future readings use actual scale values without another offset. At this correction's verification, the logger was **5.24.0 / immutable version 91**, with its single five-minute queue trigger; this data correction required no Apps Script deployment or schema change. See the [weighing strategy](../../docs/weighing-strategy.md#recorded-dry-top-dressing-adjustment).

### Workbook presentation and Daily care retirement (September 16, 2026)

All **51 remaining sheets** and **145 charts** use **JetBrains Mono** explicitly.
This sets cell fonts and chart text; the workbook theme's limited font selector
is not the source of this preference. Existing chart IDs, data ranges, positions,
colors, sheet order, and owner protections are preserved.

Every sheet has a whole-sheet protection. New protections warn before manual
edits, including on P01–P30, so automated logger/AppSheet writes continue.
**RO refills A20:I and K20:M** remain editable for dates, amounts, and notes;
column J's totals and the headers stay protected. Google still lets an owner
edit a restricted sheet, so warning protection is the useful accidental-edit
prompt here. Quick log is hidden for compatibility, with no pending inputs.

**Daily care is removed.** Use the existing 9:45 a.m. Eastern daily chat report
and [generated report page](../../docs/archive/daily-reports/historical-runbook.md). Dashboard U3/W3
now link directly to Integrity A4:D21. Integrity B12 no longer scans the deleted
tab; it continues to exclude the Dashboard indicators to avoid a dependency
cycle. History, report policy, and the daily schedule are unchanged.

The guarded [presentation migration](workbook-presentation.mjs) uses a fresh
native backup and rehearsal copy. It changes only the three dependent formulas,
cell/chart fonts, protections, Quick log visibility, and the retired sheet.
Pass the RO chart ID in the native-editor exclusion list: a full Sheets API
chart rewrite drops its custom axis-title colors. Set its data-label font in
the chart editor instead, then compare all non-font metadata.

Logger **5.23.2** removes Daily care from the menu and automatic refresh, retains
the owner's tab order/visibility, and uses JetBrains Mono when rebuilding a
Dashboard or plant page. Its legacy Daily care installer remains only for old
workbook copies; **do not run it on production**. No schema or intake change is
required for this release. Do not run a full view refresh for this migration:
it would replace owner layouts and chart-adjacent content.

The migration verified **911 observations**, **911 unique Observation IDs**,
and **844 distinct Request IDs**. History, App entries, App bulk, and RO refill
values/formulas/validations matched their captured ranges exactly. Integrity
reports **0 formula errors**; all 145 chart specifications and positions match
their previous values after excluding the intended font changes. The source
release is immutable Apps Script **version 90**; update the existing phone
deployment in place and retain the single five-minute queue trigger.

Validation: **943 Node tests**, including **788 logger/migration tests**, with
logger coverage at **99.7% lines, 98.16% branches, and 100% functions**; Apps
Script/build/test typechecks, source-contract checks, changed-source ESLint,
Markdown, formatting, generated-page checks, and both secret scans passed.

### Per-plant watering intervals (September 16, 2026)

Added **Time between waterings** charts to all **30 plant pages**, with the
latest completed gap or waiting message at **A109** and the chart at **A111**.
The formula-based helper updates automatically from active Water dates. The
current records yield **45 completed intervals**; P24, P25, P26, P28, P29 and
P30 each await a second watering date. The existing Days since water header
continues to show the unfinished current gap.

The native backup **Garden Plant Tracker — before watering interval charts —
2026-09-16** and separate rehearsal copy are in **Archive → Garden Plant
Tracker Backups**. Post-write readback preserved all **911 observations**,
**911 unique Observation IDs**, **844 distinct Request IDs**, and the checked
AppSheet staging schemas, values and validations. All **115 existing chart
IDs, specifications and positions** remain unchanged; the additions bring the
workbook to **145 charts**. The Integrity check reports **0 formula errors**.
Every calculated interval matched an independent calculation from History.

The rehearsal covered out-of-order and same-day entries, Removed records,
non-Water events, missing/invalid dates, zero/one watering, and automatic
updates after a second watering. Test observations exist only on the rehearsal
copy. Google's empty-series styling limitation and repair procedure are in
the [chart guide](INSIGHTS-CHARTS.md#time-between-waterings).

The logger remains **5.23.1 / immutable version 89**; the production deployment
assignment and exactly one five-minute Head queue trigger were verified. This
chart migration needed no Apps Script deployment or AppSheet regeneration.
Validation passed **779 logger tests** with **99.7% line / 98.17% branch
coverage**, the source-contract check, build-script type checking, scoped
JavaScript lint, Markdown lint, formatting, link-input smoke and diff checks.

### Current observation times (5.23.1)

Published September 15, 2026 as immutable Apps Script **version 89** at the
existing phone URL. All three immutable source files match the release, and the
authenticated app reports **Connected · logger 5.23.1**. Logger and AppSheet
intake verification succeeded without a schema migration; queue installation
replaced one predecessor with exactly one five-minute Head trigger.

The native backup **Garden Plant Tracker — before current-time logger fix
5.23.1 — 2026-09-15** is in **Archive → Garden Plant Tracker Backups**.
Production verification preserved all **886 observations**, **886 unique
Observation IDs**, **819 distinct Request IDs**, all **115 chart IDs and
titles**, and the checked History, model, and AppSheet cells. Integrity still
reports **0 formula errors**. That deployment left historical Water times
unchanged; the separate owner-confirmed correction below followed afterward.

Validation passed **923 unit tests**, including **779 logger tests** and 14 new
timing regressions. Logger server coverage remains **99.7% of lines** and
**98.17% of branches**. Types, lint, formatting, HTML, and secret checks passed.

Single-entry and bulk-care **Observed at** fields now follow the current device
time until the entry is saved or queued. Leaving the page open no longer assigns
later care to the page-opening time. Editing the date fixes that chosen time;
**Use current time** returns the field to automatic timing. The hint identifies
which behavior applies, and automatic fields refresh each minute and when the
page resumes.

Queuing captures the observation time immediately. Uploading that queue later,
retrying a save, or recovering a pending entry after a reload preserves the
original instant and request ID, including seconds hidden by the minute-level
date control. A local-storage failure does not leave a falsely pending entry
that prevents a later save. The **Recorded** column still identifies when Google
saved the observation.

This interface fix does not rewrite historical event times or change the
drying detector. Correct an affected Water event using its actual care time;
retain valid pre-water measurements in their original sequence.

### September 14 watering-time correction

On September 15, the owner confirmed that the September 14 watering followed
the weigh-ins and occurred at approximately **8:30 p.m. Eastern**. The native
backup **Garden Plant Tracker — before September 14 watering-time correction
to 8:30 PM — 2026-09-15** is in **Archive → Garden Plant Tracker Backups**.

Only `History!A866:A883` and `A886:A887` changed: the 20 active Water events for
P01–P18, P23 and P27 moved from 7:41 p.m. to 8:30 p.m. The earlier scale readings,
Recorded times, nutrients, provenance, removed originals, formulas, date formats
and validations matched the backup. All 886 observations, 886 unique Observation
IDs, 819 distinct Request IDs and 115 charts remain present, with zero formula
errors. The model now correctly awaits a drained weight for each of these pots;
none of their pre-water readings acts as the new wet reference. The September 14
report records the correction and preserves its original report date.

### Improved drying detector (5.23.0)

Published September 14, 2026 as immutable Apps Script **version 88** at the
existing phone URL. All three immutable source files match this release, and
the authenticated app reports **Connected · logger 5.23.0**. Logger and AppSheet
intake installation succeeded; intake needed no schema migration. The queue
installer replaced one predecessor with exactly one Head trigger scheduled
**every five minutes**, followed by a successful scheduled execution.

The native backup **Garden Plant Tracker — before improved drying detector
5.23.0 — 2026-09-14** is in **Archive → Garden Plant Tracker Backups**. A separate
native copy rehearsed the detector formula and matched all **660 model output
cells** for all 30 pots. Production matched the same calculations and preserved
all **886 observations**, **886 unique Observation IDs**, **819 distinct Request
IDs**, the checked History/AppSheet values and validations, and all **115 chart
IDs and titles**. Integrity reports **0 formula errors**. The only direct
workbook write reapplied the existing `Dry-down models!A2` formula; History was
not corrected or populated with test records.

Validation passed **909 unit tests**, including **765 logger tests**, and **30
Storybook browser tests**. Logger coverage is **99.7% of lines** and **98.17% of
branches**. Source-contract checks, types, lint, formatting, HTML, the Pages
build, and secret scans passed. The build reused the existing validated image
cache after a Gyazo thumbnail request returned HTTP 503.

The detector evaluates a reached previous pre-water reference and a sustained
plateau independently. Either can advance a moisture inspection; when both
agree, the workbook and logger say so. These remain observation prompts, with
the usual moisture and plant checks assumed before watering.

- A reference crossing can qualify after two distinct current-cycle readings.
  The starting wet weight must be meaningfully above the reference; a supposed
  wet weight already below it instead gets a timing/reference warning.
- Plateau evidence needs four readings at least 12 hours apart, spanning
  2–10 days. Frequent same-day reweighs no longer displace this useful tail.
  There is no seven-day minimum or requirement to reach zero daily loss.
- The earlier decline must span at least a day, start at least 24 hours after
  Water, and exceed 4 g; total measured loss must be at least 10 g. Least-squares
  rates use all selected timestamps. Tail loss must be at most 20% of the earlier
  rate, and its spread at most 5% of total loss, with a minimum 2 g allowance.
  A net tail gain of up to 2 g is treated as scale noise. Renewed loss exceeding
  2 g and 40% of the earlier rate invalidates the plateau.
- Missing old dry or timely wet references still prevent a calibrated future
  forecast, but do not hide a supported observed plateau. Late measured weights
  remain available for recent-weight metrics without inventing a wet anchor.
- A nearly unchanged pot with no demonstrated earlier decline is explicitly
  uncertain. Unexpected gains, partial watering, invalid boundaries, estimates,
  removed records, and setup changes retain their guards. P21 and P28 retain
  manual decisions, and shared planters retain component/drainage checks.

These thresholds are adjustable heuristics, not validated moisture cutoffs.
History, inferred weight-state rules, and the 22-column model schema are
unchanged. The daily task runs the same source through
[`analyze-drying.mjs`](../analyze-drying.mjs); see its
[snapshot contract](../../docs/archive/daily-reports/historical-runbook.md#shared-detector-analysis).

### Forecast input and guidance audit (5.22.1)

Published September 13, 2026 as immutable Apps Script **version 87**, preserving
the existing phone URL. All three immutable files match commit `895e728`; the
authenticated app reports **Connected · logger 5.22.1**. The audit adds these
focused fixes:

- Only actual numeric cells can enter weight calculations. Numeric-looking
  text and booleans no longer become apparent scale readings or a crossed
  old reference.
- An undated Water or Repot in the current setup withholds the forecast and
  recent-cycle metrics, because its position relative to the curve is unknown.
  Removed records and older setups do not block a valid current cycle.
- Readiness identifies a missing wet reference, completed cycle, or invalid
  anchors instead of asking for four readings when they already exist.
- Plateau and crossed-reference tooltips explain the inspection evidence.
  A missing-reference tooltip explicitly avoids watering to create data.
- The logger calls the modeled range **Dry-check window**, replacing
  **Reweigh**: that range predicts proximity to an old weight reference and
  is not the next weighing appointment. Daily care retains its separate
  daily/every-other-day measurement cadence.
- All three shared containers, P19/P20/P30, require component and drainage
  checks. Money tree and Royal Flush retain manual watering decisions.

The live-data rehearsal and production readback use all **839 current
observations**, with **no numeric forecast changes** for the current records.
The audit does
not introduce a fixed gram-per-day watering cutoff, rewrite dry/wet anchors,
reset setups for a lighting change, or shorten dates merely because two lights
are now installed. The model cannot infer current root-zone moisture or a
changed light field from the scale alone. See the
[care audit](../../docs/care-notes.md#september-13-forecast-review) and
[installed-light decision](../../docs/equipment/aw200-and-aerolight-240w.md#recommended-starting-decision).

The native backup **Garden Plant Tracker — before lighting and forecast audit —
2026-09-13** is in **Archive → Garden Plant Tracker Backups**. The logger and
AppSheet intake installers completed successfully; intake required no schema
migration. The queue installer replaced one predecessor with one Head trigger
scheduled **every five minutes**.

Production retains **839 unique Observation IDs**, **772 distinct Request IDs**,
and the checked History, Baselines, Plant tracker, and AppSheet staging values
and validations. All **114 chart IDs and titles** are unchanged; no chart write
was needed. Integrity reports **0 formula errors**. The only workbook write
outside the installers reapplied the existing `Dry-down models!A2` formula to
recalculate with the new source. No synthetic observations were submitted.

Validation passed **755 logger tests**, coverage (99.42% of lines and 97.9% of
branches), type and source-contract checks, lint, formatting, HTML, the Pages
build, and secret scans. Authenticated desktop and 390 px checks passed in both
themes, including tooltip dismissal and horizontal fit. GitHub logger,
website/Pages, security checks, and the **Sonar quality gate passed** for the
source commit. The full link check retains the existing Wiley DOI **403**;
the added links pass. The preceding release's service-side Sonar failure below
is historical and did not recur for this audit.

### Recent weights and curve inspection (5.22.0)

Published September 13, 2026 as immutable Apps Script **version 86**, with the
existing phone URL preserved. All three immutable files match the logger source
in commit `0f3928d`; the authenticated app reports **Connected · logger 5.22.0**.
The logger and intake installers completed, and the queue installer replaced
its one predecessor with one Head trigger scheduled **every five minutes**.

The native backup **Garden Plant Tracker — before recent weights and plateau
forecasts — 2026-09-13** is in **Archive → Garden Plant Tracker Backups**.
The rehearsal and production readback matched all 30 plants' derived results,
preserved **839 observations**, **839 unique Observation IDs**, **772 distinct
Request IDs**, and the checked History and AppSheet values and validations.
All **110 existing chart specifications and positions** are unchanged; the four
additions bring the workbook to **114 charts**. Integrity reports **0 formula
errors**. No synthetic observation was submitted to production.

Validation passed **744 logger tests**, coverage (99.46% of lines and 97.89% of
branches), type and source-contract checks, lint, formatting, HTML, the Pages
build, and secret scans. GitHub logger, website/Pages, and security checks passed.
Sonar's two analysis attempts stopped before scanning with a service-side **503**
from `api/settings/values.protobuf`; its quality gate could not be evaluated.
The full link check retains the existing Wiley DOI **403**; the added links pass.

The current-cycle measurements now feed five recent-weight metrics and a
**Curve inspection** result in **Dashboard Z:AE** and **Daily care I:N** (the
details table at row 40). The hidden model extends from 16 to 22 derived fields;
History, Baselines, and AppSheet staging keep their existing schemas.

- **Last weight change:** latest minus previous weight, in grams; loss is negative.
- **Last interval loss:** previous minus latest, divided by actual elapsed days;
  loss is positive and a gain is negative.
- **Average of last 3 weights:** the arithmetic mean of three scale readings.
  This is a weight, so dividing it by days would not describe drying.
- **Average change across last 3 weights:** the mean of the two signed changes
  between those three readings, in grams per interval.
- **Last 3 readings loss:** oldest minus latest, divided by their total elapsed
  days. This handles uneven weighing intervals without giving a short interval
  the same influence as a long one.

These use distinct measured timestamps in the current watering cycle and pot
setup; the final correction-ordered record wins a timestamp tie. Estimates and
removed rows are excluded. Missing two- or three-reading evidence stays blank.
They describe scale observations, not water content or an automatic watering dose.

In the original 5.22.0 release, a crossed completed-dry reference advanced a moisture inspection. A plateau
can also advance that check even above an older reference. The plateau heuristic
required four readings spanning 3–10 days, a cycle at least seven days old,
at least 10 g of observed loss, and an earlier decline spanning at least two days
after excluding the first 48 hours. The recent loss rate must be at most 20% of
that earlier rate, with a four-reading range within 5% of total observed loss
(a minimum 2 g allowance). A gain above 2 g prompts a setup/measurement review.
These are adjustable starting criteria, not a validated moisture classifier.

Neither signal rewrites dry/wet references or learns a fixed watering interval.
The resulting date means **inspect moisture now**, conditional on the plant's
care guidance. That release withheld automatic dates for missing references
and partial watering; 5.23.0 now permits supported observed plateaus without
forecast anchors while retaining the partial-watering restriction.
P21 retains its upper-2-inch check; P28 retains its leaf-replacement decision.
Calendar dates use the date containing the forecast timestamp, avoiding an
extra next-day shift from rounding a time upward.

[`recent-weights.mjs`](recent-weights.mjs) builds the scoped native migration.
Back up, read fresh metadata and bounded destinations, rehearse on a native copy,
then deploy the matching script before recalculating `Dry-down models!A2`.
Apply layout/formulas before charts and verify calculated sources first.
The four new charts use fixed P-ID rows in **Plant color data DX:EC**, so sorting
Dashboard does not move plant colors. Existing charts and observations are
preserved. Daily care's managed layout marker becomes **v3** to include I:N.

The [chart guide](INSIGHTS-CHARTS.md#recent-weight-comparisons) lists the locations;
[practical care notes](../../docs/care-notes.md#checking-dryness-in-small-pots)
explain the physical check and why 1 g/day is not a collection-wide threshold.

### Previous 5.21.2 baseline

On September 12, 2026, **logger 5.21.2** was published as immutable Apps Script
**version 85**, preserving the existing deployment and phone URL. All three
immutable files and Head sources match commit `46298cf`. The authenticated app
reports **Connected · logger 5.21.2**; its version-85 `doGet` and
`getWebAppBootstrap` executions completed successfully.

The logger and AppSheet intake installers completed without a schema migration.
The queue installer replaced one predecessor; exactly one Head / Time-driven /
Minutes timer / Every 5 minutes trigger remains for `processQueuedAppSheetEntries`.
Its September 12, **5:13:26 p.m. EDT** scheduled execution completed successfully.
The native backup **Garden Plant Tracker — before logger 5.21.2 — 2026-09-12**
is in **My Drive → Archive → Garden Plant Tracker Backups**. Exact comparisons
preserve **809 History observations**, **809 unique Observation IDs**, **742
distinct Request IDs**, all **110 charts**, and the checked values, formulas,
formatting, and validations in the canonical ledger, staging sheets, summaries,
and all 30 plant headers. Integrity reports **0 formula errors**. No synthetic
observation was submitted.

Validation passed **730 logger tests**, the required coverage and source-contract
checks, type checks, lint, formatting, HTML checks, the Pages build, and secret
scans. Desktop and 390-pixel browser checks passed in light and dark modes,
including chart tooltips, disclosure keyboard controls, visibility preferences,
and zero label-grid movement across changing summary heights. The real embedded
app also keeps the full P01 name and A1 badge aligned at phone width and preserves
the grid position when switching to a plant with a different summary height.
The source commit passed the website and Pages, logger, Sonar quality gate,
Codecov, Socket, Gitleaks, and TruffleHog checks before the Apps Script release.

### Previous 5.21.1 baseline

On September 12, 2026, **logger 5.21.1** was published as immutable Apps Script
**version 84**, using the existing deployment and phone URL. All three immutable
files and Head sources match the committed logger. The authenticated app reports
**Connected · logger 5.21.1**; its version-84 `doGet` and `getWebAppBootstrap`
executions completed successfully.

The logger and AppSheet intake installers completed without a schema migration.
The queue installer replaced its one predecessor; exactly one Head / Time-driven /
Minutes timer / Every 5 minutes trigger remains for `processQueuedAppSheetEntries`.
Its September 12, **12:40:44 p.m. EDT** scheduled execution completed successfully.
The native backup **Garden Plant Tracker — before logger 5.21.1 — 2026-09-12**
is in **My Drive → Archive → Garden Plant Tracker Backups**. Exact pre/post
comparisons preserve **809 History observations**, **809 unique Observation IDs**,
**742 distinct Request IDs**, all **110 charts**, and the checked values,
formulas, and validations in Quick log, History view, Baselines, Dry-down models,
AppSheet staging, Dashboard, Plant tracker, and all 30 plant headers. Integrity
reports **0 formula errors**; no synthetic observation was submitted.

The logger source from `42f43c0` was deployed after main commit `fd9146f` passed
the website and Pages, logger, Sonar quality gate, Codecov, Socket, Gitleaks,
and TruffleHog checks. The pending weight-comparison, two-light, four-hook,
placement-image, booklet, and dependency updates are published. The live guide
and all three placement PNGs match the repository. A reproduced booklet hover
regression was also fixed: navigation stays visible while the mouse remains
over its controls, even when a layout shift causes another scroll event.

Local validation passed **850 unit tests**, **726 logger tests with coverage**,
**27 Chromium Storybook tests with coverage**, and **56 desktop/mobile page
checks**, plus type, lint, build, formatting, and secret checks. Dependency
audits report no vulnerabilities. The full external-link check has one known
publisher-side **403** for the existing Wiley DOI source; the newly published
documentation links resolve successfully.

### Mobile Summary and Plant Details (5.21.2)

The selected plant's identity and six summary metrics stay above the picker:
Last water, Latest weight, Last completed dry, Current pot, Avg water interval,
and Cycle avg loss. Activity totals, the watering forecast, current-cycle chart,
photos, reference links, and visibility controls now appear in **Plant details**,
after **Add to queue / Save now** and before the queue and Recent History.
Both sections update together when the selected plant changes; an empty search
hides the detailed section until a plant is selected again.

On phones, the selected name and label share one row below the smaller selection
caption. The label stays visible beside long names, and a name that exceeds the
available width uses an ellipsis; the full name remains in the plant heading.
The chart's readings disclosure aligns its arrow, icon, title, and unbroken count
badge. Bulk care puts its view controls below the help text at phone widths.
Selecting a visible label preserves the grid's screen position when the summary
height changes, without scrolling a picker that is hidden or outside the view.
This is a client layout update; History and AppSheet schemas are unchanged.

### Days Since Water Headers (5.21.1)

The Dashboard's existing **E6:E36** count is labeled **Days since water**.
It continues to read **Plant tracker E2:E31**, which counts calendar days since
the latest recorded, non-removed Water event in the workbook's time zone.
Watering today displays **0**; no watering record stays blank. This is elapsed
time, not a watering interval or a readiness instruction.

All **P01–P30 Care Forecast** headers put the count in **E6:F6**, immediately
below Last watered. Predicted dry date moves to **E7:F7**, Forecast confidence
to **E8:F8**, Condition to **E9:F9**, and Medium to **E10:F10**. The six-row
header retains its gold styling, numeric day count, date formatting, and
existing history boundary at row 11. No History or AppSheet schema changes
are required. The maintained page builder reproduces this layout on refresh.

Apply only the Dashboard label and the existing **D6:F10** forecast cells on
the plant tabs, after a native backup and rehearsal. Preserve the surrounding
headers and charts; do not run a full workbook refresh for this change.

The native workbook update was verified on September 11, 2026, after creating
**Garden Plant Tracker — before days since water — 2026-09-11** in **My Drive →
Archive → Garden Plant Tracker Backups** and rehearsing the changes on a copy.
All 30 plant counts match the tracker; the rehearsal also verified numeric zero
and a blank value when no watering date exists. Exact before/after comparisons
preserved **809 History observations**, **809 unique Observation IDs**, **742
distinct Request IDs**, all **110 charts**, and the checked formulas and
validations in Baselines, Dry-down models, and AppSheet staging. Integrity
reports **0 formula errors**. No synthetic observation was submitted.

### Previous 5.21.0 baseline

On September 10, 2026, the original workbook received the current-weight
comparison and all 30 formatted plant headers. The logger ran **5.21.0** on
immutable Apps Script **version 83**, preserving the existing deployment and
phone URL. All three immutable files match the local repository source, and
the authenticated page reports **Connected · logger 5.21.0**. Its version-83
`doGet` and `getWebAppBootstrap` executions completed successfully.
Exactly one five-minute `processQueuedAppSheetEntries` trigger remains. Its
September 10, **8:39:02 p.m. EDT** execution completed successfully on the
updated Head source.

The native backup **Garden Plant Tracker — before current weight difference —
2026-09-10** is stored in **My Drive → Archive → Garden Plant Tracker Backups**.
The migration was rehearsed on a native copy before production. Exact live
before/after comparisons preserved all **779 History observations**, **779 unique
Observation IDs**, and **712 distinct Request IDs**, plus the entered values,
formulas, and validations in Baselines, Dry-down models, and AppSheet staging.
All 109 original chart IDs and positions remain; the new comparison brings the
workbook to **110 charts**, including **20 in Insights**. All 30 differences
agree across Dashboard, Daily care, and the chart helper. Integrity reports
**0 formula errors**. No synthetic observation was submitted.

Local validation passed **726 logger tests**, coverage (**99.86% lines, 99%
branches, 100% functions**), strict type checks, source-contract checks, lint,
formatting, documentation checks, and secret scans. Native browser review
checked the chart labels, Dashboard column, selected-plant value, and plant
headers. At that verification, the repository changes were still local and
uncommitted; the record describes the live workbook and Apps Script deployment
at that point.

### Current weight difference and plant headers

**Current weight difference (g)** means **latest measured whole-pot weight minus
the last completed dry reference for the current pot setup**. For example,
364 g latest minus 349 g dry displays **+15.0 g**. Negative differences remain
visible; zero displays **0.0**. Missing or invalid readings and dry references
stay blank. This differs from the change since the preceding reading already
shown in logger chart tooltips. It is a weight comparison, not a soil-moisture
reading or an instruction to water.

- **Dashboard I6:I36** follows Latest weight and Dry weight. The table now spans
  **A:Y**. Predicted dry date moves to **J**, recommended water date to **W**,
  watering guidance to **X**, and Weight measurements to **Y**.
- **P01–P30 headers** show the signed difference in **B8:C8**, Last weighed in
  **B9:C9**, and Pot / setup in **B10:C10**. History still begins at row 11.
  Green title bars and blue Weight, gold Care Forecast, and purple Data Quality
  sections distinguish labels and values; the scientific name remains italic.
- **Daily care F40:F70** uses the same label and signed gram formatting.
- **Insights N228:R228** shows the selected plant's difference. The new
  comparison at **A586** shows the collection in fixed P01–P30 order with plant
  colors and numeric labels, retaining zero, negative, and missing values.

[`weight-difference.mjs`](weight-difference.mjs) builds the scoped native
requests from a fresh workbook snapshot. It rejects changed headers, occupied
helper cells, changed plant order, and repeat installation. Rehearse on a
native copy after making a Drive backup. Apply the data and formatting requests
first, read the calculated values, then apply the separate `addChart` request;
Sheets can discard series formatting before formula sources finish calculating.
The migration preserves the KPI positions, existing charts, canonical History,
and AppSheet staging schemas. The maintained logger source also includes the
column and header formatting for future deliberate workbook refreshes.

### Previous 5.20.2 baseline

As of September 9, 2026, production runs **logger 5.20.2** on immutable Apps
Script **version 82**, from source commit `cff580b`. The existing deployment
and phone URL are preserved. All three immutable files and Head sources match
the committed logger, and the authenticated page reports
`Connected · logger 5.20.2`. The live P01 chart shows its newest reading as
**364.5 g**, with **−1.5 g** compared with the preceding **366 g** reading.

The native backup is named **Garden Plant Tracker — before logger 5.20.2 —
2026-09-09**, stored in **My Drive → Archive → Garden Plant Tracker Backups**.
Exact before/after comparisons preserve all **755 History observations**,
**755 unique Observation IDs**, and **688 distinct Request IDs**. The checked
Baselines, Dry-down models, Daily care, Integrity, and AppSheet staging ranges
retain their entered values, formulas, and validations, with no formula errors.
No synthetic observation was submitted.

The logger and AppSheet intake installers completed without a schema migration.
Exactly one Head / Time-driven / Minutes timer / Every 5 minutes trigger remains
for `processQueuedAppSheetEntries`. Its September 9, 7:29:02 p.m. EDT scheduled
execution completed successfully, as did the version-82 `doGet` and
`getWebAppBootstrap` executions.

Local validation passed **717 logger tests**, coverage, strict type checks,
source-contract checks, lint, formatting, and secret scans. Desktop and 390 px
browser checks passed in light and dark themes, including chart popovers,
keyboard dismissal, focus return, and overflow checks. The source commit passed
the website and Pages, logger, Sonar, Socket, Gitleaks, and TruffleHog checks
before the Apps Script deployment.

### Logger 5.20.2 interface update

The forecast card puts each value below its label: **Water date***, **Reweigh**,
and **Forecast basis**. The basis is the estimate's method, such as
**Current-cycle curve**, rather than an additional date. A short asterisk note
keeps the water date conditional on actual dryness and plant condition.

Chart points and watering markers use the same styled help panels as the other
logger controls, with hover, tap, keyboard, and close-button support. Readings
and watering markers share one list sorted newest first. Every measured point
shows the signed gram change from the preceding measured reading in the same
cycle, in both its popover and list row; the first point has no earlier-cycle
comparison. This comparison uses chronological measurements even when the list
is displayed in reverse order. Chart explanations are separate list items.

### Previous 5.20.1 baseline

Earlier on September 9, 2026, production ran **logger 5.20.1** on immutable Apps
Script **version 81**, from source commit `8e8e820`. The existing deployment
and phone URL are preserved. All three immutable files and Head sources match
the committed logger, and the authenticated page reports
`Connected · logger 5.20.1`. The live P01 chart retains ten measured points,
with seven solid segments and two dotted gap connectors.

The native backup is named **Garden Plant Tracker — before logger 5.20.1 —
2026-09-09**. Exact before/after comparisons preserve all **755 History
observations**, **755 unique Observation IDs**, and **688 distinct Request IDs**.
The checked Baselines, Dry-down models, Daily care, Integrity, and AppSheet
staging ranges retain their entered values, formulas, and validations, with
no formula errors. No synthetic observation was submitted.

The logger and AppSheet intake installers completed without a schema migration.
The queue-trigger installer created the five-minute Head trigger and removed
its predecessor. Local validation passed 711 logger tests with 99.86% line
coverage, strict type checks, source-contract checks, lint, formatting, and
secret scans. Desktop and 390 px browser checks passed in light and dark themes.
The source commit passed Pages, Sonar's quality gate, Codecov, Socket, Gitleaks,
and TruffleHog checks before the Apps Script deployment.

### Logger 5.20.1 interface update

The 5.20.1 interface adds a remembered **Hide charts / Show charts** control
beside the photo toggle. It hides the complete current-cycle chart and its
readings without changing photo visibility or the selected plant. Dotted
connectors now span excluded readings and intervals longer than 48 hours;
measured points, nearby solid segments, watering markers, and the previous dry
reference keep their distinct meanings. The chart legend and expanded readings
explain that dotted connectors do not add measured observations.

Plant names have stronger visual emphasis, scientific names are italic, and
the portrait and inventory ID share the top row. The label badge sits at the
right of the scientific-name row. The water date, reweigh window, and forecast
basis share a row where space permits and become compact rows on phones.
Dates, weights, chart facts, selected plant names, and label badges have distinct
formatting and icons. The active **Not weighed today** filter is amber, and
its ordinary remaining-count helper is removed. Empty-search guidance remains
available. Metric icons have slightly more space above their labels.

The release changes client presentation and the logger version only; History,
AppSheet staging schemas, weighing-day boundaries, and save/queue behavior
retain their existing contracts.

### Previous 5.20.0 baseline

Earlier on September 9, 2026, production ran **logger 5.20.0** on immutable Apps
Script **version 80**, preserving the existing deployment and phone URL.
All three immutable files match the checked-in sources, and the authenticated
page reports `Connected · logger 5.20.0`.

The protected **Daily care** tab now has a rolling seven-day weighing and
inspection calendar at **A6:H36**, supporting weights and forecast windows at
**A40:H70**, and integrity checks at **A73:H90**. It keeps the existing sheet ID,
protection, and supporting-table filter criteria. Care days roll at 4:00 a.m.
in `America/New_York`, with minute recalculation. Water checks remain conditional;
neither a forecast date nor a 1–2 g/day loss rate automatically authorizes water.

The native backup is named **Garden Plant Tracker — before rolling Daily care —
2026-09-09**. Exact before/after comparisons preserve all **755 History
observations**, **755 unique Observation IDs**, and **688 distinct Request IDs**.
Baselines, Dry-down models, Integrity, and both AppSheet staging tables retain
their entered values, formulas, and validations. The live calendar has no formula
errors. No synthetic observation was submitted to production.

The Daily care, logger, AppSheet intake, and queue-trigger installers completed
successfully. The queue installer replaced the existing trigger without adding
duplicates. Exactly one Head / Time-driven / Minutes timer / Every 5 minutes
trigger remains. Scheduled queue runs and versioned `doGet` and
`getWebAppBootstrap` executions completed successfully.
No History or AppSheet schema change was needed. A native workbook
copy passed 21 scheduling cases, including midnight and the exact 4:00 a.m.
boundary, and two consecutive installer runs. Local validation passed 709 logger
tests with 99.86% line coverage, strict type checks, source-contract checks,
ESLint, Remark, Prettier, and secret scans. The full external link check encountered
Wiley's HTTP 403 on the verified root-study DOI; the citation remains intact.

### Previous 5.19.6 baseline

Earlier on September 9, 2026, production ran **logger 5.19.6** on immutable Apps
Script **version 78**, from source commit `9f43791`. The existing deployment
was updated in place, preserving the phone URL. All three immutable files and
the Head source match the committed logger, and the authenticated page reports
`Connected · logger 5.19.6`.

The logger, AppSheet intake, and queue-trigger installers completed successfully.
No schema migration was needed. Exactly one Head / Time-driven / Minutes timer /
Every 5 minutes trigger remains for `processQueuedAppSheetEntries`, and its
September 9, 12:14:45 a.m. EDT execution completed successfully. Version-78
`doGet` and `getWebAppBootstrap` executions also completed successfully.

The native backup is named **Garden Plant Tracker — before logger 5.19.6 —
2026-09-09**. The backup and post-install comparison preserve all 738 History
observations, their 738 unique Observation IDs, and 671 distinct Request IDs with
their event-row grouping. Baselines, Dry-down models, Daily care, Integrity,
and both AppSheet staging tables retain their entered values and formulas;
the checked derived ranges have no formula errors. No synthetic observation
was submitted.

The source commit passed logger coverage, website and Storybook checks, Pages
deployment, Sonar's quality gate, Codecov, Socket, Gitleaks, and TruffleHog.
The published booklet CSS and JavaScript match the committed sources, and
the public Storybook index includes its introduction and 31 story/doc entries.

### Compact phone controls in 5.19.6

The 5.19.6 interface keeps List, Labels, and the Not weighed today toggle on
one row. The filter is a keyboard-accessible toggle button and keeps the
current plant available while excluding other saved or queued weights.
Progress reads `X Saved today` and `X Queued`; the 4:00 a.m. weighing-day
cutoff and daylight-saving handling are unchanged. Extra chooser and repeated-care
helper text is removed. Mobile cards use tighter spacing, the portrait and plant
ID stay together, photo visibility sits with the plant links, and Recent History
has one heading row with its entry-count selector.

### September 7 baseline

The September 7, 2026 deployment identified the logger as **5.19.5** on immutable
Apps Script version **77**, matching source commit
`9eac2be`. Native Apps Script now has strict type and lint gates, checked domain
contracts, and validated input and sheet-read boundaries.
The selected plant name has an SVG icon and a vertically centered row below the
pot labels. Daily progress has separate saved and queued badges, the plant status
stays on one line, and current-cycle charts have a larger plot, a visual legend,
and structured dates and readings. Entered weights show independent comparisons
with the latest reading and the last completed Dry, and the compact Not weighed
today control includes the weight icon. Saved-today progress resets at **4:00 a.m.
in the workbook's America/New_York timezone**, including daylight-saving changes;
readings before that cutoff belong to the previous weighing day.
History-backed daily progress, filtered History, refreshable summaries,
current-cycle weight charts, input comparisons, and recoverable saved-entry
corrections are live. The protected Daily care sheet and linked Dashboard
Integrity indicators are installed. Dashboard hides its title row (1), spacer
rows (4–5), and Page/View column (A). The physical freeze remains at row 6 and
column C, leaving three visible frozen rows and the two visible identity columns.
The merged Plants tracked KPI remains visible in B2:B3. These native presentation
settings preserve all A:X formulas and survive the existing Dashboard refresh;
restore them with `hiddenByUser` dimension updates if the sheet is rebuilt.
The existing production deployment was updated in place, so the production URL
above remains unchanged. Treat these values as a handoff baseline, not a
substitute for checking `GARDEN_LOGGER.version`, `clasp versions`,
`clasp deployments`, and the authenticated live page before a future release.

The September 7 UI patch preserves only correction drafts with actual edits;
opening and closing an unchanged correction no longer creates a recovery banner.
Edited drafts offer Resume and Discard, with submitted corrections still protected.
All three immutable deployment files match the committed source, the authenticated
page reports `Connected · logger 5.19.5`, and the logger/intake installers completed
successfully. The source commit passed CI and the Sonar quality gate with no issues.
The queue trigger was replaced in place: exactly one five-minute
`processQueuedAppSheetEntries` trigger remains and has run successfully.
The native backup is named **Garden Plant Tracker — before logger 5.19.5 —
2026-09-07**. The post-install comparison preserved all 726 History observations,
their 726 unique Observation IDs, and the 659 distinct Request IDs with their
event-row grouping. Baselines, dry-down model formulas, and AppSheet staging
values were unchanged; the new Insights helper calculated without errors.

- `History` and `History view` contain 42 physical columns, A:AP. AN stores
  `Rotation (°)`; AO stores `Watering application`; and AP stores the optional
  measured `Water amount (mL)`.
- `App entries` contains 34 physical columns, A:AH. AF stores `Rotation (°)`;
  AG and AH store the watering application and optional amount; and Plant ID
  validation covers P01-P30.
- `App bulk` contains 54 physical columns, A:BB, with P01-P30 weight fields and
  the two watering fields at BA:BB. The current installer recognizes the older
  P01-P22, intermediate P01-P28, P01-P30, and pre-watering contracts, inserts
  only missing columns, and preserves staging rows and trailing care fields.
- `Plant tracker`, `Baselines`, `Quick log`, and the individual workbook tabs
  include P29-P30. The native `QuickCareLog` table covers
  `'Quick log'!A4:O34`, including the two logger-managed watering fields at N:O.
  Canonical History retains its 42-column append-only contract.
- `Dashboard` contains 24 columns, A:X. Its new `Weight measurements` column
  counts active, positive measured Weigh events for each plant.
- Detailed entry supports 12 events: Water, Weigh, Measure, Check, Rotation,
  Clean, Prune, Repot, Flower, Photo, Pest, and Other. Rotation defaults to 90°.
- A weight and a Water event remain independent inputs. The logger no longer
  asks for Dry/Wet/Routine: it stores new weights as `Routine` for append-only
  compatibility and derives states from completed watering cycles in summaries.
  A same-save watering weight is Wet; otherwise, the first positive weight
  within five days after Water is Wet. Only the final eligible non-Wet reading
  before the next Water is Dry, and later readings in an open cycle remain
  Routine. Nutrient choice, product, and amount are
  remembered across single and bulk logger entry for the current browser
  session. The live staging columns validate against `MSU 13-3-15` and
  `SuperThrive Foliage Pro`; the logger presents the same exact choices as
  mobile-logger dropdowns. Older product text remains untouched in History.
- Logger 5.16.3 sorts the compact label picker from `A1`–`H3` in natural
  alphanumeric order, then presents numbered labels `#1`–`#6` last, without
  changing canonical `P01`–`P30` request order. P29-P30 cached photo summaries
  are live and use verified 960 px Gyazo thumbnails.
- The selected-plant summary shows the last completed-cycle Dry reading. The
  first eligible reading within five days after the latest Water is Wet; later
  lower readings remain Routine until the next Water closes the cycle.
  Removed, non-Weigh, invalid, old-setup, and nonpositive records are ignored.
  Plant photos can be hidden without creating image requests, and that
  preference persists locally between sessions.
- The list and label pickers reuse the field guide's plant-specific multicolor
  portraits as small cached SVG image assets, with a built-in generic plant
  fallback. Keeping the detailed portraits out of the Apps Script HTML makes
  each logger load substantially smaller. Recent History keeps a neutral card
  surface with a slim event-color edge and restrained badge/gradient accents
  instead of full tinted cards.
- The AppSheet bridge uses exactly one five-minute
  `processQueuedAppSheetEntries` trigger. Reinstalling it creates the replacement
  first, then removes every previously matching trigger so a transient creation
  failure cannot leave the bridge without a schedule.
- Logger 5.17.0 learns reliable completed dry-down cycles for the same plant
  and pot setup, then blends fresh readings into a historical forecast. The
  logger shows a reweigh window and its basis; existing Dashboard and AppSheet
  fields receive the same model.
- The 5.17.0 rollout used a native Drive backup named
  `Garden Plant Tracker — before dry-down learning 5.17.0 — 2026-09-04 19-49 EDT`.
  The scoped installer preserved all 661 canonical History records, including
  the one Removed record, with 661 unique observation IDs and no duplicate
  active request/plant/event keys. All 5,725 checked workbook formulas were
  error-free. No AppSheet table regeneration was needed.
  Version 62 simplifies the forecast decisions without changing any of the
  30 live-data model results; the cleanup also passed the native Sheets fixture.
- The 5.17.1 portrait rollout published all 36 reviewed SVGs before updating
  the existing Apps Script deployment to version 63. All three immutable
  deployment files match the committed source. A native Drive backup named
  `Garden Plant Tracker — before icon caching and AppSheet review — 2026-09-04`
  was created. The post-deployment read preserved all 661 History records and
  their formulas exactly, with 661 unique observation IDs, no duplicate active
  request/plant/event keys, and no errors in the checked History, tracker,
  Baselines, staging, and Quick log ranges. No workbook writes were needed.
  That rollout's browser follow-up was pending at the time; the September 5
  verification below supersedes that runtime limitation.
- The 5.18.0 rollout verified the authenticated stable page, all 30 inline
  bulk-list SVG portraits, selection preservation between List and Labels,
  and the form/actions → nonempty queue → Recent History order. No test
  observation was submitted. Pages artwork was published before version 64.
- The native September 5 workbook backup and separate disposable rehearsal
  preceded the scoped chart/formula/formatting repair. The final comparison
  preserved all **691 History records and their formulas**, with 691 unique
  observation IDs and no duplicate active request/plant/event keys. All 7,558
  checked formulas across 46 tabs were error-free. All 537 active weight values
  remained identical in the chart helper; all 22 visual estimates remained in
  History. Of 98 chart definitions, 95 were repaired or extended without moving
  any chart. See the [audit receipt](./WORKBOOK-AUDIT-2026-09-05.md).
- The watering-plan rollout gave Baselines 36 derived fields, Dashboard 23,
  and the hidden model 16. Dashboard now has the additional weight-count field.
  Twenty plants currently have conditional planning dates; money tree and
  split rock retain inspection-based guidance. AppSheet **1.100099** is saved
  and deployed: Baselines exposes 37 columns including `_RowNumber`, and its
  new Date and LongText fields are read-only, optional, and adjacent to Next
  dry check in Watering forecast. The changed read-only Insights data helper
  was also regenerated to 31 columns including `_RowNumber`; History and the
  staging schemas were not regenerated.
- Apps Script's editor/Execution API could not start the scoped installer, so
  the watering-column formulas and formatting were applied through the native
  Sheets API from the checked-in installer functions after a successful copy
  rehearsal and fresh preflight. The existing queue trigger was re-saved through
  its native editor with Head / every five minutes, leaving exactly one matching
  trigger. The queue processor and version-64 web app have successful executions.

The [Dry-down learning](#dry-down-learning) section explains the forecast rules.

The [September 5 workbook audit](./WORKBOOK-AUDIT-2026-09-05.md) documents the
scoped repairs to chart bindings, measured-only helpers, summary coverage,
conditional formatting, and display precision, including the native-copy rehearsal.

The subsequent [AppSheet review](./APPSHEET-REVIEW-2026-09-05.md) published
AppSheet **1.100104** with all thirty illustrated plant/planter portraits,
corrected Quick Log navigation, P01-P30 bulk validation, nutrient amounts with
units, clearer prompts, protected processing receipts, and a corrected
current-cycle chart filter. It preserved the
logger's existing 5.18.0/version-64 deployment and canonical workbook data.

The later 5.18.1 patch fixes portrait flashing during plant selection. External
Edge checks at phone and desktop widths retained all 30 decoded SVGs on the
first frame after a tap; the previous renderer retained none and briefly showed
zero ready portraits. All 222 logger tests and the coverage gate passed, along
with GitHub CI, SonarCloud, Codecov, and security checks. The authenticated stable
page reported `Connected · logger 5.18.1`, and all three immutable version-65
files matched the committed source at that rollout.
The native pre-verification Drive backup and post-deployment comparison preserve
all 691 History records and their formulas exactly, including 691 unique
observation IDs, one Removed record, and no duplicate active request/plant/event
keys. All 6,874 checked formula cells are error-free. The logger and AppSheet
intake installers completed successfully; the bulk installer reported no
migration. The single Head queue trigger remains scheduled every five minutes
and has run since deployment. No synthetic observation was submitted.

The 5.18.2 interface update uses immutable version 66 at the same production
URL. All three deployment files match the committed source, and all 83 public
UI SVGs plus the shared sprite match their reviewed files. The live logger
reports `Connected · logger 5.18.2`; all 82 embedded controls use native
64-unit geometry, and all 30 plant-picker portraits decode successfully.
The 38 portrait exports and their cache revision remain unchanged. All 283
focused logger, icon, and site tests passed, along with CI, SonarCloud, Codecov,
and security checks. A fresh native Drive backup and post-installer comparison
preserved all 691 History observations, formulas, and checked validations;
6,874 checked formula cells have no errors. Both installers completed without
an intake migration, and the queue installer replaced the previous trigger
with exactly one Head trigger scheduled every five minutes. Version-66 web-app
executions and a post-deployment time-driven queue execution completed
successfully. No synthetic observation was submitted.

The 5.18.3 cleanup was published on immutable version 68 at the same production
URL. All three immutable files matched the committed source, and the authenticated
phone-width page reported `Connected · logger 5.18.3`. It preserves the portrait
cache revision and the selection-rendering fix. The server cleanup preserves
retry behavior and mixed Sheets cell values, with 2,463 comparisons against the
previous source and 341 passing unit tests. Native Vitest execution fixes the
source-offset mismatch in coverage reporting, allowing removal of all 75 old
V8 ignore comments; branch coverage is 97.3% against the unchanged 90% floor.
GitHub checks, Codecov, and SonarCloud pass, with zero open Sonar issues or
security hotspots.

A native Drive backup named `Garden Plant Tracker — before mobile UI and strict
tooling 5.18.3 — 2026-09-05` preceded the installers. The final comparison
preserved all 691 History observations, 691 unique observation IDs, one Removed
record, and zero duplicate active request/plant/event keys. All 5,936 checked
formula cells are error-free, and the checked entered values, formulas, and
264 validations remain identical. The logger and intake installers completed;
the bulk intake reported no migration. The queue installer replaced one prior
trigger with exactly one Head trigger scheduled every five minutes. AppSheet
remains on verified version 1.100104 with portrait revision `2e71bf2a701aa61f`.
Version-68 web-app executions and the replacement time-driven queue execution
completed successfully. No synthetic observation was submitted.

## Plant summaries and History feedback (5.18.4)

The selected plant's information appears above the List/Labels picker. A name
line beside the picker updates immediately after a selection; mouse hover and
keyboard focus can preview a label's plant name. This gives touch users the
name without relying on a browser's hover-only tooltip.

The summary keeps its main metrics in two columns and the Waterings,
Size logs, and Weights totals in three equal cells on a phone. Counts cover
active History across pot setups. Size logs counts Measure events, so a
single height-and-width observation counts once. Weights counts positive
numeric Weigh readings and excludes estimates and Removed rows.

Average water interval describes the elapsed time between recorded Water
events; it is blank until there are at least two valid dates. **Cycle avg
loss** describes net whole-pot mass loss per elapsed day in the current pot
setup and watering cycle. Its help includes the observed duration and latest
usable interval, making changes in drying speed visible. It needs at least a
day of comparable measured readings; partial watering, ambiguous setup changes,
or conflicting weight gains withhold the rate. Neither average is a watering
schedule or a replacement for inspecting the plant and root zone.

Water dates retain **if ready** beside the compact label. Tap, hover, or focus
the help controls for the full readiness guidance, reweigh-window explanation,
and forecast-basis explanation; Escape dismisses the help. Recent History uses
cached plant portraits to the left of each entry. Refreshing its length shows
a local loading status while the entry form remains usable. Failed refreshes
retain the previous entries, and older responses cannot replace a newer request.
Confirmed single, bulk, and queued saves also refresh the plant summaries in
the background. New watering and weight observations therefore update the
totals and current-cycle figures without reloading the page or clearing a new
entry already being typed.

`installDashboardWeightCounts()` adds **Weight measurements** at
`Dashboard!Y6:Y36`. Its count uses the same measured-weight criteria as the
mobile summary. It preserves the existing A:X columns and all canonical and
staging schemas; `refreshGardenWorkbook()` also includes the new column when
the complete generated Dashboard is deliberately rebuilt. Dashboard is not an
AppSheet source table, so this addition requires no AppSheet regeneration.

The September 6 rollout published logger 5.18.4 on immutable version 70 at the
same production URL. All three immutable files match source commit `951e545`.
The authenticated phone-width page reports `Connected · logger 5.18.4`;
the final mobile review shortened the measurement count label to **Size logs**
so individual letters do not wrap. Desktop and 390 px light/dark checks covered
the metric alignment, portrait display, picker-name feedback, local History
loading, and keyboard/touch-friendly help. The full suite passed 393 tests;
the final logger suite passed 299, with 97.43% branch coverage against the
unchanged 90% floor. Type, lint, CI, SonarCloud, Codecov, and security gates pass.

A native Drive backup named `Garden Plant Tracker — before logger summaries
5.18.4 — 2026-09-06` and a separate native rehearsal copy preceded the scoped
Dashboard installer. All 30 weight totals match an independent count of the
546 valid measured weights. The final comparison preserved all 700 canonical
History records, 700 unique observation IDs, the one Removed record, and zero
duplicate active request/plant/event keys. All 6,636 checked formula cells are
error-free; the existing entered values, formulas, and 8,416 checked validations
remain identical. The logger and intake installers completed without a bulk
schema migration. The replacement Head queue trigger is the only matching
trigger, runs every five minutes, and has completed a scheduled execution.
The final versioned web-app executions also completed successfully. AppSheet
remains on verified version 1.100104 with portrait revision `2e71bf2a701aa61f`.
No synthetic observation was submitted.

## Plant summary and help polish (5.18.5)

The selected plant's 64-unit SVG portrait sits at the top right of its summary,
above the plant ID. The photo toggle lives at the summary's bottom right and
retains focus and its stored preference through updates. Hiding photos keeps
the cached portrait visible. The six metric pills use centered labels, values,
and supporting text, matching the three activity totals.

Latest weight also shows its signed difference from the last completed dry
reading in the current pot setup, for example **+21.5 g vs last dry**. Missing
or invalid readings do not produce a difference. This is a whole-pot mass
comparison, not a measurement of remaining water or a watering instruction.

Help panels have a colored heading, a close button, separated paragraphs, and
highlighted cautions. Only one panel opens at a time. A mouse hover or keyboard
focus opens temporary help; a tap or activation pins it until another tap,
outside interaction, focus departure, Escape, or page movement dismisses it.
The panel stays inside the viewport and can scroll internally. A brief pointer
leave delay allows moving from the trigger into the panel without losing it.
Opening another help control clears the previous pin. Closing from inside the
panel returns keyboard focus to its trigger without reopening it.

The September 6 rollout published source commit `73a0010` at the existing
production URL. All three immutable version-71 files match that commit. The
authenticated page reports `Connected · logger 5.18.5`; external Edge checks
verified the summary and help at desktop and 390 px widths in light and dark
themes, including decoded portraits and collection photos. All 324 logger
tests passed, including 125 client tests, and the server retained 97.43% branch
coverage. Type, lint, formatting, HTML, security, GitHub Pages, SonarCloud, and
Codecov checks passed before deployment.

A native Drive backup named `Garden Plant Tracker — before summary and help
polish 5.18.5 — 2026-09-06` preceded the installer verification. The post-rollout
comparison preserved all 700 canonical History records, 700 unique observation
IDs, 6,636 checked formulas, and 8,416 validations. There were no formula errors
or duplicate active request/plant/event keys; Dashboard weight counts still
matched all 546 active measured weights. Logger and AppSheet intake installers
completed successfully without a schema migration. The queue-trigger installer
created one Head trigger, removed its predecessor, and retained the verified
five-minute schedule. Its first scheduled run at 17:35:30 EDT completed
successfully, as did the version-71 web-app executions. No synthetic
observations were submitted.

## Daily workflow (5.19.0)

The September 6 rollout published immutable version 72 at the existing phone
URL. All three immutable files match commit `065b5d2`; the public history helper
also matches the committed source. The authenticated live logger reports
`Connected · logger 5.19.0` and restores nine plants' saved weights for the
workbook's September 6 day. These counts describe that verification snapshot.

A native Drive backup named `Garden Plant Tracker — backup before logger 5.19.0
daily workflow — 2026-09-06` preceded the structural changes. The final comparison
preserved all **700 canonical History records**, their values, formulas, formats,
and checked validations, with 700 unique observation IDs and no duplicate active
request/plant/event keys. All **17,447 formula cells across 47 sheets** were
error-free. Every Daily care weight/date pair matched an independent History
selection and Baselines, and all thirty dry-weight differences matched their
current-setup references. The only additional native formatting changes were
copies of the former merged title's format after splitting Dashboard at the
freeze boundary; its values and validations stayed unchanged.

The logger, AppSheet intake, Daily care, and queue installers completed
successfully. Existing canonical and staging column counts remain unchanged;
the App bulk installer needed no migration. The single replacement Head queue
trigger is scheduled every five minutes, and its 21:15:54 EDT scheduled execution
completed successfully. Version-72 bootstrap and filtered History executions
also completed successfully. No synthetic production observations were submitted.

Validation passed 740 repository tests, including 639 logger tests. Logger
coverage reached 100% of executable lines and 99.39% of branches without changing
the gates. Types, lint, formatting, browser checks, and GitHub checks passed;
SonarCloud reported zero open issues or hotspots, and Codecov reported 99.63%
project coverage. Native disposable-copy rehearsals exercised atomic corrections,
exact retries, durable rejection recovery, correction chains, true blank cells,
canonical units, and native formula edge cases before production deployment.

The plant picker distinguishes **Queued** weights on this device from **Saved
today** readings confirmed in History. The **Not weighed today** filter uses
the workbook's timezone and a **4:00 a.m. day boundary**, excluding Removed,
estimated, invalid, and future readings. For example, a September 7 reading at
12:30 a.m. belongs to the September 6 weighing day; September 7 starts at 4:00 a.m.
The cutoff follows local wall-clock time through daylight-saving changes. Actual
History timestamps, chart times, and watering forecasts retain their original
meaning. Sending the queue does not erase saved progress. A fresh read restores
that progress on another device; cached data retains its last refresh time.

Recent History offers **All plants / This plant**, event filters, and expandable
notes, measurements, and event details. The server filters before applying the
requested limit. Its loading indicator stays inside History, and responses for
an older selection cannot overwrite the current result.

Plant info separates the latest weight's observation time from **Updated from
Google**, which describes when the displayed data was fetched. Refresh updates
the summaries and History while preserving the current plant, selected events,
typed values, setup edits, bulk selection, queue, and pending saves. Beside the
weight input, the logger compares the entered grams with the previous measured
reading in the current setup and shows the elapsed time. It never changes the
entered number automatically.

The compact current-cycle chart uses measured grams, watering markers, and the
previous completed Dry reference. It starts at the latest watering or setup
boundary. Invalid or excluded readings and gaps longer than 48 hours interrupt
the line. A corrected reading replaces its ancestor in the plotted evidence;
its retained audit row does not create a false gap. The chart describes observed
whole-pot mass, without converting its slope into a watering instruction.

### Daily care and Integrity

Daily care was retired on September 16, 2026 at the owner's request. Daily
reports are also archived. Use the watering map for recorded history and
current plant and soil checks for watering decisions. Do not
recreate the sheet or run `installDailyCareDashboard()` against production;
that compatibility installer and its tests document the old workbook layout.

Dashboard U2:X3 keeps **Data issues** and **Observations still needed**, now
linked directly to the visible Integrity sheet. These count check categories,
not unique plants or observations. Missing results show **Checks unavailable**.
Integrity's formula-error scan excludes the indicators to avoid a cycle and
contains no Daily care reference. Latest-weight/time selection, correction
ordering, recent-weight metrics, and the 4 a.m. care-day boundary retain their
logger behavior. The signed current-weight difference is in Dashboard I.

### Saved-entry corrections

**Correct entry** opens one saved History event. Choose to edit its details,
move it to another plant, or delete the entry. Provide a reason, preview the
exact change, and confirm. Other events from the same save remain separate and
unchanged. A move derives the destination label and valid setup at the observed
time from current inventory and its Repot history; those inputs are bound into
the preview. Event type remains fixed. Repot moves/deletions, uncertain setup
timelines, and date changes that invalidate a setup boundary are refused with an
explanation; coordinated setup migrations require a separate reviewed workbook
operation. Measurement units, quality, and method remain explicit.

Opening an entry without changing it does not create a recovery draft. Real
edits stay in this browser when the editor closes, and the banner offers
**Resume correction draft** or **Discard draft**. Discard removes only the unsent
correction; ordinary entry fields, queued observations, and History remain
unchanged. Pending requests keep their recovery draft until Google confirms the
outcome. Untouched drafts retained by older logger versions are cleared on load.

The four RPCs are `getWebCorrectionEntry`,
`previewWebObservationCorrection`, `saveWebObservationCorrection`, and
`getWebCorrectionStatus`. A preview binds the original revision and relevant
History context. A commit re-reads that context under the shared script lock.
Stale previews, changed headers, duplicate identities, unsupported fields, and
insufficient History capacity fail before any write.

The manifest enables Advanced Sheets v4. The commit uses one atomic
`Sheets.Spreadsheets.batchUpdate`: append a replacement row across the configured History schema (A:AQ in 5.32.0) and mark only
the original AJ as `Removed`. Edits and moves create an active replacement;
deletion creates a replacement already marked `Removed`, leaving neither event
active while preserving a durable audit receipt. The original values, formulas,
reason, and formatting are retained. The replacement receives a new Recorded time and
Request ID, the original save group, the immediate ancestor's Observation ID in
AE, and the correction reason in AF. Its M:O and AL:AM helper formulas are
generated for its new row. No correction increments the pot setup or writes
Baselines. The Apps Script menu's exclusion flow also locks and rechecks IDs
after its confirmation alert, then changes only AF and AJ.

Before calling Google, the client durably stores the immutable correction
payload and retry ID. A lost callback, reload, or retry checks that same payload.
History's replacement Observation ID embeds the request ID and operation digest,
so the original receipt remains discoverable even after a later correction or
exclusion. A matching receipt clears the pending operation; a missing receipt
permits retrying that exact request. A different payload cannot reuse its ID.
The preview never mutates History. Status checks cannot claim a different
correction as this request's success.

Before entering the atomic Sheets operation, the server stores and reads back
an operation marker in Script Properties. A deterministic validation rejection
before any attempted write stores a matching terminal result instead. The
client verifies that result's request and payload digests, clears only the
rejected pending request, and retains the correction draft for a fresh review.
An attempted write, transient failure, or missing receipt never becomes a
terminal rejection merely because a response was lost. A matching History
receipt remains authoritative. These operation markers are retained so delayed
retries cannot reuse a rejected request or misclassify an uncertain write.

For rollout, authorize Advanced Sheets in the disposable bound script and prove
the actual installer, correction, retry, and recalculation paths there first.
Then create a fresh native production backup and capture the canonical ranges,
deployment, and triggers. Publish an immutable version through the existing
deployment; run the logger/intake and queue-trigger installers when their
contracts change. Do not run the retired Daily care installer. Refresh the `Dry-down models!A2`
formula from `dryDownModelFormula_()` so its input includes AA and AE; this adds
correction ordering without changing its 16 output columns. Refresh only
`Baselines!C2:C31` and `E2:E31` from `latestMeasuredWeightFormula_()` for the
paired latest reading and date; preserve the other Baselines cells. Verify all History
records and staging schemas, the allowlisted presentation/formula changes,
successful executions, and exactly one five-minute queue trigger before calling
the rollout complete.

## Plant portrait caching

Logger 5.18.2 uses the shared 83-icon UI/category redraw from the canonical
sprite. Its 82 embedded controls use native 64-unit geometry with namespaced
gradients, clipping, reusable details, and accessible descriptions. UI icons
remain inline and require no separate image downloads. Plant-portrait caching
and the 5.18.1 selection fix remain in place.

Logger 5.17.1 loads portraits as they enter the visible picker area and shares
one download between repeated uses of a plant in the current page. The browser's
Cache Storage retains each SVG across reloads, including when the image server
is unreachable. This caches artwork only; it does not make the Google-hosted
logger itself available offline.

`npm run sync:logger-artwork` explicitly derives `PLANT_ICON_REVISION` from the current exported SVG inventory (55 portraits in 5.32.0). Ordinary website and artwork-export builds leave the logger source unchanged.
Each image URL includes this revision. The cache stores one entry per portrait
and replaces an older revision when needed, so future artwork updates do not
leave the logger stuck on old icons or accumulate a second complete set.
Publish the Pages assets before deploying a logger that refers to their revision.

If persistent image storage is unavailable, portraits use ordinary browser HTTP
caching. Missing images fall back to the built-in plant icon. Logger 5.18.0 gives
the shared P19 and P20 planters their own photo-informed portraits, independent
of their collection-contents links. Portrait caching never
clears the local draft, save-recovery, or queued-observation storage.

Logger 5.18.1 keeps label buttons and their decoded portraits in place when a
plant is selected. Rebuilding the grid on each tap briefly blanked every SVG
while the asynchronous image loader reattached cached artwork. Background plant
refreshes now update labels, order, and selection while replacing only changed
portraits. Phone hit-target recovery still replaces stale button hit boxes but
retains their images, so orientation changes do not restart portrait loading.

AppSheet uses a separate revisioned Drive folder and relative Image paths,
recorded in [`appsheet-plant-portraits.json`](./appsheet-plant-portraits.json)
and [`appsheet-plant-portrait.txt`](./appsheet-plant-portrait.txt). Its native
mobile offline-content setting is enabled, but browser AppSheet does not
provide the same offline image cache. See the
[AppSheet storage and refresh procedure](../../docs/appsheet-companion.md#portrait-storage-and-caching)
before publishing a future portrait revision.

## Local development and tests

[`clasp`](https://developers.google.com/apps-script/guides/clasp) synchronizes
the checked-in files with the bound Apps Script project, lists deployments, and
reads execution logs. It does **not** emulate `SpreadsheetApp`, `LockService`,
`HtmlService`, or `google.script.run` on the local machine. The Vitest suite
therefore runs the real `.gs` source in a controlled Apps Script mock and opens
the real mobile HTML in a lightweight browser DOM.

For a logger version bump, edit only `GARDEN_LOGGER.version` in
[`plant-tracker.gs`](./plant-tracker.gs). Node tests and checks import
`LOGGER_VERSION` from [`scripts/logger-version.mjs`](../logger-version.mjs),
which reads that same constant from the unmodified Apps Script source and
validates its `major.minor.patch` format. Dated release notes retain their
historical versions; no generated version file or extra deployment file is needed.

Install exactly from the lockfile and run the logger suite:

```powershell
npm ci
npm run lint:apps-script
npm run typecheck:apps-script
npm run test:logger
npm run test:logger:coverage
```

The `.gs` files are checked directly by ESLint as classic scripts with read-only
Apps Script service globals. Actual trigger, menu, web-app, and operator entry
points are listed in `/* exported ... */` comments; private helpers still receive
unused-function checks. Node and browser globals are unavailable in this scope.

`tsconfig.apps-script.json` uses the shared strict TypeScript configuration,
`checkJs`, and `@types/google-apps-script`, with JSDoc and the domain declarations
in `types/apps-script*.d.ts`. Optional properties, unchecked indexed access, and
the declaration files themselves are checked. Apps Script files share a global
scope, so this project uses classic-script detection without isolated modules.
The checker discovers every `.gs` input and presents its exact contents to the
compiler through in-memory JavaScript filenames. It emits no build files and
reports diagnostics at the original `.gs` path and line. Simply adding `.gs`
to an ordinary `tsconfig` include would not check those files.

`npm run typecheck` includes this Apps Script check. The logger CI also runs
the dedicated lint, type, and checker regression gates before coverage.
VS Code associates `.gs` with JavaScript for ESLint and formatting, and its
**Run Task → Check Apps Script types** task links compiler errors to the source.
The existing Prettier JavaScript-parser override formats `.gs` files. These
development declarations and tools stay outside the three-file clasp push set.

The tests cover combined event inference, formula-safe text, request-ID
validation, single and bulk History reconciliation, lost callbacks, late stale
callbacks, the direct-save watchdog, picker persistence, adjustable recent
History, queue-storage failures and rollback, backup recovery, 30-entry
one-call queue sessions, success-path confirmation, bounded retry timing,
deterministic failures, and the Google Photos handoff. The coverage report
measures the Apps Script server file directly and is uploaded to Codecov in CI.
Statements, functions, and lines have 90% CI floors. Branch coverage also has a
90% floor; the one-sided guards marked with `v8 ignore next` have explicit tests
for both outcomes, but the V8 provider otherwise reports an uncovered synthetic
alternate branch for those lines. The inline client script is exercised by DOM
tests but is not included in the V8 percentage, because treating the complete
HTML file as JavaScript would produce a false source map. `npm run check:logger`
remains a fast source-contract smoke check.

For one-time `clasp` setup:

1. Enable the Apps Script API in your Google Apps Script user settings.
2. Run `npm run apps-script:login`. Google opens the authorization flow; finish
   that sign-in yourself.
3. Open **Project Settings** in the bound Apps Script project and copy its
   **Script ID**.
4. Create a local `.clasp.json` at the repository root. It is intentionally
   ignored by Git:

   ```json
   {
    "scriptId": "PASTE_THE_BOUND_PROJECT_SCRIPT_ID_HERE",
    "rootDir": "scripts/google-sheets"
   }
   ```

5. Run `npm run apps-script:status` to verify that only `plant-tracker.gs`,
   `Index.html`, and `appsscript.json` are in the push set.

Useful read-only commands are `npm run apps-script:deployments`,
`npm run apps-script:logs`, and `npm run apps-script:open`. Treat
`apps-script:pull` and `apps-script:push` as synchronization operations:
`pull` can replace local files, while `push` changes the remote Apps Script
project. A push does not update the versioned web-app deployment by itself; the
new version must still be assigned to the existing deployment.

The mobile logger stores an unconfirmed request ID and draft locally before it
calls Google. If the callback is lost, logger 5.8.2 and later check History for that exact
request on timeout and page load. A completed save clears itself automatically;
an absent or partial save keeps the draft available for an idempotent retry.
Logger 5.14.6 and later keep the HTML shell independent from spreadsheet reads and save
the last successful plant list in that browser for up to six hours. A recent
saved list opens immediately while Google refreshes it in the background, so a
slow or dropped iframe callback cannot hide the usable logger. Without a recent
saved list, maintained logger 5.40.1 waits 120 seconds per attempt, retries the read-only bootstrap once,
and then replaces the indefinite loading screen with **Retry connection** and
**Reload logger** controls. If Google
explicitly rejects a request and the follow-up History check confirms
that nothing was written, the same form can be corrected and saved under a new
request ID without using **Clear entry**. A timed-out request stays protected
until its result is known because it may still be running remotely.

The 5.14.7-and-later interface uses a self-contained multicolor SVG sprite for
navigation, event, metric, queue, and action controls, so those controls do not
depend on emoji fonts or external icon requests. Detailed plant portraits use
the repository's small standalone SVG exports from GitHub Pages and fall back
to the embedded generic plant icon if an asset is unavailable. Plant cards use
Gyazo's cached 960 px thumbnails rather than source-resolution captures; the
source-quality uploads remain available through the field guide and Gyazo
Collections. Existing current-photo previews cover P01-P30, including the P19 rehab
planter and P20 shared succulent planter, with a readable fallback if a remote
preview is unavailable. Archived P31/P32 have no owned-plant photos; their retained guide artwork is not an arrival image.

For a weighing session, the primary **Add to queue** button stores each
completed reading in this phone's local storage while keeping the current plant
selected, so pots can be weighed in any order. Pressing Enter from the weight
box performs the same queue action; **Save now** remains available as the
secondary direct-to-Google path. The optional **Advance to the next plant after
queueing** setting restores sequential entry and remembers that preference. The
queue is not cleared until Google confirms each request ID in History. A colored
queued marker identifies every plant with a weight in the queue. Separate
History-backed markers show weights saved in the current weighing day, beginning
at **4:00 a.m. in the workbook's timezone**;
the progress line and **Not weighed today** filter distinguish that saved
progress from local queued work. Weight-state controls stay collapsed unless the Weigh
event is active or a weight value is present.

Starting in Logger **5.48.3**, **Add round to queue** is the primary Bulk care action. Pressing Enter
from a single-line field also queues the round. The logger freezes the selected
plants, actions, event time, shared details and each plant's recorded rotation
endpoints before storing one queue entry per selected plant. An entry can have
several actions and therefore produce several History rows. Single and bulk
entries share the same 50-place queue and **Send queued** control. A round is
added in full only if it fits and both browser-storage copies can be verified.
This works offline after the logger and its plant list load.

**Save now** remains available for an immediate bulk save. Resolve any pending
direct bulk save through its original recovery before queueing another round.
Send and confirm any earlier queued repot for the selected pots before adding
a round that depends on the new setup. An existing queued rotation also needs
confirmation before another bulk rotation for the same pot. The saved payloads
use the existing per-plant History confirmation and request IDs. If part of a
bulk round is confirmed, the other plants remain queued for recovery.
AppSheet has a separate staging queue that continues to process through the
existing ten-minute Apps Script bridge.

Queued measurements are shown beside weight as `height × width unit` (or as a
single labeled dimension), so an unsent ruler reading can be reviewed without
reopening the draft. Measurement unit, quality, and method persist between
entries. New measurements default to inches and `Ruler / tape measure`; choosing
an estimated method automatically changes quality to `Estimated`.

Before the form clears or advances, the logger writes the complete queue to a
primary browser-storage key, reads it back to verify the exact data, and keeps a
second backup key. On reload it restores a missing or damaged primary copy from
that backup and displays a warning so the entries can be reviewed. If storage is
full or unavailable, the current form remains intact and nothing is sent.

One tap on **Send queue** starts a send session. Logger 5.8.2 and later submit the entire
durably stored queue—up to 50 observations—in one server call. Before the call,
every submitted entry is marked as attempted and both browser-storage copies are
read back and verified. The server validates the History schema and reads its
request IDs once, builds all valid new rows in memory, and commits them with one
contiguous History write and one spreadsheet flush. It also clears any stray
data validation inherited by the derived inch columns before writing those rows.

A complete successful callback is authoritative, so the client durably removes
confirmed IDs without making a redundant History status request. It checks the
expected plant and row count in History only after a failed callback, an
incomplete success response, the execution limit, or reload recovery. The queue
stays visible while sending. Missing IDs receive at most three grouped
automatic retries after 2, 5, and 10 seconds; validation errors, incomplete
History reservations, and request conflicts remain queued for review. The
45-second queue watchdog is informational and never enables a competing send or
invalidates the original callback. Only after six minutes thirty seconds—past
Apps Script's documented execution limit—does the client perform one final
History reconciliation and stop the automatic session. Every unresolved request
keeps its original retry ID, so later deliberate sends remain idempotent. Keep
the browser's site data until the queue is empty; clearing browser data also
clears unsent observations and their backup.

A completed request ID is treated as a duplicate only when its canonical
plant, event order, date, entered values, notes, dimensions, measurement unit,
and provenance still match. Reusing a completed ID with changed data returns a
non-retryable History conflict instead of silently accepting the changed entry
or adding a duplicate.

The logger also listens for browser offline/online changes. It will not start a
single, bulk-care, or queued server save while the device reports that it is
offline. Focus, visibility, and orientation changes no longer cancel an active
request. They schedule one debounced recovery check, while an active queue send
remains exclusively controlled by its callback and six-minute-thirty-second
limit. This keeps a phone rotation from unlocking the form while Google is still
writing.

## AppSheet companion intake

The bridge runs every **ten minutes**, approximately **144 scheduled checks per
day**. Each run checks both staging tables and attempts the shared analytics
refresh. The former eight-minute reuse guard is removed: after a recent manual
refresh, skipping a ten-minute tick could leave calculated results beyond the
unchanged **15-minute** consumer freshness limit. Refresh leases, failed-refresh
recovery, manual recalculation, and immediate web-logger saves remain intact.

This reduces queue polling and workbook-opening attempts; it does not promise a
50% runtime reduction because analytics already normally refreshed about every
ten minutes. A sheet-edit trigger cannot replace the bridge: script/API writes
do not fire [Apps Script edit triggers](https://developers.google.com/apps-script/guides/triggers/installable#restrictions),
and analytics also depend on observation time and the selected plant/setup.

The AppSheet companion is a second phone-friendly entry surface, not a second
database. Its writable tables are the workbook's flat `App entries` and
`App bulk` staging sheets. The app must keep `Plant tracker`, `Baselines`, and
`History` read-only; saved care records still enter the canonical ledger only
through `processAppSheetEntry(entryId)`, `processQueuedAppSheetEntries()`, and
`saveWebObservationBatch()` in
[`plant-tracker.gs`](./plant-tracker.gs). Never configure an AppSheet form,
action, or automation to add or edit `History` directly.

The user-facing view map, visual assets, image-provenance rules, watering badge,
ten-panel Insights dashboard, per-plant chart dashboard, helper-table contract,
and sync troubleshooting are documented in
[`docs/appsheet-companion.md`](../../docs/appsheet-companion.md).

Each intake row has a stable `Entry ID` key and a deterministic
`appsheet-{Entry ID}` request ID. That makes automation retries idempotent: a
lost callback can safely call the bridge again without duplicating History
events. One AppSheet entry may select several events, and the bridge applies the
same validation, formulas, provenance, measurement conversion, pot-setup
handling, and event ordering as the mobile logger. When Weigh and Water are
recorded together, History stores Weigh first and Water second so the displayed
order makes it clear that the weight is the post-watering reading.

The AppSheet form contract is:

- `Plant ID` is a required Ref to `Plant tracker`; `Events` is a required
  EnumList containing the 21 choices in `WEB_EVENT_OPTIONS`: Water, Weigh, Mist,
  Humidity, Temperature, Light, Check, Inspect, Measure, Rotation, Move,
  Environment, Clean, Prune, Leaf VPD, Repot, Propagate, Flower, Photo, Pest, Other.
  Production activation is tracked separately above.
- Event-specific fields use `Show_If` and `Required_If` rules. Weigh requires a
  positive weight. Measure requires at least height or width and accepts inches
  or centimeters. Water records whether nutrients were used. Repot requires a
  pot size. Photo requires a URL, Pest requires both the issue and action, and
  degree-only Rotation accepts 1–360 degrees with a default of 90. The 5.46.0
  candidate adds cardinal endpoints with a required destination, blank degrees
  for an unknown start, and zero for a same-facing confirmation; native AppSheet
  activation is tracked in the candidate section above. Logger 5.32.0 adds
  a required 0–100 relative-humidity reading when Humidity is selected;
  the Decimal field stores percentage points, not a fractional Percent value.
- Mist requires targets and details for Other; optional measured mL must be
  positive. Move requires New location. Temperature requires a finite reading,
  Air/Soil target, and C/F unit, allowing zero and negative readings down to
  absolute zero. Environment requires aspect and New setting. Propagate and
  historical Support require their method/action and details. Leaf VPD uses
  its Device/Calculated mode and paired-input rules above. The bridge ignores stale
  hidden fields belonging to unselected events.
- New measurements default to inches, `Measured`, and `Ruler`; the server still
  normalizes chart values to centimeters while preserving the entered unit and
  derived inch values.
- `Created by`, `Created at`, request ID, History row count, and the save receipt
  are system fields. Users may inspect the status but must not edit the receipt.

The `App bulk` contract is deliberately narrower and faster: one row is one
collection-wide Water, Weigh, Water + weigh, Mist, Check, Inspect, Rotation, Move,
Environment, Clean, Prune, Propagate, Pest, or Other round. It stores `Round ID`, observation time, one action
selector, a compact EnumList of selected plant IDs, a hidden legacy weight-state
field, optional shared care details, and active gram fields for P01–P32 and
P35–P41 in production 5.40.0. P41 appends at BY after P39 BW and P40 BX;
the first 76 columns retain their positions and older 74- and 76-column queued
rounds remain supported. The retired P33/P34 columns remain blank-only compatibility fields. Empty weight fields are
skipped. `processQueuedAppSheetEntries()` combines the selected IDs and
nonblank weights into no more than one deterministic
`appsheet-bulk-{Round ID}-{Plant ID}` request per plant and sends the complete
round through one `saveWebObservationBatch()` call. A selected plant with a
weight becomes one Water + Weigh request; a selected plant without a weight is
Water-only; a non-selected plant with a weight is Weigh-only. New canonical
weight rows are stored as `Routine`; current-setup Dry/Wet/Routine labels are
derived when the workbook, logger, or public tracker reads them.
Other bulk actions use the selected IDs and their shared event-specific fields
without fabricating per-plant values. Leaf VPD, Temperature, Light, and Humidity remain
individual readings; their fields are absent from bulk staging.

In AppSheet, `Selected plants` is an EnumList of refs whose `Valid_If` is
`SORT(Plant tracker[Plant ID])`. Keep that expression in place so shared-action
rounds can select every current active record after the source schema changes.
The maintained `Round action` validation must cover all 39 active weight fields and require
the retired P33/P34 fields blank; keep
it aligned with [`appsheet-bulk-validation.txt`](./appsheet-bulk-validation.txt).
The prior P01-P22-only check rejected valid weigh-only rounds for newer plants.
`Nutrient amount` is Text in AppSheet, matching the Apps Script contract and
preserving entered units such as `1 mL/L`.

A normal collection-wide round therefore reaches History as one canonical batch,
while partial validation failures keep the round editable and retries recognize
plant updates that were already saved. Run `installAppSheetBulkSheet()` once
before adding or regenerating the table in AppSheet. Rerunning it migrates the
logger 5.10 weight-only header safely, then verifies the current headers,
validation, formatting, and hidden receipt columns.

Keep the `Detailed log` form's column order explicit so receipt fields cannot drift
back into the entry surface when the source schema changes. Place the new care
fields with their event details, omit `Status`, `Status message`, and `Saved at`, and keep
Save/Cancel at the top for long phone forms. Read-only plant and History cards
must not expose edit or delete actions; their action bars are limited to useful
navigation such as `Detailed log`, the field guide, and the referenced plant. The
`Needs attention` view keeps Edit, plant/photo navigation, and `Retry save`, but
does not expose Delete.
Both staging tables use `ADDS_AND_UPDATES`, and their system Edit actions are
shown only when `[Status] = "Needs correction"`. This keeps saved or processing
receipts inspectable without offering edits that the bridge will not consume.

New AppSheet rows start with `Status = Queued`. Do not configure an AppSheet
**Call a script** task for this bridge. AppSheet currently supports only
[standalone Apps Script projects](https://support.google.com/appsheet/answer/11997142),
while the production logger is intentionally container-bound. Copying the
writer into a standalone project would give it a separate script lock and allow
the AppSheet and mobile writers to race.

Instead, deploy the bridge with the existing bound logger and run
`installAppSheetQueueTrigger()` once from its Apps Script editor. The
installer creates a new ten-minute trigger first, then removes every older
matching bridge trigger, including legacy one-minute schedules. The final state
is exactly one trigger for `processQueuedAppSheetEntries()`; creating first
prevents a transient trigger-creation failure from removing the working
schedule. Every ten minutes, that function processes
up to 50 ordinary `Queued` or `Retry` observations and one or more complete
bulk rounds totaling no more than 50 observations per canonical batch through
`saveWebObservationBatch()`. This keeps AppSheet and the mobile logger inside
the same project lock. AppSheet requires no access to an Apps Script project,
and the companion app should not contain a second save bot. The status written
back to the intake row is authoritative:

- `Saved` means the expected History event rows are complete.
- `Needs correction` means the entry failed deterministic validation; keep the
  row editable, show `Status message`, and require a deliberate retry after the
  input is corrected.
- `Retry` means infrastructure was busy or unavailable. Keep the original
  request ID so the same entry remains safe to submit again.

The prominent `Retry save` action is available only when `Status` is `Needs
correction`. It changes only `Status` to `Retry`; it preserves the original
request ID and every observation field. Keep the status column visible in
receipt/detail views but hidden from forms with
`CONTEXT("ViewType") <> "Form"`, so users cannot manually rewrite the receipt.
Use narrow receipt formatting rather than recoloring the whole row: saved status
and timestamp use a green success treatment, queued retries use amber, and
`Needs correction` status/message use red. These rules make the current state
scannable without masking the observation fields that need correction.

Production access must require Google sign-in, must not allow every signed-in
user, and should be restricted to the workbook owner or an explicit allowlist.
The workbook uses spreadsheet formulas and queued form rows must reach the
workbook promptly, so leave server caching, delta sync, and quick sync disabled;
enable sync on start and automatic updates; and disable delayed sync. The bound
trigger attempts queued entries every ten minutes, and the next app sync
retrieves their receipts. Scheduling and execution can add delay. The app may
start offline so a field note can remain
queued until connectivity returns. Store content for offline use is enabled
for the relative Drive portrait paths; complete the first online download in
the native mobile app. External photo URLs and browser AppSheet retain the
offline limitations documented in the companion guide.
The app's primary views should expose the plant collection, current baselines,
active History, new-care form, and any intake rows needing correction. Do not
connect the generated Dashboard, Integrity, Insights layout, or individual
`P01`–`P30` pages as editable AppSheet tables. The intentionally connected
presentation helpers are the hidden, formula-only, read-only `App insight
activity`, `App insight calibration`, `App insight followups`, and `App plant
charts` sheets described in the companion guide. Removing an AppSheet table
definition does not delete its underlying Google Sheets tab.

The visual identity assets are
[`garden-plant-tracker-icon-v2.png`](../../assets/appsheet/garden-plant-tracker-icon-v2.png)
and
[`garden-plant-tracker-launch-v2.png`](../../assets/appsheet/garden-plant-tracker-launch-v2.png).
Keep the compact cactus-and-scale icon for the app/header mark and use the wide
plant-shelf artwork as the launch image. Both belong to this personal tracker;
they are not evidence of a plant identification or licensed archive photos.

## Production-readiness audit

The complete logger and workbook workflow was audited on August 16, 2026. The
current design intentionally uses one canonical `History` ledger and derives
the tracker, dashboard, insights, baselines, plant pages, and public views from
that ledger. The live workbook's formulas, validation, frozen regions,
conditional formatting, and plant-page structure were checked; no formula
errors remained. The `History` plant-name helper was restored to its row-2
anchor, and mobile recent activity now resolves names directly from `Plant
tracker`, so it is not coupled to that display helper or to the physical sort
order of History rows.

The main production safeguards are:

- **Durable client state:** drafts, pending requests, and queued observations
  are written locally before a server call. Queue writes are read back and
  compared, with a separate backup copy and a 50-entry bound.
- **Idempotent writes:** every request has a stable retry ID. Retries reconcile
  against the hidden History request-ID column and cannot silently duplicate a
  completed observation.
- **Unresolved saves:** source 5.44.1 keeps single/bulk request identity after
  timeouts, missing History status, and generic RPC failures, including page
  restoration and older cached replacement flags. Explicit Clear actions warn
  before discarding an unresolved request. Confirmed-save cleanup verifies
  browser removal before dropping pending state; a cleanup failure retains the
  original retry identity. Google's
  [failure-handler contract](https://developers.google.com/apps-script/guides/html/communication#failure_handlers)
  includes a server that does not respond, so an error alone cannot prove that
  an earlier call stopped.
- **Native entry constraints:** `QuickCareLog` uses Google Sheets table column
  types for row-level checkboxes, dropdowns, dates, and numbers. The installer
  configures only the bulk controls so it does not conflict with those native
  types, and warning-only protections guard the managed identity and History
  provenance/status columns without blocking intentional maintenance.
- **Safe batch behavior:** queue validation happens before the lock. One script
  lock protects the whole submitted queue, the History identity/request columns are read once,
  ordinary observations are written contiguously, and each result is returned
  independently. A complete callback removes successful phone entries directly;
  failure recovery verifies History before retaining only unresolved entries.
- **Committed writes:** each locked spreadsheet mutation calls
  `SpreadsheetApp.flush()` before releasing the script lock. This follows
  Google's guidance for committing pending spreadsheet changes while exclusive
  access is still held.
- **Asynchronous recovery:** every important `google.script.run` call has a
  success and failure path. Queue callbacks remain valid past the informational
  watchdog, missing IDs use bounded backoff, and page restoration reconciles
  attempted IDs without silently resuming network writes.
- **Touch hit-test safety:** touch devices keep the action bar in normal
  document flow instead of a sticky blurred compositor layer. Physical taps
  reported on action buttons or label-grid choices are rejected when their
  coordinates fall outside the visible target. Rotation and viewport resize
  events rebuild the label targets and refresh layout geometry without
  discarding the current entry.
- **Efficient reads:** bootstrap data is read in rectangular batches. One
  shared History snapshot supplies both current pot sizes and recent activity,
  eliminating duplicate full-ledger scans while keeping manual spreadsheet
  edits immediately visible. Plant records are also reused during queued saves,
  batch status checks scan all requested retry IDs together, and recent activity
  sorts timestamps in memory instead of depending on the user's current sheet
  sort.
- **Versioned deployment:** production uses a versioned deployment whose
  deployment ID is updated in place, preserving the phone URL. Head deployments
  remain for testing only.
- **Verification:** Vitest executes the real server source with Apps Script
  mocks and the real inline client in a browser DOM. Server statements,
  branches, functions, and lines all have 90% CI floors.

This is deliberately production-grade for a private, single-owner garden
logger without pretending to be a distributed database. The unsent queue is
device-local and is not synchronized between phones or browsers. Do not clear
site data before the queue reaches zero. For operational review, use the Apps
Script **Executions** page and `npm run apps-script:logs`; the manifest already
enables Stackdriver exception logging. A standard Google Cloud project would
add richer Cloud Logging controls, but it is optional at this collection's
scale and would add account/permission maintenance.

The implementation follows Google's official guidance for
[Apps Script performance](https://developers.google.com/apps-script/guides/support/best-practices),
[asynchronous HTML-service calls](https://developers.google.com/apps-script/guides/html/reference/run),
[script locks and spreadsheet flushing](https://developers.google.com/apps-script/reference/lock/lock),
[production deployments](https://developers.google.com/apps-script/concepts/deployments),
[logging](https://developers.google.com/apps-script/guides/logging), and
[service quotas](https://developers.google.com/apps-script/guides/services/quotas).

## One-time installation

These steps describe initial installation. Existing production upgrades follow
the scoped migration and deployment guidance above; do not rerun installers
merely to add a chart or change formatting.

The repository contains the logger source, but Google does not install a
container-bound Apps Script merely because the repository is deployed. Install
or update it in the workbook once:

1. Open the [Garden Plant Tracker](https://docs.google.com/spreadsheets/d/1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0/edit).
2. Choose **Extensions → Apps Script**.
3. Replace the complete `Code.gs` contents with
   [`plant-tracker.gs`](./plant-tracker.gs), replace `Index.html` with
   [`Index.html`](./Index.html), and enable the manifest file before replacing
   it with [`appsscript.json`](./appsscript.json). Save the project.
4. Select `installGardenLogger` in the function menu and click **Run** once.
   Approve access to this spreadsheet when Google asks.
5. Return to the workbook and refresh it. A **Garden logger** menu should
   appear.
6. Do not create a synthetic production observation. When a real observation is
   due, save it through the mobile logger or AppSheet and confirm that the expected event row or
   rows appear at the bottom of `History`. If an end-to-end integration test is
   needed before then, create a native Drive copy of the workbook, bind a
   disposable script copy to it, and submit the test observation there.
7. For the phone interface, create a versioned web-app deployment or update the
   existing deployment to the new version. Keep **Execute as** set to the
   deploying user and access limited to the account that owns the workbook.

`refreshGardenWorkbook()` rebuilds the generated Dashboard, Baselines, and all current plant pages in one pass. If Google Sheets reports a service timeout during
that long presentation-only refresh, run
`refreshGardenWorkbookPages01To10()`,
`refreshGardenWorkbookPages11To20()`,
`refreshGardenWorkbookPages21To30()`,
`refreshGardenWorkbookPages31To32()`,
`refreshGardenWorkbookPages35To36()`, or the individual commands
`refreshGardenWorkbookPage37()`, `refreshGardenWorkbookPage38()`,
`refreshGardenWorkbookPage39()`, and `refreshGardenWorkbookPage40()` from the
Apps Script editor for whichever pages remain unfinished. The individual
commands are also available from **Garden logger → Refresh P37 page** through
**Refresh P40 page**.
These resumable commands rebuild only the named
plant pages; they do not write to canonical `History` or the AppSheet staging
tables.

The maintained page builder places history headers at **A140:L140**, its formula at
**A141**, and retains at least **5,139 rows**. Source 5.37.0 grows each page to
**140 plus that pot's actual observation count**, up to **row 50,140**, while
preserving any existing extra allocation. It preserves the summaries
and chart annotations in **rows 14:138**, while rebuilding the top header and
history. Keep those history spill cells free of manually entered content.
For the analytics migration, use the guarded request builder instead of a full
refresh; the [operator guide](WORKBOOK-ANALYTICS.md) defines its write boundaries.

The mobile app remembers the selected plant, theme, plant-picker style, and
recent-History length on that device. Both the single-plant and bulk pickers offer
**List / Labels / Table**. Labels uses natural pot-label order. Table places the
24 lettered pots in six columns and four rows, with R4 nearest the window at the
top and R1 nearest the room at the bottom; numbered pots retain natural label
order below the grid. Search and Not weighed today preserve empty table slots
instead of moving the remaining pots. Each picker remembers its own mode.
Selected round events can
be retained between plants; weight state is inferred and has no manual control.
Starting with Logger **5.48.5**, new bulk waterings have **Add nutrients**
checked. Uncheck it for plain water. Saving, queuing, or clearing a bulk round
restores that default. Single-plant waterings start unchecked. **Keep selected**
retains the single-plant choice and mix after saving or queuing. Resumed drafts
and pending requests retain their recorded choice in both modes. Each product
can have a shared usual dose, saved with **Save as usual dose** and recalled
with **Use saved dose**. The private logger uses one dedicated ScriptProperties
record, with browser caching for offline use. Opening/returning to the logger or
choosing **Refresh** synchronizes doses; legacy browser preferences fill only
missing products. Locked per-product updates reject stale replacements, and
shared saves require a confirmed connection. Preferences do not write History
or change AppSheet staging. Numeric dose and units are separate controls; one-off edits
do not overwrite the saved preference. **Other / recorded text** preserves
custom and older dose descriptions. The existing text payload and workbook
columns remain unchanged. The single-entry form
offers 21 actions. Bulk care offers Water, Mist, Check, Inspect, Rotation, Move,
Environment, Clean, Prune, Propagate, Pest, and Other; its newer shared-action
fields retain the same validation and retry handling as individual entry.
It deliberately clears measurements after each confirmed save. Bulk care has
its own remembered view, with cached SVG portraits and multiple selections shared
across views. Filtering or switching modes
does not discard selected plants; **Select visible** adds only the current
matches, and **Clear selection** removes all selections. Label buttons use
natural pot-label order outside Table's positioned group, while save requests
retain canonical P-ID order. The inline `TABLE_PICKER_ROWS` P-ID grid is checked
against `site/lib/watering-placement.mjs` and its maintained Markdown placement
source by the logger client tests. Keep both synchronized for arrangement changes;
a Move history event does not itself assign a grid position.
The desktop sidebar keeps the garden links. On both desktop and phones, the
active form's save/queue controls come first, followed by the phone queue when
it contains entries (or a storage warning), then Recent History last. Both entry
modes display the same queue, including plants from queued bulk rounds.
Source 5.44.1 lets queue controls wrap with enlarged text. Ordinary entry errors
remain next to their fields, link through accessibility metadata, and focus the
first affected control. Drafts preserve the separate date/time parts even while
one part is blank, with a fallback for older combined-time drafts. Corrections
check changed numeric values against server ranges before requesting a preview;
unchanged legacy values and supported signed or fractional readings remain valid.

Apps Script serves HTML inside Google's own sandboxed wrapper. The Google
authorship banner belongs to that wrapper and cannot be hidden by this project's
HTML or CSS. `doGet()` supplies the cactus favicon and mobile-capable metadata;
use the browser's **Add to Home screen** command to create a phone shortcut.

The reserved `onEdit` function is a simple spreadsheet trigger. Once the code
is saved in the workbook, ticking a checkbox runs it automatically; an
installable trigger is not required.

## Logging behavior

- In the spreadsheet's Quick log, editing Event, Weight, Height, Width, Plant condition, or Notes stamps
  `Started at` once. You can edit that timestamp before saving a backdated
  observation.
- One Save can append several event-specific rows. For example, `Water` plus a
  weight and height produces Water, Weigh, and Measure rows without duplicating
  the input values.
- Select Water explicitly when watering was part of the observation; entering a
  weight alone never creates a Water event. New weight rows are stored as
  `Routine`. Derived views mark a weight saved with Water as Wet. If that save
  did not include a weight, they use the first positive reading within the next
  five days. Only the last eligible non-Wet reading before the following Water
  becomes Dry. This preserves History and prevents an unfinished drying
  cycle's newest low from being mislabeled Dry.
- Height and width can be entered together or independently; both belong to one
  Measure row. The mobile logger accepts inches or centimeters and defaults to
  inches. `History` keeps normalized centimeter values for comparable charts,
  preserves the original entry unit, and calculates matching inch values. The
  logger also records whether the dimensions were measured or estimated and how
  they were obtained. Older pending drafts without an explicit unit remain
  centimeters because the pre-5.8 form was centimeters-only.
- Inspect records visual plant condition; Check records soil moisture. Legacy
  condition-only Check remains valid, without historical rewriting. Growing medium
  is recorded separately on Repot rows, so substrate descriptions no longer
  masquerade as dated plant-condition observations. Notes are attached to the
  first event created by a Save so text is not repeated across several history
  rows.
- Rotation records a clockwise-equivalent turn from 1–360 degrees and defaults
  to 90. Clean and Prune are lightweight dated events whose specifics belong in
  Notes.
- The current pot label and plant name are copied from `Plant tracker` at save
  time. Earlier History rows retain the label that was physically on the pot
  when the observation was made.
- `Pot setup` identifies a complete weighed configuration, not pot diameter.
  The August 14 medium change advances `P01`–`P18` to setup 2, even where the
  same physical pot and top dressing were reused. One `Repot` History event per
  container records the three-parts-Molly's/two-parts-perlite-by-volume change.
  Do not edit setup-1 History rows or average old-medium weights into the new
  dry/wet baseline. `P19`–`P22` remain on their existing setups.
- Row 3 can apply one Event to all plant rows or clear every Event cell.
- To exclude an incorrect saved observation, select its row on `History` and
  use **Garden logger → Exclude selected History observations**. Review the
  dated Plant ID, event, and weight preview, then confirm. The command preserves
  the original record and marks it `Removed` with a timestamped correction
  reason. Derived views ignore removed records, while the audit trail remains
  available. Do not delete whole sheet rows or erase calculated cells on a
  plant page.
- A Water event records one of four application styles: `Flood / soak-through`
  (the default), `Thorough`, `Partial`, or `Spot`. `Water amount (mL)` is
  optional and stays blank when volume was not measured.
- `History` A:L stores core observation data; M:O holds row-local derived
  values; P stores a hidden retry ID; Q:Z stores structured nutrient, repot,
  flower, photo, pest, and treatment details; AA:AJ stores durable
  observation identity, source, quality, correction, soil-moisture, medium,
  method, and status fields; AK:AM stores the entry unit plus automatic
  height/width inch conversions; AN stores rotation degrees; AO:AP store
  watering application plus optional measured milliliters; and 5.32.0
  appends relative humidity in AQ. The 5.33.0 source appends PPFD and illuminance
  in AR:AS. Source 5.35.0 appends 15 care fields in AT:BH, including canonical
  Celsius, Air/Soil target, and original temperature unit. Source 5.36.0 appends
  BI:BO for Leaf VPD. Production 5.46.0 appends BP:BQ for rotation facing and
  writes the complete A:BQ record block in one call so a failed service call cannot
  strand a request ID apart from its
  observation. Source 5.37.0 provides **50,001 History rows**, including the
  header, and full-ledger formula inputs use that same bound. Apply the
  [guarded capacity migration](history-capacity.mjs)
  before enabling the larger save limit; chart windows remain bounded without
  limiting the full-history summaries.
- The Bulk care tab can append Water, Mist, Check, Inspect, Rotation, Move,
  Environment, Clean, Prune, Propagate, Pest, or Other rows for every selected plant with shared details. Use single-plant
  mode for weights, measurements, repots, flowers, photos, and Temperature,
  Light, Humidity, or Leaf VPD readings because those values differ by plant.
- Photo events accept Google Photos share links and exact Gyazo capture links.
  **Open Google Photos** hands
  off to the app when the phone/browser supports Google Photos links, otherwise
  it opens the website. Select the image there, create a share link, return to
  the logger, and paste it. A browser file picker cannot return a durable Google
  Photos share URL. The public plant history opens the saved link; booklet
  display uses a separately published and verified Gyazo capture recorded by
  `scripts/publish-collection-photo.ps1`. Camera originals stay private and no
  new collection-photo binary is added to the repository.
- `Baselines` derives the latest completed Dry endpoint and the latest Wet
  anchor for the current setup. Wet is either a same-save weight or the first
  positive reading within five days after Water. Its dry-down model learns
  from reliable completed cycles, then updates the estimate with new readings;
  see **Dry-down learning** below. Its 34th
  physical field, hidden `Forecast sort date`, uses the predicted date when
  available and a far-future fallback otherwise. This keeps actionable
  forecasts ahead of plants that do not yet have enough evidence without
  exposing a helper value in AppSheet.

## Dry-down learning

Logger **5.17.0** can estimate a reweigh window after the next Wet reading
without requiring four new weights every watering cycle. The first useful
curve still needs evidence; the model does not invent a history for a new pot.

- Training uses up to five recent, completed cycles for the **same Plant ID and
  pot setup**, ending within 180 days of the current watering. A Repot advances
  the setup, so old-pot curves and anchors cannot carry over. Changes to the
  saucer, top dressing, medium, or other weighed components normally need a new
  setup before the weights are compared. The September 17 adjustment documented above is an owner-authorized exception for paired measurements of known dry added mass; the logger does not apply that compensation automatically.
- A completed cycle needs a Wet anchor, a later non-Wet endpoint before the
  following watering, at least four distinct dated readings spanning three
  days, a descending log-linear fit with R² at least 0.60, and a meaningful
  weight drop. Removed, estimated, non-Weigh, invalid, and nonpositive readings
  do not train the model. Partial/spot watering does not train or receive a
  full-cycle forecast. Blank watering applications remain legacy/unspecified
  evidence; no historical application or Weight state is rewritten.
- Recent, better-fitting cycles have more influence (60-day recency
  half-life). A new Wet reading starts a **Historical estimate**. Two or three
  usable current readings gradually adjust it; four across three days can
  support **Current curve + history**. At six usable current readings, the
  **Current-cycle curve** takes over. A conflicting gain or poor current fit
  prompts a reweigh instead of silently falling back to history.
- The exponential model approaches an asymptote one noise-band below the
  observed completed Dry endpoint. The band is the larger of 2 g or 5% of
  wet-minus-dry capacity. This allows the measured endpoint in a logarithmic
  fit without taking log(0). The predicted check is entry into the near-dry
  band, not a claim that all water has left the pot. Fits use up to 12 recent
  points per cycle.
- **Next dry check** shows a planning window. It widens for sparse training,
  differing cycles, or uncertain fits; it is not a statistical confidence
  interval. **Forecast confidence** names the basis and learned-cycle count.
  The logger shows the same window/basis beside the selected plant. Dates stay
  anchored to the latest actual reading; a missed window says to reweigh.
  Forecasts more than 90 days beyond that reading are withheld as too uncertain.
- Rapid-loss alerts require a supported current curve, not a historical
  prediction or day-one extrapolation. With learned history, a decay rate over
  1.75 times the learned rate prompts **Faster than learned — reweigh**. Without
  learned history, the existing 3%-of-whole-pot-weight daily-loss threshold is
  retained only after the current curve is supported. These are inspection
  prompts, not diagnoses or watering instructions.

The original hidden **Dry-down models** sheet ran `GARDEN_DRY_DOWN` as a
range-based custom function. Maintained 5.37.0 retains the calculation but invokes
it from the ordinary Apps Script snapshot refresh described in the
[capacity migration](history-capacity.mjs). This avoids sending the expanded
ledger through the native custom-function transport. Results update after a
successful scheduled or explicit analytics refresh; inspect the calculation
timestamp and status when assessing freshness.
Ordinary formulas in the existing Baselines fields feed Dashboard, plant
pages, and AppSheet. Keep this helper disconnected from AppSheet; all existing
History and staging contracts are unchanged. The original learning rollout used
34 Baselines columns; the watering-planning extension below appends two derived
fields without moving the existing ones.

After backing up and deploying the checked-in script, run
`installDryDownLearning()` to install the helper and replace only the
forecast-related Baselines formulas. It preserves the owner's sheet layout,
charts, and all canonical observations. `refreshGardenWorkbook()` also
includes the helper when deliberately rebuilding the full presentation.

### Conditional watering-planning dates (5.18.0)

`Recommended water date` is a **planning estimate, conditional on inspection**,
not an instruction to water on a deadline. It uses the supported near-dry date
from the same learned curve, using its calendar date. New measurements and
reliable completed cycles update it automatically. Repots, unsupported curves,
and partial watering retain the existing forecast safeguards.

There is no automatic four- or six-day delay after the modeled dry point. A
pre-watering weight does not prove bone-dry soil, and past watering timestamps
cannot establish an optimal drought duration without independent observations
of root-zone dryness and plant condition. The logger retains the broader
**Reweigh** window and model basis beside the date so its uncertainty stays
visible. Missed windows require fresh inspection, not an automatic watering.

- Most cacti and succulent records receive a conditional date with a dry-root
  and plant-readiness check, reducing watering during rest.
- **P21 / money tree** has no weight-only water date. Check the upper 2 in of
  medium as documented by its nursery label; do not wait for the whole root ball
  to become bone dry.
- **P28 / split rock** has no weight-only water date. Check inner-leaf firmness
  and leaf replacement; wrinkled old leaves or a dry pot alone are insufficient.
- **P22 / Kiwi aeonium** calls out active growth versus resting conditions.
- **P31 and P32** are archived canceled-order IDs and receive no active care recommendation.
- **P20 and P30 / shared succulent planters** require checking the shared root
  zone and every component, not just one visible plant.

The verified live derived schema is:

| Sheet                    | Recommended water date | Watering guidance | Total derived fields |
| ------------------------ | ---------------------- | ----------------- | -------------------- |
| Baselines                | AI                     | AJ                | 36                   |
| Dashboard                | W                      | X                 | 33                   |
| Dry-down models (hidden) | O                      | P                 | 22                   |

After a native Drive backup and fresh preflight, `installWateringRecommendations()`
installs the model/forecast formulas and appends only these two visible columns.
It checks both destinations before writing and refuses unexpected headers,
unlabelled content, or formulas. The new formulas use each displayed row's Plant
ID, preserving custom ordering, charts, all original columns, and canonical
History. Existing `installDryDownLearning()` remains available for a forecast-only
refresh. Do not run a full workbook rebuild merely to add these fields.

AppSheet needs a **Baselines-only regeneration and save** to expose the appended
fields in its app. Keep Baselines read-only, configure the new date as Date and
the guidance as LongText, then include both in the Watering forecast view. Do not
add the hidden helper as an AppSheet table or regenerate History/staging for this
change. This watering-only procedure does not require other table changes. The
September 5 chart audit separately expanded Insights data, so that read-only
helper also required regeneration. Both updates are live; the deployment
baseline above records the verified configuration.

Care basis: [University of Minnesota cacti and succulent guidance](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/cacti-and-succulents)
supports drying between waterings and reducing water in low-light rest, not a
universal extra drought interval. Collection-specific exceptions remain in the
[money tree](../../docs/plants/houseplants/pachira-glabra.md),
[split rock](../../docs/plants/succulents/pleiospilos-nelii-royal-flush.md), and
[Kiwi aeonium](../../docs/plants/succulents/aeonium-haworthii-dream-color.md) profiles.

The workbook and public pages are personal but publicly viewable. Do not put
private addresses, credentials, or precise home-location information in Notes.
