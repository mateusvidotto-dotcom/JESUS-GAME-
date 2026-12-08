# O Segredo do Vale da Luz

**Uma aventura cheia de descobertas!**

Jogo 2D infantil desenvolvido em HTML5, CSS3, JavaScript e Canvas 2D. Não usa APIs pagas, servidor ou bibliotecas externas obrigatórias. Os personagens, objetos e cenários são ilustrações vetoriais SVG originais incluídas no projeto.

## Executar

1. Extraia a pasta `segredo-vale-da-luz`.
2. Dê duplo clique em `index.html` ou arraste-o para um navegador moderno (Chrome, Edge, Firefox ou Safari).
3. Clique em **INICIAR**. O áudio só começa depois dessa interação, conforme as regras dos navegadores.

O `index.html` carrega `js/app.bundle.js`, uma versão sem imports de módulos, para permitir a abertura direta por `file://`. Os arquivos modulares separados em `js/` continuam disponíveis para manutenção. Não há etapa de build nem instalação necessária para jogar. O projeto também aceita clique/toque no cenário para caminhar e clique em objetos para se aproximar e interagir.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie o conteúdo desta pasta para a raiz do repositório (o `index.html` deve ficar na raiz).
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`; salve.
6. Aguarde a publicação do GitHub Pages e abra o endereço fornecido pelo GitHub.

Todos os caminhos de recursos são relativos, então o projeto funciona em repositórios publicados em subpastas.

## Controles

- Computador: `W A S D` ou setas para andar; também é possível clicar no cenário para caminhar.
- Interagir: `E`, `Enter` ou `Espaço`; também é possível clicar em um objeto ou personagem para se aproximar e interagir.
- Avançar: depois de concluir uma região, aproxime-se do portal luminoso ou clique nele.
- Pausar: `Esc`.
- Celular/tablet: setas virtuais, toque no cenário para caminhar e botão **INTERAGIR**.

Não há cronômetro, limite de tentativas ou coleta de dados pessoais. O menu de configurações permite desligar o som e reduzir movimentos/efeitos.

## Regiões e missões

1. **A Floresta das Luzes:** acender três lanternas.
2. **O Campo do Pequeno Cordeiro:** seguir três pistas, encontrar o cordeirinho e guiá-lo até a cabana central; a missão termina quando os dois chegam juntos ao abrigo.
3. **A Vila do Pão:** recolher pães e entregar um para cada uma das três famílias.
4. **O Caminho Escondido:** completar o padrão folha–gota e atravessar a ponte.
5. **O Jardim do Amor:** ouvir dois amigos, ajudá-los a pedir desculpas e compartilhar.

A revelação cristã só aparece depois da quinta missão, conectando a jornada a João 8:12, João 10:11, João 6:35, João 14:6, João 15:13 e João 3:16.

## Estrutura

- `index.html` — entrada e interface.
- `css/style.css` — identidade visual, responsividade e acessibilidade.
- `js/main.js` — inicialização e fluxo de telas.
- `js/engine.js` — Canvas, movimentação, colisões, objetos e missões.
- `js/levels.js` — configuração das cinco regiões.
- `js/controls.js` — teclado e controles de toque.
- `js/ui.js` — menus, diálogos, HUD, configurações e encerramento.
- `js/progression.js` — progresso e reinicialização.
- `js/audio.js` — música e efeitos sintetizados com Web Audio.
- `assets/` — cenários, personagens, objetos e ícones SVG.

## Testes e revisão

Com Node.js instalado, execute `npm test` para rodar os testes automatizados. Eles percorrem as cinco regiões e verificam as missões, os cinco fragmentos, o abrigo central, a movimentação por clique, a conversão das coordenadas em telas com letterbox, a saída da segunda região, os portais, as colisões, a progressão e a confirmação correta da revelação final.

Também foram executados `node --check` nos arquivos JavaScript, uma verificação de inicialização do `app.bundle.js` e uma checagem de referências locais de arquivos. Todos esses testes passaram.

A tentativa de validação visual automatizada em Chromium não terminou neste ambiente. Por isso, ainda recomendo conferir a apresentação visual e os controles de toque em um navegador e em um aparelho físico antes de publicar. Consulte `REVISAO-CODIGO.md` para ver o que foi corrigido nesta revisão.

## Créditos

Desenvolvido por Matheus Henrique Vidotto.

Programador iniciante, com apoio de inteligências artificiais.
