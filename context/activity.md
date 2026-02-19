@startuml
start

:Usuário acessa o sistema;
:Usuário visualiza saguão de salas;
:Usuário filtra salas por categoria (Esporte, RPG, etc.);
:Usuário escolhe uma sala;
if (Sala possui senha?) then (Sim)
  :Usuário insere senha;
endif

:Usuário entra na sala;
:Usuário define horários livres;
:Host verifica horários disponíveis;
if (Horários compatíveis?) then (Sim)
  :Host agenda evento;
  :Notificar participantes;
else (Não)
  :Host pede novos horários;
  :Usuários ajustam horários;
  :Host verifica compatibilidade novamente;
  if (Horários compatíveis agora?) then (Sim)
    :Host agenda evento;
    :Notificar participantes;
  else (Não)
    :Encerrar tentativa de agendamento;
  endif
endif

:Usuário participa do evento;

stop
@enduml