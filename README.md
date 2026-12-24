[![Banner](https://cdn.upload.systems/uploads/YNdaFvXl.png)](<>)
[![CI Status](https://img.shields.io/github/actions/workflow/status/azukashi/exxyll/lint.yml?branch=master&label=ci&logo=github-actions&style=for-the-badge)](./.github/workflows/Format-checking.yml) [![Repo Size](https://img.shields.io/github/repo-size/azukashi/exxyll?logo=github&style=for-the-badge)](https://github.com/azukashi/exxyll/graphs/contributors)

## Installing

### Requirements

Node.js 24 LTS with Bun as the package manager. The bot is written in TypeScript on discord.js v14 and compiles to `dist/` before it runs.

### Install dependencies

```bash
$ bun install
```

### Create environment variable file

```bash
$ bun run setup-env
# Fill requested informations & you are ready to go
```

### Run production server

```bash
$ bun run build
$ bun start
```

## License

[Exxyll](#) is Licensed under [MIT License](./LICENSE).
