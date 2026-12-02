# AmigatosSim — Requisitos do jogo

> Documento de referência funcional e de design. Descreve o comportamento pretendido para o jogo, independentemente do estado atual da implementação.
>
> **Importante:** um requisito documentado não significa que esteja implementado. Consultar o código e testar cada funcionalidade antes de a considerar concluída.

## 1. Visão e objetivo

AmigatosSim é um jogo web de gestão e simulação de uma associação de acolhimento de gatos. O jogador deve cuidar dos animais, manter as instalações, gerir recursos e dinheiro e fazer crescer a associação sem comprometer a saúde e o bem-estar da colónia.

O jogo deve combinar:
- Gestão de recursos, instalações e espaço.
- Simulação autónoma dos gatos e das suas necessidades individuais.
- Tarefas que consomem tempo e, quando aplicável, recursos ou moedas.
- Consequências visíveis para a falta de cuidados e para a acumulação de sujidade.
- Progressão e decisões económicas.

## 2. Modos de jogo

### 2.1 Campanha
- Progressão por níveis/dias, com objetivos e desafios introduzidos gradualmente.
- Ensinar as mecânicas através de objetivos claros e dificuldade crescente.
- Avaliar o sucesso através do bem-estar dos gatos e do cumprimento dos objetivos.

### 2.2 Modo livre
- Simulador sandbox de uma associação em funcionamento contínuo, inspirado em jogos de gestão como FarmVille.
- Os gatos circulam autonomamente e procuram instalações adequadas às suas necessidades.
- O jogador constrói, organiza, abastece e limpa as instalações, acolhe gatos e expande o terreno.
- As necessidades evoluem com o tempo, mesmo que o jogador não dê instruções individuais.

## 3. Gatos e identidade visual

### 3.1 Identidade única por gato
Cada gato deve ter um ícone/avatar visual próprio e distinguível dos restantes gatos da colónia.

A aparência deve ser construída a partir de uma combinação de características, incluindo:
- Cor principal do pelo.
- Cor secundária e manchas.
- Padrão, quantidade, orientação e combinação de riscas.
- Formato e cor das orelhas.
- Cor e padrão da cauda.
- Outras marcas distintivas que possam ser acrescentadas (por exemplo, focinho, patas ou peito).

### 3.2 Nomes únicos

- Cada gato deve ter um nome único dentro da colónia.
- Ao criar ou adotar um gato, o jogo deve verificar se o nome pretendido já existe.
- Se o nome já estiver atribuído, acrescentar um sufixo numérico romano ao novo nome, seguindo a sequência: **Matias**, **Matias II**, **Matias III**, **Matias IV**, e assim sucessivamente.
- A comparação deve ignorar diferenças entre maiúsculas/minúsculas e espaços acidentais no início ou no fim, para impedir duplicados como “Matias” e “matias”.
- Se já existir um nome com sufixo, escolher o próximo número romano disponível para essa família de nomes, sem substituir ou renomear os gatos existentes.
- A atribuição do nome deve ser determinística e persistente. O nome não deve mudar em cada carregamento ou atualização.
- Se o jogador puder alterar manualmente um nome, a mesma validação de unicidade deve ser aplicada antes de guardar a alteração.

### 3.3 Regras de unicidade e consistência visual
- A combinação visual atribuída a um gato deve ser única dentro da colónia. Evitar dois gatos com o mesmo ícone/combinação.
- A identidade visual deve ser atribuída quando o gato é criado/adotado e manter-se estável durante todo o jogo e entre sessões.
- Não gerar novamente a aparência em cada renderização, atualização ou carregamento.
- A geração deve procurar combinações ainda não utilizadas; se as combinações disponíveis forem insuficientes, deve variar características adicionais ou expandir o conjunto de padrões.
- A aparência deve continuar reconhecível em tamanhos pequenos, tanto no mapa como em listas, cartões e painéis.
- O nome e a aparência são elementos distintos: mudar o nome não altera o aspeto do gato.
- Guardar o nome atribuído no estado persistente do gato e validar a unicidade também ao carregar/importar saves.
- Guardar os atributos visuais no estado persistente do gato, para que os saves mantenham a identidade.

