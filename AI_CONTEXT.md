# AmigatosSim — Contexto do projeto para assistentes de IA

Este documento é a referência de contexto para qualquer IA ou colaborador que continue o desenvolvimento de **AmigatosSim**. Deve ser lido antes de propor ou implementar alterações.

## 1. Visão do jogo

Amigatos é um jogo web de gestão e simulação de uma associação de acolhimento de gatos. O jogador gere recursos, executa tarefas de cuidado, constrói e mantém instalações, acolhe animais e procura manter a colónia saudável e feliz.

A experiência tem dois modos:

- **Campanha:** progressão por níveis e dias, com objetivos e desafios introduzidos gradualmente.
- **Modo livre:** simulador sandbox de uma colónia viva, inspirado em FarmVille. Os gatos deslocam-se autonomamente e as suas necessidades evoluem com o tempo. O jogador constrói e gere o espaço.

O modo livre é uma parte central do conceito e deve evoluir para uma simulação contínua, com necessidades individuais dos gatos, instalações funcionais, tarefas com duração e custos, manutenção e decisões económicas.

## 2. Repositório e tecnologia

- Repositório: https://github.com/nunoandraderocha/AmigatosSim
- Jogo publicado: https://nunoandraderocha.github.io/AmigatosSim/
- Branch principal: `main`
- Implementação atual: aplicação web sem framework, em HTML, CSS e JavaScript.
- Ponto de entrada atual: `index.html` (estrutura, estilos e lógica estão concentrados neste ficheiro).
- Persistência: `localStorage` no browser, chave `amigatos-save-v2`.
- Schema atual do save: `4`, com migração centralizada em `save-core.js`; saves antigos são migrados sem alterar a chave de armazenamento.
- Não há atualmente backend nem sincronização de progresso entre dispositivos.

Antes de refatorar ou alterar a estrutura, inspecionar o código atual e preservar a compatibilidade com os dados guardados sempre que possível. Evitar introduzir dependências ou ferramentas de build sem uma razão clara.

## 3. Mecânicas já presentes no código

A versão atual de `index.html` inclui:

### Campanha
- Três níveis definidos em `LEVELS`, com número de dias, gatos e objetivos de bem-estar.
- Necessidades de fome, sede e higiene por gato.
- Gatos que podem adoecer e necessitar de medicação.
- Tarefas de alimentação, mudança de água, mudança de areia, lavagem de caixas, limpeza do chão, lavagem de comedouros e medicação.
- Loja para comprar comida, areia e medicamentos.
- Moedas, recursos, diário de acontecimentos e gravação local.

### Modo livre
- Terreno em grelha, inicialmente 9 × 9.
- Construção de comedouros, bebedouros, caixas de areia e abrigos.
- Expansão do terreno e acolhimento de gatos.
- Simulação temporal com pausa e velocidades 1×, 2× e 4×.
- Necessidades individuais: fome, sede, bexiga, sono e felicidade.
- Movimento autónomo básico: os gatos procuram instalações adequadas às suas necessidades.
- Consumo de comida e areia do stock global.
- Moedas e loja para comprar recursos e limpar caixas sujas.

Nota importante: a mecânica atual das caixas de areia no Modo livre é ainda simplificada. A utilização reduz o stock global de areia e incrementa um contador global de caixas sujas. A limpeza atual limpa todas as caixas de uma vez. **Não confundir este comportamento provisório com o sistema pretendido descrito abaixo.**

## 4. Requisitos de design e mecânicas a desenvolver

### 4.1 Tarefas com duração e custo

As tarefas não devem ser instantâneas por defeito. A execução de uma tarefa deve consumir tempo de jogo e, quando aplicável, moedas e/ou recursos.

Princípios:
- Cada tarefa deve ter uma duração coerente com o trabalho representado.
- O jogador deve conseguir perceber que tarefa está em curso, quanto falta e quais os custos.
- Algumas tarefas podem exigir que o jogador inicie a ação e aguarde pela sua conclusão.
- Tarefas diferentes podem decorrer em paralelo quando fizer sentido, mas deve existir uma regra clara para evitar ações ilimitadas.
- O avanço do tempo deve respeitar a pausa e a velocidade da simulação.
- Custos e duração devem criar escolhas e prioridades, não apenas atrasar artificialmente o jogador.

### 4.2 Caixas de areia: colocação, enchimento, utilização e manutenção

Cada caixa de areia deve ser uma entidade individual no mapa, com estado próprio. Não usar apenas um contador global de caixas sujas.

**Ciclo esperado:**

1. **Construir/colocar:** o jogador seleciona a ferramenta de caixa de areia e coloca uma caixa numa célula livre. A construção tem um custo em moedas, conforme a economia do jogo.
2. **Estado vazio:** uma caixa nova começa sem areia. Não deve ser utilizável pelos gatos enquanto não for abastecida.
3. **Adicionar areia:** ao clicar numa caixa, abre-se uma interação/painel contextual com o estado da caixa e a opção de adicionar areia. A operação custa moedas e consome o tempo definido para a tarefa.
4. **Utilização autónoma:** os gatos com necessidade de ir à areia procuram uma caixa abastecida e utilizável. A simulação deve associar a utilização à caixa concreta.
5. **Aumento de sujidade:** cada utilização aumenta a sujidade da caixa. A quantidade depende do gato: uma utilização acrescenta **10% ou 20%**, de acordo com o perfil/atributo do gato definido no jogo. O valor deve ser configurável por gato, não escolhido aleatoriamente a cada utilização.
6. **Limite de manutenção:** quando a caixa fica com **mais de 50% de sujidade**, é necessária uma intervenção completa. A caixa deve deixar de ser considerada em condições normais de utilização até ser tratada (a regra exata de bloqueio/aviso deve ser consistente e visível).
7. **Manutenção completa:** o jogador tem de retirar/trocar a areia suja, lavar a caixa e colocar areia nova. Estas etapas devem ser representadas como tarefa(s), com duração e custo apropriados. Não basta repor o indicador de sujidade a zero sem representar a limpeza e a reposição.
8. **Nova utilização:** após a manutenção e o abastecimento, a caixa volta ao estado utilizável.

