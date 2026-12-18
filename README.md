# Presença das Aulas

Controle de presença das aulas particulares, com assinatura do aluno, agenda do Google e relatórios para os pais.

- Abrir: https://mvfs314.github.io/presenca-aulas/
- Login com a conta Google do professor; os dados ficam no Firebase (projeto `presenca-aulas`), acessíveis só por essa conta.
- No tablet: abra o endereço no Chrome → menu ⋮ → **Adicionar à tela inicial** / **Instalar app**.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O app inteiro (tela, banco, agenda, PDFs) |
| `sw.js` | Faz o app abrir sem internet |
| `manifest.webmanifest` + `icon-*.png` | Nome e ícone para instalar no tablet |

A configuração do Firebase dentro do `index.html` é pública por natureza; quem protege os dados são as regras do Firestore.

Backup: aba **Responsáveis → Exportar tudo**.
