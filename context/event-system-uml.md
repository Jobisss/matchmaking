@startuml
actor Usuario
actor Host
participant Sistema
participant Sala
participant Agenda

== Usuário acessa o sistema ==
Usuario -> Sistema: Acessar saguão de salas
Sistema -> Sala: Listar salas disponíveis
Sala --> Sistema: Retorna salas
Sistema --> Usuario: Exibir saguão com salas

== Usuário entra na sala ==
Usuario -> Sistema: Selecionar sala
Sistema -> Sala: Verificar se sala é privada
alt Sala privada
    Sistema -> Usuario: Solicitar senha
    Usuario -> Sistema: Enviar senha
    Sistema -> Sala: Validar senha
    Sala --> Sistema: Senha válida
end
Sistema --> Usuario: Entrar na sala

== Usuário define horários livres ==
Usuario -> Sistema: Informar horários livres
Sistema -> Agenda: Salvar horários para usuário

== Sistema verifica horários ==
Host -> Sistema: Solicitar compatibilidade de horários na sala
Sistema -> Agenda: Coletar agendas dos usuários da sala
Agenda --> Sistema: Retorna horários livres
Sistema -> Host: Mostrar horários compatíveis

== Host agenda o evento ==
Host -> Sistema: Selecionar horário e agendar evento
Sistema -> Sala: Atualizar agenda do evento
Sistema -> Usuario: Notificar participantes
@enduml