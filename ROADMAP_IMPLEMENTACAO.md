# AmigatosSim — Plano de implementação

## Visão
Evoluir o AmigatosSim de um simulador de gestão de uma pequena colónia para uma experiência por capítulos que ensina, de forma positiva e realista, o trabalho de uma associação: acolher, cuidar, recuperar e encaminhar gatos para adoção. O sucesso mede-se pelo bem-estar e pelas adoções responsáveis — não pelo número máximo de animais.

## Princípios de produto
- Mobile-first, acessível e simples; manter HTML/CSS/JavaScript sem framework enquanto for suficiente.
- Preservar a campanha, o modo livre e os saves existentes.
- Separar motor (game-core.js), interface/conteúdo (index.html) e dados reais da associação.
- Não apresentar informação de gatos reais ou disponibilidade de adoção sem fonte validada e atualizada.
- Não transformar cuidados veterinários em diagnóstico real; mecânicas educativas e encaminhamento para profissionais.
- Implementar por incrementos pequenos, cada um com testes e critérios de aceitação.

## Épicos e ordem proposta

### E0 — Fundação e estabilidade
1. Inventariar mecânicas, UI, saves e regras atuais.
2. Criar testes automatizados para o motor atual e casos de migração.
3. Definir modelo de dados versionado e estratégia de migração sem perda de progresso.
4. Separar dados de jogo de conteúdo textual/configuração.
**Aceitação:** testes reproduzem as regras atuais; saves antigos carregam; alterações ao motor não quebram campanha nem modo livre.

### E1 — Campanha em seis capítulos
1. Pequena colónia: cuidar dos três primeiros gatos.
2. Mais espaço: construir e manter abrigos/instalações.
3. Novos resgates: receber gatos e gerir capacidade.
4. Cuidados médicos: identificar necessidades, consultas e recuperação.
5. Voluntários: distribuir tarefas e capacidade de trabalho.
6. Grande associação: gerir uma colónia maior com prioridades e recursos.
**Aceitação:** capítulos desbloqueiam progressivamente; objetivos e tutorial são claros; dificuldade e economia são testadas; nenhum capítulo exige ações impossíveis.

### E2 — Gatos com identidade e história
1. Expandir ficha: nome, idade, personalidade, preferências, relações, estado e histórico.
2. Criar traços com efeitos pequenos e legíveis no comportamento.
3. Adicionar envelhecimento controlado e necessidades especiais.
4. Criar eventos narrativos individuais sem bloquear o jogo.
**Aceitação:** cada gato mantém identidade entre sessões; dados novos têm valores por omissão; envelhecimento é previsível e não punitivo.

### E3 — Resgate e adoção
1. Modelar ciclo: resgatado → acolhimento → recuperação → disponível → adotado.
2. Criar ficha de adoção e requisitos configuráveis.
3. Fazer a adoção libertar capacidade e reduzir consumo, sem incentivar adoções precipitadas.
4. Introduzir objetivos de adoção responsável e acompanhamento narrativo.
**Aceitação:** estado e histórico não se perdem; só gatos elegíveis podem ser adotados; adoção não é uma simples venda/recompensa.

### E4 — Saúde e veterinário
1. Modelar estados de saúde, sintomas de jogo, consulta, tratamento e recuperação.
2. Criar custos, tempos e limites equilibrados.
3. Introduzir prevenção e necessidades especiais.
4. Garantir linguagem responsável: o jogo não substitui aconselhamento veterinário.
**Aceitação:** estados têm transições testadas; tratamento não garante cura instantânea; urgências são comunicadas de forma clara e sem alarmismo.

### E5 — Voluntários e operações
1. Criar voluntários com disponibilidade e competências.
2. Associar tarefas a duração, prioridade e competência.
3. Evitar microgestão excessiva: automatismos e recomendações.
4. Introduzir instalações e capacidade operacional da associação.
**Aceitação:** tarefas não ficam presas; prioridades são compreensíveis; a carga de gestão cresce gradualmente.

### E6 — Eventos, missões e progressão
1. Eventos aleatórios com impacto limitado e opções claras.
2. Missões diárias e semanais.
3. Conquistas focadas em bem-estar, prevenção e adoções.
4. Classificações apenas quando houver backend e regras anti-abuso.
**Aceitação:** eventos são reproduzíveis em testes com aleatoriedade controlada; missões não exigem login; recompensas não desequilibram a economia.

### E7 — Gatos reais da Amigatos
1. Definir fonte oficial de dados aprovada pela associação.
2. Criar catálogo separado dos gatos fictícios do jogo.
3. Mostrar apenas dados públicos autorizados, fotografia e história aprovada.
4. Ligar à ficha oficial de adoção; atualizar/retirar disponibilidade de forma fiável.
5. Criar personagem especial no jogo sem misturar progresso fictício com o estado real do animal.
**Aceitação:** cada perfil tem origem e data de atualização; sem dados atuais, mostrar aviso e ligação oficial, nunca afirmar disponibilidade; respeitar consentimento e privacidade.

### E8 — Comunidade e partilha
1. Definir experiência de fotografia/partilha local.
2. Só depois avaliar backend, contas, moderação e consentimento.
3. Rankings opcionais, sem premiar volume de animais ou gastos.
4. Medidas de segurança para conteúdo submetido por utilizadores.
**Aceitação:** privacidade por defeito; conteúdo moderado; sem backend, funcionalidades sociais ficam explicitamente fora do âmbito.

## Sequência técnica recomendada
1. E0 antes de alterar regras centrais.
2. E1 + E2 para tornar a campanha e os gatos interessantes.
3. E3 + E4 para completar o ciclo de resgate e adoção.
4. E5 + E6 para escalar a gestão e a progressão.
5. E7 como integração real da associação, após definir fonte e responsável pelos dados.
6. E8 por último, pois partilha, contas e rankings exigem infraestrutura e moderação.

## Fora do primeiro lançamento
- Backend, contas, rankings globais e sincronização entre dispositivos.
- Upload público de fotografias.
- Disponibilidade de adoção inferida ou atualizada manualmente sem validação.
- Simulação clínica detalhada.

## Definição de pronto para cada tarefa
- Critérios de aceitação verificados.
- Testes do motor e regressão relevantes passam.
- Save antigo e novo testados quando o esquema muda.
- Interface utilizável em ecrãs móveis.
- README/AI_CONTEXT atualizados quando arquitetura ou regras mudam.
- Alterações isoladas em branch e integradas por pull request.