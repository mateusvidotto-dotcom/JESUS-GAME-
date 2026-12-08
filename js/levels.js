export const LEVELS = [
  { id:'forest', name:'A Floresta das Luzes', objective:'Acenda as 3 lanternas espalhadas pela floresta.', hint:'Chegue perto de uma lanterna e pressione E ou INTERAGIR.', background:'assets/backgrounds/forest.svg', spawn:{x:105,y:420},
    objects:[
      {id:'lamp-a',type:'lantern',x:265,y:190,label:'Lanterna da clareira'},
      {id:'lamp-b',type:'lantern',x:515,y:420,label:'Lanterna do caminho'},
      {id:'lamp-c',type:'lantern',x:760,y:205,label:'Lanterna da árvore antiga'},
      {id:'exit',type:'exit',x:890,y:315,label:'Trilha seguinte'}
    ], obstacles:[{x:80,y:105,w:75,h:90},{x:820,y:110,w:75,h:90},{x:455,y:100,w:60,h:65}] },
  { id:'field', name:'O Campo do Pequeno Cordeiro', objective:'Siga as 3 pistas, encontre o cordeirinho e leve-o ao abrigo central.', hint:'Observe as 3 pegadas, encontre o cordeirinho e caminhe até a cabana no centro do campo.', background:'assets/backgrounds/field.svg', spawn:{x:105,y:430},
    objects:[
      {id:'track-a',type:'track',x:250,y:190,label:'Pegadas na grama'},
      {id:'track-b',type:'track',x:450,y:390,label:'Pegadas perto das flores'},
      {id:'track-c',type:'track',x:640,y:185,label:'Pegadas na colina'},
      {id:'lamb',type:'lamb',x:755,y:380,label:'Cordeirinho'},
      {id:'shelter',type:'shepherd',x:465,y:325,label:'Abrigo central'},
      {id:'exit',type:'exit',x:890,y:310,label:'Trilha seguinte'}
    ], obstacles:[{x:80,y:105,w:80,h:80},{x:800,y:105,w:65,h:65}] },
  { id:'village', name:'A Vila do Pão', objective:'Recolha 3 pães e entregue um para cada família.', hint:'Pegue os pães e converse com as três famílias para compartilhar.', background:'assets/backgrounds/village.svg', spawn:{x:100,y:420},
    objects:[
      {id:'bread-a',type:'bread',x:245,y:225,label:'Pão fresquinho'},
      {id:'bread-b',type:'bread',x:360,y:450,label:'Cesta de pães'},
      {id:'bread-c',type:'bread',x:520,y:195,label:'Pão na mesa'},
      {id:'bread-d',type:'bread',x:650,y:445,label:'Pão da padaria'},
      {id:'bread-e',type:'bread',x:790,y:230,label:'Pão da cesta'},
      {id:'family-a',type:'family',x:405,y:325,label:'Família da casa verde'},
      {id:'family-b',type:'family',x:690,y:340,label:'Família da casa rosa'},
      {id:'family-c',type:'family',x:185,y:320,label:'Família da pracinha'},
      {id:'exit',type:'exit',x:890,y:315,label:'Trilha seguinte'}
    ], obstacles:[{x:165,y:205,w:125,h:135},{x:670,y:185,w:155,h:160}] },
  { id:'river', name:'O Caminho Escondido', objective:'Descubra o padrão e atravesse a ponte de pedras.', hint:'Converse com a guardiã das pedras e complete a sequência.', background:'assets/backgrounds/river.svg', spawn:{x:95,y:315},
    objects:[
      {id:'keeper',type:'keeper',x:235,y:310,label:'Guardião das pedras'},
      {id:'exit',type:'exit',x:890,y:310,label:'Passagem do outro lado'}
    ], obstacles:[{x:465,y:210,w:42,h:55},{x:465,y:405,w:42,h:55}] },
  { id:'garden', name:'O Jardim do Amor', objective:'Ajude dois amigos a conversar e fazer as pazes.', hint:'Ouça os dois lados e ajude-os a encontrar uma solução.', background:'assets/backgrounds/garden.svg', spawn:{x:100,y:410},
    objects:[
      {id:'friend-a',type:'friendA',x:380,y:325,label:'Amigo preocupado'},
      {id:'friend-b',type:'friendB',x:575,y:325,label:'Amiga chateada'},
      {id:'final-gate',type:'finalGate',x:875,y:310,label:'Coração do jardim'}
    ], obstacles:[{x:80,y:115,w:70,h:70},{x:810,y:110,w:70,h:70}] }
];

export const REGION_SUMMARIES = [
  {title:'A luz que orienta',text:'Uma luz pode ajudar alguém a encontrar o caminho quando tudo parece escuro.'},
  {title:'Cuidado que não abandona',text:'Um bom pastor conhece suas ovelhas, cuida delas e não desiste de procurá-las.'},
  {title:'Pão para repartir',text:'O alimento sustenta a vida. Compartilhar com quem precisa é uma forma de cuidar.'},
  {title:'Um caminho seguro',text:'Uma boa direção nos ajuda a seguir em frente com confiança.'},
  {title:'Amor que aproxima',text:'Ouvir, perdoar e fazer o bem pode transformar uma amizade.'}
];
