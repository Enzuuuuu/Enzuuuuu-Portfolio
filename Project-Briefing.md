# Briefing: portfólio com identidade dupla

Os itens marcados com *(sugestão)* não estavam na ideia original. Mantenha, ajuste ou apague.

## 1. Conceito

Um portfólio com duas personalidades. Ele começa limpo e discreto. Quem insiste em tocar onde não deve quebra a parede e descobre um segundo portfólio, com estética vaporwave/synthwave sofisticada.

## 2. Objetivo e público *(sugestão)*

- Mostrar meu trabalho a recrutadores e possíveis clientes.
- Demonstrar domínio de front-end pela própria experiência do site.
- Regra: tudo que é essencial (projetos, stack, contato) aparece no modo limpo. O modo secreto é um bônus, nunca um requisito.

## 3. Ato 1: a página limpa

- Visual limpo, com animações simples.
- Uma demonstração simples do meu trabalho.
- *(sugestão)* Seções: apresentação, projetos em destaque, stack e contato.
- *(sugestão)* Muito respiro, poucas cores, uma família tipográfica.

## 4. A virada: "não toque"

Em certo ponto da página há uma área escrita **"não toque"**. Ao pressioná-la várias vezes, a parede racha aos poucos, até uma animação rebuscada levar ao segundo tema.

*(sugestão)* Ritmo com 5 cliques:

| Clique | Reação |
|---|---|
| 1 | A área treme de leve |
| 2 | Surge a primeira rachadura, e o texto muda para "sério, não toque" |
| 3 | As rachaduras se espalham pela seção |
| 4 | Luz neon vaza pelas frestas |
| 5 | A parede se estilhaça e revela o Ato 2 |

## 5. Ato 2: vaporwave/synthwave

- Ao fundo, a parede quebrada.
- Na frente dela, a cabeça da estátua de Davi girando.
- A página muda as cores do tema.
- Animações mais rebuscadas e cartões mais bonitos.
- *(sugestão)* Paleta inicial: fundo `#1A0B2E`, rosa `#FF4FA3`, ciano `#3EE6E0`, laranja do pôr do sol `#FF9E5E`, texto `#F4EAFF`.
- *(sugestão)* Elementos: grade em perspectiva, sol listrado no horizonte e brilho neon usado com moderação.
- *(sugestão)* O conteúdo é o mesmo do Ato 1. O que muda é a apresentação.

## 6. Requisitos de experiência *(sugestão)*

- Botão para voltar ao modo limpo, sempre visível no Ato 2.
- Respeitar `prefers-reduced-motion`, trocando o estilhaço por uma transição suave.
- O "não toque" funciona por teclado e toque.
- Sem piscadas rápidas na transição.
- No celular, reduzir os efeitos ou usar uma imagem no lugar do 3D.
- Carregar os recursos 3D só quando a pessoa começar a clicar, para o Ato 1 continuar leve.

## 7. Caminho técnico *(sugestão)*

- React + TypeScript.
- Animações simples em CSS ou Motion.
- Cabeça de Davi com Three.js (React Three Fiber) e um modelo `.glb` otimizado, conferindo a licença do modelo.
- Rachaduras em SVG, reveladas por etapas.

## 8. Ordem de construção *(sugestão)*

1. Ato 1 completo e publicável.
2. "Não toque" com troca simples de tema.
3. Rachaduras e estilhaço.
4. Cabeça de Davi e efeitos do Ato 2.
5. Acessibilidade, desempenho e celular.

## 9. A decidir

- Quais projetos entram na demonstração?
- As cores mudam uma vez, na virada, ou continuam mudando enquanto a cabeça gira?
- Quem já quebrou a parede volta direto ao Ato 2 na próxima visita?