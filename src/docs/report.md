# Read the report

A report answers three questions for each problem: what breaks, where in your module, and what changed in Odoo.

## One finding, part by part

This one is real, from the OCA module `sale_mrp_bom`. Tap a part to see what it tells you.

{{anatomy}}

## What the severity means

| | | |
| --- | --- | --- |
| **ERROR** | Something will fail | The module does not install or load, or a code path crashes. Fix it before you test. |
| **WARN** | Needs a look | It may break, or it silently stops doing its job. Problems found only in your tests are warnings too. |
| **INFO** | Worth knowing | Usually fine. Also used for problems that were there before the upgrade. |

## The numbers at the top

```text
Custom modules: 6 error(s) · 5 warning(s) · 0 info
  code break 8 · data loss 0 · data risk 2 · behavior 1 · housekeeping 0
Core data: 0 error(s) · 28 warning(s) · 9 info
```

- **Custom modules** is your work list.
- **Core data** is about Odoo's own tables: columns that go away in every database with these modules. The upgrade scripts usually handle it, so it never fails a run. Read it when you plan the data migration.
- **The second line** sorts your findings by the kind of harm. "Behavior" deserves attention: nothing crashes, but the result may be different.

{{usage: Reading the text report}}
