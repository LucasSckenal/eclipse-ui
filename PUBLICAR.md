# Publicar no npm

O nome `eclipse-ui` no npm já é de outra pessoa, então os pacotes saem com o seu nome na frente:
`@lucas.sckenal/eclipse-ui` (a lib) e `@lucas.sckenal/eclipse-ui-react` (o React). É grátis.

O escopo é o seu usuário no npm (`lucas.sckenal`).

## Uma vez só

```sh
npm login
```

## A cada versão

Na pasta do projeto, nesta ordem (o React depende da lib):

```sh
node skill/gerar.mjs
npm publish
cd react
npm run build
npm publish
```

Depois de publicar, o Começar › React pode trocar o `git clone` por `npm install @lucas.sckenal/eclipse-ui-react @lucas.sckenal/eclipse-ui`.
