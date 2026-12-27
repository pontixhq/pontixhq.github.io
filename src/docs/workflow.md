# From report to ported module

A report can be long. Most of it falls away when you fix things in the right order, because one missing model causes many findings.

## 1. Commit first, then let Odoo do the easy part

Odoo ships a tool that rewrites old syntax for you. Give it only your own folder, and look at what it would change before you let it. It needs two Python packages: `pip install polib lxml`.

```bash
python3 ~/odoo/19.0/odoo/cli/upgrade_code.py --from 18.0 --to 19.0 \
  --addons-path ~/client/custom --dry-run
```
```powershell
python $HOME/odoo/19.0/odoo/cli/upgrade_code.py --from 18.0 --to 19.0 `
  --addons-path $HOME/client/custom --dry-run
```
```bat
python %USERPROFILE%\odoo\19.0\odoo\cli\upgrade_code.py --from 18.0 --to 19.0 ^
  --addons-path %USERPROFILE%\client\custom --dry-run
```

It prints the files it would rewrite. Run it again without `--dry-run`, then review the diff. It handles syntax, such as `_sql_constraints`. Renamed fields and missing methods are left to you.

## 2. Start with the module others depend on

Port one module at a time, beginning with the one that depends on none of the others. `--modules` keeps the report short:

```sh
pontix plan ... --modules my_base_module
```

## 3. Fix the codes in this order

{{order}}

Run Pontix again after each group. Findings that only followed from an earlier problem disappear.

## 4. Look at the warnings that never crash

- [PTX-P403](codes/#PTX-P403): core changed a method you override. Compare both versions.
- [PTX-D904](codes/#PTX-D904), [PTX-X306](codes/#PTX-X306), [PTX-M104](codes/#PTX-M104): rounding, report values and constraints that go wrong in silence.
- [PTX-D901](codes/#PTX-D901) and [PTX-D905](codes/#PTX-D905): data that may need a migration script. Decide now, because after the upgrade the old column is gone.

## 5. Check that you are done

A ported module should have no errors left. As an example, this is OCA's `base_location` before and after its port:

| `base_location` | Errors | Warnings |
| --- | --- | --- |
| 18.0, before | 1 | 3 |
| 19.0, ported by OCA | 0 | 0 |

Keep `--from 18.0 --to 19.0` when you check the ported code. Pontix notes that its version is no longer 18.0, which is what you want.

Then check that the port keeps the data your users typed in. This is the one thing a clean report on the new code cannot tell you.

{{usage: Comparing with a port}}

## 6. Test it for real

Pontix reads code. It cannot tell you that the module works. Before you go live:

1. Install the module on an empty database of the new version, and run its tests.
2. Upgrade a **copy** of the real database, never the original.
3. Walk through what your users do every day, and compare a few totals with the old system.

## 7. Keep it that way

Add Pontix to your [CI pipeline](integrate/#exit-codes-and-ci), so that a new commit cannot bring an old problem back.
