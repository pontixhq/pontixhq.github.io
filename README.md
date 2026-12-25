# pontixhq.github.io

The website for [Pontix](https://github.com/pontixhq/pontix), upgrade analyzer for Odoo.

`index.html` is generated. Edit the files in `src/`, then build:

```
cd src
npm install
npm run build
```

You need Node.js and Python 3. The build writes `index.html` in the root of this repository.

`docs/` is generated too, from `src/docs/` and from `docs/usage.md` and `docs/codes.md` in the [Pontix repository](https://github.com/pontixhq/pontix). Build it again when those change:

```
pip install markdown-it-py
npm run docs
```

It looks for a checkout of Pontix two folders above this repository (`../../../pontix` from `src/`). Set `PONTIX` to use another folder.

GitHub Pages serves it from the `main` branch.

"Odoo" is a trademark of Odoo S.A. Pontix is not affiliated with or endorsed by Odoo S.A.
