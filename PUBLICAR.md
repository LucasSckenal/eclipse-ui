# Publicar no npm

O nome `eclipse-ui` no npm já é de outra pessoa, então os pacotes saem com o seu nome na frente:
`@lucassckenal/eclipse-ui` (a lib) e `@lucassckenal/eclipse-ui-react` (o React). É grátis.

Se o seu usuário no npm não for `lucassckenal`, troque esse nome nos dois `package.json`, nos imports de `react/src` e no README antes de publicar.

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

Depois de publicar, o Começar › React pode trocar o `git clone` por `npm install @lucassckenal/eclipse-ui-react @lucassckenal/eclipse-ui`.
