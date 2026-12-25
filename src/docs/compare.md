# Pontix and other tools

An Odoo upgrade has three jobs: find out what breaks, change the code, and move the data. Pontix does the first one only. This page says what does the rest.

| Tool | What it does | What it works on |
| --- | --- | --- |
| **Pontix** | Reports what breaks, with the place in your module and in Odoo. Changes nothing. | Source code |
| [`upgrade_code`](https://www.odoo.com/documentation/19.0/developer/reference/cli.html) | Rewrites old syntax with the scripts that ship with Odoo. | Source code |
| [odoo-module-migrator](https://github.com/OCA/odoo-module-migrator) | Applies known renames and replacements, and logs what you must look at. By OCA. | Source code |
| [Odoo's upgrade service](https://www.odoo.com/documentation/19.0/administration/upgrade.html) | Gives you an upgraded copy of your database to test, then the real one. | Database |
| [OpenUpgrade](https://github.com/OCA/OpenUpgrade) | Open source migration scripts for Odoo's own modules. By OCA. | Database |

## Pontix or a rewriting tool?

Use both. They work in different ways.

- `upgrade_code` and odoo-module-migrator **change files**. They follow rules and lists that people wrote for each version, so what they do is quick and easy to review, and what is not on the list stays as it is. Odoo calls its own scripts a best effort.
- Pontix **compares the source of both versions** with your module, so it can report a field nobody put on a list. It does not write the fix for you.

Run a rewriting tool first, review its diff, then let Pontix check what is left. [Fix what it found](workflow/) starts with that step.

## Pontix or a database upgrade?

You need the database upgrade in any case. Odoo's documentation says that a database with custom modules cannot be upgraded until those modules are available for the new version, and it recommends working on both at the same time.

Pontix helps with the modules. It does not read the upgrade scripts of Odoo or of OpenUpgrade. So when it says that a column goes away ([PTX-D901](codes/#PTX-D901)), a script may already move that data. Check it on the upgraded copy.

## What only a test can tell you

- Whether a changed method still gives the result you want.
- What happens to records your users made, Studio customizations, and server actions written in the interface.
- Whether the totals still match.

## An order that works

1. Request or create an upgraded copy of the database.
2. Run Pontix to see how much work the modules are.
3. Let a rewriting tool do the easy part.
4. Fix the rest, and run Pontix after each group.
5. Install and test on the copy.

The other tools change too. This page was checked against their documentation on 25 December 2026. If something is out of date, [tell us](https://github.com/pontixhq/pontix/issues).
