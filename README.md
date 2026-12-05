#  Bloomworks Solo Helper

[![Build](https://github.com/brdgm/bloomworks-solo-helper/actions/workflows/build.yml/badge.svg?branch=develop)](https://github.com/brdgm/bloomworks-solo-helper/actions?query=workflow%3ABuild+branch%3Adevelop)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=brdgm_bloomworks-solo-helper&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=brdgm_bloomworks-solo-helper)


Application: https://brdgm.me/bloomworks/


## Contribute

This application is Open Source. You can contribute by creating issues or pull requests!

If you want to provide an additional translation, provide a new JSON file in the [locales](https://github.com/brdgm/bloomworks-solo-helper/tree/develop/src/locales) folder, see [Contribute a Translation](https://github.com/brdgm/brdgm.github.io/wiki/Contribute-a-Translation).


## Development
```
npm install
```

### Compiles and hot-reloads for development
```
npm run dev
```

### Compiles and minifies for production
```
npm run build
```

### Run your unit tests
```
npm run test:unit
```

### Run the end-to-end tests
```
npm run test:e2e
```

The smoke test and focused integration tests use the fake statistics configuration in `.env.e2e`. Shared setup intercepts Google Forms requests in every test, and service workers are blocked; the scoring test verifies the intercepted submission.

To run against a production build, build with `npm run build -- --mode e2e`, then run Playwright with `CI=1` (PowerShell: `$env:CI='1'; npm run test:e2e`).

### Lints and fixes files
```
npm run lint
```
