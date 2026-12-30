---
name: atualizar-cursos
description: Leva para o site os cursos adicionados, alterados ou removidos em cursos_udemy.json - confere os dados, baixa a capa, define o tema e regenera o index.html. Use quando o usuário disser que adicionou, mudou ou removeu um curso, pedir para incluir um curso novo no portfólio ou para atualizar a página ou as capas.
---

# Atualizar cursos

`cursos_udemy.json` é a única fonte dos cursos. Os outros arquivos são atualizados assim:

| Arquivo | Como atualizar |
|---|---|
| `capas/` | `bash baixar_capas.sh` lê o JSON e baixa só as capas que faltam |
| `gerar.js` | Edite `TEMAS`: é o único lugar com uma lista manual de cursos |
| `index.html` | `node gerar.js` regrava os trechos entre marcadores `gerado:` |

Nunca edite à mão os cartões do `index.html` nem escreva cursos no `baixar_capas.sh`.

## Passos

Rode tudo na raiz do projeto.

1. **Se o usuário passou os dados na conversa**, e não no arquivo, adicione o curso ao fim de `cursos` no JSON, com os mesmos campos dos demais. Não invente dados: pergunte o que faltar entre os campos obrigatórios (abaixo) e use `null` nos opcionais.
2. **Baixe a capa:** `bash baixar_capas.sh`.
3. **Confira e gere:** `node gerar.js`. Se houver problema, ele lista todos e não altera o `index.html`.
4. **Corrija o que foi listado** e repita o passo 3 até aparecer `index.html atualizado com N cursos.`
   - *Curso sem tema:* acrescente o id à lista mais adequada de `TEMAS`, pelo título e pela descrição (a `categoria` da Udemy é vaga demais). Só crie um tema novo se o usuário concordar.
   - *Id em TEMAS sem curso no JSON:* o curso foi removido. Confirme com o usuário que foi de propósito e tire o id de `TEMAS`. Não apague a capa sem pedir.
   - *Idioma sem código:* acrescente-o a `CODIGO_IDIOMA`.
   - *`imagem_local`, `ordem` ou `total_cursos`:* corrija no JSON conforme a mensagem.
   - *Campo obrigatório ausente:* pergunte ao usuário.
5. **Verifique:** confirme que o título novo está no `index.html` e que a capa existe em `capas/`.
6. **Conte ao usuário** quais cursos entraram, mudaram ou saíram, o tema escolhido para cada um (para ele poder discordar), o total de cursos e qualquer capa que tenha falhado.

## Campos de um curso

- **Obrigatórios:** `ordem`, `id`, `titulo`, `descricao`, `url`, `imagem_url`, `imagem_local`, `avaliacoes`, `alunos`, `duracao_minutos`, `nivel`, `idioma`, `atualizado_em`. A `nota` também, exceto com `avaliacoes: 0`, quando deve ser `null`.
- `ordem`: o próximo número livre. Não renumere os outros, pois o número faz parte do nome das capas. A posição na página não depende dele: o padrão é por número de alunos.
- `url`: `https://www.udemy.com/course/SLUG/`, sem cupom.
- `imagem_local`: `capas/NN-SLUG.jpg`, com `ordem` em dois dígitos e o slug da `url`.
- `imagem_url`: a versão `480x270` em `img-c.udemycdn.com`.
- `atualizado_em`: `AAAA-MM-DD`.
- `total_cursos`, no topo do JSON, precisa bater com a quantidade de cursos.
- `coletado_em`, no topo, aparece no rodapé como data de consulta de **todos** os dados. Só mude quando todos forem coletados de novo.

A Udemy bloqueia acesso automático às páginas dos cursos, então os dados precisam vir do usuário.