## 4. Necessidades, comportamento e saúde

Cada gato tem necessidades individuais que evoluem ao longo do tempo. No mínimo:
- Fome.
- Sede.
- Sono/descanso.
- Necessidade de usar a caixa de areia.
- Saúde.
- Felicidade/bem-estar.

Os gatos devem procurar autonomamente comedouros, bebedouros, caixas de areia e locais de descanso adequados, considerando a disponibilidade e o estado de cada instalação.

### 4.1 Doença e deterioração da saúde
Um gato pode ficar doente quando:
- O chão/ambiente da associação atinge um nível elevado de sujidade.
- Permanece demasiado tempo com fome.
- Permanece demasiado tempo com sede.
- Passa demasiado tempo sem dormir/descansar.
- Passa demasiado tempo sem conseguir usar uma caixa de areia.

Regras:
- A saúde deve deteriorar-se progressivamente enquanto a causa se mantiver; não deve depender apenas de uma verificação aleatória.
- A gravidade e a duração da exposição devem influenciar o risco de doença.
- Resolver a causa (alimentar, dar água, permitir descanso, disponibilizar areia e limpar o chão) deve interromper a deterioração associada.
- A doença deve ser visível e exigir atenção/cuidados do jogador, podendo requerer medicação ou uma tarefa de tratamento.
- Os limiares e tempos exatos devem ser configuráveis e equilibrados durante o desenvolvimento.

## 5. Instalações

As instalações são entidades individuais colocadas no mapa, com posição, estado e capacidade próprios. Os gatos só podem utilizar instalações disponíveis e em condições de funcionamento.

### 5.1 Comedouros

- O comedouro básico só pode alimentar **um gato de cada vez**.
- Enquanto um gato está a comer, o comedouro está ocupado e não pode iniciar a alimentação de outro gato.
- Quando o gato termina, o comedouro fica disponível para o próximo.
- A comida é consumida do stock associado ao comedouro ou do sistema de stock definido para o jogo.
- Cada vez que um gato conclui uma refeição, o jogador recebe **2 moedas**.
- A recompensa é atribuída uma única vez por refeição concluída, não por cada atualização do ciclo de simulação.
- Se não houver comida disponível, o gato não pode concluir a refeição nem gerar a recompensa.

A capacidade de instalações de nível superior poderá ser superior, mas deve ser explícita e visível na respetiva descrição.

### 5.2 Bebedouros

- O bebedouro básico só pode servir **um gato de cada vez**.
- Enquanto um gato está a beber, o bebedouro está ocupado e não pode servir outro gato.
- Quando o gato termina, o bebedouro fica disponível.
- A água disponível deve ser consumida/gerida segundo o sistema de recursos do jogo.
- Cada vez que um gato conclui uma ação de beber, o jogador recebe **2 moedas**.
- A recompensa é atribuída uma única vez por ação concluída, nunca repetidamente durante a animação ou atualizações da simulação.
- Se não houver água disponível, o gato não pode concluir a ação nem gerar a recompensa.

Instalações de nível superior poderão ter maior capacidade, desde que essa capacidade esteja definida e visível.

### 5.3 Caixas de areia

Cada caixa de areia é uma instalação individual, com contador de utilizações e estado próprios.

**Ciclo de utilização:**
1. Uma caixa nova é colocada no mapa e começa vazia, sem areia.
2. O jogador tem de a abastecer para que os gatos a possam utilizar.
3. Cada utilização concluída por um gato conta como uma utilização da caixa.
4. A caixa suporta **10 utilizações** depois de abastecida/limpa.
5. Ao concluir a décima utilização, a caixa passa ao estado **suja/indisponível**.
6. Uma caixa suja não pode ser utilizada por nenhum gato até ser limpa e novamente preparada.
7. Depois da limpeza e reposição de areia, o contador regressa a zero e a caixa fica novamente disponível.

