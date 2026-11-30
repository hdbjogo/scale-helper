# Scale Helper

**Abrir:** https://hdbjogo.github.io/scale-helper/

Ferramenta de estudo em web app (PWA): escalas, acordes, bateria, afinador e metrônomo para **violão, guitarra, ukulele, cavaquinho, baixo (4, 5 e 6 cordas), teclado e ocarina**. Escalas, Acordes, Bateria, Afinador e Metrônomo têm botão de **tela cheia** (esconde barras e abas e mantém a tela acesa; no Afinador fica só o mostrador — e o microfone já liga —, no Metrônomo só o BPM, as bolinhas e iniciar/parar). Instala no iPhone pelo Safari → Compartilhar → **Adicionar à Tela de Início**, abre em tela cheia e funciona offline (o afinador precisa do endereço https por causa do microfone).

## Instrumentos e modelos
Cada instrumento tem modelos com som próprio (seção Instrumento → Modelo; ao trocar, toca uma nota para ouvir):
- **Violão:** clássico (nylon), flamenco, folk (aço), jumbo, 12 cordas
- **Guitarra:** Strato (single-coil), Tele, Les Paul (humbucker), semi-acústica (jazz), com distorção
- **Ukulele:** soprano, concerto, tenor · **Cavaquinho:** cavaquinho, banjo (cavaco-banjo)
- **Baixo:** Jazz Bass, Precision, com palheta, slap, fretless, contrabaixo acústico
- **Teclado:** piano de cauda, piano de armário, piano elétrico, órgão, cravo, sintetizador
- **Ocarina:** alto, soprano (oitava acima) e baixo (oitava abaixo) em Dó, com o mesmo dedilhado

As diferenças vêm da síntese: nas cordas mudam o brilho do ataque, o ponto onde a corda é tocada, quanto ela soa e o corpo (filtros); as guitarras simulam o captador e o amplificador (saturação + caixa); o 12 cordas toca cada nota em par (oitava nos graves) e o cravo junta a oitava; o piano elétrico usa FM, o órgão soma registros e o sintetizador é um dente de serra com filtro.

## Escalas
- O instrumento aparece à direita e as notas são marcadas com bolinhas que levam o nome da nota (ou o grau). A tônica fica em vermelho
- **Harmônicas naturais:** losangos ◇ sobre os trastes 3, 4, 5, 7, 9, 12, 16 e 19; tocar no traste faz o som da harmônica daquela corda (dá para esconder em Exibição)
- **Tocar no instrumento faz o som daquela nota** (6ª corda, 3ª casa = Sol). Arrastar o dedo desliza pela corda ou faz um rasgueado. "Tocar escala" sobe e desce o desenho escolhido
- Painel à esquerda com seções que abrem e fecham: instrumento e afinação, tom (com ♯/♭/auto), tipo de escala, escala, desenho e exibição
- 45 escalas: maior (natural, harmônica, bebop), menor (natural, harmônica, melódica, húngara), pentatônicas (maior, menor, suspensa, Hirajoshi, In-Sen), blues (menor e maior), 7 modos gregos, diminutas (tom-semitom e semitom-tom), simétricas (tons inteiros, aumentada, cromática), modos da menor melódica e da menor harmônica, e outras (dupla harmônica, napolitanas, persa, bebop, enigmática)
- Nome certo de cada nota: uma letra por grau (Fá maior tem Si♭; Sol♯ menor harmônica tem Fá♯♯)
- **Desenhos:** *Posições* (uma por grau da escala, em janela de 4 casas — na pentatônica são as 5 caixas clássicas, na blues aparece a ♭5 dentro das caixas) e *3 notas por corda* (escalas de 7+ notas). Quando um desenho cabe também uma oitava acima, ele aparece marcado nos dois lugares ("casa 0/12", "casa 3/15"). Dá para marcar várias posições ao mesmo tempo (ou todas); o resto da escala pode aparecer esmaecido
- **Tamanho do instrumento** numa barrinha embaixo à esquerda do braço: **Casas** (Auto, 12, 15, 17, 19, 21 ou 24, guardado por instrumento; no Auto com posições marcadas, o braço mostra só a região do desenho com 2 casas de folga de cada lado, começando da casa 0 quando fica perto da pestana) ou, no teclado, **Oitavas** (1 a 4)
- Braço deitado ou em pé (automático conforme a tela; no celular sempre abre em pé com o aparelho em pé); o botão ⟳ ao lado das posições (ou a tecla R) gira o instrumento 90°; no celular, **arrastar para a direita** em qualquer lugar fora do instrumento abre o painel (para a esquerda fecha); o botão de **tela cheia** (ou a tecla F) deixa só o braço na tela (nas Escalas some também título, notas, controles e casas; nos Acordes fica o acorde com a busca), e mantém a tela do celular acesa enquanto estiver assim (sai pelo mesmo botão, Esc ou o gesto de voltar); modo canhoto, cores por grau, nomes C D E ou Dó Ré Mi
- **Duração do som** (seção "Som"): slider de 0,2 a 8 s que define por quanto tempo a corda, tecla ou ocarina continua soando depois do toque. Vale para tudo (escalas, acordes, afinador)

