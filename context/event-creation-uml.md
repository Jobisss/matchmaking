@startuml
[*] --> Criada

Criada --> Aberta : Host cria a sala\n(sala pública ou privada)

Aberta --> Fechando_Horarios : Host inicia verificação\nde horários

Fechando_Horarios --> Aberta : Horários incompatíveis,\najustes necessários

Fechando_Horarios --> Evento_Agendado : Horários compatíveis,\nevento marcado

Evento_Agendado --> Evento_Concluido : Evento ocorre e termina

Evento_Concluido --> Fechada : Host encerra a sala

Fechada --> [*]

Aberta --> Fechada : Host fecha a sala\nantes do evento
@enduml