**Comportamento dos gatos quando não há caixas disponíveis:**
- Um gato que precise de usar a areia procura uma caixa abastecida e disponível.
- Se não existir nenhuma caixa disponível (porque estão todas sujas, vazias ou em manutenção), o gato acaba por fazer as necessidades no chão.
- Cada ocorrência deve sujar a quadrícula do chão onde aconteceu.
- A sujidade no chão deve ser persistente até o jogador limpar a quadrícula.
- A acumulação de sujidade no ambiente contribui para a deterioração da saúde e pode provocar doença nos gatos.
- Limpar a quadrícula remove a sujidade correspondente e interrompe a causa ambiental de doença nessa quadrícula.

**Limpeza e abastecimento:**
- A caixa suja requer uma tarefa de limpeza/manutenção antes de voltar a ser utilizada.
- O processo deve incluir a remoção da sujidade/areia usada, lavagem quando aplicável e reposição de areia.
- A tarefa pode consumir tempo, moedas e/ou recursos, de acordo com o balanceamento.
- O estado da caixa deve indicar claramente se está vazia, pronta, ocupada, suja ou em manutenção, bem como o número de utilizações (por exemplo, 7/10).
- A interface deve impedir visualmente e funcionalmente a utilização de uma caixa suja.

**Tipos de areia:**
- Podem existir vários tipos/qualidades de areia, com preços e durabilidade diferentes.
- A regra base é de 10 utilizações por caixa; qualquer melhoria de durabilidade deve ser uma característica explícita do tipo de areia e não alterar silenciosamente a regra base.
- Mostrar o tipo de areia, preço, durabilidade/capacidade e custo de reposição.

### 5.4 Outras instalações
- Abrigos/locais de descanso devem permitir que os gatos durmam e recuperem energia.
- O jogador deve conseguir construir e posicionar instalações em células válidas.
- Cada instalação deve ter estado, capacidade, custo e requisitos de manutenção claramente definidos.

## 6. Chão, sujidade e limpeza

- As necessidades feitas no chão quando não existem caixas disponíveis criam sujidade na quadrícula correspondente.
- A sujidade deve ser representada no mapa e persistir até ser limpa.
- O jogador pode selecionar uma quadrícula suja e iniciar a respetiva limpeza.
- Cada vez que o utilizador limpa com sucesso uma quadrícula suja, recebe **1 moeda**.
- A recompensa só é atribuída quando a quadrícula passa efetivamente de suja para limpa; não pode ser repetida ao clicar numa quadrícula já limpa.
- A limpeza deve consumir tempo de jogo, se estiver integrada no sistema geral de tarefas.
- Níveis elevados de sujidade no chão prejudicam a saúde dos gatos e podem desencadear doença.

## 7. Economia e recompensas

Regras de recompensa:
| Ação concluída | Recompensa |
|---|---:|
| Um gato termina de comer | +2 moedas |
| Um gato termina de beber | +2 moedas |
| O jogador limpa uma quadrícula suja | +1 moeda |

Regras gerais:
- As recompensas são atribuídas uma única vez por ação concluída.
- Não atribuir moedas por ações interrompidas, falhadas ou repetidas sem alteração de estado.
- O jogador utiliza moedas para construir, comprar recursos, abastecer e manter instalações.
- Comida, areia e medicamentos são recursos consumíveis.
- A economia deve incentivar o cuidado regular, sem permitir exploração de recompensas através de cliques repetidos ou ciclos automáticos sem consumo real.
- Custos, preços e recompensas devem ser centralizados/configuráveis para permitir balanceamento.

## 8. Sistema de tarefas e tempo

As tarefas não devem ser instantâneas por defeito. Quando uma ação representar trabalho do jogador, deve poder consumir tempo de jogo e, quando aplicável, moedas e recursos.

Cada tarefa deve definir:
- Tipo de ação e instalação/alvo.
- Duração.
- Custo em moedas e recursos.
- Estado (pendente, em curso, concluída ou cancelada).
- Progresso e tempo restante.

Regras:
- Mostrar ao jogador o que está a ser feito, o progresso e o custo.
- A pausa interrompe o avanço das tarefas.
- As velocidades da simulação afetam de forma consistente a duração das tarefas e a evolução das necessidades.
- Definir limites claros para tarefas em paralelo e para a ocupação de instalações.
- Uma tarefa concluída deve aplicar os seus efeitos e recompensas uma única vez.

