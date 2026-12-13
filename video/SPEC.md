GOAL:    quem vê quer usar a Eclipse UI: entende que é uma biblioteca de peças calmas, com uma lua viva no meio, e que são só dois arquivos.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    18 s x 30 = 540 quadros; sem música (não há fonte grátis aqui; ver a nota de entrega)
LOOK:    o chão é o da própria biblioteca: #0E0E10 liso (a marca é escura; não é um vazio genérico: tudo nele é peça real).
         tinta #F5F5F7, tinta-2 #A1A1A6; um destaque #3DDC97 (só na estrela da lua, no interruptor ligado e numa palavra do fim);
         na montagem o destaque troca (verde → azul #64A8FF → laranja #FF9F0A) porque o ponto é "do seu jeito".
         título: Inter 600, 128 px, tracking -3,5%; corpo: Inter 400/600 nas peças, ampliadas 1,8 a 2,4x (texto final ≥ 28 px).
         meio: a UI de verdade (eclipse-ui.css) ampliada; sombra das peças a de sempre da biblioteca.
OBJECTS: a lua (bola branca brilhante, olhos "– –", estrela de 4 pontas verde no alto à direita, a sombra do eclipse passando);
         o aviso (pílula preta que cai do alto); a ilha (pílula preta que cresce); a paleta de busca; o botão de gravar vermelho;
         o interruptor, o seletor, a órbita, a gota, os dígitos, o ASCII.
MOTION:  entrada expo.out 0.5–0.7 s; movimento de câmera/escala power2.inOut 0.6 s; saída power3.in 0.3 s;
         mola só em posição/escala (back.out 1.3), nunca em opacidade; títulos por letra 0.05 s, blur 8 → 0.
SHOTS:   0.0–3.4  a lua em eclipse total enche 60% da altura; a sombra sai (0.3–1.9), a estrela gira e acende; "Eclipse UI" entra por letra embaixo; a lua encolhe e sobe para o alto (3.0–3.4) → vira a lua do aviso.
         3.4–7.6  o aviso "Nota salva · Desfazer" cresce da lua no alto; desce e vira a ilha "Ayla · procurando" no centro (2,2x); o cursor entra e clica; a ilha cresce e os três passos ganham certinho um por um.
         7.6–11.4 a ilha alarga e vira a paleta de busca; "gra" é digitado letra a letra; a lista filtra até Gravador; o ícone dele cresce até virar o botão de gravar; o clique vira a pílula "gravando" com o tempo andando.
         11.4–15.0 montagem, um corte a cada 0,6 s com o destaque trocando: interruptor liga, seletor desliza, órbita enche, gota abre, dígitos rolam, ASCII vira estrela; no fim recua para a grade das seis juntas.
         15.0–18.0 a lua pequena pousa no centro, a sombra passa e ela sorri; "Eclipse UI" ao lado; "51 peças · CSS puro · MIT"; o <link> como chamada, segurado 2 s.
BANNED:  brilho/neon, partículas, gradientes roxos, cards de "três recursos", texto que anda enquanto é lido, tudo surgindo junto, logo no canto, UI inventada (só peças que existem na biblioteca).
QA:      1.0 (sombra no meio da lua), 3.2 (lua subindo), 5.8 (ilha aberta, 2 passos feitos), 9.0 (busca filtrada), 10.8 (gravando), 12.5 (órbita), 14.7 (grade), 17.0 (fim legível).