## Ocarina
- Ocarina de 12 furos em Dó (alto C), de Lá4 a Fá6. O desenho mostra o **dedilhado** da nota atual (tampado, aberto, meio furo; polegares e subfuros) e embaixo fica uma faixa de notas para tocar, com as notas da escala marcadas
- Naturais pela tabela padrão (tudo tampado = Dó5, abrindo do mínimo direito até os polegares); sustenidos com meio furo no próximo furo; Si4 e Lá4 com os subfuros. Sustenidos e subfuros variam um pouco entre fabricantes
- Nos acordes, a ocarina toca o arpejo e mostra o dedilhado de cada nota
- A tabela fica em `theory.js` (`ocarinaFingering`), pronta para ligar a um controle depois

## Acordes
- 26 tipos (tríades, tétrades, com tensões) em qualquer tom, com cifra no estilo brasileiro (7M, °, m7(♭5), 7(9)…)
- Diagrama com **numeração dos dedos** (1 indicador … 4 mínimo), pestana, cordas soltas (○) e abafadas (×), e nota/grau de cada corda
- Várias formas pelo braço, encontradas por um buscador (janela de 4 casas, cordas abafadas só nas pontas, tônica no baixo no violão/baixo) e ordenadas por conforto
- **Busca:** campo à direita, acima das notas. Digite a cifra ou o nome (A, Am7, C#m7(b5), Bb7M, Lá, ré menor, sol 7…): aparece primeiro o acorde mais exato e depois as variações da mesma nota por ordem de quão comuns são (maior, menor, 7, m7, 7M, sus4…), cada uma com até 6 jeitos de fazer. Os resultados ficam numa coluna à direita do diagrama: tocar num desenho leva aquele acorde e aquela forma para o diagrama e toca, sem desfazer a busca (no celular, o diagrama fica em cima e a lista embaixo). Segue a cifra brasileira: A9 e A2 = A(add9), A7(9) = com sétima e nona
- Botão **Dedo / Nota / Grau** no topo para trocar o que aparece dentro das bolinhas
- Tocar numa corda do diagrama faz o som dela; "Tocar acorde" faz o rasgueado e "Arpejo", uma corda de cada vez
- No teclado: inversões e dedos da mão direita (1 = polegar)

## Bateria
- **Baterias:** menu com baterias prontas (Acústica — padrão —, Rock, Jazz, Jazz com vassourinha, Eletrônica 808 e 909, Lo-fi), "＋ Criar outra…" para montar a sua (escolher as peças — inclusive Splash, China, Tom 3, Surdo 2 e Cowbell — e o som de cada uma, de qualquer bateria pronta; ficam listadas abaixo do "Criar outra") e **Ambiente** (Seco, Sala, Palco: eco/reverberação)
- **Kit:** bateria vista de cima para tocar com o dedo (o botão ⟳ no canto gira o kit 90° (os nomes giram junto), bom para o celular em pé; fica guardado; o botão de tela cheia ao lado de Kit/Levadas/Rudimentos deixa só o kit, com as peças espalhadas na proporção da tela, e mantém a tela acesa) (bumbo, caixa e aro, chimbal fechado/aberto/pé, 2 tons, surdo, ataque, condução e cúpula). No computador, cada peça tem uma tecla (Z bumbo, X caixa, A chimbal…). Sons sintetizados (tambores com afinação que cai + ruído; pratos com osciladores metálicos); o chimbal fechando corta o aberto
- **Levadas:** grade de passos (sequenciador) com 11 estilos: rock, pop/balada, disco, funk, shuffle, jazz (swing), reggae, valsa, bossa nova, samba e baião. Toque nas casas para editar (normal → acento → fantasma → vazia); as edições ficam salvas e "Restaurar original" desfaz. Andamento próprio por levada (botões ±5 ou digitando o número, ex.: 128) e clique opcional. Os ritmos brasileiros são versões simplificadas para estudo
- **Rudimentos:** 15 rudimentos (toque simples, duplo e triplo, paradiddles, rufos de 5, 6 e 9, flam, flam tap, swiss army triplet, pataflafla, drag…) com a ordem das mãos (D/E), acentos e notas de enfeite; a nota tocada acende, a mão direita soa à direita e a esquerda à esquerda. Opção de acelerar sozinho (+4 BPM a cada 4 voltas)
- A levada continua tocando ao trocar de aba: dá para estudar escalas em cima dela

## Afinador
- Cromático, pelo microfone, com o algoritmo YIN (erro menor que 1 cent nos testes, de B0 a C6)
- Mostra a nota, os Hz, os cents num ponteiro e se precisa apertar ou afrouxar. No modo "Cordas", destaca a corda mais próxima do instrumento escolhido
- Botões com a nota de referência de cada corda e calibração do Lá (415–466 Hz, padrão 440)

## Metrônomo
- 30–260 BPM (botões ±1/±5, controle deslizante e "bater o tempo"), com o nome do andamento
- Compassos 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 9/8 e 12/8 (acentos nos grupos), subdivisões (colcheia, tercina, semicolcheia) e 3 sons
- Bolinhas acendem a cada tempo; tocar numa bolinha silencia aquele tempo. Mantém a tela acesa enquanto toca. Barra de espaço liga/desliga

## Arquivos
`index.html` (visual), `app.js` (painel, escalas, acordes), `theory.js` (escalas, grafia das notas, desenhos e busca de acordes — roda também no Node para testes), `render.js` (desenho do braço, teclado e diagrama), `sound.js` (sons sintetizados: cordas por Karplus-Strong, piano por harmônicos, ocarina por tom quase puro com sopro e vibrato), `tuner.js` (afinador), `metro.js` (metrônomo), `drums.js` (bateria: kit, levadas e rudimentos), `sw.js` (offline — mude `CACHE` ao publicar mudanças), `manifest.webmanifest` + ícones (`icon.svg` é a fonte).
