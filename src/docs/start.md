# Quick start

From nothing to your first report. You need a terminal, [Git](https://git-scm.com), and about 3 GB of disk space for two Odoo versions.

Pick your terminal once: every command on these pages follows your choice.

Pontix only reads files. It does not run your modules, touch a database or use the network.

## 1. Install Rust

Pontix has no prebuilt binaries yet, so you build it once with Rust 1.98 or newer.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```
```powershell
winget install Rustlang.Rustup
```
```bat
winget install Rustlang.Rustup
```

On Windows, let the installer add the Visual Studio C++ build tools it asks for. On macOS, run `xcode-select --install` first. Then open a new terminal.

## 2. Install Pontix

```sh
git clone https://github.com/pontixhq/pontix
cd pontix
cargo install --path crates/pontix-cli --locked
pontix --version
```

The build takes a few minutes. If the last line prints a version, you are done.

## 3. Get both Odoo versions

Pontix compares the version you run with the one you are moving to. A shallow clone of each is enough.

```bash
git clone --depth 1 -b 18.0 https://github.com/odoo/odoo ~/odoo/18.0
git clone --depth 1 -b 19.0 https://github.com/odoo/odoo ~/odoo/19.0
```
```powershell
git clone --depth 1 -b 18.0 https://github.com/odoo/odoo $HOME/odoo/18.0
git clone --depth 1 -b 19.0 https://github.com/odoo/odoo $HOME/odoo/19.0
```
```bat
git clone --depth 1 -b 18.0 https://github.com/odoo/odoo %USERPROFILE%\odoo\18.0
git clone --depth 1 -b 19.0 https://github.com/odoo/odoo %USERPROFILE%\odoo\19.0
```

## 4. Check your modules

Point `--addons` at the folder that holds your modules, still in their current version.

```bash
pontix plan --from 18.0 --to 19.0 \
  --core-from ~/odoo/18.0 --core-to ~/odoo/19.0 \
  --addons ~/client/custom
```
```powershell
pontix plan --from 18.0 --to 19.0 `
  --core-from ~/odoo/18.0 --core-to ~/odoo/19.0 `
  --addons ~/client/custom
```
```bat
pontix plan --from 18.0 --to 19.0 ^
  --core-from %USERPROFILE%\odoo\18.0 --core-to %USERPROFILE%\odoo\19.0 ^
  --addons %USERPROFILE%\client\custom
```

**No module at hand?** Try it on a public one from OCA:

```bash
git clone --depth 1 -b 18.0 https://github.com/OCA/partner-contact ~/oca/partner-contact
pontix plan --from 18.0 --to 19.0 \
  --core-from ~/odoo/18.0 --core-to ~/odoo/19.0 \
  --addons ~/oca/partner-contact --modules base_location
```
```powershell
git clone --depth 1 -b 18.0 https://github.com/OCA/partner-contact $HOME/oca/partner-contact
pontix plan --from 18.0 --to 19.0 `
  --core-from ~/odoo/18.0 --core-to ~/odoo/19.0 `
  --addons ~/oca/partner-contact --modules base_location
```
```bat
git clone --depth 1 -b 18.0 https://github.com/OCA/partner-contact %USERPROFILE%\oca\partner-contact
pontix plan --from 18.0 --to 19.0 ^
  --core-from %USERPROFILE%\odoo\18.0 --core-to %USERPROFILE%\odoo\19.0 ^
  --addons %USERPROFILE%\oca\partner-contact --modules base_location
```

You now have a report. Next, learn to [read it](report/), or go straight to [fixing what it found](workflow/).

If your modules depend on OCA, Enterprise or a vendor, [give Pontix those folders too](integrate/). Without them it cannot see what your modules build on.

## If something goes wrong

| You see | Do this |
| --- | --- |
| `pontix` is not found | Open a new terminal. If it is still missing, add `~/.cargo/bin` (Windows: `%USERPROFILE%\.cargo\bin`) to your `PATH`. |
| `is not an Odoo source tree` | The folder must contain `odoo/release.py`. A clone may be one level deeper than you think. |
| Cargo says a package needs a newer `rustc` | Run `rustup update stable`. |
| Git makes a folder named `~` on Windows | Use `$HOME` in PowerShell or `%USERPROFILE%` in cmd. |
| Many findings about models you did not write | A dependency is missing. [Add it with `--deps`](integrate/). |

## Every option

{{usage-table: Running a plan}}

{{usage: Paths and shells}}

{{usage: Which modules are checked}}