## 9. Mapa e construção

- O terreno é organizado em quadrículas.
- O jogador pode construir instalações em células válidas e expandir o terreno quando a progressão o permitir.
- Cada objeto deve ter identificador estável, posição e estado individual.
- Células ocupadas por construções não podem receber outra construção incompatível.
- A sujidade do chão deve pertencer à quadrícula, não a um contador global.

## 10. Interface e feedback

A interface deve tornar o estado da associação compreensível sem obrigar o jogador a abrir todos os painéis.

Deve ser possível perceber:
- A identidade de cada gato e as suas necessidades.
- Que gatos estão a comer ou beber e que instalações estão ocupadas.
- O estado e capacidade das instalações.
- O número de utilizações restantes de cada caixa de areia.
- As quadrículas sujas e as ações de limpeza disponíveis.
- As tarefas em curso, respetivo progresso, duração e custo.
- As moedas e os recursos disponíveis.
- Alertas de doença, necessidades críticas e falta de instalações disponíveis.

## 11. Guardar e persistir o progresso

- O estado dos gatos, incluindo nome único e atributos visuais únicos, deve ser guardado.
- Guardar o estado e a capacidade das instalações, incluindo ocupação e contador de utilizações das caixas.
- Guardar a sujidade por quadrícula, moedas, recursos, tarefas e progresso.
- Ao carregar um save, restaurar o estado sem gerar novas identidades visuais ou duplicar recompensas.
- Criar migrações/valores por omissão para saves antigos, preservando a compatibilidade sempre que possível.

## 12. Critérios de aceitação essenciais

Uma implementação só deve ser considerada conforme quando os testes confirmarem que:

1. Dois gatos da mesma colónia não recebem o mesmo ícone/combinação visual e mantêm a aparência após guardar e carregar.
1a. Dois gatos não podem ter o mesmo nome; ao repetir “Matias”, o segundo deve ser “Matias II”, o terceiro “Matias III” e assim sucessivamente, mantendo os nomes existentes.
2. Um comedouro básico nunca permite que dois gatos comam simultaneamente.
3. Um bebedouro básico nunca permite que dois gatos bebam simultaneamente.
4. Cada refeição concluída atribui exatamente 2 moedas.
5. Cada ação de beber concluída atribui exatamente 2 moedas.
6. Limpar uma quadrícula suja atribui exatamente 1 moeda; limpar novamente uma quadrícula já limpa não atribui moedas.
7. Uma caixa de areia abastecida permite exatamente 10 utilizações e fica indisponível após a décima.
8. Uma caixa suja não pode ser usada até ser limpa e reabastecida.
9. Quando não há caixas disponíveis, os gatos acabam por fazer as necessidades no chão e a quadrícula fica suja.
10. A sujidade do chão contribui para a deterioração da saúde; a limpeza remove a sujidade.
11. Fome, sede, falta de sono e falta de acesso à areia durante períodos prolongados podem provocar doença.
12. Recompensas e efeitos de tarefas são aplicados uma única vez e não podem ser explorados através de cliques ou atualizações repetidas.
13. O estado relevante mantém-se depois de guardar e voltar a carregar o jogo.

## 13. Decisões ainda por balancear

Os seguintes valores não estão fixados neste documento e devem ser afinados através de testes:
- Tempo máximo sem comer, beber, dormir ou usar a areia antes de começar a deterioração da saúde.
- Nível de sujidade do chão considerado elevado e respetivo impacto na saúde.
- Duração e custo das tarefas de limpeza, abastecimento e manutenção.
- Preços de construção, comida, água, areia e medicamentos.
- Eventuais capacidades superiores de instalações melhoradas.
- Tipos de areia e eventuais capacidades superiores a 10 utilizações.
- Velocidade de consumo das necessidades e ritmo de geração de moedas.

As regras explícitas deste documento (incluindo as recompensas de 2/2/1 moedas, a capacidade base de 10 utilizações e a capacidade unitária dos equipamentos básicos) devem ser tratadas como valores de referência até existir uma decisão de design que as substitua.
