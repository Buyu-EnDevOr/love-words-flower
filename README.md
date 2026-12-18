# Love Words Flower — Ana Júlia 🌸🌌

Uma peônia feita só de frases que significam **"eu te amo"** em 117 idiomas,
cada uma no seu próprio alfabeto. Cerca de 22 mil frases surgem do escuro,
formam um botão, sobem por um caule que cresce e abrem camada por camada
sobre um espelho preto. Não existe modelo de flor: cada pétala, folha e o
caule são frases. Tire o texto e não sobra nada.

## A melhoria: o final

Depois do florescer completo (~30s), a cena não para: o céu da
**Noite Estrelada de Van Gogh** se pinta atrás da flor — azul profundo,
redemoinhos animados estilo pincelada, estrelas amarelas com halo, lua
crescente, colinas e cipreste — enquanto **todas as frases deixam as pétalas
e se rearranjam formando ANA JÚLIA** em letras grandes, douradas, desenhadas
pelas próprias frases de "eu te amo". A câmera enquadra o nome e depois
libera orbit/zoom. Pressione **R** para replay; `?seek=38&pause` congela o final.

## Como rodar

```bash
npm install
npm run dev
```

Fontes do sistema (opção A do original): `src/fonts/manifest.json` é `[]`.

## Como funciona

1. **Atlas** — cada frase é desenhada uma vez pelo navegador numa textura,
   então hindi, tâmil, árabe, tailandês etc. saem com a forma correta.
2. **Guias** — `petalCoordinates.js` constrói superfícies invisíveis: caule
   curvo, 3 folhas, sépalas, 72 pétalas em espiral de ângulo áureo e centro
   espiral. Nunca são desenhadas; só dizem onde as frases ficam.
3. **Posicionamento** — frases são deitadas ponta a ponta ao longo de linhas
   nessas superfícies, como caligrafia, e empacotadas em atributos de GPU.
4. **Shader** — um quad instanciado por frase. O vertex shader voa com ela
   numa curva, pousa, desdobra pétalas pela dobradiça, curva o texto na
   superfície, sobe a cabeça pelo caule e balança de leve. No final, o mesmo
   shader leva cada frase até seu lugar dentro das letras de ANA JÚLIA
   (`nameFormation.js` amostra os pixels do nome).
5. **Céu** — `VanGoghSky.jsx`: fragment shader com fbm deformado
   (redemoinhos), estrelas com anéis de halo, lua crescente e colinas.
6. **Timeline** — uma timeline GSAP de 42s dirige flor, céu e câmera juntos,
   depois entrega o controle ao orbit livre.

## Créditos

Recriado a partir do código-fonte publicado por **Arpita Tech AI**
("Love Words Flower · React Three Fiber · GLSL · 117 languages") — tag
para ela, como pedido no original. A fase final ANA JÚLIA + céu de Van Gogh
é a melhoria desta versão.