**Tipos de areia:**

- Deve haver vários tipos/qualidades de areia disponíveis para compra.
- Areias mais caras devem durar mais (por exemplo, menor aumento efetivo de sujidade por utilização ou maior capacidade antes de atingir o limite — escolher e documentar uma regra consistente).
- A escolha deve mostrar preço, durabilidade estimada e vantagens/desvantagens.
- A caixa deve guardar o tipo de areia que contém; não assumir um único stock indiferenciado se isso impedir distinguir qualidades.
- Os valores exatos de preços, duração e eventuais diferenças adicionais estão por balancear. Não inventar valores fixos sem os validar com o design do jogo.

**Estado e interface de cada caixa:**

A interface deve tornar claro:
- se a caixa está vazia, abastecida, em uso, suja ou a aguardar manutenção;
- percentagem atual de sujidade;
- tipo de areia;
- ação disponível (adicionar areia, lavar/trocar, etc.);
- custo e tempo estimados da ação.

### 4.3 Economia e progressão

- O jogador começa com recursos limitados e tem de decidir onde gastar moedas.
- Construções, abastecimentos e manutenção devem ter custos.
- Comida, areia e medicamentos são recursos consumíveis.
- Materiais de maior qualidade podem custar mais, mas reduzir a frequência das tarefas de reposição.
- Mais gatos significam maior consumo de recursos e maior carga de limpeza/manutenção.
- Evitar que a economia seja trivial (moedas infinitas na prática) ou punitiva a ponto de impedir a progressão.

## 5. Modelo de dados sugerido (orientativo)

A implementação pode evoluir, mas o modelo deve suportar estados individuais. Exemplo conceptual, não código obrigatório:

- **Cat:** identificador estável, nome, necessidades, posição, atividade/ação atual e atributo de sujidade por utilização (10% ou 20%).
- **LitterBox:** identificador estável, posição no mapa, tipo de areia, percentagem de sujidade, estado (vazia/pronta/suja/em manutenção) e eventual tarefa em curso.
- **LitterType:** identificador, nome, preço, durabilidade/capacidade e descrição.
- **Task:** identificador, tipo, alvo (gato/caixa/instalação), duração, custo, progresso e estado.

Os nomes e a estrutura concretos devem seguir as convenções do código existente. Este modelo serve para evitar que a mecânica fique limitada a contadores globais.

## 6. Identidade e história dos gatos

- `cat-identity.js` define a identidade persistente e determinística de cada gato: idade em dias, etapa de vida, personalidade, traços, gostos, aversões, origem, laço com a equipa e histórico limitado a 30 acontecimentos.
- `ensure` acrescenta defaults aos gatos antigos sem apagar dados; `record` evita repetir marcos; `advance` faz evoluir a idade e regista mudanças de etapa; `bond` atualiza a ligação à equipa.
- A Campanha e o Modo livre mostram a ficha individual ao selecionar o cartão do gato. Cuidados, acolhimento, tratamentos e passagem dos dias alimentam a narrativa.

## 7. Persistência e migrações

- `save-core.js` contém a migração pura do estado global da campanha e do modo livre.
- `game-core.js` continua responsável pela normalização/migração do estado interno do modo livre.
- A chave `amigatos-save-v2` mantém-se para compatibilidade; o campo `schemaVersion` identifica a versão do formato.
- Ao acrescentar campos, definir defaults e testes de migração antes de usar esses campos na interface.

## 8. Princípios de implementação

- Inspecionar o código antes de alterar; não assumir que requisitos documentados já estão implementados.
- Distinguir claramente funcionalidades existentes, comportamento provisório e trabalho futuro.
- Preservar os dois modos de jogo.
- Manter o jogo utilizável em ecrãs móveis e desktop.
- Atualizar a interface quando o estado da simulação muda.
- Guardar o novo estado no `localStorage` e tratar saves antigos com valores por omissão/migração, sem quebrar o jogo.
- Garantir que a pausa e as velocidades da simulação afetam corretamente tarefas e necessidades.
- Evitar duplicar entidades: instalações e caixas devem ter identificadores estáveis e estado próprio.
- Não afirmar que uma funcionalidade está concluída sem a implementar e testar.

## 9. Próximos focos sugeridos

1. Evoluir as caixas de areia do contador global para entidades individuais com estado.
2. Implementar a interação contextual ao clicar numa caixa (estado, tipo de areia, abastecimento e manutenção).
3. Introduzir tipos de areia com preços e durabilidade diferenciados.
4. Implementar o aumento de sujidade por gato (10% ou 20%) e o limiar de manutenção acima de 50%.
5. Criar um sistema genérico de tarefas com duração, custos, progresso e estados.
6. Ligar as ações autónomas dos gatos ao estado real das instalações e aos stocks disponíveis.

Este documento é contexto vivo: deve ser atualizado sempre que decisões importantes de design ou alterações estruturais forem feitas.
